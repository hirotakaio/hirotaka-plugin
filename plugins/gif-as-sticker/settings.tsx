import { Design } from '@valenced/discord/design'
import type { PluginSettingsComponent } from '@valenced/plugins/types'
import type { ComponentProps } from 'react'
import { DEFAULT_SHRINK_PERCENT, SHRINK_PERCENT_OPTIONS } from './gifAsSticker'

interface GifStickerSettings {
  enabled: boolean
  shrinkPercent: number
}

type SettingsProps = ComponentProps<
  PluginSettingsComponent<{ jsonStorage: GifStickerSettings }>
>

export default function SettingsComponent({ api }: SettingsProps) {
  const settings = api.jsonStorage.use()
  const { TableRowGroup, TableSwitchRow } = Design

  const save = (patch: Partial<GifStickerSettings>) =>
    api.jsonStorage.set({
      enabled: settings?.enabled ?? true,
      shrinkPercent: settings?.shrinkPercent ?? DEFAULT_SHRINK_PERCENT,
      ...patch,
    })

  return (
    <>
      <TableRowGroup title="GIF display">
        <TableSwitchRow
          label="GIF as Sticker"
          subLabel="Display animated GIFs in a compact, sticker-sized area."
          value={settings?.enabled ?? true}
          onValueChange={(enabled: boolean) => save({ enabled })}
        />
      </TableRowGroup>
      <TableRowGroup title="Size reduction">
        {SHRINK_PERCENT_OPTIONS.map(percent => (
          <TableSwitchRow
            key={percent}
            label={`${percent}% smaller`}
            subLabel={
              (settings?.shrinkPercent ?? DEFAULT_SHRINK_PERCENT) === percent
                ? 'Currently selected'
                : 'Select this display size'
            }
            value={
              (settings?.shrinkPercent ?? DEFAULT_SHRINK_PERCENT) === percent
            }
            onValueChange={() => save({ shrinkPercent: percent })}
          />
        ))}
      </TableRowGroup>
    </>
  )
}
