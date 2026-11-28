import { instead } from '@valenced/patcher'
import { getModules } from '@valenced/modules/finders'
import { withName } from '@valenced/modules/finders/filters'
import type { JsonStorage } from '@valenced/json-storage'

interface Settings {
  enabled: boolean
}

interface MessagesModule {
  sendMessage: (...args: unknown[]) => unknown
}

function toTsundere(text: string): string {
  const trimmed = text.trim()
  if (!trimmed) return text

  const lower = trimmed.toLowerCase()

  if (/^(\/|!)/.test(trimmed)) return text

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

export default plugin<{ jsonStorage: JsonStorage<Settings> }>({
  jsonStorage: {
    load: true,
    default: { enabled: false },
  },

  start({ cleanup, jsonStorage, logger }) {
    logger.log('Tsundere Mode loaded. Use /tsundere on or /tsundere off.')

    cleanup(
      getModules(
        withName<MessagesModule>('Messages'),
        mod => {
          const messages = (mod as { default: MessagesModule }).default

          cleanup(
            instead(messages, 'sendMessage', (args, original) => {
              const content = args[1]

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

              if (command === '/tsundere') {
                logger.log('Usage: /tsundere on or /tsundere off')
                return undefined
              }

              if (!jsonStorage.cache?.enabled) {
                return original(...args)
              }

              args[1] = toTsundere(content)
              return original(...args)
            }),
          )
        },
        { returnNamespace: true },
      ),
    )
  },
})