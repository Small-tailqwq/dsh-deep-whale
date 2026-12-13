/** Pack complete poses and shared eye-only cels into the status atlas. */
import { createHash } from 'node:crypto'
import { readFile, writeFile } from 'node:fs/promises'
import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'

const sharp = createRequire(new URL('../orca-link/package.json', import.meta.url))('sharp')
const root = fileURLToPath(new URL('../orca-link/', import.meta.url))
const source = `${root}/assets/source/status-character`
const statuses = ['standby', 'syncing', 'working', 'approval', 'input', 'review', 'complete', 'fault', 'offline', 'ready']
const loops = new Set(['standby', 'syncing', 'working', 'review'])
const syncingBlinkCels = [0, 0, 0, 1, 3, 1, 0, 0]
const eyeMotion = new Set(['standby', 'review', 'offline'])
const inputCell = 444
const cell = 256
const drawing = 236
const padding = (cell - drawing) / 2
// Crisp static minimalist desk-edge polyline in registration (444x444) space,
// composited behind each registered frame so thin ink never flickers or drops.
const deskEdgeSvg = Buffer.from(
  `<svg width="${inputCell}" height="${inputCell}" xmlns="http://www.w3.org/2000/svg">`
  + `<polyline points="208,414 345.5,250.5 406,250.5" fill="none" stroke="#1e2229" stroke-width="2.0" stroke-linecap="round" stroke-linejoin="miter"/>`
  + `</svg>`
)

async function applyCrispDeskEdge(png) {
  // Clear faint/shifted partial line remnants in the two empty background strips
  // around the desk edge before laying the canonical vector polyline underneath.
  const pixels = await sharp(png).ensureAlpha().raw().toBuffer()
  for (let y = 240; y <= 258; y++) {
    for (let x = 334; x <= 416; x++) {
      const i = (y * inputCell + x) * 4
      pixels[i] = pixels[i + 1] = pixels[i + 2] = pixels[i + 3] = 0
    }
  }
  for (let y = 398; y <= 424; y++) {
    for (let x = 196; x <= 226; x++) {
      const i = (y * inputCell + x) * 4
      pixels[i] = pixels[i + 1] = pixels[i + 2] = pixels[i + 3] = 0
    }
  }
  return sharp(pixels, { raw: { width: inputCell, height: inputCell, channels: 4 } })
    .composite([{ input: deskEdgeSvg, blend: 'dest-over' }])
    .png()
    .toBuffer()
}

async function readCells(name) {
  const path = `${source}/${name}.png`
  const { width, height, hasAlpha } = await sharp(path).metadata()
  if (!hasAlpha || Math.abs(width / height - 2) > 0.01) throw new Error(`Invalid 4 x 2 RGBA sheet: ${name}`)
  // ImageGen's row gutter can sit a few pixels below the mathematical half.
  // Split in the transparent gutter so a tail edge cannot leak above the next cel.
  const alpha = await sharp(path).extractChannel('alpha').raw().toBuffer()
  let split = Math.round(height / 2)
  let smallest = Infinity
  for (let y = split - 12; y <= Math.round(height / 2) + 12; y++) {
    let coverage = 0
    for (let x = 0; x < width; x++) coverage += alpha[y * width + x]
    if (coverage < smallest || (coverage === smallest && Math.abs(y - height / 2) < Math.abs(split - height / 2))) {
      smallest = coverage
      split = y
    }
  }
  const extent = Math.max(Math.ceil(width / 4), split, height - split)
  return Promise.all(Array.from({ length: 8 }, async (_, index) => {
    const x = index % 4
    const y = Math.floor(index / 4)
    const left = Math.round(x * width / 4)
    const top = y === 0 ? 0 : split
    const frameWidth = Math.round((x + 1) * width / 4) - left
    const frameHeight = y === 0 ? split : height - split
    const padded = await sharp(path).extract({
      left, top,
      width: frameWidth,
      height: frameHeight,
    }).extend({ right: extent - frameWidth, bottom: extent - frameHeight, left: 0, top: 0, background: '#00000000' }).png().toBuffer()
    const frame = sharp(padded).resize(inputCell, inputCell).ensureAlpha()
    return { pixels: await frame.clone().raw().toBuffer(), png: await frame.png().toBuffer() }
  }))
}

// A shared still layer keeps camera drift in generated sheets out of the actor.
function softRect(x, y, left, top, width, height, feather) {
  return Math.max(0, Math.min(1,
    (x - left) / feather, (left + width - x) / feather,
    (y - top) / feather, (top + height - y) / feather))
}


