// TSX, plugins/cat-typing/settings.tsx, Valenced, React Native
import Page from '@valenced/components/Page'
import { Design } from '@valenced/discord/design'
import { View } from 'react-native'
import { Sprite } from './Cat'
import { DEFAULTS, type Settings } from './state'

const CHOICES = {
  coat: ['orange', 'gray', 'white'],
  side: ['left', 'center', 'right'],
  scale: [3, 4, 5, 6, 8],
  lift: [40, 60, 80, 110, 140, 180],
  idle: [800, 1500, 3000, 5000],
} as const

const LABELS = { coat: 'Coat', side: 'Side', scale: 'Size', lift: 'Height', idle: 'Hide after (ms)' }

export default function SettingsComponent({ api: { jsonStorage } }: any) {
  const { Stack, TableRowGroup, TableRow } = Design
  const settings: Settings = { ...DEFAULTS, ...jsonStorage.use() }

  const next = (key: keyof Settings) => {
    const options: ReadonlyArray<string | number> = CHOICES[key]
    const value = options[(options.indexOf(settings[key]) + 1) % options.length]
    jsonStorage.set({ ...settings, [key]: value })
  }

  return (
    <Page>
      <Stack spacing={24}>
        <View style={{ alignItems: 'center' }}>
          <Sprite pose="left" settings={settings} />
        </View>
        <TableRowGroup title="Tap to change">
          {(Object.keys(CHOICES) as Array<keyof Settings>).map(key => (
            <TableRow key={key} label={LABELS[key]} subLabel={String(settings[key])} onPress={() => next(key)} />
          ))}
        </TableRowGroup>
      </Stack>
    </Page>
  )
}
