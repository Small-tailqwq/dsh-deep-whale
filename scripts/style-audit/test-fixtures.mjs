import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { join, relative } from 'node:path'
import { bindingOf, files, hostClassInventory, literal, portable, repository, skins, ts } from './inventory.mjs'
import { SKIN_OWNED } from './surface.mjs'

const { JSDOM } = createRequire(join(repository, 'orca-link/package.json'))('jsdom')
const attr = /^data-[a-z][\w-]*$/
const dynamic = '\uFFFD'

export function fixtureInputs(root = repository) {
  const tests = new Map(), used = new Set()
  for (const dir of [...skins, 'skin-manager', 'shared']) {
    const own = dir === 'shared'
    for (const file of files(join(root, dir, own ? '' : 'src'))) {
      if (!/\.(?:[cm]?[jt]sx?|css)$/.test(file)) continue
      for (const [name] of readFileSync(file, 'utf8').matchAll(/\bdata-[a-z][\w-]*/g)) used.add(name)
    }
    if (own) continue
    for (const file of files(join(root, dir, 'tests'))) {
      if (/\.(?:[cm]?[jt]sx?|html|json)$/.test(file)) tests.set(portable(relative(root, file)), readFileSync(file, 'utf8'))
    }
  }
  return { tests, used }
}

