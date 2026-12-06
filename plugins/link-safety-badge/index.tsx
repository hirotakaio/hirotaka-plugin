import { onFluxEventDispatched } from '@valenced/discord/flux'
import { DEFAULT_OPTIONS, badgeContent } from './linkSafety'
import type { LinkSafetyOptions } from './linkSafety'
import SettingsComponent from './settings'

export default plugin<{ jsonStorage: LinkSafetyOptions }>({
  jsonStorage: {
    load: true,
    default: DEFAULT_OPTIONS,
  },

  start({ cleanup, jsonStorage }) {
    let myId: string | undefined

    // Own messages are skipped so the badge never ends up in your edit box.
    cleanup(
      onFluxEventDispatched<any>('CONNECTION_OPEN', payload => {
        myId = payload?.user?.id ?? myId
        return payload
      }),
    )

    const apply = (message: any) => {
      if (!message || typeof message.content !== 'string') return
      if (myId && message.author?.id === myId) return
      const options = { ...DEFAULT_OPTIONS, ...jsonStorage.cache }
      message.content = badgeContent(message.content, options)
    }

    for (const type of ['MESSAGE_CREATE', 'MESSAGE_UPDATE'] as const) {
      cleanup(
        onFluxEventDispatched<any>(type, payload => {
          apply(payload.message)
          return payload
        }),
      )
    }

    cleanup(
      onFluxEventDispatched<any>('LOAD_MESSAGES_SUCCESS', payload => {
        if (Array.isArray(payload.messages)) payload.messages.forEach(apply)
        return payload
      }),
    )
  },

  SettingsComponent,
})
