import { readFileSync } from 'node:fs'
import { probeFixtures } from '../../scripts/style-audit/fixture-probe.mjs'
import { join, resolve } from 'node:path'
import { parseArgs } from 'node:util'
import { loaderSources, renderHostIcons } from './render-host-icons.mjs'

const root = resolve(import.meta.dirname, '..')

// Expected meanings are reviewed fixture data, never inferred from the matcher.
export function iconCandidate(fixture, rendered) {
  const names = new Map(fixture.icons.map(icon => [icon.component, icon.name]))
  const components = new Set(rendered.icons.map(icon => icon.component))
  const issues = rendered.errors.map(item => item.source + ': ' + item.error)
  if (!components.size || components.size !== rendered.icons.length || names.size !== fixture.icons.length) issues.push('Empty or duplicate icon components')
  for (const component of components) if (!names.get(component)) issues.push('Review name: ' + component)
  for (const component of names.keys()) if (!components.has(component)) issues.push('Review removal: ' + component)
  // HTML loaders are hand-reviewed projections. A new blob cannot be certified
  // by copying the old HTML or by replacing the hash with the current one.
  if (fixture.loaders.length !== Object.keys(loaderSources).length) issues.push('Review loader inventory')
  for (const [name, paths] of Object.entries(loaderSources)) {
    const loader = fixture.loaders.find(item => item.component === name)
    if (!loader?.html || Object.keys(loader.sources).length !== paths.length) issues.push('Review loader: ' + name)
    for (const path of paths) {
      if (!loader?.sources[path] || rendered.sources[path] !== loader.sources[path]) issues.push('Review ' + name + ': ' + path)
    }
  }
  return {
    issues,
    target: { ...rendered, loaders: fixture.loaders,
      icons: rendered.icons.map(icon => ({ ...icon, name: names.get(icon.component) ?? null })) },
  }
}

if (import.meta.main) {
  const { values } = parseArgs({ options: {
    source: { type: 'string' }, ref: { type: 'string' }, write: { type: 'boolean' },
  } })
  if (!values.source) throw new Error('Usage: npm run test:host-icons -- --source <trusted-official-dsh-checkout> [--ref <tag-or-sha>] [--write]')
  if (values.write) {
    const { run } = await import('../../scripts/host-fixtures.mjs')
    process.exitCode = run(values)
  } else {
    const fixture = JSON.parse(readFileSync(join(root, 'tests/fixtures/dsh-icons.json'), 'utf8'))
    const rendered = renderHostIcons(resolve(values.source), values.ref ?? fixture.hostCommit)
    const { issues, target } = iconCandidate(fixture, rendered)
    console.log('DSH ' + target.hostVersion + ' @ ' + target.hostCommit + ': ' + target.icons.length + ' SVG variants')
    for (const issue of issues) console.error(issue)
    process.exitCode = probeFixtures({ icons: target }).icons && !issues.length ? 0 : 1
  }
}
