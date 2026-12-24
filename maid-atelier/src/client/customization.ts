import {
  exposeSkinCustomization,
  SKIN_CUSTOMIZATION_PROTOCOL,
  SkinAttributeProjector,
  type SkinCustomizationState,
  type SkinSettingValue,
} from '../../../skin-manager/src/protocol.ts'
import { matchesMobile } from './mobile-viewport.ts'
import type { ShippedCustomization } from '../../../shared/shipped-customization.ts'

const ATTR_ART = 'data-dsh-whale-maid-art'
const ATTR_FONT = 'data-dsh-whale-maid-font'
const ATTR_WORKSPACE_FONT = 'data-dsh-whale-maid-workspace-font'
const ATTR_MODEL_EXIT = 'data-dsh-whale-maid-model-exit'
const ATTR_MODEL = 'data-dsh-whale-model'
const ATTR_FLASH_GLASSES = 'data-dsh-whale-maid-flash-glasses'
const ATTR_COMPOSER_MODE = 'data-maid-composer-mode'
const ATTR_COMPOSER_EMBEDDED = 'data-maid-composer-embedded'
const ATTR_PLAIN_PROCESS = 'data-maid-plain-process'
const ATTR_SIDEBAR_LACE = 'data-maid-sidebar-lace'
/** Written on body by character-fit.ts while the pair does not fit side by side. */
const ATTR_CROWDED = 'data-maid-figures-crowded'
const MODEL_TRIGGER = "[data-composer-card] button[aria-haspopup='menu']"
const MODEL_LABEL = "[data-composer-card] [data-slot='conversation.input.model.label']"

const COMPOSER_MODES = new Set(['persistent', 'scroll', 'bottom', 'capsule'])

// Keep the original banner height unless the user chooses a compact layout.
const WORKSPACE_ROW_HEIGHT_DEFAULT = 54
const WORKSPACE_ROW_HEIGHT_MIN = 22
const WORKSPACE_ROW_HEIGHT_MAX = 54
const WORKSPACE_ROW_HEIGHT_PROPERTY = '--maid-workspace-row-height'

/** Restore the original inline value and priority only while this writer owns it. */
class SkinPropertyProjector {
  private readonly originals = new Map<string, { value: string, priority: string }>()
  private readonly owned = new Map<string, string>()

  constructor(private readonly root: HTMLElement = document.documentElement) {}

  set(name: string, value: string): void {
    if (!this.originals.has(name)) {
      this.originals.set(name, {
        value: this.root.style.getPropertyValue(name),
        priority: this.root.style.getPropertyPriority(name),
      })
    }
    this.root.style.setProperty(name, value)
    this.owned.set(name, value)
  }

  release(): void {
    for (const [name, original] of this.originals) {
      if (this.root.style.getPropertyValue(name) === this.owned.get(name)
        && this.root.style.getPropertyPriority(name) === '') {
        if (original.value === '') this.root.style.removeProperty(name)
        else this.root.style.setProperty(name, original.value, original.priority)
      }
    }
    this.originals.clear()
    this.owned.clear()
  }
}

function workspaceRowHeight(value: SkinSettingValue | undefined): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) return WORKSPACE_ROW_HEIGHT_DEFAULT
  return Math.min(WORKSPACE_ROW_HEIGHT_MAX, Math.max(WORKSPACE_ROW_HEIGHT_MIN, Math.round(value)))
}

function sceneBrightness(value: SkinSettingValue | undefined): string {
  const percent = typeof value === 'number' && Number.isFinite(value) ? value : 80
  return String(Math.min(100, Math.max(60, percent)) / 100)
}

/**
 * The lineup is DeepSeek Flash and DeepSeek Pro, so the display name only
 * decides which side the artwork sits on. Both families carry vision, so the
 * glasses artwork is a separate switch (`flashGlasses`), not a `vision` match.
 */
