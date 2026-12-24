// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest'
import { readFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { createPresetPluginIcons } from '../src/client/preset-plugin-icons.ts'
import { PreferencesStore } from '../src/client/preferences.ts'
import { SkinCustomizationRegistry } from '../src/client/runtime.ts'
import { buildPreferencesExport, importPreferencesFromText, serializePreferencesExport } from '../src/client/transfer.ts'

const enabled = { values: { presetPluginIcons: true }, visibility: {} }
const cleanups: Array<() => void> = []
afterEach(() => {
  cleanups.reverse().forEach(cleanup => cleanup())
  cleanups.length = 0
  document.body.innerHTML = ''
  localStorage.clear()
  vi.restoreAllMocks()
})

describe('preset plugin icons', () => {
  it('defaults to native icons and persists and restores the opt-in through the existing backup', () => {
    const registry = new SkinCustomizationRegistry(new PreferencesStore(localStorage, window))
    const definition = createPresetPluginIcons()
    const disconnect = registry.registerLocal(definition)
    cleanups.push(() => { disconnect(); registry.dispose() })
    expect(registry.values(definition).presetPluginIcons).toBe(false)
    expect(document.querySelector('[data-skin-manager-preset-icons]')).toBeNull()
    registry.set(definition, 'presetPluginIcons', true)
    const style = document.querySelector('[data-skin-manager-preset-icons]')
    expect(style).not.toBeNull()
    expect(style?.getAttribute('data-plugin')).toBe('@smalltailqwq/dsh-client-ui-skin-deep-whale-manager')
    const exported = serializePreferencesExport(buildPreferencesExport(registry.exportPreferences()))
    registry.set(definition, 'presetPluginIcons', false)
    expect(style?.isConnected).toBe(false)
    registry.importPreferences(importPreferencesFromText(exported, [definition]).preferences)
    expect(registry.values(definition).presetPluginIcons).toBe(true)
    registry.removeUnregisteredSkins()
    expect(Object.keys(registry.exportPreferences())).toEqual(['dsh-skin-manager'])
    expect(registry.values(definition).presetPluginIcons).toBe(true)
    const restored = new PreferencesStore(localStorage, window)
    cleanups.push(() => restored.dispose())
    expect(restored.values(definition).presetPluginIcons).toBe(true)
  })

  it.each(['maid-atelier', 'orca-link'])('%s matches installed and market fallback owners while preserving custom images', skin => {
    // Mirror 177e67313e96: CardHead, DetailTop, EntryCard and EntryDetail.
    document.body.innerHTML = `
      <li data-plugin-item="shell"><div class="host_cardHead"><span class="host_cardIcon" id="shell"><svg></svg></span></div></li>
      <li data-plugin-package="@deepseek-ai/dsh-experimental-voice-input-bundle"><div class="host_cardHead"><span class="host_cardIcon" id="voice"><img src="/voice.svg"></span></div></li>
      <li data-plugin-package="@deepseek-ai/dsh-deepseek-chat-import"><div class="host_cardHead"><span class="host_cardIcon" id="chat-import"><img src="/chat-import.svg"></span></div></li>
      <li data-plugin-package="@deepseek-ai/dsh-timeline"><div class="host_cardHead"><span class="host_cardIcon" id="timeline"><img src="/timeline.svg"></span></div></li>
      <li data-plugin-item="ui-cua"><div class="host_cardHead"><span class="host_cardIcon" id="cua-card"><img src="/cua.svg"></span></div></li>
      <div data-plugin-item-detail="ui-cua"><div class="host_detailTop"><div class="host_detailHead"><span class="host_cardIcon" id="cua"><img src="/cua.svg"></span></div></div></div>
      <div data-plugin-detail="@deepseek-ai/dsh-subagent-codex"><div class="host_detailTop"><div class="host_detailHead"><span class="host_cardIcon" id="codex"><img src="/codex.svg"></span></div></div>
        <li data-plugin-package="third-party"><div class="host_cardHead"><span class="host_cardIcon" id="nested"><svg></svg></span></div></li>
      </div>
      <div data-plugin-item-detail="web-search"><div class="host_detailTop"><div class="host_detailHead"><span class="host_cardIcon" id="search"><svg></svg></span></div></div></div>
      <li data-plugin-package="third-party"><div class="host_cardHead"><span class="host_cardIcon" id="unknown"><svg></svg></span></div></li>
      <div data-plugin-tab="discover">
        <ul>
          <li data-market-entry="third-party"><span class="market_icon" id="market-default"><svg viewBox="0 0 36 36"></svg></span></li>
          <li data-market-entry="branded"><span class="market_icon" id="market-image"><img src="/brand.svg"></span></li>
        </ul>
        <div data-market-detail="third-party"><div class="market_detailHead"><span class="market_icon" id="market-detail"><svg viewBox="0 0 36 36"></svg></span></div>
          <section><span class="market_icon" id="market-nested"><svg viewBox="0 0 36 36"></svg></span></section>
        </div>
      </div>
      <li data-market-entry="unrelated"><span class="market_icon" id="outside-market"><svg viewBox="0 0 36 36"></svg></span></li>`
    const original = document.body.innerHTML
    const bodyAttr = JSON.parse(readFileSync(resolve('..', skin, 'skin.json'), 'utf8')).bodyAttr
    document.body.setAttribute(bodyAttr, '')
    const skinStyle = document.createElement('style')
    skinStyle.textContent = readFileSync(resolve('..', skin, 'src/client/plugin-icons.generated.module.css'), 'utf8')
    document.head.append(skinStyle)
    cleanups.push(() => { skinStyle.remove(); document.body.removeAttribute(bodyAttr) })
    const definition = createPresetPluginIcons()
    cleanups.push(() => definition.apply(null))
    definition.apply(enabled)
    const rules = [...skinStyle.sheet!.cssRules] as CSSStyleRule[]
    for (const id of ['shell', 'voice', 'chat-import', 'timeline', 'cua-card', 'cua', 'codex', 'search', 'market-default', 'market-detail']) {
      const target = document.getElementById(id)!
      expect(rules.some(rule => rule.style.getPropertyValue('--dsh-preset-plugin-icon') && target.matches(rule.selectorText)), id).toBe(true)
    }
    for (const id of ['nested', 'unknown', 'market-image', 'market-nested', 'outside-market']) {
      const target = document.getElementById(id)!
      expect(rules.some(rule => rule.style.getPropertyValue('--dsh-preset-plugin-icon') && target.matches(rule.selectorText)), id).toBe(false)
    }
    definition.apply(null)
    expect(document.body.innerHTML).toBe(original)
  })

  it.each(['maid-atelier', 'orca-link'])('uses the reviewed %s artwork on every visible experimental card and detail', skin => {
    const expected: Record<string, string> = JSON.parse(readFileSync(resolve('tests/fixtures/experimental-icons.json'), 'utf8'))
    const root = resolve('..', skin)
    const style = document.createElement('style')
    style.textContent = readFileSync(join(root, 'src/client/plugin-icons.generated.module.css'), 'utf8')
    document.head.append(style)
    const attr = JSON.parse(readFileSync(join(root, 'skin.json'), 'utf8')).bodyAttr
    document.body.setAttribute(attr, '')
    cleanups.push(() => { style.remove(); document.body.removeAttribute(attr) })
    const rules = [...style.sheet!.cssRules] as CSSStyleRule[]
    for (const [name, art] of Object.entries(expected)) {
      const pkg = '@deepseek-ai/dsh-' + name
      document.body.innerHTML = `
        <li data-plugin-package="${pkg}"><div class="x_cardHead"><span class="x_cardIcon"><img></span></div></li>
        <div data-plugin-detail="${pkg}"><div class="x_detailTop"><div class="x_detailHead"><span class="x_cardIcon"><img></span></div></div></div>
        <div data-plugin-package="${pkg}"><button class="x_entry"><span class="x_icon"><img></span></button></div>
        <div data-plugin-detail="${pkg}"><div class="x_hero"><div class="x_identity"><span class="x_icon"><img></span></div></div></div>`
      const svg = readFileSync(join(root, 'assets/plugin-icons', art + '.svg'), 'utf8')
      for (const icon of document.querySelectorAll('.x_cardIcon, .x_icon')) {
        const matched = rules.filter(rule => rule.style.getPropertyValue('--dsh-preset-plugin-icon') && icon.matches(rule.selectorText))
        expect(matched, pkg).toHaveLength(1)
        // CSSOM serializes parentheses in unquoted data URLs as CSS escapes.
        const value = matched[0]!.style.getPropertyValue('--dsh-preset-plugin-icon')
        expect(value.replace(/\\([()])/g, '$1'), pkg).toContain(encodeURIComponent(svg))
      }
    }
  })

  it.each(['maid-atelier', 'orca-link'].flatMap(skin => [
    [skin, 'computer-use', 'ui-cua'],
    [skin, 'session-titles', 'auxiliary-model:session-title'],
  ]))('applies %s %s artwork and hides native img on built-in %s card and detail', (skin, art, item) => {
    const root = resolve('..', skin)
    const style = document.createElement('style')
    style.textContent = readFileSync(join(root, 'src/client/plugin-icons.generated.module.css'), 'utf8')
    document.head.append(style)
    const attr = JSON.parse(readFileSync(join(root, 'skin.json'), 'utf8')).bodyAttr
    document.body.setAttribute(attr, '')
    cleanups.push(() => { style.remove(); document.body.removeAttribute(attr) })
    document.body.innerHTML = `
      <li data-plugin-item="${item}"><div class="x_cardHead"><span class="x_cardIcon"><img src="/native.svg"></span></div></li>
      <div data-plugin-item-detail="${item}"><div class="x_detailTop"><div class="x_detailHead"><span class="x_cardIcon"><img src="/native.svg"></span></div></div></div>`
    const rules = [...style.sheet!.cssRules] as CSSStyleRule[]
    const svg = readFileSync(join(root, 'assets/plugin-icons', `${art}.svg`), 'utf8')
    const definition = createPresetPluginIcons()
    cleanups.push(() => definition.apply(null))
    definition.apply(enabled)
    expect(getComputedStyle(document.documentElement).getPropertyValue('--dsh-preset-plugin-native')).toBe('hidden')
    const icons = document.querySelectorAll('.x_cardIcon')
    expect(icons).toHaveLength(2)
    for (const icon of icons) {
      const img = icon.querySelector('img')!
      const matched = rules.filter(rule => rule.style.getPropertyValue('--dsh-preset-plugin-icon') && icon.matches(rule.selectorText))
      expect(matched).toHaveLength(1)
      const value = matched[0]!.style.getPropertyValue('--dsh-preset-plugin-icon')
      expect(value.replace(/\\([()])/g, '$1')).toContain(encodeURIComponent(svg))
      const native = rules.find(rule => rule.style.getPropertyValue('visibility') && img.matches(rule.selectorText))
      expect(native?.style.getPropertyValue('visibility').replace(/\s/g, '')).toBe('var(--dsh-preset-plugin-native,visible)')
    }
    definition.apply(null)
    expect(getComputedStyle(document.documentElement).getPropertyValue('--dsh-preset-plugin-native')).toBe('')
  })

  it.each(['maid-atelier', 'orca-link'])('embeds the original %s SVG bytes in the active skin stylesheet', skin => {
    const root = resolve('..', skin)
    const css = readFileSync(join(root, 'src/client/plugin-icons.generated.module.css'), 'utf8')
    const match = css.match(/data-plugin-package="@deepseek-ai\/dsh-experimental-voice-input-bundle"[^\n]+url\("data:image\/svg\+xml,([^"\n]+)"\)/)
    expect(match).not.toBeNull()
    expect(decodeURIComponent(match![1]!)).toBe(readFileSync(join(root, 'assets/plugin-icons/voice-input.svg'), 'utf8'))
  })

  it.each(['maid-atelier', 'orca-link'])('%s matches MyPluginsWorkspace rows (22px ::after) and UnifiedPluginDetail heroes (36px ::before)', skin => {
    document.body.innerHTML = `
      <div data-plugin-item="shell"><button class="host_entry"><span class="host_icon" id="row-shell"><svg></svg></span></button></div>
      <div data-plugin-package="@deepseek-ai/dsh-experimental-voice-input-bundle"><button class="host_entry"><span class="host_icon" id="row-voice"><img src="/voice.svg"></span></button></div>
      <div data-plugin-package="third-party"><button class="host_entry"><span class="host_icon" id="row-unknown"><svg></svg></span></button></div>
      <div data-plugin-item-detail="ui-cua"><div class="host_hero"><div class="host_identity"><span class="host_icon" id="hero-cua"><img src="/cua.svg"></span></div></div></div>
      <div data-plugin-detail="@deepseek-ai/dsh-subagent-codex"><div class="host_hero"><div class="host_identity"><span class="host_icon" id="hero-codex"><img src="/codex.svg"></span></div></div>
        <div data-plugin-package="third-party"><button class="host_entry"><span class="host_icon" id="hero-nested"><svg></svg></span></button></div>
      </div>`
    const bodyAttr = JSON.parse(readFileSync(resolve('..', skin, 'skin.json'), 'utf8')).bodyAttr
    document.body.setAttribute(bodyAttr, '')
    const skinStyle = document.createElement('style')
    skinStyle.textContent = readFileSync(resolve('..', skin, 'src/client/plugin-icons.generated.module.css'), 'utf8')
    document.head.append(skinStyle)
    cleanups.push(() => { skinStyle.remove(); document.body.removeAttribute(bodyAttr) })
    const rules = [...skinStyle.sheet!.cssRules] as CSSStyleRule[]
    const sizeRule = rules.find(rule => rule.style.getPropertyValue('--dsh-preset-plugin-size').trim() === '22px')
    const paintRule = rules.find(rule => rule.style.getPropertyValue('content') === '""')
    expect(sizeRule).toBeDefined()
    expect(paintRule).toBeDefined()
    for (const id of ['row-shell', 'row-voice']) {
      const target = document.getElementById(id)!
      expect(rules.some(rule => rule.style.getPropertyValue('--dsh-preset-plugin-icon') && target.matches(rule.selectorText)), id).toBe(true)
      expect(target.matches(sizeRule!.selectorText), id).toBe(true)
    }
    for (const id of ['hero-cua', 'hero-codex']) {
      const target = document.getElementById(id)!
      expect(rules.some(rule => rule.style.getPropertyValue('--dsh-preset-plugin-icon') && target.matches(rule.selectorText)), id).toBe(true)
      expect(target.matches(sizeRule!.selectorText), id).toBe(false)
      // UnifiedPluginDetail uses ::after for its hairline border, so the skin paints on ::before.
      expect(paintRule!.selectorText).toContain('> [class$="_hero"] > [class$="_identity"] > [class$="_icon"]::before')
      expect(paintRule!.selectorText).not.toContain('> [class$="_hero"] > [class$="_identity"] > [class$="_icon"]::after')
    }
    for (const id of ['row-unknown', 'hero-nested']) {
      const target = document.getElementById(id)!
      expect(rules.some(rule => rule.style.getPropertyValue('--dsh-preset-plugin-icon') && target.matches(rule.selectorText)), id).toBe(false)
    }
  })

  it('reuses its own stylesheet and releases only its own activation', () => {
    const first = createPresetPluginIcons()
    const second = createPresetPluginIcons()
    cleanups.push(() => { first.apply(null); second.apply(null) })
    first.apply(enabled)
    first.apply(enabled)
    second.apply(enabled)
    expect(document.querySelectorAll('[data-skin-manager-preset-icons]')).toHaveLength(2)
    first.apply(null)
    expect(document.querySelectorAll('[data-skin-manager-preset-icons]')).toHaveLength(1)
    second.apply(null)
    expect(document.querySelector('[data-skin-manager-preset-icons]')).toBeNull()
  })

  it('keeps the next manager activation active when the previous registry is disposed', () => {
    const first = new SkinCustomizationRegistry(new PreferencesStore(localStorage, window))
    const second = new SkinCustomizationRegistry(new PreferencesStore(localStorage, window))
    const firstDefinition = createPresetPluginIcons()
    const secondDefinition = createPresetPluginIcons()
    first.registerLocal(firstDefinition)
    second.registerLocal(secondDefinition)
    cleanups.push(() => { first.dispose(); second.dispose() })
    first.set(firstDefinition, 'presetPluginIcons', true)
    second.set(secondDefinition, 'presetPluginIcons', true)
    expect(document.querySelectorAll('[data-skin-manager-preset-icons]')).toHaveLength(2)
    first.dispose()
    expect(document.querySelectorAll('[data-skin-manager-preset-icons]')).toHaveLength(1)
    expect(second.values(secondDefinition).presetPluginIcons).toBe(true)
  })

  it('releases the stylesheet after a partially failed insertion', () => {
    const definition = createPresetPluginIcons()
    cleanups.push(() => definition.apply(null))
    const append = document.head.append
    vi.spyOn(document.head, 'append').mockImplementation((...nodes) => {
      append.apply(document.head, nodes)
      throw new Error('style insertion failed')
    })
    expect(() => definition.apply(enabled)).toThrow('style insertion failed')
    definition.apply(null)
    expect(document.querySelector('[data-skin-manager-preset-icons]')).toBeNull()
  })
})
