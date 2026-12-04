import {
  onSettingsModulesLoaded,
  refreshSettings,
  registerSettingsItem,
  registerSettingsSection,
} from '@valenced/discord/modules/settings'
import SettingsScreen from './settings'

const SECTION_KEY = 'HIROTAKA_NOTIFICATION'
const ITEM_KEY = 'HIROTAKA_NOTIFICATION_MAIN'
const ROUTE_KEY = 'HirotakaNotificationRingtone'

export default plugin({
  start({ cleanup }) {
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
            useDescription: () => 'Manage Android notification sounds',
            screen: {
              route: ROUTE_KEY,
              getComponent: () => SettingsScreen,
            },
          }),
        )
        refreshSettings()
      }),
    )
  },
})

declare module '@valenced/modules/native' {
  export interface NativeMethods {
    'com.hirotakaio.notification-ringtone.openAppSettings': [args: [], returnValue: null]
    'com.hirotakaio.notification-ringtone.openChannelSettings': [args: [], returnValue: null]
  }
}
