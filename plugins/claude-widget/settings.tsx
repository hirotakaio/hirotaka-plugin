import Page from '@valenced/components/Page'
import { Design } from '@valenced/discord/design'
import type { PluginSettingsComponent } from '@valenced/plugins/types'
import type { ComponentProps } from 'react'
import {
  ACCESSORIES,
  ACTIVITIES,
  COLORS,
  SIZES,
  STYLE_COUNT,
  randomStyle,
  sanitize,
  styleName,
} from './config'
import type { WidgetSettings } from './config'
import { SPRITE_SIZE, buildSprite } from './sprites'
import { RCTView } from './native'
import { Pixels } from './Widget'

type SettingComponentProps = ComponentProps<
  PluginSettingsComponent<{ jsonStorage: WidgetSettings }>
>

const { Stack, TableRow, TableRowGroup, TableSwitchRow } = Design

export default function SettingsComponent({
  api: { jsonStorage: storage },
}: SettingComponentProps) {
  const settings = sanitize(storage.use())
  const update = (patch: Partial<WidgetSettings>) =>
    storage.set({ ...settings, ...patch })
  const cycle = (key: 'color' | 'accessory' | 'size' | 'activity', n: number) =>
    update({ [key]: (settings[key] + 1) % n })

  const unit = 6
  const color = COLORS[settings.color].hex
  const rects = buildSprite('stand', 1, color, settings.accessory)

  return (
    <Page>
      <Stack spacing={24}>
        <RCTView
          style={{
            height: SPRITE_SIZE * unit + 24,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <RCTView style={{ width: SPRITE_SIZE * unit, height: SPRITE_SIZE * unit }}>
            <Pixels rects={rects} u={unit} />
          </RCTView>
        </RCTView>

        <TableRowGroup title="General">
          <TableSwitchRow
            label="Claude Widget"
            subLabel="Show the little character on top of Discord. Touches pass through it unless Draggable is on."
            value={settings.enabled}
            onValueChange={(value: boolean) => update({ enabled: value })}
          />
        </TableRowGroup>

        <TableRowGroup title={`Style (${STYLE_COUNT} to choose from)`}>
          <TableRow
            label="Color"
            subLabel={`${COLORS[settings.color].name} - tap to change`}
            onPress={() => cycle('color', COLORS.length)}
          />
          <TableRow
            label="Accessory"
            subLabel={`${ACCESSORIES[settings.accessory]} - tap to change`}
            onPress={() => cycle('accessory', ACCESSORIES.length)}
          />
          <TableRow
            label="Random style"
            subLabel={`Now: ${styleName(settings.color, settings.accessory)}. Tap to roll a new one.`}
            onPress={() => update(randomStyle())}
          />
          <TableSwitchRow
            label="New random style on every launch"
            subLabel="Takes effect the next time Discord starts."
            value={settings.randomEachLaunch}
            onValueChange={(value: boolean) => update({ randomEachLaunch: value })}
          />
        </TableRowGroup>

        <TableRowGroup title="Behavior">
          <TableRow
            label="Size"
            subLabel={`${SIZES[settings.size].name} - tap to change`}
            onPress={() => cycle('size', SIZES.length)}
          />
          <TableRow
            label="Activity"
            subLabel={`${ACTIVITIES[settings.activity]} - tap to change`}
            onPress={() => cycle('activity', ACTIVITIES.length)}
          />
          <TableSwitchRow
            label="Climb walls and ceiling"
            subLabel="Let it climb the screen edges and crawl upside down along the top."
            value={settings.climb}
            onValueChange={(value: boolean) => update({ climb: value })}
          />
          <TableSwitchRow
            label="Show status"
            subLabel="Show a small label above it saying what it is doing, like Reading, Typing or Napping. Touches pass through the label."
            value={settings.showStatus}
            onValueChange={(value: boolean) => update({ showStatus: value })}
          />
        </TableRowGroup>

        <TableRowGroup title="Interaction">
          <TableSwitchRow
            label="Draggable"
            subLabel="Pick it up, throw it and drop it. It falls, bounces and can grab onto the walls. Drop it near the top and it floats down with a parachute. Tap it to say hi. Only the character itself catches touches."
            value={settings.draggable}
            onValueChange={(value: boolean) => update({ draggable: value })}
          />
        </TableRowGroup>
      </Stack>
    </Page>
  )
}
