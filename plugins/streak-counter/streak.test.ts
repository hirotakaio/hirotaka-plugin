import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { applyMessage, sweep } from './apply'
import { DEFAULT_DATA, emptyFriend, emptyPersonal, sanitize } from './config'
import type { StreakData } from './config'
import {
  advance,
  dayKey,
  effectiveCount,
  endOfDay,
  expireIfNeeded,
  isDayKey,
  recordFriendMessage,
  startOfDay,
  streakStatus,
} from './streak'

const at = (y: number, m: number, d: number, h = 12, min = 0) =>
  new Date(y, m - 1, d, h, min).getTime()
const T = { cold: 0.5, critical: 0.8 }

describe('personal streak', () => {
  it('follows the Monday to Friday example', () => {
    let s = emptyPersonal()
    s = advance(s, '2026-03-02') // Monday
    assert.equal(s.count, 1)
    for (let i = 0; i < 9; i++) s = advance(s, '2026-03-03') // Tuesday, 10 messages
    assert.equal(s.count, 2)
    for (let i = 0; i < 5; i++) s = advance(s, '2026-03-04') // Wednesday
    assert.equal(s.count, 3)
    assert.equal(effectiveCount(s, at(2026, 3, 5)), 3) // Thursday: still alive
    assert.equal(effectiveCount(s, at(2026, 3, 6)), 0) // Friday morning: expired
    s = advance(s, '2026-03-06')
    assert.equal(s.count, 1)
    assert.equal(s.best, 3)
  })

  it('never counts the same day twice', () => {
    const once = advance(emptyPersonal(), '2026-05-01')
    assert.deepEqual(advance(once, '2026-05-01'), once)
  })

  it('does not go backwards when the clock or time zone moves back', () => {
    const s = { count: 4, best: 4, lastDay: '2026-05-10' }
    assert.deepEqual(advance(s, '2026-05-09'), s)
    assert.equal(effectiveCount(s, at(2026, 5, 9)), 4)
  })

  it('handles month and year boundaries', () => {
    assert.equal(advance({ count: 5, best: 5, lastDay: '2026-12-31' }, '2027-01-01').count, 6)
    assert.equal(advance({ count: 5, best: 5, lastDay: '2028-02-28' }, '2028-02-29').count, 6)
    assert.equal(advance({ count: 5, best: 5, lastDay: '2028-02-29' }, '2028-03-01').count, 6)
    assert.equal(advance({ count: 5, best: 5, lastDay: '2028-02-28' }, '2028-03-01').count, 1)
  })

  it('uses the local calendar day around midnight', () => {
    assert.equal(dayKey(at(2026, 6, 1, 23, 59)), '2026-06-01')
    assert.equal(dayKey(at(2026, 6, 2, 0, 0)), '2026-06-02')
  })

  it('expireIfNeeded only resets a streak that has really expired', () => {
    const s = { count: 3, best: 3, lastDay: '2026-03-04' }
    assert.equal(expireIfNeeded(s, at(2026, 3, 5, 23, 59)), s)
    assert.deepEqual(expireIfNeeded(s, at(2026, 3, 6, 0, 1)), { count: 0, best: 3, lastDay: '2026-03-04' })
  })
})

describe('cooling', () => {
  const s = { count: 3, best: 3, lastDay: '2026-03-04' }

  it('is active on the day the streak was kept', () => {
    assert.equal(streakStatus(s, at(2026, 3, 4, 23, 59), T).stage, 'active')
  })

  it('progresses from cooling to cold to critical on the following day', () => {
    assert.equal(streakStatus(s, at(2026, 3, 5, 0, 1), T).stage, 'cooling')
    assert.equal(streakStatus(s, at(2026, 3, 5, 11, 0), T).stage, 'cooling')
    assert.equal(streakStatus(s, at(2026, 3, 5, 12, 0), T).stage, 'cold')
    assert.equal(streakStatus(s, at(2026, 3, 5, 19, 0), T).stage, 'cold')
    assert.equal(streakStatus(s, at(2026, 3, 5, 19, 12), T).stage, 'critical')
    assert.equal(streakStatus(s, at(2026, 3, 5, 23, 59), T).stage, 'critical')
  })

  it('expires only when the whole day has been missed', () => {
    assert.equal(streakStatus(s, at(2026, 3, 6, 0, 0), T).stage, 'expired')
  })

  it('does not change stored data', () => {
    const copy = { ...s }
    streakStatus(s, at(2026, 3, 5, 20), T)
    assert.deepEqual(s, copy)
  })

  it('reports no stage for an empty streak', () => {
    assert.equal(streakStatus(emptyPersonal(), Date.now(), T).stage, 'none')
  })

  it('measures the day from real local midnights', () => {
    const noon = at(2026, 3, 5)
    assert.ok(startOfDay(noon) < noon && noon < endOfDay(noon))
  })
})

