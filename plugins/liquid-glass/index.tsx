import { React, ReactNative } from '@valenced/react'
import { getModuleWithImportedPath } from '@valenced/discord/utils/modules/finders'
import { after } from '@valenced/patcher'
import type { LiquidGlassOptions } from './types'
import SettingsComponent from './settings'

/**
 * Discord's native ChatInput module is the component that renders the
 * message composer row (text field and its action buttons).
 *
 * Keep this style on a wrapper so Discord's own children, refs and handlers
 * remain untouched.
 */
const GLASS_STYLE = {
  alignSelf: 'stretch' as const,
  marginHorizontal: 12,
  marginBottom: 8,
  borderRadius: 26,
  borderWidth: 1,
  borderColor: 'rgba(255,255,255,0.14)',
  backgroundColor: 'rgba(28,30,36,0.94)',
  shadowColor: '#000000',
  shadowOffset: { width: 0, height: 4 },
  shadowOpacity: 0.22,
  shadowRadius: 12,
  elevation: 6,
}

const CHAT_INPUT_MODULE = 'modules/chat_input/native/ChatInput.tsx'

export default plugin<{ jsonStorage: LiquidGlassOptions }>({
  jsonStorage: {
    load: true,
    default: { enabled: true, glassPanels: false },
  },

  SettingsComponent,

  start({ cleanup, jsonStorage, logger }) {
    const options = { enabled: true, glassPanels: false, ...jsonStorage.cache }
    if (!options.enabled) {
      logger.log('Liquid Glass is disabled in settings.')
      return
    }

    cleanup(
      getModuleWithImportedPath<{ default?: (...args: any[]) => unknown }>(
        CHAT_INPUT_MODULE,
        module => {
          if (typeof module.default !== 'function') {
            logger.warn('Liquid Glass: ChatInput module loaded without a default component.')
            return
          }

          cleanup(
            after(module, 'default', result => {
              if (result == null || !React.isValidElement(result)) return result

              return React.createElement(
                ReactNative.View,
                {
                  pointerEvents: 'box-none',
                  style: GLASS_STYLE,
                },
                result,
              )
            }),
          )

          logger.log('Liquid Glass: patched Discord ChatInput module.')
        },
      ),
    )
  },
})
