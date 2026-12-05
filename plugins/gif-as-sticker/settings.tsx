import { Design } from '@valenced/discord/design'
import type { PluginSettingsComponent } from '@valenced/plugins/types'
import type { ComponentProps } from 'react'
import { Text, View } from 'react-native'
import {
  DEFAULT_SHRINK_PERCENT,
  getStickerMaxSize,
  SHRINK_PERCENT_OPTIONS,
} from './gifAsSticker'

interface GifStickerSettings {
  enabled: boolean
  shrinkPercent: number
}

type SettingsProps = ComponentProps<
  PluginSettingsComponent<{ jsonStorage: GifStickerSettings }>
>

const previewLabelStyle = {
  fontSize: 11,
  color: '#999',
  textAlign: 'center' as const,
}

export default function SettingsComponent({ api }: SettingsProps) {
  const settings = api.jsonStorage.use()
  const { TableRowGroup, TableSwitchRow } = Design
  const selectedPercent =
    settings?.shrinkPercent ?? DEFAULT_SHRINK_PERCENT

  const save = (patch: Partial<GifStickerSettings>) => {
    api.jsonStorage.set({
      enabled: settings?.enabled ?? true,
      shrinkPercent: selectedPercent,
      ...patch,
    })
  }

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
      <TableRowGroup title="Size preview">
        <View
          style={{
            flexDirection: 'row',
            flexWrap: 'wrap',
            alignItems: 'flex-start',
            justifyContent: 'flex-start',
            gap: 10,
            padding: 12,
          }}
        >
          {SHRINK_PERCENT_OPTIONS.map(percent => {
            const size = getStickerMaxSize(percent)
            const selected = selectedPercent === percent

            return (
              <View
                key={percent}
                style={{ width: 96, alignItems: 'center', gap: 6 }}
              >
                <View
                  style={{
                    width: 92,
                    height: 92,
                    alignItems: 'center',
                    justifyContent: 'center',
                    borderRadius: 10,
                    borderWidth: selected ? 2 : 1,
                    borderColor: selected ? '#9b59b6' : '#777',
                    backgroundColor: 'rgba(128, 128, 128, 0.08)',
                  }}
                >
                  <View
                    style={{
                      width: size,
                      height: size,
                      alignItems: 'center',
                      justifyContent: 'center',
                      borderRadius: 7,
                      backgroundColor: '#9b59b6',
                      overflow: 'hidden',
                    }}
                  >
                    <Text
                      style={{
                        color: '#fff',
                        fontWeight: '700',
                        fontSize: Math.max(7, size * 0.18),
                      }}
                    >
                      GIF
                    </Text>
                  </View>
                </View>
                <Text
                  style={{
                    ...previewLabelStyle,
                    color: selected ? '#fff' : '#999',
                    fontWeight: selected ? '700' : '400',
                  }}
                >
                  {percent}% · {size}px
                </Text>
              </View>
            )
          })}
        </View>
        <View style={{ paddingHorizontal: 12, paddingBottom: 12 }}>
          <Text style={previewLabelStyle}>
            Each square shows its maximum display edge against the same preview
            frame. The selected size is outlined. This changes local display
            size, not the uploaded GIF file.
          </Text>
        </View>
      </TableRowGroup>
      <TableRowGroup title="Display size">
        {SHRINK_PERCENT_OPTIONS.map(percent => {
          const size = getStickerMaxSize(percent)
          const selected = selectedPercent === percent

          return (
            <TableSwitchRow
              key={percent}
              label={`${percent}% of original · ${size}px`}
              subLabel={selected ? 'Currently selected' : 'Select this display size'}
              value={selected}
              onValueChange={() => save({ shrinkPercent: percent })}
            />
          )
        })}
      </TableRowGroup>
    </>
  )
}
