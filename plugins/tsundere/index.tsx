import { getModules } from '@valenced/modules/finders'
import { withProps } from '@valenced/modules/finders/filters'
import { instead } from '@valenced/patcher'
import type { TsundereOptions } from './tsundereify'
import { DEFAULT_OPTIONS, tsundereify } from './tsundereify'
import SettingsComponent from './settings'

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

export default plugin<{ jsonStorage: TsundereOptions }>({
  jsonStorage: {
    load: true,
    default: DEFAULT_OPTIONS,
  },

  start({ cleanup, jsonStorage }) {
    cleanup(
      getModules(withProps<MessageActions>('sendMessage'), module => {
        cleanup(
          instead(module, 'sendMessage', (args, original) => {
            const message = args[1] as Message | undefined
            const content = message?.content

            if (
              typeof content !== 'string' ||
              content.startsWith('/') ||
              rewrittenMessages.has(message as object)
            ) {
              return original(...args)
            }

            const options = { ...DEFAULT_OPTIONS, ...jsonStorage.cache }
            const transformed = tsundereify(content, Math.random, options)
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
  },

  SettingsComponent,
})
