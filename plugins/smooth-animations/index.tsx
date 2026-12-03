import { getModules } from '@valenced/modules/finders'
import { withProps } from '@valenced/modules/finders/filters'
import { Platform } from 'react-native'
import { DEFAULT_SETTINGS } from './config'
import type { SmoothSettings } from './config'
import SettingsComponent from './settings'

const ANIMATED_KEYBOARD_EXPERIMENT = '2025-08-animated-keyboard-android'

interface ExperimentModule {
  overrideBucket(
    bucket: string,
    experiment: string,
    override: number | null,
  ): void
}

/**
 * Apply Discord's Android animated-keyboard experiment.
 *
 * This intentionally does not patch React Native Animated or Reanimated
 * globally. Those functions are shared by Discord's entire interface.
 */
function setAnimatedKeyboard(enabled: boolean) {
  return getModules(
    withProps<ExperimentModule>('overrideBucket'),
    module => {
      module.overrideBucket(
        'apex',
        ANIMATED_KEYBOARD_EXPERIMENT,
        enabled ? 1 : null,
      )
    },
  )
}

export default plugin<{ jsonStorage: SmoothSettings }>({
  jsonStorage: {
    load: true,
    default: DEFAULT_SETTINGS,
  },

  start({ cleanup, jsonStorage, logger }) {
    if (Platform.OS !== 'android') {
      logger.log('Animated keyboard support is only available on Android.')
      return
    }

    const applySetting = (enabled: boolean) => {
      cleanup(setAnimatedKeyboard(enabled))
    }

    applySetting(
      jsonStorage.cache?.animatedKeyboard ?? DEFAULT_SETTINGS.animatedKeyboard,
    )

    cleanup(
      jsonStorage.subscribe(update => {
        if (typeof update.animatedKeyboard === 'boolean') {
          applySetting(update.animatedKeyboard)
        }
      }),
    )

    logger.log(
      'Smooth Animations loaded. Android keyboard animation experiment is configured; a Discord restart may be required.',
    )
  },

  stop() {
    if (Platform.OS === 'android') {
      setAnimatedKeyboard(false)
    }
  },

  SettingsComponent,
})
