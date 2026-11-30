import {
  FAST_TICK_MS,
  FLOOR_OFFSET,
  FRAME_MS,
  MOVE_TICK_MS,
  TOP_INSET,
} from './config'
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
  | 'type'
  | 'stretch'
  | 'dizzy'
  | 'magic'
  | 'music'
  | 'detect'
  | 'chill'

/** surface = on the edge loop, air = flying/bouncing, drag = held by a finger. */
export type Mode = 'surface' | 'air' | 'drag'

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
  mode: Mode
  /** Milliseconds collected towards the next animation frame. */
  acc: number
  /** Current walking speed in px per ms (eases up and down). */
  sp: number
  /** Center position, velocity (px per ms) while in air or dragged. */
  x: number
  y: number
  vx: number
  vy: number
  /** Tilt in degrees while flying. */
  lean: number
  /** Height of a hop above the floor, in px, and its vertical speed. */
  hop: number
  hopV: number
  hopWait: number
  /** Parachute is open (falling slowly from a high drop). */
  chute: boolean
  /** Hardest floor impact since the throw (decides if it gets dizzy). */
  hit: number
  /** A finger is on the character. */
  touch: boolean
  tx: number
  ty: number
  ox: number
  oy: number
  lx: number
  ly: number
  /** Time of the last pointer event. */
  lt: number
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
  surface: 'floor' | 'right' | 'ceiling' | 'left' | 'air'
}

export interface StepOptions {
  activity: number
  climb: boolean
  draggable: boolean
}

type Lengths = ReturnType<typeof lengths>

export const clamp = (v: number, lo: number, hi: number) =>
  Math.min(hi, Math.max(lo, v))

export function newSim(): SimState {
  return {
    p: 0,
    dir: 1,
    behavior: 'idle',
    left: 10,
    total: 10,
    frame: 0,
    mode: 'surface',
    acc: 0,
    sp: 0,
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
    lean: 0,
    hop: 0,
    hopV: 0,
    hopWait: 0,
    chute: false,
    hit: 0,
    touch: false,
    tx: 0,
    ty: 0,
    ox: 0,
    oy: 0,
    lx: 0,
    ly: 0,
    lt: 0,
  }
}

// Physics. Units are px and ms.
const GRAV = 0.0024
const MAX_V = 2.4
const REST_FLOOR = 0.42
const REST_WALL = 0.55
const REST_CEIL = 0.4
const FLOOR_FRICTION = 0.78
/** Slower than this when touching a wall or the ceiling: it grabs on. */
const STICK_V = 0.45
/** Bounce slower than this: it lands. */
const LAND_V = 0.14
/** Floor impact harder than this makes it dizzy. */
const HARD_HIT = 1.3
const DRAG_SLOP = 8
/** Falling speed under the parachute, px per ms. */
const CHUTE_V = 0.13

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
  'type',
  'stretch',
  'dizzy',
  'magic',
  'music',
  'detect',
  'chill',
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
  type: [1, 2, 1.5],
  stretch: [1.5, 1, 0.5],
  dizzy: [0, 0, 0], // only after a hard landing
  magic: [0.5, 1, 1.5],
  music: [1.5, 1.5, 1],
  detect: [1.5, 1.5, 1],
  chill: [3, 2, 1],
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
  type: [40, 80],
  stretch: [14, 22],
  dizzy: [22, 22],
  magic: [30, 50],
  music: [50, 90],
  detect: [40, 80],
  chill: [60, 110],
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
  type: 0,
  stretch: 0,
  dizzy: 0,
  magic: 0,
  music: 0,
  detect: 0,
  chill: 0,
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

/** Where the character is right now, whatever mode it is in. */
export function centerOf(s: SimState, g: Geometry): Placement {
  if (s.mode === 'surface') return place(s.p, g)
  return { cx: s.x, cy: s.y, rot: s.lean, surface: 'air' }
}

function setBehavior(s: SimState, b: Behavior, frames: number) {
  s.behavior = b
  s.total = s.left = frames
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
  setBehavior(s, chosen, Math.round(min + Math.random() * (max - min)))
  if (SPEED[chosen] > 0) s.dir = Math.random() < 0.5 ? 1 : -1
  if (chosen === 'jump') s.hopWait = 100
}

function toAir(s: SimState, vx: number, vy: number) {
  s.mode = 'air'
  s.vx = vx
  s.vy = vy
  s.hit = 0
  s.chute = false
  s.hop = 0
  s.hopV = 0
  s.sp = 0
}

function land(s: SimState, L: Lengths, half: number) {
  s.mode = 'surface'
  s.p = clamp(s.x - half, 0, L.lf)
  if (Math.abs(s.vx) > 0.02) s.dir = s.vx < 0 ? -1 : 1
  s.sp = Math.min(Math.abs(s.vx), 0.12)
  s.vx = 0
  s.vy = 0
  s.lean = 0
  s.chute = false
  s.hop = 0
  s.hopV = 0
  if (s.hit > HARD_HIT) setBehavior(s, 'dizzy', 22)
  else setBehavior(s, 'idle', 8)
  s.hit = 0
}

