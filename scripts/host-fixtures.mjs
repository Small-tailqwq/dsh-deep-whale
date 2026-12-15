import { execFileSync } from 'node:child_process'
import { mkdtempSync, mkdirSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { isDeepStrictEqual, parseArgs } from 'node:util'
import { renderHostIcons } from '../orca-link/scripts/render-host-icons.mjs'
import { iconCandidate } from '../orca-link/scripts/test-host-icons.mjs'
import { probeFixtures } from './style-audit/fixture-probe.mjs'
import { hostRelease } from './host-release.mts'
import { hostSources, repository, skins } from './style-audit/inventory.mjs'
import { surfaceInventory } from './style-audit/surface.mjs'
import { fixtureInputs, scanTestFixtures } from './style-audit/test-fixtures.mjs'
import { bindingChanges, managerContracts, skinSlotContracts, widthCandidate } from './style-audit/host-contracts.mjs'

const official = 'https://github.com/deepseek-ai/deepseek-harness.git'
const bridgeFile = '.agents/dsh-scaffold.json'
const iconFile = 'orca-link/tests/fixtures/dsh-icons.json'
const widthFile = 'orca-link/tests/fixtures/conversation-width.json'
const noticeFile = 'orca-link/NOTICE'
const read = path => readFileSync(join(repository, path), 'utf8')
const json = path => JSON.parse(read(path))
const encode = value => JSON.stringify(value, null, 2) + '\n'
const sha = /^[0-9a-f]{40}$/

function load(source, ref, local) {
  const commit = sha.test(ref)
  if (!local && commit) throw new Error('Use an official dsh-v tag or supply a trusted checkout for a SHA')
  const release = commit ? undefined : hostRelease(ref.replace(/^dsh-v/, ''))
  const git = (...args) => execFileSync('git', ['-C', source, ...args], { encoding: 'utf8', timeout: 120000 })
  if (!local) {
    const tag = 'refs/tags/' + release.tag
    git('fetch', '--quiet', '--no-tags', '--no-recurse-submodules', '--depth=1', official, tag + ':' + tag)
  }
  const host = hostSources(source, release ? 'refs/tags/' + release.tag : ref)
  if (release && release.version !== host.version) throw new Error('DSH tag and package version disagree')
  if (JSON.parse(git('show', host.commit + ':package.json')).name !== '@deepseek-ai/dsh-root') throw new Error('Not a DSH source tree')
  return host
}

export function planMetadata(host, bridge, skindata, icon, notice) {
  const release = hostRelease(host.version)
  const issues = []
  const next = structuredClone(bridge)
  if (!isDeepStrictEqual(next.consumers.map(item => item.id).sort(), [...skins].sort())) throw new Error('Invalid DSH consumers')
  for (const item of next.consumers) {
    const { range, lock, compatibility } = skindata[item.id]
    if (range !== release.range || lock !== release.range) issues.push(item.id + ': expected approved peer and lock ' + release.range)
    if (release.compatibility && release.compatibility !== compatibility) issues.push(item.id + ': RC has not been verified in skin.json')
    if (item.host.repository !== official) issues.push(item.id + ': unexpected host repository')
    if (item.host.version === host.version && item.host.sha !== host.commit) issues.push(item.id + ': same version, different SHA')
    if (item.host.version !== host.version && (item.host.version !== icon.hostVersion || item.host.sha !== icon.hostCommit)) {
      issues.push(item.id + ': inconsistent previous baseline')
    }
    Object.assign(item.host, { version: host.version, ref: host.commit, sha: host.commit })
  }
  if (!sha.test(icon.hostCommit) || !notice.includes(icon.hostCommit)) issues.push('Review the original icon attribution')
  return { bridge: next, notice: notice.replace(icon.hostCommit, host.commit), issues }
}

// Only publish validated candidates. Recheck the read set after the probes and
// roll back earlier replacements if a subsequent rename fails.
export function applyChanges(root, changes) {
  const done = []
  const write = (path, content) => {
    const temp = path + '.host-' + process.pid
    writeFileSync(temp, content, { flag: 'wx' })
    try { renameSync(temp, path) } finally { rmSync(temp, { force: true }) }
  }
  try {
    for (const [file, { before, after }] of changes) {
      const path = join(root, file)
      if (readFileSync(path, 'utf8') !== before) throw new Error('Changed during validation: ' + file)
      write(path, after)
      done.push({ path, before, after })
    }
  } catch (error) {
    for (const { path, before, after } of done.reverse()) {
      if (readFileSync(path, 'utf8') === after) write(path, before)
    }
    throw error
  }
}

export function run(options) {
  const bridge = json(bridgeFile)
  const fixture = json(iconFile)
  const widths = json(widthFile)
  const checked = [bridgeFile, iconFile, widthFile, noticeFile]
  const original = new Map(checked.map(file => [file, read(file)]))
  const skindata = Object.fromEntries(skins.map(skin => [skin, {
    range: json(skin + '/package.json').peerDependencies['@deepseek-ai/dsh'],
    lock: json(skin + '/package-lock.json').packages[''].peerDependencies['@deepseek-ai/dsh'],
    compatibility: json(skin + '/skin.json').dshCompatibility,
  }]))
  const peer = skindata[skins[0]].range.split(' ')[0].replace(/^>=/, '')
  const pin = bridge.consumers[0].host
  const selected = options.ref || (options.source && pin.version === peer ? pin.sha : peer)
  const temp = options.source ? null : mkdtempSync(join(tmpdir(), 'dsh-fixtures-'))
  const source = temp ?? resolve(options.source)
  const report = { status: 'error', issues: [], pending: [], written: [] }
  const { issues } = report
  try {
    if (temp) execFileSync('git', ['init', '--bare', '--quiet', temp])
    const host = load(source, selected, !temp)
    const target = surfaceInventory(host)
    report.target = { version: host.version, commit: host.commit, sources: host.sources.size }
    const prior = options.base ?? (fixture.hostCommit === host.commit ? null : temp ? fixture.hostVersion : fixture.hostCommit)
    let base
    if (prior) {
      base = surfaceInventory(load(source, prior, !temp))
      if (!options.base && base.commit !== fixture.hostCommit) throw new Error('Previous release tag no longer matches the icon baseline')
      report.base = { version: base.version, commit: base.commit }
    }
    report.slots = skinSlotContracts(target, base)
    issues.push(...report.slots.issues)
    report.tests = scanTestFixtures(fixtureInputs(), target, base)
    for (const item of report.tests.findings.filter(f => f.level === 'review')) {
      issues.push(item.file + ':' + item.line + ' ' + item.code + ' ' + item.key)
    }
    report.manager = managerContracts(host, json('skin-manager/tests/fixtures/experimental-icons.json'), read('skin-manager/tests/fixtures/primitives.tsx'))
    issues.push(...report.manager.issues)
    const meta = planMetadata(host, bridge, skindata, fixture, original.get(noticeFile))
    issues.push(...meta.issues)
    const license = execFileSync('git', ['-C', source, 'show', host.commit + ':LICENSE'], { encoding: 'utf8' })
    if (license.trim() !== read('orca-link/tests/fixtures/DSH-LICENSE').replaceAll('\r\n', '\n').trim()) issues.push('Review DSH license')
    const width = widthCandidate(widths, host, fixture.hostCommit)
    report.width = width.changes
    for (const item of width.changes) issues.push('Review conversation width: ' + item.path)
    report.icons = { changes: bindingChanges(fixture.sources, host.blobs), loaders: fixture.loaders.map(loader => ({
        component: loader.component, changes: bindingChanges(loader.sources, host.blobs),
      })) }
    if (pin.version === host.version && pin.sha !== host.commit) throw new Error('Unverified change to an existing DSH release')
    const rendered = renderHostIcons(source, host.commit, host)
    const icons = iconCandidate(fixture, rendered)
    report.icons.variants = rendered.icons.length
    report.icons.symbols = Object.keys(rendered.symbols).length
    issues.push(...icons.issues)
    const changes = new Map()
    function stage(file, value) {
      const before = original.get(file)
      if (typeof value === 'string' ? before === value : isDeepStrictEqual(JSON.parse(before), value)) return
      changes.set(file, { before, after: typeof value === 'string' ? value : encode(value) })
    }
    stage(bridgeFile, meta.bridge)
    stage(noticeFile, meta.notice)
    stage(iconFile, icons.target)
    if (width.target) stage(widthFile, width.target)
    report.pending = [...changes.keys()]
    if (options.write && !issues.length && changes.size) {
      report.probes = probeFixtures({ icons: icons.target, width: width.target })
      for (const [name, passed] of Object.entries(report.probes)) if (!passed) issues.push('Candidate tests failed: ' + name)
      if (!issues.length) {
        applyChanges(repository, changes)
        report.written = report.pending
        report.pending = []
      }
    }
    report.status = issues.length ? 'review' : report.pending.length ? 'stale' : 'ok'
  } catch (error) {
    issues.push(error.message)
  } finally {
    if (temp) rmSync(temp, { recursive: true, force: true })
  }
  if (options.out) {
    mkdirSync(resolve(options.out), { recursive: true })
    writeFileSync(resolve(options.out, 'host-fixtures.json'), encode(report))
  }
  for (const issue of issues) console.error(issue)
  console.log(JSON.stringify({ ...report.target, status: report.status, tests: report.tests?.files, sites: report.tests?.sites,
    slots: report.slots?.checked.length, fallback: report.slots?.fallback,
    hints: report.tests?.findings.filter(f => f.level === 'hint').length, pending: report.pending, written: report.written }))
  return report.status === 'ok' ? 0 : report.status === 'error' ? 2 : 1
}

if (import.meta.main) {
  const { values } = parseArgs({ options: {
    source: { type: 'string' }, ref: { type: 'string' }, base: { type: 'string' },
    out: { type: 'string' }, write: { type: 'boolean' }, help: { type: 'boolean' },
  } })
  if (values.help) {
    console.log('Usage: node scripts/host-fixtures.mjs [--ref dsh-vX.Y.Z-{alpha,rc}.N] [--base <tag>] [--out <dir>] [--write]\n'
      + 'Defaults to the peer floor and the official tag. --source <trusted DSH Git repository> also accepts full SHAs.\n'
      + 'Renders host TSX. --write requires approved package peers, locks and RC manifests. Exit 1 requires review or sync, 2 means incomplete.')
  } else process.exitCode = run(values)
}
