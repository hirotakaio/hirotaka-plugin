import { Design } from '@valenced/discord/design'
import type { PluginSettingsComponent } from '@valenced/plugins/types'
import type { ComponentProps } from 'react'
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
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  borderRadius: 12,
  border: '1px dashed #777',
  backgroundColor: 'rgba(128, 128, 128, 0.08)',
  flexShrink: 0,
} as const

export default function SettingsComponent({ api }: SettingsProps) {
  const settings = api.jsonStorage.use()
  const { TableRowGroup, TableSwitchRow } = Design
  const selectedPercent =
    settings?.shrinkPercent ?? DEFAULT_SHRINK_PERCENT
  const selectedSize = getStickerMaxSize(selectedPercent)

  const save = (patch: Partial<GifStickerSettings>) =>
    api.jsonStorage.set({
      enabled: settings?.enabled ?? true,
      shrinkPercent: selectedPercent,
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
      <TableRowGroup title="Size preview">
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 20,
            padding: '16px 12px',
            flexWrap: 'wrap',
          }}
        >
          <div style={{ display: 'grid', gap: 8, justifyItems: 'center' }}>
            <div style={previewFrameStyle}>
              <div
                style={{
                  width: STICKER_MAX_SIZE,
                  height: STICKER_MAX_SIZE,
                  display: 'grid',
                  placeItems: 'center',
                  borderRadius: 10,
                  background: 'linear-gradient(135deg, #8b5cf6, #ec4899)',
                  color: '#fff',
                  fontWeight: 700,
                  fontSize: 18,
                  letterSpacing: 1,
                }}
              >
                GIF
              </div>
            </div>
            <span style={{ fontSize: 12, opacity: 0.75 }}>
              Original · {STICKER_MAX_SIZE}px
            </span>
          </div>
          <div style={{ display: 'grid', gap: 8, justifyItems: 'center' }}>
            <div style={previewFrameStyle}>
              <div
                style={{
                  width: selectedSize,
                  height: selectedSize,
                  display: 'grid',
                  placeItems: 'center',
                  borderRadius: 7,
                  background: 'linear-gradient(135deg, #8b5cf6, #ec4899)',
                  color: '#fff',
                  fontWeight: 700,
                  fontSize: Math.max(8, selectedSize * 0.18),
                  letterSpacing: 0.5,
                  overflow: 'hidden',
                }}
              >
                GIF
              </div>
            </div>
            <span style={{ fontSize: 12, fontWeight: 600 }}>
              Selected · {selectedSize}px
            </span>
          </div>
        </div>
        <div style={{ padding: '0 12px 12px', fontSize: 12, opacity: 0.75 }}>
          The preview compares the selected display edge with the original
          160px limit. It changes how GIFs appear on your device, not the
          uploaded file.
        </div>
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
