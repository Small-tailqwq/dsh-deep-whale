import assert from 'node:assert/strict'
import { mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import test from 'node:test'
import { iconCandidate } from '../orca-link/scripts/test-host-icons.mjs'
import { applyChanges, planMetadata } from './host-fixtures.mjs'
import { coversHost, hostRelease } from './host-release.mts'
import { managerContracts, primitiveShape, skinSlotContracts, visibleBundles, widthCandidate } from './style-audit/host-contracts.mjs'
import { repository, skins } from './style-audit/inventory.mjs'
import { surfaceInventory } from './style-audit/surface.mjs'
import { scanTestFixtures } from './style-audit/test-fixtures.mjs'

const json = file => JSON.parse(readFileSync(join(repository, file), 'utf8'))
const old = 'a'.repeat(40), current = 'b'.repeat(40)
const fixture = { hostCommit: old, hostVersion: '1.2.3-rc.4' }
const host = { commit: current, version: '1.2.4-alpha.10' }

test('version boundaries follow the patch and channel without claiming an alpha as an RC', () => {
  assert.deepEqual(hostRelease('1.2.9-rc.10'), {
    tag: 'dsh-v1.2.9-rc.10', version: '1.2.9-rc.10', range: '>=1.2.9-rc.10 <1.2.10-0',
    compatibility: '1.2.9rc10', admitted: ['1.2.9-rc.10', '1.2.9-rc.11', '1.2.9'],
    refused: ['1.2.9-rc.9', '1.2.9-alpha.1', '1.2.10-alpha.1', '1.2.10'],
  })
  const alpha = hostRelease(host.version)
  assert.equal(alpha.compatibility, undefined)
  assert.ok(alpha.admitted.includes('1.2.4-rc.1'))
  assert.ok(alpha.refused.includes('1.2.4-alpha.9'))
  for (const invalid of ['1.2.3', '01.2.3-alpha.1', '1.2.3-rc.01', '1.2.3-beta.2', '1.2.3-rc.2~1', '--all']) {
    assert.throws(() => hostRelease(invalid), /Expected a DSH/)
  }
})

test('a peer may start at an earlier prerelease of the verified patch', () => {
  const range = '>=1.2.9-rc.2 <1.2.10-0'
  for (const version of ['1.2.9-rc.2', '1.2.9-rc.3', '1.2.9-rc.10']) assert.ok(coversHost(range, version), version)
  for (const version of ['1.2.9-rc.1', '1.2.9-alpha.3', '1.2.10-rc.3', '1.3.9-rc.3']) assert.ok(!coversHost(range, version), version)
  assert.ok(coversHost('>=1.2.9-alpha.4 <1.2.10-0', '1.2.9-rc.1'))
  for (const loose of ['>=1.2.9-rc.2', '>=1.2.9-rc.2 <1.3.0-0', '>=1.2.9-rc.2 <1.2.10-0 || *']) {
    assert.ok(!coversHost(loose, '1.2.9-rc.3'), loose)
  }
})

test('peers, locks, attribution and immutable release pins guard writes', () => {
  const bridge = json('.agents/dsh-scaffold.json')
  for (const consumer of bridge.consumers) Object.assign(consumer.host, { version: fixture.hostVersion, ref: old, sha: old })
  const plan = (release, notice = old) => planMetadata(release, bridge, packages, fixture, notice)
  const range = '>=1.2.4-alpha.10 <1.2.5-0'
  const packages = Object.fromEntries(skins.map(name => [name, { range, lock: range, compatibility: '1.2.3rc4' }]))
  const candidate = plan(host)
  assert.deepEqual(candidate.issues, [])
  assert.equal(candidate.notice, current)
  assert.ok(candidate.bridge.consumers.every(c => c.host.sha === current && c.host.ref === current && c.host.version === host.version))
  assert.equal(bridge.consumers[0].host.sha, old)
  assert.match(plan(host, 'unrelated').issues.join(), /attribution/)
  packages[skins[0]].lock = '>=0.1.0'
  assert.match(plan(host).issues.join(), /lock/)
  assert.match(plan({ ...host, version: '1.2.4-rc.1' }).issues.join(), /RC has not been verified/)
  assert.match(plan({ ...host, version: fixture.hostVersion }).issues.join(), /different SHA/)
})

function projected(text) {
  return surfaceInventory({ sources: new Map([
    ['src/slots.ts', { text: "type S = { 'conversation.rows': { kind: 'list' }; 'sidebar': { kind: 'single' } }" }],
    ['src/host.tsx', { text }],
    ['src/style.css', { text: '[data-retired] { color: red; }' }],
  ]) })
}

test('skin slot checks distinguish early RC fallback, missing renders and incompatible layers', () => {
  const headline = 'conversation.hero.headline'
  const version = '0.3.0-rc.2'
  const check = (text, base) => skinSlotContracts({ ...projected(text), version }, base)
  const declaration = `const children = { '${headline}': { kind: 'hoc', scope: 'root', inline: true } }`
  const rendered = `${declaration}
    renderSlot('${headline}', {}, { children: title })
    renderSlot('conversation.hero.frame', { hero }, { children: body })`
  const problems = text => check(text).issues.filter(issue => issue.includes(headline))
  assert.deepEqual(check('').fallback, [headline])
  assert.deepEqual(check(rendered).fallback, [])
  assert.deepEqual(problems(rendered), [])
  assert.ok(check('', projected(rendered)).issues.some(issue => issue.includes(headline)))
  assert.match(problems(declaration + `; ctx.slots.inject('${headline}', setup)`)[0], /missing slot renderer/)
  for (const change of [['hoc', 'single'], ['root', 'session'], ['inline: true', 'inline: false']]) {
    assert.match(problems(rendered.replace(...change))[0], /expected hoc\/root inline/)
  }
  assert.match(problems(rendered.replace('children: title', 'fallback: title'))[0], /slot children/)
  assert.ok(check(rendered.replace('{ hero }', '{}')).issues.some(issue => issue.includes('hero prop')))
})

const surface = projected(`
  const THEME = 'data-color-mode'
  body.toggleAttribute(THEME, true)
  root.dataset.sidePanel = ''
  renderSlot('main')
  const View = () => <div data-slot={key}><div data-slot-item="" data-mode="new" data-status={active} /><div data-slot-error={key} /></div>
`)
function scan(text, base) {
  return scanTestFixtures({ tests: new Map([['widget.spec.tsx', text]]), used: new Set(['data-retired']) }, surface, base)
}

test('DOM fixtures distinguish actual emitters, retired values, local probes and negative assertions', () => {
  const base = projected('const Old = () => <div data-retired="" data-mode="old" data-removed />')
  const report = scan(`
    // '<span data-retired></span>'
    expect(css).not.toContain('[data-retired]')
    root.dataset.sidePanel = ''
    root.setAttribute('data-color-mode', '')
    root.innerHTML = '<div data-slot="main"><div data-retired data-mode="old" data-status="maybe" data-fixture /></div>'
    const old = <aside data-removed />
    const missing = css.match(/display/)?.[0] ?? ''
    expect(missing).not.toBeNull()
  `, base)
  assert.deepEqual(report.findings.filter(f => f.level === 'review').map(f => [f.line, f.key]), [
    [6, 'data-retired'], [6, 'data-mode=old'], [7, 'data-removed'], [9, 'missing'],
  ])
  assert.deepEqual(report.findings.filter(f => f.level === 'hint').map(f => f.key), ['data-fixture'])
})

test('list slots require an item root in markup and imperative construction, including single-word slot names', () => {
  const result = scan(`
    const slot = document.createElement('div')
    slot.dataset.slot = 'conversation.rows'
    const row = document.createElement('span')
    slot.append(row)
    slot.innerHTML = '<div data-slot="conversation.rows"><i></i></div>'
    root.innerHTML = '<div data-slot="sidebar"><i></i></div><div data-slot="missing"></div>'
  `)
  assert.deepEqual(result.findings.map(f => f.code), ['missing-slot-item', 'missing-slot-item', 'unknown-slot'])
  const valid = scan(`
    const slot = document.createElement('div')
    slot.setAttribute('data-slot', 'conversation.rows')
    const item = document.createElement('div')
    item.dataset.slotItem = ''
    slot.append(item)
    root.innerHTML = '<div data-slot="conversation.rows"></div><div data-slot="conversation.rows"><i data-slot-error></i></div>'
  `)
  assert.deepEqual(valid.findings, [])
})

test('only identical width sources can reuse reviewed HTML, including across version changes', () => {
  const variant = { ...fixture, sources: { a: '1', b: '2' }, html: '<main />' }
  const width = { variants: [variant] }
  const update = blobs => widthCandidate(width, { ...host, blobs: new Map(Object.entries(blobs)) }, old)
  const pending = update({ a: '3' })
  assert.equal(pending.target, undefined)
  assert.deepEqual(pending.changes.map(item => item.target), ['3', null])
  const result = update(variant.sources).target
  assert.equal(result.variants[0].hostCommit, current)
  assert.equal(result.variants[0].html, variant.html)
  assert.equal(variant.hostCommit, old)
  assert.throws(() => widthCandidate({ variants: [{ sources: {} }] }, host), /Missing fixture/)
})

test('CSS module suffixes survive changing hashes and JSX rows use the host list contract', () => {
  const base = projected('')
  base.sources.set('old.module.css', { text: '.gone {} .frame {}' })
  const next = projected('const View = () => <div data-slot={key}><div data-slot-item="" /></div>')
  next.sources.set('new.module.css', { text: '.frame {}' })
  const result = scanTestFixtures({ used: new Set(), tests: new Map([['fixture.tsx', `
    const example = <div data-slot="conversation.rows"><p className="pI_x6G_frame" /></div>
    root.className = 'column_gone'
    root.innerHTML = '<div class="fixture_frame"></div>'
  `]]) }, next, base)
  assert.deepEqual(result.findings.map(item => [item.level, item.key]), [['review', 'conversation.rows'], ['review', 'gone']])
})

test('icon rendering cannot bless a stale HTML loader or infer new meanings', () => {
  const reviewed = json('orca-link/tests/fixtures/dsh-icons.json')
  const next = structuredClone(reviewed)
  assert.deepEqual(iconCandidate(reviewed, next).issues, [])
  next.icons.shift()
  next.icons.push({ component: 'Unknown', name: 'guessed', svg: '<svg />' })
  const path = Object.keys(reviewed.loaders[0].sources)[0]
  next.sources[path] = current
  const result = iconCandidate(reviewed, next)
  assert.equal(result.target.icons.at(-1).name, null)
  assert.match(result.issues.join(), /Review removal/)
  assert.match(result.issues.join(), /Review name: Unknown/)
  assert.match(result.issues.join(), /Review FileUpload/)
  assert.notEqual(result.target.loaders[0].sources[path], current)
  assert.ok(iconCandidate({ ...reviewed, loaders: [] }, reviewed).issues.length)
})

test('component bindings and visible experimental packages come from the host AST', () => {
  const plugin = "const HIDDEN_BUNDLES = new Set(['b']); const EXPERIMENTAL_BUNDLES = new Set(['a', 'b'])"
  assert.deepEqual(visibleBundles(plugin), ['a'])
  assert.throws(() => visibleBundles(plugin.replace("'a'", '...dynamic')), /Review the host/)
  const original = 'function Switch({label}) { return <button aria-label={label}/> }'
  assert.notDeepEqual(primitiveShape(original, 'Switch'), primitiveShape(original.replace('aria-label', 'title'), 'Switch'))
  const issues = managerContracts({ sources: new Map([['packages/util/official-bundles/src/plugin-manager.ts', { text: plugin }]]) }, { hidden: 'art' }, '').issues
  for (const pattern of [/new artwork/, /hidden or removed/, /Button/, /Switch/]) assert.match(issues.join(), pattern)
})

test('an intervening edit cancels the batch and restores earlier files byte for byte', t => {
  const dir = mkdtempSync(join(tmpdir(), 'fixture-write-'))
  t.after(() => rmSync(dir, { recursive: true, force: true }))
  writeFileSync(join(dir, 'a'), 'before\r\n')
  writeFileSync(join(dir, 'b'), 'other edit')
  const changes = new Map([['a', { before: 'before\r\n', after: 'after' }], ['b', { before: 'before', after: 'after' }]])
  assert.throws(() => applyChanges(dir, changes), /Changed during validation/)
  assert.equal(readFileSync(join(dir, 'a'), 'utf8'), 'before\r\n')
  assert.equal(readFileSync(join(dir, 'b'), 'utf8'), 'other edit')
  assert.deepEqual(readdirSync(dir).sort(), ['a', 'b'])
})

test('market hooks are external but retired host attributes inside the market still block', () => {
  const text = '<div data-dsh-market-plugins-tab data-dsh-market-fullscreen><span data-dshm-stuck data-retired /></div>'
  const used = new Set(['data-dsh-market-plugins-tab', 'data-dsh-market-fullscreen', 'data-dshm-stuck', 'data-retired'])
  const report = scanTestFixtures({ tests: new Map([['market.html', text]]), used }, surface)
  assert.deepEqual(report.findings.filter(f => f.level === 'review').map(f => f.key), ['data-retired'])
  assert.equal(report.findings.filter(f => f.level === 'hint').length, 3)
})
