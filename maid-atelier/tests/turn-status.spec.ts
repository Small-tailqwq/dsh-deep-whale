// @vitest-environment jsdom
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { afterEach, describe, expect, it } from 'vitest'

const css = readFileSync(resolve(process.cwd(), 'src/client/maid-atelier.module.css'), 'utf8')
const rules = [...css.replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/([^{}]+)\{([^{}]*)\}/g)]
  .map(([, selector, body]) => ({ selector: selector!.trim(), body: body! }))
  .filter(rule => !rule.selector.startsWith('@'))

const matches = (element: Element, selector: string): boolean => {
  try { return element.matches(selector) } catch { return false }
}
const declarationsFor = (element: Element): string => rules
  .filter(rule => matches(element, rule.selector))
  .map(rule => rule.body)
  .join('\n')
const frosted = (): string[] => [...document.body.querySelectorAll('*')]
  .filter(element => declarationsFor(element).includes('backdrop-filter: blur('))
  .map(element => element.id)

// Host DOM of DSH 0.4.0-alpha.1: TurnProcessNodeView, RetryRow, TurnErrorItem,
// TurnMaxTokensItem and the compact TurnTriggerNodeView.
const node = (kind: string, body: string): string =>
  `<div data-chat-flow-kind="${kind}"><div data-slot="conversation.chat.node" style="display: contents;">${body}</div></div>`
const FLOW = `<div data-chat-flow>
  ${node('turn-process', '<span role="status"></span><button data-turn-process="1" disabled><span id="turn"></span></button>')}
  ${node('model-retry', `<div data-retry-row data-inspect-scope>
    <span role="status"></span>
    <div data-open="true">
      <div data-disclosure-header><div data-disclosure-row id="retry"></div></div>
      <div id="retry-details"></div>
    </div>
  </div>`)}
  ${node('turn-error', '<div role="status" id="error"><span></span><div id="error-copy"></div><code id="error-code"></code></div>')}
  ${node('turn-max-tokens', '<div role="status" id="max-tokens"><span></span><div id="max-tokens-copy"></div></div>')}
  ${node('turn-trigger', '<div data-generation-continuation id="continuation"></div>')}
</div>`

afterEach(() => {
  document.body.replaceChildren()
  document.body.removeAttribute('data-dsh-maid-atelier')
  document.body.removeAttribute('data-ds-dark-theme')
  document.documentElement.removeAttribute('data-maid-plain-process')
})

describe('turn status rows', () => {
  it.each([false, true])('seats every bare status row on one wash (dark=%s)', dark => {
    document.body.setAttribute('data-dsh-maid-atelier', '')
    document.body.toggleAttribute('data-ds-dark-theme', dark)
    document.body.innerHTML = FLOW
    expect(frosted()).toEqual(['turn', 'retry', 'error-copy', 'error-code', 'max-tokens-copy', 'continuation'])
    const wash = dark ? '--maid-status-wash: rgba(10, 20, 48, 0.8)' : '--maid-status-wash: rgba(248, 250, 255, 0.76)'
    for (const id of ['error', 'max-tokens', 'continuation']) {
      expect(declarationsFor(document.getElementById(id)!)).toContain(wash)
    }
    expect(declarationsFor(document.querySelector('[data-retry-row]')!)).toContain(wash)
    expect(declarationsFor(document.getElementById('retry-details')!)).toContain('background: var(--maid-status-wash)')
  })

  it('leaves the turn header bare in plain-process mode', () => {
    document.body.setAttribute('data-dsh-maid-atelier', '')
    document.documentElement.setAttribute('data-maid-plain-process', 'on')
    document.body.innerHTML = FLOW
    expect(frosted()).not.toContain('turn')
  })
})
