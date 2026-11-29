/// <reference types="@valenced/themes-api" />

import type { FontVariant } from '@valenced/themes-api/types'

const Regular = 'assets/fonts/Silkscreen-Regular.ttf'
const Bold = 'assets/fonts/Silkscreen-Bold.ttf'

const families: Record<string, FontVariant[]> = {
  'ggsans-Normal': [
    { path: Regular, weight: 400 },
    { path: Regular, weight: 400, italic: true },
  ],
  'ggsans-Medium': [
    { path: Regular, weight: 500 },
    { path: Regular, weight: 500, italic: true },
  ],
  'ggsans-Semibold': [
    { path: Bold, weight: 600 },
    { path: Bold, weight: 600, italic: true },
  ],
  'ggsans-Bold': [
    { path: Bold, weight: 700 },
    { path: Bold, weight: 700, italic: true },
  ],
  'ggsans-ExtraBold': [
    { path: Bold, weight: 800 },
    { path: Bold, weight: 800, italic: true },
  ],
}

export default plugin({
  preInit({ themes }) {
    themes.registerGroup('hirotaka-fonts', {
      name: 'Hirotaka Fonts',
      description: 'Pixel-style font packs',
    })

    themes.registerFontPack('hirotaka-fonts', 'minecraft-fonts', {
      name: 'Minecraft Fonts',
      description:
        'Applies a compact pixel font throughout Discord. Inspired by Minecraft-era pixel UI; font files are Silkscreen under the SIL Open Font License.',
      families,
    })
  },
})
