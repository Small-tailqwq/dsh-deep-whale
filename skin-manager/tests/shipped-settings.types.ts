import type { ShippedCustomization } from '../../shared/shipped-customization.ts'
import type { SkinSetting } from '../src/protocol.ts'

declare function ship(setting: ShippedCustomization['settings'][number]): void

const legacy = { type: 'boolean', key: 'enabled', label: '启用', defaultValue: true } satisfies SkinSetting
const localized = { ...legacy, labelEn: 'Enabled', group: 'general' }
ship(localized)
// @ts-expect-error The public declaration can omit both fields, bundled controls cannot.
ship(legacy)
// @ts-expect-error A description requires its translated counterpart.
ship({ ...localized, description: '启用侧栏装饰' })
// @ts-expect-error An untranslated option cannot be shipped.
ship({ ...localized, type: 'select', defaultValue: 'on', options: [{ value: 'on', label: '开' }] })
const range = { ...localized, type: 'range', min: 0, max: 100, defaultValue: 50 } satisfies SkinSetting
// @ts-expect-error A built-in range needs an explicit step and unit.
ship(range)
ship({ ...range, step: 1, unit: '%' })
