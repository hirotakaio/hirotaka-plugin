export type BadgeRarity = 'Common' | 'Rare' | 'Epic' | 'Mythic' | 'Custom'

export interface CustomBadge {
  id: string
  title: string
  subtitle: string
  description: string
  iconUrl: string
  rarity: BadgeRarity
  rarityColor: string
  buttonLabel: string
  buttonUrl: string
  enabled: boolean
}

export interface BadgeSettings {
  badges: CustomBadge[]
  apiUrl: string
}

export interface BadgeProps {
  id: string
  userId: string
  source: { uri: string }
  label: string
  badge: CustomBadge
}

export const DEFAULT_SETTINGS: BadgeSettings = { badges: [], apiUrl: '' }

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

export function isHttpUrl(value: string): boolean {
  try {
    const url = new URL(value)
    return (url.protocol === 'https:' || url.protocol === 'http:') &&
      url.username === '' && url.password === ''
  } catch {
    return false
  }
}

export function isCustomBadgeId(value: unknown): value is string {
  return typeof value === 'string' && value.startsWith('cpb-')
}

export function normalizeBadge(value: unknown): CustomBadge | undefined {
  if (!isRecord(value)) return
  const { id, title, iconUrl } = value
  if (typeof id !== 'string' || !/^[a-zA-Z0-9_-]{1,64}$/.test(id) ||
      typeof title !== 'string' || !title.trim() || typeof iconUrl !== 'string' ||
      !isHttpUrl(iconUrl)) return
  const text = (key: string, fallback = '') =>
    typeof value[key] === 'string' ? value[key] as string : fallback
  const rarity = text('rarity', 'Common')
  return {
    id,
    title: title.trim().slice(0, 48),
    subtitle: text('subtitle').slice(0, 80),
    description: text('description').slice(0, 240),
    iconUrl,
    rarity: (['Common', 'Rare', 'Epic', 'Mythic', 'Custom'].includes(rarity) ? rarity : 'Custom') as BadgeRarity,
    rarityColor: /^#[0-9a-f]{6}$/i.test(text('rarityColor')) ? text('rarityColor') : '#8b8b8b',
    buttonLabel: text('buttonLabel').slice(0, 32),
    buttonUrl: isHttpUrl(text('buttonUrl')) ? text('buttonUrl') : '',
    enabled: value.enabled !== false,
  }
}

export function parseRemoteBadges(value: unknown): CustomBadge[] {
  if (!isRecord(value) || !Array.isArray(value.badges)) return []
  return value.badges.map(item => {
    if (!isRecord(item)) return
    return normalizeBadge({
      id: item.id, title: item.title, subtitle: item.subtitle, description: item.description,
      iconUrl: item.iconUrl ?? item.icon_url, rarity: item.rarity,
      rarityColor: item.rarityColor ?? item.rarity_color,
      buttonLabel: item.buttonLabel ?? item.button_label,
      buttonUrl: item.buttonUrl ?? item.button_url, enabled: item.enabled,
    })
  }).filter((item): item is CustomBadge => !!item)
}

export function createBadgeStore() {
  let users = new Map<string, CustomBadge[]>()
  let version = 0
  const listeners = new Set<() => void>()
  const props = new Map<string, BadgeProps>()

  function notify() {
    props.clear()
    version++
    for (const listener of listeners) listener()
  }

  return {
    subscribe(listener: () => void) {
      listeners.add(listener)
      return () => listeners.delete(listener)
    },
    getSnapshot: () => version,
    setUserBadges(userId: string, badges: CustomBadge[]) {
      users = new Map(users)
      users.set(userId, badges)
      notify()
    },
    clear() {
      users.clear()
      notify()
    },
    getProps: (id: string) => props.get(id),
    addBadges(original: unknown[], userId: string, local: CustomBadge[] = []) {
      const native = original.filter(value =>
        !isRecord(value) || typeof value.id !== 'string' || !isCustomBadgeId(value.id),
      )
      const merged = [...local, ...(users.get(userId) ?? [])].filter(badge => badge.enabled)
      const unique = new Map(merged.map(badge => [badge.id, badge]))
      const custom = [...unique.values()].map(badge => {
        const id = 'cpb-' + userId + '-' + badge.id
        const label = [badge.title, badge.subtitle].filter(Boolean).join(' · ')
        props.set(id, { id, userId, source: { uri: badge.iconUrl }, label, badge })
        return { id, description: label, icon: 'dummy', iconSrc: badge.iconUrl }
      })
      return custom.length ? [...native, ...custom] : native
    },
  }
}
