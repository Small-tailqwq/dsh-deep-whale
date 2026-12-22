// @vitest-environment jsdom
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { afterEach, describe, expect, it } from 'vitest'
import {
  compileStylesheetText,
  installSkinStyleCompiler,
} from '../../shared/style-compiler.ts'

const PLUGIN_ID = '@smalltailqwq/dsh-client-ui-skin-orca-link'
const SKIN_OWNER = 'orca-link'
const SPECIFICITY_PAD = '[data-orca-specificity-pad]'
const ORCA_CSS = readFileSync(resolve(process.cwd(), 'src/client/orca-link.module.css'), 'utf8')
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

describe('orca-link style-compiler', () => {
  it('parses unquoted minified class attribute selectors containing i/I/s/S and flags', () => {
    const classes = new Set([
      'Ab12_centerCol',
      'Cd34_sidebarCol',
      'Ef56_newSessionRow',
      'Gh78_cardIcon',
      'Ij90_FoO',
    ])
    const minified = [
      'body[data-dsh-orca-link] [class*=centerCol]{flex:1}',
      'body[data-dsh-orca-link] [class*=sidebarCol]{width:280px}',
      'body[data-dsh-orca-link] [class*=newSessionRow]{display:flex}',
      'body[data-dsh-orca-link] [class$=_cardIcon]{width:36px}',
      'body[data-dsh-orca-link] [class*=foo i]{color:red}',
    ].join('')
    const compiled = compileStylesheetText(minified, classes, undefined, SPECIFICITY_PAD)
    expect(compiled).not.toMatch(/\[class[\*\$\^~=]/)
    for (const cls of classes) {
      expect(compiled, cls).toContain(`.${cls}`)
    }

    const notZero = compileStylesheetText(
      "body[data-dsh-orca-link] button:not([class*='missingToken']) { color: blue; }",
      classes,
      undefined,
      SPECIFICITY_PAD,
    )
    expect(notZero).toBe('body[data-dsh-orca-link] button:not([data-orca-specificity-pad]){ color: blue; }')
  })

  it('empties plugin-icons when disabled, compiles when enabled, and restores originals on dispose', async () => {
    const hostStyle = document.createElement('style')
    hostStyle.textContent = `
      .Ab12_centerCol { flex: 1; }
      .Ab12_frame { display: grid; }
      .Ab12_logoRow { height: 40px; }
      .Ab12_newSessionRow { display: flex; }
      .Ab12_newSession { height: 36px; }
      .Ab12_regionArea { display: flex; }
      .Ab12_toggle { width: 28px; }
      .Ab12_cardHead { display: flex; }
      .Ab12_cardIcon { width: 36px; }
      .Ab12_detailTop { display: flex; }
      .Ab12_detailHead { display: flex; }
      .Ab12_entry { display: flex; }
      .Ab12_icon { width: 24px; }
      .Ab12_hero { display: flex; }
      .Ab12_identity { display: flex; }
    `
    document.head.append(hostStyle)

    const skinMain = document.createElement('style')
    skinMain.setAttribute('data-plugin', PLUGIN_ID)
    skinMain.setAttribute('data-path', 'src/client/orca-link.module.css')
    skinMain.textContent = ORCA_CSS
    document.head.append(skinMain)

    const skinIcons = document.createElement('style')
    skinIcons.setAttribute('data-plugin', PLUGIN_ID)
    skinIcons.setAttribute('data-path', 'src/client/plugin-icons.generated.module.css')
    skinIcons.textContent = PLUGIN_ICONS_CSS
    document.head.append(skinIcons)

    const ctx = createMockCtx()
    installSkinStyleCompiler(ctx as never, {
      pluginId: PLUGIN_ID,
      skinOwner: SKIN_OWNER,
      specificityPad: SPECIFICITY_PAD,
    })

    expect(skinIcons.textContent).toBe('')
    expect(skinMain.textContent).not.toMatch(/\[class[\*\$\^~=]/)
    expect(skinMain.textContent).toContain('.Ab12_centerCol')
    expect(skinMain.textContent).toContain('.Ab12_newSessionRow')

    const totalAttrClass = [...document.head.querySelectorAll('style')]
      .reduce((sum, el) => sum + ((el.textContent ?? '').match(/\[class[\*\$\^~=]/g)?.length ?? 0), 0)
    expect(totalAttrClass).toBe(0)

    const optIn = document.createElement('style')
    optIn.setAttribute('data-skin-manager-preset-icons', '')
    optIn.textContent = ':root{--dsh-preset-plugin-native:hidden;--dsh-preset-plugin-display:block}'
    document.head.append(optIn)
    await flushMicrotasks()

    expect(skinIcons.textContent).not.toBe('')
    expect(skinIcons.textContent).not.toMatch(/\[class[\*\$\^~=]/)
    expect(skinIcons.textContent).toContain('.Ab12_cardIcon')
    expect(skinIcons.textContent).toContain('.Ab12_icon')

    ctx.dispose()
    expect(skinMain.textContent).toBe(ORCA_CSS)
    expect(skinIcons.textContent).toBe(PLUGIN_ICONS_CSS)
  })

  it('compiles shipped minified orca-link CSS across 7,800 host classes with 0 residual [class*=] and no bloat', async () => {
    const { runInNewContext } = await import('node:vm')
    const bundle = readFileSync(resolve(process.cwd(), 'lib/client.js'), 'utf8')
    let bundleSheets: Record<string, { text(): string }> = {}
    runInNewContext(bundle, {
      window: {
        __ModuleLoader__: {
          load: (entry: { meta(): { stylesheets: Record<string, { text(): string }> } }) => {
            bundleSheets = entry.meta().stylesheets
          },
        },
      },
    })
    const minifiedMain = bundleSheets['src/client/orca-link.module.css']!.text()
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
      ['newSessionRow', 1], ['regionArea', 1], ['sectionHeader', 3], ['headerActions', 2],
      ['topStrip', 1], ['groupSection', 2], ['sessionOverflowButton', 1], ['projectText', 2],
      ['rowResting', 2], ['menu', 4], ['cell', 6], ['groupTitle', 2], ['modelName', 2],
      ['customRow', 2], ['customBlock', 2], ['composer', 3], ['toBottom', 2],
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
    const lateModalRoot = 'NewOrcaModal_root'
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
    skinMain.setAttribute('data-path', 'src/client/orca-link.module.css')
    skinMain.textContent = minifiedMain
    document.head.append(skinMain)

    const skinIcons = document.createElement('style')
    skinIcons.setAttribute('data-plugin', PLUGIN_ID)
    skinIcons.setAttribute('data-path', 'src/client/plugin-icons.generated.module.css')
    skinIcons.textContent = minifiedIcons
    document.head.append(skinIcons)

    const ctx = createMockCtx()
    installSkinStyleCompiler(ctx as never, {
      pluginId: PLUGIN_ID,
      skinOwner: SKIN_OWNER,
      specificityPad: SPECIFICITY_PAD,
    })

    const mainText = skinMain.textContent ?? ''
    expect(mainText).not.toMatch(/\[class[\*\$\^~=]/)
    expect(Buffer.byteLength(mainText, 'utf8')).toBeLessThanOrEqual(150 * 1024)
    expect(mainText).not.toContain(`.${lateModalRoot}`)
    expect(skinIcons.textContent).toBe('')

    const late = document.createElement('div')
    late.className = lateModalRoot
    document.body.append(late)
    await flushMicrotasks()
    await flushMicrotasks()
    expect(skinMain.textContent).toContain(`.${lateModalRoot}`)

    ctx.dispose()
  })
})
