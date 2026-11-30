import { React } from '@valenced/react'
import { RCTView } from './native'
import type { NativeViewProps, TouchLike } from './native'
import { COLORS, FRAME_MS, SIZES, randomStyle, sanitize } from './config'
import type { WidgetSettings } from './config'
import {
  centerOf,
  clamp,
  newSim,
  nextDelay,
  releaseStale,
  step,
  touchEnd,
  touchMove,
  touchStart,
} from './sim'
import type { Behavior, Placement, SimState } from './sim'
import {
  SPRITE_SIZE,
  buildBubble,
  buildSprite,
  buildStars,
  buildStatus,
  buildZ,
} from './sprites'
import type { Pose, Rect } from './sprites'

interface Storage {
  use(): WidgetSettings
}

let storage: Storage | undefined
let launchStyle: { color: number; accessory: number } | undefined
let owner = 0
let nextId = 1

export function setStorage(next: Storage | undefined) {
  storage = next
}

export function rollLaunchStyle(enabled: boolean) {
  launchStyle = enabled ? randomStyle() : undefined
}

export function releaseOwner() {
  owner = 0
}

const ROOT = {
  position: 'absolute',
  left: 0,
  top: 0,
  right: 0,
  bottom: 0,
  zIndex: 9999,
} as const

const HIT_SLOP = { top: 14, bottom: 14, left: 14, right: 14 }

/** Draws rectangles (in grid units) as absolutely positioned native views. */
export function Pixels({ rects, u }: { rects: Rect[]; u: number }) {
  return (
    <>
      {rects.map((r, i) => (
        <RCTView
          key={i}
          style={{
            position: 'absolute',
            left: Math.round(r.x * u),
            top: Math.round(r.y * u),
            width: Math.round(r.w * u),
            height: Math.round(r.h * u),
            backgroundColor: r.c,
          }}
        />
      ))}
    </>
  )
}

export function resolveColor(settings: WidgetSettings) {
  const style = launchStyle ?? settings
  return {
    hex: COLORS[style.color % COLORS.length].hex,
    accessory: style.accessory,
  }
}

function poseFor(s: SimState, surface: Placement['surface']): Pose {
  if (s.mode === 'drag') return 'jump'
  if (s.mode === 'air') return 'flail'
  if (surface !== 'floor') return 'climb'
  switch (s.behavior) {
    case 'walk':
    case 'explore':
      return 'walk'
    case 'crawl':
      return 'crawl'
    case 'sleep':
      return 'sleep'
    case 'read':
      return 'read'
    case 'think':
      return 'think'
    case 'jump':
      return 'jump'
    case 'wave':
      return 'wave'
    case 'dance':
      return 'dance'
    case 'type':
      return 'type'
    case 'stretch':
      return 'stretch'
    case 'dizzy':
      return 'dizzy'
    default:
      return 'stand'
  }
}

const LABELS: Record<Behavior, string> = {
  walk: 'WALKING',
  idle: 'CHILLING',
  crawl: 'CRAWLING',
  sleep: 'SLEEPING',
  read: 'READING',
  think: 'THINKING',
  jump: 'JUMPING',
  wave: 'HELLO!',
  dance: 'DANCING',
  explore: 'EXPLORING',
  type: 'TYPING',
  stretch: 'STRETCHING',
  dizzy: 'DIZZY',
}

const ONLINE = '#23A55A'
const IDLE = '#F0B232'
const BUSY = '#F23F43'

function statusFor(s: SimState, surface: Placement['surface']) {
  if (s.mode === 'drag') return { label: 'PUT ME DOWN!', dots: -1, dot: BUSY }
  if (s.mode === 'air') return { label: 'WHEEE!', dots: -1, dot: BUSY }
  if (surface !== 'floor') return { label: 'CLIMBING', dots: -1, dot: ONLINE }
  const typing = s.behavior === 'think' || s.behavior === 'type'
  return {
    label: LABELS[s.behavior],
    dots: typing ? 1 + (Math.floor(s.frame / 3) % 3) : -1,
    dot:
      s.behavior === 'sleep' ? IDLE : s.behavior === 'dizzy' ? BUSY : ONLINE,
  }
}

