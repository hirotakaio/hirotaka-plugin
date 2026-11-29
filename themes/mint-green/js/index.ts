/// <reference types="@valenced/themes-api" />

import type { ThemeColors } from '@valenced/themes-api/types'

const darkPalette: Record<string, string> = {
  backgroundPrimary: '#172521',
  backgroundSecondary: '#1D2E28',
  backgroundTertiary: '#243A32',
  backgroundSecondaryAlt: '#20352D',
  backgroundFloating: '#1B2B25',
  backgroundMobilePrimary: '#172521',
  backgroundMobileSecondary: '#1D2E28',
  textNormal: '#E4F2EA',
  textMuted: '#A9C2B4',
  headerPrimary: '#F0FAF4',
  headerSecondary: '#B9D1C4',
  interactiveNormal: '#B9D8C7',
  interactiveHover: '#D2E9DC',
  interactiveActive: '#E7F5EC',
  interactiveMuted: '#718B7D',
  brand: '#82C9A8',
  brand500: '#82C9A8',
  brand560: '#70B995',
  borderSubtle: '#31483D',
  borderStrong: '#496657',
  statusPositive: '#8BCFAE',
  statusWarning: '#E8C98C',
  statusDanger: '#E69A9A',
}

const lightPalette: Record<string, string> = {
  backgroundPrimary: '#F2F8F4',
  backgroundSecondary: '#E8F2EC',
  backgroundTertiary: '#DCEBE2',
  backgroundSecondaryAlt: '#E3EFE7',
  backgroundFloating: '#F7FBF8',
  backgroundMobilePrimary: '#F2F8F4',
  backgroundMobileSecondary: '#E8F2EC',
  textNormal: '#24382E',
  textMuted: '#62796B',
  headerPrimary: '#20372B',
  headerSecondary: '#526B5B',
  interactiveNormal: '#527D65',
  interactiveHover: '#3E6C52',
  interactiveActive: '#2F5A43',
  interactiveMuted: '#9AAFA0',
  brand: '#6DB58E',
  brand500: '#6DB58E',
  brand560: '#5CA47D',
  borderSubtle: '#D0E2D6',
  borderStrong: '#B8D0C0',
  statusPositive: '#438A62',
  statusWarning: '#A87932',
  statusDanger: '#B65F65',
}

const colors: ThemeColors = {
  semantic: {
    dark: darkPalette,
    darker: darkPalette,
    midnight: darkPalette,
    light: lightPalette,
  },
  raw: {
    mint50: '#F2F8F4',
    mint100: '#E8F2EC',
    mint200: '#DCEBE2',
    mint300: '#B9D8C7',
    mint400: '#9BCDB0',
    mint500: '#82C9A8',
    mint600: '#6DB58E',
    mint700: '#527D65',
    mint800: '#31483D',
    mint900: '#172521',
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
