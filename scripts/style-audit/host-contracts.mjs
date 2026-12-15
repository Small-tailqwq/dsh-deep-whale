import { isDeepStrictEqual } from 'node:util'
import { BRAND_MARK_SLOT, BRAND_NAME_SLOT, FRAME_SLOT, HEADLINE_SLOT, INPUT_OVERLAY_SLOT, SESSION_ACTION_SLOT } from '../../shared/skin-slots.mts'
import { ts } from './inventory.mjs'

function parse(path, text) {
  if (!text) throw new Error('Missing host contract: ' + path)
  const source = ts.createSourceFile(path, text, ts.ScriptTarget.Latest, true)
  if (source.parseDiagnostics.length) throw new Error('Cannot parse ' + path + ': ' + source.parseDiagnostics[0].messageText)
  return source
}

// Both React occupants and typography depend on the shape of these anchors.
const skinSlots = [
  [HEADLINE_SLOT, 'hoc', 'root', true],
  [FRAME_SLOT, 'hoc', 'root'],
  [INPUT_OVERLAY_SLOT, 'list', 'session'],
  [SESSION_ACTION_SLOT, 'hoc', 'root'],
  [BRAND_MARK_SLOT, 'single', 'root'],
  [BRAND_NAME_SLOT, 'single', 'root'],
  ['sidebar.workspaces', 'single', 'root'],
  ['conversation.hero.brand.mark', 'single', 'root'],
  ['conversation.chat.flow', 'single', 'session'],
  ['conversation.composer.bar', 'single', 'session-maybe'],
  ['conversation.input.model', 'single', 'session'],
  ['conversation.input.model.label', 'single', 'session', true],
]

export function skinSlotContracts(target, base) {
  const issues = [], checked = [], fallback = []
  for (const [name, kind, scope, inline = false] of skinSlots) {
    const actual = target.slots.declarations.get(name)
    const render = target.slots.renders.get(name)
    // The first two 0.3 RC tags predate the headline layer. Some desktop
    // builds with the same version already have it, so inspect the source.
    if (name === HEADLINE_SLOT && !actual && !render && !base?.slots.declarations.has(name)
      && /^0\.3\.0-rc\.[12]$/.test(target.version)) {
      fallback.push(name)
      continue
    }
    checked.push(name)
    if (!isDeepStrictEqual(actual, { kind, scope, inline })) {
      issues.push(`Review slot ${name}: expected ${kind}/${scope}${inline ? ' inline' : ''}, found ${JSON.stringify(actual) ?? 'no declaration'}`)
    }
    if (!render) issues.push('Review missing slot renderer: ' + name)
    else if (kind === 'hoc' && !render.children) issues.push('Review slot children: ' + name)
    if (name === FRAME_SLOT && render && !render.hero) issues.push('Review frame hero prop: ' + name)
  }
  return { checked, fallback, issues }
}

export function visibleBundles(text) {
  const source = parse('plugin-manager.ts', text)
  const read = name => {
    const decl = source.statements.filter(ts.isVariableStatement).flatMap(item => [...item.declarationList.declarations])
      .find(item => item.name.text === name)?.initializer
    const items = decl?.arguments?.[0]
    if (!decl || !ts.isNewExpression(decl) || decl.expression.getText(source) !== 'Set'
      || !items || !ts.isArrayLiteralExpression(items) || !items.elements.every(ts.isStringLiteral)) {
      throw new Error('Review the host declaration for ' + name)
    }
    return new Set(items.elements.map(item => item.text))
  }
  const hidden = read('HIDDEN_BUNDLES')
  return [...read('EXPERIMENTAL_BUNDLES')].filter(item => !hidden.has(item)).sort()
}

// Compare JSX bindings and defaults, ignoring CSS module identifiers and event bodies.
export function primitiveShape(text, name) {
  const source = parse(name + '.tsx', text)
  let component
  const locate = node => {
    if ((ts.isFunctionDeclaration(node) || ts.isFunctionExpression(node)) && node.name?.text === name) component = node
    else ts.forEachChild(node, locate)
  }
  locate(source)
  const props = component?.parameters[0]?.name
  if (!props || !ts.isObjectBindingPattern(props)) throw new Error('Review ' + name + ' props')
  const elements = []
  const visit = node => {
    if (ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node)) {
      const attrs = node.attributes.properties.map(attr => {
        if (ts.isJsxSpreadAttribute(attr)) return attr.getText(source)
        const key = attr.name.getText(source)
        return key === 'className' || key.startsWith('on') ? key : attr.getText(source)
      })
      elements.push({ tag: node.tagName.getText(source), attrs: attrs.sort() })
    }
    ts.forEachChild(node, visit)
  }
  visit(component.body)
  if (!elements.length) throw new Error('No native controls in ' + name)
  return { props: props.elements.map(prop => prop.getText(source)).sort(), elements }
}

export function managerContracts(host, expected, primitives) {
  const issues = []
  let visible = null
  try {
    const actual = visibleBundles(host.sources.get('packages/util/official-bundles/src/plugin-manager.ts')?.text)
    visible = actual.length
    const reviewed = Object.keys(expected).map(name => '@deepseek-ai/dsh-' + name)
    for (const name of actual) if (!reviewed.includes(name)) issues.push('Review new artwork: ' + name)
    for (const name of reviewed) if (!actual.includes(name)) issues.push('Review hidden or removed plugin: ' + name)
  } catch (error) { issues.push(error.message) }
  for (const name of ['Button', 'Switch']) {
    try {
      const paths = [...host.sources.keys()].filter(path => path.startsWith('packages/client/ui-primitives/src/') && path.endsWith('/' + name + '.tsx'))
      if (paths.length !== 1) throw new Error('Review host primitive path: ' + name)
      const current = primitiveShape(host.sources.get(paths[0]).text, name)
      if (!isDeepStrictEqual(current, primitiveShape(primitives, name))) issues.push('Review primitives.tsx against ' + paths[0])
    } catch (error) { issues.push(error.message) }
  }
  return { visible, issues }
}

export function bindingChanges(sources, blobs) {
  if (!sources || !Object.keys(sources).length) throw new Error('Missing fixture source bindings')
  return Object.entries(sources).filter(([path, blob]) => blobs.get(path) !== blob)
    .map(([path, reviewed]) => ({ path, reviewed, target: blobs.get(path) ?? null }))
}

export function widthCandidate(width, host, previous) {
  const candidates = width.variants.map(variant => ({ variant, changes: bindingChanges(variant.sources, host.blobs) }))
  const nearest = candidates.sort((a, b) => a.changes.length - b.changes.length)[0]
  if (!nearest) throw new Error('No reviewed width variants')
  if (nearest.changes.length) return { changes: nearest.changes }
  const active = candidates.find(item => item.variant.hostCommit === host.commit)
  if (active?.changes.length) return { changes: active.changes }
  const match = active?.variant ?? nearest.variant
  const current = { ...match, label: 'dsh-v' + host.version, hostCommit: host.commit }
  const variants = match.hostCommit === previous || active
    ? width.variants.map(variant => variant === match ? current : variant)
    : [...width.variants, current]
  return { target: { ...width, variants }, changes: [] }
}