export function modelFamily(name: string): 'pro' | 'flash' | null {
  const compact = name.toLowerCase().replace(/[^a-z0-9]/g, '')
  if (!compact.includes('deepseek')) return null
  if (compact.includes('pro')) return 'pro'
  if (compact.includes('flash')) return 'flash'
  return null
}

/** Expose controls and keep every resulting DOM mutation skin-owned. */
export function installMaidCustomization(root: HTMLElement = document.documentElement): () => void {
  const projector = new SkinAttributeProjector(root)
  const properties = new SkinPropertyProjector(root)
  let observer: MutationObserver | undefined
  let frame: number | undefined
  let activeState: SkinCustomizationState | null = null
  let mobile = matchesMobile(window)
  let shown: 'pro' | 'flash' | undefined
  /** The maid drawn for the current stretch of non-DeepSeek models. */
  let drawn: 'pro' | 'flash' | undefined

  const synchronizeModel = (): void => {
    let family: ReturnType<typeof modelFamily> = null
    for (const trigger of document.querySelectorAll<HTMLElement>(MODEL_TRIGGER)) {
      family = modelFamily(`${trigger.title} ${trigger.getAttribute('aria-label') ?? ''} ${trigger.textContent ?? ''}`)
      if (family !== null) break
    }
    if (family !== null) {
      drawn = undefined
      shown = family
    } else if (document.querySelector(MODEL_LABEL)?.textContent?.trim()) {
      drawn ??= Math.random() < 0.5 ? 'pro' : 'flash'
      shown = drawn
    }
    // Without a model on screen (another page, a remount) the last maid stays.
    if (shown === undefined) projector.unset(ATTR_MODEL)
    else projector.set(ATTR_MODEL, shown)
    const glasses = activeState?.values.flashGlasses === true && shown === 'flash' && drawn === undefined
    projector.set(ATTR_FLASH_GLASSES, glasses ? 'on' : 'off')
  }

  const scheduleModelSync = (): void => {
    if (frame !== undefined) return
    frame = requestAnimationFrame(() => {
      frame = undefined
      synchronizeModel()
    })
  }

  const startModelObserver = (): void => {
    if (observer !== undefined) return
    observer = new MutationObserver(records => {
      if (records.some(record => {
        const element = record.target instanceof Element ? record.target : undefined
        if (record.type === 'childList' && element?.closest('[data-composer-input]')) return false
        if (record.type === 'attributes') return element?.matches("button[aria-haspopup='menu']") === true
        if (element?.closest("[data-composer-card] button[aria-haspopup='menu']")) return true
        return [...record.addedNodes, ...record.removedNodes].some(node => (
          node instanceof Element
          && (node.matches("[data-composer-card], button[aria-haspopup='menu']")
            || node.querySelector("[data-composer-card], button[aria-haspopup='menu']"))
        ))
      })) scheduleModelSync()
    })
    observer.observe(document.body, {
      attributes: true,
      attributeFilter: ['aria-label', 'title'],
      childList: true,
      subtree: true,
    })
  }

  const stopModelObserver = (): void => {
    observer?.disconnect()
    observer = undefined
    if (frame !== undefined) cancelAnimationFrame(frame)
    frame = undefined
    shown = undefined
    projector.release(ATTR_MODEL)
    projector.set(ATTR_FLASH_GLASSES, 'off')
  }

  // Phones and columns too narrow for the pair always show one maid; the
  // switch asks for that at every width. The model matters only then, or while
  // the glasses are in play.
  const synchronizeModelMode = (): void => {
    if (activeState === null) return
    const { artwork, modelExit, flashGlasses } = activeState.values
    const single = mobile || modelExit === true
    projector.set(ATTR_MODEL_EXIT, single ? 'enabled' : 'disabled')
    const crowded = document.body.hasAttribute(ATTR_CROWDED)
    if (artwork === true && (single || crowded || flashGlasses === true)) {
      startModelObserver()
      synchronizeModel()
    } else stopModelObserver()
  }
  const crowdedObserver = new MutationObserver(synchronizeModelMode)

  const onResize = (): void => {
    const nextMobile = matchesMobile(window)
    if (mobile === nextMobile) return
    mobile = nextMobile
    synchronizeModelMode()
  }

  const apply = (state: SkinCustomizationState | null): void => {
    if (state === null) {
      window.removeEventListener('resize', onResize)
      crowdedObserver.disconnect()
      activeState = null
      stopModelObserver()
      projector.release()
      properties.release()
      return
    }
    if (activeState === null) {
      window.addEventListener('resize', onResize)
      crowdedObserver.observe(document.body, { attributes: true, attributeFilter: [ATTR_CROWDED] })
    }
    activeState = state
    mobile = matchesMobile(window)
    const artwork = state.values.artwork === true
    const scheduleVisible = state.visibility.sfwMode !== false
    projector.set(ATTR_ART, artwork && scheduleVisible ? 'visible' : 'hidden')
    projector.set(ATTR_FONT, state.values.font === 'serif' ? 'serif' : 'system')
    projector.set(ATTR_WORKSPACE_FONT, state.values.workspaceFont === 'system' ? 'system' : 'serif')
    synchronizeModelMode()
    const composer = state.values.composerVisibility
    projector.set(ATTR_COMPOSER_MODE, typeof composer === 'string' && COMPOSER_MODES.has(composer) ? composer : 'persistent')
    projector.set(ATTR_COMPOSER_EMBEDDED, state.values.composerEmbedded === true ? 'on' : 'off')
    properties.set(WORKSPACE_ROW_HEIGHT_PROPERTY, `${workspaceRowHeight(state.values.workspaceRowHeight)}px`)
    properties.set('--maid-scene-brightness-light', sceneBrightness(state.values.sceneBrightnessLight))
    projector.set(ATTR_PLAIN_PROCESS, state.values.plainProcess === true ? 'on' : 'off')
    projector.set(ATTR_SIDEBAR_LACE, state.values.sidebarLace === false ? 'off' : 'on')
  }

  return exposeSkinCustomization({
    protocol: SKIN_CUSTOMIZATION_PROTOCOL,
    skinId: 'maid-atelier',
    title: '深海女仆工坊',
    titleEn: 'Abyssal Maid Atelier',
    groups: [
      { key: 'artwork', label: '立绘', labelEn: 'Artwork' },
      { key: 'appearance', label: '外观', labelEn: 'Appearance' },
      { key: 'sidebar', label: '侧栏', labelEn: 'Sidebar' },
      { key: 'composer', label: '输入框', labelEn: 'Composer' },
    ],
    settings: [
      {
        key: 'artwork',
        group: 'artwork',
        type: 'boolean',
        label: '显示女仆立绘',
        labelEn: 'Show the maid artwork',
        defaultValue: true,
      },
      {
        key: 'modelExit',
        group: 'artwork',
        type: 'boolean',
        label: '只显示所选模型的女仆',
        labelEn: 'Only the maid for the selected model',
        description: '宽度放不下两位时始终如此。',
        descriptionEn: 'Always the case when there is no room for both.',
        defaultValue: false,
        visibleWhen: { key: 'artwork', values: [true] },
      },
      {
        key: 'flashGlasses',
        group: 'artwork',
        type: 'boolean',
        label: '🧐',
        labelEn: '🧐',
        defaultValue: false,
        visibleWhen: { key: 'artwork', values: [true] },
      },
      {
        key: 'sfwMode',
        group: 'artwork',
        type: 'visibility-schedule',
        label: '定时隐藏立绘',
        labelEn: 'Hide the artwork on a schedule',
        defaultValue: { enabled: false, outside: 'visible', ranges: [] },
        visibleWhen: { key: 'artwork', values: [true] },
      },
      {
        key: 'sceneBrightnessLight',
        group: 'appearance',
        type: 'range',
        label: '浅色背景亮度',
        labelEn: 'Light background brightness',
        defaultValue: 80,
        min: 60,
        max: 100,
        step: 1,
        unit: '%',
      },
      {
        key: 'plainProcess',
        group: 'appearance',
        type: 'boolean',
        label: '简洁过程行',
        labelEn: 'Plain process rows',
        description: '浅色主题下去掉过程行的底色。',
        descriptionEn: 'Drop the process row background in the light theme.',
        defaultValue: false,
      },
      {
        key: 'font',
        group: 'appearance',
        type: 'select',
        label: '对话字体',
        labelEn: 'Conversation font',
        defaultValue: 'system',
        options: [
          { value: 'system', label: '系统无衬线', labelEn: 'System sans' },
          { value: 'serif', label: 'Georgia 衬线', labelEn: 'Georgia serif' },
        ],
      },
      {
        key: 'sidebarLace',
        group: 'sidebar',
        type: 'boolean',
        label: '侧栏花边',
        labelEn: 'Sidebar lace',
        description: '侧栏底部的 U 形花边和列表渐隐。',
        descriptionEn: 'The U-shaped lace and list fade at the bottom of the sidebar.',
        defaultValue: true,
      },
      {
        key: 'workspaceRowHeight',
        group: 'sidebar',
        type: 'range',
        control: 'stepper',
        label: '工作区横幅高度',
        labelEn: 'Workspace banner height',
        description: '只影响工作区，不影响会话。',
        descriptionEn: 'Workspaces only; conversations keep their height.',
        defaultValue: WORKSPACE_ROW_HEIGHT_DEFAULT,
        min: WORKSPACE_ROW_HEIGHT_MIN,
        max: WORKSPACE_ROW_HEIGHT_MAX,
        step: 1,
        unit: 'px',
      },
      {
        key: 'workspaceFont',
        group: 'sidebar',
        type: 'select',
        label: '侧栏字体',
        labelEn: 'Sidebar font',
        defaultValue: 'serif',
        options: [
          { value: 'serif', label: 'Georgia 衬线', labelEn: 'Georgia serif' },
          { value: 'system', label: '系统无衬线', labelEn: 'System sans' },
        ],
        // The retired "same as conversation" option; that font defaults to system.
        legacyValue: { key: 'workspaceFont', map: { conversation: 'system' } },
      },
      {
        key: 'composerVisibility',
        group: 'composer',
        type: 'select',
        label: '显示方式',
        labelEn: 'Visibility',
        defaultValue: 'persistent',
        options: [
          { value: 'persistent', label: '始终显示', labelEn: 'Always visible' },
          { value: 'scroll', label: '上滚时隐藏', labelEn: 'Hide on scroll up' },
          { value: 'bottom', label: '只在底部显示', labelEn: 'Only at the bottom' },
          { value: 'capsule', label: '空闲时收起为胶囊', labelEn: 'Collapse to a capsule when idle' },
        ],
        // Bottom-only used to be a switch that overrode the mode select.
        legacyValue: [
          { key: 'composerBottomOnly', map: { true: 'bottom' } },
          { key: 'composerMode', map: { persistent: 'persistent', scroll: 'scroll', capsule: 'capsule' } },
        ],
      },
      {
        key: 'composerEmbedded',
        group: 'composer',
        type: 'boolean',
        label: '侧栏对话同样生效',
        labelEn: 'Apply to side conversations',
        description: '子智能体侧栏和代码评审里的对话也按上面的方式显示输入框。',
        descriptionEn: 'The subagent sidebar and code review conversations follow the same visibility.',
        defaultValue: false,
        visibleWhen: { key: 'composerVisibility', values: ['scroll', 'bottom', 'capsule'] },
      },
    ],
    apply,
  } satisfies ShippedCustomization)
}
