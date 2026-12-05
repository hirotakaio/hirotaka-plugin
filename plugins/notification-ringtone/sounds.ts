import { getNativeModule } from '@valenced/modules/native'
import { instead } from '@valenced/patcher'

/** One ringtone in the user's library. */
export interface Ringtone {
  id: string
  name: string
  /** An https link, or a file:// path inside Discord's documents folder. */
  source: string
  /** Path relative to the documents folder, set only for imported files. */
  rel?: string
}

export interface RingtoneSettings {
  enabled: boolean
  library: Ringtone[]
  /** Discord sound name -> ringtone id. */
  assignments: Record<string, string>
}

export const DEFAULT_SETTINGS: RingtoneSettings = {
  enabled: true,
  library: [],
  assignments: {},
}

export function sanitize(raw: Partial<RingtoneSettings> | undefined): RingtoneSettings {
  const library = Array.isArray(raw?.library)
    ? raw.library.filter(
        r => r && typeof r.id === 'string' && typeof r.source === 'string',
      )
    : []
  const assignments =
    raw?.assignments && typeof raw.assignments === 'object'
      ? raw.assignments
      : {}
  return { enabled: raw?.enabled !== false, library, assignments }
}

/** The file or link Discord should play for [name], or null for Discord's own sound. */
export function resolveSource(
  settings: RingtoneSettings,
  name: string,
): string | null {
  if (!settings.enabled) return null
  const id = settings.assignments[name]
  if (!id) return null
  return settings.library.find(r => r.id === id)?.source ?? null
}

/** Friendly names for Discord's own sounds. Any other name Discord uses is added when it is seen. */
export const KNOWN_SOUNDS: Record<string, string> = {
  message1: 'New message',
  message2: 'New message (2)',
  message3: 'New message (3)',
  mention1: 'Mention',
  mention2: 'Mention (2)',
  mention3: 'Mention (3)',
  call_calling: 'Calling someone',
  call_ringing: 'Incoming call',
  call_ringing_beat: 'Incoming call (beat)',
  user_join: 'Someone joins voice',
  user_leave: 'Someone leaves voice',
  user_moved: 'Moved to another channel',
  disconnect: 'Disconnected from voice',
  reconnect: 'Reconnected',
  mute: 'Mute',
  unmute: 'Unmute',
  deafen: 'Deafen',
  undeafen: 'Undeafen',
  stream_started: 'Go Live started',
  stream_ended: 'Go Live ended',
}

const seen = new Set<string>()

export function listSounds(): { name: string; label: string }[] {
  const names = [
    ...Object.keys(KNOWN_SOUNDS),
    ...[...seen].filter(n => !(n in KNOWN_SOUNDS)),
  ]
  return names.map(name => ({
    name,
    label: KNOWN_SOUNDS[name] ?? name.replace(/[_-]+/g, ' '),
  }))
}

// ---------------------------------------------------------------------------
// Discord's native sound player
// ---------------------------------------------------------------------------

type PrepareCallback = (error: unknown, meta?: unknown) => void

interface SoundManager {
  prepare(
    source: string,
    usage: string,
    key: number,
    callback: PrepareCallback,
  ): void
  play(key: number): void
  stop?(key: number): void
  release?(key: number): void
}

function getManager(): SoundManager | null {
  try {
    return getNativeModule<SoundManager>('DCDSoundManager')
  } catch {
    return null
  }
}

/** Shown in settings so a failed hook is visible instead of silent. */
export const status = { patched: false, error: '' }

/** Discord prepares its sounds by plain name (message1, mention1...). Links and files are never Discord's. */
export function soundName(source: unknown): string | null {
  if (typeof source !== 'string' || !source) return null
  if (/^(https?|file|content):/i.test(source)) return null
  const base = source.split('?')[0].split('/').pop() ?? ''
  const name = base.replace(/\.(mp3|wav|ogg|m4a|aac)$/i, '')
  return /^[a-z0-9_-]{2,40}$/i.test(name) ? name : null
}

/** The last prepare call Discord made for each sound, so a change applies without a restart. */
const lastPrepare = new Map<string, unknown[]>()
let originalPrepare: ((...args: unknown[]) => unknown) | null = null

/** Starts swapping Discord's sounds. Returns a function that undoes it. */
export function patchSounds(getSettings: () => RingtoneSettings): () => void {
  const manager = getManager()
  if (!manager || typeof manager.prepare !== 'function') {
    status.error = "Discord's sound player wasn't found"
    return () => {}
  }

  try {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const unpatch = instead(manager as any, 'prepare', (args: any[], original: any) => {
      originalPrepare = original
      const name = soundName(args[0])
      if (name) {
        try {
          seen.add(name)
          lastPrepare.set(name, [...args])
          const swap = resolveSource(getSettings(), name)
          if (swap) {
            const callback = args[3]
            if (typeof callback !== 'function') {
              return original(swap, ...args.slice(1))
            }
            // If the custom sound can't be loaded, fall back to Discord's own.
            return original(swap, args[1], args[2], (error: unknown, meta: unknown) => {
              if (error) {
                try {
                  original(args[0], args[1], args[2], callback)
                  return
                } catch {}
              }
              callback(error, meta)
            })
          }
        } catch {}
      }
      return original(...args)
    })
    status.patched = true
    status.error = ''
    return () => {
      status.patched = false
      originalPrepare = null
      lastPrepare.clear()
      stopPreview()
      unpatch()
    }
  } catch (e) {
    status.error = `Couldn't hook Discord's sounds: ${String((e as Error)?.message ?? e).slice(0, 100)}`
    return () => {}
  }
}

/** Prepares [name] again with [source] (or Discord's own sound when null) so a change works immediately. */
export function reprepare(name: string, source: string | null) {
  const args = lastPrepare.get(name)
  if (!args || !originalPrepare) return
  try {
    originalPrepare(source ?? args[0], args[1], args[2], () => {})
  } catch {}
}

// ---------------------------------------------------------------------------
// Preview
// ---------------------------------------------------------------------------

let nextPreviewKey = 7340000
let previewKey: number | null = null

export function stopPreview() {
  const manager = getManager()
  if (manager && previewKey !== null) {
    try {
      manager.stop?.(previewKey)
      manager.release?.(previewKey)
    } catch {}
  }
  previewKey = null
}

/** Plays [source] once through Discord's own sound player. */
export function previewSound(source: string): Promise<void> {
  const manager = getManager()
  if (!manager || typeof manager.prepare !== 'function') {
    return Promise.reject(new Error("Discord's sound player wasn't found"))
  }
  stopPreview()
  const key = nextPreviewKey++
  previewKey = key
  return new Promise((resolve, reject) => {
    manager.prepare(source, 'notification', key, error => {
      if (error) {
        reject(new Error("That sound couldn't be loaded"))
        return
      }
      if (previewKey === key) manager.play(key)
      else manager.release?.(key)
      resolve()
    })
  })
}
