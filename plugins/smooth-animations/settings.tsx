import Page from '@valenced/components/Page'
import { Design } from '@valenced/discord/design'
import { ReactNative } from '@valenced/react'
import type { PluginSettingsComponent } from '@valenced/plugins/types'
import type { ComponentProps } from 'react'
import { DEFAULT_SETTINGS } from './config'
import type { SmoothSettings } from './config'

type SettingComponentProps = ComponentProps<
  PluginSettingsComponent<{ jsonStorage: SmoothSettings }>
>

const { Stack, TableRowGroup, TableSwitchRow } = Design
const { Platform } = ReactNative

export default function SettingsComponent({
  api: { jsonStorage: storage },
}: SettingComponentProps) {
  const settings = { ...DEFAULT_SETTINGS, ...storage.use() }

  return (
    <Page>
      <Stack spacing={24}>
        {Platform.OS === 'android' ? (
          <TableRowGroup title="Keyboard">
            <TableSwitchRow
              label="Animated keyboard"
              subLabel="Enables Discord's Android keyboard slide animation. A restart may be required."
              value={settings.animatedKeyboard}
              onValueChange={animatedKeyboard =>
                storage.set({ ...settings, animatedKeyboard })
              }
            />
          </TableRowGroup>
        ) : (
          <TableRowGroup title="Keyboard">
            <TableSwitchRow
              label="Animated keyboard"
              subLabel="This Discord experiment is available on Android only."
              value={false}
              disabled
              onValueChange={() => {}}
            />
          </TableRowGroup>
        )}
      </Stack>
    </Page>
  )
}
