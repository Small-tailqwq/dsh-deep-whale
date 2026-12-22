/**
 * Deep-sea maid atelier skin. The client entry keeps the character variants
 * background, collapsible sidebar artwork, and ornamental chrome as
 * independent layers. The sidebar keeps the product's native vector
 * wordmark; every skin-owned write is restored by the Cordis effect disposer.
 */
import { createElement, type ReactNode } from 'react'
import { installPanelPageState, type PanelContext } from '../../../shared/panel-page-state.ts'
import { HEADLINE_SLOT, INPUT_OVERLAY_SLOT, type SkinSlots } from '../../../shared/skin-slots.mts'
import {
  MAID_ATELIER_BOW_CLEAN,
  MAID_ATELIER_CHIBI,
  MAID_ATELIER_NEW_SESSION,
  MAID_ATELIER_SIDEBAR_SWAG,
  MAID_ATELIER_TOP_TRIM_TILE,
} from './art.ts'
import {
  MAID_ATELIER_MAID_LEFT,
  MAID_ATELIER_MAID_RIGHT,
  MAID_ATELIER_PALACE_DARK,
  MAID_ATELIER_PALACE_LIGHT,
} from './background-art.generated.ts'
import {
  MAID_ATELIER_COMPOSER_FRAME_SHELL,
  MAID_ATELIER_COMPOSER_LACE_TILE,
  MAID_ATELIER_COMPOSER_RIBBON_LEFT_CAP,
  MAID_ATELIER_COMPOSER_RIBBON_LEFT_FILL,
  MAID_ATELIER_COMPOSER_RIBBON_RIGHT_CAP,
  MAID_ATELIER_COMPOSER_RIBBON_RIGHT_FILL,
} from './composer-art.generated.ts'
import { MAID_ATELIER_MAID_RIGHT_VISION } from './vision-art.generated.ts'
import {
  MAID_ATELIER_BOTTOM_CREST,
  MAID_ATELIER_BOTTOM_TRIM_TILE,
  MAID_ATELIER_SETTINGS_FRAME,
  MAID_ATELIER_SIDEBAR_CORNER,
} from './chrome-art.generated.ts'
import {
  MAID_ATELIER_WORKSPACE_RIBBON,
  MAID_ATELIER_WORKSPACE_SHIELD,
} from './workspace-art.generated.ts'
import './maid-atelier.module.css'
import './plugin-icons.generated.module.css'
import './boot-error.module.css'
import { MAID_ATELIER_TITLEBAR_BRAND } from './titlebar-brand.ts'
import { installMaidComposerCapsule } from './composer-capsule.ts'
import { installMaidComposerDismiss } from './composer-dismiss.ts'
import { installMaidComposerScroll } from './composer-scroll.ts'
import { installMaidMobileDrawerAutoClose } from './mobile-drawer.ts'
import { installMaidMobileViewport } from './mobile-viewport.ts'
import { createMaidSettingsNavigation } from './settings-navigation.ts'
import { installMaidCustomization } from './customization.ts'
import { installMaidBootError } from './boot-error.ts'
import { MAID_BOOT_ERROR_LEFT, MAID_BOOT_ERROR_RIGHT } from './boot-error-art.generated.ts'
import { installMaidTableCards } from './table-card.ts'
import { installMaidMarkdownWidth } from './markdown-width.ts'
import { installMaidPageIcons } from './page-icons.ts'
import { installMaidRelationalMarkers } from './relational-markers.ts'
import { installMaidCharacterFit } from './character-fit.ts'
import { installMaidPlatformCaption } from './platform-caption.ts'
import { compileStylesheetText, installMaidStyleCompiler } from './style-compiler.ts'

const PLUGIN_ID = '@smalltailqwq/dsh-client-ui-skin-maid-atelier'

const SKIN_TITLE = '深海女仆工坊 · DeepSeek Harness'
const SKIN_OWNER = 'maid-atelier'
const SKIN_SYSTEM_CHROME_COLOR = '#0b193f'
const VIEWPORT_RESIZE_SETTLE_MS = 120
const SIDEBAR_COLUMN_SELECTOR = "[class*='sidebarCol']"
const CONVERSATION_COLUMN_SELECTOR = "[class*='centerCol']"
const SETTINGS_MASK_SELECTOR = ":scope > [class*='mask']"
// Through DSH 0.1.7-rc.1 the panel mounts inside the settings slot; from rc.2 it
// portals to <body> beside #root and names itself with `data-shortcut-modal`.
const SETTINGS_PORTAL_DIALOG_SELECTOR = "[role='dialog'][aria-modal='true'][data-shortcut-modal='settings']"
const SETTINGS_SLOT_DIALOG_SELECTOR = "[data-slot='sidebar.settings'] [role='dialog'][aria-modal='true']"
const SETTINGS_DIALOG_SELECTOR = `${SETTINGS_SLOT_DIALOG_SELECTOR}, ${SETTINGS_PORTAL_DIALOG_SELECTOR}`
const SETTINGS_OWNER_SELECTOR = `[data-slot='sidebar.settings'], ${SETTINGS_PORTAL_DIALOG_SELECTOR}`
const ACTIVE_CONVERSATION_SELECTOR = "[data-phase='active']"
// The conversation's tab strip; other pages also place a tablist in a header.
const WORKSPACE_SELECTOR = 'header [data-conversation-tabs]'
const CORDIS_PANEL_SELECTOR = '[data-cordis-panel]'
// Tags the settings portal's mask so CSS can match it by attribute instead of a
// `:has()` probe evaluated on every style pass. The host mounts the mask in a
// display: contents `[data-document-portal]` layer that is a direct body child.
const SETTINGS_OVERLAY_ATTRIBUTE = 'data-maid-settings-overlay'
const DOCUMENT_PORTAL_ATTRIBUTE = 'data-document-portal'
const TERMINAL_SELECTOR = '.xterm'
// The sidebar releases a layer of its own chrome around a tooltip, a dialog or a
// cordis panel mounted inside it. CSS can only reach that *ancestor* through
// `:has()`, which cannot be fast-rejected: every style pass evaluated it on
// every element in the document (17.5k in a long session; the four sidebar
// probes alone were 20% of all selector time). The client tags the few sidebar
// carriers instead, and the stylesheet matches the tag.
const SIDEBAR_CARRIER_MARKS = {
  tooltip: 'data-maid-tooltip-carrier',
  dialogRoot: 'data-maid-dialog-root',
  dialog: 'data-maid-dialog-carrier',
  cordis: 'data-maid-cordis-carrier',
  badge: 'data-maid-badge-carrier',
  workspaceActive: 'data-maid-workspace-active-carrier',
} as const
const CHAT_COLUMN_FLAG = 'data-maid-chat-column'
const WORKSPACE_HEADER_FLAG = 'data-maid-workspace-header'
const SETTINGS_ANCESTOR_FLAG = 'data-maid-settings-ancestor'
const SCROLL_NO_FLOW_FLAG = 'data-maid-scroll-no-flow'
const SCROLL_HAS_OVERLAY_FLAG = 'data-maid-scroll-has-overlay'
const TURN_RAIL_FLAG = 'data-maid-turn-rail'
const BEFORE_HOVER_BRANCH_FLAG = 'data-maid-before-hover-branch'
const BEFORE_SELECTED_BRANCH_FLAG = 'data-maid-before-selected-branch'
const TITLEBAR_SELECTOR = "[class*='titlebar']"
const SIDEBAR_CHROME_SELECTOR = "[data-skin-chrome='sidebar-mascot'], [data-skin-chrome='sidebar-corners'], [role='tooltip']"
const SIDEBAR_DIALOG_SELECTOR = "dialog, [role='dialog'], [role='alertdialog']"

function markCarrier(element: Element, attribute: string, on: boolean): void {
  if (element.hasAttribute(attribute) !== on) element.toggleAttribute(attribute, on)
}

/** Tag the sidebar root's children (and their children, for dialogs) that hold a tooltip, dialog or cordis panel. */
function syncSidebarCarriers(): void {
  const sidebar = document.querySelector(SIDEBAR_COLUMN_SELECTOR)
  if (sidebar !== null) {
    for (const child of sidebar.querySelectorAll(':scope > div > *')) {
      markCarrier(child, SIDEBAR_CARRIER_MARKS.tooltip, child.querySelector("[role='tooltip']") !== null)
      markCarrier(child, SIDEBAR_CARRIER_MARKS.dialogRoot, child.querySelector(SIDEBAR_DIALOG_SELECTOR) !== null)
      markCarrier(child, SIDEBAR_CARRIER_MARKS.cordis, child.querySelector(CORDIS_PANEL_SELECTOR) !== null)
      markCarrier(child, SIDEBAR_CARRIER_MARKS.workspaceActive, child.querySelector('[data-maid-workspace-active]') !== null)
      if (child.matches(SIDEBAR_CHROME_SELECTOR)) continue
      for (const inner of child.children) {
        markCarrier(inner, SIDEBAR_CARRIER_MARKS.dialog, inner.querySelector(SIDEBAR_DIALOG_SELECTOR) !== null)
      }
    }
  }
  for (const child of document.querySelectorAll("[data-slot='sidebar.footer.action'] > [data-slot-item] > *")) {
    markCarrier(child, SIDEBAR_CARRIER_MARKS.badge, child.querySelector('[data-cordis-badge]') !== null)
  }
}

function clearSidebarCarriers(): void {
  const selector = Object.values(SIDEBAR_CARRIER_MARKS).map(attribute => `[${attribute}]`).join(', ')
  for (const element of document.querySelectorAll(selector)) {
    for (const attribute of Object.values(SIDEBAR_CARRIER_MARKS)) element.removeAttribute(attribute)
  }
}

