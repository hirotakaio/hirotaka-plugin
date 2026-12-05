import { Design } from '@valenced/discord/design'
import type { PluginSettingsComponent } from '@valenced/plugins/types'
import type { ComponentProps } from 'react'
import { Text, View } from 'react-native'
import {
  DEFAULT_SHRINK_PERCENT,
  getStickerMaxSize,
  SHRINK_PERCENT_OPTIONS,
  STICKER_MAX_SIZE,
} from './gifAsSticker'

interface GifStickerSettings {
  enabled: boolean
  shrinkPercent: number
}

type SettingsProps = ComponentProps<
  PluginSettingsComponent<{ jsonStorage: GifStickerSettings }>
>

const previewFrameStyle = {
  width: STICKER_MAX_SIZE,
  height: STICKER_MAX_SIZE,
  alignItems: 'center' as const,
  justifyContent: 'center' as const,
  borderRadius: 12,
  borderWidth: 1,
  borderStyle: 'dashed' as const,
  borderColor: '#777',
  backgroundColor: 'rgba(128, 128, 128, 0.08)',
  flexShrink: 0,
}

const previewLabelStyle = {
  fontSize: 12,
  color: '#999',
  textAlign: 'center' as const,
}

export default function SettingsComponent({ api }: SettingsProps) {
  const settings = api.jsonStorage.use()
  const { TableRowGroup, TableSwitchRow } = Design
  const selectedPercent =
    settings?.shrinkPercent ?? DEFAULT_SHRINK_PERCENT
  const selectedSize = getStickerMaxSize(selectedPercent)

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
            alignItems: 'flex-start',
            flexWrap: 'wrap',
            gap: 20,
            padding: 12,
          }}
        >
          <View style={{ alignItems: 'center', gap: 8 }}>
            <View style={previewFrameStyle}>
              <View
                style={{
                  width: STICKER_MAX_SIZE,
                  height: STICKER_MAX_SIZE,
                  alignItems: 'center',
                  justifyContent: 'center',
                  borderRadius: 10,
                  backgroundColor: '#9b59b6',
                }}
              >
                <Text style={{ color: '#fff', fontWeight: '700', fontSize: 18 }}>
                  GIF
                </Text>
              </View>
            </View>
            <Text style={previewLabelStyle}>
              Original · up to {STICKER_MAX_SIZE}px
            </Text>
          </View>
          <View style={{ alignItems: 'center', gap: 8 }}>
            <View style={previewFrameStyle}>
              <View
                style={{
                  width: selectedSize,
                  height: selectedSize,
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
                    fontSize: Math.max(8, selectedSize * 0.18),
                  }}
                >
                  GIF
                </Text>
              </View>
            </View>
            <Text style={{ ...previewLabelStyle, fontWeight: '600', color: '#fff' }}>
              Selected · up to {selectedSize}px
            </Text>
          </View>
        </View>
        <View style={{ paddingHorizontal: 12, paddingBottom: 12 }}>
          <Text style={previewLabelStyle}>
            The preview compares the selected display edge with the original
            160px limit. It changes how GIFs appear on your device, not the
            uploaded file.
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
