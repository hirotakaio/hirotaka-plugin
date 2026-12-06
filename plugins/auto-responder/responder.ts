export interface Rule {
  id: string
  name: string
  keywords: string // comma separated
  reply: string
  exact: boolean // true: whole message must equal a keyword
  enabled: boolean
}

export interface LogEntry {
  t: number
  kind: 'afk' | 'rule'
  senderId: string
  sender: string
  where: string
  rule?: string
  reply: string
}

export interface ResponderSettings {
  enabled: boolean
  afkOn: boolean
  afkMessage: string
  afkSince: number // unix ms, set when AFK turns on
  autoDisableAfk: boolean
  replyDms: boolean
  replyMentions: boolean
  rules: Rule[]
  blockServers: string[]
  blockUsers: string[]
  blockChannels: string[]
  ignoreWords: string[]
  cooldownSec: number
  maxPerMinute: number
  humanTyping: boolean
  logs: LogEntry[]
}

export const DEFAULTS: ResponderSettings = {
  enabled: false,
  afkOn: false,
  afkMessage: "I am currently AFK. I'll get back to you later!",
  afkSince: 0,
  autoDisableAfk: true,
  replyDms: true,
  replyMentions: true,
  rules: [],
  blockServers: [],
  blockUsers: [],
  blockChannels: [],
  ignoreWords: [],
  cooldownSec: 60,
  maxPerMinute: 5,
  humanTyping: true,
  logs: [],
}

const bool = (v: unknown, d: boolean) => (typeof v === 'boolean' ? v : d)
const str = (v: unknown, d: string) => (typeof v === 'string' ? v : d)
const strs = (v: unknown): string[] =>
  Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string') : []
const num = (v: unknown, d: number, min: number, max: number) => {
  const n = Number(v)
  return Number.isFinite(n) ? Math.min(max, Math.max(min, Math.round(n))) : d
}

export function sanitize(raw: unknown): ResponderSettings {
  const r = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>
  const rules = Array.isArray(r.rules) ? r.rules : []
  const logs = Array.isArray(r.logs) ? r.logs : []
  return {
    enabled: bool(r.enabled, DEFAULTS.enabled),
    afkOn: bool(r.afkOn, DEFAULTS.afkOn),
    afkMessage: str(r.afkMessage, DEFAULTS.afkMessage),
    afkSince: num(r.afkSince, 0, 0, Number.MAX_SAFE_INTEGER),
    autoDisableAfk: bool(r.autoDisableAfk, DEFAULTS.autoDisableAfk),
    replyDms: bool(r.replyDms, DEFAULTS.replyDms),
    replyMentions: bool(r.replyMentions, DEFAULTS.replyMentions),
    rules: rules
      .filter((x: any) => x && typeof x.id === 'string' && typeof x.reply === 'string')
      .map((x: any) => ({
        id: x.id,
        name: str(x.name, 'Rule'),
        keywords: str(x.keywords, ''),
        reply: x.reply,
        exact: bool(x.exact, false),
        enabled: bool(x.enabled, true),
      })),
    blockServers: strs(r.blockServers),
    blockUsers: strs(r.blockUsers),
    blockChannels: strs(r.blockChannels),
    ignoreWords: strs(r.ignoreWords),
    cooldownSec: num(r.cooldownSec, DEFAULTS.cooldownSec, 0, 86400),
    maxPerMinute: num(r.maxPerMinute, DEFAULTS.maxPerMinute, 1, 60),
    humanTyping: bool(r.humanTyping, DEFAULTS.humanTyping),
    logs: logs.filter((x: any) => x && typeof x.t === 'number').slice(-100) as LogEntry[],
  }
}

/** Pull Discord IDs out of text like "123 <@456>, #789". */
export function parseIds(text: string): string[] {
  return Array.from(new Set(text.match(/\d{15,25}/g) ?? []))
}

export function findRule(content: string, rules: Rule[]): Rule | undefined {
  const lower = content.toLowerCase().trim()
  if (!lower) return undefined
  return rules.find(rule => {
    if (!rule.enabled) return false
    const keywords = rule.keywords
      .split(',')
      .map(k => k.trim().toLowerCase())
      .filter(Boolean)
    if (keywords.length === 0) return false
    return rule.exact ? keywords.includes(lower) : keywords.some(k => lower.includes(k))
  })
}

/** Symbols-only entries ("!", "/") are prefixes. Anything else is a keyword. */
export function isIgnored(content: string, words: string[]): boolean {
  const lower = content.toLowerCase().trim()
  return words.some(raw => {
    const w = raw.toLowerCase()
    if (!w) return false
    const symbolsOnly = !/[\p{L}\p{N}]/u.test(w)
    return symbolsOnly ? lower.startsWith(w) : lower.includes(w)
  })
}

export function render(
  template: string,
  vars: { user: string; userId: string; since: number },
): string {
  const unix = Math.floor((vars.since || Date.now()) / 1000)
  const now = Math.floor(Date.now() / 1000)
  const map: Record<string, string> = {
    user: vars.user,
    mention: `<@${vars.userId}>`,
    since: `<t:${unix}:R>`,
    time: `<t:${now}:t>`,
    date: `<t:${now}:D>`,
  }
  return template.replace(/\{(\w+)\}/g, (all, key: string) => map[key] ?? all)
}

export const VARIABLES = ['{user}', '{mention}', '{since}', '{time}', '{date}']

/** Per-user cooldown and a global replies-per-minute cap. */
export function createLimiter() {
  const lastByUser = new Map<string, number>()
  let recent: number[] = []
  return {
    take(userId: string, cooldownSec: number, maxPerMinute: number): boolean {
      const now = Date.now()
      recent = recent.filter(t => now - t < 60_000)
      if (recent.length >= maxPerMinute) return false
      const last = lastByUser.get(userId)
      if (last !== undefined && now - last < cooldownSec * 1000) return false
      lastByUser.set(userId, now)
      recent.push(now)
      return true
    },
  }
}
