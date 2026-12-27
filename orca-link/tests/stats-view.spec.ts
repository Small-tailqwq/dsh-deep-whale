// @vitest-environment jsdom
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { expect, it } from 'vitest'

const css = readFileSync(resolve(process.cwd(), 'src/client/orca-link.module.css'), 'utf8')

it('floors the Statistics view without reaching Trajectory', () => {
  const rules = [...css.matchAll(/([^{}]*\[data-slot='conversation\.view'\][^{}]*\[role='region'\][^{}]*)\{([^}]*)\}/g)]
    .map(([, selector, body]) => ({
      selector: selector!.replace(/\/\*[\s\S]*?\*\//g, '').replace('body[data-dsh-orca-link] ', '').trim(),
      body: body!,
    }))
  const painted = (element: Element): string => rules
    .filter(rule => element.matches(rule.selector))
    .map(rule => rule.body).join('')

  document.body.innerHTML = `
    <div data-slot="conversation.view"><div data-slot-item data-plugin="@deepseek-ai/dsh-experimental-client-ui-stats"><div id="stats">
      <div role="region"><table><thead><tr><th></th></tr></thead><tbody><tr><td></td></tr></tbody></table></div>
      <div id="footer"></div>
    </div></div></div>
    <div id="trajectory" data-slot="conversation.view"><div data-slot-item data-plugin="@deepseek-ai/dsh-client-ui-trajectory">
      <div><div></div><div><table><thead><tr><th></th></tr></thead></table></div></div>
    </div></div>
    <div id="other" data-slot="conversation.view"><div data-slot-item data-plugin="other">
      <div><div role="region"><table><thead><tr><th></th></tr></thead></table></div><div></div></div>
    </div></div>
  `
  const stats = document.querySelector('#stats')!
  expect(painted(stats.querySelector('[role="region"]')!)).toContain('var(--dsw-alias-bg-layer-1)')
  expect(painted(stats.querySelector('th')!)).toContain('var(--dsw-alias-bg-overlay)')
  expect(painted(stats.querySelector('#footer')!)).toContain('var(--dsw-alias-bg-layer-1)')
  expect(painted(stats.querySelector('td')!)).toBe('')
  for (const element of document.querySelectorAll('#trajectory, #trajectory *, #other *')) {
    expect(painted(element)).toBe('')
  }
})
