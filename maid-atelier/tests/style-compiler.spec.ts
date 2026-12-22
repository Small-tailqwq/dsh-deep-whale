// @vitest-environment jsdom
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { afterEach, describe, expect, it } from 'vitest'
import {
  compileStylesheetText,
  createCompiledSheetTemplate,
  compileStylesheetFromTemplate,
  escapeCssIdent,
  extractClassesFromSelector,
  installMaidStyleCompiler,
} from '../src/client/style-compiler.ts'

const PLUGIN_ID = '@smalltailqwq/dsh-client-ui-skin-maid-atelier'
const MAID_CSS = readFileSync(resolve(process.cwd(), 'src/client/maid-atelier.module.css'), 'utf8')
const PLUGIN_ICONS_CSS = readFileSync(resolve(process.cwd(), 'src/client/plugin-icons.generated.module.css'), 'utf8')

function createMockCtx() {
  const disposers: Array<() => void> = []
  return {
    effect(fn: () => (() => void) | void): void {
      const dispose = fn()
      if (typeof dispose === 'function') disposers.push(dispose)
    },
    dispose(): void {
      while (disposers.length > 0) disposers.pop()!()
    },
  }
}

async function flushMicrotasks(): Promise<void> {
  await Promise.resolve()
  await Promise.resolve()
}

afterEach(() => {
  document.head.replaceChildren()
  document.body.replaceChildren()
})

