/// <reference types="@valenced/themes-api" />

import type { ThemeColors } from '@valenced/themes-api/types'

const colors: ThemeColors = {
  semantic: {
    dark: {
      BACKGROUND_BASE_LOWEST: '#14231D',
      BACKGROUND_BASE_LOWER: '#192B23',
      BACKGROUND_BASE: '#20352B',
      BACKGROUND_BASE_HIGH: '#294237',
      BACKGROUND_BASE_HIGHER: '#334F42',
      TEXT_DEFAULT: '#E5F1E9',
      TEXT_NORMAL: '#D5E6DB',
      TEXT_MUTED: '#A8C0B1',
      HEADER_PRIMARY: '#F0F8F2',
      HEADER_SECONDARY: '#B9D0C1',
      INTERACTIVE_NORMAL: '#B8D8C5',
      INTERACTIVE_HOVERED: '#D0E8D9',
      INTERACTIVE_ACTIVE: '#E5F3E9',
      INTERACTIVE_MUTED: '#718B7C',
      BORDER_SUBTLE: '#30483B',
      BORDER_STRONG: '#496555',
    },
    darker: {
      BACKGROUND_BASE_LOWEST: '#101B17',
      BACKGROUND_BASE_LOWER: '#15231C',
      BACKGROUND_BASE: '#1B2C23',
      BACKGROUND_BASE_HIGH: '#24392E',
      BACKGROUND_BASE_HIGHER: '#2D4639',
      TEXT_DEFAULT: '#E5F1E9',
      TEXT_NORMAL: '#D5E6DB',
      TEXT_MUTED: '#A8C0B1',
      HEADER_PRIMARY: '#F0F8F2',
      HEADER_SECONDARY: '#B9D0C1',
      INTERACTIVE_NORMAL: '#B8D8C5',
      INTERACTIVE_HOVERED: '#D0E8D9',
      INTERACTIVE_ACTIVE: '#E5F3E9',
      INTERACTIVE_MUTED: '#718B7C',
      BORDER_SUBTLE: '#2B4035',
      BORDER_STRONG: '#405B4B',
    },
    midnight: {
      BACKGROUND_BASE_LOWEST: '#0D1713',
      BACKGROUND_BASE_LOWER: '#122019',
      BACKGROUND_BASE: '#192920',
      BACKGROUND_BASE_HIGH: '#22362A',
      BACKGROUND_BASE_HIGHER: '#2B4334',
      TEXT_DEFAULT: '#E5F1E9',
      TEXT_NORMAL: '#D5E6DB',
      TEXT_MUTED: '#A8C0B1',
      HEADER_PRIMARY: '#F0F8F2',
      HEADER_SECONDARY: '#B9D0C1',
      INTERACTIVE_NORMAL: '#B8D8C5',
      INTERACTIVE_HOVERED: '#D0E8D9',
      INTERACTIVE_ACTIVE: '#E5F3E9',
      INTERACTIVE_MUTED: '#718B7C',
      BORDER_SUBTLE: '#293D31',
      BORDER_STRONG: '#3D5747',
    },
    light: {
      BACKGROUND_BASE_LOWEST: '#F7FBF8',
      BACKGROUND_BASE_LOWER: '#F0F7F2',
      BACKGROUND_BASE: '#E7F1EA',
      BACKGROUND_BASE_HIGH: '#DCEBE1',
      BACKGROUND_BASE_HIGHER: '#D1E3D8',
      TEXT_DEFAULT: '#263B2F',
      TEXT_NORMAL: '#304A3A',
      TEXT_MUTED: '#657D6D',
      HEADER_PRIMARY: '#20372A',
      HEADER_SECONDARY: '#526B5A',
      INTERACTIVE_NORMAL: '#527D64',
      INTERACTIVE_HOVERED: '#3F6D52',
      INTERACTIVE_ACTIVE: '#315B43',
      INTERACTIVE_MUTED: '#9AAFA0',
      BORDER_SUBTLE: '#D0E2D6',
      BORDER_STRONG: '#B8D0C0',
    },
  },
  raw: {
    BRAND_500: '#82C9A8',
    BRAND_560: '#6DB58E',
    BRAND_600: '#527D65',
  },
}

export default plugin({
  preInit({ themes }) {
    themes.registerGroup('hirotaka-mint', {
      name: 'Hirotaka • Mint',
      description: 'Soft, low-glare mint-green customization',
    })

    themes.registerTheme('hirotaka-mint', 'mint-green', {
      name: 'Mint Green',
      description:
        'A calm mint palette with muted surfaces, readable text, and gentle green accents.',
      getColors: () => colors,
    })
  },
})
