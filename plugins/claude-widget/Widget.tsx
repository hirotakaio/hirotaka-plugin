import { React } from '@valenced/react'
import { RCTView } from './native'
import { COLORS, SIZES, TICK_MS, randomStyle, sanitize } from './config'
import type { WidgetSettings } from './config'
import { newSim, place, step } from './sim'
import type { SimState } from './sim'
import { SPRITE_SIZE, buildBubble, buildSprite, buildZ } from './sprites'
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

function poseFor(
  behavior: SimState['behavior'],
  surface: string,
): Pose {
  if (surface !== 'floor') return 'climb'
  switch (behavior) {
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
    default:
      return 'stand'
  }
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
  sizeRef.current = size
  settingsRef.current = settings

  const active = owner === id.current && settings.enabled

  React.useEffect(() => {
    if (!active) return
    let alive = true
    const loop = () => {
      if (!alive) return
      try {
        const { w, h } = sizeRef.current
        if (w > 0 && h > 0) {
          const s = settingsRef.current
          step(
            sim.current,
            { ws: w, hs: h, u: SIZES[s.size].unit },
            s.activity,
            s.climb,
          )
          setTick(t => (t + 1) % 1000000)
        }
      } catch {}
      setTimeout(loop, TICK_MS)
    }
    setTimeout(loop, TICK_MS)
    return () => {
      alive = false
    }
  }, [active])

  if (!active) return null

  const { w, h } = size
  const root = (
    <RCTView
      pointerEvents="none"
      style={ROOT}
      onLayout={e => {
        const { width, height } = e.nativeEvent.layout
        if (width !== sizeRef.current.w || height !== sizeRef.current.h) {
          setSize({ w: width, h: height })
        }
      }}
    >
      {w > 0 && h > 0 ? renderCharacter(sim.current, settings, w, h) : null}
    </RCTView>
  )
  return root
}

function renderCharacter(
  s: SimState,
  settings: WidgetSettings,
  w: number,
  h: number,
) {
  const u = SIZES[settings.size].unit
  const S = SPRITE_SIZE * u
  const pl = place(s.p, { ws: w, hs: h, u })
  const onFloor = pl.surface === 'floor'
  const pose = poseFor(s.behavior, pl.surface)
  const { hex, accessory } = resolveColor(settings)

  const elapsed = s.total - s.left
  const jump =
    onFloor && s.behavior === 'jump'
      ? Math.sin(Math.PI * ((elapsed % 10) / 10)) * 5
      : 0
  const bob = onFloor && s.behavior === 'dance' && s.frame % 2 === 0 ? 1 : 0
  const left = Math.round(pl.cx - S / 2)
  const top = Math.round(pl.cy - S / 2 - (jump + bob) * u)

  return (
    <>
      <RCTView
        style={{
          position: 'absolute',
          left,
          top,
          width: S,
          height: S,
          transform: [{ rotate: `${pl.rot}deg` }, { scaleX: s.dir }],
        }}
      >
        <Pixels rects={buildSprite(pose, s.frame, hex, accessory, jump > 0.6)} u={u} />
      </RCTView>
      {onFloor && s.behavior === 'think' ? (
        <RCTView
          style={{ position: 'absolute', left: left + 5 * u, top: top - 11 * u, width: 1, height: 1 }}
        >
          <Pixels rects={buildBubble(s.frame, hex)} u={u} />
        </RCTView>
      ) : null}
      {onFloor && s.behavior === 'sleep' ? (
        <RCTView
          style={{ position: 'absolute', left: left + 8 * u, top: top + 5 * u, width: 1, height: 1 }}
        >
          <Pixels rects={buildZ(s.frame)} u={u} />
        </RCTView>
      ) : null}
    </>
  )
}
