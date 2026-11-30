import { getModules } from '@valenced/modules/finders'
import { withProps } from '@valenced/modules/finders/filters'
import { after } from '@valenced/patcher'
import { DEFAULT_SETTINGS, sanitize } from './config'
import type { WidgetSettings } from './config'
import SettingsComponent from './settings'
import {
  ClaudeWidget,
  releaseOwner,
  rollLaunchStyle,
  setStorage,
} from './Widget'

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Fn = (...args: any[]) => any

interface SafeAreaModule {
  SafeAreaProvider: Fn
}

export default plugin<{ jsonStorage: WidgetSettings }>({
  jsonStorage: {
    load: true,
    default: DEFAULT_SETTINGS,
  },

  start({ cleanup, jsonStorage, logger, plugin }) {
    setStorage(jsonStorage)
    rollLaunchStyle(sanitize(jsonStorage.cache).randomEachLaunch)
    cleanup(() => {
      setStorage(undefined)
      releaseOwner()
    })

    // The widget is drawn on top of the app root. Several providers can exist,
    // but only one widget ever shows (see the owner check in Widget.tsx).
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
                return (
                  <>
                    {result}
                    <ClaudeWidget />
                  </>
                )
              } catch {
                return result
              }
            }),
          )
          mounted++
        } catch (error) {
          logger.log('Claude Widget: could not patch one module', error)
        }
      }),
    )

    // Started from the UI after launch: the app root is already drawn.
    if (plugin.startedLate) plugin.requireReload()

    logger.log(`Claude Widget loaded (${mounted} mount point(s) so far).`)
  },

  SettingsComponent,
})
