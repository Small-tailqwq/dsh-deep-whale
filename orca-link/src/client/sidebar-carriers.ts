/**
 * The sidebar releases a layer of its own chrome around a tooltip, a modal
 * dialog or a cordis panel that mounts inside it. CSS can only reach that
 * *ancestor* through `:has()`, which cannot be fast-rejected: every style pass
 * evaluated it on every element in the document (186k attempts over six panel
 * toggles; the tooltip probe alone cost 87ms). The client tags the few
 * carriers instead, and the stylesheet matches the tag.
 */
export const ORCA_CARRIER_MARKS = {
  tooltip: 'data-orca-tooltip-carrier',
  tooltipRoot: 'data-orca-tooltip-root',
  dialogRoot: 'data-orca-dialog-root',
  dialog: 'data-orca-dialog-carrier',
  cordis: 'data-orca-cordis-carrier',
} as const

const SIDEBAR_ROOT_SELECTOR = "[data-slot='sidebar'] > :first-child"
const TOOLTIP_SELECTOR = "[role='tooltip']"
const DIALOG_SELECTOR = "dialog, [role='dialog'], [role='alertdialog']"
const CORDIS_PANEL_SELECTOR = '[data-cordis-panel]'

/** Keep handles to marked nodes since the host can detach a whole sidebar at once. */
export function createOrcaSidebarCarriers(root: ParentNode) {
  const owned = new Map<Element, Set<string>>()
  const reconcile = (wanted: Map<Element, Set<string>>) => {
    for (const [element, attributes] of owned) {
      for (const name of attributes) {
        if (wanted.get(element)?.has(name)) continue
        if (element.getAttribute(name) === '') element.removeAttribute(name)
        attributes.delete(name)
      }
      if (!attributes.size) owned.delete(element)
    }
    for (const [element, attributes] of wanted) {
      for (const name of attributes) {
        if (element.hasAttribute(name)) continue
        const marks = owned.get(element) ?? new Set<string>()
        owned.set(element, marks.add(name))
        element.setAttribute(name, '')
      }
    }
  }

  const synchronize = () => {
    const wanted = new Map<Element, Set<string>>()
    const mark = (element: Element, attribute: string, selector: string) => {
      if (!element.querySelector(selector)) return
      const marks = wanted.get(element) ?? new Set<string>()
      wanted.set(element, marks.add(attribute))
    }
    for (const pane of root.querySelectorAll(SIDEBAR_ROOT_SELECTOR)) {
      mark(pane, ORCA_CARRIER_MARKS.tooltipRoot, TOOLTIP_SELECTOR)
      mark(pane, ORCA_CARRIER_MARKS.dialogRoot, DIALOG_SELECTOR)
      for (const child of pane.children) {
        mark(child, ORCA_CARRIER_MARKS.tooltip, TOOLTIP_SELECTOR)
        mark(child, ORCA_CARRIER_MARKS.dialog, DIALOG_SELECTOR)
        mark(child, ORCA_CARRIER_MARKS.cordis, CORDIS_PANEL_SELECTOR)
      }
    }
    reconcile(wanted)
  }
  return { synchronize, dispose: () => reconcile(new Map()) }
}
