/// <reference types="@valenced/themes-api" />

import type { ThemeColors } from '@valenced/themes-api/types'

/**
 * Mint Green — deliberately visible mint surfaces, not just green accents.
 * Each Discord base theme receives its own complete surface palette.
 */
const colors: ThemeColors = {
  semantic: {
    dark: {
      BACKGROUND_BASE_LOWEST: '#142B23',
      BACKGROUND_BASE_LOWER: '#19372B',
      BACKGROUND_BASE: '#204535',
      BACKGROUND_BASE_HIGH: '#285641',
      BACKGROUND_BASE_HIGHER: '#326D50',
      TEXT_DEFAULT: '#E9FFF2',
      TEXT_NORMAL: '#D8F6E4',
      TEXT_MUTED: '#A9D8BC',
      HEADER_PRIMARY: '#F0FFF5',
      HEADER_SECONDARY: '#BDE8CD',
      INTERACTIVE_NORMAL: '#8BE0AE',
      INTERACTIVE_HOVER: '#A7ECC2',
      INTERACTIVE_ACTIVE: '#C4F5D5',
      INTERACTIVE_MUTED: '#719C82',
      BORDER_SUBTLE: '#315C45',
      BORDER_STRONG: '#47795C',
    },
    darker: {
      BACKGROUND_BASE_LOWEST: '#10241D',
      BACKGROUND_BASE_LOWER: '#163126',
      BACKGROUND_BASE: '#1B3D2E',
      BACKGROUND_BASE_HIGH: '#244C38',
      BACKGROUND_BASE_HIGHER: '#2D6046',
      TEXT_DEFAULT: '#E9FFF2',
      TEXT_NORMAL: '#D8F6E4',
      TEXT_MUTED: '#A9D8BC',
      HEADER_PRIMARY: '#F0FFF5',
      HEADER_SECONDARY: '#BDE8CD',
      INTERACTIVE_NORMAL: '#8BE0AE',
      INTERACTIVE_HOVER: '#A7ECC2',
      INTERACTIVE_ACTIVE: '#C4F5D5',
      INTERACTIVE_MUTED: '#719C82',
      BORDER_SUBTLE: '#294E3B',
      BORDER_STRONG: '#3E6D52',
    },
    midnight: {
      BACKGROUND_BASE_LOWEST: '#0D201A',
      BACKGROUND_BASE_LOWER: '#132D23',
      BACKGROUND_BASE: '#19392B',
      BACKGROUND_BASE_HIGH: '#214735',
      BACKGROUND_BASE_HIGHER: '#295A42',
      TEXT_DEFAULT: '#E9FFF2',
      TEXT_NORMAL: '#D8F6E4',
      TEXT_MUTED: '#A9D8BC',
      HEADER_PRIMARY: '#F0FFF5',
      HEADER_SECONDARY: '#BDE8CD',
      INTERACTIVE_NORMAL: '#8BE0AE',
      INTERACTIVE_HOVER: '#A7ECC2',
      INTERACTIVE_ACTIVE: '#C4F5D5',
      INTERACTIVE_MUTED: '#719C82',
      BORDER_SUBTLE: '#254A38',
      BORDER_STRONG: '#3A684E',
    },
    light: {
      BACKGROUND_BASE_LOWEST: '#F3FFF7',
      BACKGROUND_BASE_LOWER: '#E9FAF0',
      BACKGROUND_BASE: '#DDF4E6',
      BACKGROUND_BASE_HIGH: '#CFEEDB',
      BACKGROUND_BASE_HIGHER: '#BFE6CF',
      TEXT_DEFAULT: '#173B29',
      TEXT_NORMAL: '#24523A',
      TEXT_MUTED: '#547C63',
      HEADER_PRIMARY: '#163B28',
      HEADER_SECONDARY: '#426B51',
      INTERACTIVE_NORMAL: '#398B5B',
      INTERACTIVE_HOVER: '#287A4B',
      INTERACTIVE_ACTIVE: '#1E663E',
      INTERACTIVE_MUTED: '#91B9A0',
      BORDER_SUBTLE: '#C1E5CE',
      BORDER_STRONG: '#A4D5B6',
    },
  },
  raw: {
    BRAND_500: '#75D9A2',
    BRAND_560: '#54C887',
    BRAND_600: '#36A96B',
  },
}

export default plugin({
  preInit({ themes }) {
    themes.registerGroup('hirotaka-mint', {
      name: 'Hirotaka • Mint',
      description: 'A clearly visible, soft mint-green palette for Discord.',
    })

    themes.registerTheme('hirotaka-mint', 'mint-green', {
      name: 'Mint Green',
      description:
        'Mint-tinted Discord surfaces with fresh green accents and readable contrast.',
      getColors: () => colors,
    })
  },
})
