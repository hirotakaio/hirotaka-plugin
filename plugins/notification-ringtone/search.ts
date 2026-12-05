/** A sound found by an online search. */
export interface OnlineSound {
  id: string
  title: string
  url: string
  creator?: string
  license?: string
  /** Milliseconds. */
  duration?: number
}

interface OpenverseResult {
  id?: string
  title?: string
  url?: string
  creator?: string
  license?: string
  duration?: number
}

const API = 'https://api.openverse.org/v1/audio/'

async function request(query: string, soundEffectsOnly: boolean) {
  const params = `q=${encodeURIComponent(query)}&page_size=20${soundEffectsOnly ? '&category=sound_effect' : ''}`
  return fetch(`${API}?${params}`)
}

/**
 * Searches Openverse, which lists openly licensed sounds, and returns the ones with a direct audio link.
 * Results are what Openverse returns: check the license before sharing anything you add.
 */
export async function searchSounds(query: string): Promise<OnlineSound[]> {
  const q = query.trim()
  if (!q) return []

  let response = await request(q, true)
  if (!response.ok) response = await request(q, false)
  if (!response.ok) throw new Error(`Search failed (${response.status})`)

  const data = (await response.json()) as { results?: OpenverseResult[] }
  const results = Array.isArray(data.results) ? data.results : []

  return results
    .filter(r => typeof r.url === 'string' && /^https:\/\//i.test(r.url))
    .map(r => ({
      id: String(r.id ?? r.url),
      title: (r.title || 'Untitled').slice(0, 60),
      url: r.url as string,
      creator: r.creator,
      license: r.license,
      duration: typeof r.duration === 'number' ? r.duration : undefined,
    }))
}

export function describe(sound: OnlineSound): string {
  const parts: string[] = []
  if (sound.creator) parts.push(sound.creator)
  if (sound.license) parts.push(`CC ${sound.license.toUpperCase()}`)
  if (sound.duration) parts.push(`${Math.max(1, Math.round(sound.duration / 1000))}s`)
  return parts.join(' · ') || 'Tap to preview'
}
