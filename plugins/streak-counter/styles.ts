import type { BadgeStyle } from './config'

export type VisualStage = 'active' | 'cooling' | 'cold' | 'critical'
export const VISUAL_STAGES: readonly VisualStage[] = ['active', 'cooling', 'cold', 'critical']
export const STAGE_NAMES: Record<VisualStage, string> = {
  active: 'Active',
  cooling: 'Cooling',
  cold: 'Cold',
  critical: 'Critical',
}

export interface BadgeLook {
  background: string
  border: string
  borderWidth: number
  text: string
  /** Glow colour for the text, if any. */
  glow?: string
  flame: string
  flameOpacity: number
  flameScale: number
  /** Frost details that appear as the streak cools. */
  frost: string
  /** Tiny cooling particles. */
  particles: string
  /** The flame breathes between two sizes when animations are on. */
  breathes: boolean
  /** The badge dims gently when animations are on and the streak is critical. */
  warns: boolean
}

// Index 0 to 3 follows VISUAL_STAGES.
const WARM_DARK = ['#ff7a1a', '#f0974a', '#86b4d4', '#a9d9f7']
const WARM_LIGHT = ['#d9560a', '#c9722a', '#3f7fa8', '#2d7fb8']
const ICE_BORDER = ['#bcdff4', '#9ccdf0', '#74bbe9', '#4aa4e0']
const FLAME_OPACITY = [1, 0.88, 0.62, 0.45]
const FRAME_SCALE = [1, 0.94, 0.84, 0.74]
const FROST = ['', '', '\u2744', '\u2744\u2744']
const PARTICLES = ['', '\u00b7', '', '']
const ICE_PARTICLES = ['', '\u00b7', '\u2727', '\u2727\u2727']

export function lookFor(style: BadgeStyle, stage: VisualStage, light: boolean, cooling: boolean): BadgeLook {
  const i = cooling ? VISUAL_STAGES.indexOf(stage) : 0
  const surface = light ? 'rgba(255,255,255,0.95)' : 'rgba(30,31,34,0.92)'
  const base = light ? '#1f2024' : '#f2f3f5'
  const accent = (light ? WARM_LIGHT : WARM_DARK)[i]

  const common = {
    flame: '\ud83d\udd25',
    flameOpacity: cooling ? FLAME_OPACITY[i] : 1,
    flameScale: 1,
    frost: cooling ? FROST[i] : '',
    particles: cooling ? PARTICLES[i] : '',
    breathes: false,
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
        flameScale: 0.9,
        frost: '',
        particles: '',
      }
    case 'frost':
      return {
        ...common,
        background: light ? (i >= 2 ? '#e4f2fc' : '#f1f8fd') : i >= 2 ? '#183249' : '#14212e',
        border: ICE_BORDER[i],
        borderWidth: [1, 1, 1.5, 2][i],
        text: light ? '#0b3a5b' : '#dff1ff',
        glow: i >= 2 ? ICE_BORDER[i] : undefined,
        flame: '\u2744\ufe0f',
        flameOpacity: [0.85, 0.9, 1, 1][i],
        frost: '',
        particles: ICE_PARTICLES[i],
      }
    case 'animated':
      return {
        ...common,
        background: surface,
        border: accent,
        borderWidth: 1,
        text: base,
        flameScale: FRAME_SCALE[i],
        breathes: true,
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
