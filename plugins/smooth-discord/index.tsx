import { getModules } from '@valenced/modules/finders'
import { withProps } from '@valenced/modules/finders/filters'
import { before, instead } from '@valenced/patcher'
import { cleanMemory, DEFAULT_SETTINGS } from './config'
import type { SmoothSettings } from './config'
import SettingsComponent from './settings'

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Fn = (...args: any[]) => any

interface AnimatedApi {
  timing: Fn
  spring: Fn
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
  withSpring: Fn
}

const AUTO_CLEAN_INTERVAL_MS = 120_000

export default plugin<{ jsonStorage: SmoothSettings }>({
  jsonStorage: {
    load: true,
    default: DEFAULT_SETTINGS,
  },

  start({ cleanup, jsonStorage, logger }) {
    const on = (key: Exclude<keyof SmoothSettings, 'enabled'>) => {
      const s = jsonStorage.cache
      return Boolean(s && s.enabled && s[key])
    }

    // Several finders can hand back the same object; only patch each once.
    const patched = new WeakSet<object>()
    const once = (target: object, run: () => void) => {
      if (patched.has(target)) return
      patched.add(target)
      run()
    }

    // 1) React Native Animated -> instant
    cleanup(
      getModules(withProps<HasAnimated>('Animated'), module => {
        const animated = module.Animated
        if (!animated) return
        once(animated, () => {
          cleanup(
            before(animated, 'timing', ([value, config]) => [
              value,
              on('instantAnimations')
                ? { ...(config ?? {}), duration: 0, delay: 0 }
                : config,
            ]),
          )
          cleanup(
            instead(animated, 'spring', (args, original) => {
              if (!on('instantAnimations')) return original(...args)
              const [value, config = {}] = args
              return animated.timing(value, {
                toValue: config.toValue,
                duration: 0,
                useNativeDriver: config.useNativeDriver ?? false,
              })
            }),
          )
        })
      }),
    )

    // 2) Reanimated -> instant (JS-thread calls only; worklets keep their own copy)
    cleanup(
      getModules(withProps<Reanimated>('withTiming'), module => {
        once(module, () => {
          if (typeof module.withTiming === 'function') {
            cleanup(
              before(module, 'withTiming', ([toValue, config, callback]) => [
                toValue,
                on('instantMotion')
                  ? { ...(config ?? {}), duration: 0 }
                  : config,
                callback,
              ]),
            )
          }
          if (typeof module.withSpring === 'function') {
            cleanup(
              instead(module, 'withSpring', (args, original) => {
                if (!on('instantMotion')) return original(...args)
                const [toValue, , callback] = args
                return module.withTiming(toValue, { duration: 0 }, callback)
              }),
            )
          }
        })
      }),
    )

    // 3) LayoutAnimation -> skipped (still fires the end callback)
    cleanup(
      getModules(withProps<HasLayoutAnimation>('LayoutAnimation'), module => {
        const layout = module.LayoutAnimation
        if (!layout) return
        once(layout, () => {
          cleanup(
            instead(layout, 'configureNext', (args, original) => {
              if (!on('noLayoutAnimations')) return original(...args)
              const onEnd = args[2]
              if (typeof onEnd === 'function') onEnd()
            }),
          )
        })
      }),
    )

    // 4) Optional periodic memory cleanup
    let stopped = false
    const schedule = () => {
      setTimeout(() => {
        if (stopped) return
        if (on('autoCleanMemory')) cleanMemory()
        schedule()
      }, AUTO_CLEAN_INTERVAL_MS)
    }
    schedule()
    cleanup(() => {
      stopped = true
    })

    logger.log('Smooth Discord loaded. Configure it in plugin settings.')
  },

  SettingsComponent,
})
