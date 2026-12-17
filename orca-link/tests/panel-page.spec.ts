import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

const css = readFileSync(
  new URL('../src/client/orca-link.module.css', import.meta.url),
  'utf8',
).replace(/\r\n/g, '\n')

// Official panel selection gates page styles before matching their subtrees.
const GATE = 'body[data-dsh-orca-link][data-orca-panel-page]'
const PAGE = "[data-slot='main'] > *"
const COLUMN = "[class*='centerCol']"
const escape = (text: string): string => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
const block = (selector: string): string =>
  css.match(new RegExp(`${escape(selector)}\\s*\\{([^}]*)\\}`))?.[1] ?? ''

describe('ORCA panel pages', () => {
  it('reads on one frosted sheet hung on the column, in both themes', () => {
    const sheet = block(`${GATE}\n  ${COLUMN}::before`)
    expect(sheet).toContain('background: var(--orca-reading-surface)')
    expect(sheet).toMatch(/backdrop-filter: blur\(\d+px\)/)
    expect(sheet).toContain('pointer-events: none')
    expect(block(`${GATE}\n  ${COLUMN}`)).toContain('position: relative')
    expect(css).toMatch(/--orca-reading-surface: rgba\(251, 247, 239, [\d.]+\);/)
    expect(css).toMatch(/\[data-ds-dark-theme\] \{[\s\S]*?--orca-reading-surface: rgba\(14, 20, 30, [\d.]+\);/)
  })

  it('keeps the filter off the page root and lifts it above the sheet', () => {
    const root = block(`${GATE} ${PAGE}`)
    expect(root).toContain('position: relative')
    expect(root).toContain('z-index: 2')
    expect(root).not.toContain('backdrop-filter')
  })

  it('lifts the root a nested slot anchor renders', () => {
    const nested = block(`${GATE} [data-slot='main'] [data-slot] > *`)
    expect(nested).toContain('position: relative')
    expect(nested).toContain('z-index: 2')
  })

  it('keeps the sticky-row base opaque and leaves cards and fields on the translucent layers', () => {
    const light = block(`${GATE} ${PAGE}`)
    const dark = block(`body[data-dsh-orca-link][data-ds-dark-theme][data-orca-panel-page] ${PAGE}`)
    expect(light).toContain('--dsw-alias-bg-base: #fdfaf4')
    expect(dark).toContain('--dsw-alias-bg-base: #0c111a')
    for (const rule of [light, dark]) {
      expect(rule).not.toMatch(/--dsw-alias-bg-layer-\d:/)
      expect(rule).not.toContain('--dsw-alias-settings-card-fill')
    }
  })

  it('lets market rows show the sheet until they stick', () => {
    const market = block(
      `${GATE}
  [data-dsh-market-plugins-tab='true']:not([data-dsh-market-fullscreen='true'])`,
    )
    expect(market).toContain('--dshm-sticky-bg: transparent')
    // Pinned rows continue the compact plugin bar and bleed past their inset.
    expect(market).toContain('--dshm-stuck-bg: #fbf7ef')
    expect(
      block(`body[data-dsh-orca-link][data-ds-dark-theme][data-orca-panel-page]
  [data-dsh-market-plugins-tab='true']:not([data-dsh-market-fullscreen='true'])`),
    ).toContain('--dshm-stuck-bg: #0e141e')
    const pinned = block(
      `${GATE}
  [data-dsh-market-plugins-tab='true']:not([data-dsh-market-fullscreen='true'])
  [data-dshm-stuck='true']`,
    )
    expect(pinned).toContain('box-shadow: 0 0 0 100vmax var(--dshm-stuck-bg)')
    expect(pinned).toContain('clip-path: inset(0 -100vmax)')
    expect(block(`${GATE} [data-plugin-bar][data-natural]::before`.replace(`${GATE} `, 'body[data-dsh-orca-link] '))).toContain('background: #fbf7ef')
  })

  it('squares the whole page subtree, whatever plugin draws it', () => {
    const rule = css.match(
      new RegExp(`(body\\[data-dsh-orca-link\\] \\[data-tone\\],[\\s\\S]*?)\\{\\s*border-radius: 0 !important;`),
    )?.[1] ?? ''
    for (const selector of [PAGE, `${PAGE} *`, `${PAGE} *::before`, `${PAGE} *::after`]) {
      expect(rule).toContain(`${GATE} ${selector}`)
    }
  })

  it('does not scan the transcript to tell a panel page from the conversation', () => {
    expect(css).not.toMatch(/:not\(:has\(\[data-phase\]\)\)/)
    expect(css).not.toContain(":has(> [data-slot='main'] >")
  })

  it('gates every whole-subtree rule on state that exists only while it applies', () => {
    // A rule whose rightmost compound is `*` is evaluated on every element in the
    // document; Chromium's ancestor filter rejects it in one step only when an
    // ancestor compound names an attribute that is absent. Measured over six
    // right-panel toggles on a 4000-row page: 155ms ungated, 6.6ms gated.
    const ungated = css.match(
      /^body\[data-dsh-orca-link\](?!\[data-orca-panel-page\])\s+\[data-slot='main'\] > \* \*/m,
    )
    expect(ungated).toBeNull()
    const settings = css.match(/^body\[data-dsh-orca-link\](\[[^\]]+\])? :is\(\[data-slot='sidebar\.settings'\] \[role='dialog'\], \[role='dialog'\]\[data-shortcut-modal='settings'\]\) \*/gm) ?? []
    expect(settings.length).toBeGreaterThanOrEqual(3)
    for (const selector of settings) expect(selector).toContain('[data-orca-settings-open]')
  })

  it('styles ::selection on the body so it inherits, not on every element', () => {
    expect(css).toContain('body[data-dsh-orca-link]::selection {')
    expect(css).not.toContain('body[data-dsh-orca-link] ::selection')
  })

  it('leaves the plugin manager without an opaque floor of its own', () => {
    const manager = block("body[data-dsh-orca-link] [data-plugin-panel]")
    expect(manager).toContain('color: var(--orca-ink)')
    expect(manager).not.toContain('background')
  })

  it('keeps disabled controls readable on the sheet', () => {
    const disabled = block(`${GATE}\n  ${PAGE}\n  :where(button, [role='button']):disabled`)
    expect(disabled).toContain('opacity: 0.55')
  })
})