describe('style-compiler helpers', () => {
  it('escapes leading digits and decodes CSS escapes from selectors', () => {
    expect(escapeCssIdent('3xK9a_sidebarCol')).toBe('\\33 xK9a_sidebarCol')
    expect(escapeCssIdent('Ab12_cardIcon')).toBe('Ab12_cardIcon')

    const classes = new Set<string>()
    extractClassesFromSelector('.\\33 xK9a_sidebarCol > [data-foo=".notAClass"] .Ab12_logoRow', classes)
    expect([...classes]).toEqual(['3xK9a_sidebarCol', 'Ab12_logoRow'])
  })

  it('compiles exact class names, handles trailing-space matchers, deduplicates, and preserves :not() specificity', () => {
    const classes = new Set([
      'Ab12_sidebarCol',
      'Cd34_bubble',
      'Cd34_bubbleWrap',
      'Ef56_frame',
      'Gh78_frame',
    ])

    // Trailing space matcher matches only exact suffix without matching _bubbleWrap
    const bubbleCss = compileStylesheetText(
      "body[data-dsh-maid-atelier] :is([class$='_bubble'], [class*='_bubble ']):not([role='tooltip']) { color: red; }",
      classes,
    )
    expect(bubbleCss).not.toContain('[class')
    expect(bubbleCss).toContain(':is(.Cd34_bubble)')

    // Exact CSS Modules _localName boundary prevents substring collisions
    const rowCss = compileStylesheetText(
      "body[data-dsh-maid-atelier] [class*='row'] { display: flex; }",
      new Set(['Aa11_row', 'Bb22_arrow', 'Cc33_narrow', 'Dd44_rowActions', 'Ee55_row__selected']),
    )
    expect(rowCss).toBe('body[data-dsh-maid-atelier] .Aa11_row,body[data-dsh-maid-atelier] .Ee55_row__selected{ display: flex; }')
    expect(rowCss).not.toContain('Bb22_arrow')
    expect(rowCss).not.toContain('Cc33_narrow')
    expect(rowCss).not.toContain('Dd44_rowActions')

    // Rightmost multiple matches expand directly to O(1) class buckets
    const frameCss = compileStylesheetText("body[data-dsh-maid-atelier] [class*='frame'] { display: grid; }", classes)
    expect(frameCss).toBe('body[data-dsh-maid-atelier] .Ef56_frame,body[data-dsh-maid-atelier] .Gh78_frame{ display: grid; }')

    // :not() with zero matches keeps (0,1,0) specificity via pad attribute
    const notZero = compileStylesheetText(
      "body[data-dsh-maid-atelier] button:not([class*='missingToken']) { color: blue; }",
      classes,
    )
    expect(notZero).toBe('body[data-dsh-maid-atelier] button:not([data-maid-specificity-pad]){ color: blue; }')

    // :not() with multiple matches keeps all exact classes
    const notMulti = compileStylesheetText(
      "body[data-dsh-maid-atelier] div:not([class*='frame']) { color: green; }",
      classes,
    )
    expect(notMulti).toBe('body[data-dsh-maid-atelier] div:not(.Ef56_frame,.Gh78_frame){ color: green; }')
  })

  it('parses unquoted minified class attribute selectors containing i/I/s/S and flags', () => {
    const classes = new Set([
      'Ab12_sidebarCol',
      'Cd34_list',
      'Ef56_collapsed',
      'Gh78_topStrip',
      'Ij90_panelIcon',
      'Kl12_newSession',
      'Mn34_cardIcon',
      'Op56_icon',
      'Qr78_FoO',
    ])
    const minified = [
      'body[data-dsh-maid-atelier] [class*=sidebarCol]{width:280px}',
      'body[data-dsh-maid-atelier] [class*=list]{padding:0}',
      'body[data-dsh-maid-atelier] [class*=collapsed]{width:56px}',
      'body[data-dsh-maid-atelier] [class*=topStrip]{height:12px}',
      'body[data-dsh-maid-atelier] [class*=panelIcon]{width:20px}',
      'body[data-dsh-maid-atelier] [class*=newSession]{height:44px}',
      'body[data-dsh-maid-atelier] [class$=_cardIcon]{width:36px}',
      'body[data-dsh-maid-atelier] [class$=_icon]{width:24px}',
      'body[data-dsh-maid-atelier] [class*=foo i]{color:red}',
    ].join('')
    const compiled = compileStylesheetText(minified, classes)
    expect(compiled).not.toMatch(/\[class[\*\$\^~=]/)
    for (const cls of classes) {
      expect(compiled, cls).toContain(`.${cls}`)
    }
  })

  it('drops unmatched rules and empties empty media queries', () => {
    const template = createCompiledSheetTemplate(
      "@media (max-width: 700px) { body[data-dsh-maid-atelier] [class*='nonExistent'] { color: red; } } body[data-dsh-maid-atelier] .static { color: blue; }",
    )
    const compiled = compileStylesheetFromTemplate(template, new Set(['Aa11_sidebarCol']))
    expect(compiled).not.toContain('@media')
    expect(compiled).not.toContain('[class*=')
    expect(compiled).toContain('.static')
  })
})

describe('installMaidStyleCompiler', () => {
  it('takes over a precompiled Perf Flow sheet without losing lazy selectors', async () => {
    const ctx = createMockCtx()
    const skin = document.createElement('style')
    skin.dataset.plugin = PLUGIN_ID
    const source = 'body [class*="lazyWidget"] { color: red; }'
    skin.textContent = 'body .__pf_nomatch__ { color: red; }'
    document.head.append(skin)
    Object.defineProperty(window, '__DSH_PERF_FLOW__', {
      configurable: true,
      value: { getStylesheetSource: (el: Element) => el === skin ? source : undefined },
    })
    try {
      installMaidStyleCompiler(ctx as never, { pluginId: PLUGIN_ID })
      expect(skin.hasAttribute('data-dsh-selector-compiler')).toBe(true)
      const lazy = document.createElement('style')
      lazy.textContent = '.Az12_lazyWidget { display: block }'
      document.head.append(lazy)
      await flushMicrotasks()
      expect(skin.textContent).toContain('.Az12_lazyWidget')
    } finally {
      ctx.dispose()
      Reflect.deleteProperty(window, '__DSH_PERF_FLOW__')
    }
    expect(skin.hasAttribute('data-dsh-selector-compiler')).toBe(false)
    expect(skin.textContent).toBe(source)
  })

  it('reduces [class*=] and [class$=] in head styles to 0 and restores originals on dispose', async () => {
    const hostStyle = document.createElement('style')
    hostStyle.textContent = `
      .Ab12_sidebarCol { width: 280px; }
      .Ab12_centerCol { flex: 1; }
      .Ab12_logoRow { height: 40px; }
      .Ab12_newSession { height: 36px; }
      .Ab12_toggle { width: 28px; }
      .Ab12_frame { display: grid; }
      .Ab12_handle { width: 4px; }
      .Ab12_markdown { font-size: 14px; }
      .Ab12_cardHead { display: flex; }
      .Ab12_cardIcon { width: 36px; }
      .Ab12_detailTop { display: flex; }
      .Ab12_detailHead { display: flex; }
      .Ab12_entry { display: flex; }
      .Ab12_icon { width: 24px; }
      .Ab12_hero { display: flex; }
      .Ab12_identity { display: flex; }
      .\\33 xK9a_runningContent { padding: 4px; }
    `
    document.head.append(hostStyle)

    const skinMain = document.createElement('style')
    skinMain.setAttribute('data-plugin', PLUGIN_ID)
    skinMain.setAttribute('data-path', 'src/client/maid-atelier.module.css')
    skinMain.textContent = MAID_CSS
    document.head.append(skinMain)

    const skinIcons = document.createElement('style')
    skinIcons.setAttribute('data-plugin', PLUGIN_ID)
    skinIcons.setAttribute('data-path', 'src/client/plugin-icons.generated.module.css')
    skinIcons.textContent = PLUGIN_ICONS_CSS
    document.head.append(skinIcons)

    const ctx = createMockCtx()
    installMaidStyleCompiler(ctx as never, { pluginId: PLUGIN_ID })

    // Default: plugin icons disabled -> completely emptied
    expect(skinIcons.textContent).toBe('')
    expect(skinMain.textContent).not.toMatch(/\[class[\*\$\^~=]/)
    expect(skinMain.textContent).toContain('.Ab12_sidebarCol')
    expect(skinMain.textContent).toContain('.\\33 xK9a_runningContent')

    // Count across ALL <style> tags in <head>
    const totalAttrClass = [...document.head.querySelectorAll('style')]
      .reduce((sum, el) => sum + ((el.textContent ?? '').match(/\[class[\*\$\^~=]/g)?.length ?? 0), 0)
    expect(totalAttrClass).toBe(0)

    // Enable preset plugin icons -> incrementally compiles to exact classes
    const optIn = document.createElement('style')
    optIn.setAttribute('data-skin-manager-preset-icons', '')
    optIn.textContent = ':root{--dsh-preset-plugin-native:hidden;--dsh-preset-plugin-display:block}'
    document.head.append(optIn)
    await flushMicrotasks()

    expect(skinIcons.textContent).not.toBe('')
    expect(skinIcons.textContent).not.toMatch(/\[class[\*\$\^~=]/)
    expect(skinIcons.textContent).toContain('.Ab12_cardIcon')
    expect(skinIcons.textContent).toContain('.Ab12_icon')

    // Dispose restores verbatim original CSS
    ctx.dispose()
    expect(skinMain.textContent).toBe(MAID_CSS)
    expect(skinIcons.textContent).toBe(PLUGIN_ICONS_CSS)
  })

  it('incrementally compiles when new host styles appear and notifies onClassesUpdated only when relevant classes change', async () => {
    const skin = document.createElement('style')
    skin.setAttribute('data-plugin', PLUGIN_ID)
    skin.setAttribute('data-path', 'src/client/maid-atelier.module.css')
    skin.textContent = "body[data-dsh-maid-atelier] [class*='sidebarCol'] { width: 280px; }"
    document.head.append(skin)

    const updates: number[] = []
    const ctx = createMockCtx()
    installMaidStyleCompiler(ctx as never, {
      pluginId: PLUGIN_ID,
      onClassesUpdated: classes => updates.push(classes.size),
    })
    expect(skin.textContent).toBe('')

    // Adding an unrelated stylesheet should not change compiled output
    const unrelated = document.createElement('style')
    unrelated.textContent = '.Zz99_unrelated { color: red; }'
    document.head.append(unrelated)
    await flushMicrotasks()
    expect(skin.textContent).toBe('')

    // Adding the target class triggers incremental compile
    const sidebarStyle = document.createElement('style')
    sidebarStyle.textContent = '.Aa11_sidebarCol { width: 260px; }'
    document.head.append(sidebarStyle)
    await flushMicrotasks()
    expect(skin.textContent).toBe('body[data-dsh-maid-atelier] .Aa11_sidebarCol{ width: 280px; }')
    expect(updates.length).toBeGreaterThanOrEqual(1)

    ctx.dispose()
    expect(skin.textContent).toBe("body[data-dsh-maid-atelier] [class*='sidebarCol'] { width: 280px; }")
  })

  it('styles high-fanout elements mounted in the same task as, or before, their stylesheet', async () => {
    const host = document.createElement('style')
    host.textContent = '.h0_icon {}'
    const skin = document.createElement('style')
    skin.setAttribute('data-plugin', PLUGIN_ID)
    skin.textContent = "body [class$='_icon'] { color: red; }"
    document.head.append(host, skin)
    document.body.innerHTML = '<i class="h0_icon"></i>'

    const ctx = createMockCtx()
    installMaidStyleCompiler(ctx as never, { pluginId: PLUGIN_ID })
    document.body.insertAdjacentHTML('beforeend', '<i class="h5_icon"></i>')
    await flushMicrotasks()

    const lazy = document.createElement('style')
    lazy.textContent = Array.from({ length: 20 }, (_, i) => `.h${i}_icon {}`).join('')
    document.head.append(lazy)
    document.body.insertAdjacentHTML('beforeend', '<i class="h7_icon"></i>')
    await flushMicrotasks()
    await flushMicrotasks()

    expect(skin.textContent).toContain('.h5_icon')
    expect(skin.textContent).toContain('.h7_icon')
    // Classes nobody has mounted stay out of the compiled selector.
    expect(skin.textContent).not.toContain('.h9_icon')
    ctx.dispose()
  })

  it('keeps the hero medallion on the hitbox that DSH 0.3 puts under the headline', () => {
    document.body.innerHTML = `<div data-phase="hero"><div class="gB0COq_headline" data-maid-hero-headline>
      <span class="gB0COq_fishHitbox"><svg class="gB0COq_fish"></svg></span></div></div>`
    document.body.setAttribute('data-dsh-maid-atelier', '')
    const sheet = document.createElement('style')
    sheet.textContent = compileStylesheetText(MAID_CSS, new Set(['gB0COq_headline', 'gB0COq_fishHitbox', 'gB0COq_fish']))
    document.head.append(sheet)
    const hitbox = document.querySelector('.gB0COq_fishHitbox')!
    const medallion = [...sheet.sheet!.cssRules].filter((rule): rule is CSSStyleRule =>
      'selectorText' in rule && (rule as CSSStyleRule).selectorText.includes('_headline') && hitbox.matches((rule as CSSStyleRule).selectorText) && (rule as CSSStyleRule).style.width === '70px')
    document.body.removeAttribute('data-dsh-maid-atelier')
    expect(medallion).toHaveLength(1)
  })

  it('prevents selector bloat across 7,800 host classes in shipped minified CSS and discovers late high-fanout classes', async () => {
    const { runInNewContext } = await import('node:vm')
    const bundle = readFileSync(resolve(process.cwd(), 'lib/client.js'), 'utf8')
    let bundleSheets: Record<string, { text(): string }> = {}
    runInNewContext(bundle, {
      window: { __ModuleLoader__: { load: (entry: { meta(): { stylesheets: Record<string, { text(): string }> } }) => { bundleSheets = entry.meta().stylesheets } } },
    })
    const minifiedMain = bundleSheets['src/client/maid-atelier.module.css']!.text()
    const minifiedIcons = bundleSheets['src/client/plugin-icons.generated.module.css']!.text()

    const common: Array<[string, number]> = [
      ['root', 120], ['header', 55], ['row', 50], ['title', 45], ['button', 45],
      ['icon', 60], ['trigger', 35], ['badge', 30], ['list', 30], ['meta', 25],
      ['collapsed', 10], ['expanded', 10], ['frame', 12], ['toggle', 15], ['search', 12],
      ['searchInput', 6], ['searchButton', 6], ['iconButton', 15], ['primary', 15],
      ['bubble', 8], ['mask', 8], ['dock', 5], ['slot', 10], ['fade', 10], ['time', 12],
      ['sep', 8], ['add', 10], ['eyebrow', 6], ['description', 15], ['trailing', 10],
      ['chevron', 12], ['folder', 5], ['folderActive', 2], ['arrow', 25], ['narrow', 15],
      ['padding', 20], ['rowActions', 5], ['clearButton', 6], ['cardHead', 3], ['cardIcon', 3],
      ['detailTop', 2], ['detailHead', 3], ['entry', 6], ['hero', 4], ['identity', 2],
      ['sidebarCol', 1], ['centerCol', 1], ['logoRow', 1], ['newSession', 1],
      ['newSessionContent', 1], ['newSessionLabelMask', 1], ['newSessionShortcut', 1],
      ['sectionHeader', 3], ['sectionLabel', 3], ['toBottom', 2], ['headline', 3],
      ['modes', 2], ['runningContent', 1], ['topStrip', 1], ['titlebar', 1],
      ['projectText', 2], ['previewBadge', 2], ['workspace', 3], ['seat', 3],
      ['triggerLabel', 2], ['triggerIcon', 2], ['triggerEffort', 2], ['triggerCaption', 2],
      ['markdown', 3], ['fish', 1], ['titleGroup', 2], ['tools', 3], ['standardControls', 1],
      ['itemIcon', 3], ['treeBody', 1], ['searchExpanded', 1], ['heroOptions', 1],
      ['track', 3], ['userRow', 1], ['user', 4], ['selectInput', 2], ['panelIcon', 2],
      ['railMark', 1], ['searchSlotExpanded', 1], ['regionArea', 1], ['searchTree', 1],
      ['pinIndicator', 1], ['archived', 2], ['teamMode', 1], ['fill', 3], ['bar', 5],
      ['segment', 2], ['colorSystem', 1], ['colorTools', 1], ['colorMessages', 1],
      ['runState', 2], ['viewArea', 2], ['handle', 4],
    ]
    const hostClasses: string[] = ['md-code-block', 'md-table-wide']
    const activeDom = new Set<string>()
    let id = 0
    for (const [name, count] of common) {
      for (let i = 0; i < count; i++) {
        const cls = `${(id++).toString(36).padStart(6, 'a')}_${name}`
        hostClasses.push(cls)
        if (i < (name === 'root' ? 4 : 2)) activeDom.add(cls)
      }
    }
    while (hostClasses.length < 7800) {
      hostClasses.push(`${(id++).toString(36).padStart(6, 'z')}_comp${id % 500}`)
    }
    const lateModalRoot = 'NewModal_root'
    hostClasses.push(lateModalRoot)

    const hostStyle = document.createElement('style')
    hostStyle.textContent = hostClasses.map(c => `.${c}{}`).join('')
    document.head.append(hostStyle)

    const domNodes = [...activeDom].map(c => {
      const el = document.createElement('div')
      el.className = c
      return el
    })
    document.body.append(...domNodes)

    const skinMain = document.createElement('style')
    skinMain.setAttribute('data-plugin', PLUGIN_ID)
    skinMain.setAttribute('data-path', 'src/client/maid-atelier.module.css')
    skinMain.textContent = minifiedMain
    document.head.append(skinMain)

    const skinIcons = document.createElement('style')
    skinIcons.setAttribute('data-plugin', PLUGIN_ID)
    skinIcons.setAttribute('data-path', 'src/client/plugin-icons.generated.module.css')
    skinIcons.textContent = minifiedIcons
    document.head.append(skinIcons)

    const ctx = createMockCtx()
    installMaidStyleCompiler(ctx as never, { pluginId: PLUGIN_ID })

    const mainText = skinMain.textContent ?? ''
    expect(mainText).not.toMatch(/\[class[\*\$\^~=]/)
    expect(Buffer.byteLength(mainText, 'utf8')).toBeLessThanOrEqual(220 * 1024)
    expect(mainText).not.toContain('_arrow')
    expect(mainText).not.toContain('_narrow')
    expect(mainText).not.toContain('_padding')
    expect(mainText).not.toContain(`.${lateModalRoot}`)
    expect(skinIcons.textContent).toBe('')

    // Dynamically mounting a previously unseen high-fanout class recompiles incrementally
    const late = document.createElement('div')
    late.className = lateModalRoot
    document.body.append(late)
    await flushMicrotasks()
    await flushMicrotasks()
    expect(skinMain.textContent).toContain(`.${lateModalRoot}`)

    ctx.dispose()
  })
})
