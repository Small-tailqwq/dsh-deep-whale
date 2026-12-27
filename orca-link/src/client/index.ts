/** ORCA LINK presentation-only client skin. */
import { installPanelPageState, type PanelContext } from '../../../shared/panel-page-state.ts'
import type { SkinSlots } from '../../../shared/skin-slots.mts'
import { installOrcaRelationalMarkers } from './relational-markers.ts'
import { acquireSidebarState } from './sidebar-state.ts'
import {
  ORCA_LINK_DARK_ACTIVE_ART,
  ORCA_LINK_DARK_HERO_ART,
  ORCA_LINK_LIGHT_ACTIVE_ART,
  ORCA_LINK_LIGHT_HERO_ART,
} from './art.ts'
import { installOrcaComposerCollapse } from './composer-collapse.ts'
import { installOrcaComposerDismiss } from './composer-dismiss.ts'
import { installOrcaComposerMotion } from './composer-motion.ts'
import { installOrcaCustomization } from './customization.ts'
import { installHeadlineSlot } from './headline-slot.tsx'
import { installOrcaIcons } from './icons.ts'
import { installOrcaLinkStatus } from './link-status.ts'
import { installOrcaPageIcons } from './page-icons.ts'
import { installOrcaPricingLight } from './pricing-light.ts'
import { installOrcaRailSearch } from './rail-search.ts'
import { installOrcaScene } from './scene.tsx'
import { installOrcaSettingsOverlay } from './settings-overlay.ts'
import { installSidebarSlots } from './sidebar-slots.tsx'
import { installOrcaTerminalPerformance } from './terminal-performance.ts'
import { installOrcaWindowResume } from './window-resume.ts'
import { installOrcaWindowsMenu } from './windows-menu.ts'
import { installOrcaWorkspaceMarks } from './workspace-marks.ts'
import { installOrcaLightVisibility } from './work-light.ts'
import { installOrcaBootError } from './boot-error.ts'
import css from './orca-link.module.css'
import './plugin-icons.generated.module.css'

const SKIN_TITLE = 'ORCA LINK · DSH'
const SCENE_ART = {
  '--orca-link-light-hero-art': ORCA_LINK_LIGHT_HERO_ART,
  '--orca-link-light-active-art': ORCA_LINK_LIGHT_ACTIVE_ART,
  '--orca-link-dark-hero-art': ORCA_LINK_DARK_HERO_ART,
  '--orca-link-dark-active-art': ORCA_LINK_DARK_ACTIVE_ART,
}
const SIDEBAR_WIDTH_PROPERTY = '--orca-sidebar-width'
const SIDEBAR_ART_WIDTH_PROPERTY = '--orca-sidebar-art-width'
const SIDEBAR_WIDE_ATTRIBUTE = 'data-orca-sidebar-wide'
// The settings overlay is a body-level portal, outside the sidebar slot that
// owns the wide state; it reads a body copy that exists only while settings is open.
const SETTINGS_SIDEBAR_WIDE_ATTRIBUTE = 'data-orca-settings-sidebar-wide'
const SETTINGS_OPEN_ATTRIBUTE = 'data-orca-settings-open'
const SIDEBAR_DRAGGING_ATTRIBUTE = 'data-orca-sidebar-dragging'
const APP_FRAME_SELECTOR = "[id='root'] > div[data-slot='root'] > div"
const cls = (name: keyof typeof css): string => css[name] ?? ''

