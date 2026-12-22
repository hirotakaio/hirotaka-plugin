import Page from '@valenced/components/Page'
import { Design } from '@valenced/discord/design'
import type { PluginSettingsComponent } from '@valenced/plugins/types'
import type { ComponentProps } from 'react'
import type { LiquidGlassOptions } from './types'

type SettingProps = ComponentProps<
  PluginSettingsComponent<{ jsonStorage: LiquidGlassOptions }>
>

const { Stack, TableRowGroup, TableSwitchRow } = Design

export default function SettingsComponent({ api: { jsonStorage: storage } }: SettingProps) {
  const settings = { enabled: true, glassPanels: false, ...storage.use() }

  return (
    <Page>
      <Stack spacing={24}>
        <TableRowGroup title="Liquid Glass">
          <TableSwitchRow
            label="Enable Liquid Glass"
            subLabel="Apply a translucent glass-style surface, rounded corners and soft shadow to the native Discord message composer."
            value={settings.enabled}
            onValueChange={value => storage.set({ ...settings, enabled: value })}
          />
        </TableRowGroup>
      </Stack>
    </Page>
  )
}
