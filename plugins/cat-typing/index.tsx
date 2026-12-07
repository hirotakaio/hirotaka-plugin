// TSX, plugins/cat-typing/index.tsx, Valenced, Discord Android
import Cat from './Cat'
import { patchChat } from './chat'
import SettingsComponent from './settings'
import { DEFAULTS, type Settings } from './state'

export default plugin<{ jsonStorage: Settings }>({
  jsonStorage: { load: true, default: DEFAULTS },

  start(api) {
    // Chat views that are already rendered cannot be wrapped.
    if (api.plugin.startedLate) {
      api.plugin.requireReload()
      return
    }
    api.cleanup(patchChat(props => <Cat chatInputRef={props.chatInputRef} storage={api.jsonStorage} />))
  },

  stop(api) {
    api.plugin.requireReload()
  },

  SettingsComponent,
})
