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
  /** Let the character be picked up, thrown and dropped with a finger. */
  draggable: boolean
  /** Show a small status bubble with what the character is doing. */
  showStatus: boolean
}

export const DEFAULT_SETTINGS: WidgetSettings = {
  enabled: true,
  color: 0,
  accessory: 0,
  randomEachLaunch: false,
  size: 1,
  activity: 1,
  climb: true,
  draggable: true,
  showStatus: true,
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

/** New accessories are only ever appended, so saved styles keep working. */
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
  'Halo',
  'Bunny ears',
  'Wizard hat',
  'Sunglasses',
] as const

/** unit = pixels per sprite cell, text = pixels per status-text cell. */
export const SIZES = [
  { name: 'Small', unit: 3, text: 2 },
  { name: 'Medium', unit: 4, text: 3 },
  { name: 'Large', unit: 6, text: 4 },
] as const

export const ACTIVITIES = ['Calm', 'Normal', 'Energetic'] as const

/** 12 colors x 14 accessories = 168 styles. */
export const STYLE_COUNT = COLORS.length * ACCESSORIES.length

/** Milliseconds per animation frame (about 9 fps, pixel-art style). */
export const FRAME_MS = 110
/** Refresh interval while it moves along an edge. */
export const MOVE_TICK_MS = 55
/** Refresh interval while it flies, bounces, jumps or is dragged. */
export const FAST_TICK_MS = 33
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
    draggable: Boolean(s.draggable),
    showStatus: Boolean(s.showStatus),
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
