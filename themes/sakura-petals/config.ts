export interface PetalSettings {
  enabled: boolean
  /** Index into DENSITIES. */
  density: number
  /** Index into SPEEDS. */
  speed: number
  /** Index into SIZES. */
  size: number
  /** Index into PALETTES. */
  palette: number
  /** Gentle gusts of wind that push the petals sideways. */
  wind: boolean
}

export const DEFAULT_SETTINGS: PetalSettings = {
  enabled: true,
  density: 1,
  speed: 1,
  size: 1,
  palette: 0,
  wind: true,
}

/** How many petals are on screen at once. */
export const DENSITIES = [
  { name: 'Few', count: 10 },
  { name: 'Normal', count: 20 },
  { name: 'Many', count: 34 },
] as const

export const SPEEDS = [
  { name: 'Slow', mult: 0.65 },
  { name: 'Normal', mult: 1 },
  { name: 'Fast', mult: 1.5 },
] as const

/** px = the size of an average petal in logical pixels. */
export const SIZES = [
  { name: 'Small', px: 9 },
  { name: 'Normal', px: 13 },
  { name: 'Large', px: 18 },
] as const

export const PALETTES = [
  {
    name: 'Sakura pink',
    colors: ['#FFB7C5', '#FFC9D6', '#F7A1B8', '#FFD1DC'],
  },
  {
    name: 'Pale blossom',
    colors: ['#FFE4EC', '#FFD6E0', '#FFF0F5', '#FFC9D6'],
  },
  {
    name: 'Deep rose',
    colors: ['#F27A9D', '#E85D88', '#F59AB5', '#D94A78'],
  },
] as const

/** Milliseconds between animation frames (about 25 fps). */
export const FRAME_MS = 40

const index = (value: unknown, length: number, fallback: number) =>
  typeof value === 'number' && Number.isInteger(value) && value >= 0
    ? value % length
    : fallback

/** Makes any stored value safe to use. */
export function sanitize(raw?: Partial<PetalSettings> | null): PetalSettings {
  const s = { ...DEFAULT_SETTINGS, ...(raw ?? {}) }
  return {
    enabled: Boolean(s.enabled),
    density: index(s.density, DENSITIES.length, 1),
    speed: index(s.speed, SPEEDS.length, 1),
    size: index(s.size, SIZES.length, 1),
    palette: index(s.palette, PALETTES.length, 0),
    wind: Boolean(s.wind),
  }
}
