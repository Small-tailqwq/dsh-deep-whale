// @vitest-environment jsdom
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { expect, it } from 'vitest'

const css = readFileSync(resolve(process.cwd(), 'src/client/orca-link.module.css'), 'utf8')
const rules = [...css.replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/([^{}]+)\{([^{}]*)\}/g)]
  .map(([, selector, body]) => ({ selector: selector!.trim(), body: body! }))
  .filter(rule => !rule.selector.startsWith('@'))
const matches = (element: Element, selector: string): boolean => {
  try { return element.matches(selector) } catch { return false }
}

// Host DOM of DSH 0.4.0-alpha.1: TurnProcessNodeView, RetryRow, TurnErrorItem,
// TurnMaxTokensItem and the compact TurnTriggerNodeView.
const node = (kind: string, body: string): string =>
  `<div data-chat-flow-kind="${kind}"><div data-slot="conversation.chat.node" style="display: contents;">${body}</div></div>`

it('seats every bare turn status row on the process plate', () => {
  document.body.setAttribute('data-dsh-orca-link', '')
  document.body.innerHTML = `<div data-chat-flow>
    ${node('turn-process', '<span role="status"></span><button data-turn-process="1" disabled><span id="turn"></span></button>')}
    ${node('model-retry', `<div data-retry-row data-inspect-scope><span role="status"></span><div data-open="true">
      <div data-disclosure-header><div data-disclosure-row id="retry"></div></div><div id="retry-details"></div>
    </div></div>`)}
    ${node('turn-error', '<div role="status" id="error"><span></span><div id="error-copy"></div><code id="error-code"></code></div>')}
    ${node('turn-max-tokens', '<div role="status" id="max-tokens"><span></span><div id="max-tokens-copy"></div></div>')}
    ${node('turn-trigger', '<div data-generation-continuation id="continuation"></div>')}
  </div>`
  const plated = [...document.body.querySelectorAll('*')]
    .filter(element => rules.some(rule => matches(element, rule.selector) && rule.body.includes('background: var(--orca-surface-strong)')))
    .map(element => element.id)
  expect(plated).toEqual(['turn', 'retry', 'retry-details', 'error-copy', 'error-code', 'max-tokens-copy', 'continuation'])
})
