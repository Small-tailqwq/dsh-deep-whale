import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { createRequire } from 'node:module'
import { join } from 'node:path'
import test from 'node:test'
import { runInNewContext } from 'node:vm'
import { PRESET_PLUGIN_ICONS, presetPluginIconCss } from './preset-plugin-icons.mjs'
import { coversHost, hostRelease } from './host-release.mts'
import { css, files, repository, skins } from './style-audit/inventory.mjs'

const require = createRequire(join(repository, 'orca-link/package.json'))
const { JSDOM } = require('jsdom')
const read = (...path) => readFileSync(join(repository, ...path), 'utf8').replaceAll('\r\n', '\n')
const json = (...path) => JSON.parse(read(...path))
const fixture = json('orca-link/tests/fixtures/dsh-icons.json')
const packages = [...skins, 'skin-manager']

function checkCss(source, scope, manager = false) {
  const ast = css.parse(source)
  css.walk(ast, {
    enter(node) {
      if (node.type === 'IdSelector') assert.notEqual(node.name, 'root', 'CSS Modules rename #root')
      if (node.type === 'AttributeSelector') assert.notEqual(node.name.name, 'data-input-backdrop')
      if (node.type === 'Atrule') assert.notEqual(node.name.toLowerCase(), 'import', 'Use bundled styles')
      if (node.type === 'Url') assert.doesNotMatch(node.value, /^(?:(?:https?:)?\/\/|file:|data:image\/(?:png|webp))/i)
      if (manager && (node.type === 'Hash' || (node.type === 'Function' && /^(rgba?|hsla?|oklch)$/i.test(node.name)))) {
        // Only the color picker draws a fixed spectrum, swatches and contrast markers.
        for (const selector of this.rule.prelude.children) {
          assert.match(css.generate(selector), /^\.color(?:Swatch|Preview|Palette(?:Marker)?|HueRow)\b/)
        }
      }
      if (node.type === 'Declaration' && (node.property === 'z-index' || /^--.*(?:-z$|-z-)/.test(node.property))) {
        const value = css.generate(node.value)
        if (Number.isFinite(Number(value))) assert.ok(Math.abs(Number(value)) < 1000, node.property + ': ' + value)
      }
      if (node.type !== 'Rule' || node.prelude?.type !== 'SelectorList' || this.atrule?.name.endsWith('keyframes')) return
      for (const selector of node.prelude.children) {
        let body = false
        let scoped = false
        for (const part of selector.children) {
          if (part.type === 'Combinator') body = false
          if (part.type === 'TypeSelector' && part.name.toLowerCase() === 'body') body = true
          if (part.type === 'AttributeSelector' && part.name.name === scope) scoped = true
          if (body && part.type === 'PseudoClassSelector' && part.name === 'has') assert.fail(css.generate(selector))
        }
        if (scope && !this.rule && !scoped) assert.fail('Missing skin scope: ' + css.generate(selector))
      }
    },
  })
}

test('selector checks distinguish skin roots, local relational matches, and keyframe steps', () => {
  const check = selector => checkCss(selector + '{ color:red }', 'data-skin')
  check('body[data-skin] main:has(button)')
  for (const selector of ['body[data-skin]:has(main)', 'body[data-skin] #root',
    'body[data-skin] [data-input-backdrop]', 'main,body[data-skin] main', ':not([data-skin])']) {
    assert.throws(() => check(selector), assert.AssertionError, selector)
  }
  assert.throws(() => checkCss('main {z-index:1000}'))
  assert.throws(() => checkCss('main {background:url(//cdn.invalid/a)}'))
  assert.throws(() => checkCss('.card {background:#fff}', undefined, true))
  checkCss('.card {background:var(--dsw-alias-settings-card-fill)}', undefined, true)
})

