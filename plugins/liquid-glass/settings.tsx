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
  const update = (key: keyof LiquidGlassOptions) => (value: boolean) => {
    storage.set({ ...settings, [key]: value })
  }

  return (
    <Page>
      <Stack spacing={24}>
        <TableRowGroup title="Liquid Glass">
          <TableSwitchRow
            label="Enable Liquid Glass"
            subLabel="Apply the translucent, blurred glass surface to the Discord message composer."
            value={settings.enabled}
            onValueChange={update('enabled')}
          />
          <TableSwitchRow
            label="Glass panels"
            subLabel="Also apply a glass treatment to supported menus, popouts and dialogs."
            value={settings.glassPanels}
            onValueChange={update('glassPanels')}
          />
        </TableRowGroup>
      </Stack>
    </Page>
  )
}