interface AttributeLeaseState {
  originalValue: string | null
  owners: Set<symbol>
  value: string
}

const bodyAttributeLeases = new WeakMap<HTMLElement, Map<string, AttributeLeaseState>>()

function createBodyAttributeLease(body: HTMLElement, attribute: string, value = ''): {
  acquire: () => void
  release: () => void
} {
  const owner = Symbol(attribute)
  let active = false

  return {
    acquire(): void {
      if (active) return
      let attributes = bodyAttributeLeases.get(body)
      if (attributes === undefined) {
        attributes = new Map()
        bodyAttributeLeases.set(body, attributes)
      }
      let state = attributes.get(attribute)
      if (state === undefined) {
        state = {
          originalValue: body.getAttribute(attribute),
          owners: new Set(),
          value,
        }
        attributes.set(attribute, state)
      }
      state.owners.add(owner)
      active = true
      body.setAttribute(attribute, state.value)
    },
    release(): void {
      if (!active) return
      active = false
      const attributes = bodyAttributeLeases.get(body)
      const state = attributes?.get(attribute)
      if (state === undefined || !state.owners.delete(owner)) return
      if (state.owners.size > 0) {
        body.setAttribute(attribute, state.value)
        return
      }
      attributes?.delete(attribute)
      if (attributes?.size === 0) bodyAttributeLeases.delete(body)
      if (body.getAttribute(attribute) !== state.value) return
      if (state.originalValue === null) body.removeAttribute(attribute)
      else body.setAttribute(attribute, state.originalValue)
    },
  }
}

const PROJECTED_STATE_ATTRIBUTES = {
  activeConversation: 'data-maid-conversation-active',
  cordisPanelOpen: 'data-maid-cordis-panel-open',
  settingsOpen: 'data-maid-settings-open',
  // Only the rc.1 slot mount puts the fixed panel inside the sidebar tree; the
  // workarounds for that containment must not run against the rc.2 portal.
  settingsInSidebar: 'data-maid-settings-in-sidebar',
  workspace: 'data-maid-workspace',
} as const

const PROJECTED_STATE_SELECTOR = [
  ACTIVE_CONVERSATION_SELECTOR,
  WORKSPACE_SELECTOR,
  CORDIS_PANEL_SELECTOR,
  "[data-slot='main']",
  "[data-slot='sidebar.settings']",
  SETTINGS_PORTAL_DIALOG_SELECTOR,
].join(', ')

/** Workspace decoration flags, listed so diff application iterates a fixed order. */
const WORKSPACE_FLAGS = [
  'data-maid-workspace-group',
  'data-maid-workspace-row',
  'data-maid-workspace-nested',
  'data-maid-workspace-sessions',
  'data-maid-session-branch',
  'data-maid-selected-branch',
  BEFORE_SELECTED_BRANCH_FLAG,
  'data-maid-session-row',
  'data-maid-session-flat',
  'data-maid-session-first',
  'data-maid-session-last',
] as const

const WORKSPACE_FLAG_SELECTOR = WORKSPACE_FLAGS.map(flag => `[${flag}]`).join(', ')

const SIDEBAR_FOOTER_FLAG = 'data-maid-sidebar-footer'

const BACKDROP_PROPERTIES = [
  '--maid-boot-error-left-art',
  '--maid-boot-error-right-art',
  '--maid-palace-art',
  '--maid-sidebar-width',
  '--maid-top-trim-art',
  '--maid-bottom-trim-art',
  '--maid-bottom-crest-art',
  '--maid-bow-art',
  '--maid-new-session-art',
  '--maid-sidebar-swag-art',
  '--maid-sidebar-corner-art',
  '--maid-composer-frame-art',
  '--maid-composer-ribbon-left-cap-art',
  '--maid-composer-ribbon-left-fill-art',
  '--maid-composer-ribbon-right-fill-art',
  '--maid-composer-ribbon-right-cap-art',
  '--maid-composer-lace-art',
  '--maid-settings-frame-art',
  '--maid-workspace-crest-art',
  '--maid-workspace-ribbon-art',
] as const

function createCharacterStage(): HTMLDivElement {
  const stage = document.createElement('div')
  stage.dataset.skinChrome = 'character-stage'
  stage.dataset.skinOwner = SKIN_OWNER
  stage.setAttribute('aria-hidden', 'true')

  const span = document.createElement('div')
  span.dataset.skinChrome = 'character-span'

  const left = document.createElement('img')
  left.dataset.maidCharacter = 'left'
  left.alt = ''
  left.src = MAID_ATELIER_MAID_LEFT

  const right = document.createElement('img')
  right.dataset.maidCharacter = 'right'
  right.alt = ''
  right.src = MAID_ATELIER_MAID_RIGHT

  const vision = document.createElement('img')
  vision.dataset.maidCharacter = 'vision'
  vision.alt = ''
  vision.src = MAID_ATELIER_MAID_RIGHT_VISION

  stage.append(span, left, right, vision)
  return stage
}

/**
 * Seat the character stage (palace + both maids) inside the conversation
 * column. The stage is a first child at z-index 0; the ConversationRoot
 * paints above it by DOM order once the skin gives it `position: relative`
 * without a z-index (no new stacking context, so fixed popups keep their
 * page-level tier). The column is the chat-owning box, so any layout push
 * (right/bottom workbenches) moves the artwork with the chat instead of
 * leaving it fixed to the viewport. When the column has not mounted yet the
 * stage waiter returns false; the conversation-column mutation path retries
 * once the chat area appears or is replaced.
 */
function ensureChatAreaStage(stage: HTMLElement): boolean {
  const chat = document.querySelector<HTMLElement>(CONVERSATION_COLUMN_SELECTOR)
  if (!chat) return false
  if (stage.parentElement !== chat) chat.prepend(stage)
  return true
}

/**
 * The skin is composed for the official root layout, whose frame holds the
 * conversation column as a direct child. A plugin may register its own `root`
 * slot instead; the skin does not adapt to that layout, it only stops relying
 * on the stage and translucent surfaces that need the official frame.
 */
function hasForeignRootLayout(): boolean {
  const frame = document.querySelector("[id='root'] > [data-slot='root'] > :first-child")
  return frame !== null && frame.querySelector(`:scope > ${CONVERSATION_COLUMN_SELECTOR}`) === null
}

function ensureChatAreaChrome(decoratedElements: Set<HTMLElement>, ...chrome: HTMLElement[]): boolean {
  const chat = document.querySelector<HTMLElement>(CONVERSATION_COLUMN_SELECTOR)
  if (!chat) return false
  if (!chat.hasAttribute(CHAT_COLUMN_FLAG)) {
    chat.setAttribute(CHAT_COLUMN_FLAG, '')
    decoratedElements.add(chat)
  }
  for (const element of chrome) {
    if (element.parentElement !== chat) chat.append(element)
  }
  return true
}

const laceAttributes = { 'data-skin-chrome': 'composer-lace', 'data-skin-owner': SKIN_OWNER, 'aria-hidden': 'true' } as const

function ComposerLace() {
  return createElement('div', laceAttributes, createElement('span', { 'data-maid-composer-lace-center': '' }))
}

// InputBar omits its session-scoped overlay while choosing a workspace.
// Only those cards (including embedded ones) need a local fallback.
function syncUnslottedLace(rails: Map<HTMLElement, HTMLElement>, ownedNodes: Set<Element>): void {
  const unslotted = new Set(document.querySelectorAll<HTMLElement>(
    '[data-composer-card]:not(:has(> [data-composer-overlay]))',
  ))
  for (const [card, rail] of rails) {
    if (unslotted.has(card) && rail.parentElement === card) continue
    rail.remove()
    ownedNodes.delete(rail)
    rails.delete(card)
  }
  for (const card of unslotted) {
    if (rails.has(card)) continue
    const rail = document.createElement('div')
    for (const [name, value] of Object.entries(laceAttributes)) rail.setAttribute(name, value)
    const center = document.createElement('span')
    center.dataset.maidComposerLaceCenter = ''
    rail.append(center)
    rails.set(card, rail)
    ownedNodes.add(rail)
    card.prepend(rail)
  }
}

function hasAcceleratedWebGL(): boolean {
  if (typeof WebGLRenderingContext === 'undefined') return false
  const canvas = document.createElement('canvas')
  const options: WebGLContextAttributes = { failIfMajorPerformanceCaveat: true }
  for (const kind of ['webgl2', 'webgl'] as const) {
    try {
      const context = canvas.getContext(kind, options)
      if (context === null) continue
      context.getExtension('WEBGL_lose_context')?.loseContext()
      return true
    } catch {
      // A blocked or software-only context should use the CPU-safe CSS path.
    }
  }
  return false
}

function createSidebarCorners(): HTMLDivElement {
  const corners = document.createElement('div')
  corners.dataset.skinChrome = 'sidebar-corners'
  corners.dataset.skinOwner = SKIN_OWNER
  corners.setAttribute('aria-hidden', 'true')
  for (const position of ['top-left', 'top-right', 'bottom-right', 'bottom-left']) {
    const corner = document.createElement('span')
    corner.dataset.skinCorner = position
    corners.append(corner)
  }
  return corners
}

/**
 * Place the whale-free DeepSeek Harness wordmark at the left of the
 * frameless title bar (Web-app overlay / desktop shell), mirroring the
 * sidebar brand at a smaller scale.
 */
