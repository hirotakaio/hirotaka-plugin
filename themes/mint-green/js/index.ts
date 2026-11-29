/// <reference types="@valenced/themes-api" />

import { lazyColors } from '../../../shared/theme-kit'
import type { Look, Palette, Tone } from '../../../shared/theme-kit'

// Soft mint accent. Dark text keeps buttons and toggles readable.
const primary = '#79DDB2'
const onPrimary = '#08251A'
const deepAccent = '#287A55'

const tone: Tone = {
  greys: [
    ['#000000', '#050D09'],
    ['#2c2d32', '#0B1711'],
    ['#323339', '#102219'],
    ['#393a41', '#193126'],
    ['#41434a', '#244333'],
    ['#595a63', '#3D5D4B'],
    ['#81828a', '#6D8979'],
    ['#97979f', '#93AA9B'],
    ['#abacb2', '#B0C2B6'],
    ['#c5c6ca', '#CAD9CF'],
    ['#efeff1', '#E6F2EA'],
    ['#f3f3f4', '#EFF8F2'],
    ['#fbfbfb', '#F8FCF9'],
    ['#ffffff', '#FFFFFF'],
  ],
  hues: {
    red: '#E05A62',
    orange: '#E89A58',
    yellow: '#D8B85C',
    green: primary,
    teal: '#65CDB5',
    blue: '#78B8D8',
    blurple: '#91A9D8',
    purple: '#B39AD4',
    pink: '#D99DBD',
  },
}

const night: Palette = {
  rail: '#0B1711',
  floor: '#102219',
  panel: '#0D1D15',
  page: '#14291E',
  card: '#193126',
  popup: '#244333',
  input: '#102219',
  control: '#2B4938',
  pressed: '#385A46',

  heading: '#F3FFF7',
  strong: '#E8F7ED',
  text: '#D0E6D7',
  subtle: '#A9C7B4',
  muted: '#829F8D',
  faint: '#5D7968',

  divider: '#79DDB21A',
  border: '#79DDB233',
  borderStrong: '#79DDB259',

  accent: primary,
  accentPress: '#5FC99A',
  onAccent: onPrimary,
  accentSoft: '#79DDB226',
  accentText: '#A8EBCB',
  brand: '#55B987',
  rowIcon: primary,
  selection: '#79DDB226',

  link: '#A8EBCB',
  mentionText: '#D8F5E3',
  mentionPill: '#79DDB233',
  mentionBg: '#79DDB214',
  replyBg: '#FFFFFF0D',
  keyword: '#79DDB240',
  code: '#08140D',
  codeText: '#A8EBCB',
  spoiler: '#2A4937',
  spoilerRevealed: '#193126',

  positive: '#79DDB2',
  warning: '#E5C878',
  danger: '#F07878',
  dangerFill: '#D95760',
  scrim: '#050D09CC',
}

const day: Palette = {
  rail: '#DCEFE3',
  floor: '#F3FBF5',
  panel: '#EAF7EE',
  page: '#EAF7EE',
  card: '#FFFFFF',
  popup: '#FFFFFF',
  input: '#E4F3E9',
  control: '#D6EBDD',
  pressed: '#C5E2D0',

  heading: '#163B29',
  strong: '#204A34',
  text: '#315B43',
  subtle: '#527660',
  muted: '#6F907A',
  faint: '#9CB7A5',

  divider: '#204A3414',
  border: '#204A3421',
  borderStrong: '#204A3440',

  accent: primary,
  accentPress: '#5FC99A',
  onAccent: onPrimary,
  accentSoft: '#79DDB233',
  accentText: deepAccent,
  brand: '#398B62',
  rowIcon: '#398B62',
  selection: '#79DDB226',

  link: '#287A55',
  mentionText: '#287A55',
  mentionPill: '#79DDB240',
  mentionBg: '#79DDB21F',
  replyBg: '#204A340A',
  keyword: '#79DDB259',
  code: '#E5F2E9',
  codeText: '#287A55',
  spoiler: '#C8DED0',
  spoilerRevealed: '#D6EBDD',

  positive: '#287A55',
  warning: '#8B6B20',
  danger: '#B83F49',
  dangerFill: '#D95760',
  scrim: '#163B2959',
}

const states = {
  STATUS_POSITIVE: '#42B879',
  STATUS_ONLINE: '#42B879',
  STATUS_SPEAKING: '#42B879',
  STATUS_DANGER: '#E05A62',
  STATUS_POSITIVE_BACKGROUND: '#287A55',
  STATUS_POSITIVE_TEXT: '#FFFFFF',
  ICON_STATUS_ONLINE: '#42B879',
  TEXT_STATUS_ONLINE: '#42B879',
  ICON_VOICE_CONNECTED: '#42B879',
  ICON_VOICE_SPEAKING: '#42B879',
  ICON_VOICE_MUTED: '#E05A62',
  ICON_VOICE_DISCONNECTED: '#E05A62',
  ICON_FEEDBACK_NOTIFICATION: '#E05A62',
  BADGE_SUCCESS_BACKGROUND: '#287A55',
  BADGE_SUCCESS_TEXT: '#FFFFFF',
  BADGE_NOTIFICATION_BACKGROUND: '#D95760',
  BADGE_NOTIFICATION_TEXT: '#FFFFFF',
  BADGE_CRITICAL_BACKGROUND: '#D95760',
  BADGE_CRITICAL_TEXT: '#FFFFFF',
  CONTROL_CRITICAL_PRIMARY_TEXT_DEFAULT: '#FFFFFF',
  ICON_STATUS_DND: '#E05A62',
  TEXT_STATUS_DND: '#E05A62',
}

const dark: Look = {
  palette: night,
  extra: {
    ...states,
    MOBILE_TEXT_HEADING_PRIMARY: primary,
    INTERACTIVE_ICON_ACTIVE: primary,
    INTERACTIVE_ICON_HOVER: '#A8EBCB',
  },
}

const light: Look = {
  palette: day,
  extra: {
    ...states,
    MOBILE_TEXT_HEADING_PRIMARY: deepAccent,
    INTERACTIVE_ICON_ACTIVE: deepAccent,
    INTERACTIVE_ICON_HOVER: deepAccent,
  },
}

export default plugin({
  preInit({ themes }) {
    themes.registerGroup('hirotaka-mint', {
      name: 'Hirotaka • Mint',
      description: 'Soft mint surfaces with fresh green accents.',
    })
    themes.registerTheme('hirotaka-mint', 'mint-green', {
      name: 'Mint Green',
      description: 'A calm mint-green theme with coordinated dark and light palettes.',
      getColors: lazyColors(tone, {
        dark,
        darker: dark,
        midnight: dark,
        light,
      }),
    })
  },
})
