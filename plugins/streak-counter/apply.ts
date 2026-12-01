import type { StreakData } from './config'
import { advance, expireIfNeeded, recordFriendMessage } from './streak'

export interface MessageEvent {
  /** Local calendar day of the message (YYYY-MM-DD). */
  today: string
  now: number
  /** True when the current user wrote the message. */
  mine: boolean
  /** The friend in a one-on-one DM, when the message was sent in one. */
  friendId?: string
}

/**
 * Applies one counted message to the stored data.
 * Returns the very same object when nothing changed so callers can skip the write.
 */
export function applyMessage(data: StreakData, e: MessageEvent): StreakData {
  let next = data
  const { settings } = data

  if (e.mine && settings.personalEnabled) {
    const personal = advance(data.personal, e.today)
    if (personal !== data.personal) next = { ...next, personal }
  }

  if (e.friendId && settings.friendEnabled) {
    const friend = data.friends[e.friendId]
    if (friend) {
      const updated = recordFriendMessage(friend, e.mine ? 'me' : 'them', e.today)
      if (updated !== friend) next = { ...next, friends: { ...next.friends, [e.friendId]: updated } }
    }
  }

  return next
}

/** Zeroes every streak that has really expired. Returns the same object when none did. */
export function sweep(data: StreakData, now: number): StreakData {
  let changed = false
  const personal = expireIfNeeded(data.personal, now)
  if (personal !== data.personal) changed = true
  const friends: StreakData['friends'] = {}
  for (const [id, friend] of Object.entries(data.friends)) {
    const expired = expireIfNeeded(friend, now)
    if (expired !== friend) changed = true
    friends[id] = expired
  }
  return changed ? { ...data, personal, friends } : data
}