describe('ORCA right panel', () => {
  const RIGHT = 'body[data-dsh-orca-link] [data-sidebar-right-panel]'
  const DOCK = ":is([data-dockkit-host='dock'], [data-dockkit-empty])"
  const NOT_FULLSCREEN = ":not([data-sidebar-right-panel='fullscreen'])"

  it('paints no floor on the panel box, which the host leaves untransformed', () => {
    const box = block(RIGHT)
    expect(box).toContain('color: var(--orca-ink)')
    expect(box).not.toContain('background')
    // The old rule that painted the box while it was open must be gone.
    expect(css).not.toContain('[data-sidebar-right-panel][data-sidebar-right-open]')
  })

  it('hangs the frosted sheet on the sliding docked items so it travels with them', () => {
    const sheet = block(`${RIGHT}${NOT_FULLSCREEN}\n  ${DOCK}`)
    expect(sheet).toContain('background-color: var(--orca-reading-surface)')
    expect(sheet).toMatch(/backdrop-filter: blur\(\d+px\)/)
    expect(sheet).toContain('border-radius: 0 !important')
  })

  it('slides the panel on a near-opaque stand-in floor instead of a per-frame blur', () => {
    const settled = block(`${RIGHT}${NOT_FULLSCREEN}
  ${DOCK}`)
    // The floor fades back to translucent over the blur, which switches on at once.
    expect(settled).toContain('transition: background-color 220ms ease-out')
    expect(settled).not.toContain('transition: backdrop-filter')
    const sliding = block(`body[data-dsh-orca-link] [data-animating] [data-sidebar-right-panel]${NOT_FULLSCREEN}
  ${DOCK}`)
    expect(sliding).toContain('backdrop-filter: none')
    expect(sliding).toContain('transition: none')
    expect(sliding).toContain('background-color: color-mix(in srgb, var(--dsw-input-solid) 90%, transparent)')
  })

  it('keeps an opaque floor for fullscreen and floating panels', () => {
    const solid = block(
      `body[data-dsh-orca-link] [data-sidebar-right-panel='fullscreen']\n  ${DOCK},\n${RIGHT} [data-dockkit-float]`,
    )
    expect(solid).toContain('background: var(--dsw-input-solid)')
  })

  it('tints the tab strip over whatever floor is behind it instead of painting its own', () => {
    const strip = block(`${RIGHT} [data-dockkit-strip],\n${RIGHT} [data-dockkit-float-grip]`)
    expect(strip).toContain('color-mix(in srgb, var(--orca-blue) 5%, transparent)')
  })
})
