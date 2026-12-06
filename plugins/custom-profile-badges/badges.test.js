import { describe, expect, test } from 'bun:test'
import {
  createBadgeStore,
  isCustomBadgeId,
  normalizeBadge,
  parseRemoteBadges,
} from './badges'

const valid = {
  id: 'badge-1',
  title: 'Professional lurker',
  subtitle: 'Always watching',
  description: 'A community badge',
  iconUrl: 'https://cdn.example.com/badge.png',
  rarity: 'Epic',
  rarityColor: '#a855f7',
  buttonLabel: 'Learn more',
  buttonUrl: 'https://example.com',
  enabled: true,
}

describe('badge validation', () => {
  test('normalizes valid badge data', () => {
    expect(normalizeBadge(valid)).toMatchObject({
      id: 'badge-1',
      title: 'Professional lurker',
      rarity: 'Epic',
      rarityColor: '#a855f7',
      enabled: true,
    })
  })

  test('rejects missing titles and unsafe URL schemes', () => {
    expect(normalizeBadge({ ...valid, title: ' ' })).toBeUndefined()
    expect(normalizeBadge({ ...valid, iconUrl: 'javascript:alert(1)' })).toBeUndefined()
    expect(normalizeBadge({ ...valid, buttonUrl: 'javascript:alert(1)' })?.buttonUrl).toBe('')
  })

  test('rejects malformed identifiers and invalid colors', () => {
    expect(normalizeBadge({ ...valid, id: '../bad' })).toBeUndefined()
    expect(normalizeBadge({ ...valid, rarityColor: 'red' })?.rarityColor).toBe('#8b8b8b')
  })

  test('parses API snake_case fields and ignores malformed entries', () => {
    const result = parseRemoteBadges({
      badges: [
        { ...valid, iconUrl: undefined, icon_url: valid.iconUrl, rarityColor: undefined, rarity_color: valid.rarityColor },
        { id: 'bad-entry', title: '', icon_url: 'https://cdn.example.com/x.png' },
      ],
    })
    expect(result).toHaveLength(1)
    expect(result[0].title).toBe(valid.title)
  })
})

describe('badge store', () => {
  test('isolates badges by user and deduplicates local and remote IDs', () => {
    const store = createBadgeStore()
    const remote = normalizeBadge(valid)
    if (!remote) throw new Error('test fixture invalid')
    store.setUserBadges('10000000000000000', [remote])
    const result = store.addBadges([], '10000000000000000', [remote])
    expect(result).toHaveLength(1)
    expect(store.addBadges([], '20000000000000000')).toHaveLength(0)
    expect(isCustomBadgeId(result[0].id)).toBe(true)
  })

  test('does not display disabled badges and supports more than 200 badges', () => {
    const store = createBadgeStore()
    const badges = Array.from({ length: 250 }, (_, index) => ({
      ...valid,
      id: 'badge-' + index,
      enabled: index !== 4,
    })).map(normalizeBadge).filter(Boolean)
    const result = store.addBadges([], '10000000000000000', badges)
    expect(result).toHaveLength(249)
  })

  test('notifies subscribers when shared badge data changes', () => {
    const store = createBadgeStore()
    let notifications = 0
    const unsubscribe = store.subscribe(() => notifications++)
    store.setUserBadges('10000000000000000', [])
    store.clear()
    unsubscribe()
    expect(notifications).toBe(2)
  })
})
