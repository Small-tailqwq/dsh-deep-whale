import { useLayoutEffect, useRef, useState, useSyncExternalStore, type ReactNode } from 'react'
import { HEADLINE_SLOT as SLOT } from '../../../shared/skin-slots.mts'
import { HEADLINE_TYPEWRITER_ATTRIBUTE, observeOrcaFeature, orcaFeatureEnabled } from './customization.ts'
import { installOrcaHeadlineTypewriter, playHeadline } from './headline-typewriter.ts'

type Props = { children?: ReactNode }
type Dispose = () => void

export interface HeadlineSlots {
  inject(name: typeof SLOT, setup: () => Dispose): Dispose
  register(options: { name: typeof SLOT, id: string, order: number }, component: typeof OrcaHeadline): Dispose
}

const subscribe = (notify: () => void) => observeOrcaFeature(document, [HEADLINE_TYPEWRITER_ATTRIBUTE], notify)
const enabled = () => orcaFeatureEnabled(document, HEADLINE_TYPEWRITER_ATTRIBUTE)

function OrcaHeadline({ children }: Props) {
  const active = useSyncExternalStore(subscribe, enabled)
  const source = useRef<HTMLSpanElement>(null)
  const [text, setText] = useState('')
  useLayoutEffect(() => {
    if (!active) return
    // The HOC receives a React subtree, not a string. Let the host render
    // its localized title or greeting once and observe only that source.
    const node = source.current!
    let original: string | undefined
    let cancel: Dispose | undefined
    const sync = () => {
      const next = node.textContent ?? ''
      if (next === original) return
      original = next
      cancel?.()
      cancel = playHeadline(node.ownerDocument, next, setText)
    }
    const observer = new MutationObserver(sync)
    observer.observe(node, { childList: true, characterData: true, subtree: true })
    sync()
    return () => {
      observer.disconnect()
      cancel?.()
    }
  }, [active])
  // Keep the account layer mounted across toggles so its greeting stays stable.
  return <>
    <span hidden={active} ref={source}>{children}</span>
    {active && <span data-orca-headline-typewriter="">{text}</span>}
  </>
}

export function installHeadlineSlot(body: HTMLElement, slots: HeadlineSlots): Dispose {
  let legacy: Dispose | undefined
  let declared = false
  const unsubscribe = slots.inject(SLOT, () => {
    // Once the host declares this slot, its lifecycle owns all subsequent
    // mounts. Embedded and explicitly titled conversations stay untouched.
    declared = true
    legacy?.()
    legacy = undefined
    return slots.register({ name: SLOT, id: 'orca-link-headline', order: -100 }, OrcaHeadline)
  })
  if (!declared) legacy = installOrcaHeadlineTypewriter(body)
  return () => {
    unsubscribe()
    legacy?.()
  }
}
