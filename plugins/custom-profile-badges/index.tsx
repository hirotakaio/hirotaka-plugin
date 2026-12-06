import { getStore } from '@valenced/discord/flux'
import { getModules } from '@valenced/modules/finders'
import { withName } from '@valenced/modules/finders/filters'
import { before, instead } from '@valenced/patcher'
import { React, ReactJSXRuntime } from '@valenced/react'
import { useSyncExternalStore } from 'react'
import { DEFAULT_SETTINGS, isRecord, parseRemoteBadges } from './badges'
import type { BadgeSettings, CustomBadge } from './badges'
import SettingsComponent from './settings'

type UseBadges = (user: { userId: string } | null) => unknown[]
type UserStore = { getCurrentUser(): { id: string } | undefined }
type CustomProps = { id: string; userId: string; label: string; badge: CustomBadge; source: { uri: string } }

const users = new Map<string, CustomBadge[]>()
const props = new Map<string, CustomProps>()
const listeners = new Set<() => void>()
let version = 0
let currentUserId: string | undefined
const inFlight = new Map<string, Promise<void>>()
const lastFetched = new Map<string, number>()
const refreshInterval = 5 * 60 * 1000

function notify() {
  props.clear()
  version++
  for (const listener of listeners) listener()
}
function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}
function addBadges(original: unknown[], userId: string, local: CustomBadge[]) {
  const native = original.filter(item => !isRecord(item) || typeof item.id !== 'string' || !item.id.startsWith('cpb-'))
  const combined = [...local.filter(b => b.enabled), ...(users.get(userId) ?? []).filter(b => b.enabled)]
  const unique = new Map(combined.map(b => [b.id, b]))
  const custom = [...unique.values()].map(badge => {
    const id = 'cpb-' + userId + '-' + badge.id
    const label = [badge.title, badge.subtitle].filter(Boolean).join(' · ')
    props.set(id, { id, userId, label, badge, source: { uri: badge.iconUrl } })
    return { id, description: badge.title, icon: 'dummy', iconSrc: badge.iconUrl }
  })
  return [...native, ...custom]
}
async function fetchUserBadges(apiUrl: string, userId: string) {
  if (!apiUrl || !/^https:\/\//i.test(apiUrl)) return
  if (Date.now() - (lastFetched.get(userId) ?? 0) < refreshInterval) return
  const pending = inFlight.get(userId)
  if (pending) return pending
  const task = (async () => {
    const response = await fetch(apiUrl.replace(/\/+$/, '') + '/v1/users/' + encodeURIComponent(userId) + '/badges')
    if (!response.ok) throw new Error('Badge API returned ' + response.status)
    users.set(userId, parseRemoteBadges(await response.json()))
    lastFetched.set(userId, Date.now())
    notify()
  })().finally(() => inFlight.delete(userId))
  inFlight.set(userId, task)
  return task
}

export default plugin<{ jsonStorage: BadgeSettings }>({
  jsonStorage: { load: true, default: DEFAULT_SETTINGS },
  start({ cleanup, jsonStorage, plugin }) {
    cleanup(getStore<UserStore>('UserStore', value => {
      currentUserId = value.getCurrentUser()?.id
    }))
    cleanup(jsonStorage.subscribe(() => notify()))
    cleanup(() => {
      users.clear(); props.clear(); inFlight.clear(); lastFetched.clear()
      currentUserId = undefined
      notify()
    })

    cleanup(getModules(withName<UseBadges>('useBadges'), module => {
      if (!('default' in module) || typeof module.default !== 'function') return
      cleanup(instead(module, 'default', function (args, original) {
        useSyncExternalStore(subscribe, () => version)
        const result = Reflect.apply(original, this, args)
        const user = args[0]
        if (!user?.userId || !Array.isArray(result)) return result
        const settings = { ...DEFAULT_SETTINGS, ...jsonStorage.cache }
        const ownProfile = user.userId === currentUserId
        if (!ownProfile) {
          void fetchUserBadges(settings.apiUrl, user.userId).catch(error => plugin.reportError(error))
        }
        return addBadges(result, user.userId, ownProfile ? settings.badges : [])
      }))
    }, { returnNamespace: true, max: Infinity }))

    function patchBadgeProps(args: unknown[]) {
      const component = args[0]
      const type = isRecord(component) ? component.type : component
      const name = typeof type === 'function' ? type.name : undefined
      if (name !== 'ProfileBadge' || !isRecord(args[1])) return args
      const badge = props.get(String(args[1].id ?? ''))
      if (!badge) return args
      args[1] = {
        ...args[1], label: badge.label,
        description: badge.badge.description || badge.label,
        iconSrc: badge.badge.iconUrl,
      }
      return args
    }
    cleanup(
      before(ReactJSXRuntime, 'jsx', patchBadgeProps),
      before(ReactJSXRuntime, 'jsxs', patchBadgeProps),
      before(React, 'createElement', patchBadgeProps),
    )
  },
  stop({ plugin }) { plugin.requireReload() },
  SettingsComponent,
})
