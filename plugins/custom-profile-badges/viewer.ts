import { getStore } from '@valenced/discord/flux'
import { getModules } from '@valenced/modules/finders'
import { withProps } from '@valenced/modules/finders/filters'
import { instead } from '@valenced/patcher'
import { isCustomBadgeId, isRecord } from './badges'
import type { BadgeSettings, createBadgeStore } from './badges'
import type { PluginApi } from '@valenced/plugins/types'

type BadgeDirectory = {
  getBadges(userId?: string): unknown[]
  getBadgeById(id: string | number, userId?: string): unknown
  emitChange(): void
}
type UserStore = { getCurrentUser(): { id: string } | undefined }

export function setupBadgeViewer(
  { cleanup, jsonStorage, plugin }: PluginApi<{ jsonStorage: BadgeSettings }>,
  store: ReturnType<typeof createBadgeStore>,
) {
  let currentUser: UserStore | undefined
  let resolve = (id: string | number): string | number => id
  const catalogs = new Map<string, { version: number; badges: Record<string, unknown>[] }>()

  cleanup(getStore<UserStore>('UserStore', value => { currentUser = value }))
  cleanup(getModules(
    withProps<{
      resolveProfileBadgeId(id: string): string | number | null
      toProfileBadgeLegacyId(id: string | number): string
    }>('resolveProfileBadgeId', 'toProfileBadgeLegacyId'),
    module => {
      resolve = id => typeof id === 'number' || isCustomBadgeId(id)
        ? id
        : (module.resolveProfileBadgeId(id) ?? id)
      cleanup(instead(module, 'resolveProfileBadgeId', function (args, original) {
        return isCustomBadgeId(args[0]) ? args[0] : Reflect.apply(original, this, args)
      }))
      cleanup(instead(module, 'toProfileBadgeLegacyId', function (args, original) {
        return isCustomBadgeId(args[0]) ? args[0] : Reflect.apply(original, this, args)
      }))
    },
  ))

  cleanup(getModules(
    withProps<{ getBadgeName(id: string | number): string; getBadgeAssetFromCDN(icon: string): string }>(
      'getBadgeName', 'getBadgeAssetFromCDN',
    ),
    module => cleanup(instead(module, 'getBadgeName', function (args, original) {
      if (isCustomBadgeId(args[0])) return store.getProps(args[0])?.label ?? 'Custom badge'
      return Reflect.apply(original, this, args)
    })),
  ))

  function catalog(userId: string) {
    const existing = catalogs.get(userId)
    const version = store.getSnapshot()
    if (existing?.version === version) return existing.badges
    const settings = { ...jsonStorage.cache }
    const local = userId === currentUser?.getCurrentUser()?.id ? settings.badges ?? [] : []
    const badges = store.addBadges([], userId, local).flatMap(value => {
      if (!isRecord(value) || typeof value.id !== 'string') return []
      const props = store.getProps(value.id)
      if (!props) return []
      return [{
        badge_id: props.id,
        name: props.badge.title,
        info_label: props.badge.title,
        description: props.badge.description || props.label,
        rarity: props.badge.rarity,
        rarity_color: props.badge.rarityColor,
        button_label: props.badge.buttonLabel,
        button_url: props.badge.buttonUrl,
        owned: true,
        hidden: false,
        simple_icon_raster_url: props.source.uri,
        complex_icon_static_url: props.source.uri,
        tiers: [],
        current_tier: null,
        next_tier: null,
        requirements: [],
      }]
    })
    catalogs.set(userId, { version, badges })
    return badges
  }

  function addCatalog(original: unknown[], userId: string) {
    const native = original.filter(value => !isRecord(value) || !isCustomBadgeId(value.badge_id))
    return [...native, ...catalog(userId)]
  }

  cleanup(getStore<BadgeDirectory>('BadgeDirectoryStore', directory => {
    cleanup(instead(directory, 'getBadges', function (args, original) {
      const result = Reflect.apply(original, this, args)
      const userId = args[0] ?? currentUser?.getCurrentUser()?.id
      return userId && Array.isArray(result) ? addCatalog(result, userId) : result
    }))
    cleanup(instead(directory, 'getBadgeById', function (args, original) {
      if (!isCustomBadgeId(args[0])) return Reflect.apply(original, this, args)
      const userId = args[1] ?? currentUser?.getCurrentUser()?.id
      return userId ? catalog(userId).find(badge => badge.badge_id === args[0]) : undefined
    }))
    cleanup(store.subscribe(() => {
      catalogs.clear()
      directory.emitChange()
    }))
  }))

  cleanup(getModules(
    withProps<{
      fetchBadge(...args: unknown[]): unknown
      fetchBadgeSummary(...args: unknown[]): unknown
    }>('fetchBadge', 'fetchBadgeSummary'),
    module => {
      for (const method of ['fetchBadge', 'fetchBadgeSummary'] as const) {
        cleanup(instead(module, method, function (args, original) {
          return isCustomBadgeId(args[0])
            ? Promise.resolve()
            : Reflect.apply(original, this, args)
        }))
      }
    },
  ))

  cleanup(getModules(
    withProps<Record<string, unknown>>('MAX_DISPLAYED_PROFILE_BADGES', 'getProfileBadgeIconUrl'),
    module => {
      const descriptor = Object.getOwnPropertyDescriptor(module, 'MAX_DISPLAYED_PROFILE_BADGES')
      if (!descriptor || descriptor.configurable === false) return
      const original = module.MAX_DISPLAYED_PROFILE_BADGES
      Object.defineProperty(module, 'MAX_DISPLAYED_PROFILE_BADGES', {
        configurable: true,
        enumerable: descriptor.enumerable,
        get: () => Number.MAX_SAFE_INTEGER,
      })
      cleanup(() => Object.defineProperty(module, 'MAX_DISPLAYED_PROFILE_BADGES', descriptor))
      void original
    },
  ))

  return function profileProps(props: Record<string, unknown>) {
    if (typeof props.userId !== 'string') return props
    const settings = { ...jsonStorage.cache }
    return {
      ...props,
      badges: Array.isArray(props.badges)
        ? store.addBadges(props.badges, props.userId, props.userId === currentUser?.getCurrentUser()?.id
          ? settings.badges ?? []
          : [])
        : props.badges,
      catalogBadges: Array.isArray(props.catalogBadges)
        ? addCatalog(props.catalogBadges, props.userId)
        : props.catalogBadges,
    }
  }
}
