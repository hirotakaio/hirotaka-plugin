import { instead } from '@valenced/patcher'
import { getModules } from '@valenced/modules/finders'
import { withProps } from '@valenced/modules/finders/filters'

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

  if (/^(i love you|love you)\b/i.test(trimmed)) {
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
    logger.log('Tsundere Mode loaded. Type /tsundere on or /tsundere off in chat.')

    cleanup(
      getModules(
        withProps<MessageActions>('sendMessage'),
        module => {
          cleanup(
            instead(module, 'sendMessage', (args, original) => {
              const message = args[1] as Message | undefined
              const content = message?.content

              if (typeof content !== 'string') {
                return original(...args)
              }

              const command = content.trim().toLowerCase()

              if (command === '/tsundere on') {
                jsonStorage.set({ enabled: true })
                logger.log('Tsundere Mode enabled.')
                return undefined
              }

              if (command === '/tsundere off') {
                jsonStorage.set({ enabled: false })
                logger.log('Tsundere Mode disabled.')
                return undefined
              }

              if (command === '/tsundere' || command === '/tsundere status') {
                logger.log(
                  jsonStorage.cache?.enabled
                    ? 'Tsundere Mode is ON. Type /tsundere off to disable it.'
                    : 'Tsundere Mode is OFF. Type /tsundere on to enable it.',
                )
                return undefined
              }

              if (!jsonStorage.cache?.enabled || content.startsWith('/')) {
                return original(...args)
              }

              message.content = toTsundere(content)
              return original(...args)
            }),
          )
        },
      ),
    )
  },
})
