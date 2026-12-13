import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { probeFixtures } from '../../scripts/style-audit/fixture-probe.mjs'
import { join, resolve } from 'node:path'
import { parseArgs } from 'node:util'
import { bindingChanges } from '../../scripts/style-audit/host-contracts.mjs'

const root = resolve(import.meta.dirname, '..')

if (import.meta.main) {
  const { values } = parseArgs({ options: {
    source: { type: 'string' }, ref: { type: 'string' },
  } })
  if (!values.source || !values.ref) {
    throw new Error('Usage: npm run test:host-structure -- --source <official-dsh-checkout> --ref <tag-or-sha>')
  }
  const fixture = JSON.parse(readFileSync(join(root, 'tests/fixtures/conversation-width.json'), 'utf8'))
  const git = (...args) => execFileSync('git', ['-C', resolve(values.source), ...args], {
    encoding: 'utf8', maxBuffer: 1024 * 1024,
  }).trim()
  const commit = git('rev-parse', '--verify', '--end-of-options', `${values.ref}^{commit}`)
  const paths = [...new Set(fixture.variants.flatMap(variant => Object.keys(variant.sources)))]
  const tree = git('ls-tree', '-r', '--format=%(path)%x09%(objectname)', commit, '--', ...paths)
  const blobs = new Map(tree.split('\n').map(line => line.split('\t')))
  const nearest = fixture.variants.map(variant => bindingChanges(variant.sources, blobs)).sort((a, b) => a.length - b.length)[0]
  console.log('DSH ' + commit + ': ' + fixture.contract + ' (conversation width handles only)')
  if (nearest.length) {
    for (const change of nearest) console.error('NEEDS_REVALIDATION', change)
    process.exitCode = 1
  } else process.exitCode = probeFixtures({ width: fixture }).width ? 0 : 1
}
