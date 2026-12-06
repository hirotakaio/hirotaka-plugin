/// <reference types="@valenced/themes-api" />

import { getModules } from '@valenced/modules/finders'
import { withProps } from '@valenced/modules/finders/filters'
import { after } from '@valenced/patcher'
import { React } from '@valenced/react'
import type { ThemeColors } from '@valenced/themes-api/types'
import { darkColors, darkerColors, lightColors, midnightColors } from './colors'
import { DEFAULT_SETTINGS } from './config'
import type { PetalSettings } from './config'
import { SakuraPetals, releaseOwner, setStorage } from './Petals'
import SettingsComponent from './settings'

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Fn = (...args: any[]) => any

interface SafeAreaModule {
  SafeAreaProvider: Fn
}

export default plugin<{ jsonStorage: PetalSettings }>({
  jsonStorage: {
    load: true,
    default: DEFAULT_SETTINGS,
  },

  preInit({ themes }) {
    themes.registerGroup('hirotaka-sakura', {
      name: 'Hirotaka Themes',
      description: 'Original color themes by Hirotaka.',
    })

    themes.registerTheme('hirotaka-sakura', 'sakura-petals', {
      name: 'Sakura Petals',
      description:
        'Soft cherry blossom pink for every Discord base theme, with gently falling petals.',
      getColors(_discord): ThemeColors {
        return {
          semantic: {
            dark: darkColors,
            darker: darkerColors,
            midnight: midnightColors,
            light: lightColors,
          },
          // Semantic overrides are sufficient; no Discord raw palette tokens need changing.
          raw: {},
        }
      },
    })
  },

  start({ cleanup, jsonStorage, logger, plugin }) {
    setStorage(jsonStorage)
    cleanup(() => {
      setStorage(undefined)
      releaseOwner()
    })

    // The petals are drawn on top of the app root. Several providers can
    // exist, but only one layer ever shows (see the owner check in Petals.tsx).
    const patched = new WeakSet<object>()
    let mounted = 0
    cleanup(
      getModules(withProps<SafeAreaModule>('SafeAreaProvider'), module => {
        if (typeof module.SafeAreaProvider !== 'function') return
        if (patched.has(module)) return
        patched.add(module)
        try {
          cleanup(
            after(module, 'SafeAreaProvider', (result: unknown) => {
              try {
                return React.createElement(
                  React.Fragment,
                  null,
                  result as never,
                  React.createElement(SakuraPetals),
                )
              } catch {
                return result
              }
            }),
          )
          mounted++
        } catch (error) {
          logger.log('Sakura Petals: could not patch one module', error)
        }
      }),
    )

    // Started from the UI after launch: the app root is already drawn.
    if (plugin.startedLate) plugin.requireReload()

    logger.log(`Sakura Petals loaded (${mounted} mount point(s) so far).`)
  },

  SettingsComponent,
})
