import { getModules } from '@valenced/modules/finders'
import { withProps } from '@valenced/modules/finders/filters'
import { before } from '@valenced/patcher'
import { DEFAULT_SETTINGS, MAX_DURATION_MS } from './config'
import type { SmoothSettings } from './config'
import SettingsComponent from './settings'

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Fn = (...args: any[]) => any

interface AnimatedApi {
  timing: Fn
}

interface HasAnimated {
  Animated?: AnimatedApi
}

interface Reanimated {
  withTiming: Fn
}

/**
 * Preserve every original timing option and only cap unusually long durations.
 * Invalid or unsupported configurations are returned untouched.
 */
function smoothTiming(config: unknown): unknown {
  if (!config || typeof config !== 'object') return config

  const duration = (config as { duration?: unknown }).duration
  if (typeof duration !== 'number' || !Number.isFinite(duration) || duration <= MAX_DURATION_MS) {
    return config
  }

  return { ...(config as object), duration: MAX_DURATION_MS }
}

export default plugin<{ jsonStorage: SmoothSettings }>({
  jsonStorage: {
    load: true,
    default: DEFAULT_SETTINGS,
  },

  start({ cleanup, jsonStorage, logger }) {
    const isEnabled = (key: Exclude<keyof SmoothSettings, 'enabled'>) => {
      const settings = { ...DEFAULT_SETTINGS, ...jsonStorage.cache }
      return settings.enabled && settings[key] === true
    }

    const patched = new WeakSet<object>()
    const patchOnce = (target: object, run: () => void) => {
      if (patched.has(target)) return
      patched.add(target)
      run()
    }

    // React Native Animated.timing. The original easing, callbacks and driver
    // options remain unchanged; only long durations are capped.
    cleanup(
      getModules(withProps<HasAnimated>('Animated'), module => {
        const animated = module.Animated
        if (!animated || typeof animated.timing !== 'function') return

        patchOnce(animated, () => {
          cleanup(
            before(animated, 'timing', args => {
              try {
                if (!isEnabled('fasterAnimations')) return args
                return [args[0], smoothTiming(args[1]), ...args.slice(2)]
              } catch {
                return args
              }
            }),
          )
        })
      }),
    )

    // Reanimated is optional and disabled by default for compatibility.
    cleanup(
      getModules(withProps<Reanimated>('withTiming'), module => {
        if (typeof module.withTiming !== 'function') return

        patchOnce(module, () => {
          cleanup(
            before(module, 'withTiming', args => {
              try {
                if (!isEnabled('fasterMotion')) return args
                return [args[0], smoothTiming(args[1]), ...args.slice(2)]
              } catch {
                return args
              }
            }),
          )
        })
      }),
    )

    logger.log('Smooth Animations loaded. Configure motion options in plugin settings.')
  },

  SettingsComponent,
})
