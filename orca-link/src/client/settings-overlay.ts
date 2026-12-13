import { SkinAttributeProjector } from '../../../skin-manager/src/protocol.ts'
import { hasMutationOutsideTranscript } from './mutation-filter.ts'
import { createOrcaSettingsNavigation } from './settings-navigation.ts'
import { createOrcaSidebarCarriers } from './sidebar-carriers.ts'

const SETTINGS_SLOT_DIALOG_SELECTOR = "[data-slot='sidebar.settings'] [role='dialog']"
const SETTINGS_PORTAL_DIALOG_SELECTOR = ":scope > [data-document-portal] > [role='presentation'] > [role='dialog'][data-shortcut-modal='settings']"
const SETTINGS_OPEN_ATTRIBUTE = 'data-orca-settings-open'
const SETTINGS_IN_SIDEBAR_ATTRIBUTE = 'data-orca-settings-in-sidebar'
const CORDIS_PANEL_SELECTOR = "[data-slot='sidebar.footer.action'] [data-cordis-panel]"
const CORDIS_OPEN_ATTRIBUTE = 'data-orca-cordis-panel-open'
const LAMP_ATTRIBUTE = 'data-orca-lamp'
const SETTINGS_OVERLAY_ATTRIBUTE = 'data-orca-settings-overlay'
const LAMP_FLICKER_MS = 1000
const installations = new WeakMap<HTMLElement, { users: number, dispose: () => void }>()

/** The mask, observers and navigation belong to the same lifetime during a hot reload. */
export function installOrcaSettingsOverlay(body: HTMLElement): () => void {
  const current = installations.get(body) ?? { users: 0, dispose: observeSettings(body) }
  installations.set(body, current)
  current.users++
  let active = true
  return () => {
    if (!active) return
    active = false
    if (--current.users > 0) return
    installations.delete(body)
    current.dispose()
  }
}

function observeSettings(body: HTMLElement): () => void {
  const flags = new SkinAttributeProjector(body)
  const toggle = (name: string, present: boolean) => {
    if (!present) flags.release(name)
    else if (!body.hasAttribute(name)) flags.set(name, '')
  }
  let dialog: Element | null = null
  let taggedOverlay: HTMLElement | null = null
  let mask: SkinAttributeProjector | undefined
  let lampTimer: ReturnType<typeof setTimeout> | undefined
  let wasDark = body.hasAttribute('data-ds-dark-theme')
  const navigation = createOrcaSettingsNavigation()
  const carriers = createOrcaSidebarCarriers(body)

  const triggerLamp = (): void => {
    if (body.hasAttribute('data-ds-dark-theme') !== true) return
    flags.set(LAMP_ATTRIBUTE, 'flicker')
    if (lampTimer !== undefined) clearTimeout(lampTimer)
    lampTimer = setTimeout(() => {
      flags.release(LAMP_ATTRIBUTE)
    }, LAMP_FLICKER_MS)
  }

  const synchronizeTheme = (): void => {
    const isDark = body.hasAttribute('data-ds-dark-theme')
    if (wasDark && !isDark) {
      if (lampTimer !== undefined) clearTimeout(lampTimer)
      flags.release(LAMP_ATTRIBUTE)
    }
    wasDark = isDark
  }

  const synchronize = (navigationChanged: boolean): void => {
    const portal = body.querySelector(SETTINGS_PORTAL_DIALOG_SELECTOR)
    const next = portal ?? body.querySelector(SETTINGS_SLOT_DIALOG_SELECTOR)
    const overlay = portal?.parentElement ?? null
    toggle(SETTINGS_OPEN_ATTRIBUTE, next !== null)
    toggle(SETTINGS_IN_SIDEBAR_ATTRIBUTE, next !== null && !portal)
    if (dialog !== next || taggedOverlay !== overlay || navigationChanged) navigation.synchronize(next)
    if (dialog && !next) triggerLamp()
    dialog = next
    // The cordis plugin panel has no state attribute of its own; keep the
    // body-level `:has()`-free rules driven by a JS-maintained flag instead of
    // letting Chromium re-evaluate a document-wide `:has()` on every mutation.
    toggle(CORDIS_OPEN_ATTRIBUTE, body.querySelector(CORDIS_PANEL_SELECTOR) !== null)
    if (overlay !== taggedOverlay) {
      mask?.release()
      taggedOverlay = overlay
      mask = overlay ? new SkinAttributeProjector(overlay) : undefined
      mask?.set(SETTINGS_OVERLAY_ATTRIBUTE, '')
    }
    carriers.synchronize()
  }
  const observer = new MutationObserver((records) => {
    if (hasMutationOutsideTranscript(records)) {
      synchronize(records.some(record => record.type === 'childList'
        && dialog?.contains(record.target)))
    }
    synchronizeTheme()
  })

  const dispose = (): void => {
    observer.disconnect()
    navigation.dispose()
    if (lampTimer !== undefined) clearTimeout(lampTimer)
    flags.release()
    mask?.release()
    carriers.dispose()
  }
  try {
    observer.observe(body, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['data-ds-dark-theme'],
    })
    synchronize(true)
    synchronizeTheme()
  } catch (error) {
    dispose()
    throw error
  }
  return dispose
}