// The sidebar slot owns its width and wide state; only the open settings
// portal needs a body copy. Local writes leave the transcript out of the
// inherited custom-property invalidation.
function syncSidebarWidth(body: HTMLElement, pane: Element, dragging: boolean, state: ReturnType<typeof acquireSidebarState>): number {
  // AppFrame writes the transition's final grid tracks to its inline style
  // before animation begins. Prefer that endpoint over ResizeObserver's
  // intermediate pane width so one open/close produces one local style write,
  // not one inherited custom-property invalidation per rendered frame. It is
  // also readable without layout: measuring first forced a synchronous style
  // pass over the whole document before the state writes below, and the writes
  // then cost a second one.
  const frame = body.querySelector<HTMLElement>(APP_FRAME_SELECTOR)
  const firstTrack = frame?.style.gridTemplateColumns.trim().match(/^(-?(?:\d+|\d*\.\d+))px(?:\s|$)/)?.[1]
  const trackWidth = firstTrack === undefined ? Number.NaN : Number.parseFloat(firstTrack)
  let width = trackWidth
  if (!(width > 0)) {
    width = pane.getBoundingClientRect().width
    if (!(width > 0)) return 0
  }
  const serializedWidth = `${width}px`
  // While the handle drags, widths arrive at pointer cadence, so the sidebar's
  // copy waits for the drop (the frame observer flushes it) and the pane-scoped
  // art width and the seam ruler follow the pointer instead.
  if (!dragging) state.setWidth(serializedWidth)
  state.setWide(width > 96)
  return width
}

// Two activations can briefly share the same body during a client reload.
// Capture the host's values once and release them with the last activation.
const scenes = new WeakMap<HTMLElement, { users: number, restore(): void }>()

function installSceneArt(ctx: PanelContext, body: HTMLElement): void {
  const current = scenes.get(body)
  if (current) {
    ctx.effect(() => current.restore, 'ui-skin-orca-link: shared scene artwork')
    current.users++
    return
  }
  const originalTitle = document.title
  const original = body.getAttribute('data-dsh-orca-link')
  const art = Object.entries(SCENE_ART).map(([name, url]) => ({
    name, value: `url("${url}")`,
    previous: body.style.getPropertyValue(name), priority: body.style.getPropertyPriority(name),
  }))
  const scene = {
    users: 1,
    restore() {
      if (--scene.users > 0) return
      scenes.delete(body)
      if (document.title === SKIN_TITLE) document.title = originalTitle
      if (body.dataset.dshOrcaLink === '') {
        if (original === null) delete body.dataset.dshOrcaLink
        else body.dataset.dshOrcaLink = original
      }
      for (const { name, value, previous, priority } of art) {
        if (body.style.getPropertyValue(name) !== value) continue
        if (previous) body.style.setProperty(name, previous, priority)
        else body.style.removeProperty(name)
      }
    },
  }
  ctx.effect(() => scene.restore, 'ui-skin-orca-link: scene artwork')
  scenes.set(body, scene)
  document.title = SKIN_TITLE
  body.dataset.dshOrcaLink = ''
  for (const { name, value } of art) body.style.setProperty(name, value)
}

export const inject = ['layout', 'slots']

