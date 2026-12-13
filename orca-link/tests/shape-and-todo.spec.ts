// @vitest-environment node
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

const CSS = readFileSync(resolve(process.cwd(), 'src/client/orca-link.module.css'), 'utf8').replaceAll('\r\n', '\n')

describe('ORCA LINK shape contract at the token level', () => {
  it('zeroes the host radius scale so token-drawn divs square up too', () => {
    const rule = CSS.match(/body\[data-dsh-orca-link\] \{\n  --dsw-radius-xs: 0px;([^}]*)\}/)?.[0] ?? ''
    for (const token of ['xs', 'sm', 'md', 'lg', 'xl', 'panel']) expect(rule).toContain(`--dsw-radius-${token}: 0px`)
  })

  it('hands the host scale back to the hands-off seats', () => {
    const rule = CSS.match(/\[data-slot='settings\.section'\]\n\) \{([^}]*)\}/)?.[1] ?? ''
    expect(rule).toContain('--dsw-radius-md: 12px')
    expect(rule).toContain('--dsw-radius-xl: 20px')
  })
})

describe('ORCA LINK todo glyphs', () => {
  const glyph = "[data-testid='todo-panel'] li[data-status"
  it('hides the host StateDot and paints one glyph per status', () => {
    expect(CSS).toContain(`${glyph}] > [class*='_glyph'] > * {\n  display: none;`)
    for (const status of ['completed', 'in_progress']) expect(CSS).toContain(`${glyph}='${status}'] > [class*='_glyph']::before`)
  })

  it('fills the in-progress pixel field on a stepped cycle and stills it for reduced motion', () => {
    expect(CSS).toMatch(/li\[data-status='in_progress'\] > \[class\*='_glyph'\]::after \{[^}]*animation: orcaTodoFill 1\.6s step-end infinite/)
    expect(CSS).toMatch(/@keyframes orcaTodoFill \{[^@]*63% \{ clip-path: polygon\(3\.5px 12\.5px, 12\.5px 12\.5px, 12\.5px 3\.5px/)
    expect(CSS).toMatch(/prefers-reduced-motion: reduce\)[^@]*li\[data-status='in_progress'\] > \[class\*='_glyph'\]::after \{\s*animation: none;/)
  })
})

describe('ORCA LINK forge refresh glyph', () => {
  it('ticks the host turn in quarter steps without replacing its animation', () => {
    expect(CSS).toContain("[data-turning]:has(> svg[data-orca-link-icon='refresh']) {"+String.fromCharCode(10)+"  animation-timing-function: steps(4, end);")
  })
})

describe('ORCA LINK timeline progress (official optional plugin)', () => {
  it('squares the bar, rules it into cells and steps the active sweep', () => {
    expect(CSS).toMatch(/:global\(\.timeline-progress\) \{[^}]*border-radius: 0;/)
    expect(CSS).toMatch(/:global\(\.timeline-progress\)::after \{[^}]*repeating-linear-gradient\(90deg, transparent 0 3px, var\(--dsw-alias-bg-layer-1\) 3px 4px\)/)
    expect(CSS).toMatch(/\[data-flow='true'\]\)\)::after \{[^}]*animation-timing-function: steps\(12, end\);/)
  })
})