function registrationSamples(pixels, status) {
  const samples = []
  for (let y = 0; y < inputCell; y += 4) {
    for (let x = 0; x < inputCell; x += 4) {
      const eyeAndMouth = x >= 216 && x <= 290 && y >= 136 && y <= 212
      const upperHead = x >= 120 && x <= 310 && y >= 24 && y <= 216 && !eyeAndMouth
      const crownOnly = x >= 120 && x <= 300 && y >= 24 && y < 126
      const tailAndSkirt = x >= 28 && x <= 248 && y >= 268 && y <= 405
      const keyboardLower = x >= 300 && x <= 415 && y >= 290 && y <= 345

      let keep = false
      if (eyeMotion.has(status)) {
        // Eye-only statuses composite just the eye box onto neutral; lock strictly to head silhouette.
        keep = upperHead
      } else if (status === 'complete') {
        // Complete nods the head slightly while locking skirt, desk-line, tail and devices.
        keep = tailAndSkirt || keyboardLower
      } else if (status === 'fault') {
        // Fault raises the near right hand to the temple; anchor to crown, tail, skirt and desk-line.
        keep = crownOnly || tailAndSkirt || keyboardLower
      } else {
        // Working, approval and input keep head, tail, skirt and desk-line locked.
        keep = upperHead || tailAndSkirt
      }
      if (!keep) continue
      const i = (y * inputCell + x) * 4
      samples.push([x, y, pixels[i + 3], pixels[i] * pixels[i + 3] / 255])
    }
  }
  return samples
}

function registerPose(samples, pixels, translationLimit = 24) {
  let best = { x: 0, y: 0, scale: 1, error: Infinity }
  const compare = (dx, dy, scale) => {
    let error = 0
    for (const [x, y, alpha, luma] of samples) {
      const sx = Math.round((x - dx) / scale)
      const sy = Math.round((y - dy) / scale)
      const i = (sy * inputCell + sx) * 4
      const outside = sx < 0 || sx >= inputCell || sy < 0 || sy >= inputCell
      const a = outside ? 0 : pixels[i + 3]
      const l = outside ? 0 : pixels[i] * a / 255
      error += (alpha - a) ** 2 + (luma - l) ** 2
    }
    if (error < best.error) best = { x: dx, y: dy, scale, error }
  }
  for (let scale = 90; scale <= 110; scale += 2) {
    for (let y = -translationLimit; y <= translationLimit; y += 3) {
      for (let x = -translationLimit; x <= translationLimit; x += 3) compare(x, y, scale / 100)
    }
  }
  const coarse = best
  for (let s = -4; s <= 4; s++) {
    for (let y = -3; y <= 3; y++) {
      for (let x = -3; x <= 3; x++) compare(coarse.x + x, coarse.y + y, coarse.scale + s * 0.0025)
    }
  }
  return { x: best.x, y: best.y, scale: best.scale }
}

function samplePixel(pixels, x, y) {
  const left = Math.floor(x)
  const top = Math.floor(y)
  const result = [0, 0, 0, 0]
  for (let dy = 0; dy <= 1; dy++) {
    for (let dx = 0; dx <= 1; dx++) {
      if (left + dx < 0 || left + dx >= inputCell || top + dy < 0 || top + dy >= inputCell) continue
      const i = ((top + dy) * inputCell + left + dx) * 4
      const weight = (dx ? x - left : 1 - x + left) * (dy ? y - top : 1 - y + top)
      const alpha = pixels[i + 3] * weight
      for (let c = 0; c < 3; c++) result[c] += pixels[i + c] * alpha
      result[3] += alpha
    }
  }
  return result
}

async function transformFrame(frame, transform, neutral) {
  const output = neutral === undefined ? Buffer.alloc(inputCell * inputCell * 4) : Buffer.from(neutral.pixels)
  for (let y = 0; y < inputCell; y++) {
    for (let x = 0; x < inputCell; x++) {
      const weight = neutral === undefined ? 1 : softRect(x, y, 220, 144, 54, 48, 5)
      if (weight === 0) continue
      const i = (y * inputCell + x) * 4
      const sample = samplePixel(frame.pixels, (x - transform.x) / transform.scale, (y - transform.y) / transform.scale)
      const baseAlpha = neutral?.pixels[i + 3] ?? 0
      const alpha = baseAlpha * (1 - weight) + sample[3] * weight
      for (let c = 0; c < 3; c++) output[i + c] = alpha === 0 ? 0
        : Math.round(((neutral?.pixels[i + c] ?? 0) * baseAlpha * (1 - weight) + sample[c] * weight) / alpha)
      output[i + 3] = Math.round(alpha)
    }
  }
  return sharp(output, { raw: { width: inputCell, height: inputCell, channels: 4 } }).png().toBuffer()
}

