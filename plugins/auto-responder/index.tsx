import { ToastActionCreators } from '@valenced/discord/actions'
import { onFluxEventDispatched } from '@valenced/discord/flux'
import { getModules } from '@valenced/modules/finders'
import { withProps } from '@valenced/modules/finders/filters'
import { instead } from '@valenced/patcher'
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
// Debug toasts. Set to false once everything works.
const DEBUG = true

export default plugin<{ jsonStorage: ResponderSettings }>({
  jsonStorage: {
    load: true,
    default: DEFAULTS,
  },

  start(api) {
    const { cleanup, jsonStorage, logger } = api
    const limiter = createLimiter()
    let myId: string | undefined
    let sender: any
    let typing: any
    let toastSeq = 0
    // Our own replies, so they never count as "you sent a message".
    const sent: { channelId: string; content: string; t: number }[] = []

    const toast = (text: string) => {
      try {
        ToastActionCreators.open(`auto-responder-${Date.now()}-${toastSeq++}`, {
          text: `AutoResponder: ${text}`.slice(0, 140),
        })
      } catch {}
    }
    const say = (text: string) => {
      logger.log(`Auto Responder: ${text}`)
      if (DEBUG) toast(text)
    }

    const settings = () => sanitize(jsonStorage.cache)
    const save = (patch: Partial<ResponderSettings>) =>
      jsonStorage.set({ ...settings(), ...patch })

    // /afk          toggle AFK
    // /afk off      turn AFK off
    // /afk <text>   turn AFK on with this message
    const handleAfkCommand = (arg: string) => {
      const s = settings()
      const word = arg.toLowerCase()
      if (word === 'off' || (!arg && s.afkOn)) {
        save({ afkOn: false, afkSince: 0 })
        toast('AFK is off.')
        return
      }
      save({
        enabled: true,
        afkOn: true,
        afkSince: Date.now(),
        afkMessage: arg || s.afkMessage,
      })
      toast(`AFK is on: ${(arg || s.afkMessage).slice(0, 80)}`)
    }

    cleanup(
      getModules(withProps<any>('sendMessage'), module => {
        if (typeof module.sendMessage === 'function') sender = module
        cleanup(
          instead(module, 'sendMessage', (args: any[], original: (...a: any[]) => unknown) => {
            const content = args[1]?.content
            const match =
              typeof content === 'string' ? /^\/afk(?:\s+([\s\S]*))?$/i.exec(content.trim()) : null
            if (!match) return original(...args)
            handleAfkCommand((match[1] ?? '').trim())
            return undefined
          }),
        )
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

    // Real slash command, shown in Discord's command picker.
    // Needs the "Command Lib" plugin (dev.cocobo1.command-lib).
    try {
      // Match the registration pattern used by Valenced's PetPet plugin.
      const commands = (api as any).commands?.commands
      const registerCommand = commands?.registerCommand
      if (typeof registerCommand === 'function') {
        const unregister = registerCommand({
          name: 'afk',
          displayName: 'afk',
          description: 'Turn AFK auto-reply on or off',
          displayDescription: 'Turn AFK auto-reply on or off',
          applicationId: '-1',
          inputType: 1,
          type: 1,
          shouldHide: () => false,
          options: [
            {
              name: 'message',
              displayName: 'message',
              description: 'AFK message, or "off". Empty toggles.',
              displayDescription: 'AFK message, or "off". Empty toggles.',
              type: 3, // STRING
              required: false,
            },
          ],
          execute: (args: any[]) => {
            const value = args?.find((a: any) => a?.name === 'message')?.value
            handleAfkCommand(typeof value === 'string' ? value.trim() : '')
          },
        })
        if (typeof unregister === 'function') cleanup(unregister)
      } else {
        toast('Command Lib is unavailable. Check that Coco\'s Command Lib v2 is installed, then restart Discord.')
      }
    } catch (error) {
      say(`could not register /afk: ${String((error as Error)?.message ?? error)}`)
    }

    // One toast after start: shows which parts were found.
    const report = setTimeout(() => {
      say(
        `loaded. send=${sender ? 'ok' : 'MISSING'} typing=${typing ? 'ok' : 'missing'} you=${myId ? 'ok' : 'MISSING'}`,
      )
    }, 2500)
    cleanup(() => clearTimeout(report))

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

      const authorId: string | undefined = message.author?.id
      if (!authorId) return
      const guildId: string | undefined = payload.guildId ?? message.guild_id
      const isDm = !guildId

      if (!myId) {
        if (isDm) say('cannot find your user id. Restart Discord once.')
        return
      }

      // You wrote something yourself: end AFK if that is turned on.
      if (authorId === myId) {
        if (s.enabled && !isOwnAutoReply(message) && s.afkOn && s.autoDisableAfk) {
          save({ afkOn: false })
          say('AFK turned off because you sent a message.')
        }
        return
      }

      if (message.author?.bot || message.webhook_id) return
      if (message.type !== undefined && message.type !== 0 && message.type !== 19) return
      const age = Date.now() - Date.parse(message.timestamp ?? '')
      if (Number.isFinite(age) && age > MAX_MESSAGE_AGE_MS) return

      const content: string = typeof message.content === 'string' ? message.content : ''
      const mentionList: any[] = Array.isArray(message.mentions) ? message.mentions : []
      const mentioned =
        !message.mention_everyone &&
        !message.mentionEveryone &&
        (mentionList.some((u: any) => (typeof u === 'string' ? u : u?.id) === myId) ||
          content.includes(`<@${myId}>`) ||
          content.includes(`<@!${myId}>`) ||
          (message.referenced_message ?? message.referencedMessage)?.author?.id === myId)

      // Only DMs and mentions matter. Everything else stays quiet.
      if (!isDm && !mentioned) return

      if (!s.enabled) return say('stopped: Enable Auto Responder switch is off.')
      if (isDm && !s.replyDms) return say('stopped: Reply to DMs is off.')
      if (!isDm && !s.replyMentions) return say('stopped: Reply when mentioned is off.')
      if (guildId && s.blockServers.includes(guildId)) return say('stopped: server blacklisted.')
      if (s.blockUsers.includes(authorId)) return say('stopped: user blacklisted.')
      if (s.blockChannels.includes(message.channel_id)) return say('stopped: channel blacklisted.')
      if (isIgnored(content, s.ignoreWords)) return say('stopped: ignored keyword or prefix.')

      const rule = findRule(content, s.rules)
      if (!rule && !s.afkOn) return say('stopped: AFK is off and no rule matched.')
      const template = rule ? rule.reply : s.afkMessage
      if (!template.trim()) return say('stopped: reply text is empty.')

      if (!limiter.take(authorId, s.cooldownSec, s.maxPerMinute)) {
        return say('stopped: cooldown or per-minute limit.')
      }

      const name = message.author.global_name ?? message.author.username ?? 'there'
      const reply = render(template, { user: name, userId: authorId, since: s.afkSince })
      const channelId: string = message.channel_id

      const send = () => {
        if (!sender) return say('FAILED: send module not found.')
        try {
          sent.push({ channelId, content: reply, t: Date.now() })
          sender.sendMessage(
            channelId,
            { content: reply, tts: false, invalidEmojis: [], validNonShortcutEmojis: [] },
            false,
            {
              location: 'auto-responder',
              // In servers, show it as a reply to the message that mentioned you.
              ...(isDm || !message.id
                ? {}
                : {
                    messageReference: {
                      guild_id: guildId,
                      channel_id: channelId,
                      message_id: message.id,
                    },
                  }),
            },
          )
          say(`replied to ${name}.`)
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
          say(`FAILED to send: ${String((error as Error)?.message ?? error)}`)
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
          say(`handler error: ${String((error as Error)?.message ?? error)}`)
        }
        return payload
      }),
    )
  },

  SettingsComponent,
})
