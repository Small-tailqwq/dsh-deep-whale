import { findTurnRail } from '../../../shared/turn-rail.ts'
import { hasMutationOutsideTranscript } from './mutation-filter.ts'

const TURN_RAIL_ATTRIBUTE = 'data-orca-turn-rail'

/**
 * Project `data-orca-turn-rail` onto the turn-navigation wrapper preceding the
 * transcript root so stylesheets can target it directly without a universal
 * `:has(+ * > * > [data-chat-flow])` probe on every DOM mutation.
 */
export function installOrcaTurnRailMark(body: HTMLElement): () => void {
  const originals = new Map<Element, string | null>()
  let active = true
  let scheduled = false

  const sync = (): void => {
    scheduled = false
    if (!active) return
    const next = new Set<Element>()
    for (const flow of body.querySelectorAll("[data-phase='active'] [data-chat-flow]")) {
      const root = flow.closest("[data-phase='active']")
      const rail = findTurnRail(flow)
      if (root && rail && root.contains(rail)) next.add(rail)
    }
    for (const [el, original] of originals) {
      if (next.has(el)) continue
      if (el.getAttribute(TURN_RAIL_ATTRIBUTE) === '') {
        if (original === null) el.removeAttribute(TURN_RAIL_ATTRIBUTE)
        else el.setAttribute(TURN_RAIL_ATTRIBUTE, original)
      }
      originals.delete(el)
    }
    for (const el of next) {
      if (!originals.has(el)) originals.set(el, el.getAttribute(TURN_RAIL_ATTRIBUTE))
      if (el.getAttribute(TURN_RAIL_ATTRIBUTE) !== '') el.setAttribute(TURN_RAIL_ATTRIBUTE, '')
    }
  }

  const observer = new MutationObserver((records) => {
    if (scheduled || !hasMutationOutsideTranscript(records)) return
    scheduled = true
    queueMicrotask(sync)
  })

  const dispose = (): void => {
    active = false
    observer.disconnect()
    for (const [el, original] of originals) {
      if (el.getAttribute(TURN_RAIL_ATTRIBUTE) === '') {
        if (original === null) el.removeAttribute(TURN_RAIL_ATTRIBUTE)
        else el.setAttribute(TURN_RAIL_ATTRIBUTE, original)
      }
    }
    originals.clear()
  }

  try {
    observer.observe(body, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['data-phase'],
    })
    sync()
  } catch (error) {
    dispose()
    throw error
  }
  return dispose
}