// Inspect actual fixture construction. Selectors, comments and negative assertions
// alone cannot establish that a host renders an attribute.
export function scanTestFixtures({ tests, used }, target, base) {
  const findings = [], seen = new Set(), keys = new Set(), attributes = new Set()
  const { hostClasses, parseErrors } = hostClassInventory(target)
  const previous = base && hostClassInventory(base).hostClasses
  const classes = new Set()
  let sites = 0
  for (const [file, text] of tests) {
    const source = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true)
    const report = (pos, code, key, level = 'review') => {
      const line = source.getLineAndCharacterOfPosition(pos).line + 1
      const id = [file, line, code, key].join(':')
      if (seen.has(id)) return
      seen.add(id)
      findings.push({ level, code, file, line, key })
    }
    function check(pos, name, value, external = false) {
      if ((name === 'class' || name === 'className') && value && !external) {
        for (const token of value.split(/\s+/)) {
          // The six-character CSS Modules hash can itself contain '_'.
          const local = /^(?:[\w-]{6}|[\w-]+?)_([a-zA-Z][\w-]*)$/.exec(token)?.[1]
          if (!local) continue
          classes.add(local)
          if (!hostClasses.has(local)) report(pos, 'unseen-class', local, previous?.has(local) ? 'review' : 'hint')
        }
      }
      if (!attr.test(name) || SKIN_OWNED.test(name)) return
      sites++
      attributes.add(name)
      const emitted = target.emitted.get(name)
      if (!emitted) {
        const plugin = name.startsWith('data-dsh-better-') || ['data-dsh-market-plugins-tab', 'data-dsh-market-fullscreen', 'data-dshm-stuck'].includes(name)
        const required = base?.emitted.has(name) || !external && !plugin
          && (used.has(name) || /^data-(?:composer|approval|slot)-/.test(name))
        report(pos, 'no-host-emitter', name, required ? 'review' : 'hint')
      }
      if (!value || value.includes(dynamic)) return
      if (name === 'data-slot') {
        keys.add(value)
        if (!target.slots.keys.has(value)) report(pos, 'unknown-slot', value)
      } else if (emitted?.values.size && !emitted.values.has('*') && !emitted.values.has(value)) {
        report(pos, 'unseen-value', name + '=' + value, name === 'data-testid' || base?.emitted.get(name)?.values.has(value) ? 'review' : 'hint')
      }
    }
    function markup(pos, html) {
      if (!/(?:data-|class=)/.test(html) || !/<[a-z][\w:-]*\s/i.test(html)) return
      let cursor = pos
      for (const node of JSDOM.fragment(html).querySelectorAll('*')) {
        const external = node.closest('[data-dsh-better-display],[data-dsh-better-sidebar]') !== null
        for (const { name, value } of node.attributes) {
          if (!name.startsWith('data-') && name !== 'class') continue
          const index = text.indexOf(name, cursor)
          if (index >= 0) cursor = index + name.length
          const site = index < 0 ? pos : index
          check(site, name, value, external)
          if (name === 'data-slot' && target.slots.lists.has(value) && target.emitted.has('data-slot-item')
            && [...node.children].some(child => !child.matches('[data-slot-item],[data-slot-error]'))) {
            report(site, 'missing-slot-item', value)
          }
        }
      }
    }
    if (file.endsWith('.json')) {
      const fixture = JSON.parse(text)
      for (const item of [fixture, ...fixture.variants ?? [], ...fixture.loaders ?? []]) {
        if (typeof item.html === 'string') markup(Math.max(0, text.indexOf(JSON.stringify(item.html))), item.html)
      }
      continue
    }
    if (file.endsWith('.html')) { markup(0, text); continue }
    if (source.parseDiagnostics.length) throw new Error('Cannot parse ' + file + ': ' + source.parseDiagnostics[0].messageText)
    const created = new Map()
    function assigned(owner, name, value, pos) {
      check(pos, name, value)
      if (!ts.isIdentifier(owner) || !['data-slot', 'data-slot-item', 'data-slot-error'].includes(name)) return
      const binding = bindingOf(owner, owner.text)
      if (binding) created.set(binding, { name, value })
    }
    const visit = node => {
      const pos = node.getStart(source)
      if (ts.isStringLiteralLike(node)) markup(pos + 1, node.text)
      if (ts.isTemplateExpression(node)) {
        const html = node.head.text + node.templateSpans.map(span => (literal(span.expression) ?? dynamic) + span.literal.text).join('')
        markup(pos + 1, html)
      }
      if (ts.isJsxAttribute(node)) {
        const init = node.initializer
        const value = literal(init && ts.isJsxExpression(init) ? init.expression : init)
        check(pos, node.name.getText(source), value)
        if (node.name.getText(source) === 'data-slot' && target.slots.lists.has(value) && target.emitted.has('data-slot-item')) {
          const children = node.parent.parent.parent.children ?? []
          if (children.some(child => {
            const element = ts.isJsxElement(child) ? child.openingElement : child
            return ts.isJsxSelfClosingElement(element) || ts.isJsxOpeningElement(element)
              ? !element.attributes.properties.some(prop => ['data-slot-item', 'data-slot-error'].includes(prop.name?.text)) : false
          })) report(pos, 'missing-slot-item', value)
        }
      }
      if (ts.isBinaryExpression(node) && node.operatorToken.kind === ts.SyntaxKind.EqualsToken) {
        const left = node.left
        if (ts.isPropertyAccessExpression(left) && left.name.text === 'className') check(pos, 'class', literal(node.right))
        if (ts.isPropertyAccessExpression(left) && ts.isPropertyAccessExpression(left.expression) && left.expression.name.text === 'dataset') {
          assigned(left.expression.expression, 'data-' + left.name.text.replace(/[A-Z]/g, c => '-' + c.toLowerCase()), literal(node.right), pos)
        }
      }
      if (ts.isCallExpression(node) && ts.isPropertyAccessExpression(node.expression)) {
        const method = node.expression.name.text
        if (method === 'setAttribute' || method === 'toggleAttribute') {
          assigned(node.expression.expression, literal(node.arguments[0]) ?? '', literal(node.arguments[1]), pos)
        }
        const owner = node.expression.expression
        if (['append', 'appendChild', 'replaceChildren'].includes(method) && ts.isIdentifier(owner) && created.size) {
          const slot = created.get(bindingOf(owner, owner.text))
          if (slot?.name === 'data-slot' && target.slots.lists.has(slot.value) && target.emitted.has('data-slot-item')) {
            for (const child of node.arguments) {
              if (!ts.isIdentifier(child)) continue
              const binding = bindingOf(child, child.text)
              if (binding && ts.isCallExpression(binding) && binding.expression.getText(source).endsWith('.createElement')
                && !created.has(binding)) report(pos, 'missing-slot-item', slot.value)
            }
          }
        }
        if (method === 'toBeNull' && ts.isPropertyAccessExpression(owner) && owner.name.text === 'not'
          && ts.isCallExpression(owner.expression) && owner.expression.expression.getText(source) === 'expect') {
          const arg = owner.expression.arguments[0]
          const expression = arg && ts.isIdentifier(arg) ? bindingOf(arg, arg.text) : arg
          if (expression && ts.isBinaryExpression(expression) && expression.operatorToken.kind === ts.SyntaxKind.QuestionQuestionToken
            && literal(expression.right) !== undefined) report(pos, 'always-non-null', arg.getText(source))
        }
        if (['toContain', 'toEqual', 'toBe'].includes(method) && !node.expression.expression.getText(source).endsWith('.not')) {
          const value = literal(node.arguments[0])
          if (value) for (const [, name] of value.matchAll(/\[(data-[\w-]+)/g)) {
            if (used.has(name)) check(pos, name)
          }
        }
      }
      ts.forEachChild(node, visit)
    }
    visit(source)
  }
  return { files: tests.size, sites, attributes: attributes.size, slots: [...keys].sort(), classes: classes.size, parseErrors, findings }
}
