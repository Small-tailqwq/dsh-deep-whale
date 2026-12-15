import { useLayoutEffect, useRef, type ReactNode } from 'react'
import { FRAME_SLOT, type SkinSlots } from '../../../shared/skin-slots.mts'
import css from './orca-link.module.css'

/** Keep the background crossfade outside the scrollport, across session changes. */
function SceneFrame({ hero, children }: { hero: boolean, children?: ReactNode }) {
  const marker = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    const node = marker.current!
    if (node.closest("[data-conversation-variant='embedded']")) return
    const body = node.ownerDocument.body
    const original = body.dataset.orcaScene
    const scene = hero ? 'hero' : 'active'
    body.dataset.orcaScene = scene
    return () => {
      if (body.dataset.orcaScene !== scene) return
      if (original === undefined) delete body.dataset.orcaScene
      else body.dataset.orcaScene = original
    }
  }, [hero])

  return <>
    {children}
    <div ref={marker} hidden={!hero} className={css.standby} data-skin-chrome="standby" aria-hidden="true">
      {hero && <>
        <span className={css.standbyLine} />
        <span className={css.standbyCopy}>ORCA LINK STANDBY</span>
        <span className={css.standbyLine} />
      </>}
    </div>
  </>
}

export function installOrcaScene(slots: SkinSlots): void {
  slots.inject(FRAME_SLOT, () => slots.register({
    name: FRAME_SLOT, id: 'orca-link-scene', order: -100,
  }, SceneFrame))
}
