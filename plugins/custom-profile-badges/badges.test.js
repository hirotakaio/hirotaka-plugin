import test from 'node:test'
import assert from 'node:assert/strict'
import {
  createBadgeStore,
  isCustomBadgeId,
  normalizeBadge,
  parseRemoteBadges,
} from './badges.ts'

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

test('normalizes valid badge data', () => {
  assert.equal(normalizeBadge(valid)?.title, 'Professional lurker')
  assert.equal(normalizeBadge(valid)?.rarity, 'Epic')
})

test('rejects invalid titles, identifiers and unsafe icon URLs', () => {
  assert.equal(normalizeBadge({ ...valid, title: ' ' }), undefined)
  assert.equal(normalizeBadge({ ...valid, id: '../bad' }), undefined)
  assert.equal(normalizeBadge({ ...valid, iconUrl: 'javascript:alert(1)' }), undefined)
})

test('sanitizes optional button URLs and rarity colors', () => {
  assert.equal(normalizeBadge({ ...valid, buttonUrl: 'javascript:alert(1)' })?.buttonUrl, '')
  assert.equal(normalizeBadge({ ...valid, rarityColor: 'red' })?.rarityColor, '#8b8b8b')
})

test('parses API snake_case fields and ignores malformed entries', () => {
  const result = parseRemoteBadges({
    badges: [
      { ...valid, iconUrl: undefined, icon_url: valid.iconUrl, rarityColor: undefined, rarity_color: valid.rarityColor },
      { id: 'bad-entry', title: '', icon_url: 'https://cdn.example.com/x.png' },
    ],
  })
  assert.equal(result.length, 1)
  assert.equal(result[0].title, valid.title)
})

test('isolates users and deduplicates local and remote badges', () => {
  const store = createBadgeStore()
  const remote = normalizeBadge(valid)
  assert.ok(remote)
  store.setUserBadges('10000000000000000', [remote])
  const result = store.addBadges([], '10000000000000000', [remote])
  assert.equal(result.length, 1)
  assert.equal(store.addBadges([], '20000000000000000').length, 0)
  assert.equal(isCustomBadgeId(result[0].id), true)
})

test('supports more than 200 badges and excludes disabled badges', () => {
  const store = createBadgeStore()
  const badges = Array.from({ length: 250 }, (_, index) =>
    normalizeBadge({ ...valid, id: 'badge-' + index, enabled: index !== 4 }),
  ).filter(Boolean)
  assert.equal(store.addBadges([], '10000000000000000', badges).length, 249)
})

test('notifies subscribers when shared badge data changes', () => {
  const store = createBadgeStore()
  let notifications = 0
  const unsubscribe = store.subscribe(() => notifications++)
  store.setUserBadges('10000000000000000', [])
  store.clear()
  unsubscribe()
  assert.equal(notifications, 2)
})