function point(e: TouchLike): { x: number; y: number } | null {
  const n = e.nativeEvent
  const t = n.touches && n.touches.length > 0 ? n.touches[0] : undefined
  const x = typeof n.pageX === 'number' ? n.pageX : t?.pageX
  const y = typeof n.pageY === 'number' ? n.pageY : t?.pageY
  return typeof x === 'number' && typeof y === 'number' ? { x, y } : null
}

export function ClaudeWidget() {
  const id = React.useRef(0)
  if (id.current === 0) id.current = nextId++
  if (owner === 0) owner = id.current
  React.useEffect(
    () => () => {
      if (owner === id.current) owner = 0
    },
    [],
  )

  const settings = sanitize(storage ? storage.use() : undefined)
  const [size, setSize] = React.useState({ w: 0, h: 0 })
  const [, setTick] = React.useState(0)
  const sim = React.useRef<SimState>(newSim())
  const sizeRef = React.useRef(size)
  const settingsRef = React.useRef(settings)
  const lastBump = React.useRef(0)
  sizeRef.current = size
  settingsRef.current = settings

  const active = owner === id.current && settings.enabled

  React.useEffect(() => {
    if (!active) return
    let alive = true
    let timer: ReturnType<typeof setTimeout> | undefined
    let last = Date.now()
    const loop = () => {
      if (!alive) return
      let delay = FRAME_MS
      try {
        const now = Date.now()
        const dt = now - last
        last = now
        const { w, h } = sizeRef.current
        if (w > 0 && h > 0) {
          const s = settingsRef.current
          const st = sim.current
          if (!s.draggable && st.touch) touchEnd(st, now, true)
          releaseStale(st, now)
          step(
            st,
            { ws: w, hs: h, u: SIZES[s.size].unit },
            { activity: s.activity, climb: s.climb, draggable: s.draggable },
            dt,
          )
          delay = nextDelay(st)
          setTick(t => (t + 1) % 1000000)
        }
      } catch {}
      timer = setTimeout(loop, delay)
    }
    timer = setTimeout(loop, FRAME_MS)
    return () => {
      alive = false
      if (timer !== undefined) clearTimeout(timer)
    }
  }, [active])

  if (!active) return null

  const bump = () => setTick(t => (t + 1) % 1000000)
  const geo = () => ({
    ws: sizeRef.current.w,
    hs: sizeRef.current.h,
    u: SIZES[settingsRef.current.size].unit,
  })
  const handlers: Partial<NativeViewProps> = {
    pointerEvents: 'auto',
    hitSlop: HIT_SLOP,
    onStartShouldSetResponder: () => true,
    onResponderTerminationRequest: () => false,
    onResponderGrant: e => {
      try {
        const pt = point(e)
        if (pt) touchStart(sim.current, pt.x, pt.y, Date.now())
      } catch {}
    },
    onResponderMove: e => {
      try {
        const pt = point(e)
        if (!pt) return
        const now = Date.now()
        touchMove(sim.current, geo(), pt.x, pt.y, now)
        if (now - lastBump.current >= 16) {
          lastBump.current = now
          bump()
        }
      } catch {}
    },
    onResponderRelease: () => {
      try {
        touchEnd(sim.current, Date.now(), false)
        bump()
      } catch {}
    },
    onResponderTerminate: () => {
      try {
        touchEnd(sim.current, Date.now(), true)
        bump()
      } catch {}
    },
  }

  const { w, h } = size
  return (
    <RCTView
      pointerEvents={settings.draggable ? 'box-none' : 'none'}
      style={ROOT}
      onLayout={e => {
        const { width, height } = e.nativeEvent.layout
        if (width !== sizeRef.current.w || height !== sizeRef.current.h) {
          setSize({ w: width, h: height })
        }
      }}
    >
      {w > 0 && h > 0
        ? renderCharacter(
            sim.current,
            settings,
            w,
            h,
            settings.draggable ? handlers : undefined,
          )
        : null}
    </RCTView>
  )
}

