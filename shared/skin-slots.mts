/** Slot names shared by both client bundles and the host compatibility check. */
export const HEADLINE_SLOT = 'conversation.hero.headline'
export const INPUT_OVERLAY_SLOT = 'conversation.input.overlay'
export const FRAME_SLOT = 'conversation.hero.frame'
export const BRAND_MARK_SLOT = 'sidebar.brand.mark'
export const BRAND_NAME_SLOT = 'sidebar.brand.name'
export const SESSION_ACTION_SLOT = 'sidebar.session.action'

type Dispose = () => void
type Ordered = typeof INPUT_OVERLAY_SLOT | typeof HEADLINE_SLOT | typeof FRAME_SLOT | typeof SESSION_ACTION_SLOT
type Single = typeof BRAND_MARK_SLOT | typeof BRAND_NAME_SLOT

/** The renderer owns the registration and repeats it when its owner remounts. */
export interface SkinSlots {
  inject(name: Ordered | Single, setup: () => Dispose): Dispose
  register(options: { name: Ordered, id: string, order?: number } | { name: Single, priority: number }, component: unknown): Dispose
}
