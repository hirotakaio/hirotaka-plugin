import { onFluxEventDispatched } from '@valenced/discord/flux'
import { getModules } from '@valenced/modules/finders'
import { withProps } from '@valenced/modules/finders/filters'
import {
  DEFAULTS,
  createLimiter,
  findRule,
  isIgnored,
  render,
  sanitize,
} from './responder'
import type { LogEntry, ResponderSettings } from './responder'
import SettingsComponent from './settings'

const MAX_MESSAGE_AGE_MS = 2 * 60_000

export default plugin<{ jsonStorage: ResponderSettings }>({
  jsonStorage: {
    load: true,
    default: DEFAULTS,
  },

  start({ cleanup, jsonStorage, logger }) {
    const limiter = createLimiter()
    let myId: string | undefined
    let sender: any
    let typing: any
    // Our own replies, so they never count as "you sent a message".
    const sent: { channelId: string; content: string; t: number }[] = []

    const settings = () => sanitize(jsonStorage.cache)
    const save = (patch: Partial<ResponderSettings>) =>
      jsonStorage.set({ ...settings(), ...patch })

    cleanup(
      getModules(withProps<any>('sendMessage'), module => {
        if (typeof module.sendMessage === 'function') sender = module
      }),
      getModules(withProps<any>('startTyping'), module => {
        if (typeof module.startTyping === 'function') typing = module
      }),
      getModules(withProps<any>('getCurrentUser'), module => {
        try {
          myId = module.getCurrentUser()?.id ?? myId
        } catch {}
      }),
      onFluxEventDispatched<any>('CONNECTION_OPEN', payload => {
        myId = payload?.user?.id ?? myId
        return payload
      }),
    )

    const isOwnAutoReply = (message: any) => {
      const now = Date.now()
      while (sent.length && now - sent[0].t > 60_000) sent.shift()
      return sent.some(
        s => s.channelId === message.channel_id && s.content === message.content,
      )
    }

    const addLog = (entry: LogEntry) =>
      save({ logs: [...settings().logs, entry].slice(-100) })

    const handle = (payload: any) => {
      const message = payload?.message
      if (!message || payload.optimistic) return
      const s = settings()
      if (!s.enabled || !myId) return

      const authorId: string | undefined = message.author?.id
      if (!authorId) return

      // You wrote something yourself: end AFK if that is turned on.
      if (authorId === myId) {
        if (isOwnAutoReply(message)) return
        if (s.afkOn && s.autoDisableAfk) save({ afkOn: false })
        return
      }

      if (message.author?.bot || message.webhook_id) return
      if (message.type !== undefined && message.type !== 0 && message.type !== 19) return
      const age = Date.now() - Date.parse(message.timestamp ?? '')
      if (Number.isFinite(age) && age > MAX_MESSAGE_AGE_MS) return

      const content: string = typeof message.content === 'string' ? message.content : ''
      const guildId: string | undefined = payload.guildId ?? message.guild_id
      const isDm = !guildId
      const mentioned =
        !message.mention_everyone &&
        (Boolean(message.mentions?.some((u: any) => u?.id === myId)) ||
          message.referenced_message?.author?.id === myId)

      if (isDm ? !s.replyDms : !(mentioned && s.replyMentions)) return

      if (guildId && s.blockServers.includes(guildId)) return
      if (s.blockUsers.includes(authorId)) return
      if (s.blockChannels.includes(message.channel_id)) return
      if (isIgnored(content, s.ignoreWords)) return

      const rule = findRule(content, s.rules)
      if (!rule && !s.afkOn) return
      const template = rule ? rule.reply : s.afkMessage
      if (!template.trim()) return

      if (!limiter.take(authorId, s.cooldownSec, s.maxPerMinute)) return

      const name = message.author.global_name ?? message.author.username ?? 'there'
      const reply = render(template, { user: name, userId: authorId, since: s.afkSince })
      const channelId: string = message.channel_id

      const send = () => {
        if (!sender) return
        try {
          sent.push({ channelId, content: reply, t: Date.now() })
          sender.sendMessage(
            channelId,
            { content: reply, tts: false, invalidEmojis: [], validNonShortcutEmojis: [] },
            false,
            { location: 'auto-responder' },
          )
          addLog({
            t: Date.now(),
            kind: rule ? 'rule' : 'afk',
            senderId: authorId,
            sender: name,
            where: isDm ? 'DM' : `#${channelId}`,
            rule: rule?.name,
            reply,
          })
        } catch (error) {
          logger.log('Auto Responder: send failed', error)
        }
      }

      if (s.humanTyping) {
        try {
          typing?.startTyping(channelId)
        } catch {}
        setTimeout(send, 1500 + Math.random() * 2000)
      } else {
        send()
      }
    }

    cleanup(
      onFluxEventDispatched<any>('MESSAGE_CREATE', payload => {
        try {
          handle(payload)
        } catch (error) {
          logger.log('Auto Responder: handler failed', error)
        }
        return payload
      }),
    )
  },

  SettingsComponent,
})
