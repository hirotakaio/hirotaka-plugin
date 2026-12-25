import { React } from '@valenced/react'
import { RCTView } from './native'
import { DEFAULT_SETTINGS, DENSITIES, SPEEDS, sanitize } from './config'
import type { SnowSettings } from './config'

interface Storage {
  use(): SnowSettings | undefined
}

interface Flake {
  x: number
  y: number
  size: number
  speed: number
  drift: number
  opacity: number
}

let storage: Storage | undefined
export function setStorage(next: Storage | undefined) {
  if (next) storage = next
}

function createFlakes(count: number, width: number, height: number): Flake[] {
  return Array.from({ length: count }, () => ({
    x: Math.random() * width,
    y: Math.random() * height,
    size: 2 + Math.random() * 3.5,
    speed: 18 + Math.random() * 34,
    drift: -7 + Math.random() * 14,
    opacity: 0.35 + Math.random() * 0.55,
  }))
}

export function Snowfall() {
  const settings = sanitize(storage?.use())
  const [bounds, setBounds] = React.useState({ width: 0, height: 0 })
  const [, redraw] = React.useState(0)
  const flakes = React.useRef<Flake[]>([])
  const boundsRef = React.useRef(bounds)
  const settingsRef = React.useRef(settings)
  boundsRef.current = bounds
  settingsRef.current = settings

  React.useEffect(() => {
    if (!settings.enabled) return
    let active = true
    let timer: ReturnType<typeof setTimeout> | undefined
    let previous = Date.now()

    const frame = () => {
      if (!active) return
      const now = Date.now()
      const dt = Math.min(50, now - previous) / 1000
      previous = now
      const { width, height } = boundsRef.current
      const current = settingsRef.current

      if (width > 0 && height > 0) {
        const count = DENSITIES[current.density].count
        if (flakes.current.length !== count) {
          flakes.current = createFlakes(count, width, height)
        }
        const multiplier = SPEEDS[current.speed].multiplier
        for (const flake of flakes.current) {
          flake.y += flake.speed * multiplier * dt
          flake.x += flake.drift * dt
          if (flake.y > height + 8) {
            flake.y = -8
            flake.x = Math.random() * width
          }
          if (flake.x < -8) flake.x = width + 8
          if (flake.x > width + 8) flake.x = -8
        }
        redraw(value => (value + 1) % 100000)
      }
      timer = setTimeout(frame, 40)
    }

    timer = setTimeout(frame, 40)
    return () => {
      active = false
      if (timer !== undefined) clearTimeout(timer)
    }
  }, [settings.enabled])

  if (!settings.enabled) return null

  return (
    <RCTView
      pointerEvents="none"
      style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, overflow: 'hidden', zIndex: 10 }}
      onLayout={event => {
        const { width, height } = event.nativeEvent.layout
        if (width !== boundsRef.current.width || height !== boundsRef.current.height) {
          flakes.current = []
          setBounds({ width, height })
        }
      }}
    >
      {flakes.current.map((flake, index) => (
        <RCTView
          key={index}
          pointerEvents="none"
          style={{
            position: 'absolute',
            left: 0,
            top: 0,
            width: flake.size,
            height: flake.size,
            borderRadius: flake.size,
            backgroundColor: '#F4FAFF',
            opacity: flake.opacity,
            transform: [{ translateX: flake.x }, { translateY: flake.y }],
          }}
        />
      ))}
    </RCTView>
  )
}
