import { getModules } from '@valenced/modules/finders'
import { withProps } from '@valenced/modules/finders/filters'
import { before, instead } from '@valenced/patcher'
import { DEFAULT_SETTINGS, MAX_DURATION_MS } from './config'
import type { SmoothSettings } from './config'
import SettingsComponent from './settings'

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Fn = (...args: any[]) => any

interface AnimatedApi {
  timing: Fn
}
interface LayoutAnimationApi {
  configureNext: Fn
}
interface HasAnimated {
  Animated?: AnimatedApi
}
interface HasLayoutAnimation {
  LayoutAnimation?: LayoutAnimationApi
}
interface Reanimated {
  withTiming: Fn
}

// Only ever shortens a long duration. Never sets 0, never touches anything else,
// and any error falls back to the untouched original arguments.
function shorten(config: unknown): unknown {
  if (!config || typeof config !== 'object') return config
  const duration = (config as { duration?: unknown }).duration
  if (typeof duration !== 'number' || duration <= MAX_DURATION_MS) return config
  return { ...(config as object), duration: MAX_DURATION_MS }
}

export default plugin<{ jsonStorage: SmoothSettings }>({
  jsonStorage: {
    load: true,
    default: DEFAULT_SETTINGS,
  },

  start({ cleanup, jsonStorage, logger }) {
    const on = (key: Exclude<keyof SmoothSettings, 'enabled'>) => {
      const s = { ...DEFAULT_SETTINGS, ...jsonStorage.cache }
      return s.enabled && s[key]
    }

    const patched = new WeakSet<object>()
    const once = (target: object, run: () => void) => {
      if (patched.has(target)) return
      patched.add(target)
      run()
    }

    // React Native Animated.timing: shorten long animations
    cleanup(
      getModules(withProps<HasAnimated>('Animated'), module => {
        const animated = module.Animated
        if (!animated || typeof animated.timing !== 'function') return
        once(animated, () => {
          cleanup(
            before(animated, 'timing', args => {
              try {
                if (!on('fasterAnimations')) return args
                return [args[0], shorten(args[1]), ...args.slice(2)]
              } catch {
                return args
              }
            }),
          )
        })
      }),
    )

    // Reanimated withTiming: shorten long animations (off by default)
    cleanup(
      getModules(withProps<Reanimated>('withTiming'), module => {
        if (typeof module.withTiming !== 'function') return
        once(module, () => {
          cleanup(
            before(module, 'withTiming', args => {
              try {
                if (!on('fasterMotion')) return args
                return [args[0], shorten(args[1]), ...args.slice(2)]
              } catch {
                return args
              }
            }),
          )
        })
      }),
    )

    // LayoutAnimation: skip, but still fire the end callback
    cleanup(
      getModules(withProps<HasLayoutAnimation>('LayoutAnimation'), module => {
        const layout = module.LayoutAnimation
        if (!layout || typeof layout.configureNext !== 'function') return
        once(layout, () => {
          cleanup(
            instead(layout, 'configureNext', (args, original) => {
              try {
                if (!on('noLayoutAnimations')) return original(...args)
                const onEnd = args[2]
                if (typeof onEnd === 'function') onEnd()
                return undefined
              } catch {
                return original(...args)
              }
            }),
          )
        })
      }),
    )

    logger.log('Smooth Discord loaded. Configure it in plugin settings.')
  },

  SettingsComponent,
})
