export type Level = 'safe' | 'warn' | 'risky'

export interface LinkVerdict {
  level: Level
  reasons: string[]
}

export interface LinkSafetyOptions {
  enabled: boolean
  showSafe: boolean
}

export const DEFAULT_OPTIONS: LinkSafetyOptions = {
  enabled: true,
  showSafe: true,
}

// Paste your custom emoji here, like '<:safe:123456789012345678>'.
// Animated ones look like '<a:safe:123456789012345678>'.
// Keep the unicode ones until you have the IDs.
export const BADGES: Record<Level, string> = {
  safe: '🟢',
  warn: '🟡',
  risky: '🔴',
}

export const LABELS: Record<Level, string> = {
  safe: 'Safe',
  warn: 'Careful',
  risky: 'Risky',
}

const TRUSTED = new Set([
  'discord.com',
  'discord.gg',
  'discordapp.com',
  'discordapp.net',
  'youtube.com',
  'youtu.be',
  'github.com',
  'wikipedia.org',
  'google.com',
  'tenor.com',
  'giphy.com',
  'klipy.com',
  'reddit.com',
  'spotify.com',
  'twitch.tv',
  'x.com',
  'twitter.com',
])

const SHORTENERS = new Set([
  'bit.ly',
  'tinyurl.com',
  't.co',
  'goo.gl',
  'is.gd',
  'cutt.ly',
  'rb.gy',
  'ow.ly',
  'shorturl.at',
  'tiny.cc',
])

const RISKY_TLDS = new Set([
  'zip', 'mov', 'tk', 'ml', 'ga', 'cf', 'gq', 'top', 'xyz', 'click',
  'work', 'country', 'rest', 'support', 'loan', 'icu', 'cyou',
])

// brand word -> official registrable domains
const BRANDS: Record<string, string[]> = {
  discord: ['discord.com', 'discord.gg', 'discordapp.com', 'discordapp.net', 'discord.media'],
  steam: ['steampowered.com', 'steamcommunity.com', 'steamstatic.com'],
  paypal: ['paypal.com', 'paypal.me'],
  google: ['google.com', 'googleusercontent.com', 'goo.gl'],
  apple: ['apple.com', 'icloud.com'],
  microsoft: ['microsoft.com', 'live.com', 'office.com'],
  roblox: ['roblox.com'],
  netflix: ['netflix.com'],
  amazon: ['amazon.com'],
  instagram: ['instagram.com'],
  facebook: ['facebook.com'],
}

const LURES = ['free-nitro', 'freenitro', 'nitro-gift', 'giveaway', 'claim', 'airdrop', 'gift-card']

const SECOND_LEVEL = new Set(['co', 'com', 'org', 'net', 'gov', 'ac', 'edu'])

const URL_PATTERN = /https?:\/\/[^\s<>()]+/gi
const TRAILING = /[.,!?;:'"*_~]+$/
const ALREADY_BADGED = /^ \| \S+ (?:Safe|Careful|Risky)/

function registrable(host: string): string {
  const parts = host.split('.')
  if (parts.length <= 2) return host
  const tld = parts[parts.length - 1]
  const second = parts[parts.length - 2]
  if (tld.length === 2 && SECOND_LEVEL.has(second)) return parts.slice(-3).join('.')
  return parts.slice(-2).join('.')
}

export function checkLink(url: string): LinkVerdict {
  const match = /^(https?):\/\/([^/?#]*)([^]*)$/i.exec(url)
  if (!match) return { level: 'warn', reasons: ['Could not read this link'] }

  const scheme = match[1].toLowerCase()
  let authority = match[2]
  const reasons: string[] = []
  let risky = false
  let warn = false

  if (authority.includes('@')) {
    risky = true
    reasons.push('Has "@" in the address. Real site is after the "@"')
    authority = authority.slice(authority.lastIndexOf('@') + 1)
  }

  const host = authority.replace(/:\d+$/, '').toLowerCase()
  const isIp = /^\d{1,3}(\.\d{1,3}){3}$/.test(host) || host.startsWith('[')
  if (isIp) {
    risky = true
    reasons.push('Uses a raw IP address, not a name')
  }

  if (host.split('.').some(label => label.startsWith('xn--'))) {
    risky = true
    reasons.push('Look-alike letters (punycode) in the domain')
  }

  const domain = isIp ? host : registrable(host)
  const tld = host.split('.').pop() ?? ''
  const flat = host.replace(/[.-]/g, '')

  if (!isIp) {
    for (const [brand, official] of Object.entries(BRANDS)) {
      if (flat.includes(brand) && !official.includes(domain)) {
        risky = true
        reasons.push(`Looks like ${brand}, but it is not ${brand}`)
        break
      }
    }
    if (LURES.some(lure => host.includes(lure))) {
      risky = true
      reasons.push('Scam-style words in the domain')
    }
    if (SHORTENERS.has(domain)) {
      warn = true
      reasons.push('Short link. Real target is hidden')
    }
    if (RISKY_TLDS.has(tld)) {
      warn = true
      reasons.push(`".${tld}" domains are often abused`)
    }
    if (host.split('.').length > 4) {
      warn = true
      reasons.push('Many subdomains')
    }
  }

  if (scheme === 'http') {
    warn = true
    reasons.push('Not encrypted (http)')
  }

  if (risky) return { level: 'risky', reasons }
  if (!isIp && TRUSTED.has(domain) && !warn) return { level: 'safe', reasons: ['Known site'] }
  if (warn) return { level: 'warn', reasons }
  return { level: 'safe', reasons: ['No warning signs found'] }
}

export function badgeContent(content: string, options: LinkSafetyOptions): string {
  if (!options.enabled || !content.includes('http')) return content

  return content.replace(URL_PATTERN, (found: string, offset: number) => {
    const before = content[offset - 1]
    if (before === '<' || before === '(') return found // embeds off or markdown link

    const trimmed = found.replace(TRAILING, '')
    const tail = found.slice(trimmed.length)
    const end = offset + found.length
    if (ALREADY_BADGED.test(content.slice(end))) return found
    if (tail === '' && ALREADY_BADGED.test(content.slice(offset + trimmed.length))) return found

    const verdict = checkLink(trimmed)
    if (verdict.level === 'safe' && !options.showSafe) return found
    return `${trimmed} | ${BADGES[verdict.level]} ${LABELS[verdict.level]}${tail}`
  })
}
