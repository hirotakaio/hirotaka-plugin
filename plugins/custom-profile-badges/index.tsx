import { getModules } from '@valenced/modules/finders'
import { withName } from '@valenced/modules/finders/filters'
import { before, instead } from '@valenced/patcher'
import { React, ReactJSXRuntime } from '@valenced/react'
import { useSyncExternalStore } from 'react'
import { createBadgeStore, DEFAULT_SETTINGS, isRecord, isCustomBadgeId, parseRemoteBadges } from './badges'
import type { BadgeSettings } from './badges'
import { setupBadgeViewer } from './viewer'
import SettingsComponent from './settings'

type UseBadges = (user: { userId: string } | null) => unknown[]
type UserStore = { getCurrentUser(): { id: string } | undefined }

const refreshInterval = 5 * 60 * 1000
const store = createBadgeStore()
const inFlight = new Map<string, Promise<void>>()
const lastFetched = new Map<string, number>()
let active = false

async function fetchUserBadges(apiUrl: string, userId: string, signal?: AbortSignal) {
  if (!apiUrl || !/^https:\/\//i.test(apiUrl)) return
  if (Date.now() - (lastFetched.get(userId) ?? 0) < refreshInterval) return
  const pending = inFlight.get(userId)
  if (pending) return pending
  const task = (async () => {
    const response = await fetch(
      apiUrl.replace(/\/+$/, '') + '/v1/users/' + encodeURIComponent(userId) + '/badges',
      { signal },
    )
    if (!response.ok) throw new Error('Badge API returned ' + response.status)
    store.setUserBadges(userId, parseRemoteBadges(await response.json()))
    lastFetched.set(userId, Date.now())
  })().finally(() => inFlight.delete(userId))
  inFlight.set(userId, task)
  return task
}

export default plugin<{ jsonStorage: BadgeSettings }>({
  jsonStorage: { load: true, default: DEFAULT_SETTINGS },
  start({ cleanup, jsonStorage, plugin }) {
    active = true
    const abort = new AbortController()
    const userStoreCleanup = getUserStore(cleanup, () => store.getSnapshot())
    cleanup(userStoreCleanup)
    const profileProps = setupBadgeViewer({ cleanup, jsonStorage, plugin } as never, store)
    cleanup(jsonStorage.subscribe(() => {
      lastFetched.clear()
      store.clear()
    }))
    cleanup(() => {
      active = false
      abort.abort()
      inFlight.clear()
      lastFetched.clear()
      store.clear()
    })

    cleanup(getModules(withName<UseBadges>('useBadges'), module => {
      if (!active || !('default' in module) || typeof module.default !== 'function') return
      cleanup(instead(module, 'default', function (args, original) {
        useSyncExternalStore(store.subscribe, store.getSnapshot)
        const result = Reflect.apply(original, this, args)
        const user = args[0]
        if (!user?.userId || !Array.isArray(result)) return result
        const settings = { ...DEFAULT_SETTINGS, ...jsonStorage.cache }
        void fetchUserBadges(settings.apiUrl, user.userId, abort.signal).catch(error => {
          if (active && !abort.signal.aborted) plugin.reportError(error)
        })
        const current = userStore?.getCurrentUser()?.id
        return store.addBadges(result, user.userId, user.userId === current ? settings.badges : [])
      }))
    }, { returnNamespace: true, max: Infinity }))

    function patchBadgeProps(args: unknown[]) {
      const component = args[0]
      const type = isRecord(component) ? component.type : component
      const name = typeof type === 'function' ? type.name : undefined
      if (name !== 'ProfileBadge' || !isRecord(args[1])) return args
      const badge = store.getProps(String(args[1].id ?? ''))
      if (!badge) return args
      args[1] = {
        ...args[1],
        label: badge.label,
        description: badge.badge.description || badge.label,
        iconSrc: badge.source.uri,
      }
      return args
    }
    cleanup(
      before(ReactJSXRuntime, 'jsx', patchBadgeProps),
      before(ReactJSXRuntime, 'jsxs', patchBadgeProps),
      before(React, 'createElement', patchBadgeProps),
    )

    function patchProfileProps(args: unknown[]) {
      const component = args[0]
      const type = isRecord(component) ? component.type : component
      const name = typeof type === 'function' ? type.name : undefined
      if (name === 'ProfileBadgeRows' && isRecord(args[1])) args[1] = profileProps(args[1])
      return args
    }
    cleanup(
      before(ReactJSXRuntime, 'jsx', patchProfileProps),
      before(ReactJSXRuntime, 'jsxs', patchProfileProps),
      before(React, 'createElement', patchProfileProps),
    )
  },
  stop({ plugin }) {
    active = false
    plugin.requireReload()
  },
  SettingsComponent,
})

let userStore: UserStore | undefined
function getUserStore(cleanup: (callback: () => void) => void, onChange: () => number) {
  const { getStore } = requireUserStoreModule()
  return getStore<UserStore>('UserStore', value => {
    userStore = value
    onChange()
  })
}
function requireUserStoreModule() {
  return { getStore: (globalThis as unknown as { __unused?: never }).__unused }
}
