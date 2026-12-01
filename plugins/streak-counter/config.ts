import { isDayKey } from './streak'

export const BADGE_STYLES = ['classic', 'neon', 'minimal', 'frost', 'animated'] as const
export type BadgeStyle = (typeof BADGE_STYLES)[number]

export const STYLE_INFO: Record<BadgeStyle, { name: string; description: string }> = {
  classic: { name: 'Classic Flame', description: 'Traditional flame and a simple counter.' },
  neon: { name: 'Neon', description: 'A softly glowing outline and text.' },
  minimal: { name: 'Minimal', description: 'Small, plain and easy to read.' },
  frost: { name: 'Frost', description: 'Icy blues that get stronger as the streak cools.' },
  animated: { name: 'Animated', description: 'A gently pulsing flame that shrinks as time runs out.' },
}

export const POSITIONS = ['top-right', 'top-left', 'bottom-right', 'bottom-left'] as const
export type BadgePosition = (typeof POSITIONS)[number]
export const POSITION_NAMES: Record<BadgePosition, string> = {
  'top-right': 'Top right',
  'top-left': 'Top left',
  'bottom-right': 'Bottom right',
  'bottom-left': 'Bottom left',
}

export interface CoolingPreset {
  name: string
  /** Fraction of the at-risk day (midnight to midnight) after which the badge counts as cold. */
  cold: number
  /** Fraction of the at-risk day after which the badge counts as critical. */
  critical: number
}

export const COOLING_PRESETS: readonly CoolingPreset[] = [
  { name: 'Relaxed', cold: 0.6, critical: 0.9 },
  { name: 'Balanced', cold: 0.5, critical: 0.8 },
  { name: 'Eager', cold: 0.3, critical: 0.6 },
]

export const MAX_FRIENDS = 10
export const MAX_STREAK = 100000

export interface Settings {
  personalEnabled: boolean
  friendEnabled: boolean
  showBadges: boolean
  cooling: boolean
  animations: boolean
  style: BadgeStyle
  showCount: boolean
  showFriendInfo: boolean
  coolingPreset: number
  position: BadgePosition
}

export interface PersonalStreak {
  count: number
  best: number
  /** Last calendar day (local, YYYY-MM-DD) that counted toward the streak. */
  lastDay: string | null
}

export interface FriendStreak extends PersonalStreak {
  /** Last day the user sent a message in the DM with this friend. */
  mineDay: string | null
  /** Last day the friend sent a message in the DM with the user. */
  theirsDay: string | null
}

export interface StreakData {
  version: 1
  settings: Settings
  personal: PersonalStreak
  friends: Record<string, FriendStreak>
}

export const DEFAULT_SETTINGS: Settings = {
  personalEnabled: true,
  friendEnabled: true,
  showBadges: true,
  cooling: true,
  animations: true,
  style: 'classic',
  showCount: true,
  showFriendInfo: true,
  coolingPreset: 1,
  position: 'top-right',
}

export const emptyPersonal = (): PersonalStreak => ({ count: 0, best: 0, lastDay: null })
export const emptyFriend = (): FriendStreak => ({
  count: 0,
  best: 0,
  lastDay: null,
  mineDay: null,
  theirsDay: null,
})

export const DEFAULT_DATA: StreakData = {
  version: 1,
  settings: DEFAULT_SETTINGS,
  personal: emptyPersonal(),
  friends: {},
}

const isObject = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' && v !== null && !Array.isArray(v)

const bool = (v: unknown, fallback: boolean) => (typeof v === 'boolean' ? v : fallback)

const count = (v: unknown) =>
  typeof v === 'number' && Number.isFinite(v) ? Math.min(MAX_STREAK, Math.max(0, Math.floor(v))) : 0

const day = (v: unknown) => (isDayKey(v) ? v : null)

function personal(v: unknown): PersonalStreak {
  if (!isObject(v)) return emptyPersonal()
  const c = count(v.count)
  const lastDay = day(v.lastDay)
  // A streak without a date cannot be continued, so it is dropped.
  return { count: lastDay ? c : 0, best: Math.max(count(v.best), lastDay ? c : 0), lastDay }
}

function friend(v: unknown): FriendStreak {
  if (!isObject(v)) return emptyFriend()
  return { ...personal(v), mineDay: day(v.mineDay), theirsDay: day(v.theirsDay) }
}

export function sanitizeSettings(v: unknown): Settings {
  const s = isObject(v) ? v : {}
  const d = DEFAULT_SETTINGS
  return {
    personalEnabled: bool(s.personalEnabled, d.personalEnabled),
    friendEnabled: bool(s.friendEnabled, d.friendEnabled),
    showBadges: bool(s.showBadges, d.showBadges),
    cooling: bool(s.cooling, d.cooling),
    animations: bool(s.animations, d.animations),
    style: BADGE_STYLES.includes(s.style as BadgeStyle) ? (s.style as BadgeStyle) : d.style,
    showCount: bool(s.showCount, d.showCount),
    showFriendInfo: bool(s.showFriendInfo, d.showFriendInfo),
    coolingPreset:
      typeof s.coolingPreset === 'number' && COOLING_PRESETS[s.coolingPreset]
        ? s.coolingPreset
        : d.coolingPreset,
    position: POSITIONS.includes(s.position as BadgePosition)
      ? (s.position as BadgePosition)
      : d.position,
  }
}

/** Turns whatever is on disk (missing, corrupted or from an older version) into valid data. */
export function sanitize(raw: unknown): StreakData {
  const r = isObject(raw) ? raw : {}
  const friends: Record<string, FriendStreak> = {}
  if (isObject(r.friends)) {
    for (const [id, value] of Object.entries(r.friends)) {
      if (!/^\d{5,25}$/.test(id)) continue
      if (Object.keys(friends).length >= MAX_FRIENDS) break
      friends[id] = friend(value)
    }
  }
  return {
    version: 1,
    settings: sanitizeSettings(r.settings),
    personal: personal(r.personal),
    friends,
  }
}
