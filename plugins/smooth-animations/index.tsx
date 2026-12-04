import { getModules } from '@valenced/modules/finders'
import { withProps } from '@valenced/modules/finders/filters'
import { before } from '@valenced/patcher'
import { DEFAULT_SETTINGS } from './config'
import type { SmoothSettings } from './config'
import SettingsComponent from './settings'
import { applySpringDefaults } from './spring'

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Fn = (...args: any[]) => any

interface AnimatedApi {
  spring: Fn
}

interface HasAnimated {
  Animated?: AnimatedApi
}

/** After this many unexpected errors the plugin stops touching animations. */
const MAX_FAILURES = 3

/**
 * Smooth Animations 3.0.
 *
 * Design rules, learned from the 2.1 navigation freeze:
 *
 * - Never change animation DURATIONS and never patch Animated.timing or
 *   Reanimated. Those are shared by Discord's whole UI.
 * - Only touch Animated.spring, and only fill in physics for calls that gave
 *   none. Callers that chose their own feel are left exactly as they were.
 * - Every patch is wrapped so an error falls back to the original arguments,
 *   and repeated errors switch the plugin off for the session.
 * - Settings are read on every call, so the master switch takes effect at once.
 *
 * Keyboard animations are not touched: on Android the system owns them.
 */
export default plugin<{ jsonStorage: SmoothSettings }>({
  jsonStorage: {
    load: true,
    default: DEFAULT_SETTINGS,
  },

  start({ cleanup, jsonStorage, logger }) {
    const patched = new WeakSet<object>()
    let failures = 0

    cleanup(
      getModules(withProps<HasAnimated>('Animated'), module => {
        const animated = module.Animated
        if (!animated || typeof animated.spring !== 'function') return
        if (patched.has(animated)) return
        patched.add(animated)

        cleanup(
          before(animated, 'spring', args => {
            if (failures >= MAX_FAILURES) return args

            try {
              const settings = { ...DEFAULT_SETTINGS, ...jsonStorage.cache }
              if (!settings.enabled || !settings.iosSprings) return args

              const next = applySpringDefaults(
                args[1],
                settings.snappy ? 'snappy' : 'smooth',
              )
              if (next === args[1]) return args

              return [args[0], next, ...args.slice(2)]
            } catch (error) {
              failures += 1
              logger.log(
                `Smooth Animations: spring hook error ${failures}/${MAX_FAILURES}: ${String(error)}`,
              )
              return args
            }
          }),
        )
      }),
    )

    logger.log('Smooth Animations 3.0.0 loaded.')
  },

  SettingsComponent,
})
