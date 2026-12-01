import type { JsonStorage } from '@valenced/json-storage'
import { applyMessage, sweep } from './apply'
import { sanitize } from './config'
import type { StreakData } from './config'
import { asSnowflake, getCurrentUserId, getDmRecipient } from './discord'
import { dayKey } from './streak'

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Loose = any

let storage: JsonStorage<StreakData> | undefined
let ready: Promise<StreakData> | undefined
let working: StreakData | undefined
let queue: Promise<unknown> = Promise.resolve()

/** Message ids that were already counted. Guards against the same event arriving twice. */
const seen = new Set<string>()
const SEEN_LIMIT = 500

/** Only these message types are real messages. Joins, pins, calls and so on are not. */
const COUNTABLE_TYPES = new Set([0, 19])
const CLOCK_TOLERANCE_MS = 10 * 60 * 1000

export function attach(next: JsonStorage<StreakData>) {
  storage = next
  working = undefined
  queue = Promise.resolve()
  seen.clear()
  // Wait for the file before the first write so saved data is never replaced by defaults.
  ready = next.get().then(sanitize, () => sanitize(undefined))
}

export function ensureAttached(next: JsonStorage<StreakData>) {
  if (storage !== next) attach(next)
}

export function detach() {
  storage = undefined
  ready = undefined
  working = undefined
  seen.clear()
}

export function getStorage(): JsonStorage<StreakData> | undefined {
  return storage
}

/**
 * Changes the stored data. Changes run one after another, so quick events never overwrite each other.
 * Return the same object to skip the write.
 */
export function update(change: (data: StreakData) => StreakData): Promise<void> {
  const target = storage
  const load = ready
  if (!target || !load) return Promise.resolve()
  queue = queue
    .then(async () => {
      if (working === undefined) working = await load
      const changed = change(working)
      if (changed === working) return
      const next = sanitize(changed)
      working = next
      await target.set(next, true)
    })
    .catch(() => {})
  return queue.then(() => undefined)
}

/** Expires streaks that really ran out while Discord was closed. */
export function sweepExpired() {
  void update(data => sweep(data, Date.now()))
}

function toMs(value: unknown): number | undefined {
  if (typeof value === 'number' && Number.isFinite(value)) return value
  if (typeof value === 'string') {
    const ms = Date.parse(value)
    return Number.isNaN(ms) ? undefined : ms
  }
  if (typeof value === 'object' && value !== null && 'valueOf' in value) {
    const raw = (value as { valueOf(): unknown }).valueOf()
    return typeof raw === 'number' && Number.isFinite(raw) ? raw : undefined
  }
  return undefined
}

function remember(id: string) {
  seen.add(id)
  if (seen.size > SEEN_LIMIT) {
    const oldest = seen.values().next().value
    if (oldest !== undefined) seen.delete(oldest)
  }
}

/**
 * Handles Discord's MESSAGE_CREATE event.
 * Only ids, authorship and timestamps are looked at. Message content is never read or stored.
 */
export function handleMessageCreate(payload: Record<string, unknown>) {
  try {
    if (!storage) return
    const message: Loose = payload.message
    if (!message || payload.optimistic === true || payload.isPushNotification === true) return

    const id = message.id
    if (typeof id !== 'string' || seen.has(id)) return
    if (message.type !== undefined && !COUNTABLE_TYPES.has(message.type)) return

    const author: Loose = message.author
    const authorId = asSnowflake(author?.id)
    if (!authorId || author?.bot === true || author?.system === true) return

    const me = getCurrentUserId()
    if (!me) return

    remember(id)

    const now = Date.now()
    const sent = toMs(message.timestamp)
    const at = sent !== undefined && Math.abs(now - sent) <= CLOCK_TOLERANCE_MS ? sent : now
    const mine = authorId === me

    const other = getDmRecipient(payload.channelId ?? message.channel_id)
    const friendId = other && (mine || other === authorId) ? other : undefined

    const today = dayKey(at)
    void update(data => applyMessage(data, { today, now, mine, friendId }))
  } catch {}
}
