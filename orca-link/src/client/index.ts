/** ORCA LINK presentation-only client skin. */
import { installPanelPageState, type PanelContext } from '../../../shared/panel-page-state.ts'
import { installSkinStyleCompiler } from '../../../shared/style-compiler.ts'
import { installOrcaRelationalMarkers } from './relational-markers.ts'
import { installOrcaTurnRailMark } from './turn-rail.ts'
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
import type { SkinSlots } from '../../../shared/skin-slots.mts'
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
const LIGHT_HERO_ART_PROPERTY = '--orca-link-light-hero-art'
const LIGHT_ACTIVE_ART_PROPERTY = '--orca-link-light-active-art'
const DARK_HERO_ART_PROPERTY = '--orca-link-dark-hero-art'
const DARK_ACTIVE_ART_PROPERTY = '--orca-link-dark-active-art'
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
function syncSidebarWidth(
  body: HTMLElement,
  pane: Element,
  dragging: boolean,
  state: ReturnType<typeof acquireSidebarState>,
  observedWidth?: number,
): number {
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
    width = observedWidth !== undefined && observedWidth > 0 ? observedWidth : pane.getBoundingClientRect().width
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

export const inject = ['layout', 'slots']

export function apply(ctx: PanelContext & { slots: SkinSlots }): void {
  const body = document.body
  installPanelPageState(ctx, body, 'data-orca-panel-page')
  installOrcaRelationalMarkers(ctx)
  installSkinStyleCompiler(ctx, {
    pluginId: '@smalltailqwq/dsh-client-ui-skin-orca-link',
    skinOwner: 'orca-link',
    specificityPad: '[data-orca-specificity-pad]',
  })
  ctx.effect(() => installOrcaTurnRailMark(body), 'ui-skin-orca-link: turn rail marker')
  ctx.effect(() => installOrcaCustomization(), 'ui-skin-orca-link: customization declaration')
  ctx.effect(() => installOrcaLightVisibility(body), 'ui-skin-orca-link: decorative light visibility')
  ctx.effect(() => installOrcaBootError(), 'ui-skin-orca-link: boot failure presentation')
  ctx.effect(() => installOrcaPageIcons(), 'ui-skin-orca-link: page icons')
  ctx.effect(() => installOrcaWindowsMenu(body), 'ui-skin-orca-link: windows caption menubar')
  ctx.effect(() => installOrcaWorkspaceMarks(body), 'ui-skin-orca-link: workspace group tags')
  ctx.effect(() => installOrcaComposerDismiss(body), 'ui-skin-orca-link: composer dock dismissal')
  const originalTitle = document.title
  const originalLightHeroArt = body.style.getPropertyValue(LIGHT_HERO_ART_PROPERTY)
  const originalLightActiveArt = body.style.getPropertyValue(LIGHT_ACTIVE_ART_PROPERTY)
  const originalDarkHeroArt = body.style.getPropertyValue(DARK_HERO_ART_PROPERTY)
  const originalDarkActiveArt = body.style.getPropertyValue(DARK_ACTIVE_ART_PROPERTY)
  const originalSidebarDragging = body.hasAttribute(SIDEBAR_DRAGGING_ATTRIBUTE)
  body.dataset.dshOrcaLink = ''
  body.style.setProperty(LIGHT_HERO_ART_PROPERTY, `url("${ORCA_LINK_LIGHT_HERO_ART}")`)
  body.style.setProperty(LIGHT_ACTIVE_ART_PROPERTY, `url("${ORCA_LINK_LIGHT_ACTIVE_ART}")`)
  body.style.setProperty(DARK_HERO_ART_PROPERTY, `url("${ORCA_LINK_DARK_HERO_ART}")`)
  body.style.setProperty(DARK_ACTIVE_ART_PROPERTY, `url("${ORCA_LINK_DARK_ACTIVE_ART}")`)
  installOrcaScene(ctx.slots)
  const disposeComposerMotion = installOrcaComposerMotion(body)
  const disposeComposerCollapse = installOrcaComposerCollapse(body)
  const disposeHeadlineTypewriter = installHeadlineSlot(body, ctx.slots)
  const disposeIcons = installOrcaIcons(body)
  const disposeRailSearch = installOrcaRailSearch(body)
  const disposeWindowResume = installOrcaWindowResume(body)
  const disposeTerminalPerformance = installOrcaTerminalPerformance(body)
  ctx.effect(() => installOrcaSettingsOverlay(body), 'ui-skin-orca-link: settings overlay')

  const disposeLinkStatus = installOrcaLinkStatus(body)
  installSidebarSlots(ctx.slots)
  const disposePricingLight = installOrcaPricingLight(body, {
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
  })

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
  const syncObservedSidebar = (pane: Element, observedWidth?: number): void => {
    const dragging = body.hasAttribute(SIDEBAR_DRAGGING_ATTRIBUTE)
    const width = syncSidebarWidth(body, pane, dragging, sidebarState!, observedWidth)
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
    : new ResizeObserver((entries) => {
        if (!observedSidebar) return
        const entry = entries[entries.length - 1]
        const observedWidth = entry?.borderBoxSize?.[0]?.inlineSize ?? entry?.contentRect?.width
        syncObservedSidebar(observedSidebar, observedWidth)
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

  document.title = SKIN_TITLE
  body.append(lightScene, darkScene, spine)

  ctx.effect(() => () => {
    disposeLinkStatus()
    disposePricingLight()
    disposeHeadlineTypewriter()
    disposeComposerCollapse()
    disposeComposerMotion()
    disposeIcons()
    disposeRailSearch()
    disposeWindowResume()
    disposeTerminalPerformance()
    delete body.dataset.dshOrcaLink
    if (originalLightHeroArt === '') body.style.removeProperty(LIGHT_HERO_ART_PROPERTY)
    else body.style.setProperty(LIGHT_HERO_ART_PROPERTY, originalLightHeroArt)
    if (originalLightActiveArt === '') body.style.removeProperty(LIGHT_ACTIVE_ART_PROPERTY)
    else body.style.setProperty(LIGHT_ACTIVE_ART_PROPERTY, originalLightActiveArt)
    if (originalDarkHeroArt === '') body.style.removeProperty(DARK_HERO_ART_PROPERTY)
    else body.style.setProperty(DARK_HERO_ART_PROPERTY, originalDarkHeroArt)
    if (originalDarkActiveArt === '') body.style.removeProperty(DARK_ACTIVE_ART_PROPERTY)
    else body.style.setProperty(DARK_ACTIVE_ART_PROPERTY, originalDarkActiveArt)
    body.toggleAttribute(SIDEBAR_DRAGGING_ATTRIBUTE, originalSidebarDragging)
    lightScene.remove()
    darkScene.remove()
    spine.remove()
    if (document.title === SKIN_TITLE) document.title = originalTitle
  }, 'ui-skin-orca-link: technical chrome')
}