const sheets = new Map(await Promise.all(statuses.filter(name => name !== 'ready' && name !== 'syncing').map(async name => [name, await readCells(name)])))
const neutralPng = await readFile(`${source}/neutral.png`)
const neutral = { png: neutralPng, pixels: await sharp(neutralPng).ensureAlpha().raw().toBuffer() }
const registeredStatuses = new Set(statuses.filter(status => status !== 'ready'))
const samples = new Map([...registeredStatuses].map(status => [status, registrationSamples(neutral.pixels, status)]))
const layers = []
const offsets = {}
const registrations = {}
const standbyFrames = []
for (const [row, status] of statuses.entries()) {
  console.log(`Packing ${status}`)
  offsets[status] = []
  if (registeredStatuses.has(status)) registrations[status] = []
  for (let column = 0; column < 8; column++) {
    // All rows share byte-identical neutral cels for action entry and return.
    const frame = column === 0 || status === 'ready' || status === 'syncing' || (loops.has(status) && column === 7)
      ? neutral : sheets.get(status)[['approval', 'input', 'complete', 'offline'].includes(status) && column === 7 ? 6 : column]
    let png = frame.png
    const registered = registeredStatuses.has(status)
    const offset = { x: 0, y: 0 }
    if (status === 'syncing') {
      // Keep every open-eye hold identical and play one matched close/reopen pair.
      const blink = standbyFrames[syncingBlinkCels[column]]
      png = blink.png
      registrations[status].push(blink.transform)
    } else if (registered) {
      const transform = frame === neutral ? { x: 0, y: 0, scale: 1 }
        : registerPose(samples.get(status), frame.pixels, status === 'fault' ? 48 : 24)
      registrations[status].push(transform)
      // A hand, device and body contour stay in the same complete source drawing.
      if (frame !== neutral) png = await transformFrame(frame, transform, eyeMotion.has(status) ? neutral : undefined)
    }
    if (status !== 'syncing') png = await applyCrispDeskEdge(png)
    if (status === 'standby') standbyFrames.push({ png, transform: registrations[status][column] })
    offsets[status].push([offset.x, offset.y])
    layers.push({
      input: await sharp(png).resize(drawing, drawing).png().toBuffer(),
      left: column * cell + padding + Math.round(offset.x * drawing / inputCell),
      top: row * cell + padding + Math.round(offset.y * drawing / inputCell),
    })
  }
}
// Retain a full-resolution derived sheet alongside the independent source cels.
const syncingSource = await sharp({ create: { width: inputCell * 4, height: inputCell * 2, channels: 4, background: '#00000000' } })
  .composite(syncingBlinkCels.map((frame, index) => ({
    input: standbyFrames[frame].png,
    left: index % 4 * inputCell,
    top: Math.floor(index / 4) * inputCell,
  }))).png().toBuffer()
await writeFile(`${source}/syncing.png`, syncingSource)
const packed = await sharp({ create: { width: cell * 8, height: cell * 10, channels: 4, background: '#00000000' } })
  .composite(layers).png().toBuffer()
// Materialize the composited image before the lossless WebP encoding pass.
const atlas = await sharp(packed).webp({ lossless: true, effort: 6 }).toBuffer()
const filename = `${createHash('sha256').update(atlas).digest('hex')}.webp`
await writeFile(`${root}/assets/runtime/${filename}`, atlas)
const artPath = `${root}/src/client/art.ts`
const art = await readFile(artPath, 'utf8')
await writeFile(artPath, art.replace(/(ORCA_LINK_STATUS_ATLAS = skinAssetUrl\(')[a-f0-9]{64}\.(?:png|webp)('\))/, `$1${filename}$2`))
await writeFile(`${source}/alignment.json`, JSON.stringify({ cell, drawing, registrationCell: inputCell, offsets, registrations,
  derivedFrames: { syncing: { source: 'standby', columns: syncingBlinkCels } },
}, null, 2) + '\n')
console.log(`ORCA status atlas: ${filename} (${cell * 8} x ${cell * 10}, ${atlas.length} bytes)`)
