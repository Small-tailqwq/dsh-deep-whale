// @vitest-environment jsdom
import { describe, expect, it } from 'vitest'
import { installMaidCustomization } from '../../maid-atelier/src/client/customization.ts'
import { installOrcaCustomization } from '../../orca-link/src/client/customization.ts'
import {
  SKIN_CUSTOMIZATION_REGISTER_EVENT, type SkinCustomizationDefinition, type SkinCustomizationRegistration,
  type SkinSetting, type SkinSettingCondition,
} from '../src/protocol.ts'

function labels(item: { label: string, labelEn?: string }) {
  expect(item.label.trim()).not.toBe('')
  expect(item.labelEn?.trim()).toBeTruthy()
}

function validCondition(condition: SkinSettingCondition, parent: SkinSetting) {
  expect(condition.values.length).toBeGreaterThan(0)
  for (const value of condition.values) {
    expect(typeof value).toBe(typeof parent.defaultValue)
    if (parent.type === 'select') expect(parent.options.map(o => o.value)).toContain(value)
  }
}

// Built-in skins follow stricter rules than the public protocol, which also reads legacy plugins.
function checkDefinition({ settings, groups = [] }: SkinCustomizationDefinition) {
  const order = groups.map(group => group.key)
  expect(new Set(order).size).toBe(order.length)
  groups.forEach(labels)
  let previous = -1
  const seen = new Map<string, SkinSetting>()
  for (const setting of settings) {
    const { key, group, visibleWhen, disabledWhen } = setting
    expect(key.trim()).not.toBe('')
    expect(seen.has(key), key).toBe(false)
    const index = order.indexOf(group ?? '')
    expect(index, key).toBeGreaterThanOrEqual(0)
    expect(index, key).toBeGreaterThanOrEqual(previous)
    previous = index
    labels(setting)
    expect(Boolean(setting.descriptionEn?.trim()), key).toBe(Boolean(setting.description?.trim()))

    // Earlier same-group parents also rule out dependency cycles.
    const parent = (id: string) => {
      const result = seen.get(id)
      expect(result?.group, key + ' → ' + id).toBe(group)
      return result!
    }
    if (disabledWhen !== undefined) expect(parent(disabledWhen).type).toBe('boolean')
    if (visibleWhen) {
      validCondition(visibleWhen, parent(visibleWhen.key))
      if ('anyOf' in visibleWhen) {
        const { key: legacyKey, values, anyOf } = visibleWhen
        expect(anyOf).toContainEqual({ key: legacyKey, values })
        for (const clause of anyOf) validCondition(clause, parent(clause.key))
      }
    }
    if (setting.type === 'range') {
      const { min, max, step, unit, defaultValue } = setting
      expect([min, max, step, defaultValue].every(Number.isFinite), key).toBe(true)
      expect(min).toBeLessThan(max)
      expect(step).toBeGreaterThan(0)
      expect(unit?.trim()).toBeTruthy()
      expect(defaultValue).toBeGreaterThanOrEqual(min)
      expect(defaultValue).toBeLessThanOrEqual(max)
      if (unit === 'px') expect(setting.control).toBe('stepper')
      if (unit === '%') expect(setting.control ?? 'slider').toBe('slider')
    }
    if (setting.type === 'select' || setting.type === 'checkbox-group') {
      const values = setting.options.map(option => option.value)
      expect(new Set(values).size).toBe(values.length)
      setting.options.forEach(labels)
      for (const value of [setting.defaultValue].flat()) expect(values).toContain(value)
    }
    if (setting.type === 'color') expect(setting.defaultValue).toMatch(/^#[a-f0-9]{6}$/i)
    seen.set(key, setting)
  }
}

describe.each([
  ['maid-atelier', installMaidCustomization],
  ['orca-link', installOrcaCustomization],
] as const)('%s shipped settings', (id, install) => {
  it('declares ordered, localized controls with reachable dependencies and valid domains', () => {
    let definition: SkinCustomizationDefinition | undefined
    const receive = (event: Event) => { definition = (event as CustomEvent<SkinCustomizationRegistration>).detail.definition }
    window.addEventListener(SKIN_CUSTOMIZATION_REGISTER_EVENT, receive)
    const root = document.createElement('div')
    const dispose = install(root)
    try {
      expect(definition?.skinId).toBe(id)
      checkDefinition(definition!)
      const values = Object.fromEntries(definition!.settings.map(s => [s.key, s.defaultValue]))
      definition!.apply({ values, visibility: {} })
      definition!.apply(null)
      definition!.apply(null)
      expect(root.getAttributeNames().filter(name => name !== 'style')).toEqual([])
      expect(root.style.length).toBe(0)
    } finally {
      window.removeEventListener(SKIN_CUSTOMIZATION_REGISTER_EVENT, receive)
      dispose()
    }
  })
})
