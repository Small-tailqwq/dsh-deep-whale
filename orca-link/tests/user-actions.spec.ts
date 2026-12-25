// @vitest-environment jsdom
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { expect, it } from 'vitest'

const css = readFileSync(resolve(process.cwd(), 'src/client/orca-link.module.css'), 'utf8')
const rules = [...css.replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/([^{}]+)\{([^{}]*)\}/g)]
  .map(([, selector, body]) => ({ selector: selector!.trim(), body: body! }))
  .filter(rule => !rule.selector.startsWith('@'))
const declarationsFor = (element: Element): string => rules
  .filter(({ selector }) => { try { return element.matches(selector) } catch { return false } })
  .map(rule => rule.body)
  .join('\n')

// MessageIconActions of DSH 0.4.0-alpha.1 under a user bubble.
it('plates the clock and copy row under the user bubble', () => {
  document.body.setAttribute('data-dsh-orca-link', '')
  document.body.innerHTML = '<div data-chat-flow><div data-chat-flow-kind="user"><div data-clock="start"><span>19:02</span><button></button></div></div></div>'
  const row = declarationsFor(document.querySelector('[data-clock]')!)
  expect(row).toContain('background: var(--orca-surface-strong)')
  expect(row).toContain('--dsw-alias-label-tertiary: var(--orca-graphite)')
})