function renderCharacter(
  s: SimState,
  settings: WidgetSettings,
  w: number,
  h: number,
  touch?: Partial<NativeViewProps>,
) {
  const { unit: u, text: tu } = SIZES[settings.size]
  const S = SPRITE_SIZE * u
  const pl = centerOf(s, { ws: w, hs: h, u })
  const surface = pl.surface
  const onFloor = surface === 'floor'
  const pose = poseFor(s, surface)
  const { hex, accessory } = resolveColor(settings)

  const hop = onFloor ? s.hop : 0
  const bob = onFloor && s.behavior === 'dance' && s.frame % 2 === 0 ? 1 : 0
  const left = Math.round(pl.cx - S / 2)
  const baseTop = Math.round(pl.cy - S / 2)
  const top = Math.round(pl.cy - S / 2 - hop - bob * u)
  const airborne = s.mode === 'drag' || s.hop > 3

  // Status pill, placed on the open side of the character.
  const pill = settings.showStatus
    ? (() => {
        const st = statusFor(s, surface)
        const badge = buildStatus(st.label, st.dots, hex, st.dot)
        const bw = badge.w * tu
        const bh = badge.h * tu
        const gap = 4
        let extra = 0
        if (onFloor && s.mode === 'surface') {
          if (s.behavior === 'think') extra = 11 * u
          else if (s.behavior === 'sleep') extra = 5 * u
        }
        let bl = left + S / 2 - bw / 2
        let bt = baseTop - bh - gap - extra
        if (surface === 'right') {
          bl = left - bw - gap
          bt = baseTop + S / 2 - bh / 2
        } else if (surface === 'left') {
          bl = left + S + gap
          bt = baseTop + S / 2 - bh / 2
        } else if (surface === 'ceiling' || bt < 2) {
          bt = baseTop + S + gap
        }
        bl = Math.round(clamp(bl, 2, Math.max(2, w - bw - 2)))
        bt = Math.round(clamp(bt, 2, Math.max(2, h - bh - 2)))
        return (
          <RCTView
            pointerEvents="none"
            style={{ position: 'absolute', left: bl, top: bt, width: 1, height: 1 }}
          >
            <Pixels rects={badge.rects} u={tu} />
          </RCTView>
        )
      })()
    : null

  return (
    <>
      <RCTView
        {...touch}
        style={{
          position: 'absolute',
          left,
          top,
          width: S,
          height: S,
          transform: [{ rotate: `${pl.rot}deg` }, { scaleX: s.dir }],
        }}
      >
        <Pixels rects={buildSprite(pose, s.frame, hex, accessory, airborne)} u={u} />
      </RCTView>
      {onFloor && s.mode === 'surface' && s.behavior === 'think' ? (
        <RCTView
          pointerEvents="none"
          style={{ position: 'absolute', left: left + 5 * u, top: top - 11 * u, width: 1, height: 1 }}
        >
          <Pixels rects={buildBubble(s.frame, hex)} u={u} />
        </RCTView>
      ) : null}
      {onFloor && s.mode === 'surface' && s.behavior === 'sleep' ? (
        <RCTView
          pointerEvents="none"
          style={{ position: 'absolute', left: left + 8 * u, top: top + 5 * u, width: 1, height: 1 }}
        >
          <Pixels rects={buildZ(s.frame)} u={u} />
        </RCTView>
      ) : null}
      {onFloor && s.mode === 'surface' && s.behavior === 'dizzy' ? (
        <RCTView
          pointerEvents="none"
          style={{ position: 'absolute', left, top: top - 2 * u, width: 1, height: 1 }}
        >
          <Pixels rects={buildStars(s.frame)} u={u} />
        </RCTView>
      ) : null}
      {pill}
    </>
  )
}
