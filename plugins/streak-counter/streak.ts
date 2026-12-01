import type { FriendStreak, PersonalStreak } from './config'

const DAY_RE = /^(\d{4})-(\d{2})-(\d{2})$/
const pad = (n: number) => String(n).padStart(2, '0')

/** True for a real calendar date written as YYYY-MM-DD. */
export function isDayKey(v: unknown): v is string {
  if (typeof v !== 'string') return false
  const m = DAY_RE.exec(v)
  if (!m) return false
  const y = Number(m[1])
  const mo = Number(m[2])
  const d = Number(m[3])
  const t = new Date(Date.UTC(y, mo - 1, d))
  return t.getUTCFullYear() === y && t.getUTCMonth() === mo - 1 && t.getUTCDate() === d
}

/** The local calendar day of a timestamp, as YYYY-MM-DD. */
export function dayKey(ms: number): string {
  const d = new Date(ms)
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

/** Whole days since 1970-01-01 for a day key. Plain calendar math, so DST never skews it. */
export function dayIndex(key: string): number {
  const [y, m, d] = key.split('-').map(Number)
  return Math.round(Date.UTC(y, m - 1, d) / 86400000)
}

export function startOfDay(ms: number): number {
  const d = new Date(ms)
  return new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime()
}

/** Start of the next local day. Handles 23 and 25 hour days. */
export function endOfDay(ms: number): number {
  const d = new Date(ms)
  return new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1).getTime()
}

/**
 * Registers qualifying activity on `today`.
 * - the same day again does nothing (no double counting),
 * - the next day adds one,
 * - a skipped day starts over at one,
 * - a day earlier than the last one (clock or time zone moved back) changes nothing.
 */
export function advance<T extends PersonalStreak>(s: T, today: string): T {
  if (!s.lastDay) return { ...s, count: 1, best: Math.max(s.best, 1), lastDay: today }
  const diff = dayIndex(today) - dayIndex(s.lastDay)
  if (diff <= 0) return s
  const count = diff === 1 ? s.count + 1 : 1
  return { ...s, count, best: Math.max(s.best, count), lastDay: today }
}

/** The streak as it should be shown right now: 0 once a whole day has been missed. */
export function effectiveCount(s: PersonalStreak, nowMs: number): number {
  if (!s.lastDay || s.count <= 0) return 0
  return dayIndex(dayKey(nowMs)) - dayIndex(s.lastDay) <= 1 ? s.count : 0
}

/** Writes the reset into stored data once a streak has really expired. */
export function expireIfNeeded<T extends PersonalStreak>(s: T, nowMs: number): T {
  if (s.count > 0 && effectiveCount(s, nowMs) === 0) return { ...s, count: 0 }
  return s
}

export type Stage = 'none' | 'active' | 'cooling' | 'cold' | 'critical' | 'expired'

export interface Thresholds {
  cold: number
  critical: number
}

export interface Status {
  stage: Stage
  /** 0 to 1: how much of the at-risk day has passed. 0 unless the streak is at risk. */
  progress: number
}

/**
 * Where a streak is on its way from active to expired.
 * It only ever looks at timestamps. Nothing here changes stored data.
 */
export function streakStatus(s: PersonalStreak, nowMs: number, t: Thresholds): Status {
  if (!s.lastDay || s.count <= 0) return { stage: 'none', progress: 0 }
  const diff = dayIndex(dayKey(nowMs)) - dayIndex(s.lastDay)
  if (diff <= 0) return { stage: 'active', progress: 0 }
  if (diff > 1) return { stage: 'expired', progress: 1 }
  const start = startOfDay(nowMs)
  const progress = Math.min(1, Math.max(0, (nowMs - start) / (endOfDay(nowMs) - start)))
  const cold = Math.min(Math.max(t.cold, 0), 1)
  const critical = Math.min(Math.max(t.critical, cold), 1)
  const stage: Stage = progress >= critical ? 'critical' : progress >= cold ? 'cold' : 'cooling'
  return { stage, progress }
}

/**
 * Registers a message in the DM with a tracked friend.
 * The day only counts once both people have written on it.
 */
export function recordFriendMessage(f: FriendStreak, from: 'me' | 'them', today: string): FriendStreak {
  const later = (current: string | null) =>
    !current || dayIndex(today) > dayIndex(current) ? today : current
  const mineDay = from === 'me' ? later(f.mineDay) : f.mineDay
  const theirsDay = from === 'them' ? later(f.theirsDay) : f.theirsDay
  const base = mineDay === f.mineDay && theirsDay === f.theirsDay ? f : { ...f, mineDay, theirsDay }
  return mineDay === today && theirsDay === today ? advance(base, today) : base
}
