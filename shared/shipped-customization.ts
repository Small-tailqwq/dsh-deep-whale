import type {
  CurrentSkinCustomizationDefinition, SkinSetting, SkinSettingGroup, SelectOption,
} from '../skin-manager/src/protocol.ts'

type Description =
  | { description: string, descriptionEn: string }
  | { description?: never, descriptionEn?: never }

type ShippedSetting = SkinSetting & Description & {
  group: string
  labelEn: string
  options?: (SelectOption & { labelEn: string })[]
} & (
  | { type: Exclude<SkinSetting['type'], 'range'> }
  | { type: 'range', step: number, unit: string }
)

/** Built-in declarations are stricter than the public protocol for third-party skins. */
export type ShippedCustomization = Omit<CurrentSkinCustomizationDefinition, 'groups' | 'settings'> & {
  groups: (SkinSettingGroup & { labelEn: string })[]
  settings: ShippedSetting[]
}