function decorateTitlebarBrand(ownedNodes: Set<Element>): void {
  const titlebar = document.querySelector<HTMLElement>("[class*='titlebar']")
  if (!titlebar) return
  if (titlebar.querySelector("[data-skin-chrome='titlebar-brand']")) return
  const brand = document.createElement('span')
  brand.dataset.skinChrome = 'titlebar-brand'
  brand.dataset.skinOwner = SKIN_OWNER
  brand.setAttribute('aria-hidden', 'true')
  brand.innerHTML = MAID_ATELIER_TITLEBAR_BRAND
  ownedNodes.add(brand)
  titlebar.prepend(brand)
}
function decorateSidebar(ownedNodes: Set<Element>, decoratedElements: Set<HTMLElement>): void {
  const sidebar = document.querySelector<HTMLElement>(SIDEBAR_COLUMN_SELECTOR)
  const sidebarRoot = sidebar?.querySelector<HTMLElement>(':scope > div')
  if (!sidebar || !sidebarRoot) return

  /* Write only the delta: every attribute write is a mutation record that the
     page's other observers (and style invalidation) pay for, and a resize
     storm re-runs this pass per structural change. */
  const settingsSlot = sidebar.querySelector<HTMLElement>("[data-slot='sidebar.settings']")
  let footer: HTMLElement | undefined
  if (settingsSlot) {
    let candidate = settingsSlot.parentElement
    while (candidate && candidate !== sidebar) {
      if (candidate.querySelector("[data-slot='sidebar.footer.action']")) {
        footer = candidate
        break
      }
      candidate = candidate.parentElement
    }
  }
  sidebar.querySelectorAll<HTMLElement>(`[${SIDEBAR_FOOTER_FLAG}]`).forEach((element) => {
    if (element === footer) return
    delete element.dataset.maidSidebarFooter
    decoratedElements.delete(element)
  })
  if (footer && !footer.hasAttribute(SIDEBAR_FOOTER_FLAG)) {
    footer.dataset.maidSidebarFooter = ''
    decoratedElements.add(footer)
  }

  if (!sidebarRoot.querySelector("[data-skin-chrome='sidebar-corners']")) {
    const corners = createSidebarCorners()
    ownedNodes.add(corners)
    sidebarRoot.prepend(corners)
  }

  if (!sidebarRoot.querySelector("[data-skin-chrome='sidebar-mascot']")) {
    const mascot = document.createElement('img')
    mascot.dataset.skinChrome = 'sidebar-mascot'
    mascot.dataset.skinOwner = SKIN_OWNER
    mascot.setAttribute('aria-hidden', 'true')
    mascot.alt = ''
    mascot.src = MAID_ATELIER_CHIBI
    ownedNodes.add(mascot)
    sidebarRoot.prepend(mascot)
  }

}

function decorateWorkspaceTree(decoratedElements: Set<HTMLElement>): void {
  // The host removes exit clones after their fade. Retract and release detached
  // nodes before the sidebar lookup, including when the whole sidebar unmounts.
  for (const element of decoratedElements) {
    if (element.isConnected) continue
    element.removeAttribute(SIDEBAR_FOOTER_FLAG)
    for (const flag of WORKSPACE_FLAGS) element.removeAttribute(flag)
    decoratedElements.delete(element)
  }
  const sidebar = document.querySelector<HTMLElement>(SIDEBAR_COLUMN_SELECTOR)
  if (!sidebar) return

  /* Compute the desired flags first, then write only the delta. During a
     resize storm this pass re-runs per structural mutation; unconditional
     delete+rewrite pairs would emit zero-net-change mutation records that
     other page observers and style invalidation pay for every frame. */
  const current = new Map<HTMLElement, Set<string>>()
  sidebar.querySelectorAll<HTMLElement>(WORKSPACE_FLAG_SELECTOR).forEach((element) => {
    const flags = new Set<string>()
    for (const flag of WORKSPACE_FLAGS) {
      if (element.hasAttribute(flag)) flags.add(flag)
    }
    current.set(element, flags)
  })
  const desired = new Map<HTMLElement, Set<string>>()
  const claim = (element: HTMLElement, flag: string): void => {
    let flags = desired.get(element)
    if (!flags) { flags = new Set(); desired.set(element, flags) }
    flags.add(flag)
  }

  sidebar.querySelectorAll<HTMLElement>("[role='tree']").forEach((tree) => {
    const rows = [...tree.querySelectorAll<HTMLElement>("[role='treeitem']")]
    if (tree.matches("[class*='flatList']") && !rows.some(row => row.hasAttribute('aria-expanded'))) {
      rows.filter(row => row.hasAttribute('aria-selected')).forEach((sessionRow) => {
        claim(sessionRow, 'data-maid-session-row')
        claim(sessionRow, 'data-maid-session-flat')
      })
      return
    }

    // Native groups render child workspaces before their own sessions, and
    // Tooltip may wrap either kind of row. Resolve each row's nearest section
    // instead of assigning sessions to the last workspace in flattened order.
    const sessionsByGroup = new Map<HTMLElement, HTMLElement[]>()
    rows.forEach((row) => {
      const group = row.closest<HTMLElement>("[class*='groupSection']")
      if (row.hasAttribute('aria-expanded')) {
        claim(row, 'data-maid-workspace-row')
        if (group) {
          claim(group, 'data-maid-workspace-group')
          if (group.parentElement?.closest("[class*='groupSection']")) {
            claim(row, 'data-maid-workspace-nested')
          }
        }
      } else if (row.hasAttribute('aria-selected')) {
        claim(row, 'data-maid-session-row')
        if (group) {
          // Sibling paths follow the group's direct children, including HoverCard wrappers.
          const branch = row.closest<HTMLElement>("[class*='groupSection'] > *")!
          claim(branch, 'data-maid-session-branch')
          if (row.getAttribute('aria-selected') === 'true') {
            claim(branch, 'data-maid-selected-branch')
            let prev = branch.previousElementSibling
            while (prev instanceof HTMLElement) {
              claim(prev, BEFORE_SELECTED_BRANCH_FLAG)
              prev = prev.previousElementSibling
            }
          }
          const sessions = sessionsByGroup.get(group) ?? []
          sessions.push(row)
          sessionsByGroup.set(group, sessions)
        }
      }
    })
    for (const [group, sessionRows] of sessionsByGroup) {
      claim(group, 'data-maid-workspace-sessions')
      if (sessionRows[0]) claim(sessionRows[0], 'data-maid-session-first')
      if (sessionRows.at(-1)) claim(sessionRows.at(-1)!, 'data-maid-session-last')
    }
  })

  const touched = new Set<HTMLElement>([...current.keys(), ...desired.keys()])
  for (const element of touched) {
    const before = current.get(element)
    const after = desired.get(element)
    /* A row the host is fading out lives in a clone it parks in the exit
       overlay: AnimatedRows clones the row, clears `data-row-key`, marks the
       clone inert and appends it to an aria-hidden layer before dropping the
       element about 100ms later. That clone sits outside every [role='tree'],
       so it never reaches `desired` above; stripping its hooks there handed
       the row back to the host's native folder glyph for the whole fade. Hold
       the hooks still inside the overlay and let the host remove the element
       itself; the next structural scan retracts and releases detached rows. */
    const exiting = element.closest("[inert], [aria-hidden='true']") !== null
    if (before !== undefined) {
      for (const flag of before) {
        if (!after?.has(flag) && !exiting) element.removeAttribute(flag)
      }
    }
    if (after !== undefined) {
      for (const flag of after) {
        if (!before?.has(flag)) element.setAttribute(flag, '')
      }
      if (after.size > 0) decoratedElements.add(element)
    } else if (exiting) {
      // Keep the fading clone on the retraction ledger even though this pass no
      // longer claims it: the host drops the element within ROW_FADE_MS, but an
      // explicit dispose must not leave skin hooks behind if it outlives that.
      decoratedElements.add(element)
    }
  }
}

export const inject = ['layout', 'slots']

// The inline outlet and any forwarding layers are display:contents. Give the
// title its own grid item and preserve the account layer's localized children.
function MaidHeadline({ children }: { children: ReactNode }) {
  return createElement('span', { 'data-maid-hero-title': '' }, children)
}

/**
 * Apply the skin-owned background and independently retractable chrome.
 * @param ctx - owning context whose effect retracts every DOM and CSS write.
 */
