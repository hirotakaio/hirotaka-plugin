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
            subLabel="Turn this off if anything feels wrong. When off, the plugin changes nothing."
            value={settings.enabled}
            onValueChange={toggle('enabled')}
          />
        </TableRowGroup>
        <TableRowGroup title="Motion">
          <TableSwitchRow
            label="iPhone-style springs"
            subLabel="Gives spring animations that don't set their own physics a smooth, no-bounce iPhone feel. Applies to animations started after you change this."
            value={settings.iosSprings}
            onValueChange={toggle('iosSprings')}
          />
          <TableSwitchRow
            label="Snappier springs"
            subLabel="A quicker spring with a very slight settle instead of the smoothest one."
            value={settings.snappy}
            onValueChange={toggle('snappy')}
          />
        </TableRowGroup>
      </Stack>
    </Page>
  )
}