export function apply(ctx: PanelContext & { slots: SkinSlots }): void {
  const body = document.body
  installPanelPageState(ctx, body, 'data-orca-panel-page')
  installOrcaRelationalMarkers(ctx)
  ctx.effect(() => installOrcaCustomization(), 'ui-skin-orca-link: customization declaration')
  ctx.effect(() => installOrcaLightVisibility(body), 'ui-skin-orca-link: decorative light visibility')
  ctx.effect(() => installOrcaBootError(), 'ui-skin-orca-link: boot failure presentation')
  ctx.effect(() => installOrcaPageIcons(), 'ui-skin-orca-link: page icons')
  ctx.effect(() => installOrcaWindowsMenu(body), 'ui-skin-orca-link: windows caption menubar')
  ctx.effect(() => installOrcaWorkspaceMarks(body), 'ui-skin-orca-link: workspace group tags')
  ctx.effect(() => installOrcaComposerDismiss(body), 'ui-skin-orca-link: composer dock dismissal')
  const originalSidebarDragging = body.hasAttribute(SIDEBAR_DRAGGING_ATTRIBUTE)
  installSceneArt(ctx, body)
  installOrcaScene(ctx.slots)
  installHeadlineSlot(ctx.slots)
  installSidebarSlots(ctx.slots)
  ctx.effect(() => installOrcaComposerMotion(body), 'ui-skin-orca-link: composer motion')
  ctx.effect(() => installOrcaComposerCollapse(body), 'ui-skin-orca-link: composer collapse')
  ctx.effect(() => installOrcaIcons(body), 'ui-skin-orca-link: product icons')
  ctx.effect(() => installOrcaRailSearch(body), 'ui-skin-orca-link: sidebar search')
  ctx.effect(() => installOrcaWindowResume(body), 'ui-skin-orca-link: window resume')
  ctx.effect(() => installOrcaTerminalPerformance(body), 'ui-skin-orca-link: terminal')
  ctx.effect(() => installOrcaSettingsOverlay(body), 'ui-skin-orca-link: settings overlay')

  ctx.effect(() => installOrcaLinkStatus(body), 'ui-skin-orca-link: link status')
  ctx.effect(() => installOrcaPricingLight(body, {
    light: cls('pricingLight'),
    housing: cls('pricingHousing'),
    lamp: cls('pricingLamp'),
    lampRed: cls('pricingLampRed'),
    lampAmber: cls('pricingLampAmber'),
    lampGreen: cls('pricingLampGreen'),
    label: cls('pricingLabel'),
    tooltip: cls('pricingTooltip'),
    tooltipTitle: cls('pricingTooltipTitle'),
    tooltipRow: cls('pricingTooltipRow'),
    tooltipKey: cls('pricingTooltipKey'),
    tooltipValue: cls('pricingTooltipValue'),
  }), 'ui-skin-orca-link: pricing light')

  const spine = document.createElement('div')
  spine.className = cls('spine')
  spine.dataset.skinChrome = 'spine'
  spine.setAttribute('aria-hidden', 'true')

  let observedSidebar: Element | null = null
  let observedFrame: Element | null = null
  let originalArtWidth = ''
  let lastSidebarWidth = 0
  let sidebarState: ReturnType<typeof acquireSidebarState> | undefined
  const settingsState = acquireSidebarState(body, SETTINGS_SIDEBAR_WIDE_ATTRIBUTE)
  ctx.effect(() => () => {
    sidebarState?.release()
    settingsState.release()
  }, 'ui-skin-orca-link: sidebar state ownership')
  const syncSettingsSidebarState = (): void => {
    // The settings portal needs a body copy only while it is open.
    const open = body.hasAttribute(SETTINGS_OPEN_ATTRIBUTE) && lastSidebarWidth > 0
    if (open) {
      settingsState.setWidth(`${lastSidebarWidth}px`)
      settingsState.setWide(lastSidebarWidth > 96)
    } else {
      settingsState.restore()
    }
  }

  const settingsOpenObserver = new MutationObserver(syncSettingsSidebarState)
  const syncObservedSidebar = (pane: Element): void => {
    const dragging = body.hasAttribute(SIDEBAR_DRAGGING_ATTRIBUTE)
    const width = syncSidebarWidth(body, pane, dragging, sidebarState!)
    if (width > 0 && width !== lastSidebarWidth) {
      lastSidebarWidth = width
      syncSettingsSidebarState()
      // The seam ruler is a body child, so it carries its own copy.
      if (!dragging) spine.style.setProperty(SIDEBAR_WIDTH_PROPERTY, `${width}px`)
    }
    if (width <= 96) return
    // The stage keeps the last wide width while the track collapses (the
    // narrow branch returns above), and follows a drag live. It hangs on the
    // pane, not the body: every consumer is a pane descendant, so a write
    // restyles the sidebar subtree instead of the whole document.
    if (pane instanceof HTMLElement && pane.style.getPropertyValue(SIDEBAR_ART_WIDTH_PROPERTY) !== `${width}px`) {
      pane.style.setProperty(SIDEBAR_ART_WIDTH_PROPERTY, `${width}px`)
    }
    if (dragging) spine.style.transform = `translateX(${width - 4}px)`
  }
  const frameObserver = new MutationObserver(() => {
    const dragging = observedFrame?.hasAttribute('data-dragging') === true
    if (body.hasAttribute(SIDEBAR_DRAGGING_ATTRIBUTE) === dragging) {
      // The track or the collapse flag moved: commit the width state here, in
      // the same task as the host's own attribute writes, so the frame's first
      // style pass sees both. From the ResizeObserver (after layout) it cost a
      // second full-document pass per toggle.
      if (observedSidebar) syncObservedSidebar(observedSidebar)
      return
    }
    body.toggleAttribute(SIDEBAR_DRAGGING_ATTRIBUTE, dragging)
    if (dragging) return
    // Drop: hand the seam back to the stylesheet and commit the final width.
    spine.style.removeProperty('transform')
    if (lastSidebarWidth > 0) spine.style.setProperty(SIDEBAR_WIDTH_PROPERTY, `${lastSidebarWidth}px`)
    if (observedSidebar) syncObservedSidebar(observedSidebar)
  })
  const restoreArtWidth = (pane: HTMLElement): void => {
    if (originalArtWidth === '') pane.style.removeProperty(SIDEBAR_ART_WIDTH_PROPERTY)
    else pane.style.setProperty(SIDEBAR_ART_WIDTH_PROPERTY, originalArtWidth)
  }
  const sidebarResizeObserver = typeof ResizeObserver === 'undefined'
    ? undefined
    : new ResizeObserver(() => {
        if (observedSidebar) syncObservedSidebar(observedSidebar)
      })
  const mountSidebarObserver = (): boolean => {
    const pane = document.querySelector("[data-slot='sidebar'] > :first-child")
    if (!pane) return false
    if (pane !== observedSidebar) {
      sidebarResizeObserver?.disconnect()
      if (observedSidebar instanceof HTMLElement) restoreArtWidth(observedSidebar)
      sidebarState?.release()
      observedSidebar = pane
      sidebarState = acquireSidebarState(pane.parentElement!, SIDEBAR_WIDE_ATTRIBUTE)
      originalArtWidth = pane instanceof HTMLElement ? pane.style.getPropertyValue(SIDEBAR_ART_WIDTH_PROPERTY) : ''
      sidebarResizeObserver?.observe(pane)
    }
    const frame = body.querySelector(APP_FRAME_SELECTOR)
    if (frame !== observedFrame) {
      frameObserver.disconnect()
      observedFrame = frame
      if (frame) frameObserver.observe(frame, { attributes: true, attributeFilter: ['data-dragging', 'data-sidebar-collapsed', 'style'] })
    }
    syncObservedSidebar(pane)
    return true
  }
  const sidebarMountObserver = new MutationObserver(() => {
    if (mountSidebarObserver()) sidebarMountObserver.disconnect()
  })
  ctx.effect(() => () => {
    settingsOpenObserver.disconnect()
    sidebarMountObserver.disconnect()
    sidebarResizeObserver?.disconnect()
    frameObserver.disconnect()
    body.toggleAttribute(SIDEBAR_DRAGGING_ATTRIBUTE, originalSidebarDragging)
    if (observedSidebar instanceof HTMLElement) restoreArtWidth(observedSidebar)
  }, 'ui-skin-orca-link: sidebar observers')
  settingsOpenObserver.observe(body, { attributes: true, attributeFilter: [SETTINGS_OPEN_ATTRIBUTE] })
  if (!mountSidebarObserver()) sidebarMountObserver.observe(body, { childList: true, subtree: true })

  const lightScene = document.createElement('div')
  lightScene.className = cls('lightScene')
  lightScene.dataset.skinChrome = 'light-scene'
  lightScene.setAttribute('aria-hidden', 'true')
  const lightHeroScene = document.createElement('div')
  lightHeroScene.className = `${cls('lightSceneLayer')} ${cls('lightSceneHero')}`
  const lightActiveScene = document.createElement('div')
  lightActiveScene.className = `${cls('lightSceneLayer')} ${cls('lightSceneActive')}`
  lightScene.append(lightHeroScene, lightActiveScene)

  const darkScene = document.createElement('div')
  darkScene.className = cls('darkScene')
  darkScene.dataset.skinChrome = 'dark-scene'
  darkScene.setAttribute('aria-hidden', 'true')
  const darkHeroScene = document.createElement('div')
  darkHeroScene.className = `${cls('darkSceneLayer')} ${cls('darkSceneHero')}`
  const darkActiveScene = document.createElement('div')
  darkActiveScene.className = `${cls('darkSceneLayer')} ${cls('darkSceneActive')}`
  darkScene.append(darkHeroScene, darkActiveScene)

  ctx.effect(() => () => {
    lightScene.remove()
    darkScene.remove()
    spine.remove()
  }, 'ui-skin-orca-link: technical chrome')
  body.append(lightScene, darkScene, spine)
}
