import Page from '@valenced/components/Page'
import { Design } from '@valenced/discord/design'
import type { PluginSettingsComponent } from '@valenced/plugins/types'
import type { ComponentProps } from 'react'
import { DENSITIES, SPEEDS, sanitize } from './config'
import type { SnowSettings } from './config'

type Props = ComponentProps<PluginSettingsComponent<{ jsonStorage: SnowSettings }>>
const { Stack, TableRow, TableRowGroup, TableSwitchRow } = Design

export default function SettingsComponent({ api: { jsonStorage: storage } }: Props) {
  const settings = sanitize(storage.use())
  const update = (patch: Partial<SnowSettings>) => storage.set({ ...settings, ...patch })
  const cycle = (key: 'density' | 'speed', length: number) =>
    update({ [key]: (settings[key] + 1) % length })

  return (
    <Page>
      <Stack spacing={24}>
        <TableRowGroup title="Snowfall">
          <TableSwitchRow
            label="Enable snowfall"
            subLabel="Snow falls only inside the chat message area. It never blocks touches."
            value={settings.enabled}
            onValueChange={(value: boolean) => update({ enabled: value })}
          />
          <TableRow
            label="Density"
            subLabel={`${DENSITIES[settings.density].name} - tap to change`}
            onPress={() => cycle('density', DENSITIES.length)}
          />
          <TableRow
            label="Speed"
            subLabel={`${SPEEDS[settings.speed].name} - tap to change`}
            onPress={() => cycle('speed', SPEEDS.length)}
          />
        </TableRowGroup>
      </Stack>
    </Page>
  )
}
