import Page from '@valenced/components/Page'
import { Design } from '@valenced/discord/design'
import type { PluginSettingsComponent } from '@valenced/plugins/types'
import type { ComponentProps } from 'react'
import { cleanMemory, DEFAULT_SETTINGS } from './config'
import type { SmoothSettings } from './config'

type SettingComponentProps = ComponentProps<
  PluginSettingsComponent<{ jsonStorage: SmoothSettings }>
>

const { Stack, TableRow, TableRowGroup, TableSwitchRow } = Design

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
            label="Smooth Discord"
            subLabel="Turn all smoothness tweaks on or off. Changes apply instantly."
            value={settings.enabled}
            onValueChange={toggle('enabled')}
          />
        </TableRowGroup>
        <TableRowGroup title="Animations">
          <TableSwitchRow
            label="Instant animations"
            subLabel="Skip standard React Native animations so screens and buttons respond right away."
            value={settings.instantAnimations}
            onValueChange={toggle('instantAnimations')}
          />
          <TableSwitchRow
            label="Instant motion"
            subLabel="Skip Reanimated timing and spring animations (sheets, menus, transitions)."
            value={settings.instantMotion}
            onValueChange={toggle('instantMotion')}
          />
          <TableSwitchRow
            label="No layout animations"
            subLabel="Stop lists and views from sliding around when content changes."
            value={settings.noLayoutAnimations}
            onValueChange={toggle('noLayoutAnimations')}
          />
        </TableRowGroup>
        <TableRowGroup title="Memory">
          <TableSwitchRow
            label="Auto clean memory"
            subLabel="Free unused memory every 2 minutes. Off by default."
            value={settings.autoCleanMemory}
            onValueChange={toggle('autoCleanMemory')}
          />
          <TableRow
            label="Clean memory now"
            subLabel="Free unused memory once."
            onPress={() =>
              alert(
                cleanMemory()
                  ? 'Memory cleaned.'
                  : 'Memory cleanup is not available on this build.',
              )
            }
          />
        </TableRowGroup>
      </Stack>
    </Page>
  )
}
