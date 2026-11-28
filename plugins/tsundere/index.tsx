import { getModules } from '@valenced/modules/finders'
import { withProps } from '@valenced/modules/finders/filters'
import { instead } from '@valenced/patcher'
import SettingsComponent from './settings'

interface Settings {
  enabled: boolean
}

interface Message {
  content?: string
}

interface MessageActions {
  sendMessage: (
    channelId: string,
    message: Message,
    clearDraft: boolean,
    options?: { location?: string },
  ) => unknown
}

const openings = [
  'H-hey, listen!',
  'D-don’t get the wrong idea!',
  'W-well, obviously!',
  'I-I just thought you should know!',
  'N-not that it matters to me, but',
  'Ugh, you’re so troublesome...',
  'I-it’s not a big deal!',
  'F-fine, I’ll say it!',
  'Don’t make me repeat myself!',
  'Y-you really are something else...',
  'I happened to notice, that’s all!',
  'It’s not like I planned this!',
  'Hmph! Anyway,',
  'O-oh, whatever!',
  'I’m only saying this because',
  'D-don’t misunderstand!',
  'You’d better appreciate this!',
  'I guess I can tell you...',
  'N-not that I was thinking about it!',
  'This is just a little reminder, okay?',
  'W-wait, hear me out!',
  'I’m not doing this for you or anything!',
  'Honestly, what am I supposed to do with you?',
  'Fine, since you insist...',
]

const asides = [
  ' (a-and don’t read too much into it)',
  ' (I’m definitely not embarrassed)',
  ' (hmph!)',
  ' (n-not that I care)',
  ' (you didn’t hear that from me)',
  ' (geez...)',
  ' (d-dummy)',
  ' (I said what I said!)',
  ' (this is totally normal)',
  ' (don’t make it weird)',
  ' (I’m not blushing, okay?)',
  ' (whatever makes you happy...)',
  ' (I guess...)',
  ' (not that I was waiting)',
  ' (seriously!)',
  ' (keep this between us)',
  ' (I-it’s fine!)',
  ' (you’re welcome... probably)',
]

const endings = [
  ' N-not that I care or anything!',
  ' So don’t get the wrong idea, okay?',
  ' Hmph! That’s all I wanted to say.',
  ' I-it’s not like I’m worried about you!',
  ' D-don’t make me say it twice!',
  ' ...There. Happy now?',
  ' A-anyway, forget I said that!',
  ' It’s your problem if you misunderstand!',
  ' I guess that’s good enough. Hmph!',
  ' N-now stop staring!',
  ' ...Not that this means anything!',
  ' Don’t expect me to do it again!',
  ' I’m only being honest, got it?',
  ' T-there’s no hidden meaning!',
  ' Just take the advice, dummy!',
  ' And that’s final!',
  ' W-well, whatever!',
  ' I’ll pretend I didn’t say that.',
  ' You’d better remember it!',
  ' ...I’m done talking about this!',
  ' It’s not like I wanted your attention!',
  ' Hmph. Don’t make me regret this.',
  ' Anyway! Moving on!',
  ' D-don’t laugh!',
]

const thanksReplies = [
  'D-don’t thank me! It was nothing!',
  'Hmph, you don’t owe me anything!',
  'I just did what anyone would do, okay?',
  'W-well... you’re welcome, I guess!',
  'Don’t get used to it, dummy!',
  'I-it’s not like I wanted praise!',
  'You can repay me by not making a fuss!',
  'Hmph! Just accept the help!',
]

const sorryReplies = [
  'H-hey, it’s fine! Don’t look so worried!',
  'I-I’m not upset, okay? Probably.',
  'Forget it! Everyone makes mistakes!',
  'D-don’t think about it too much!',
  'Well... I forgive you. Just this once!',
  'It’s okay! N-not that I was worried!',
  'Hmph. Just be more careful next time!',
  'Y-you don’t have to apologize a hundred times!',
]

const questionEndings = [
  ' N-not that I’m curious or anything!',
  ' I-I just happened to wonder!',
  ' You can answer if you want! It’s whatever!',
  ' Hmph, it’s just a question!',
  ' D-don’t make a big deal out of it!',
  ' I’m only asking so I know, okay?',
  ' ...You don’t have to answer. Unless you want to!',
  ' W-well? I’m waiting! Not impatiently, though!',
]

function pick<T>(items: T[]): T {
  return items[Math.floor(Math.random() * items.length)]
}

const transformedMessages = new WeakSet<object>()

function toTsundere(text: string): string {
  const trimmed = text.trim()
  if (!trimmed) return text

  // Leave links, code snippets, and long messages untouched.
  if (
    /^https?:\\/\\//i.test(trimmed) ||
    trimmed.startsWith('```') ||
    text.length > 1600
  ) {
    return text
  }

  const lower = trimmed.toLowerCase()

  if (/^(thanks|thank you|thx)\\b/.test(lower)) {
    const result = `${pick(thanksReplies)} ${text}`
    return result.length <= 2000 ? result : text
  }

  if (/^(sorry|i'm sorry|im sorry)\\b/.test(lower)) {
    const result = `${pick(sorryReplies)} ${text}`
    return result.length <= 2000 ? result : text
  }

  const opening = Math.random() < 0.75 ? `${pick(openings)} ` : ''
  const aside = Math.random() < 0.3 ? pick(asides) : ''
  const ending = /[?？]$/.test(trimmed)
    ? pick(questionEndings)
    : Math.random() < 0.6
      ? pick(endings)
      : ''

  const result = `${opening}${text}${aside}${ending}`
  return result.length <= 2000 ? result : text
}
  const trimmed = text.trim()
  if (!trimmed) return text

  const lower = trimmed.toLowerCase()

  if (/^(thanks|thank you|thx)\b/.test(lower)) {
    return `${pick(thanksReplies)} ${text}`
  }

  if (/^(sorry|i'm sorry|im sorry)\b/.test(lower)) {
    return `${pick(sorryReplies)} ${text}`
  }

  const opening = pick(openings)
  const aside = Math.random() < 0.45 ? pick(asides) : ''
  const ending = /[?？]$/.test(trimmed)
    ? pick(questionEndings)
    : Math.random() < 0.8
      ? pick(endings)
      : ''

  return `${opening} ${text}${aside}${ending}`
}

export default plugin<{ jsonStorage: Settings }>({
  jsonStorage: {
    load: true,
    default: { enabled: false },
  },

  start({ cleanup, jsonStorage, logger }) {
    cleanup(
      getModules(withProps<MessageActions>('sendMessage'), module => {
        cleanup(
          instead(module, 'sendMessage', (args, original) => {
            const message = args[1] as Message | undefined
            const content = message?.content

            if (
              !jsonStorage.cache?.enabled ||
              typeof content !== 'string' ||
              content.startsWith('/')
            ) {
              return original(...args)
            }

            message.content = toTsundere(content)
            return original(...args)
          }),
        )
      }),
    )

    logger.log('Tsundere Mode loaded. Configure it in plugin settings.')
  },

  SettingsComponent,
})
