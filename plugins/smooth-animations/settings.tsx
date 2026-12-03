import Page from '@valenced/components/Page'
import { Design } from '@valenced/discord/design'
import type { PluginSettingsComponent } from '@valenced/plugins/types'
import type { ComponentProps } from 'react'
import { DEFAULT_SETTINGS } from './config'
import type { SmoothSettings } from './config'

type SettingComponentProps = ComponentProps<
  PluginSettingsComponent<{ jsonStorage: SmoothSettings }>
>

const { Stack, TableRowGroup, TableSwitchRow } = Design

export default function SettingsComponent({
  api: { jsonStorage: storage },
}: SettingComponentProps) {
  const settings = { ...DEFAULT_SETTINGS, ...storage.use() }
  const toggle = (key: keyof SmoothSettings) => (value: boolean) =>
    storage.set({ ...settings, [key]: value })

  return (
    <Page>
      <Stack spacing={24}>
        <TableRowGroup title="General">
          <TableSwitchRow
            label="Enable Smooth Animations"
            subLabel="Turn supported animation adjustments on or off."
            value={settings.enabled}
            onValueChange={toggle('enabled')}
          />
        </TableRowGroup>
        <TableRowGroup title="Motion">
          <TableSwitchRow
            label="Standard animations"
            subLabel="Gently cap unusually long React Native animations without removing transitions."
            value={settings.fasterAnimations}
            onValueChange={toggle('fasterAnimations')}
          />
          <TableSwitchRow
            label="Reanimated transitions (experimental)"
            subLabel="Apply the same timing adjustment to supported Reanimated transitions. Off by default."
            value={settings.fasterMotion}
            onValueChange={toggle('fasterMotion')}
          />
        </TableRowGroup>
      </Stack>
    </Page>
  )
}
