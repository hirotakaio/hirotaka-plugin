import { FLOOR_OFFSET, TOP_INSET } from './config'
import { SPRITE_SIZE } from './sprites'

export type Behavior =
  | 'walk'
  | 'idle'
  | 'crawl'
  | 'sleep'
  | 'read'
  | 'think'
  | 'jump'
  | 'wave'
  | 'dance'
  | 'explore'

export interface SimState {
  /** Distance travelled along the screen edge loop. */
  p: number
  /** 1 = clockwise, -1 = counter-clockwise. Also the facing direction. */
  dir: 1 | -1
  behavior: Behavior
  /** Frames left in the current behavior. */
  left: number
  /** Frames the current behavior lasts in total. */
  total: number
  frame: number
}

export interface Geometry {
  ws: number
  hs: number
  u: number
}

export interface Placement {
  cx: number
  cy: number
  rot: number
  surface: 'floor' | 'right' | 'ceiling' | 'left'
}

export function newSim(): SimState {
  return { p: 0, dir: 1, behavior: 'idle', left: 10, total: 10, frame: 0 }
}

const BEHAVIORS: Behavior[] = [
  'walk',
  'idle',
  'crawl',
  'sleep',
  'read',
  'think',
  'jump',
  'wave',
  'dance',
  'explore',
]

// [calm, normal, energetic]
const WEIGHTS: Record<Behavior, [number, number, number]> = {
  walk: [2, 4, 4],
  idle: [3, 2, 1],
  crawl: [1, 2, 2],
  sleep: [3, 1.5, 0.5],
  read: [3, 1.5, 0.5],
  think: [2, 1.5, 1],
  jump: [0, 1.5, 3],
  wave: [1, 1, 1.5],
  dance: [0, 1, 2],
  explore: [0.5, 2.5, 4],
}

const DURATION: Record<Behavior, [number, number]> = {
  walk: [30, 70],
  idle: [15, 35],
  crawl: [25, 50],
  sleep: [60, 110],
  read: [60, 100],
  think: [30, 50],
  jump: [30, 30],
  wave: [18, 30],
  dance: [30, 50],
  explore: [70, 180],
}

const SPEED: Record<Behavior, number> = {
  walk: 1,
  crawl: 0.5,
  explore: 1.2,
  idle: 0,
  sleep: 0,
  read: 0,
  think: 0,
  jump: 0,
  wave: 0,
  dance: 0,
}

const ACTIVITY_SPEED = [0.7, 1, 1.4]

export function lengths(g: Geometry) {
  const size = SPRITE_SIZE * g.u
  const lf = Math.max(0, g.ws - size)
  const lr = Math.max(0, g.hs - FLOOR_OFFSET - TOP_INSET - size)
  return { lf, lr, lc: lf, ll: lr, total: 2 * lf + 2 * lr }
}

export function place(p: number, g: Geometry): Placement {
  const L = lengths(g)
  const half = (SPRITE_SIZE * g.u) / 2
  const floorY = g.hs - FLOOR_OFFSET - half
  if (p <= L.lf) return { cx: half + p, cy: floorY, rot: 0, surface: 'floor' }
  let q = p - L.lf
  if (q <= L.lr) {
    return { cx: g.ws - half, cy: floorY - q, rot: -90, surface: 'right' }
  }
  q -= L.lr
  if (q <= L.lc) {
    return {
      cx: g.ws - half - q,
      cy: TOP_INSET + half,
      rot: 180,
      surface: 'ceiling',
    }
  }
  q -= L.lc
  return { cx: half, cy: TOP_INSET + half + q, rot: 90, surface: 'left' }
}

function pick(s: SimState, activity: number, canClimb: boolean) {
  const weights = BEHAVIORS.map(b => {
    if (b === s.behavior) return 0
    if (b === 'explore' && !canClimb) return 0
    return WEIGHTS[b][activity]
  })
  const sum = weights.reduce((a, b) => a + b, 0)
  let roll = Math.random() * sum
  let chosen: Behavior = 'idle'
  for (let i = 0; i < BEHAVIORS.length; i++) {
    roll -= weights[i]
    if (roll <= 0) {
      chosen = BEHAVIORS[i]
      break
    }
  }
  const [min, max] = DURATION[chosen]
  s.behavior = chosen
  s.total = s.left = Math.round(min + Math.random() * (max - min))
  if (SPEED[chosen] > 0) s.dir = Math.random() < 0.5 ? 1 : -1
}

/** Advances the character by one frame. */
export function step(
  s: SimState,
  g: Geometry,
  activity: number,
  climb: boolean,
) {
  const L = lengths(g)
  const canClimb = climb && L.lr > 0
  s.frame++

  if (s.p < 0 || s.p > (canClimb ? L.total : L.lf)) s.p = 0
  const onFloor = s.p >= 0 && s.p <= L.lf

  s.left--
  if (s.left <= 0) {
    if (s.behavior === 'explore' && !onFloor) {
      s.left = 6 // keep going until back on the floor
    } else {
      pick(s, activity, canClimb)
    }
  }

  const speed = g.u * 0.9 * ACTIVITY_SPEED[activity] * SPEED[s.behavior]
  if (speed <= 0) return
  if (s.behavior === 'explore' && L.total > 0) {
    s.p = (((s.p + s.dir * speed) % L.total) + L.total) % L.total
  } else {
    s.p += s.dir * speed
    if (s.p < 0) {
      s.p = 0
      s.dir = 1
    } else if (s.p > L.lf) {
      s.p = L.lf
      s.dir = -1
    }
  }
}
