import { spawnSync } from 'node:child_process'
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { repository } from './inventory.mjs'

// Run the consumers against temporary candidates, including both skins when
// synchronizing. A zero exit from a stale filter or a skipped suite is insufficient.
export function probeFixtures({ icons, width }) {
  const directory = mkdtempSync(join(tmpdir(), 'dsh-candidates-'))
  const env = { ...process.env }
  const probe = (skin, suite, pattern) => {
    const cwd = join(repository, skin)
    const report = join(directory, skin + '-' + suite + '.json')
    const args = [join(cwd, 'node_modules/vitest/vitest.mjs'), 'run', 'tests/' + suite + '.spec.ts',
      '--reporter=default', '--reporter=json', '--outputFile=' + report]
    if (pattern) args.push('-t', pattern)
    const result = spawnSync(process.execPath, args, { cwd, stdio: 'inherit', env })
    if (result.error) throw result.error
    if (result.status !== 0) return []
    const summary = JSON.parse(readFileSync(report, 'utf8'))
    if (!pattern && summary.numPendingTests) return []
    return summary.testResults.flatMap(file => file.assertionResults).filter(item => item.status === 'passed')
  }
  const results = {}
  try {
    if (icons) {
      env.DSH_ICON_FIXTURE = join(directory, 'icons.json')
      writeFileSync(env.DSH_ICON_FIXTURE, JSON.stringify(icons))
      const cases = probe('orca-link', 'icons')
      results.icons = cases.filter(item => item.ancestorTitles.includes('official host icon inventory')).length === icons.icons.length
        && cases.filter(item => item.title.includes('loader fixtures pin')).length === icons.loaders.length
    }
    if (width) {
      env.DSH_WIDTH_FIXTURE = join(directory, 'width.json')
      writeFileSync(env.DSH_WIDTH_FIXTURE, JSON.stringify(width))
      const pattern = 'styles both width handles'
      const cases = probe('orca-link', 'apply', icons ? undefined : pattern)
      results.width = cases.filter(item => item.title.includes(pattern)).length === width.variants.length
      if (icons) results.permissions = probe('maid-atelier', 'apply', 'matches permission colours').length === 1
    }
    return results
  } finally {
    rmSync(directory, { recursive: true, force: true })
  }
}
