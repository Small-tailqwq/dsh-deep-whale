// @vitest-environment jsdom
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { afterEach, describe, expect, it } from 'vitest'

const css = readFileSync(resolve(process.cwd(), 'src/client/maid-atelier.module.css'), 'utf8')
const rules = [...css.replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/([^{}]+)\{([^{}]*)\}/g)]
  .map(([, selector, body]) => ({ selector: selector!.trim(), body: body! }))
  .filter(rule => !rule.selector.startsWith('@'))

// ProgramCallRow (an open PTC run_code call): a bare DisclosureRow
// heads the program source toolview and the dispatched sub-call rows.
const PROGRAM_CALL = `<div data-chat-flow>
  <div class="tool_root" data-program-call="run_code" data-state="ok">
    <div class="disclosure_root" data-open="true">
      <div class="disclosure_header" data-disclosure-header="true">
        <div class="disclosure_row" data-disclosure-row="true" id="program-row"></div>
      </div>
      <div class="tree_nested tree_rows">
        <div data-slot="tool.call.toolview" style="display: contents;">
          <div class="tool_root" data-variant="code" data-tool="run_code" data-state="ok">
            <div class="disclosure_root"><div class="disclosure_header" data-disclosure-header="true">
              <div class="disclosure_row" data-disclosure-row="true" id="source-row"></div>
            </div></div>
          </div>
        </div>
        <div class="tree_rows" data-subcalls="true"><div class="tree_callRow">
          <div data-slot="tool.call.toolview" style="display: contents;">
            <div class="tool_root" data-variant="bash" data-tool="pwsh" data-state="ok">
              <div class="disclosure_root"><div class="disclosure_header" data-disclosure-header="true">
                <div class="disclosure_row" data-disclosure-row="true" id="subcall-row"></div>
              </div></div>
            </div>
          </div>
        </div></div>
      </div>
    </div>
  </div>
</div>`

// The flat scan also yields fragments from nested at-rule bodies; skip what does not parse.
const matches = (element: Element, selector: string): boolean => {
  try { return element.matches(selector) } catch { return false }
}

const declarationsFor = (element: Element): string => rules
  .filter(rule => matches(element, rule.selector))
  .map(rule => rule.body)
  .join('\n')

afterEach(() => {
  document.body.replaceChildren()
  document.body.removeAttribute('data-dsh-maid-atelier')
  document.body.removeAttribute('data-ds-dark-theme')
})

describe('program call header strip', () => {
  it.each([false, true])('frosts the program call header like other tool rows (dark=%s)', dark => {
    document.body.setAttribute('data-dsh-maid-atelier', '')
    document.body.toggleAttribute('data-ds-dark-theme', dark)
    document.body.innerHTML = PROGRAM_CALL
    const header = declarationsFor(document.getElementById('program-row')!)
    expect(header).toContain('backdrop-filter: blur(8px) saturate(0.92)')
    expect(header).toContain(dark ? 'rgba(10, 20, 48, 0.58)' : 'rgba(248, 250, 255, 0.32)')
    expect(header).toContain('width: max-content')
    const labels = declarationsFor(document.querySelector('#program-row')!.parentElement!)
    expect(labels).toContain(dark ? '--dsw-alias-label-tertiary: #b8c5e1' : '--dsw-alias-label-tertiary: #405273')
    // Nested rows keep their own strip from the tool-row rules, and the open
    // program container gains no backdrop layer of its own above them.
    for (const id of ['source-row', 'subcall-row']) {
      expect(declarationsFor(document.getElementById(id)!)).toContain('backdrop-filter: blur(8px) saturate(0.92)')
    }
    expect(declarationsFor(document.querySelector('[data-program-call] > [data-open]')!)).not.toContain('backdrop-filter')
  })
})

describe('standalone disclosure strips', () => {
  it.each([false, true])('frosts only the visible summary, even after a status span (dark=%s)', dark => {
    document.body.setAttribute('data-dsh-maid-atelier', '')
    document.body.toggleAttribute('data-ds-dark-theme', dark)
    for (const owner of [
      'data-tool="skill"', 'data-tool="cua_click"', 'data-tool="cordis_run"',
      'data-team-command', 'data-retry-row', 'data-subcalls-omitted',
    ]) {
      document.body.innerHTML = `
        <div ${owner}>
          <span role="status"></span>
          <div id="disclosure">
            <div data-disclosure-header><div data-disclosure-row></div><button></button></div>
            <div id="content"></div>
          </div>
        </div>
      `
      for (const open of [false, true]) {
        if (open) document.querySelector('#disclosure')!.setAttribute('data-open', 'true')
        const filtered = [...document.body.querySelectorAll('*')]
          .filter(element => declarationsFor(element).includes('backdrop-filter: blur('))
        expect(filtered, owner).toEqual([document.querySelector('[data-disclosure-row]')])
      }
    }
  })

  it.each(['data-tool="present"', 'data-tool="read" data-variant="file"'])(
    'keeps expanded card blur off the header for %s', owner => {
      document.body.setAttribute('data-dsh-maid-atelier', '')
      document.body.innerHTML = `
        <div ${owner}><div data-open="true">
          <div data-disclosure-header><div data-disclosure-row></div></div>
        </div></div>
      `
      expect(declarationsFor(document.querySelector('[data-open]')!)).toContain('backdrop-filter: blur(')
      expect(declarationsFor(document.querySelector('[data-disclosure-row]')!)).not.toContain('backdrop-filter: blur(')
    },
  )
})