export function apply(ctx: PanelContext & { slots: SkinSlots }): void {
  const body = document.body
  ctx.slots.inject(HEADLINE_SLOT, () => ctx.slots.register({
    name: HEADLINE_SLOT, id: 'maid-atelier-headline', order: -100,
  }, MaidHeadline))
  ctx.slots.inject(INPUT_OVERLAY_SLOT, () => ctx.slots.register({
    name: INPUT_OVERLAY_SLOT, id: 'maid-atelier-lace', order: -100,
  }, ComposerLace))
  installPanelPageState(ctx, body, 'data-maid-panel-page')
  installMaidRelationalMarkers(ctx)
  ctx.effect(() => installMaidCustomization(), 'ui-skin-maid-atelier: customization declaration')
  ctx.effect(() => installMaidBootError(), 'ui-skin-maid-atelier: boot failure presentation')
  const originalTitle = document.title
  const layoutResizeLease = createBodyAttributeLease(body, 'data-maid-layout-resizing')
  const lowPowerLease = createBodyAttributeLease(body, 'data-maid-low-power')
  const foreignShellLease = createBodyAttributeLease(body, 'data-maid-shell', 'foreign')
  const previous = new Map<string, string>()
  for (const property of BACKDROP_PROPERTIES) {
    previous.set(property, body.style.getPropertyValue(property))
  }
  const previousProjectedStates = new Map<string, string | null>()
  for (const attribute of Object.values(PROJECTED_STATE_ATTRIBUTES)) {
    previousProjectedStates.set(attribute, body.getAttribute(attribute))
  }

  const ownedNodes = new Set<Element>()
  const decoratedElements = new Set<HTMLElement>()
  const characterStage = createCharacterStage()
  ownedNodes.add(characterStage)
  ctx.effect(() => installMaidCharacterFit(characterStage), 'ui-skin-maid-atelier: column-fit character exit')
  const composerLaceRails = new Map<HTMLElement, HTMLElement>()
  let themeColorMeta: HTMLMetaElement | null = null
  let previousThemeColor: string | undefined
  let themeColorObserver: MutationObserver | undefined
  let observedSidebar: HTMLElement | undefined
  let observedTitlebar: HTMLElement | undefined
  let cachedTitlebarHeight: number | undefined
  let resizeObserver: ResizeObserver | undefined
  let composerPhase: 'hero' | 'active' | undefined
  let composerMotionTimer: ReturnType<typeof setTimeout> | undefined
  let viewportResizeTimer: ReturnType<typeof setTimeout> | undefined
  let handleViewportResize: (() => void) | undefined
  let railSearchFocusFrame: number | undefined
  let recoverRailSearchFocus: ((event: MouseEvent) => void) | undefined
  let settingsBackdropFrame: HTMLDivElement | undefined
  let observer: MutationObserver | undefined
  let taggedSettingsOverlay: Element | null = null
  let taggedWorkspaceHeader: Element | null = null
  const taggedSettingsAncestors = new Set<Element>()
  const hoveredBranchPredecessors = new Set<Element>()
  let activeHoverContainer: Element | null = null
  let activeHoverBranch: Element | null = null
  let hoverBranchFrame: number | undefined
  let pendingHoverBranch: Element | null = null
  let hasPendingHoverUpdate = false
  let pendingHoverLeaveCheck = false
  let titlebarOverlay: WindowControlsOverlay | undefined
  let syncTitlebarHeight: (() => void) | undefined
  let titlebarSyncFrame: number | undefined
  let disposeMaidTableCards = (): void => {}
  let disposeMaidMarkdownWidth = (): void => {}

  const clearHoverBranchMarks = (): void => {
    for (const el of hoveredBranchPredecessors) el.removeAttribute(BEFORE_HOVER_BRANCH_FLAG)
    hoveredBranchPredecessors.clear()
    activeHoverContainer = null
    activeHoverBranch = null
  }

  const applyHoverBranchMarks = (branch: Element | null): void => {
    const container = branch?.parentElement?.hasAttribute('data-maid-workspace-sessions')
      ? branch.parentElement
      : null
    const nextBranch = container !== null ? branch : null
    if (nextBranch === activeHoverBranch && container === activeHoverContainer) return
    const next = new Set<Element>()
    if (nextBranch !== null) {
      let prev = nextBranch.previousElementSibling
      while (prev !== null) {
        next.add(prev)
        prev = prev.previousElementSibling
      }
    }
    for (const el of hoveredBranchPredecessors) {
      if (!next.has(el)) el.removeAttribute(BEFORE_HOVER_BRANCH_FLAG)
    }
    for (const el of next) {
      if (!hoveredBranchPredecessors.has(el)) el.setAttribute(BEFORE_HOVER_BRANCH_FLAG, '')
    }
    hoveredBranchPredecessors.clear()
    for (const el of next) hoveredBranchPredecessors.add(el)
    activeHoverContainer = container
    activeHoverBranch = nextBranch
  }

  const flushHoverBranchMarks = (): void => {
    hoverBranchFrame = undefined
    if (!hasPendingHoverUpdate) return
    const next = pendingHoverBranch
    const leaveCheck = pendingHoverLeaveCheck
    hasPendingHoverUpdate = false
    pendingHoverBranch = null
    pendingHoverLeaveCheck = false
    if (leaveCheck && next === null) {
      if (activeHoverBranch !== null && !activeHoverBranch.matches(':hover, :focus-within')) {
        clearHoverBranchMarks()
      }
      return
    }
    applyHoverBranchMarks(next)
  }

  const scheduleHoverBranchMarks = (branch: Element | null, leaveCheck = false): void => {
    pendingHoverBranch = branch
    hasPendingHoverUpdate = true
    pendingHoverLeaveCheck = leaveCheck
    if (hoverBranchFrame !== undefined) return
    if (typeof requestAnimationFrame === 'function') {
      hoverBranchFrame = requestAnimationFrame(flushHoverBranchMarks)
    } else {
      flushHoverBranchMarks()
    }
  }

  const onBranchHover = (event: Event): void => {
    const target = event.target instanceof Element ? event.target : null
    const branch = target?.closest('[data-maid-session-branch]') ?? null
    scheduleHoverBranchMarks(branch, false)
  }

  const onBranchLeave = (event: Event): void => {
    const related = (event as PointerEvent | FocusEvent).relatedTarget
    const nextBranch = related instanceof Element ? related.closest('[data-maid-session-branch]') : null
    if (nextBranch !== null) {
      scheduleHoverBranchMarks(nextBranch, false)
      return
    }
    scheduleHoverBranchMarks(null, true)
  }

  const clearSettingsAncestors = (): void => {
    for (const el of taggedSettingsAncestors) el.removeAttribute(SETTINGS_ANCESTOR_FLAG)
    taggedSettingsAncestors.clear()
  }

  const clearScrollStateFlags = (): void => {
    for (const el of document.querySelectorAll(`[${SCROLL_NO_FLOW_FLAG}], [${SCROLL_HAS_OVERLAY_FLAG}], [${TURN_RAIL_FLAG}]`)) {
      el.removeAttribute(SCROLL_NO_FLOW_FLAG)
      el.removeAttribute(SCROLL_HAS_OVERLAY_FLAG)
      el.removeAttribute(TURN_RAIL_FLAG)
    }
  }

  ctx.effect(() => () => {
    delete body.dataset.dshMaidAtelier
    delete body.dataset.maidComposerMotion
    delete body.dataset.maidSidebarCompact
    delete body.dataset.maidSidebarSize
    for (const [attribute, value] of previousProjectedStates) {
      if (value === null) body.removeAttribute(attribute)
      else body.setAttribute(attribute, value)
    }
    disposeMaidComposerCapsule()
    disposeMaidComposerScroll()
    disposeMaidTableCards()
    disposeMaidMarkdownWidth()
    if (hoverBranchFrame !== undefined && typeof cancelAnimationFrame === 'function') {
      cancelAnimationFrame(hoverBranchFrame)
    }
    hoverBranchFrame = undefined
    hasPendingHoverUpdate = false
    pendingHoverBranch = null
    pendingHoverLeaveCheck = false
    document.removeEventListener('pointerover', onBranchHover)
    document.removeEventListener('pointerout', onBranchLeave)
    document.removeEventListener('focusin', onBranchHover)
    document.removeEventListener('focusout', onBranchLeave)
    clearHoverBranchMarks()
    clearSettingsAncestors()
    clearScrollStateFlags()
    taggedWorkspaceHeader?.removeAttribute(WORKSPACE_HEADER_FLAG)
    taggedWorkspaceHeader = null
    if (composerMotionTimer !== undefined) clearTimeout(composerMotionTimer)
    if (viewportResizeTimer !== undefined) clearTimeout(viewportResizeTimer)
    if (handleViewportResize !== undefined) window.removeEventListener('resize', handleViewportResize)
    layoutResizeLease.release()
    lowPowerLease.release()
    foreignShellLease.release()
    if (railSearchFocusFrame !== undefined) cancelAnimationFrame(railSearchFocusFrame)
    if (recoverRailSearchFocus !== undefined) {
      document.removeEventListener('click', recoverRailSearchFocus)
    }
    observer?.disconnect()
    for (const tip of body.querySelectorAll('[data-maid-action-tip]')) {
      tip.removeAttribute('popover')
      tip.removeAttribute('data-maid-action-tip')
    }
    clearSidebarCarriers()
    taggedSettingsOverlay?.removeAttribute(SETTINGS_OVERLAY_ATTRIBUTE)
    taggedSettingsOverlay = null
    themeColorObserver?.disconnect()
    if (titlebarOverlay !== undefined && syncTitlebarHeight !== undefined) {
      titlebarOverlay.removeEventListener('geometrychange', syncTitlebarHeight)
    }
    if (titlebarSyncFrame !== undefined) cancelAnimationFrame(titlebarSyncFrame)
    titlebarSyncFrame = undefined
    resizeObserver?.disconnect()
    for (const [property, value] of previous) {
      body.style.setProperty(property, value)
    }
    ownedNodes.forEach(element => element.remove())
    composerLaceRails.clear()
    decoratedElements.forEach((element) => {
      delete element.dataset.maidSidebarFooter
      element.removeAttribute(CHAT_COLUMN_FLAG)
      for (const flag of WORKSPACE_FLAGS) element.removeAttribute(flag)
    })
    if (themeColorMeta?.isConnected && themeColorMeta.content === SKIN_SYSTEM_CHROME_COLOR) {
      themeColorMeta.content = previousThemeColor ?? ''
    }
    if (document.title === SKIN_TITLE) document.title = originalTitle
  }, 'ui-skin-maid-atelier: layered background and ornament')

  document.addEventListener('pointerover', onBranchHover, { passive: true })
  document.addEventListener('pointerout', onBranchLeave, { passive: true })
  document.addEventListener('focusin', onBranchHover, { passive: true })
  document.addEventListener('focusout', onBranchLeave, { passive: true })

  handleViewportResize = (): void => {
    layoutResizeLease.acquire()
    if (viewportResizeTimer !== undefined) clearTimeout(viewportResizeTimer)
    viewportResizeTimer = setTimeout(() => {
      layoutResizeLease.release()
      viewportResizeTimer = undefined
    }, VIEWPORT_RESIZE_SETTLE_MS)
  }
  window.addEventListener('resize', handleViewportResize)
  if (!hasAcceleratedWebGL()) lowPowerLease.acquire()

  const syncSystemChrome = (): void => {
    const meta = document.head.querySelector<HTMLMetaElement>('meta[name="theme-color"]')
    if (meta === null) return
    if (meta !== themeColorMeta) {
      themeColorMeta = meta
      previousThemeColor = meta.content
    }
    if (meta.content !== SKIN_SYSTEM_CHROME_COLOR) meta.content = SKIN_SYSTEM_CHROME_COLOR
  }
  themeColorObserver = new MutationObserver(syncSystemChrome)
  themeColorObserver.observe(document.head, {
    attributes: true,
    attributeFilter: ['content'],
    childList: true,
    subtree: true,
  })
  syncSystemChrome()
  body.dataset.dshMaidAtelier = ''
  // Composer presentation modes (skin setting 「输入框显示方式」):
  // capsule collapses the empty unfocused card, scroll fades it on scroll-up.
  ctx.effect(() => installMaidComposerDismiss(body), 'ui-skin-maid-atelier: composer stats dismissal')
  const disposeMaidComposerCapsule = installMaidComposerCapsule(body)
  const disposeMaidComposerScroll = installMaidComposerScroll(body)
  const settingsNavigation = createMaidSettingsNavigation(body)
  ctx.effect(() => settingsNavigation.dispose, 'ui-skin-maid-atelier: settings navigation hint')
  ctx.effect(() => installMaidMobileDrawerAutoClose(body), 'ui-skin-maid-atelier: mobile drawer auto-close')
  ctx.effect(() => installMaidMobileViewport(body), 'ui-skin-maid-atelier: phone viewport')
  disposeMaidTableCards = installMaidTableCards(ctx).dispose
  disposeMaidMarkdownWidth = installMaidMarkdownWidth(ctx).dispose
  body.style.setProperty('--maid-top-trim-art', `url(${MAID_ATELIER_TOP_TRIM_TILE})`)
  body.style.setProperty('--maid-boot-error-left-art', `url(${MAID_BOOT_ERROR_LEFT})`)
  body.style.setProperty('--maid-boot-error-right-art', `url(${MAID_BOOT_ERROR_RIGHT})`)
  body.style.setProperty('--maid-bottom-trim-art', `url(${MAID_ATELIER_BOTTOM_TRIM_TILE})`)
  body.style.setProperty('--maid-bottom-crest-art', `url(${MAID_ATELIER_BOTTOM_CREST})`)
  body.style.setProperty('--maid-bow-art', `url(${MAID_ATELIER_BOW_CLEAN})`)
  body.style.setProperty('--maid-new-session-art', `url(${MAID_ATELIER_NEW_SESSION})`)
  body.style.setProperty('--maid-sidebar-swag-art', `url(${MAID_ATELIER_SIDEBAR_SWAG})`)
  body.style.setProperty('--maid-sidebar-corner-art', `url(${MAID_ATELIER_SIDEBAR_CORNER})`)
  body.style.setProperty('--maid-composer-frame-art', `url(${MAID_ATELIER_COMPOSER_FRAME_SHELL})`)
  body.style.setProperty(
    '--maid-composer-ribbon-left-cap-art',
    `url(${MAID_ATELIER_COMPOSER_RIBBON_LEFT_CAP})`,
  )
  body.style.setProperty(
    '--maid-composer-ribbon-left-fill-art',
    `url(${MAID_ATELIER_COMPOSER_RIBBON_LEFT_FILL})`,
  )
  body.style.setProperty(
    '--maid-composer-ribbon-right-fill-art',
    `url(${MAID_ATELIER_COMPOSER_RIBBON_RIGHT_FILL})`,
  )
  body.style.setProperty(
    '--maid-composer-ribbon-right-cap-art',
    `url(${MAID_ATELIER_COMPOSER_RIBBON_RIGHT_CAP})`,
  )
  body.style.setProperty('--maid-composer-lace-art', `url(${MAID_ATELIER_COMPOSER_LACE_TILE})`)
  body.style.setProperty('--maid-settings-frame-art', `url(${MAID_ATELIER_SETTINGS_FRAME})`)
  body.style.setProperty('--maid-workspace-crest-art', `url(${MAID_ATELIER_WORKSPACE_SHIELD})`)
  body.style.setProperty('--maid-workspace-ribbon-art', `url(${MAID_ATELIER_WORKSPACE_RIBBON})`)

  const syncBackdrop = (): void => {
    const source = body.hasAttribute('data-ds-dark-theme')
      ? MAID_ATELIER_PALACE_DARK
      : MAID_ATELIER_PALACE_LIGHT
    const next = `url(${source})`
    // The palace rides a custom property so the stage inside the conversation
    // column owns the backdrop — the column's box (not the viewport) defines
    // where the art lives and how it re-fits when the chat area is pushed.
    if (body.style.getPropertyValue('--maid-palace-art') !== next) {
      body.style.setProperty('--maid-palace-art', next)
    }
  }
  syncBackdrop()

  // 宽度联动写入独立的 <style> 规则而非 body style：CSSOM 修改不产生
  // attribute mutation，Chrome autofill 的 MutationObserver 不会逐帧触发，
  // 宽度变量只由侧栏及使用它的浮层继承，避免聊天树在每一帧重新计算样式。
  const widthSheet = document.createElement('style')
  widthSheet.dataset.skinChrome = 'sidebar-width-rule'
  widthSheet.dataset.skinOwner = SKIN_OWNER
  ownedNodes.add(widthSheet)
  document.head.append(widthSheet)
  // Only `--maid-sidebar-width` is written at runtime: the drawer animates it
  // every frame, and each additional CSSOM write is another style invalidation
  // through the same rule. The two consumers that used to be mirrored from it
  // are derived here instead, where they cost nothing per frame.
  // A selector list rather than one :is(): each branch keeps its own style
  // bucket, so transcript elements never evaluate this rule on a style pass.
  const widthTargets = [SIDEBAR_COLUMN_SELECTOR, '[data-cordis-panel]', '[data-maid-settings-backdrop-frame]', '[data-maid-table-lightbox]']
    .map(target => `body[data-dsh-maid-atelier] ${target}`).join(', ')
  widthSheet.sheet!.insertRule(`${widthTargets} { --maid-sidebar-width: 280px; --maid-sidebar-swag-height: clamp(54px, calc(var(--maid-sidebar-width) * 0.2575), 94px); --maid-sidebar-mascot-width: min(320px, calc(var(--maid-sidebar-width) * 0.82)); }`)
  // The official frame rules reference env(titlebar-area-height), but the
  // CSS-modules pipeline rewrites the env() identifier there too, so the
  // title-bar row silently falls back to an auto row: expanding the sidebar
  // is fine, but collapsing it lets the content row’s max-content grow and
  // stretches the title-bar row to hundreds of pixels. Re-assert the rows
  // here through CSSOM, where env() survives verbatim (fallback 40px keeps
  // the headless/plain-tab mock sane), and pin the drag handles to the same
  // boundary.
  // Append explicitly: insertRule defaults to index 0 and would move the
  // variable rules away from their retained indices.
  const appendRule = (rule: string): void => {
    widthSheet.sheet!.insertRule(rule, widthSheet.sheet!.cssRules.length)
  }
  appendRule('body[data-dsh-maid-atelier] { --maid-titlebar-height: 0px; }')
  appendRule('body[data-dsh-maid-atelier] [class*=\"frame\"][data-wco] { grid-template-rows: env(titlebar-area-height, 40px) 1fr; }')
  appendRule('body[data-dsh-maid-atelier] [class*=\"frame\"][data-desktop] { grid-template-rows: 32px 1fr; }')
  appendRule('body[data-dsh-maid-atelier] [class*=\"frame\"] [class*=\"handle\"] { top: var(--maid-titlebar-height, 0px); }')

  // Only the decorative stage is filtered; native content stays outside it.
  appendRule('body[data-dsh-maid-atelier]:not([data-ds-dark-theme]) [data-skin-chrome=character-stage] { filter: brightness(var(--maid-scene-brightness-light, 0.8)); }')

  appendRule('body[data-dsh-maid-atelier]:not([data-ds-dark-theme]) { --maid-process-ink: #33456f; }')
  appendRule('html[data-maid-plain-process=on] body[data-dsh-maid-atelier]:not([data-ds-dark-theme]) [data-step-process-content] > [data-chat-anchor-key] { background: transparent !important; border-radius: 0; box-shadow: none; color: var(--maid-process-ink) !important; -webkit-backdrop-filter: none; backdrop-filter: none; }')
  appendRule('html[data-maid-plain-process=on] body[data-dsh-maid-atelier]:not([data-ds-dark-theme]) [data-step-process-content] > [data-chat-anchor-key] :is(span, p, div, a, code, strong, em) { color: inherit !important; }')
  appendRule('html[data-maid-plain-process=on] body[data-dsh-maid-atelier]:not([data-ds-dark-theme]) [data-chat-flow-kind=turn-process] { opacity: 1 !important; color: var(--maid-process-ink) !important; }')
  appendRule('html[data-maid-plain-process=on] body[data-dsh-maid-atelier]:not([data-ds-dark-theme]) [data-chat-flow-kind=turn-process] [data-turn-process] { color: inherit !important; font-weight: 500; background: transparent !important; border-radius: 0; -webkit-backdrop-filter: none; backdrop-filter: none; }')

  // Blur separates the text from the artwork visible through the message.
  appendRule('body[data-dsh-maid-atelier]:not([data-ds-dark-theme]) [data-chat-flow-kind=assistant-step] > * > * > * > div[class*=markdown] { background: rgba(248, 250, 255, 0.55) !important; -webkit-backdrop-filter: blur(8px); backdrop-filter: blur(8px); }')

  const widthRuleTemplates = [
    {
      index: 0,
      source: `${widthTargets} { --maid-sidebar-width: 280px; --maid-sidebar-swag-height: clamp(54px, calc(var(--maid-sidebar-width) * 0.2575), 94px); --maid-sidebar-mascot-width: min(320px, calc(var(--maid-sidebar-width) * 0.82)); }`,
      selectorOnly: widthTargets,
    },
    {
      index: 2,
      source: 'body[data-dsh-maid-atelier] [class*="frame"][data-wco] { grid-template-rows: env(titlebar-area-height, 40px) 1fr; }',
      selectorOnly: 'body[data-dsh-maid-atelier] [class*="frame"][data-wco]',
    },
    {
      index: 3,
      source: 'body[data-dsh-maid-atelier] [class*="frame"][data-desktop] { grid-template-rows: 32px 1fr; }',
      selectorOnly: 'body[data-dsh-maid-atelier] [class*="frame"][data-desktop]',
    },
    {
      index: 4,
      source: 'body[data-dsh-maid-atelier] [class*="frame"] [class*="handle"] { top: var(--maid-titlebar-height, 0px); }',
      selectorOnly: 'body[data-dsh-maid-atelier] [class*="frame"] [class*="handle"]',
    },
    {
      index: 11,
      source: 'body[data-dsh-maid-atelier]:not([data-ds-dark-theme]) [data-chat-flow-kind=assistant-step] > * > * > * > div[class*=markdown] { background: rgba(248, 250, 255, 0.55) !important; -webkit-backdrop-filter: blur(8px); backdrop-filter: blur(8px); }',
      selectorOnly: 'body[data-dsh-maid-atelier]:not([data-ds-dark-theme]) [data-chat-flow-kind=assistant-step] > * > * > * > div[class*=markdown]',
    },
  ] as const

  let widthRule = widthSheet.sheet!.cssRules[0] as CSSStyleRule
  const titlebarRule = widthSheet.sheet!.cssRules[1] as CSSStyleRule
  const setRuleProperty = (rule: CSSStyleRule, name: string, value: string): void => {
    if (rule.style.getPropertyValue(name) !== value) rule.style.setProperty(name, value)
  }

  const recompileWidthSheet = (classes: ReadonlySet<string>): void => {
    if (classes.size === 0 || !widthSheet.sheet) return
    const sheet = widthSheet.sheet
    for (const entry of widthRuleTemplates) {
      const existing = sheet.cssRules[entry.index] as CSSStyleRule | undefined
      if (!existing) continue
      const compiledProbe = compileStylesheetText(`${entry.selectorOnly}{--p:1}`, classes)
      if (!compiledProbe) continue
      const braceIdx = compiledProbe.indexOf('{')
      if (braceIdx <= 0) continue
      const nextSelector = compiledProbe.slice(0, braceIdx)
      if (nextSelector === existing.selectorText) continue
      const decls = existing.style.cssText
      sheet.deleteRule(entry.index)
      sheet.insertRule(`${nextSelector} { ${decls} }`, entry.index)
      if (entry.index === 0) {
        widthRule = sheet.cssRules[0] as CSSStyleRule
      }
    }
  }

  installMaidStyleCompiler(ctx, {
    pluginId: PLUGIN_ID,
    onClassesUpdated: recompileWidthSheet,
  })

  // Prefer cached ResizeObserver measurements, CSS custom properties, and WCO
  // rects so title-bar synchronization never forces synchronous layout during
  // ordinary DOM updates.
  const measureTitlebarHeight = (): void => {
    if (cachedTitlebarHeight !== undefined && observedTitlebar?.isConnected) {
      setRuleProperty(titlebarRule, '--maid-titlebar-height', `${cachedTitlebarHeight}px`)
      return
    }
    if (document.documentElement.hasAttribute('data-windows-titlebar')) {
      const winHeight = document.documentElement.style.getPropertyValue('--dsh-windows-titlebar-height').trim()
      if (winHeight !== '') {
        setRuleProperty(titlebarRule, '--maid-titlebar-height', winHeight)
        return
      }
    }
    const overlayRect = titlebarOverlay?.getTitlebarAreaRect?.()
    if (overlayRect && overlayRect.height > 0) {
      setRuleProperty(titlebarRule, '--maid-titlebar-height', `${overlayRect.height}px`)
      return
    }
    const hasTitlebar = observedTitlebar?.isConnected === true
      || document.querySelector<HTMLElement>(TITLEBAR_SELECTOR) !== null
    if (hasTitlebar && resizeObserver !== undefined) {
      if (document.querySelector("[class*='frame'][data-desktop]") !== null) {
        setRuleProperty(titlebarRule, '--maid-titlebar-height', '32px')
      }
      return
    }
    const columns = document.querySelector<HTMLElement>(SIDEBAR_COLUMN_SELECTOR)
    if (columns !== null) {
      const top = columns.getBoundingClientRect().top
      if (top > 0) {
        setRuleProperty(titlebarRule, '--maid-titlebar-height', `${top}px`)
        return
      }
    }
    // Desktop shell: fixed 32px row (columns not laid out yet).
    if (document.querySelector("[class*='frame'][data-desktop]") !== null) {
      setRuleProperty(titlebarRule, '--maid-titlebar-height', '32px')
      return
    }
    setRuleProperty(titlebarRule, '--maid-titlebar-height', '0px')
  }
  // `geometrychange` and every sidebar structural mutation can land in the same
  // frame, and each pass reads the column box (forcing layout) and then writes
  // CSSOM (invalidating it again). Coalesce them into one measure and one write
  // per frame; the first run stays synchronous so the curtain never starts a
  // frame without its offset.
  syncTitlebarHeight = (): void => {
    if (titlebarSyncFrame !== undefined) return
    titlebarSyncFrame = requestAnimationFrame(() => {
      titlebarSyncFrame = undefined
      measureTitlebarHeight()
    })
  }
  titlebarOverlay = navigator.windowControlsOverlay
  titlebarOverlay?.addEventListener('geometrychange', syncTitlebarHeight)

  const applySidebarWidth = (width: number): void => {
    if (width <= 0) return
    const roundPx = (value: number): string => `${Math.round(value * 100) / 100}px`
    const nextSize = width <= 120 ? 'rail' : width <= 220 ? 'narrow' : 'wide'
    // ResizeObserver fires for height-only changes too; a same-value write of
    // --maid-sidebar-width re-invalidates every dependent (character translate,
    // curtain translate, ::after centering) and forces a full style pass per
    // frame. Write only when a derived state actually moved.
    const compact = width <= 104
    if (roundPx(width) === widthRule.style.getPropertyValue('--maid-sidebar-width')
      && body.dataset.maidSidebarSize === nextSize
      && body.hasAttribute('data-maid-sidebar-compact') === compact) {
      return
    }
    // The drawer animates this property frame by frame; the swag height and
    // the mascot width are derived from it in CSS, so one write moves every
    // dependent. Writing all three here cost three style invalidations per
    // frame for the same visual result.
    setRuleProperty(widthRule, '--maid-sidebar-width', roundPx(width))
    if (body.dataset.maidSidebarSize !== nextSize) body.dataset.maidSidebarSize = nextSize
    if (body.hasAttribute('data-maid-sidebar-compact') !== compact) {
      body.toggleAttribute('data-maid-sidebar-compact', compact)
    }
  }

  const clearSidebarWidth = (): void => {
    setRuleProperty(widthRule, '--maid-sidebar-width', '0px')
    if (body.dataset.maidSidebarSize !== 'rail') body.dataset.maidSidebarSize = 'rail'
    if (!body.hasAttribute('data-maid-sidebar-compact')) {
      body.toggleAttribute('data-maid-sidebar-compact', true)
    }
  }

  const syncSettingsAncestors = (): void => {
    const inSidebar = body.hasAttribute(PROJECTED_STATE_ATTRIBUTES.settingsInSidebar)
    const next = new Set<Element>()
    if (inSidebar) {
      const slot = document.querySelector(SETTINGS_SLOT_DIALOG_SELECTOR)?.closest("[data-slot='sidebar.settings']")
      let cursor = slot?.parentElement ?? null
      while (cursor !== null && cursor !== body) {
        next.add(cursor)
        if (cursor.matches("[class*='frame']")) break
        cursor = cursor.parentElement
      }
    }
    for (const el of taggedSettingsAncestors) {
      if (!next.has(el)) el.removeAttribute(SETTINGS_ANCESTOR_FLAG)
    }
    for (const el of next) {
      if (!taggedSettingsAncestors.has(el)) el.setAttribute(SETTINGS_ANCESTOR_FLAG, '')
    }
    taggedSettingsAncestors.clear()
    for (const el of next) taggedSettingsAncestors.add(el)
  }

  const syncConversationScrollState = (): void => {
    const scrolls = document.querySelectorAll<HTMLElement>('[data-conversation-scroll]')
    for (const scroll of scrolls) {
      const noFlow = scroll.querySelector('[data-chat-flow], [data-dsh-better-display]') === null
      if (scroll.hasAttribute(SCROLL_NO_FLOW_FLAG) !== noFlow) {
        scroll.toggleAttribute(SCROLL_NO_FLOW_FLAG, noFlow)
      }
      const hasOverlay = scroll.querySelector('[data-conversation-composer-overlay]') !== null
      if (scroll.hasAttribute(SCROLL_HAS_OVERLAY_FLAG) !== hasOverlay) {
        scroll.toggleAttribute(SCROLL_HAS_OVERLAY_FLAG, hasOverlay)
      }
    }
    const nextRails = new Set<Element>()
    for (const flow of document.querySelectorAll("[data-phase='active'] [data-chat-flow]")) {
      const parent = flow.parentElement?.parentElement
      const prev = parent?.previousElementSibling ?? null
      if (prev !== null && prev.closest("[data-phase='active']") !== null) {
        nextRails.add(prev)
      }
    }
    for (const el of document.querySelectorAll(`[${TURN_RAIL_FLAG}]`)) {
      if (!nextRails.has(el)) el.removeAttribute(TURN_RAIL_FLAG)
    }
    for (const el of nextRails) {
      if (!el.hasAttribute(TURN_RAIL_FLAG)) el.setAttribute(TURN_RAIL_FLAG, '')
    }
  }

  const syncProjectedState = (): void => {
    // A same-value attribute write is still a mutation record and still makes
    // every `body[...]`-prefixed rule re-match its whole subtree, so the
    // projection only writes the delta.
    const set = (attribute: string, active: boolean): void => {
      if (body.hasAttribute(attribute) !== active) body.toggleAttribute(attribute, active)
    }
    set(
      PROJECTED_STATE_ATTRIBUTES.activeConversation,
      document.querySelector(ACTIVE_CONVERSATION_SELECTOR) !== null,
    )
    const workspaceTabs = document.querySelector(WORKSPACE_SELECTOR)
    const workspaceHeader = workspaceTabs?.closest('header') ?? null
    set(PROJECTED_STATE_ATTRIBUTES.workspace, workspaceTabs !== null)
    if (workspaceHeader !== taggedWorkspaceHeader) {
      taggedWorkspaceHeader?.removeAttribute(WORKSPACE_HEADER_FLAG)
      workspaceHeader?.setAttribute(WORKSPACE_HEADER_FLAG, '')
      taggedWorkspaceHeader = workspaceHeader
    }
    set(
      PROJECTED_STATE_ATTRIBUTES.cordisPanelOpen,
      document.querySelector(CORDIS_PANEL_SELECTOR) !== null,
    )
    set(
      PROJECTED_STATE_ATTRIBUTES.settingsOpen,
      document.querySelector(SETTINGS_DIALOG_SELECTOR) !== null,
    )
    set(
      PROJECTED_STATE_ATTRIBUTES.settingsInSidebar,
      document.querySelector(SETTINGS_SLOT_DIALOG_SELECTOR) !== null,
    )
    syncSettingsAncestors()
    const portalMask = document.querySelector(SETTINGS_PORTAL_DIALOG_SELECTOR)?.parentElement ?? null
    const portalLayer = portalMask?.parentElement ?? null
    const overlay = portalMask !== null && portalLayer?.parentElement === body
      && portalLayer.hasAttribute(DOCUMENT_PORTAL_ATTRIBUTE)
      && portalMask.getAttribute('role') === 'presentation'
      ? portalMask
      : null
    if (overlay !== taggedSettingsOverlay) {
      taggedSettingsOverlay?.removeAttribute(SETTINGS_OVERLAY_ATTRIBUTE)
      overlay?.setAttribute(SETTINGS_OVERLAY_ATTRIBUTE, '')
      taggedSettingsOverlay = overlay
    }
  }

  let observedChatArea: HTMLElement | undefined

  const ensureResizeObserved = (): boolean => {
    if (!resizeObserver) return false
    let titlebarChanged = false
    const sidebar = document.querySelector<HTMLElement>(SIDEBAR_COLUMN_SELECTOR)
    if (sidebar !== observedSidebar) {
      if (observedSidebar) resizeObserver.unobserve(observedSidebar)
      observedSidebar = sidebar ?? undefined
      if (sidebar) resizeObserver.observe(sidebar)
      titlebarChanged = true
    }
    const chat = document.querySelector<HTMLElement>(CONVERSATION_COLUMN_SELECTOR)
    if (chat !== observedChatArea) {
      if (observedChatArea) resizeObserver.unobserve(observedChatArea)
      observedChatArea = chat ?? undefined
      if (chat) resizeObserver.observe(chat)
    }
    const titlebar = document.querySelector<HTMLElement>(TITLEBAR_SELECTOR)
    if (titlebar !== observedTitlebar) {
      if (observedTitlebar) resizeObserver.unobserve(observedTitlebar)
      observedTitlebar = titlebar ?? undefined
      cachedTitlebarHeight = undefined
      if (titlebar) resizeObserver.observe(titlebar)
      titlebarChanged = true
    }
    return titlebarChanged
  }

  /* rc.6 can mount its wide search and its outside-click listener during the
     rail button's own click. That same event then reaches document with the
     detached rail button as its target and immediately collapses the field.
     Re-enter the component through its wide search root after the slide has
     mounted; newer workspace builds already keep the wide field open, so the
     rail-only origin check makes this compatibility path inert there. */
  recoverRailSearchFocus = (event: MouseEvent): void => {
    const target = event.target instanceof Element
      ? event.target.closest<HTMLElement>("button[class*='searchButton']")
      : null
    const railSearch = target?.closest<HTMLElement>("[class*='search']")
    if (target === null || railSearch === null
      || railSearch.querySelector("input[class*='searchInput']") !== null) return

    if (railSearchFocusFrame !== undefined) cancelAnimationFrame(railSearchFocusFrame)
    const startedAt = performance.now()
    const recover = (): void => {
      railSearchFocusFrame = undefined
      const input = document.querySelector<HTMLInputElement>(
        `${SIDEBAR_COLUMN_SELECTOR} input[class*='searchInput']`,
      )
      const searchRoot = input?.closest<HTMLElement>("[class*='search']")
      if (input !== null && input !== undefined && searchRoot !== null && searchRoot !== undefined) {
        searchRoot.click()
        input.focus({ preventScroll: true })
        return
      }
      if (performance.now() - startedAt < 500) {
        railSearchFocusFrame = requestAnimationFrame(recover)
      }
    }
    railSearchFocusFrame = requestAnimationFrame(recover)
  }
  document.addEventListener('click', recoverRailSearchFocus)

  if (typeof ResizeObserver !== 'undefined') {
    resizeObserver = new ResizeObserver((entries) => {
      // Sidebar entries drive the ornament width; titlebar entries cache the
      // curtain boundary without synchronous layout reads; conversation-area
      // entries drive the layout lease so maid tracking re-tracks during pushes.
      for (const entry of entries) {
        if (entry.target === observedSidebar) {
          const width = entry.borderBoxSize?.[0]?.inlineSize ?? entry.contentRect.width
          applySidebarWidth(width)
        } else if (entry.target === observedTitlebar) {
          const height = entry.borderBoxSize?.[0]?.blockSize ?? entry.contentRect.height
          if (height > 0 && height !== cachedTitlebarHeight) {
            cachedTitlebarHeight = height
            setRuleProperty(titlebarRule, '--maid-titlebar-height', `${height}px`)
          }
        } else if (entry.target === observedChatArea) {
          handleViewportResize?.()
        }
      }
    })
  }

  const syncComposerMotion = (): void => {
    const phaseRoot = document.querySelector<HTMLElement>("[data-phase='hero'], [data-phase='active']")
    const next = phaseRoot?.dataset.phase
    if (next !== 'hero' && next !== 'active') return

    if (composerPhase !== undefined && composerPhase !== next) {
      body.dataset.maidComposerMotion = next === 'active' ? 'dock' : 'rise'
      if (composerMotionTimer !== undefined) clearTimeout(composerMotionTimer)
      composerMotionTimer = setTimeout(() => {
        delete body.dataset.maidComposerMotion
        composerMotionTimer = undefined
      }, 560)
    }
    composerPhase = next
  }

  /* Through DSH 0.1.7-rc.1 the settings mask is mounted inside a promoted
     sidebar descendant. Chrome can omit sibling composited layers from that
     backdrop sample, so seat a copy of the existing frame immediately before
     the mask while it is open. The rc.2 body portal samples the real frame
     directly; a viewport-anchored copy there would sit above the Windows
     caption offset and draw a second frame. */
  const syncSettingsBackdropFrame = (): void => {
    settingsNavigation.synchronize()
    const dialog = document.querySelector(SETTINGS_SLOT_DIALOG_SELECTOR)
    const mask = dialog?.parentElement?.querySelector<HTMLElement>(SETTINGS_MASK_SELECTOR) ?? null
    const overlay = mask?.parentElement
    if (overlay === undefined || overlay === null) {
      settingsBackdropFrame?.remove()
      return
    }

    if (settingsBackdropFrame === undefined) {
      settingsBackdropFrame = createSidebarCorners()
      settingsBackdropFrame.dataset.maidSettingsBackdropFrame = ''
      ownedNodes.add(settingsBackdropFrame)
    }
    if (settingsBackdropFrame.parentElement !== overlay) {
      overlay.insertBefore(settingsBackdropFrame, mask)
    }
  }

  const topTrim = document.createElement('div')
  topTrim.dataset.skinChrome = 'top-trim'
  topTrim.dataset.skinOwner = SKIN_OWNER
  topTrim.setAttribute('aria-hidden', 'true')
  const landingTrimLayer = document.createElement('div')
  landingTrimLayer.dataset.skinTrimLayer = 'landing'
  const workspaceTrimLayer = document.createElement('div')
  workspaceTrimLayer.dataset.skinTrimLayer = 'workspace'
  topTrim.append(landingTrimLayer, workspaceTrimLayer)
  ownedNodes.add(topTrim)

  const bottomTrim = document.createElement('div')
  bottomTrim.dataset.skinChrome = 'bottom-trim'
  bottomTrim.dataset.skinOwner = SKIN_OWNER
  bottomTrim.setAttribute('aria-hidden', 'true')
  ownedNodes.add(bottomTrim)

  const syncShellKind = (): void => {
    if (hasForeignRootLayout()) foreignShellLease.acquire()
    else foreignShellLease.release()
  }

  decorateTitlebarBrand(ownedNodes)
  decorateSidebar(ownedNodes, decoratedElements)
  decorateWorkspaceTree(decoratedElements)
  syncShellKind()
  ensureChatAreaStage(characterStage)
  ensureChatAreaChrome(decoratedElements, topTrim, bottomTrim)
  syncUnslottedLace(composerLaceRails, ownedNodes)
  ensureResizeObserved()
  measureTitlebarHeight()
  if (resizeObserver === undefined) {
    const initialSidebar = document.querySelector<HTMLElement>(SIDEBAR_COLUMN_SELECTOR)
    if (initialSidebar) applySidebarWidth(initialSidebar.getBoundingClientRect().width)
  }
  syncComposerMotion()
  syncSettingsBackdropFrame()
  syncProjectedState()
  syncConversationScrollState()

  const syncSidebarDecorations = (): void => {
    decorateTitlebarBrand(ownedNodes)
    decorateSidebar(ownedNodes, decoratedElements)
    decorateWorkspaceTree(decoratedElements)
    ensureChatAreaStage(characterStage)
    ensureChatAreaChrome(decoratedElements, topTrim, bottomTrim)
    const boundaryChanged = ensureResizeObserved()
    if (boundaryChanged) syncTitlebarHeight?.()
    const sidebar = document.querySelector<HTMLElement>(SIDEBAR_COLUMN_SELECTOR)
    if (sidebar === null) clearSidebarWidth()
    else if (resizeObserver === undefined) applySidebarWidth(sidebar.getBoundingClientRect().width)
    syncSidebarCarriers()
  }

  const isSkinChrome = (node: Node): boolean => (
    node instanceof Element && node.getAttribute('data-skin-owner') === SKIN_OWNER
  )

  const nodeTouches = (node: Node, selector: string): boolean => (
    node instanceof Element && (node.matches(selector) || node.querySelector(selector) !== null)
  )
  const isConversationPhaseRoot = (element: Element | undefined): boolean => {
    if (!(element instanceof HTMLElement) || !element.hasAttribute('data-phase')) return false
    const scrollport = element.querySelector<HTMLElement>('[data-conversation-scroll]')
    return scrollport?.closest('[data-phase]') === element
  }
  const sidebarChromeSelector = `${SIDEBAR_COLUMN_SELECTOR}, [class*='titlebar']`
  // Embedded conversations have no phase root, so the card itself also counts.
  const composerSelector = "[data-phase='hero'], [data-phase='active'], [data-composer-card]"

  // ResizeObserver writes the animated width through CSSOM, so it never enters
  // this observer. Keep structural decoration in the MutationObserver checkpoint
  // before paint: delaying every change made the wide/rail hand-off visibly late.
  // Skin-owned insertions are ignored so decorating a React-owned node cannot
  // schedule a redundant whole-sidebar pass.
  observer = new MutationObserver((records) => {
    let sidebarStructureChanged = false
    let workspaceStateChanged = false
    let backdropChanged = false
    let composerChanged = false
    let chatStructureChanged = false
    let settingsStateChanged = false
    let projectedStateChanged = false
    let rootLayoutChanged = false
    for (const record of records) {
      const target = record.target instanceof Element ? record.target : undefined
      if (target?.closest(TERMINAL_SELECTOR) !== null) continue

      if (record.type === 'attributes') {
        if (record.attributeName === 'data-dsh-better-display') syncConversationScrollState()
        const conversationPhaseChanged = record.attributeName === 'data-phase'
          && isConversationPhaseRoot(target)
        if (record.attributeName === 'aria-expanded'
          && target !== undefined
          && target.closest("[data-slot='sidebar.settings']") !== null) {
          settingsStateChanged = true
          projectedStateChanged = true
        } else if ((record.attributeName === 'aria-expanded' || record.attributeName === 'aria-selected')
          && target !== undefined && target.closest(SIDEBAR_COLUMN_SELECTOR) !== null) {
          workspaceStateChanged = true
        } else if (record.attributeName === 'data-ds-dark-theme' && record.target === body) {
          backdropChanged = true
        } else if (conversationPhaseChanged) {
          composerChanged = true
        }
        if (conversationPhaseChanged
          || record.attributeName === 'data-cordis-panel'
          || record.attributeName === 'data-slot'
          || record.attributeName === 'role'
          || record.attributeName === 'data-chat-flow'
          || record.attributeName === 'data-dsh-better-display') {
          projectedStateChanged = true
        }
        continue
      }
      // Keep the host's viewport coordinates and React ownership even when
      // a streaming transcript creates a containing block or clips the row.
      for (const tip of record.addedNodes) {
        if (tip instanceof HTMLElement && tip.getAttribute('role') === 'tooltip'
          && tip.isConnected && typeof tip.showPopover === 'function'
          && tip.matches("[data-turn-tail] > [data-clock='end'] [data-side]:not([popover])")) {
          tip.setAttribute('data-maid-action-tip', '')
          tip.popover = 'manual'
          tip.showPopover()
        }
      }
      const appNodes = [...record.addedNodes, ...record.removedNodes]
        .filter(node => node instanceof Element && !isSkinChrome(node))
      // Only the root slot's own children decide which layout owns the page.
      if (!rootLayoutChanged && appNodes.length > 0
        && (target?.id === 'root' || target?.parentElement?.id === 'root')) {
        rootLayoutChanged = true
      }
      if (!sidebarStructureChanged && appNodes.length > 0
        && ((target !== undefined && target.closest(SIDEBAR_COLUMN_SELECTOR) !== null)
          || appNodes.some(node => nodeTouches(node, sidebarChromeSelector)))) {
        sidebarStructureChanged = true
      }
      if (!composerChanged && appNodes.length > 0
        && ((target !== undefined && target.closest(composerSelector) !== null)
          || appNodes.some(node => nodeTouches(node, composerSelector)))) {
        composerChanged = true
      }
      if (!chatStructureChanged && appNodes.length > 0
        && ((target !== undefined && target.closest(CONVERSATION_COLUMN_SELECTOR) !== null)
          || appNodes.some(node => nodeTouches(node, CONVERSATION_COLUMN_SELECTOR)))) {
        chatStructureChanged = true
      }
      // The settings mask is owned by the settings slot (rc.1) or by a
      // document portal layer. Chat subtree replacements cannot change it and
      // must not scan their descendants for mask classes. The settings root
      // adds its layer on open and removes it, possibly already emptied, on
      // close, so a layer entering or leaving the body is enough to resync.
      if (!settingsStateChanged && appNodes.length > 0 && target !== undefined
        && (target.closest(SETTINGS_OWNER_SELECTOR) !== null
          || (target === body && appNodes.some(node => (node as Element)
            .hasAttribute(DOCUMENT_PORTAL_ATTRIBUTE))))) {
        settingsStateChanged = true
      }
      if (!projectedStateChanged && appNodes.length > 0 && (appNodes.some(node => nodeTouches(node, PROJECTED_STATE_SELECTOR))
        || target?.matches("header, [data-slot='main'], [data-slot='sidebar.settings']") === true)) {
        projectedStateChanged = true
      }
    }
    if (rootLayoutChanged) syncShellKind()
    if (projectedStateChanged || settingsStateChanged) syncProjectedState()
    if (!sidebarStructureChanged && settingsStateChanged) syncSidebarCarriers()
    if (sidebarStructureChanged) syncSidebarDecorations()
    else if (workspaceStateChanged) decorateWorkspaceTree(decoratedElements)
    if (!sidebarStructureChanged && chatStructureChanged) {
      ensureChatAreaStage(characterStage)
      ensureChatAreaChrome(decoratedElements, topTrim, bottomTrim)
      ensureResizeObserved()
    }
    if (chatStructureChanged || projectedStateChanged || composerChanged) {
      const onlyInsideFlow = !projectedStateChanged && records.every(record => {
        if (record.type === 'attributes') return false
        const target = record.target instanceof Element ? record.target : null
        return target !== null && target.closest('[data-chat-flow]') !== null
      })
      if (!onlyInsideFlow) syncConversationScrollState()
    }
    if (backdropChanged) syncBackdrop()
    if (composerChanged) {
      // Typing and re-rendering a menu leave the card and its anchor intact.
      if (records.some(record => record.type === 'childList' && (
        record.target instanceof Element && record.target.hasAttribute('data-composer-card')
        || [...record.addedNodes, ...record.removedNodes].some(node => nodeTouches(node, '[data-composer-card]'))
      ))) syncUnslottedLace(composerLaceRails, ownedNodes)
      syncComposerMotion()
    }
    if (settingsStateChanged || projectedStateChanged) syncSettingsBackdropFrame()
  })
  observer.observe(body, {
    attributes: true,
    attributeFilter: [
      'aria-expanded',
      'aria-selected',
      'data-cordis-panel',
      'data-chat-flow',
      'data-ds-dark-theme',
      'data-dsh-better-display',
      'data-phase',
      'data-slot',
      'role',
    ],
    childList: true,
    subtree: true,
  })

  syncSidebarCarriers()
  installMaidPageIcons(ctx)
  installMaidPlatformCaption(ctx, body)

  document.title = SKIN_TITLE
}
