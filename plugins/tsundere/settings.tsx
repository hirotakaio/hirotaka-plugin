import Page from '@valenced/components/Page'
import TableRowAssetIcon from '@valenced/components/TableRowAssetIcon'
import { Design } from '@valenced/discord/design'
import type { PluginSettingsComponent } from '@valenced/plugins/types'
import type { ComponentProps } from 'react'

interface Settings {
  enabled: boolean
}

type SettingComponentProps = ComponentProps<
  PluginSettingsComponent<{ jsonStorage: Settings }>
>

const { Stack, TableRowGroup, TableSwitchRow } = Design

export default function SettingsComponent({
  api: { jsonStorage: storage },
}: SettingComponentProps) {
  const { enabled } = { enabled: false, ...storage.use() }

  return (
    <Page>
      <Stack spacing={24}>
        <TableRowGroup>
          <TableSwitchRow
            icon={<TableRowAssetIcon name="HeartIcon" />}
            label="Tsundere Mode"
            subLabel="Rewrite your outgoing messages in a playful tsundere style."
            value={enabled}
            onValueChange={enabled => storage.set({ enabled })}
          />
        </TableRowGroup>
      </Stack>
    </Page>
  )
}
