// Host surface delta: which official DOM surfaces a host upgrade adds, reshapes
// or retires, set against the attributes the skins actually reference.
import { readFileSync } from 'node:fs'
import { join, relative } from 'node:path'
import { repository, files, portable, ts, css, selectorTokens, literal } from './inventory.mjs'

// Attributes the skins write themselves; the host never renders them.
export const SKIN_OWNED = /^data-(?:dsh-(?:maid-atelier|orca-link|whale-)|skin-|orca(?:-|$)|maid(?:-|$))/
const NAME = /^data-[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/
const SELECTOR_ATTRIBUTE = /\[\s*(data-[a-z][a-z0-9-]*)\s*(?:[~|^$*]?=\s*(?:'([^']*)'|"([^"]*)"|([^\]\s'"]+)))?/g
const DYNAMIC = '*'
const SLOT_KEY = /^[a-z][\w-]*(?:\.[\w-]+)*$/

function record(names, name, value, path) {
  if (!NAME.test(name)) return
  if (!names.has(name)) names.set(name, { files: new Set(), values: new Map() })
  const entry = names.get(name)
  entry.files.add(path)
  if (value === undefined) return
  if (!entry.values.has(value)) entry.values.set(value, new Set())
  entry.values.get(value).add(path)
}

// String literals an attribute expression can evaluate to; anything computed is DYNAMIC.
function literalValues(node) {
  if (!node) return []
  if (ts.isStringLiteralLike(node)) return [node.text]
  if (ts.isJsxExpression(node)) return node.expression ? literalValues(node.expression) : []
  if (ts.isParenthesizedExpression(node) || ts.isAsExpression(node) || ts.isSatisfiesExpression(node)) return literalValues(node.expression)
  if (ts.isConditionalExpression(node)) return [...literalValues(node.whenTrue), ...literalValues(node.whenFalse)]
  if (ts.isBinaryExpression(node) && [ts.SyntaxKind.BarBarToken, ts.SyntaxKind.QuestionQuestionToken].includes(node.operatorToken.kind)) {
    return [...literalValues(node.left), ...literalValues(node.right)]
  }
  if (ts.isBinaryExpression(node) && node.operatorToken.kind === ts.SyntaxKind.AmpersandAmpersandToken) return literalValues(node.right)
  if (node.kind === ts.SyntaxKind.TrueKeyword || node.kind === ts.SyntaxKind.UndefinedKeyword || ts.isIdentifier(node) && node.text === 'undefined') return []
  return [DYNAMIC]
}

function scanSelectors(text, names, path) {
  for (const match of text.matchAll(SELECTOR_ATTRIBUTE)) record(names, match[1], match[2] ?? match[3] ?? match[4], path)
}

function scanScript(path, text, names, elements, exports, uses, emitted, slots) {
  const source = ts.createSourceFile(path, text, ts.ScriptTarget.Latest, true, path.endsWith('.tsx') ? ts.ScriptKind.TSX : ts.ScriptKind.TS)
  const tag = node => node.tagName.getText(source)
  const emit = (key, values) => {
    record(emitted, key, undefined, path)
    for (const value of values) record(emitted, key, value, path)
  }
  const visit = node => {
    if (ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node)) {
      const name = tag(node)
      const parts = []
      for (const attribute of node.attributes.properties) {
        if (!ts.isJsxAttribute(attribute)) continue
        const key = attribute.name.getText(source)
        if (!key.startsWith('data-') && key !== 'role') continue
        const values = [...new Set(literalValues(attribute.initializer))].sort()
        if (key.startsWith('data-')) {
          emit(key, values)
          record(names, key, undefined, path)
          for (const value of values) record(names, key, value, path)
        }
        parts.push(values.length ? `[${key}=${values.join('|')}]` : `[${key}]`)
      }
      if (/^[A-Z]/.test(name)) uses.add(name.split('.')[0])
      else if (parts.length) {
        const signature = name + parts.sort().join('')
        if (!elements.has(signature)) elements.set(signature, new Set())
        elements.get(signature).add(path)
      }
    }
    // Record runtime declarations separately from types and references. An
    // obsolete type or a plugin still injecting the key does not create a slot.
    if (ts.isPropertyAssignment(node) && ts.isStringLiteral(node.name) && SLOT_KEY.test(node.name.text)
      && ts.isObjectLiteralExpression(node.initializer)) {
      const fields = node.initializer.properties
      const field = name => fields.find(prop => prop.name?.text === name)?.initializer
      const kind = literal(field('kind'))
      const scope = literal(field('scope'))
      const inline = field('inline')
      if (kind && scope) slots.declarations.set(node.name.text, {
        kind, scope, inline: !inline || inline.kind === ts.SyntaxKind.FalseKeyword ? false
          : inline.kind === ts.SyntaxKind.TrueKeyword ? true : DYNAMIC,
      })
    }
    // Slot keys reach the DOM through a computed data-slot; read them where they are declared.
    if (ts.isCallExpression(node) && node.arguments[0] && ts.isStringLiteralLike(node.arguments[0]) && SLOT_KEY.test(node.arguments[0].text)) {
      const callee = node.expression
      const fn = ts.isPropertyAccessExpression(callee) ? callee.name.text : ts.isIdentifier(callee) ? callee.text : ''
      const owner = ts.isPropertyAccessExpression(callee) ? callee.expression.getText(source) : ''
      const renders = /^render\w*Slot$/.test(fn)
      if (renders) {
        const props = node.arguments[1]
        const options = node.arguments[2]
        const has = (obj, key) => !!obj && ts.isObjectLiteralExpression(obj) && obj.properties.some(p => p.name?.text === key)
        slots.renders.set(node.arguments[0].text, { children: has(options, 'children'), hero: has(props, 'hero') })
      }
      if (renders || fn === 'inject' && /(?:^|\.)slots$/.test(owner)) {
        record(names, 'data-slot', node.arguments[0].text, path)
        slots.keys.add(node.arguments[0].text)
      }
    }
    if (ts.isCallExpression(node) && ts.isPropertyAccessExpression(node.expression)
      && ['setAttribute', 'toggleAttribute'].includes(node.expression.name.text)) {
      const key = literal(node.arguments[0])
      if (key) emit(key, literalValues(node.arguments[1]))
    }
    if (/(?:^|\/)slots\.tsx?$/.test(path) && (ts.isPropertySignature(node) || ts.isPropertyAssignment(node)) && ts.isStringLiteral(node.name) && SLOT_KEY.test(node.name.text)) {
      slots.keys.add(node.name.text)
      const fields = ts.isPropertySignature(node) ? node.type?.members : node.initializer.properties
      if (fields?.some(field => field.name?.text === 'kind' && (field.type?.literal ?? field.initializer)?.text === 'list')) {
        slots.lists.add(node.name.text)
      }
      record(names, 'data-slot', node.name.text, path)
    }
    if (ts.isPropertyAssignment(node) && (ts.isStringLiteral(node.name) || ts.isIdentifier(node.name)) && node.name.text.startsWith('data-')) {
      emit(node.name.text, literalValues(node.initializer))
      record(names, node.name.text, undefined, path)
      for (const value of literalValues(node.initializer)) record(names, node.name.text, value, path)
    }
    if (ts.isPropertyAccessExpression(node) && ts.isPropertyAccessExpression(node.expression) && node.expression.name.text === 'dataset') {
      const name = `data-${node.name.text.replace(/[A-Z]/g, letter => `-${letter.toLowerCase()}`)}`
      record(names, name, undefined, path)
      if (ts.isBinaryExpression(node.parent) && node.parent.left === node && node.parent.operatorToken.kind === ts.SyntaxKind.EqualsToken) {
        emit(name, literalValues(node.parent.right))
      }
    }
    if (ts.isStringLiteralLike(node)) {
      if (NAME.test(node.text)) record(names, node.text, undefined, path)
      else if (node.text.includes('[data-')) scanSelectors(node.text, names, path)
    }
    const exported = node.modifiers?.some(modifier => modifier.kind === ts.SyntaxKind.ExportKeyword)
    if (exported && ts.isFunctionDeclaration(node) && node.name && /^[A-Z]/.test(node.name.text)) exports.add(node.name.text)
    if (exported && ts.isVariableStatement(node)) {
      for (const declaration of node.declarationList.declarations) if (ts.isIdentifier(declaration.name) && /^[A-Z]/.test(declaration.name.text)) exports.add(declaration.name.text)
    }
    ts.forEachChild(node, visit)
  }
  visit(source)
}

// One structured pass over the production sources hostSources() returned.
export function surfaceInventory(host) {
  const names = new Map(), elements = new Map(), components = new Map(), consumers = new Map()
  const emitted = new Map(), slots = { keys: new Set(), lists: new Set(), declarations: new Map(), renders: new Map() }
  for (const [path, entry] of host.sources) {
    if (path.endsWith('.css')) { scanSelectors(entry.text, names, path); continue }
    const exports = new Set(), uses = new Set()
    scanScript(path, entry.text, names, elements, exports, uses, emitted, slots)
    for (const name of exports) {
      if (!components.has(name)) components.set(name, new Set())
      components.get(name).add(path)
    }
    consumers.set(path, uses)
  }
  return { commit: host.commit, version: host.version, names, elements, components, consumers, sources: host.sources, emitted, slots }
}

// Host attribute names per top-level compound, outermost first: the scope a rule needs.
function compoundChain(selector) {
  let ast
  try { ast = css.parse(selector, { context: 'selector' }) } catch { return null }
  const chain = [new Set()]
  ast.children.forEach(node => {
    if (node.type === 'Combinator') chain.push(new Set())
    else if (node.type === 'AttributeSelector' && NAME.test(node.name.name) && !SKIN_OWNED.test(node.name.name)) chain.at(-1).add(node.name.name)
  })
  return chain.filter(compound => compound.size).map(compound => [...compound].sort())
}

// Data attributes, and attribute=value pairs, a set of selector rows depends on;
// plus the attribute chains of every CSS rule, for scope checks on new callers.
export function rowSurface(rows) {
  const tokens = new Map(), chains = new Map()
  for (const row of rows) {
    const site = `${row.file}:${row.line}`
    for (const token of selectorTokens(row.query)) {
      if (token.kind !== 'attribute' || token.negative) continue
      addToken(tokens, token.name, undefined, site)
      if (token.value !== null && token.matcher === '=') addToken(tokens, token.name, token.value, site)
    }
    const chain = row.kind === 'css' ? compoundChain(row.query) : null
    if (chain?.length) chains.set(JSON.stringify(chain), { chain, site })
  }
  return { tokens, chains: [...chains.values()] }
}

function addToken(tokens, name, value, site) {
  if (!NAME.test(name) || SKIN_OWNED.test(name)) return
  const key = value === undefined ? name : `${name}=${value}`
  if (!tokens.has(key)) tokens.set(key, { name, value, sites: [] })
  if (tokens.get(key).sites.length < 5) tokens.get(key).sites.push(site)
}

// A skin's rows plus the attribute names its scripts read or test by literal.
export function skinSurface(skin, rows) {
  const surface = rowSurface(rows)
  const scripts = [...files(join(repository, skin, 'src/client')), ...files(join(repository, 'shared'))].filter(path => /\.tsx?$/.test(path))
  for (const path of scripts) {
    const file = portable(relative(repository, path))
    const source = ts.createSourceFile(file, readFileSync(path, 'utf8'), ts.ScriptTarget.Latest, true)
    const visit = node => {
      if (ts.isStringLiteralLike(node) && NAME.test(node.text)) addToken(surface.tokens, node.text, undefined, `${file}:${source.getLineAndCharacterOfPosition(node.getStart()).line + 1}`)
      ts.forEachChild(node, visit)
    }
    visit(source)
  }
  return surface
}

const hasValue = (inventory, name, value) => inventory.names.get(name)?.values.has(value) ?? false
const sorted = set => [...set].sort()
const coverage = (skins, key) => Object.entries(skins).filter(([, skin]) => skin.tokens.has(key)).map(([name]) => name)
const attributesOf = signature => [...signature.matchAll(/\[(data-[^=\]]+)/g)].map(match => match[1])
const attributePart = (signature, name) => signature.split(/(?=\[)/).find(part => part.startsWith(`[${name}=`) || part === `[${name}]`)
const tagOf = signature => signature.replace(/\[.*$/, '')
const stem = path => path.split('/').pop()

// skins: { [skin]: skinSurface(skin, rows) }.
export function surfaceDelta(base, target, skins) {
  const referenced = new Set(Object.values(skins).flatMap(skin => [...skin.tokens.values()].map(token => token.name)))
  const result = { base: base.commit, target: target.commit, addedAttributes: [], addedValues: [], retired: [], reshaped: [], consumers: [] }
  const touches = signature => attributesOf(signature).some(name => referenced.has(name))
  // Files that render, or call a component that renders, an attribute a skin styles.
  const skinFiles = new Set([...target.elements].filter(([signature]) => touches(signature)).flatMap(([, paths]) => [...paths]))
  const skinComponents = new Set([...target.components].filter(([, owners]) => [...owners].some(path => skinFiles.has(path))).map(([name]) => name))
  const adjacent = paths => [...paths].some(path => skinFiles.has(path) || [...target.consumers.get(path) ?? []].some(name => skinComponents.has(name)))

  // New attribute names and literal values: surfaces no skin has reviewed yet.
  for (const [name, entry] of target.names) {
    if (SKIN_OWNED.test(name)) continue
    const before = base.names.get(name)
    if (!before) {
      result.addedAttributes.push({ name, values: sorted(entry.values.keys()), files: sorted(entry.files), coveredBy: coverage(skins, name), adjacent: adjacent(entry.files) })
      continue
    }
    for (const [value, owners] of entry.values) {
      if (value === DYNAMIC || before.values.has(value)) continue
      result.addedValues.push({ name, value, files: sorted(owners), coveredBy: coverage(skins, `${name}=${value}`), attributeCoveredBy: coverage(skins, name) })
    }
  }

  // Skin dependencies the base rendered and the target no longer contains anywhere.
  const retired = new Map()
  for (const [skin, { tokens }] of Object.entries(skins)) {
    for (const [key, token] of tokens) {
      const present = inventory => token.value === undefined ? inventory.names.has(token.name) : hasValue(inventory, token.name, token.value)
      if (!present(base) || present(target)) continue
      // A name built at runtime can escape the structured scan; raw text is the last word.
      const literal = token.value ?? token.name
      if ([...target.sources.values()].some(entry => entry.text.includes(literal) && entry.text.includes(token.name))) continue
      if (!retired.has(key)) {
        const owners = token.value === undefined ? base.names.get(token.name).files : base.names.get(token.name).values.get(token.value)
        retired.set(key, { token: key, skins: [], sites: [], baseFiles: sorted(owners) })
      }
      retired.get(key).skins.push(skin)
      retired.get(key).sites.push(...token.sites)
    }
  }
  result.retired.push(...retired.values())

  // Element shapes that carry a referenced attribute and exist on only one side.
  // An added and a removed shape with the same tag in the same component file are
  // one edit; it needs review only when the attributes it changes are referenced.
  const only = (from, other) => [...from].filter(([signature]) => !other.has(signature) && touches(signature))
    .flatMap(([signature, owners]) => [...owners].map(path => ({ signature, path })))
  const added = only(target.elements, base.elements), removed = only(base.elements, target.elements)
  for (const after of added) {
    const before = removed.find(item => !item.paired && stem(item.path) === stem(after.path) && tagOf(item.signature) === tagOf(after.signature)
      && attributesOf(item.signature).some(name => attributesOf(after.signature).includes(name)))
    if (!before) { result.reshaped.push({ change: 'added', signature: after.signature, files: [after.path], referenced: true }); continue }
    before.paired = true
    const changed = new Set([...attributesOf(after.signature).filter(name => !before.signature.includes(`[${name}`)),
      ...attributesOf(before.signature).filter(name => !after.signature.includes(`[${name}`))])
    const valueChanged = attributesOf(after.signature).filter(name => !changed.has(name) && attributePart(after.signature, name) !== attributePart(before.signature, name))
    result.reshaped.push({ change: 'changed', signature: after.signature, before: before.signature, files: [...new Set([before.path, after.path])].sort(),
      referenced: [...changed, ...valueChanged].some(name => referenced.has(name)) })
  }
  for (const item of removed) if (!item.paired) result.reshaped.push({ change: 'removed', signature: item.signature, files: [item.path], referenced: true })

  // New callers of host components that render referenced attributes. A skin rule
  // that reaches the component through a caller wrapper (tool rows reaching
  // DisclosureRow through [data-variant]) silently skips a caller without it.
  const attributesByFile = new Map()
  for (const [signature, paths] of target.elements) for (const path of paths) {
    if (!attributesByFile.has(path)) attributesByFile.set(path, new Set())
    for (const name of attributesOf(signature)) attributesByFile.get(path).add(name)
  }
  const elementAttributes = path => attributesByFile.get(path) ?? new Set()
  const supplies = (path, scope) => scope.some(attribute => elementAttributes(path).has(attribute))
  const callers = new Map()
  for (const [name, owners] of target.components) {
    const own = new Set([...owners].flatMap(path => [...elementAttributes(path)]))
    if (![...own].some(attribute => referenced.has(attribute))) continue
    const all = [...target.consumers].filter(([path, uses]) => uses.has(name) && !owners.has(path)).map(([path]) => path)
    const established = all.filter(path => base.consumers.get(path)?.has(name))
    const fresh = all.filter(path => !established.includes(path))
    if (!fresh.length) continue
    for (const [skin, { chains }] of Object.entries(skins)) {
      // The nearest outer compound naming an attribute the component does not render itself.
      const scopes = chains.flatMap(({ chain, site }) => {
        const index = chain.findIndex(compound => compound.some(attribute => own.has(attribute)))
        if (index < 0) return []
        const scope = chain.slice(0, index).reverse().find(compound => compound.some(attribute => !own.has(attribute)))
        return scope ? [{ site, scope: scope.filter(attribute => !own.has(attribute)) }] : []
      })
      // Only scopes an established caller supplies describe a per-caller contract.
      const contract = scopes.filter(({ scope }) => established.some(path => supplies(path, scope)))
      if (!contract.length) continue
      for (const path of fresh) {
        // Any scope the caller supplies, contract or its own rule, means the skin reached it.
        if (scopes.some(({ scope }) => supplies(path, scope))) continue
        const key = `${path}\0${name}`
        if (!callers.has(key)) callers.set(key, { consumer: path, primitive: name, primitiveFiles: sorted(owners), newFile: !base.sources.has(path),
          wrappers: sorted(elementAttributes(path)), skins: [], missingScopes: new Set(), peers: new Set(), rules: [] })
        const item = callers.get(key)
        item.skins.push(skin)
        for (const { scope, site } of contract) {
          item.missingScopes.add(scope.join(' / '))
          if (item.rules.length < 6) item.rules.push(`${skin} ${site}`)
          for (const peer of established) if (supplies(peer, scope)) item.peers.add(peer)
        }
      }
    }
  }
  result.consumers.push(...[...callers.values()].map(item => ({ ...item, missingScopes: sorted(item.missingScopes), peers: sorted(item.peers) })))
  for (const list of Object.values(result)) if (Array.isArray(list)) list.sort((a, b) => JSON.stringify(a).localeCompare(JSON.stringify(b)))
  return result
}

// Items a maintainer must act on: retirements, uncovered callers, reshaped skin
// targets and new values of attributes a skin keys on. New attribute names are
// listed for reading but not counted: most belong to surfaces no skin styles.
export function surfaceReviewCount(delta) {
  return delta.addedValues.filter(item => item.attributeCoveredBy.length && !item.coveredBy.length).length
    + delta.retired.length + delta.reshaped.filter(item => item.referenced).length + delta.consumers.length
}

export function surfaceMarkdown(delta) {
  const escape = text => String(text).replaceAll('|', '\\|').replaceAll('\n', ' ')
  const list = items => items.slice(0, 3).join(', ') + (items.length > 3 ? ` …(+${items.length - 3})` : '')
  const skins = items => items.length ? items.join(', ') : '—'
  const reshaped = delta.reshaped.filter(item => item.referenced)
  const uncoveredValues = delta.addedValues.filter(item => item.attributeCoveredBy.length && !item.coveredBy.length)
  return ['## 宿主表面差异', '', `基线 \`${delta.base}\` → 目标 \`${delta.target}\`。列出的每一项都需要对照源码决定：补皮肤规则、确认无需覆盖，或删除过期选择器。`, '',
    `### 退役：皮肤仍引用、目标宿主已不存在（${delta.retired.length}）`, '', '| 属性 / 取值 | 皮肤 | 皮肤位置 | 基线所在 |', '|---|---|---|---|',
    ...delta.retired.map(item => `| \`${escape(item.token)}\` | ${skins(item.skins)} | ${list(item.sites)} | ${list(item.baseFiles)} |`), '',
    `### 新组件调用方：缺少同类调用方提供的皮肤作用域（${delta.consumers.length}）`, '', '| 调用方 | 组件 | 皮肤 | 缺少的作用域属性 | 已提供作用域的同类调用方 | 调用方自身属性 | 规则示例 |', '|---|---|---|---|---|---|---|',
    ...delta.consumers.map(item => `| ${item.consumer}${item.newFile ? '（新文件）' : ''} | \`${item.primitive}\` | ${skins(item.skins)} | ${item.missingScopes.map(scope => `\`${scope}\``).join('<br>')} | ${list(item.peers)} | ${item.wrappers.map(name => `\`${name}\``).join(' ') || '—'} | ${list(item.rules)} |`), '',
    `### 结构变化：携带皮肤所依赖属性的元素形状增删（${reshaped.length}；仅改动未引用属性的另计 ${delta.reshaped.length - reshaped.length}）`, '', '| 变化 | 元素签名 | 变化前 | 来源 |', '|---|---|---|---|',
    ...reshaped.map(item => `| ${{ added: '新增', removed: '移除', changed: '改动' }[item.change]} | \`${escape(item.signature)}\` | ${item.before ? `\`${escape(item.before)}\`` : '—'} | ${list(item.files)} |`), '',
    `### 新属性（${delta.addedAttributes.length}，未被任何皮肤引用 ${delta.addedAttributes.filter(item => !item.coveredBy.length).length}；只列出不计数）`, '',
    '“邻近”表示来源文件渲染了皮肤已引用的属性，或调用了渲染这类属性的组件。', '', '| 属性 | 取值 | 引用皮肤 | 邻近 | 来源 |', '|---|---|---|---|---|',
    ...delta.addedAttributes.toSorted((a, b) => Number(b.adjacent) - Number(a.adjacent)).map(item => `| \`${item.name}\` | ${escape(list(item.values)) || '—'} | ${skins(item.coveredBy)} | ${item.adjacent ? '是' : ''} | ${list(item.files)} |`), '',
    `### 已引用属性的新取值（${uncoveredValues.length}）`, '', '| 属性 = 取值 | 引用该属性的皮肤 | 来源 |', '|---|---|---|',
    ...uncoveredValues.map(item => `| \`${item.name}=${escape(item.value)}\` | ${skins(item.attributeCoveredBy)} | ${list(item.files)} |`), '']
}
