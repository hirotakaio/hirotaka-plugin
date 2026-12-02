import type { BadgeStyle } from './config'

export type VisualStage = 'active' | 'cooling' | 'cold' | 'critical'
export const VISUAL_STAGES: readonly VisualStage[] = ['active', 'cooling', 'cold', 'critical']
export const STAGE_NAMES: Record<VisualStage, string> = {
  active: 'Active',
  cooling: 'Cooling',
  cold: 'Cold',
  critical: 'Critical',
}

export interface FlameColors {
  outer: string
  mid: string
  inner: string
  core: string
}

export interface BadgeLook {
  background: string
  border: string
  borderWidth: number
  text: string
  /** Glow colour for the text and a soft halo, if any. */
  glow?: string
  /** The icon: a drawn flame, or a drawn snowflake for the Frost style. */
  kind: 'flame' | 'snow'
  colors: FlameColors
  flameOpacity: number
  flameScale: number
  /** Number of small frost crystals next to the icon (0 to 2). */
  frost: number
  /** Tiny cooling particles. */
  particles: boolean
  /** Flicker speed factor. Higher is slower. */
  speed: number
  /** Flicker and sway strength. */
  amp: number
  /** The badge dims gently when animations are on and the streak is critical. */
  warns: boolean
}

// Index 0 to 3 follows VISUAL_STAGES: bright and warm to pale and icy.
const FLAMES: FlameColors[] = [
  { outer: '#ff4d12', mid: '#ff8a1f', inner: '#ffc83d', core: '#fff3b0' },
  { outer: '#e8602a', mid: '#f09a45', inner: '#f2c46a', core: '#fbe8b8' },
  { outer: '#6f8fb0', mid: '#8fb4d4', inner: '#b9d8ee', core: '#e6f4fc' },
  { outer: '#4f8fc7', mid: '#78b4e0', inner: '#a9d8f5', core: '#eef8ff' },
]
const WARM_DARK = ['#ff7a1a', '#f0974a', '#86b4d4', '#a9d9f7']
const WARM_LIGHT = ['#d9560a', '#c9722a', '#3f7fa8', '#2d7fb8']
const ICE = ['#bcdff4', '#9ccdf0', '#74bbe9', '#4aa4e0']
const FLAME_OPACITY = [1, 0.9, 0.7, 0.55]
const SHRINK = [1, 0.95, 0.86, 0.76]
const SPEED = [1, 1.25, 1.7, 2.3]

export function lookFor(style: BadgeStyle, stage: VisualStage, light: boolean, cooling: boolean): BadgeLook {
  const i = cooling ? VISUAL_STAGES.indexOf(stage) : 0
  const surface = light ? 'rgba(255,255,255,0.95)' : 'rgba(30,31,34,0.92)'
  const base = light ? '#1f2024' : '#f2f3f5'
  const accent = (light ? WARM_LIGHT : WARM_DARK)[i]

  const common = {
    kind: 'flame' as const,
    colors: FLAMES[i],
    flameOpacity: cooling ? FLAME_OPACITY[i] : 1,
    flameScale: cooling ? SHRINK[i] : 1,
    frost: cooling ? [0, 0, 1, 2][i] : 0,
    particles: cooling && i === 1,
    speed: cooling ? SPEED[i] : 1,
    amp: 1,
    warns: cooling && i === 3,
  }

  switch (style) {
    case 'neon':
      return {
        ...common,
        background: light ? '#ffffff' : '#0b0d12',
        border: accent,
        borderWidth: 1.5,
        text: accent,
        glow: accent,
      }
    case 'minimal':
      return {
        ...common,
        background: surface,
        border: cooling && i > 0 ? accent : 'rgba(128,128,128,0.35)',
        borderWidth: 1,
        text: base,
        flameScale: common.flameScale * 0.9,
        frost: 0,
        particles: false,
        amp: 0.4,
      }
    case 'frost':
      return {
        ...common,
        background: light ? (i >= 2 ? '#e4f2fc' : '#f1f8fd') : i >= 2 ? '#183249' : '#14212e',
        border: ICE[i],
        borderWidth: [1, 1, 1.5, 2][i],
        text: light ? '#0b3a5b' : '#dff1ff',
        glow: i >= 2 ? ICE[i] : undefined,
        kind: 'snow',
        colors: { outer: ICE[i], mid: ICE[i], inner: ICE[i], core: ICE[i] },
        flameOpacity: [0.85, 0.9, 1, 1][i],
        flameScale: 1,
        frost: 0,
        particles: cooling && i >= 1,
      }
    case 'animated':
      return {
        ...common,
        background: surface,
        border: accent,
        borderWidth: 1,
        text: base,
        amp: 1.8,
      }
    default:
      return {
        ...common,
        background: surface,
        border: accent,
        borderWidth: 1,
        text: base,
      }
  }
}
