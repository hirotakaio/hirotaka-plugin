export interface SnowSettings {
  enabled: boolean
  density: number
  speed: number
}

export const DEFAULT_SETTINGS: SnowSettings = {
  enabled: true,
  density: 1,
  speed: 1,
}

export const DENSITIES = [
  { name: 'Light', count: 14 },
  { name: 'Normal', count: 26 },
  { name: 'Heavy', count: 42 },
] as const

export const SPEEDS = [
  { name: 'Slow', multiplier: 0.65 },
  { name: 'Normal', multiplier: 1 },
  { name: 'Fast', multiplier: 1.45 },
] as const

export function sanitize(raw?: Partial<SnowSettings> | null): SnowSettings {
  const value = raw ?? DEFAULT_SETTINGS
  const index = (n: unknown, max: number, fallback: number) =>
    typeof n === 'number' && Number.isInteger(n) && n >= 0 && n < max ? n : fallback

  return {
    enabled: typeof value.enabled === 'boolean' ? value.enabled : true,
    density: index(value.density, DENSITIES.length, DEFAULT_SETTINGS.density),
    speed: index(value.speed, SPEEDS.length, DEFAULT_SETTINGS.speed),
  }
}
