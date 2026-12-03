import { React } from '@valenced/react'
import { RCTView } from './native'
import type { NativeViewProps, TouchLike } from './native'
import { COLORS, FRAME_MS, SIZES, randomStyle, sanitize } from './config'
import type { WidgetSettings } from './config'
import {
  centerOf,
  newSim,
  nextDelay,
  releaseStale,
  step,
  touchEnd,
  touchMove,
  touchStart,
} from './sim'
import type { Placement, SimState } from './sim'
import {
  SPRITE_SIZE,
  buildBubble,
  buildNotes,
  buildParachute,
  buildSprite,
  buildSparkles,
  buildStars,
  buildZ,
} from './sprites'
import type { Pose, Rect } from './sprites'
import { buildLabel, statusText } from './status'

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
  if (s.mode === 'air') return s.chute ? 'jump' : 'flail'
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
    case 'magic':
      return 'magic'
    case 'music':
      return 'music'
    case 'detect':
      return 'detect'
    case 'chill':
      return 'chill'
    default:
      return 'stand'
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
  const u = SIZES[settings.size].unit
  const S = SPRITE_SIZE * u
  const pl = centerOf(s, { ws: w, hs: h, u })
  const surface = pl.surface
  const onFloor = surface === 'floor'
  const pose = poseFor(s, surface)
  const { hex, accessory } = resolveColor(settings)

  const hop = onFloor ? s.hop : 0
  const music = onFloor && s.mode === 'surface' && s.behavior === 'music'
  const bob =
    onFloor &&
    ((s.behavior === 'dance' && s.frame % 2 === 0) ||
      (music && s.frame % 4 < 2))
      ? 1
      : 0
  const sway = music ? (s.frame % 8 < 4 ? -4 : 4) : 0
  const left = Math.round(pl.cx - S / 2)
  const top = Math.round(pl.cy - S / 2 - hop - bob * u)
  const airborne = s.mode === 'drag' || s.chute || s.hop > 3
  const casting = onFloor && s.mode === 'surface' && s.behavior === 'magic'
  const wizard = accessory === 12 && s.mode !== 'drag'

  // Status label: drawn at a fixed, smaller scale and kept inside the screen.
  const label = settings.showStatus ? buildLabel(statusText(s, onFloor)) : null
  const lu = Math.max(2, Math.round(u / 2))
  const labelW = label ? label.width * lu : 0
  const labelH = label ? label.height * lu : 0
  const labelLeft = Math.max(4, Math.min(w - labelW - 4, Math.round(pl.cx - labelW / 2)))
  const labelTop = Math.max(4, top - labelH - 2 * u)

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
          transform: [{ rotate: `${pl.rot + sway}deg` }, { scaleX: s.dir }],
        }}
      >
        <Pixels
          rects={
            s.mode === 'air' && s.chute
              ? [
                  ...buildParachute(),
                  ...buildSprite(pose, s.frame, hex, accessory, airborne),
                ]
              : buildSprite(pose, s.frame, hex, accessory, airborne)
          }
          u={u}
        />
      </RCTView>
      {music ? (
        <RCTView
          pointerEvents="none"
          style={{ position: 'absolute', left: left + 2 * u, top: top - 1 * u, width: 1, height: 1 }}
        >
          <Pixels rects={buildNotes(s.frame)} u={u} />
        </RCTView>
      ) : null}
      {casting || wizard ? (
        <RCTView
          pointerEvents="none"
          style={{ position: 'absolute', left, top, width: 1, height: 1 }}
        >
          <Pixels rects={buildSparkles(s.frame, casting ? 8 : 4)} u={u} />
        </RCTView>
      ) : null}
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
      {label ? (
        <RCTView
          pointerEvents="none"
          style={{ position: 'absolute', left: labelLeft, top: labelTop, width: 1, height: 1 }}
        >
          <Pixels rects={label.rects} u={lu} />
        </RCTView>
      ) : null}
    </>
  )
}
