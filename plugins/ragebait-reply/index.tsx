import type { RagebaitSettings } from './ragebait'
import { DEFAULT_SETTINGS } from './ragebait'
import SettingsComponent from './settings'

export default plugin<{ jsonStorage: RagebaitSettings }>({
  jsonStorage: {
    load: true,
    default: DEFAULT_SETTINGS,
  },
  SettingsComponent,
})
