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

export const DEFAULT_SETTINGS: BadgeSettings = { badges: [], apiUrl: '' }

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

export function isHttpUrl(value: string): boolean {
  try {
    const url = new URL(value)
    return url.protocol === 'https:' || url.protocol === 'http:'
  } catch {
    return false
  }
}

export function normalizeBadge(value: unknown): CustomBadge | undefined {
  if (!isRecord(value)) return
  const { id, title, iconUrl } = value
  if (typeof id !== 'string' || typeof title !== 'string' || !title.trim() ||
      typeof iconUrl !== 'string' || !isHttpUrl(iconUrl)) return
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