test('MIT text stays separate from artwork terms in packages and translated READMEs', () => {
  const mit = read('LICENSE')
  assert.match(mit, /^MIT License\n\nCopyright [^\n]+\n\nPermission is hereby granted,[\s\S]+SOFTWARE\.\n?$/)
  for (const pkg of packages) assert.equal(read(pkg, 'LICENSE'), mit, pkg)

  const notice = read('NOTICE')
  for (const id of skins) {
    assert.ok(notice.includes(id + '/NOTICE') && notice.includes(id + '/LICENSE-ARTWORK'), id)
  }
  const readmes = readdirSync(repository).filter(name => /^README(?:\.[\w-]+)?\.md$/.test(name))
  for (const file of [...readmes, ...skins.map(id => id + '/README.md')]) {
    assert.equal(read(file).trimEnd().split('\n').at(-1), '**Software code: MIT；Artwork: CC BY-NC-SA 4.0**', file)
  }
})

for (const pkg of packages) {
  const meta = json(pkg, 'package.json')
  test(pkg + ' ships its declared module, patch and locally resolved resources', async () => {
    const lock = json(pkg, 'package-lock.json')
    assert.equal(lock.version, meta.version)
    assert.equal(lock.name, meta.name)
    assert.equal(lock.packages[''].name, meta.name)
    assert.equal(lock.packages[''].version, meta.version)
    assert.equal(lock.packages[''].license, meta.license)
    assert.equal(meta.license, skins.includes(pkg) ? '(MIT AND CC-BY-NC-SA-4.0)' : 'MIT')
    assert.equal(meta.dsh.client.platform, 'web')
    assert.equal(meta.dsh.bundle.patch, './cordis.patch.yml')
    assert.equal(meta.exports['./client'], './lib/client.js')
    assert.equal(meta.exports['.'], './lib/index.js')
    assert.ok(!meta.scripts.prepare)
    for (const path of ['lib/index.js', 'lib/client.js', 'cordis.patch.yml', 'LICENSE']) {
      assert.ok(meta.files.includes(path) && existsSync(join(repository, pkg, path)), path)
    }
    const patch = read(pkg, 'cordis.patch.yml')
    assert.ok(patch.includes("name: '" + meta.name + "'"))
    const bundle = read(pkg, 'lib/client.js')
    for (const name of meta.files.filter(path => path.endsWith('.js'))) {
      const local = read(pkg, name).match(/\b[a-z]:[\\/]|file:\/\/\/|\/(?:Users|home|private\/var|tmp)\/|sourceMappingURL=data:/i)
      assert.equal(local?.[0], undefined, pkg + '/' + name + ': ' + local?.[0])
    }
    const remote = bundle.match(/(?:https?:\/\/(?!www\.w3\.org\/)|data:image\/(?:webp|png);base64)/i)
    assert.equal(remote?.[0], undefined, pkg + ': non-local resource at ' + remote?.index)
    const { PLATFORM_MODULES } = await import('../' + (pkg === 'skin-manager' ? 'orca-link' : pkg) + '/build/web-platform.ts')
    for (const [, request] of bundle.matchAll(/\brequire\(["']([^"']+)["']\)/g)) {
      assert.ok(PLATFORM_MODULES.includes(request), request)
    }
    const loads = []
    runInNewContext(bundle, { window: { __ModuleLoader__: { load: entry => loads.push(entry) } } }, { timeout: 5000 })
    assert.equal(loads.length, 1)
    assert.equal(loads[0].id, meta.name)
    const styles = loads[0].meta().stylesheets
    const scope = pkg === 'skin-manager' ? undefined : json(pkg, 'skin.json').bodyAttr
    const paths = files(join(repository, pkg, 'src/client')).filter(path => path.endsWith('.module.css'))
    for (const path of paths) {
      const key = path.slice(join(repository, pkg).length + 1).replaceAll('\\', '/')
      assert.ok(styles[key]?.text().length > 0, key)
      checkCss(readFileSync(path, 'utf8'), scope, pkg === 'skin-manager')
    }
  })
}