describe('friend streak', () => {
  it('needs both people on the same day', () => {
    let f = emptyFriend()
    f = recordFriendMessage(f, 'me', '2026-04-01')
    assert.equal(f.count, 0)
    f = recordFriendMessage(f, 'me', '2026-04-01')
    assert.equal(f.count, 0)
    f = recordFriendMessage(f, 'them', '2026-04-01')
    assert.equal(f.count, 1)
    assert.equal(f.lastDay, '2026-04-01')
  })

  it('does not double count repeated events', () => {
    let f = recordFriendMessage(recordFriendMessage(emptyFriend(), 'me', '2026-04-01'), 'them', '2026-04-01')
    const again = recordFriendMessage(f, 'them', '2026-04-01')
    assert.deepEqual(again, f)
    f = recordFriendMessage(recordFriendMessage(f, 'them', '2026-04-02'), 'me', '2026-04-02')
    assert.equal(f.count, 2)
  })

  it('does not combine halves from different days', () => {
    let f = recordFriendMessage(emptyFriend(), 'me', '2026-04-01')
    f = recordFriendMessage(f, 'them', '2026-04-02')
    assert.equal(f.count, 0)
    f = recordFriendMessage(f, 'me', '2026-04-02')
    assert.equal(f.count, 1)
  })

  it('starts over after a missed day', () => {
    let f = recordFriendMessage(recordFriendMessage(emptyFriend(), 'me', '2026-04-01'), 'them', '2026-04-01')
    f = recordFriendMessage(recordFriendMessage(f, 'me', '2026-04-03'), 'them', '2026-04-03')
    assert.equal(f.count, 1)
    assert.equal(f.best, 1)
  })
})

describe('stored data', () => {
  it('falls back to defaults for missing or corrupted data', () => {
    assert.deepEqual(sanitize(undefined), DEFAULT_DATA)
    assert.deepEqual(sanitize('nope'), DEFAULT_DATA)
    assert.deepEqual(sanitize(null), DEFAULT_DATA)
    assert.deepEqual(sanitize([]), DEFAULT_DATA)
  })

  it('repairs bad values and drops bad friends', () => {
    const data = sanitize({
      settings: { style: 'rainbow', cooling: 'yes', coolingPreset: 99, position: 'middle', animations: false },
      personal: { count: -5, best: 'x', lastDay: '2026-13-45' },
      friends: { abc: {}, '123456789012345678': { count: 3, best: 2, lastDay: '2026-04-01', mineDay: 5 } },
    })
    assert.equal(data.settings.style, 'classic')
    assert.equal(data.settings.cooling, true)
    assert.equal(data.settings.animations, false)
    assert.equal(data.settings.coolingPreset, 1)
    assert.equal(data.settings.position, 'top-right')
    assert.deepEqual(data.personal, emptyPersonal())
    assert.deepEqual(Object.keys(data.friends), ['123456789012345678'])
    assert.equal(data.friends['123456789012345678'].best, 3)
    assert.equal(data.friends['123456789012345678'].mineDay, null)
  })

  it('validates day keys', () => {
    assert.ok(isDayKey('2028-02-29'))
    assert.ok(!isDayKey('2027-02-29'))
    assert.ok(!isDayKey('2026-1-1'))
    assert.ok(!isDayKey(20260101))
  })
})

describe('applying messages', () => {
  const FRIEND = '123456789012345678'
  const base = (): StreakData => ({
    ...DEFAULT_DATA,
    friends: { [FRIEND]: emptyFriend() },
  })
  const evt = (today: string, mine: boolean, friendId?: string) => ({
    today,
    now: at(2026, 4, 1),
    mine,
    friendId,
  })

  it('counts my messages for the personal streak only', () => {
    const next = applyMessage(base(), evt('2026-04-01', true))
    assert.equal(next.personal.count, 1)
    assert.equal(next.friends[FRIEND].count, 0)
  })

  it('does not count other people for the personal streak', () => {
    const data = base()
    assert.equal(applyMessage(data, evt('2026-04-01', false)), data)
  })

  it('returns the same object for repeated events so nothing is rewritten', () => {
    const once = applyMessage(base(), evt('2026-04-01', true))
    assert.equal(applyMessage(once, evt('2026-04-01', true)), once)
  })

  it('tracks friends only when selected and only when both wrote', () => {
    let data = applyMessage(base(), evt('2026-04-01', true, FRIEND))
    assert.equal(data.friends[FRIEND].count, 0)
    data = applyMessage(data, evt('2026-04-01', false, FRIEND))
    assert.equal(data.friends[FRIEND].count, 1)
    const stranger = applyMessage(data, evt('2026-04-02', false, '999999999999999999'))
    assert.equal(stranger, data)
  })

  it('respects the enable switches', () => {
    const off = { ...base(), settings: { ...DEFAULT_DATA.settings, personalEnabled: false, friendEnabled: false } }
    assert.equal(applyMessage(off, evt('2026-04-01', true, FRIEND)), off)
  })

  it('sweeps only expired streaks', () => {
    const data = { ...base(), personal: { count: 2, best: 2, lastDay: '2026-04-01' } }
    assert.equal(sweep(data, at(2026, 4, 2)), data)
    assert.equal(sweep(data, at(2026, 4, 3)).personal.count, 0)
  })
})
