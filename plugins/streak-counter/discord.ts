import { Stores } from '@valenced/discord/flux'
import { React } from '@valenced/react'

// Discord's stores have no published typings, so they are read defensively:
// every lookup tolerates a missing store, a missing method and unexpected values.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Loose = any

function store(name: string): Loose {
  try {
    return (Stores as Record<string, unknown>)[name]
  } catch {
    return undefined
  }
}

export const asSnowflake = (v: unknown): string | undefined =>
  typeof v === 'string' && /^\d{5,25}$/.test(v) ? v : undefined

export interface UserInfo {
  id: string
  name: string
  bot: boolean
}

export function getCurrentUserId(): string | undefined {
  try {
    return asSnowflake(store('UserStore')?.getCurrentUser?.()?.id)
  } catch {
    return undefined
  }
}

export function getUser(id: string): UserInfo | undefined {
  try {
    const user: Loose = store('UserStore')?.getUser?.(id)
    if (!user) return undefined
    const name = user.globalName ?? user.global_name ?? user.username
    return { id, name: typeof name === 'string' && name ? name : 'Friend', bot: user.bot === true }
  } catch {
    return undefined
  }
}

/** The other person in a one-on-one DM channel, or undefined for anything else (groups, servers). */
export function getDmRecipient(channelId: unknown): string | undefined {
  try {
    if (typeof channelId !== 'string') return undefined
    const channel: Loose = store('ChannelStore')?.getChannel?.(channelId)
    if (!channel || channel.type !== 1) return undefined
    const recipients: unknown[] = Array.isArray(channel.recipients) ? channel.recipients : []
    if (recipients.length !== 1) return undefined
    const first: Loose = recipients[0]
    return asSnowflake(typeof first === 'string' ? first : first?.id)
  } catch {
    return undefined
  }
}

/** Friends that are real people (bots are never offered). */
export function listFriends(): UserInfo[] {
  try {
    const ids: unknown = store('RelationshipStore')?.getFriendIDs?.()
    if (!Array.isArray(ids)) return []
    const friends: UserInfo[] = []
    for (const raw of ids) {
      const id = asSnowflake(raw)
      const user = id ? getUser(id) : undefined
      if (user && !user.bot) friends.push(user)
    }
    return friends.sort((a, b) => a.name.localeCompare(b.name))
  } catch {
    return []
  }
}

function readIsLight(): boolean {
  try {
    const themeStore: Loose = store('ThemeStore')
    const theme: unknown = themeStore?.theme ?? themeStore?.getTheme?.()
    return theme === 'light'
  } catch {
    return false
  }
}

/** True in Discord's light theme. Falls back to dark when the theme cannot be read. */
export function useIsLightTheme(): boolean {
  const [light, setLight] = React.useState(readIsLight)
  React.useEffect(() => {
    const themeStore: Loose = store('ThemeStore')
    if (typeof themeStore?.addChangeListener !== 'function') return
    const listener = () => setLight(readIsLight())
    themeStore.addChangeListener(listener)
    listener()
    return () => {
      try {
        themeStore.removeChangeListener?.(listener)
      } catch {}
    }
  }, [])
  return light
}