test('both skins track the reviewed host and ship attributable artwork', () => {
  const bridge = json('.agents/dsh-scaffold.json')
  if (bridge.shared.notes === 'link' || bridge.shared.knowledge === 'link') {
    assert.ok(read('AGENTS.md').includes('<!-- dsh-agent-scaffold:v1 -->'))
  }
  for (const skill of bridge.shared.skills) {
    if (skill.mode !== 'link') assert.ok(existsSync(join(repository, '.agents/skills', skill.name, 'SKILL.md')))
  }
  assert.deepEqual(bridge.consumers.map(c => c.id).sort(), [...skins].sort())
  if ((process.env.GITHUB_BASE_REF || process.env.GITHUB_REF_NAME) === 'main') {
    assert.doesNotMatch(fixture.hostVersion, /-alpha\b/)
  }
  const widths = json('orca-link/tests/fixtures/conversation-width.json')
  const release = hostRelease(fixture.hostVersion)
  const active = widths.variants.filter(variant => variant.hostCommit === fixture.hostCommit)
  assert.equal(active.length, 1)
  assert.equal(active[0].label, release.tag)
  assert.match(read('orca-link/tests/fixtures/DSH-LICENSE'), /MIT License[\s\S]+DeepSeek/)
  assert.ok(read('orca-link/NOTICE').includes(fixture.hostCommit))
  for (const id of skins) {
    const meta = json(id, 'package.json')
    const skin = json(id, 'skin.json')
    const { host } = bridge.consumers.find(c => c.id === id)
    assert.equal(host.version, fixture.hostVersion)
    assert.equal(host.sha, fixture.hostCommit)
    assert.equal(host.ref, host.sha)
    assert.equal(host.repository, widths.repository)
    assert.equal(skin.id, id)
    assert.equal(skin.package, meta.name)
    assert.ok(read(id, 'cordis.patch.yml').includes('- id: ' + skin.wiring.id + '\n'))
    assert.ok(coversHost(meta.peerDependencies['@deepseek-ai/dsh'], fixture.hostVersion))
    assert.match(skin.dshCompatibility, /^\d+\.\d+\.\d+rc\d+$/)
    if (release.compatibility) assert.equal(skin.dshCompatibility, release.compatibility)
    for (const file of ['NOTICE', 'LICENSE-ARTWORK', 'skin.json', 'skin.build.json', 'assets/runtime', 'assets/icons/*.ico', 'preview']) {
      assert.ok(meta.files.includes(file), id + ': ' + file)
    }
    for (const item of [...Object.values(skin.preview), skin.desktopIcon, 'LICENSE-ARTWORK']) {
      assert.ok(existsSync(join(repository, id, item)), item)
    }
    const notice = read(id, 'NOTICE')
    for (const credit of ['CC BY-NC-SA 4.0', 'assets/plugin-icons', '上善', 'pixiv.net/users/62155430', 'Small-tailqwq']) {
      assert.ok(notice.includes(credit), id + ' is missing ' + credit)
    }
    if (id === 'maid-atelier') assert.match(notice, /ZipZipPipe[\s\S]+pixiv.net\/users\/18604994/)
    const runtime = readdirSync(join(repository, id, 'assets/runtime')).filter(path => path !== 'manifest.json')
    assert.deepEqual(runtime.sort(), json(id, 'assets/runtime/manifest.json'))
  }
})

