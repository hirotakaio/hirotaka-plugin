import { getModules } from '@valenced/modules/finders'
import { withProps } from '@valenced/modules/finders/filters'
import { instead } from '@valenced/patcher'
import SettingsComponent from './settings'
import { tsundereify } from './tsundereify'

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

const rewrittenMessages = new WeakSet<object>()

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
              content.startsWith('/') ||
              rewrittenMessages.has(message as object)
            ) {
              return original(...args)
            }

            const transformed = tsundereify(content)
            if (transformed !== content) {
              const rewritten = { ...message, content: transformed }
              rewrittenMessages.add(rewritten)
              args[1] = rewritten
            }

            return original(...args)
          }),
        )
      }),
    )

    logger.log('Tsundere Mode loaded. Configure it in plugin settings.')
  },

  SettingsComponent,
})
