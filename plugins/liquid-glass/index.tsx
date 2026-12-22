import type { LiquidGlassOptions } from './types'
import SettingsComponent from './settings'

const STYLE_ID = 'hirotaka-liquid-glass'

const CSS = `
/* Liquid Glass — message composer */
:root {
  --hirotaka-lg-fill: rgba(24, 26, 31, 0.48);
  --hirotaka-lg-border: rgba(255, 255, 255, 0.13);
  --hirotaka-lg-highlight: rgba(255, 255, 255, 0.19);
  --hirotaka-lg-shadow: 0 8px 30px rgba(0, 0, 0, 0.24);
  --hirotaka-lg-blur: 22px;
}

[class*="channelTextArea_"] [class*="scrollableContainer_"] {
  position: relative !important;
  overflow: hidden !important;
  background: var(--hirotaka-lg-fill) !important;
  background-image: linear-gradient(
    135deg,
    rgba(255, 255, 255, 0.075),
    rgba(255, 255, 255, 0.018) 42%,
    rgba(255, 255, 255, 0.035)
  ) !important;
  -webkit-backdrop-filter: blur(var(--hirotaka-lg-blur)) saturate(155%) !important;
  backdrop-filter: blur(var(--hirotaka-lg-blur)) saturate(155%) !important;
  border: 1px solid var(--hirotaka-lg-border) !important;
  border-radius: 999px !important;
  box-shadow:
    var(--hirotaka-lg-shadow),
    inset 0 1px 0 var(--hirotaka-lg-highlight),
    inset 0 -1px 0 rgba(0, 0, 0, 0.12) !important;
  transition:
    background-color 180ms ease,
    border-color 180ms ease,
    box-shadow 180ms ease !important;
}

[class*="channelTextArea_"] [class*="scrollableContainer_"]:focus-within {
  border-color: rgba(255, 255, 255, 0.23) !important;
  box-shadow:
    0 10px 34px rgba(0, 0, 0, 0.28),
    inset 0 1px 0 rgba(255, 255, 255, 0.24) !important;
}

/* Keep the composer contents and controls above the glass surface. */
[class*="channelTextArea_"] [class*="inner_"],
[class*="channelTextArea_"] [class*="textArea_"] {
  background: transparent !important;
}

[class*="channelTextArea_"] button {
  transition: color 160ms ease, opacity 160ms ease, transform 160ms ease !important;
}

[class*="channelTextArea_"] button:hover {
  transform: scale(1.055);
}

/* Optional glass treatment for Discord popouts and dialogs. */
.hirotaka-liquid-glass-panels [class*="layer_"] [class*="modal_"],
.hirotaka-liquid-glass-panels [class*="popout_"],
.hirotaka-liquid-glass-panels [class*="menu_"] {
  background-color: rgba(29, 31, 37, 0.72) !important;
  -webkit-backdrop-filter: blur(24px) saturate(160%) !important;
  backdrop-filter: blur(24px) saturate(160%) !important;
  border: 1px solid rgba(255, 255, 255, 0.12) !important;
  box-shadow:
    0 12px 38px rgba(0, 0, 0, 0.3),
    inset 0 1px 0 rgba(255, 255, 255, 0.14) !important;
}

/* Respect reduced-motion preferences. */
@media (prefers-reduced-motion: reduce) {
  [class*="channelTextArea_"] [class*="scrollableContainer_"],
  [class*="channelTextArea_"] button {
    transition: none !important;
  }
}
`

export function installLiquidGlass(panels: boolean) {
  document.getElementById(STYLE_ID)?.remove()

  const style = document.createElement('style')
  style.id = STYLE_ID
  style.textContent = CSS
  document.head.appendChild(style)

  document.documentElement.classList.toggle('hirotaka-liquid-glass-panels', panels)
  return () => {
    style.remove()
    document.documentElement.classList.remove('hirotaka-liquid-glass-panels')
  }
}

export default plugin<{ jsonStorage: LiquidGlassOptions }>({
  jsonStorage: {
    load: true,
    default: { enabled: true, glassPanels: false },
  },

  SettingsComponent,

  start({ cleanup, jsonStorage, logger }) {
    const options = { enabled: true, glassPanels: false, ...jsonStorage.cache }
    if (!options.enabled) return

    // Valenced runs in React Native, where browser DOM globals are unavailable.
    // Avoid crashing the plugin while the composer is migrated to native styling.
    if (typeof document === 'undefined') {
      logger.log(
        'Liquid Glass: browser DOM is unavailable in this React Native runtime. The CSS composer effect is not applied; a native implementation is required.',
      )
      return
    }

    cleanup(installLiquidGlass(options.glassPanels))
  },
})
