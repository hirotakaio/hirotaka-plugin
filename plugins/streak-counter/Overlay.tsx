import { React, ReactNative } from '@valenced/react'
import { Badge, useTicker } from './Badge'
import { COOLING_PRESETS, sanitize } from './config'
import type { BadgePosition } from './config'
import { getUser, useIsLightTheme } from './discord'
import { getStorage } from './store'
import { effectiveCount, streakStatus } from './streak'
import type { Stage } from './streak'
import type { VisualStage } from './styles'

const MAX_FRIEND_BADGES = 3
const CLOCK_MS = 30 * 1000

let owner = 0
let nextId = 1

export function releaseOwner() {
  owner = 0
}

const isVisual = (stage: Stage): stage is VisualStage =>
  stage === 'active' || stage === 'cooling' || stage === 'cold' || stage === 'critical'

function useClock(): number {
  const [now, setNow] = React.useState(Date.now)
  React.useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), CLOCK_MS)
    return () => clearInterval(id)
  }, [])
  return now
}

interface Item {
  key: string
  count: number
  stage: VisualStage
  label?: string
}

function placement(position: BadgePosition) {
  const { Platform, StatusBar } = ReactNative
  const top = Platform.OS === 'android' ? (StatusBar.currentHeight ?? 24) + 8 : 56
  const horizontal = position.endsWith('right')
    ? ({ right: 10, alignItems: 'flex-end' } as const)
    : ({ left: 10, alignItems: 'flex-start' } as const)
  return position.startsWith('top')
    ? ({ top, ...horizontal } as const)
    : ({ bottom: 96, ...horizontal } as const)
}

/** The badges, drawn above the app. Never takes touches. */
export function StreakOverlay() {
  const { View } = ReactNative

  const id = React.useRef(0)
  if (id.current === 0) id.current = nextId++
  if (owner === 0) owner = id.current
  React.useEffect(
    () => () => {
      if (owner === id.current) owner = 0
    },
    [],
  )

  const storage = getStorage()
  const data = sanitize(storage ? storage.use() : undefined)
  const { settings } = data
  const now = useClock()
  const light = useIsLightTheme()
  const frame = useTicker(1000, settings.animations && settings.showBadges)

  if (owner !== id.current || !settings.showBadges) return null

  const thresholds = COOLING_PRESETS[settings.coolingPreset]
  const items: Item[] = []

  if (settings.personalEnabled) {
    const status = streakStatus(data.personal, now, thresholds)
    const count = effectiveCount(data.personal, now)
    if (count > 0 && isVisual(status.stage)) {
      items.push({ key: 'me', count, stage: status.stage })
    }
  }

  if (settings.friendEnabled) {
    const friends: Item[] = []
    for (const [friendId, streak] of Object.entries(data.friends)) {
      const status = streakStatus(streak, now, thresholds)
      const count = effectiveCount(streak, now)
      if (count > 0 && isVisual(status.stage)) {
        friends.push({
          key: friendId,
          count,
          stage: status.stage,
          label: settings.showFriendInfo ? (getUser(friendId)?.name ?? 'Friend') : undefined,
        })
      }
    }
    friends.sort((a, b) => b.count - a.count)
    items.push(...friends.slice(0, MAX_FRIEND_BADGES))
  }

  if (items.length === 0) return null

  return (
    <View
      pointerEvents="none"
      style={{
        position: 'absolute',
        left: 0,
        right: 0,
        top: 0,
        bottom: 0,
        zIndex: 9990,
      }}
    >
      <View pointerEvents="none" style={{ position: 'absolute', ...placement(settings.position) }}>
        {items.map(item => (
          <Badge
            key={item.key}
            style={settings.style}
            stage={item.stage}
            count={item.count}
            showCount={settings.showCount}
            label={item.label}
            light={light}
            cooling={settings.cooling}
            animate={settings.animations}
            frame={frame}
          />
        ))}
      </View>
    </View>
  )
}