test('the two boot illustrations retain transparent margins and opaque artwork', async () => {
  const sharp = require('sharp')
  const module = read('maid-atelier/src/client/boot-error-art.generated.ts')
  const assets = join(repository, 'maid-atelier/assets')
  const names = new Set()
  for (const side of ['left', 'right']) {
    const data = readFileSync(join(assets, 'boot-error', side + '.webp'))
    const name = createHash('sha256').update(data).digest('hex') + '.webp'
    names.add(name)
    assert.ok(module.includes(`MAID_BOOT_ERROR_${side.toUpperCase()} = skinAssetUrl('${name}')`))
    assert.ok(readFileSync(join(assets, 'runtime', name)).equals(data))
    const { data: alpha, info: { width, height } } = await sharp(data).extractChannel('alpha').raw().toBuffer({ resolveWithObject: true })
    assert.ok(alpha.includes(255))
    assert.ok(alpha.every((value, i) => {
      const edge = i < width || i >= width * (height - 1) || i % width === 0 || i % width === width - 1
      return !edge || value === 0
    }))
  }
  assert.equal(names.size, 2)
})

function checkArtwork(source, skin) {
  const { window } = new JSDOM(source, { contentType: 'image/svg+xml' })
  try { checkGeometry(window.document, skin) }
  finally { window.close() }
}

function checkGeometry(doc, skin) {
  const svg = doc.documentElement
  assert.equal(svg.namespaceURI, 'http://www.w3.org/2000/svg')
  assert.deepEqual(['width', 'height', 'viewBox'].map(name => svg.getAttribute(name)), ['36', '36', '0 0 36 36'])
  const ids = new Set()
  for (const el of doc.querySelectorAll('*')) {
    assert.equal(el.namespaceURI, svg.namespaceURI)
    assert.match(el.localName, /^(svg|defs|g|path|rect|circle|ellipse|line|polyline|polygon|linearGradient|stop|mask|clipPath)$/)
    for (const { name, value } of el.attributes) {
      assert.doesNotMatch(name, /^(?:on|style$|.*href$)/i)
      for (const [, ref] of value.matchAll(/url\((.*?)\)/gi)) {
        assert.ok(ref.startsWith('#') && doc.getElementById(ref.slice(1)), ref)
      }
    }
    if (el.id) {
      assert.match(el.id, skin === 'maid-atelier' ? /^maid-/ : /^orca-/)
      assert.ok(!ids.has(el.id), el.id)
      ids.add(el.id)
    }
    if (skin === 'orca-link') {
      assert.doesNotMatch(el.localName, /^(circle|ellipse)$/)
      assert.doesNotMatch(el.getAttribute('d') ?? '', /[acqst]/i)
      assert.notEqual(el.getAttribute('stroke-linecap'), 'round')
      assert.notEqual(el.getAttribute('stroke-linejoin'), 'round')
    }
  }
}

test('rejects non-geometric, externally bound and ambiguous artwork', () => {
  const check = content => checkArtwork('<svg xmlns="http://www.w3.org/2000/svg" width="36" height="36" viewBox="0 0 36 36">' + content + '</svg>', 'orca-link')
  for (const invalid of ['<script/>', '<foreignObject/>', '<path style="fill:red"/>',
    '<g id="orca-a"/><g id="orca-a"/>', '<path fill="url(#missing)"/>',
    '<path fill="url(//cdn.invalid/a)"/>', '<path d="M0 0Q1 1 2 2"/>']) {
    assert.throws(() => check(invalid), assert.AssertionError, invalid)
  }
})

test('both preset sets use local 36px SVG geometry and embed the reviewed originals', () => {
  const names = id => readdirSync(join(repository, id, 'assets/plugin-icons')).sort()
  assert.deepEqual(names(skins[0]), names(skins[1]))
  const keys = PRESET_PLUGIN_ICONS.map(icon => icon.item ?? icon.package)
  assert.equal(new Set(keys).size, keys.length)
  for (const id of skins) {
    for (const file of names(id)) {
      try { checkArtwork(read(id, 'assets/plugin-icons', file), id) }
      catch (error) { throw new Error(id + '/' + file + ': ' + error.message, { cause: error }) }
    }
    assert.equal(read(id, 'src/client/plugin-icons.generated.module.css'), presetPluginIconCss(join(repository, id)))
  }
})
