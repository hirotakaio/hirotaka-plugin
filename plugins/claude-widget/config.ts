export interface WidgetSettings {
  enabled: boolean
  /** Index into COLORS. */
  color: number
  /** Index into ACCESSORIES. */
  accessory: number
  /** Pick a new random style every time Discord starts. */
  randomEachLaunch: boolean
  /** Index into SIZES. */
  size: number
  /** Index into ACTIVITIES. */
  activity: number
  /** Allow climbing the screen edges and walking on the ceiling. */
  climb: boolean
}

export const DEFAULT_SETTINGS: WidgetSettings = {
  enabled: true,
  color: 0,
  accessory: 0,
  randomEachLaunch: false,
  size: 1,
  activity: 1,
  climb: true,
}

export const COLORS = [
  { name: 'Orange', hex: '#D97757' },
  { name: 'Coral', hex: '#F2705A' },
  { name: 'Peach', hex: '#FFB085' },
  { name: 'Sunny', hex: '#F5C542' },
  { name: 'Lime', hex: '#8CD04F' },
  { name: 'Mint', hex: '#5FD3A8' },
  { name: 'Sky', hex: '#5AB8F5' },
  { name: 'Ocean', hex: '#3B82C4' },
  { name: 'Grape', hex: '#9B6BD6' },
  { name: 'Berry', hex: '#D6458F' },
  { name: 'Rose', hex: '#F4A0B5' },
  { name: 'Slate', hex: '#8795A1' },
] as const

export const ACCESSORIES = [
  'None',
  'Beanie',
  'Crown',
  'Headphones',
  'Glasses',
  'Bow',
  'Sprout',
  'Antenna',
  'Party hat',
  'Cat ears',
] as const

export const SIZES = [
  { name: 'Small', unit: 3 },
  { name: 'Medium', unit: 4 },
  { name: 'Large', unit: 6 },
] as const

export const ACTIVITIES = ['Calm', 'Normal', 'Energetic'] as const

/** 12 colors x 10 accessories = 120 styles. */
export const STYLE_COUNT = COLORS.length * ACCESSORIES.length

/** Milliseconds between animation frames (about 9 fps, pixel-art style). */
export const TICK_MS = 110
/** Space kept free at the bottom (Discord's tab bar) and top (header). */
export const FLOOR_OFFSET = 96
export const TOP_INSET = 96

const index = (value: unknown, length: number, fallback: number) =>
  typeof value === 'number' && Number.isInteger(value) && value >= 0
    ? value % length
    : fallback

/** Makes any stored value safe to use. */
export function sanitize(raw?: Partial<WidgetSettings> | null): WidgetSettings {
  const s = { ...DEFAULT_SETTINGS, ...(raw ?? {}) }
  return {
    enabled: Boolean(s.enabled),
    color: index(s.color, COLORS.length, 0),
    accessory: index(s.accessory, ACCESSORIES.length, 0),
    randomEachLaunch: Boolean(s.randomEachLaunch),
    size: index(s.size, SIZES.length, 1),
    activity: index(s.activity, ACTIVITIES.length, 1),
    climb: Boolean(s.climb),
  }
}

export function styleName(color: number, accessory: number): string {
  const c = COLORS[color % COLORS.length].name
  const a = ACCESSORIES[accessory % ACCESSORIES.length]
  return a === 'None' ? c : `${c} ${a}`
}

export function randomStyle(): { color: number; accessory: number } {
  return {
    color: Math.floor(Math.random() * COLORS.length),
    accessory: Math.floor(Math.random() * ACCESSORIES.length),
  }
}
