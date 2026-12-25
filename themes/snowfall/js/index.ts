/// <reference types="@valenced/themes-api" />

import { getModules } from '@valenced/modules/finders'
import { withProps } from '@valenced/modules/finders/filters'
import { after } from '@valenced/patcher'
import { React } from '@valenced/react'
import type { ThemeColors } from '@valenced/themes-api/types'
import { DEFAULT_SETTINGS } from './config'
import type { SnowSettings } from './config'
import { Snowfall, setStorage } from './Snowfall'
import SettingsComponent from './settings'
import { RCTView } from './native'

interface MessageListLike {
  MessageList: (...args: never[]) => unknown
}

export default plugin<{ jsonStorage: SnowSettings }>({
  jsonStorage: {
    load: true,
    default: DEFAULT_SETTINGS,
  },

  preInit({ themes }) {
    themes.registerGroup('hirotaka-winter', {
      name: 'Hirotaka Themes',
      description: 'Original themes by Hirotaka.',
    })

    themes.registerTheme('hirotaka-winter', 'snowfall', {
      name: 'Snowfall',
      description: 'Soft icy colors with animated snow confined to the chat message list.',
      getColors(_discord): ThemeColors {
        return {
          semantic: {},
          raw: {},
        }
      },
    })
  },

  start({ cleanup, jsonStorage, logger, plugin }) {
    setStorage(jsonStorage)
    const patched = new WeakSet<object>()
    let count = 0

    cleanup(
      getModules(withProps<MessageListLike>('MessageList'), module => {
        for (const key of Object.keys(module)) {
          const candidate = module[key]
          if (typeof candidate !== 'function') continue
          if (patched.has(module)) continue

          try {
            cleanup(after(module, key, (result: unknown) => {
              try {
                return React.createElement(
                  RCTView,
                  { style: { flex: 1, position: 'relative' } },
                  result as never,
                  React.createElement(Snowfall),
                )
              } catch (error) {
                logger.log('Snowfall: could not attach to message list', error)
                return result
              }
            }))
            patched.add(module)
            count++
            break
          } catch (error) {
            logger.log('Snowfall: failed to patch a message list export', error)
          }
        }
      }),
    )

    if (plugin.startedLate) plugin.requireReload()
    logger.log(`Snowfall loaded (${count} message-list module(s) patched).`)
  },

  SettingsComponent,
})
