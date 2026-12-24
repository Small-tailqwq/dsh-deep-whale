// @vitest-environment jsdom
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { expect, it } from 'vitest'

const css = readFileSync(resolve(process.cwd(), 'src/client/orca-link.module.css'), 'utf8')

it('floors the Statistics view without reaching Trajectory', () => {
  const rules = [...css.matchAll(/([^{}]*\[data-conversation-composer-overlay\] > \[role='region'\][^{}]*)\{([^}]*)\}/g)]
    .map(([, selector, body]) => ({
      selector: selector!.replace(/\/\*[\s\S]*?\*\//g, '').replace('body[data-dsh-orca-link] ', '').trim(),
      body: body!,
    }))
  const painted = (element: Element): string => rules
    .filter(rule => element.matches(rule.selector))
    .map(rule => rule.body).join('')

  document.body.innerHTML = `
    <div id="stats" data-conversation-composer-overlay>
      <div role="region"><table><thead><tr><th></th></tr></thead><tbody><tr><td></td></tr></tbody></table></div>
      <div id="footer"></div>
    </div>
    <div id="trajectory" data-conversation-composer-overlay><div></div><div><table><thead><tr><th></th></tr></thead></table></div></div>
  `
  const stats = document.querySelector('#stats')!
  expect(painted(stats.querySelector('[role="region"]')!)).toContain('var(--dsw-alias-bg-layer-1)')
  expect(painted(stats.querySelector('th')!)).toContain('var(--dsw-alias-bg-overlay)')
  expect(painted(stats.querySelector('#footer')!)).toContain('var(--dsw-alias-bg-layer-1)')
  expect(painted(stats.querySelector('td')!)).toBe('')
  for (const element of document.querySelectorAll('#trajectory, #trajectory *')) {
    expect(painted(element)).toBe('')
  }
})
