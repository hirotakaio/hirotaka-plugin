import { instead } from '@valenced/patcher'
import { getModules } from '@valenced/modules/finders'
import { withProps } from '@valenced/modules/finders/filters'

interface Settings {
  enabled: boolean
}

interface CommandArgument {
  name?: string
  value?: string
  options?: CommandArgument[]
}

interface ApplicationCommand {
  name: string
  description: string
  options: any[]
  shouldHide: () => boolean
  execute: (args: CommandArgument[]) => { content: string }
}

interface CommandsApi {
  commands: {
    commands: {
      registerCommand: (command: ApplicationCommand) => () => void
    }
  }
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

  start({ cleanup, jsonStorage, logger, ...api }) {
    const commandApi = api as unknown as CommandsApi

    const unregister = commandApi.commands.commands.registerCommand({
      name: 'tsundere',
      description: 'Control Tsundere Mode',
      shouldHide: () => false,
      options: [
        {
          type: 1,
          name: 'on',
          description: 'Enable Tsundere Mode',
        },
        {
          type: 1,
          name: 'off',
          description: 'Disable Tsundere Mode',
        },
        {
          type: 1,
          name: 'status',
          description: 'Show Tsundere Mode status',
        },
      ],
      execute(args) {
        const action = args[0]?.name ?? args[0]?.value

        if (action === 'on') {
          jsonStorage.set({ enabled: true })
          logger.log('Tsundere Mode enabled.')
          return { content: '💗 Tsundere Mode is now ON.' }
        }

        if (action === 'off') {
          jsonStorage.set({ enabled: false })
          logger.log('Tsundere Mode disabled.')
          return { content: 'Tsundere Mode is now OFF.' }
        }

        return {
          content: jsonStorage.cache?.enabled
            ? 'Tsundere Mode is ON.'
            : 'Tsundere Mode is OFF.',
        }
      },
    })

    cleanup(unregister)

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

    logger.log('Tsundere Mode loaded. Use /tsundere on, /tsundere off, or /tsundere status.')
  },
})
