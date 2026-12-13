import assert from 'node:assert/strict'
import { execFileSync, spawnSync } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import test from 'node:test'
import { MANAGED_START, readSkinStates } from '../skin-manager/lib/index.js'
import { repository, skins } from './style-audit/inventory.mjs'

function fixture(t) {
  const home = mkdtempSync(join(tmpdir(), 'skin-tools-'))
  t.after(() => rmSync(home, { recursive: true, force: true }))
  return {
    home,
    command(script, ...args) {
      return spawnSync(process.execPath, [join(repository, 'scripts', script + '.mjs'), ...args], {
        cwd: home, env: { ...process.env, DSH_HOME: home }, encoding: 'utf8',
      })
    },
  }
}

test('maintenance tools have standalone help without a DSH checkout or running profile', t => {
  const { command } = fixture(t)
  for (const script of ['stage-mutual-exclusion', 'scan-host-icons', 'host-fixtures']) {
    const result = command(script, '--help')
    assert.equal(result.status, 0, result.stderr)
    assert.match(result.stdout, /Usage:/)
  }
})

test('icon scan compares committed drawings and motion even when host exports are incomplete', t => {
  const { home, command } = fixture(t)
  const git = (...args) => execFileSync('git', [
    '-c', 'user.name=Fixture', '-c', 'user.email=fixture@example.invalid', '-c', 'commit.gpgSign=false',
    '-c', 'core.hooksPath=no-hooks', '-c', 'core.autocrlf=false', ...args,
  ], { cwd: home, encoding: 'utf8' }).trim()
  const client = 'packages/client/example/src'
  const store = (name, data) => writeFileSync(join(home, client, name), data)
  const commit = () => {
    git('add', '.')
    git('commit', '-qm', 'fixture')
    return git('rev-parse', 'HEAD')
  }
  git('init', '-q')
  mkdirSync(join(home, client), { recursive: true })
  writeFileSync(join(home, 'package.json'), '{"version":"0.0.0-test"}')
  store('icon.tsx', 'const Old = () => <svg><path d="M0 0"/></svg>')
  const base = commit()
  store('icon.tsx', 'const New = () => <svg><path d="M1 1"/></svg>')
  store('style.css', '.spinner { animation: spin 1s infinite }')
  const ref = commit()
  store('icon.tsx', 'const Dirty = () => null')
  const output = join(home, 'scan.json')
  const result = command('scan-host-icons', '--repo', repository, '--source', home,
    '--base', base, '--ref', ref, '--output', output)
  assert.equal(result.status, 1, result.stderr)
  const { host, items, errors, checks } = JSON.parse(readFileSync(output, 'utf8'))
  assert.deepEqual(host, { targetCommit: ref, baseCommit: base, targetVersion: '0.0.0-test' })
  assert.ok(errors.some(e => e.source === 'render-host-icons'))
  assert.deepEqual(checks, { sharedSpriteUnchanged: true, cleanupRestoresOriginal: true })
  assert.ok(items.some(i => i.kind === 'inline' && i.owner === 'New' && i.change === 'added'))
  assert.ok(items.some(i => i.id.endsWith('#Old:svg1') && i.change === 'removed'))
  assert.ok(items.some(i => i.kind === 'css-animation' && i.status === 'needs-review' && i.change === 'added'))
  assert.equal(git('rev-parse', 'HEAD'), ref)
  assert.equal(readFileSync(join(home, client, 'icon.tsx'), 'utf8'), 'const Dirty = () => null')
})

test('stage only known skins in both layers, preserving unrelated records and failing before writes', t => {
  const { home, command } = fixture(t)
  const run = (...args) => command('stage-mutual-exclusion', ...args)
  const profile = join(home, 'profiles', 'my-web', 'cordis.patch.yml')
  const shared = join(home, 'cordis.patch.yml')
  const original = '- id: unrelated\n  disabled: false\n'
  writeFileSync(shared, original)
  const catalog = skins.map(id => ({
    id, wiringId: JSON.parse(readFileSync(join(repository, id, 'skin.json'), 'utf8')).wiring.id,
  }))
  const target = ['--profile', 'my-web', '--target', skins[0]]
  for (const bad of [['--target', 'unknown'], [...target, '--typo'], [...target, '--profile', 'web'],
    ['--profile', '..', '--target', skins[0]], ['--profile', '.', '--target', skins[0]]]) {
    assert.notEqual(run(...bad).status, 0)
  }
  const plan = run(...target, '--dry-run')
  assert.equal(plan.status, 0, plan.stderr)
  assert.deepEqual(JSON.parse(plan.stdout).patchPaths, [profile, shared])
  assert.equal(existsSync(profile), false)
  assert.equal(readFileSync(shared, 'utf8'), original)
  for (const id of [...skins, 'official', 'official']) {
    const result = run('--profile', 'my-web', '--target', id)
    assert.equal(result.status, 0, result.stderr)
    for (const path of [profile, shared]) {
      const source = readFileSync(path, 'utf8')
      const disabled = readSkinStates(source, catalog)
      assert.equal(source.split(MANAGED_START).length, 2)
      for (const entry of catalog) assert.equal(disabled.get(entry.wiringId), entry.id !== id)
      if (path === shared) assert.ok(source.startsWith(original))
    }
  }
  const before = readFileSync(profile, 'utf8')
  writeFileSync(shared, MANAGED_START)
  for (const args of [target, [...target, '--dry-run']]) {
    const failed = run(...args)
    assert.notEqual(failed.status, 0)
    assert.match(failed.stderr, /managed-section-is-incomplete/)
    assert.equal(readFileSync(profile, 'utf8'), before)
    assert.equal(readFileSync(shared, 'utf8'), MANAGED_START)
  }
})
