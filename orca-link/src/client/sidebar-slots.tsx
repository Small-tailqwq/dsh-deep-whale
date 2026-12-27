import { useLayoutEffect, useRef, useSyncExternalStore, type ReactNode } from 'react'
import { BRAND_MARK_SLOT, BRAND_NAME_SLOT, SESSION_ACTION_SLOT, type SkinSlots } from '../../../shared/skin-slots.mts'
import { STATUS_LABELS } from './link-status.ts'
import { installOrcaStatusCharacter, readLinkStatus } from './status-character.ts'
import css from './orca-link.module.css'

function DshWordmark() {
  return <svg className={css.dshWordmark} data-orca-link-wordmark="" data-skin-chrome="wordmark" viewBox="0 0 180 44" aria-hidden="true">
    <path fillRule="evenodd" clipRule="evenodd" d="M4 5H44L57 17V28L44 39H4V5ZM16 14V30H40L46 25V20L40 14H16Z" fill="currentColor" />
    <path d="M70 5H119L110 14H80L76 18H108L118 27L106 39H59L68 30H101L105 26H72L62 17L70 5Z" fill="currentColor" />
    <path d="M125 5H137V18H163V5H175V39H163V27H137V39H125V5Z" fill="currentColor" />
  </svg>
}

function subscribe(notify: () => void) {
  const observer = new MutationObserver(notify)
  observer.observe(document.body, { attributes: true, attributeFilter: ['data-orca-link-status'] })
  return () => observer.disconnect()
}

function LinkSignal() {
  const status = useSyncExternalStore(subscribe, () => readLinkStatus(document.body))
  return <span className={css.signalChip} data-orca-link-signal="" data-orca-link-status={status} data-skin-chrome="signal" aria-hidden="true">
    <span className={css.signalDot} />
    <span className={css.signalChipLabel} data-orca-link-signal-label="">{STATUS_LABELS[status]}</span>
  </span>
}

function SessionStage({ children }: { children?: ReactNode }) {
  const anchor = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => installOrcaStatusCharacter(anchor.current!, {
    character: css.statusCharacter,
    characterBubble: css.statusCharacterBubble,
    characterFrame: css.statusCharacterFrame,
    characterSprite: css.statusCharacterSprite,
  }), [])
  return <>
    {children}
    <div ref={anchor} data-orca-stage-anchor="" style={{ display: 'contents' }} />
  </>
}

export function installSidebarSlots(slots: SkinSlots): void {
  // Override the default brand (0), leaving the higher-priority shared-session identity intact.
  slots.inject(BRAND_MARK_SLOT, () => slots.register({ name: BRAND_MARK_SLOT, priority: -1 }, DshWordmark))
  slots.inject(BRAND_NAME_SLOT, () => slots.register({ name: BRAND_NAME_SLOT, priority: -1 }, LinkSignal))
  // Keep the native action and its tooltip inside the other plugins' action layers.
  slots.inject(SESSION_ACTION_SLOT, () => slots.register({
    name: SESSION_ACTION_SLOT, id: 'orca-link-stage', order: 100,
  }, SessionStage))
}
