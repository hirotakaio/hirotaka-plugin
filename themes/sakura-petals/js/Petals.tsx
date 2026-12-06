import { React } from '@valenced/react'
import { RCTView } from './native'
import { FRAME_MS, DENSITIES, PALETTES, SIZES, SPEEDS, sanitize } from './config'
import type { PetalSettings } from './config'
import { createPetals, resize, step } from './sim'
import type { Petal } from './sim'

interface Storage {
  use(): PetalSettings | undefined
}

type OwnerListener = (isOwner: boolean) => void

let storage: Storage | undefined
let owner = 0
let nextId = 1
const ownerListeners = new Map<number, OwnerListener>()

export function setStorage(next: Storage | undefined) {
  // Keep the storage hook stable for already-mounted components.
  if (next) storage = next
}

function registerOwner(id: number, listener: OwnerListener) {
  ownerListeners.set(id, listener)
  listener(owner === id)
  if (owner === 0) {
    owner = id
    listener(true)
  }
}

function unregisterOwner(id: number) {
  ownerListeners.delete(id)
  if (owner !== id) return
  owner = 0
  const next = ownerListeners.entries().next()
  if (!next.done) {
    owner = next.value[0]
    next.value[1](true)
  }
}

export function releaseOwner() {
  if (owner === 0) return
  const previousOwner = owner
  owner = 0
  ownerListeners.get(previousOwner)?.(false)
}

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

  const [isOwner, setIsOwner] = React.useState(false)
  React.useEffect(() => {
    registerOwner(id.current, setIsOwner)
    return () => unregisterOwner(id.current)
  }, [])

  const settings = sanitize(storage?.use())
  const [size, setSize] = React.useState({ w: 0, h: 0 })
  const [, setTick] = React.useState(0)
  const petals = React.useRef<Petal[]>([])
  const sizeRef = React.useRef(size)
  const settingsRef = React.useRef(settings)
  sizeRef.current = size
  settingsRef.current = settings

  const active = isOwner && settings.enabled

  React.useEffect(() => {
    if (!active) return
    let alive = true
    let timer: ReturnType<typeof setTimeout> | undefined
    let last = Date.now()

    const loop = () => {
      if (!alive) return
      const now = Date.now()
      const dt = now - last
      last = now
      const { w, h } = sizeRef.current

      if (w > 0 && h > 0) {
        const currentSettings = settingsRef.current
        const count = DENSITIES[currentSettings.density].count
        if (petals.current.length === 0) {
          petals.current = createPetals(count, w, h)
        } else if (petals.current.length !== count) {
          resize(petals.current, count, w, h)
        }
        step(
          petals.current,
          w,
          h,
          dt,
          SPEEDS[currentSettings.speed].mult,
          currentSettings.wind,
          now,
        )
        setTick(tick => (tick + 1) % 1000000)
      }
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
      onLayout={event => {
        const { width, height } = event.nativeEvent.layout
        if (width !== sizeRef.current.w || height !== sizeRef.current.h) {
          petals.current = []
          setSize({ w: width, h: height })
        }
      }}
    >
      {w > 0 && h > 0
        ? petals.current.map((petal, index) => renderPetal(petal, index, basePx, colors))
        : null}
    </RCTView>
  )
}
