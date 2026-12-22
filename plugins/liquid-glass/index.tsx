import { ReactNative } from '@valenced/react'
import { getModules } from '@valenced/modules/finders'
import { withName } from '@valenced/modules/finders/filters'
import { insteadJSX } from '@valenced/react/jsx-runtime'
import type { LiquidGlassOptions } from './types'
import SettingsComponent from './settings'

const GLASS_STYLE = {
  alignSelf: 'stretch' as const,
  marginHorizontal: 14,
  marginBottom: 8,
  borderRadius: 28,
  borderWidth: 1,
  borderColor: 'rgba(255,255,255,0.16)',
  backgroundColor: 'rgba(34,36,42,0.82)',
  shadowColor: '#000000',
  shadowOffset: { width: 0, height: 5 },
  shadowOpacity: 0.24,
  shadowRadius: 14,
  elevation: 8,
  overflow: 'hidden' as const,
}

export default plugin<{ jsonStorage: LiquidGlassOptions }>({
  jsonStorage: {
    load: true,
    default: { enabled: true, glassPanels: false },
  },

  SettingsComponent,

  start({ cleanup, jsonStorage, logger }) {
    let found = false

    cleanup(
      getModules(withName('ChatInput'), ChatInput => {
        if (found) return
        found = true

        cleanup(
          insteadJSX(ChatInput as any, ([type, props, key], jsx) => {
            if (!jsonStorage.cache.enabled) return jsx(type, props, key)

            const content = jsx(type, props, key)
            return jsx(ReactNative.View, {
              pointerEvents: 'box-none',
              style: GLASS_STYLE,
              children: content,
            }, key)
          }),
        )

        logger.log('Liquid Glass: attached native glass styling to ChatInput.')
      }),
    )

    // The component may be registered after this plugin starts. getModules
    // subscribes to newly initialized modules and cleanup unregisters it.
    cleanup(() => {
      if (!found) logger.warn('Liquid Glass: ChatInput component was not found.')
    })
  },
})