function attach(
  s: SimState,
  g: Geometry,
  L: Lengths,
  side: 'right' | 'ceiling' | 'left',
) {
  const half = (SPRITE_SIZE * g.u) / 2
  const floorY = g.hs - FLOOR_OFFSET - half
  if (side === 'right') s.p = L.lf + clamp(floorY - s.y, 0, L.lr)
  else if (side === 'ceiling') {
    s.p = L.lf + L.lr + clamp(g.ws - half - s.x, 0, L.lc)
  } else {
    s.p = L.lf + L.lr + L.lc + clamp(s.y - (TOP_INSET + half), 0, L.ll)
  }
  s.mode = 'surface'
  s.vx = 0
  s.vy = 0
  s.lean = 0
  s.hop = 0
  s.hopV = 0
  s.sp = 0
  s.hit = 0
  s.chute = false
  s.dir = Math.random() < 0.5 ? 1 : -1
  setBehavior(s, 'explore', 40)
}

function stepAir(
  s: SimState,
  g: Geometry,
  L: Lengths,
  canClimb: boolean,
  ms: number,
) {
  const half = (SPRITE_SIZE * g.u) / 2
  const minX = half
  const maxX = Math.max(half, g.ws - half)
  const minY = TOP_INSET + half
  const floorY = Math.max(minY, g.hs - FLOOR_OFFSET - half)

  // A gentle drop from the upper part of the screen opens the parachute.
  if (
    !s.chute &&
    s.vy >= 0 &&
    s.y < minY + (floorY - minY) * 0.4 &&
    Math.hypot(s.vx, s.vy) < 1.3
  ) {
    s.chute = true
  }

  if (s.chute) {
    s.vy += (CHUTE_V - s.vy) * Math.min(1, ms / 160)
    s.vx +=
      Math.cos(s.y * 0.03) * 0.00012 * ms - s.vx * Math.min(1, ms / 400)
  } else {
    s.vy = Math.min(MAX_V, s.vy + GRAV * ms)
  }
  s.x += s.vx * ms
  s.y += s.vy * ms
  const leanTarget = s.chute
    ? clamp(s.vx * 150, -12, 12)
    : clamp(s.vx * 40, -35, 35)
  s.lean += (leanTarget - s.lean) * Math.min(1, ms / 90)

  // Floor
  if (s.y >= floorY && s.vy >= 0) {
    s.y = floorY
    if (s.chute) {
      s.hit = 0
      land(s, L, half)
      return
    }
    const impact = s.vy
    if (impact > s.hit) s.hit = impact
    s.vy = -impact * REST_FLOOR
    s.vx *= FLOOR_FRICTION
    if (-s.vy < LAND_V) {
      land(s, L, half)
      return
    }
  }

  // Walls
  if (s.x <= minX) {
    s.x = minX
    if (s.chute) {
      if (s.vx < 0) s.vx = 0
    } else if (canClimb && Math.abs(s.vx) < STICK_V) {
      attach(s, g, L, 'left')
      return
    } else if (s.vx < 0) s.vx = -s.vx * REST_WALL
  } else if (s.x >= maxX) {
    s.x = maxX
    if (s.chute) {
      if (s.vx > 0) s.vx = 0
    } else if (canClimb && Math.abs(s.vx) < STICK_V) {
      attach(s, g, L, 'right')
      return
    } else if (s.vx > 0) s.vx = -s.vx * REST_WALL
  }

  // Ceiling: only when thrown upwards (a drop at the top opens the parachute)
  if (s.y <= minY && s.vy < 0) {
    s.y = minY
    if (canClimb && Math.abs(s.vy) < STICK_V) {
      attach(s, g, L, 'ceiling')
      return
    }
    s.vy = -s.vy * REST_CEIL
  }
}

/** A finger went down on the character. */
export function touchStart(s: SimState, px: number, py: number, now: number) {
  s.touch = true
  s.tx = px
  s.ty = py
  s.lt = now
}

