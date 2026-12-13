#!/usr/bin/env node

import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { homedir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { parseArgs } from 'node:util'

const USAGE = 'Usage: node scripts/stage-mutual-exclusion.mjs --target <skin-id|official> [--profile <name>] [--dsh-home <path>] [--dry-run]'

function fail(message) {
  console.error(`${message}\n${USAGE}`)
  process.exit(1)
}

const { values, tokens } = parseArgs({ tokens: true, options: {
  target: { type: 'string' }, profile: { type: 'string', default: 'web' },
  'dsh-home': { type: 'string' }, 'dry-run': { type: 'boolean' }, help: { type: 'boolean', short: 'h' },
} })
if (values.help) {
  console.log(USAGE)
  process.exit(0)
}
const options = tokens.filter(token => token.kind === 'option').map(token => token.name)
if (new Set(options).size !== options.length) fail('duplicate option')
const { target, profile } = values
const home = values['dsh-home'] ?? process.env.DSH_HOME ?? join(homedir(), '.dsh')
if (!home.trim()) fail('empty DSH home')
const dshHome = resolve(home)
if (target === undefined) fail('missing required option --target')
if (!/^[a-zA-Z0-9._-]+$/.test(profile) || profile.endsWith('.')) fail(`invalid profile: ${profile}`)

const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const catalog = []
for (const entry of readdirSync(repoRoot, { withFileTypes: true })) {
  if (!entry.isDirectory()) continue
  const manifestPath = join(repoRoot, entry.name, 'skin.json')
  if (!existsSync(manifestPath)) continue
  const manifest = JSON.parse(readFileSync(manifestPath, 'utf8'))
  if (typeof manifest.id !== 'string' || typeof manifest.package !== 'string' || typeof manifest.wiring?.id !== 'string') {
    fail(`invalid skin manifest: ${manifestPath}`)
  }
  catalog.push({
    id: manifest.id,
    name: typeof manifest.name === 'string' ? manifest.name : manifest.id,
    package: manifest.package,
    wiringId: manifest.wiring.id,
    bodyAttr: typeof manifest.bodyAttr === 'string' ? manifest.bodyAttr : '',
    order: typeof manifest.order === 'number' ? manifest.order : 0,
  })
}
catalog.sort((left, right) => left.order - right.order || left.name.localeCompare(right.name))
if (catalog.length === 0) fail(`no skin.json manifests found under ${repoRoot}`)
if (target !== 'official' && !catalog.some(skin => skin.id === target)) fail(`unknown target skin: ${target}`)

const managerModule = join(repoRoot, 'skin-manager', 'lib', 'index.js')
if (!existsSync(managerModule)) fail(`missing committed manager bundle: ${managerModule}`)
const { useSkin, switchPatch } = await import(pathToFileURL(managerModule).href)
const patchPaths = [
  join(dshHome, 'profiles', profile, 'cordis.patch.yml'),
  join(dshHome, 'cordis.patch.yml'),
]
if (values['dry-run']) {
  for (const path of patchPaths) switchPatch(existsSync(path) ? readFileSync(path, 'utf8') : '', target, catalog)
} else {
  useSkin(target, patchPaths, catalog)
}

console.log(JSON.stringify({
  target,
  dryRun: Boolean(values['dry-run']),
  skins: catalog.map(skin => ({ id: skin.id, wiringId: skin.wiringId, disabled: skin.id !== target })),
  patchPaths,
}, null, 2))
