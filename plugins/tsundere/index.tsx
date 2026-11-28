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

function toTsundere(text: string): string {
  const trimmed = text.trim()
  if (!trimmed) return text

  const lower = trimmed.toLowerCase()

  if (/^(thanks|thank you|thx)\b/.test(lower)) {
    return `I-it's not like I did it for you or anything! ${text}`
  }

  if (/^(sorry|i'm sorry|im sorry)\b/.test(lower)) {
    return `H-hey, you don't have to make a big deal out of it... ${text}`
  }

  if (/[?？]$/.test(trimmed)) {
    return `H-hey! ${text} N-not that I'm curious or anything!`
  }

  if (/^(i love you|love you)\b/.test(lower)) {
    return `I-It's not like I was waiting to hear that... ${text}!`
  }

  return `I-it's not like I care or anything, but... ${text}`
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
