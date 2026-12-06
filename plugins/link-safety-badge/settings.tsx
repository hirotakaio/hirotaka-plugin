import Page from '@valenced/components/Page'
import { Design } from '@valenced/discord/design'
import type { PluginSettingsComponent } from '@valenced/plugins/types'
import type { ComponentProps } from 'react'
import { DEFAULT_OPTIONS } from './linkSafety'
import type { LinkSafetyOptions } from './linkSafety'

type SettingComponentProps = ComponentProps<
  PluginSettingsComponent<{ jsonStorage: LinkSafetyOptions }>
>

const { Stack, TableRowGroup, TableSwitchRow } = Design

export default function SettingsComponent({
  api: { jsonStorage: storage },
}: SettingComponentProps) {
  const settings = { ...DEFAULT_OPTIONS, ...storage.use() }
  const toggle = (key: keyof LinkSafetyOptions) => (value: boolean) =>
    storage.set({ ...settings, [key]: value })

  return (
    <Page>
      <Stack spacing={24}>
        <TableRowGroup title="General">
          <TableSwitchRow
            label="Show link badges"
            subLabel="Adds 🟢 safe, 🟡 careful or 🔴 risky after links in messages from others. Checks run on your phone only. Nothing is sent anywhere."
            value={settings.enabled}
            onValueChange={toggle('enabled')}
          />
          <TableSwitchRow
            label="Badge safe links too"
            subLabel="Turn off to only see 🟡 and 🔴 badges."
            value={settings.showSafe}
            onValueChange={toggle('showSafe')}
          />
        </TableRowGroup>
      </Stack>
    </Page>
  )
}
