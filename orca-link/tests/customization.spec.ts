// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest'
import {
  SKIN_CUSTOMIZATION_REGISTER_EVENT,
  type SkinCustomizationRegistration,
} from '../../skin-manager/src/protocol.ts'
import { normalizeSkinValues } from '../../skin-manager/src/client/preferences.ts'
import { installOrcaCustomization } from '../src/client/customization.ts'

afterEach(() => {
  for (const attribute of [...document.documentElement.attributes]) {
    if (attribute.name.startsWith('data-dsh-whale-')) document.documentElement.removeAttribute(attribute.name)
  }
})

describe('ORCA LINK customization declaration', () => {
  it('owns all declared switches and restores them on disposal', () => {
    let registration: SkinCustomizationRegistration | undefined
    const receive = (event: Event) => { registration = (event as CustomEvent<SkinCustomizationRegistration>).detail }
    window.addEventListener(SKIN_CUSTOMIZATION_REGISTER_EVENT, receive)
    const dispose = installOrcaCustomization()
    const definition = registration!.definition
    expect(definition.settings.map(setting => setting.key)).toEqual([
      'background',
      'character',
      'mirrorCharacter',
      'sfwMode',
      'readability',
      'pricingLight',
      'headlineTypewriter',
      'centerSettings',
      'composerVisibility',
      'composerHandles',
    ])
    definition.apply({
      values: {
        character: false,
        mirrorCharacter: true,
        background: true,
        pricingLight: false,
        centerSettings: true,
        composerVisibility: 'persistent',
        composerHandles: true,
        headlineTypewriter: false,
        readability: true,
        sfwMode: { enabled: true, outside: 'visible', ranges: [] },
      },
      visibility: { sfwMode: false },
    })
    expect(document.documentElement.getAttribute('data-dsh-whale-orca-composer-scroll-hide')).toBe('off')
    expect(document.documentElement.getAttribute('data-dsh-whale-orca-composer-bottom-only')).toBe('off')
    expect(document.documentElement.getAttribute('data-dsh-whale-orca-composer-handles')).toBe('on')
    expect(document.documentElement.getAttribute('data-dsh-whale-orca-headline-typewriter')).toBe('off')
    expect(document.documentElement.getAttribute('data-dsh-whale-orca-readability')).toBe('on')
    expect(document.documentElement.getAttribute('data-dsh-whale-orca-character')).toBe('hidden')
    expect(document.documentElement.getAttribute('data-dsh-whale-orca-background')).toBe('visible')
    expect(document.documentElement.getAttribute('data-dsh-whale-orca-pricing')).toBe('hidden')
    expect(document.documentElement.getAttribute('data-dsh-whale-orca-art')).toBe('hidden')
    expect(document.documentElement.getAttribute('data-dsh-whale-orca-character-mirror')).toBe('mirrored')
    expect(document.documentElement.getAttribute('data-dsh-whale-orca-settings-layout')).toBe('centered')
    dispose()
    expect(document.documentElement.hasAttribute('data-dsh-whale-orca-art')).toBe(false)
    expect(document.documentElement.hasAttribute('data-dsh-whale-orca-readability')).toBe(false)
    window.removeEventListener(SKIN_CUSTOMIZATION_REGISTER_EVENT, receive)
  })

  it('retires the corner character with the scene art during the SFW window', () => {
    let registration: SkinCustomizationRegistration | undefined
    const receive = (event: Event) => { registration = (event as CustomEvent<SkinCustomizationRegistration>).detail }
    window.addEventListener(SKIN_CUSTOMIZATION_REGISTER_EVENT, receive)
    const dispose = installOrcaCustomization()
    const definition = registration!.definition
    const values = {
      character: true,
      mirrorCharacter: false,
      background: true,
      pricingLight: true,
      centerSettings: false,
      sfwMode: { enabled: true, outside: 'visible', ranges: [] },
    }

    // SFW hidden window: the character switch is on, but the schedule wins.
    definition.apply({ values, visibility: { sfwMode: false } })
    expect(document.documentElement.getAttribute('data-dsh-whale-orca-art')).toBe('hidden')
    expect(document.documentElement.getAttribute('data-dsh-whale-orca-character')).toBe('hidden')

    // SFW visible window: the switch's own verdict is restored.
    definition.apply({ values, visibility: { sfwMode: true } })
    expect(document.documentElement.getAttribute('data-dsh-whale-orca-art')).toBe('visible')
    expect(document.documentElement.getAttribute('data-dsh-whale-orca-character')).toBe('visible')
    dispose()
    window.removeEventListener(SKIN_CUSTOMIZATION_REGISTER_EVENT, receive)
  })

  it('declares English copy for the manager surface', () => {
    let registration: SkinCustomizationRegistration | undefined
    const receive = (event: Event) => { registration = (event as CustomEvent<SkinCustomizationRegistration>).detail }
    window.addEventListener(SKIN_CUSTOMIZATION_REGISTER_EVENT, receive)
    const dispose = installOrcaCustomization()
    const definition = registration!.definition
    // The title is already language-neutral; every label and description
    // carries an explicit En variant for the manager's fallback path.
    expect(definition.title).toBe('ORCA LINK')
    for (const setting of definition.settings) {
      expect(setting.labelEn, `${setting.key} labelEn`).toBeTypeOf('string')
      if (setting.description !== undefined) expect(setting.descriptionEn, `${setting.key} descriptionEn`).toBeTypeOf('string')
    }
    dispose()
    window.removeEventListener(SKIN_CUSTOMIZATION_REGISTER_EVENT, receive)
  })

  it('files every control under a declared group, in group order', () => {
    let registration: SkinCustomizationRegistration | undefined
    const receive = (event: Event) => { registration = (event as CustomEvent<SkinCustomizationRegistration>).detail }
    window.addEventListener(SKIN_CUSTOMIZATION_REGISTER_EVENT, receive)
    const dispose = installOrcaCustomization()
    const definition = registration!.definition
    const groups = (definition.groups ?? []).map(group => group.key)
    expect(groups).toEqual(['scene', 'interface', 'composer'])
    for (const group of definition.groups ?? []) expect(group.labelEn, `${group.key} labelEn`).toBeTypeOf('string')
    // The array follows the group order too, so a manager without groups still
    // lists related options together.
    const order = definition.settings.map(setting => groups.indexOf(setting.group ?? ''))
    expect(order.every(index => index >= 0)).toBe(true)
    expect(order).toEqual([...order].sort((a, b) => a - b))
    const migrated = (input: Record<string, unknown>) => normalizeSkinValues(definition, input).composerVisibility
    expect(migrated({})).toBe('scroll')
    expect(migrated({ scrollHideComposer: false })).toBe('persistent')
    expect(migrated({ composerVisibility: 'scroll', composerBottomOnly: true })).toBe('scroll')
    expect(migrated({ scrollHideComposer: false, composerBottomOnly: true })).toBe('bottom')
    expect(definition.settings.find(setting => setting.key === 'mirrorCharacter')?.visibleWhen).toEqual({ key: 'character', values: [true] })
    dispose()
    window.removeEventListener(SKIN_CUSTOMIZATION_REGISTER_EVENT, receive)
  })
})
