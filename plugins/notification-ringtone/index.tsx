import {
  onSettingsModulesLoaded,
  refreshSettings,
  registerSettingsItem,
  registerSettingsSection,
} from '@valenced/discord/modules/settings'
import SettingsComponent from './settings'
import { DEFAULT_SETTINGS, patchSounds, sanitize } from './sounds'
import type { RingtoneSettings } from './sounds'

const SECTION_KEY = 'HIROTAKA_NOTIFICATION'
const ITEM_KEY = 'HIROTAKA_NOTIFICATION_MAIN'
const ROUTE_KEY = 'HirotakaNotificationRingtone'

export default plugin<{ jsonStorage: RingtoneSettings }>({
  jsonStorage: {
    load: true,
    default: DEFAULT_SETTINGS,
  },

  start(api) {
    const { cleanup, jsonStorage } = api

    // Swap Discord's own sounds for the user's ringtones.
    cleanup(patchSounds(() => sanitize(jsonStorage.cache)))

    // The same settings screen, under its own "Notification" section in Discord's settings.
    const Screen = () => <SettingsComponent api={api} />

    cleanup(
      onSettingsModulesLoaded(() => {
        cleanup(
          registerSettingsSection(SECTION_KEY, {
            label: 'Notification',
            settings: [ITEM_KEY],
            index: 1,
          }),
          registerSettingsItem(ITEM_KEY, {
            parent: null,
            type: 'route',
            useTitle: () => 'Notification Ringtone',
            useDescription: () => 'Custom sounds for Discord notifications',
            screen: {
              route: ROUTE_KEY,
              getComponent: () => Screen,
            },
          }),
        )
        refreshSettings()
      }),
    )
  },

  SettingsComponent,
})
