/**
 * Find the turn-navigation wrapper for a transcript (`[data-chat-flow]`).
 *
 * The host renders `rail?, [data-chat-aside], root > scroll > flow` inside one
 * chat frame. The rail mounts late and only for two or more turns, and the
 * aside layer sits between it and the root, so the root's adjacent sibling is
 * not the rail: look back for the sibling that owns the navigation itself.
 */
export function findTurnRail(flow: Element): Element | null {
  let candidate = flow.parentElement?.parentElement?.previousElementSibling ?? null
  while (candidate !== null) {
    if (!candidate.hasAttribute('data-chat-aside')
      && [...candidate.children].some(child => child.localName === 'nav')) return candidate
    candidate = candidate.previousElementSibling
  }
  return null
}
