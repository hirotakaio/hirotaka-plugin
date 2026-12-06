import { React } from '@valenced/react'
import { RCTView } from './native'
import { FRAME_MS, DENSITIES, PALETTES, SIZES, SPEEDS, sanitize } from './config'
import type { PetalSettings } from './config'
import { createPetals, resize, step } from './sim'
import type { Petal } from './sim'

interface Storage {
  use(): PetalSettings | undefined
}

let storage: Storage | undefined
let owner = 0
let nextId = 1

export function setStorage(next: Storage | undefined) {
  storage = next
}

export function releaseOwner() {
  owner = 0
}

/** Covers the whole screen, never catches touches and sits above the app. */
const ROOT = {
  position: 'absolute',
  left: 0,
  top: 0,
  right: 0,
  bottom: 0,
  zIndex: 9999,
  overflow: 'hidden',
} as const

function renderPetal(p: Petal, index: number, basePx: number, colors: readonly string[]) {
  const s = basePx * p.scale
  const width = Math.max(4, Math.round(s))
  const height = Math.max(3, Math.round(s * 0.72))
  // Looks like the petal turns over as it falls.
  const turn = Math.max(0.2, Math.abs(Math.cos(p.flip)))
  return (
    <RCTView
      key={index}
      pointerEvents="none"
      style={{
        position: 'absolute',
        left: 0,
        top: 0,
        width,
        height,
        backgroundColor: colors[p.color % colors.length],
        opacity: p.alpha,
        borderTopLeftRadius: width * 0.5,
        borderBottomRightRadius: width * 0.5,
        borderTopRightRadius: width * 0.12,
        borderBottomLeftRadius: width * 0.12,
        transform: [
          { translateX: p.x },
          { translateY: p.y },
          { rotate: `${p.rot}deg` },
          { scaleX: turn },
        ],
      }}
    />
  )
}

export function SakuraPetals() {
  const id = React.useRef(0)
  if (id.current === 0) id.current = nextId++
  // Several mount points can exist, but only one shows petals.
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
  const petals = React.useRef<Petal[]>([])
  const sizeRef = React.useRef(size)
  const settingsRef = React.useRef(settings)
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
      try {
        const now = Date.now()
        const dt = now - last
        last = now
        const { w, h } = sizeRef.current
        if (w > 0 && h > 0) {
          const s = settingsRef.current
          const count = DENSITIES[s.density].count
          if (petals.current.length === 0) {
            petals.current = createPetals(count, w, h)
          } else if (petals.current.length !== count) {
            resize(petals.current, count, w, h)
          }
          step(petals.current, w, h, dt, SPEEDS[s.speed].mult, s.wind, now)
          setTick(t => (t + 1) % 1000000)
        }
      } catch {}
      timer = setTimeout(loop, FRAME_MS)
    }
    timer = setTimeout(loop, FRAME_MS)
    return () => {
      alive = false
      if (timer !== undefined) clearTimeout(timer)
    }
  }, [active])

  if (!active) return null

  const { w, h } = size
  const colors = PALETTES[settings.palette].colors
  const basePx = SIZES[settings.size].px
  return (
    <RCTView
      pointerEvents="none"
      style={ROOT}
      onLayout={e => {
        const { width, height } = e.nativeEvent.layout
        if (width !== sizeRef.current.w || height !== sizeRef.current.h) {
          // The screen changed shape (rotation): start the petals over.
          petals.current = []
          setSize({ w: width, h: height })
        }
      }}
    >
      {w > 0 && h > 0
        ? petals.current.map((p, i) => renderPetal(p, i, basePx, colors))
        : null}
    </RCTView>
  )
}
