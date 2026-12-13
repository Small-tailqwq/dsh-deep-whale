const MORE_ATTRIBUTE = 'data-orca-settings-more'

/** The existing settings observer calls synchronize when the host replaces its navigation. */
export function createOrcaSettingsNavigation() {
  let active = true
  let nav: HTMLElement | null = null
  let list: HTMLElement | null = null
  let originalMore: string | null = null
  let writtenMore: string | null = null
  let resizeObserver: ResizeObserver | undefined

  const update = (): void => {
    if (!active || nav === null || list === null) return
    if (nav.getAttribute(MORE_ATTRIBUTE) !== writtenMore) return
    const more = list.scrollHeight - list.clientHeight - Math.max(0, list.scrollTop) > 1
    const next = more ? '' : null
    if (writtenMore === next) return
    writtenMore = next
    if (writtenMore === null) nav.removeAttribute(MORE_ATTRIBUTE)
    else nav.setAttribute(MORE_ATTRIBUTE, writtenMore)
  }

  const detach = (): void => {
    resizeObserver?.disconnect()
    resizeObserver = undefined
    list?.removeEventListener('scroll', update)
    if (nav !== null && nav.getAttribute(MORE_ATTRIBUTE) === writtenMore) {
      if (originalMore === null) nav.removeAttribute(MORE_ATTRIBUTE)
      else nav.setAttribute(MORE_ATTRIBUTE, originalMore)
    }
    nav = null
    list = null
  }

  const synchronize = (dialog: Element | null): void => {
    if (!active) return
    const nextNav = dialog?.querySelector<HTMLElement>(':scope > nav') ?? null
    const nextList = nextNav?.querySelector<HTMLElement>(':scope > :last-child') ?? null
    if (nav !== nextNav || list !== nextList) {
      detach()
      nav = nextNav
      list = nextList
      originalMore = nav?.getAttribute(MORE_ATTRIBUTE) ?? null
      writtenMore = originalMore
      if (list !== null) {
        try {
          list.addEventListener('scroll', update, { passive: true })
          if (typeof ResizeObserver !== 'undefined') {
            resizeObserver = new ResizeObserver(update)
            resizeObserver.observe(list)
          }
        } catch (error) {
          detach()
          throw error
        }
      }
    }
    update()
  }

  const dispose = (): void => {
    if (!active) return
    active = false
    detach()
  }
  return { synchronize, dispose }
}
