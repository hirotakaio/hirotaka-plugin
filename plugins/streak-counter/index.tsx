import { onFluxEventDispatched } from '@valenced/discord/flux'
import { getModules } from '@valenced/modules/finders'
import { withProps } from '@valenced/modules/finders/filters'
import { after } from '@valenced/patcher'
import { DEFAULT_DATA } from './config'
import type { StreakData } from './config'
import { StreakOverlay, releaseOwner } from './Overlay'
import SettingsComponent from './settings'
import { attach, detach, handleMessageCreate, sweepExpired } from './store'

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Fn = (...args: any[]) => any

interface SafeAreaModule {
  SafeAreaProvider: Fn
}

export default plugin<{ jsonStorage: StreakData }>({
  jsonStorage: {
    load: true,
    default: DEFAULT_DATA,
  },

  start({ cleanup, jsonStorage, logger, plugin }) {
    attach(jsonStorage)
    sweepExpired()
    cleanup(() => {
      releaseOwner()
      detach()
    })

    // Every new message is looked at for its author, channel and time. Its content is never read.
    // The payload is always passed on untouched.
    cleanup(
      onFluxEventDispatched('MESSAGE_CREATE', payload => {
        handleMessageCreate(payload)
        return payload
      }),
    )

    // The badges are drawn above the app root. Only one overlay ever shows (see Overlay.tsx).
    const patched = new WeakSet<object>()
    cleanup(
      getModules(withProps<SafeAreaModule>('SafeAreaProvider'), module => {
        if (typeof module.SafeAreaProvider !== 'function' || patched.has(module)) return
        patched.add(module)
        try {
          cleanup(
            after(module, 'SafeAreaProvider', (result: unknown) => {
              try {
                return (
                  <>
                    {result}
                    <StreakOverlay />
                  </>
                )
              } catch {
                return result
              }
            }),
          )
        } catch (error) {
          logger.log('Streak Counter: could not patch one module', error)
        }
      }),
    )

    // Started from the UI after launch: the app root is already drawn.
    if (plugin.startedLate) plugin.requireReload()
  },

  SettingsComponent,
})
