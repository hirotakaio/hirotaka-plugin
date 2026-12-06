import Page from '@valenced/components/Page'
import { Design } from '@valenced/discord/design'
import type { PluginSettingsComponent } from '@valenced/plugins/types'
import type { ComponentProps } from 'react'
import { DENSITIES, PALETTES, SIZES, SPEEDS, sanitize } from './config'
import type { PetalSettings } from './config'

type SettingComponentProps = ComponentProps<
  PluginSettingsComponent<{ jsonStorage: PetalSettings }>
>

const { Stack, TableRow, TableRowGroup, TableSwitchRow } = Design

export default function SettingsComponent({
  api: { jsonStorage: storage },
}: SettingComponentProps) {
  const settings = sanitize(storage.use())
  const update = (patch: Partial<PetalSettings>) =>
    storage.set({ ...settings, ...patch })
  const cycle = (key: 'density' | 'speed' | 'size' | 'palette', n: number) =>
    update({ [key]: (settings[key] + 1) % n })

  return (
    <Page>
      <Stack spacing={24}>
        <TableRowGroup title="General">
          <TableSwitchRow
            label="Falling petals"
            subLabel="Show cherry blossom petals drifting over Discord. Touches always pass through them."
            value={settings.enabled}
            onValueChange={(value: boolean) => update({ enabled: value })}
          />
        </TableRowGroup>

        <TableRowGroup title="Petals">
          <TableRow
            label="Amount"
            subLabel={`${DENSITIES[settings.density].name} - tap to change`}
            onPress={() => cycle('density', DENSITIES.length)}
          />
          <TableRow
            label="Speed"
            subLabel={`${SPEEDS[settings.speed].name} - tap to change`}
            onPress={() => cycle('speed', SPEEDS.length)}
          />
          <TableRow
            label="Size"
            subLabel={`${SIZES[settings.size].name} - tap to change`}
            onPress={() => cycle('size', SIZES.length)}
          />
          <TableRow
            label="Colors"
            subLabel={`${PALETTES[settings.palette].name} - tap to change. Deep rose shows best on the light theme.`}
            onPress={() => cycle('palette', PALETTES.length)}
          />
          <TableSwitchRow
            label="Wind"
            subLabel="Gentle gusts push the petals sideways."
            value={settings.wind}
            onValueChange={(value: boolean) => update({ wind: value })}
          />
        </TableRowGroup>
      </Stack>
    </Page>
  )
}
