/**
 * A session activation may leave the drawer open. Recheck on the next frame
 * before touching its toggle, since selectPanel can already have closed it.
 * The host owns the drawer mask and any nested dialog.
 *
 * The overlay is the host's own mode, not a width this module guesses. The
 * layout marks the frame with `data-sidebar-drawer` exactly while it runs the
 * column as an overlay; between `SIDEBAR_DRAWER_BREAKPOINT` and
 * `SIDEBAR_AUTO_COLLAPSE` the expanded column is docked inline with no scrim,
 * and dismissing it there would swallow the tap that was meant for the
 * conversation.
 */
const DRAWER_FRAME_SELECTOR = '[data-sidebar-drawer]:not([data-sidebar-collapsed])'
const SIDEBAR_COLUMN_SELECTOR = "[class*='sidebarCol']"
const SESSION_ROW_SELECTOR = '[data-maid-session-row], [role="treeitem"][class*="sessionRow"]'
const ROW_AFFORDANCE_SELECTOR = '[role="menu"], [role="dialog"]:not([data-shortcut-modal="sidebar"]), input, textarea, [aria-haspopup]'
/** Popups own the tap that dismisses them, so the drawer waits its turn. */
const OPEN_POPUP_SELECTOR = [
  '[role="menu"]',
  '[role="listbox"]',
  '[role="dialog"]',
  '[aria-modal="true"]',
  '[data-radix-popper-content-wrapper]',
  '[data-floating-ui-portal]',
].join(',')
/** The host's resize handle is a drag, not a dismissal. */
const DRAG_HANDLE_SELECTOR = "[class*='handle']"
/** How long a dismissing pointer keeps swallowing the click it produced. */
const SWALLOW_WINDOW_MS = 400

/**
 * Close the narrow sidebar when a session row (or the sidebar's New Session
 * button) is activated, and when a tap lands outside the open drawer.
 * @param body - skin owning element (document.body); supplies the document and view.
 * @returns disposer removing the listeners installed here.
 */
export function installMaidMobileDrawerAutoClose(body: HTMLElement): () => void {
  const doc = body.ownerDocument
  const view = doc.defaultView
  if (view === null) return () => {}
  let pendingFrame: number | null = null
  let swallowTimer: ReturnType<typeof setTimeout> | null = null

  const drawerOpen = (): boolean => doc.querySelector(DRAWER_FRAME_SELECTOR) !== null
    && (doc.querySelector(SIDEBAR_COLUMN_SELECTOR)?.getBoundingClientRect().width ?? 0) > 0

  const closeDrawer = (): void => {
    if (!drawerOpen()) return
    doc.querySelector(SIDEBAR_COLUMN_SELECTOR)
      ?.querySelector<HTMLElement>('button[data-sidebar-toggle]')
      ?.click()
  }

  /** Gestures that keep the drawer open: its own chrome, a popup, a drag handle. */
  const ownsGesture = (target: Element): boolean => target.closest(SIDEBAR_COLUMN_SELECTOR) !== null
    || target.closest(ROW_AFFORDANCE_SELECTOR) !== null
    || target.closest(DRAG_HANDLE_SELECTOR) !== null
    || doc.querySelector(OPEN_POPUP_SELECTOR) !== null

  /** Dismiss the drawer for a gesture outside it; true when it was open to close. */
  const dismissOutside = (target: Element): boolean => {
    if (!drawerOpen() || ownsGesture(target)) return false
    closeDrawer()
    return true
  }

  const armSwallow = (): void => {
    if (swallowTimer !== null) clearTimeout(swallowTimer)
    swallowTimer = setTimeout(() => { swallowTimer = null }, SWALLOW_WINDOW_MS)
  }

  const releaseSwallow = (): boolean => {
    if (swallowTimer === null) return false
    clearTimeout(swallowTimer)
    swallowTimer = null
    return true
  }

  const onPointerDown = (event: PointerEvent): void => {
    // Secondary buttons and extra touches during a pinch are not dismissals.
    if (event.isPrimary === false || event.button > 0) return
    // A new gesture must not inherit suppression from a dismissal with no click.
    releaseSwallow()
    const target = event.target
    if (!(target instanceof Element) || !dismissOutside(target)) return
    armSwallow()
  }

  const onPointerCancel = (event: PointerEvent): void => {
    if (event.isPrimary !== false) releaseSwallow()
  }

  const onMouseDown = (event: MouseEvent): void => {
    // Cancelling the default focus keeps a dismissing tap from raising the phone
    // keyboard on the composer behind the drawer.
    if (swallowTimer !== null) event.preventDefault()
  }

  const onClick = (event: MouseEvent): void => {
    const target = event.target
    if (!(target instanceof Element)) return

    // The pointerdown that dismissed the drawer already did the work: swallow the
    // click it produced so it cannot activate the control behind the overlay.
    if (releaseSwallow()) {
      event.preventDefault()
      event.stopPropagation()
      return
    }

    // Synthetic clicks (no pointerdown) still dismiss; for a real pointer the
    // drawer is already closed by now, so this is a no-op.
    if (drawerOpen() && dismissOutside(target)) return

    // Row-internal affordances (overflow menu, inline rename, popovers) own the
    // gesture and keep the drawer open.
    if (target.closest(ROW_AFFORDANCE_SELECTOR) !== null) return
    const row = target.closest(SESSION_ROW_SELECTOR)
    const newSession = target.closest<HTMLElement>("button[class*='newSession']")
    if (row === null && newSession === null) return
    if (target.closest(SIDEBAR_COLUMN_SELECTOR) === null) return
    // A row carries a nested "Session actions" control that has no aria-haspopup,
    // so it is recognised structurally instead.
    const control = target.closest('button, [role="button"], a')
    if (control !== null && row !== null && control !== row && row.contains(control)) return
    if (!drawerOpen() || pendingFrame !== null) return
    // Let the host apply the selection first, then close the overlay.
    pendingFrame = view.requestAnimationFrame(() => {
      pendingFrame = null
      closeDrawer()
    })
  }

  doc.addEventListener('pointerdown', onPointerDown, true)
  doc.addEventListener('pointercancel', onPointerCancel, true)
  doc.addEventListener('mousedown', onMouseDown, true)
  doc.addEventListener('click', onClick, true)
  return () => {
    doc.removeEventListener('pointerdown', onPointerDown, true)
    doc.removeEventListener('pointercancel', onPointerCancel, true)
    doc.removeEventListener('mousedown', onMouseDown, true)
    doc.removeEventListener('click', onClick, true)
    if (pendingFrame !== null) view.cancelAnimationFrame(pendingFrame)
    pendingFrame = null
    releaseSwallow()
  }
}
