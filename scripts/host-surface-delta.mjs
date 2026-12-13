import { mkdirSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { parseArgs } from 'node:util'
import { skins, cssInventory, queryInventory, hostSources } from './style-audit/inventory.mjs'
import { surfaceInventory, skinSurface, surfaceDelta, surfaceReviewCount, surfaceMarkdown } from './style-audit/surface.mjs'

const { values } = parseArgs({ options: { source: { type: 'string' }, base: { type: 'string' }, ref: { type: 'string' }, out: { type: 'string' } } })
if (!values.source || !values.base || !values.ref) throw new Error('Usage: node scripts/host-surface-delta.mjs --source <official-dsh> --base <previous-sha> --ref <sha> [--out <directory>]')
const base = surfaceInventory(hostSources(values.source, values.base))
const target = surfaceInventory(hostSources(values.source, values.ref))
const tokens = Object.fromEntries(skins.map(skin => [skin, skinSurface(skin, [...cssInventory(skin).rows, ...queryInventory(skin)])]))
const delta = surfaceDelta(base, target, tokens)
const summary = { base: `${base.version} @ ${base.commit}`, target: `${target.version} @ ${target.commit}`,
  retired: delta.retired.length, consumers: delta.consumers.length, reshaped: delta.reshaped.filter(item => item.referenced).length,
  addedAttributes: delta.addedAttributes.length, uncoveredAttributes: delta.addedAttributes.filter(item => !item.coveredBy.length).length,
  review: surfaceReviewCount(delta) }
if (values.out) {
  const output = resolve(values.out)
  mkdirSync(output, { recursive: true })
  writeFileSync(join(output, 'surfaces.json'), `${JSON.stringify({ schema: 1, summary, ...delta }, null, 2)}\n`)
  writeFileSync(join(output, 'surfaces.md'), [`# 宿主表面差异`, '', `DSH ${summary.base} → ${summary.target}。`, '', ...surfaceMarkdown(delta).slice(2)].join('\n'))
  console.log(`Reports: ${join(output, 'surfaces.md')}`)
} else {
  console.log(surfaceMarkdown(delta).join('\n'))
}
console.log(JSON.stringify(summary, null, 2))
// Review items are expected on every upgrade; they keep the run from reading as green.
process.exitCode = summary.review ? 2 : 0
