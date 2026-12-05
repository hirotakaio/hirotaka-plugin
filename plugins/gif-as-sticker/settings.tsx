import { Design } from '@valenced/discord/design'
import type { PluginSettingsComponent } from '@valenced/plugins/types'
import type { ComponentProps } from 'react'

interface GifStickerSettings {
  enabled: boolean
}

type SettingsProps = ComponentProps<
  PluginSettingsComponent<{ jsonStorage: GifStickerSettings }>
>

export default function SettingsComponent({ api }: SettingsProps) {
  const settings = api.jsonStorage.use()
  const { TableRowGroup, TableSwitchRow } = Design

  return (
    <TableRowGroup title="GIF display">
      <TableSwitchRow
        label="GIF as Sticker"
        subLabel="Keep animated GIFs compact, with a maximum size of 160 × 160 pixels."
        value={settings?.enabled ?? true}
        onValueChange={(enabled: boolean) => api.jsonStorage.set({ enabled })}
      />
    </TableRowGroup>
  )
}