/** The finger moved. Past a small slop the character gets picked up. */
export function touchMove(
  s: SimState,
  g: Geometry,
  px: number,
  py: number,
  now: number,
) {
  if (!s.touch) return
  if (s.mode !== 'drag') {
    if (Math.hypot(px - s.tx, py - s.ty) < DRAG_SLOP) return
    const c = centerOf(s, g)
    s.mode = 'drag'
    s.x = c.cx
    s.y = c.cy
    s.ox = c.cx - s.tx
    s.oy = c.cy - s.ty
    s.lx = s.x
    s.ly = s.y
    s.vx = 0
    s.vy = 0
    s.hop = 0
    s.hopV = 0
    s.sp = 0
    s.lean = 0
    s.chute = false
  }
  const half = (SPRITE_SIZE * g.u) / 2
  const nx = clamp(px + s.ox, half, Math.max(half, g.ws - half))
  // Keep room above the head for the parachute canopy.
  const topY = half + 9 * g.u
  const ny = clamp(py + s.oy, topY, Math.max(topY, g.hs - half))
  const dt = Math.max(8, now - s.lt)
  s.vx = clamp(s.vx * 0.5 + ((nx - s.lx) / dt) * 0.5, -MAX_V, MAX_V)
  s.vy = clamp(s.vy * 0.5 + ((ny - s.ly) / dt) * 0.5, -MAX_V, MAX_V)
  s.x = nx
  s.y = ny
  s.lx = nx
  s.ly = ny
  s.lt = now
}

/** The finger lifted (or the touch was taken away when cancelled). */
export function touchEnd(s: SimState, now: number, cancelled: boolean) {
  if (!s.touch) return
  s.touch = false
  if (s.mode === 'drag') {
    const stale = now - s.lt > 90
    toAir(s, stale ? 0 : s.vx, stale ? 0 : s.vy)
    return
  }
  // A plain tap on the floor: it waves back.
  if (!cancelled && s.mode === 'surface' && s.behavior !== 'explore') {
    setBehavior(s, 'wave', 26)
    s.sp = 0
  }
}

/** Safety net: a touch that never reported its end is let go after a while. */
export function releaseStale(s: SimState, now: number) {
  if (s.touch && now - s.lt > 12000) touchEnd(s, now, true)
}

/** How long to wait before the next step. */
export function nextDelay(s: SimState): number {
  if (s.mode !== 'surface' || s.hop > 0 || s.hopV > 0) return FAST_TICK_MS
  if (s.sp > 0 || s.touch) return MOVE_TICK_MS
  return FRAME_MS
}

/** Advances the character by `dt` milliseconds. */
export function step(s: SimState, g: Geometry, o: StepOptions, dt: number) {
  const ms = Math.min(50, Math.max(1, dt))
  const L = lengths(g)
  const canClimb = o.climb && L.lr > 0

  s.acc += ms
  const frames = Math.floor(s.acc / FRAME_MS)
  s.acc -= frames * FRAME_MS
  s.frame += frames

  if (s.mode === 'drag') {
    if (!o.draggable) toAir(s, 0, 0)
    return
  }
  if (s.mode === 'air') {
    stepAir(s, g, L, canClimb, ms)
    return
  }

  if (!Number.isFinite(s.p) || s.p < 0) s.p = 0
  if (s.p > L.total) s.p = L.total
  if (!canClimb && s.p > L.lf) {
    // Climbing was switched off while it was up on a wall: it falls.
    const c = place(s.p, g)
    s.x = c.cx
    s.y = c.cy
    s.lean = 0
    toAir(s, 0, 0)
    return
  }

  if (s.touch) {
    s.sp = 0 // held still while a finger is on it
  } else {
    for (let i = 0; i < frames; i++) {
      s.left--
      if (s.left <= 0) {
        if (s.behavior === 'explore' && s.p > L.lf) s.left = 6
        else pick(s, o.activity, canClimb)
      }
    }
    // Only exploring can happen away from the floor.
    if (s.p > L.lf && s.behavior !== 'explore') setBehavior(s, 'explore', 30)

    const target =
      (g.u * 0.9 * ACTIVITY_SPEED[o.activity] * SPEED[s.behavior]) / FRAME_MS
    s.sp += (target - s.sp) * Math.min(1, ms / 160)
    if (target === 0 && s.sp < 0.002) s.sp = 0
    const dist = s.sp * ms
    if (dist > 0) {
      if (s.behavior === 'explore' && L.total > 0) {
        s.p = (((s.p + s.dir * dist) % L.total) + L.total) % L.total
      } else {
        s.p += s.dir * dist
        if (s.p < 0) {
          s.p = 0
          s.dir = 1
          s.sp *= 0.5
        } else if (s.p > L.lf) {
          s.p = L.lf
          s.dir = -1
          s.sp *= 0.5
        }
      }
    }
  }

  // Hopping (jump behavior) is a real arc under gravity.
  if (s.p > L.lf) {
    s.hop = 0
    s.hopV = 0
  } else {
    if (
      !s.touch &&
      s.behavior === 'jump' &&
      s.hop <= 0 &&
      s.hopV <= 0 &&
      s.left > 3
    ) {
      s.hopWait -= ms
      if (s.hopWait <= 0) s.hopV = 0.45 + g.u * 0.02
    }
    if (s.hop > 0 || s.hopV > 0) {
      s.hopV -= GRAV * ms
      s.hop += s.hopV * ms
      if (s.hop <= 0 && s.hopV <= 0) {
        s.hop = 0
        s.hopV = 0
        s.hopWait = 90
      }
    }
  }
}
