// @vitest-environment jsdom
import { Context } from '@deepseek-ai/cordis'
import { installPanelPageState, type PanelContext } from '../../shared/panel-page-state.ts'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { installOrcaSettingsOverlay } from '../src/client/settings-overlay.ts'
import { installOrcaWorkspaceMarks } from '../src/client/workspace-marks.ts'

const flush = async (): Promise<void> => { await Promise.resolve(); await Promise.resolve() }

describe('ORCA relational state projected as attributes (no :has() probes)', () => {
  afterEach(() => { document.body.innerHTML = ''; for (const a of [...document.body.attributes]) document.body.removeAttribute(a.name) })

  it('projects the keyed panel page from official selection', async () => {
    const ctx = new Context()
    let activePanelId: string | null = null
    const listeners = new Set<() => void>()
    ctx.reflect.provide('layout', { panelInfo: {
      getSnapshot: () => ({ activePanelId }),
      subscribe: (listener: () => void) => { listeners.add(listener); return () => { listeners.delete(listener) } },
    } })
    const fiber = ctx.plugin({ apply: (ctx: PanelContext) => installPanelPageState(ctx, document.body, 'data-orca-panel-page') })
    await fiber.await()
    expect(document.body.hasAttribute('data-orca-panel-page')).toBe(false)
    activePanelId = 'plugins'
    for (const listener of listeners) listener()
    expect(document.body.hasAttribute('data-orca-panel-page')).toBe(true)
    activePanelId = null
    for (const listener of listeners) listener()
    expect(document.body.hasAttribute('data-orca-panel-page')).toBe(false)
    activePanelId = 'plugins'
    for (const listener of listeners) listener()
    await fiber.dispose()
    expect(document.body.hasAttribute('data-orca-panel-page')).toBe(false)
    expect(listeners.size).toBe(0)
  })

  it('tags only the settings portal mask, and removes the tag with the dialog and on dispose', async () => {
    const dispose = installOrcaSettingsOverlay(document.body)
    // Each mask mounts in a display: contents `[data-document-portal]` layer
    // that joins <body> already filled.
    const portalLayer = (inner: string): HTMLElement => {
      const layer = document.createElement('div')
      layer.setAttribute('data-document-portal', '')
      layer.style.display = 'contents'
      layer.innerHTML = `<div role="presentation">${inner}</div>`
      return layer
    }
    const layer = portalLayer('<div role="dialog" aria-modal="true" data-shortcut-modal="settings"></div>')
    const mask = layer.firstElementChild!
    const unrelated = portalLayer('<div role="dialog" aria-modal="true" data-shortcut-modal="shortcuts"></div>')
    document.body.append(layer, unrelated)
    await flush()
    expect(mask.hasAttribute('data-orca-settings-overlay')).toBe(true)
    expect(unrelated.firstElementChild!.hasAttribute('data-orca-settings-overlay')).toBe(false)

    layer.remove()
    await flush()
    expect(document.querySelector('[data-orca-settings-overlay]')).toBeNull()

    document.body.append(layer)
    await flush()
    expect(mask.hasAttribute('data-orca-settings-overlay')).toBe(true)
    dispose()
    expect(mask.hasAttribute('data-orca-settings-overlay')).toBe(false)
  })

  function portal() {
    const layer = document.createElement('div')
    layer.setAttribute('data-document-portal', '')
    layer.innerHTML = '<div role="presentation"><div aria-hidden="true"></div><div role="dialog" data-shortcut-modal="settings"><nav><div></div><div></div></nav></div></div>'
    const nav = layer.querySelector('nav')!
    const list = nav.lastElementChild!
    Object.defineProperties(list, { scrollHeight: { value: 480 }, clientHeight: { value: 160 } })
    return { layer, mask: layer.firstElementChild!, nav, list }
  }

  it('rebinds navigation when the host swaps portals without an intervening close', async () => {
    const old = portal()
    const next = portal()
    document.body.append(old.layer)
    const dispose = installOrcaSettingsOverlay(document.body)
    try {
      expect(old.nav.hasAttribute('data-orca-settings-more')).toBe(true)
      old.layer.replaceWith(next.layer)
      await flush()
      expect(old.mask.hasAttribute('data-orca-settings-overlay')).toBe(false)
      expect(old.nav.hasAttribute('data-orca-settings-more')).toBe(false)
      expect(next.nav.hasAttribute('data-orca-settings-more')).toBe(true)
      next.list.scrollTop = 320
      next.list.dispatchEvent(new Event('scroll'))
      expect(next.nav.hasAttribute('data-orca-settings-more')).toBe(false)
      next.list.scrollTop = 0
      next.list.dispatchEvent(new Event('scroll'))
      expect(next.nav.hasAttribute('data-orca-settings-more')).toBe(true)
    } finally { dispose() }
    expect(next.nav.hasAttribute('data-orca-settings-more')).toBe(false)
  })

  it.each([true, false])('keeps one live overlay until the final release (oldest first: %s)', oldestFirst => {
    const { mask, layer, nav } = portal()
    mask.setAttribute('data-orca-settings-overlay', 'original')
    document.body.append(layer)
    const first = installOrcaSettingsOverlay(document.body)
    const second = installOrcaSettingsOverlay(document.body)
    const leave = oldestFirst ? first : second
    try {
      leave()
      leave()
      expect(document.body.hasAttribute('data-orca-settings-open')).toBe(true)
      expect(mask.hasAttribute('data-orca-settings-overlay')).toBe(true)
      expect(nav.hasAttribute('data-orca-settings-more')).toBe(true)
    } finally {
      first()
      second()
    }
    expect(mask.getAttribute('data-orca-settings-overlay')).toBe('original')
    expect(document.body.hasAttribute('data-orca-settings-open')).toBe(false)
    const dispose = installOrcaSettingsOverlay(document.body)
    mask.setAttribute('data-orca-settings-overlay', 'host')
    dispose()
    expect(mask.getAttribute('data-orca-settings-overlay')).toBe('host')
  })

  it('preserves a later body writer on disposal', () => {
    document.body.append(portal().layer)
    const dispose = installOrcaSettingsOverlay(document.body)
    document.body.setAttribute('data-orca-settings-open', 'host')
    dispose()
    expect(document.body.getAttribute('data-orca-settings-open')).toBe('host')
  })

  it('preserves later writers through scroll and close while the skin remains active', async () => {
    const { layer, nav, list } = portal()
    document.body.append(layer)
    const dispose = installOrcaSettingsOverlay(document.body)
    try {
      document.body.setAttribute('data-orca-settings-open', 'host')
      nav.setAttribute('data-orca-settings-more', 'host')
      list.scrollTop = 320
      list.dispatchEvent(new Event('scroll'))
      layer.remove()
      await flush()
      expect.soft(nav.getAttribute('data-orca-settings-more')).toBe('host')
      expect(document.body.getAttribute('data-orca-settings-open')).toBe('host')
    } finally { dispose() }
  })

  it('ignores unrelated dialogs ahead of the real settings portal', () => {
    const other = portal()
    other.layer.removeAttribute('data-document-portal')
    const settings = portal()
    document.body.append(other.layer, settings.layer)
    const dispose = installOrcaSettingsOverlay(document.body)
    try {
      expect(other.mask.hasAttribute('data-orca-settings-overlay')).toBe(false)
      expect(other.nav.hasAttribute('data-orca-settings-more')).toBe(false)
      expect(settings.mask.hasAttribute('data-orca-settings-overlay')).toBe(true)
    } finally { dispose() }
  })

  it('rolls back a failed navigation observer and permits a fresh installation', () => {
    const { layer, list, nav } = portal()
    nav.setAttribute('data-orca-settings-more', 'original')
    document.body.append(layer)
    const disconnect = vi.fn()
    vi.stubGlobal('ResizeObserver', class {
      observe() { throw new Error('observation failed') }
      disconnect = disconnect
    })
    try {
      expect(() => installOrcaSettingsOverlay(document.body)).toThrow('observation failed')
      expect(disconnect).toHaveBeenCalledOnce()
      expect(document.body.hasAttribute('data-orca-settings-open')).toBe(false)
      list.dispatchEvent(new Event('scroll'))
      expect(nav.getAttribute('data-orca-settings-more')).toBe('original')
    } finally { vi.unstubAllGlobals() }
    const dispose = installOrcaSettingsOverlay(document.body)
    expect(nav.getAttribute('data-orca-settings-more')).toBe('')
    dispose()
    expect(nav.getAttribute('data-orca-settings-more')).toBe('original')
  })

  it('releases detached sidebar marks without removing foreign marks', async () => {
    document.body.innerHTML = `
      <div data-slot="sidebar"><div><div><span role="tooltip"></span></div></div></div>
      <div data-orca-dialog-root="unrelated"></div>`
    const pane = document.querySelector('[data-slot]')!.firstElementChild!
    const row = pane.firstElementChild!
    const dispose = installOrcaSettingsOverlay(document.body)
    try {
      expect(pane.hasAttribute('data-orca-tooltip-root')).toBe(true)
      row.setAttribute('data-orca-tooltip-carrier', 'other-owner')
      pane.remove()
      await flush()
      expect(pane.hasAttribute('data-orca-tooltip-root')).toBe(false)
    } finally { dispose() }
    expect(row.getAttribute('data-orca-tooltip-carrier')).toBe('other-owner')
    expect(document.body.lastElementChild!.getAttribute('data-orca-dialog-root')).toBe('unrelated')
  })

  it('tags the sidebar root and its children that hold a tooltip, dialog or cordis panel', async () => {
    document.body.innerHTML = `
      <div data-slot="sidebar" style="display: contents">
        <div class="root">
          <div class="logoRow"></div>
          <div class="foot"></div>
          <div class="other"></div>
        </div>
      </div>
    `
    const dispose = installOrcaSettingsOverlay(document.body)
    const root = document.querySelector<HTMLElement>('.root')!
    const logoRow = document.querySelector<HTMLElement>('.logoRow')!
    const foot = document.querySelector<HTMLElement>('.foot')!
    const other = document.querySelector<HTMLElement>('.other')!
    expect(document.querySelector('[data-orca-tooltip-carrier], [data-orca-tooltip-root], [data-orca-dialog-carrier], [data-orca-cordis-carrier]')).toBeNull()

    const tip = document.createElement('div')
    tip.setAttribute('role', 'tooltip')
    logoRow.append(tip)
    const dialog = document.createElement('div')
    dialog.setAttribute('role', 'dialog')
    foot.append(dialog)
    const cordis = document.createElement('div')
    cordis.setAttribute('data-cordis-panel', '')
    other.append(cordis)
    await flush()

    expect(root.hasAttribute('data-orca-tooltip-root')).toBe(true)
    expect(logoRow.hasAttribute('data-orca-tooltip-carrier')).toBe(true)
    expect(foot.hasAttribute('data-orca-tooltip-carrier')).toBe(false)
    expect(foot.hasAttribute('data-orca-dialog-carrier')).toBe(true)
    expect(other.hasAttribute('data-orca-cordis-carrier')).toBe(true)

    tip.remove()
    dialog.remove()
    await flush()
    expect(root.hasAttribute('data-orca-tooltip-root')).toBe(false)
    expect(logoRow.hasAttribute('data-orca-tooltip-carrier')).toBe(false)
    expect(foot.hasAttribute('data-orca-dialog-carrier')).toBe(false)

    logoRow.append(tip)
    await flush()
    dispose()
    expect(document.querySelector('[data-orca-tooltip-carrier], [data-orca-tooltip-root], [data-orca-dialog-carrier], [data-orca-cordis-carrier]')).toBeNull()
  })

  it('assigns sessions to their own workspace section across nested folders and tooltips', async () => {
    document.body.innerHTML = `
      <div data-slot="sidebar">
        <div role="tree">
          <div class="groupSection g1" style="--dsh-workspace-indent: 0px">
            <span class="tooltip"><div role="treeitem" aria-expanded="true"></div></span>
            <div role="group">
              <div class="groupSection g2" style="--dsh-workspace-indent: 12px">
                <span class="tooltip"><div role="treeitem" aria-expanded="false"></div></span>
              </div>
            </div>
            <span class="tooltip"><div role="treeitem" aria-selected="true"></div></span>
          </div>
          <div class="g3"><span></span></div>
        </div>
      </div>
    `
    const originalRows = [...document.querySelectorAll('[role="treeitem"]')]
    const dispose = installOrcaWorkspaceMarks(document.body)
    const [g1, g2, g3] = ['.g1', '.g2', '.g3'].map(s => document.querySelector<HTMLElement>(s)!)
    expect(g1.hasAttribute('data-orca-workspace-group')).toBe(true)
    expect(g1.hasAttribute('data-orca-workspace-selectable')).toBe(true)
    expect(g1.hasAttribute('data-orca-workspace-children')).toBe(true)
    expect(g2.hasAttribute('data-orca-workspace-group')).toBe(true)
    expect(g2.hasAttribute('data-orca-workspace-selectable')).toBe(false)
    expect(g2.hasAttribute('data-orca-workspace-children')).toBe(false)
    expect(g1.hasAttribute('data-orca-workspace-overflow')).toBe(false)
    expect(g2.hasAttribute('data-orca-workspace-overflow')).toBe(false)
    expect([...document.querySelectorAll('[role="treeitem"]')]).toEqual(originalRows)
    expect([...g3.attributes].some(a => a.name.startsWith('data-orca-workspace'))).toBe(false)

    const parentSession = g1.querySelector('[aria-selected]')!.parentElement!
    g2.append(parentSession)
    await flush()
    expect(g1.hasAttribute('data-orca-workspace-selectable')).toBe(false)
    expect(g2.hasAttribute('data-orca-workspace-selectable')).toBe(true)

    const overflow = document.createElement('button')
    overflow.className = 'sessionOverflowButton'
    g2.append(overflow)
    await flush()
    expect(g1.hasAttribute('data-orca-workspace-overflow')).toBe(false)
    expect(g2.hasAttribute('data-orca-workspace-overflow')).toBe(true)
    overflow.remove()
    await flush()
    expect(g2.hasAttribute('data-orca-workspace-overflow')).toBe(false)
    g2.append(overflow)
    await flush()

    g1.querySelector('[role="group"]')!.remove()
    await flush()
    expect(g1.hasAttribute('data-orca-workspace-children')).toBe(false)
    expect([...g2.attributes].some(a => a.name.startsWith('data-orca-workspace'))).toBe(false)

    dispose()
    expect(document.querySelector('[data-orca-workspace-group], [data-orca-workspace-selectable], [data-orca-workspace-children], [data-orca-workspace-overflow]')).toBeNull()
  })

  it('cancels queued tree updates when disposed and restores original attribute values', async () => {
    document.body.innerHTML = '<div data-slot="sidebar"><div role="tree"><div class="groupSection" data-orca-workspace-selectable="original"><span><div role="treeitem" aria-expanded="true"></div></span></div></div></div>'
    const original = document.body.innerHTML
    const dispose = installOrcaWorkspaceMarks(document.body)
    const section = document.querySelector('.groupSection')!
    expect(section.hasAttribute('data-orca-workspace-selectable')).toBe(false)
    section.append(document.createElement('span'))
    // The observer has queued its reconciliation, but it has not run yet.
    await Promise.resolve()
    dispose()
    section.lastElementChild!.remove()
    await flush()
    expect(document.body.innerHTML).toBe(original)
    const disposeAgain = installOrcaWorkspaceMarks(document.body)
    disposeAgain()
    expect(document.body.innerHTML).toBe(original)
  })

  it('restores partial workspace marks if initialization fails', () => {
    document.body.innerHTML = '<div data-slot="sidebar"><div role="tree"><div class="groupSection"><div role="treeitem" aria-expanded="true"></div><div role="treeitem" aria-selected="false"></div></div></div></div>'
    const original = document.body.innerHTML
    const section = document.querySelector('.groupSection')!
    const setAttribute = section.setAttribute.bind(section)
    const spy = vi.spyOn(section, 'setAttribute').mockImplementation((name, value) => {
      if (name === 'data-orca-workspace-selectable') throw new Error('Cannot decorate section')
      setAttribute(name, value)
    })
    expect(() => installOrcaWorkspaceMarks(document.body)).toThrow('Cannot decorate section')
    spy.mockRestore()
    expect(document.body.innerHTML).toBe(original)
  })
})
