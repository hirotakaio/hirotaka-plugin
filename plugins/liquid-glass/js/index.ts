const CSS = `
/* Liquid Glass core variables */
:root {
  --lg-bg: rgba(255, 255, 255, 0.08);
  --lg-border: rgba(255, 255, 255, 0.18);
  --lg-highlight: rgba(255, 255, 255, 0.25);
  --lg-blur: 18px;
  --lg-shadow: 0 8px 32px rgba(0, 0, 0, 0.35);
}

/* Chat input bar (matches screenshot pill shape) */
[class*="channelTextArea_"] [class*="scrollableContainer_"],
[class*="channelTextArea_"] [class*="textArea_"] {
  background: var(--lg-bg) !important;
  backdrop-filter: blur(var(--lg-blur)) saturate(160%) !important;
  -webkit-backdrop-filter: blur(var(--lg-blur)) saturate(160%) !important;
  border: 1px solid var(--lg-border) !important;
  border-radius: 999px !important;
  box-shadow:
    var(--lg-shadow),
    inset 0 1px 0 var(--lg-highlight),
    inset 0 -1px 0 rgba(0,0,0,0.15) !important;
  transition: background 0.2s ease, border-color 0.2s ease;
}

/* Buttons inside the chat bar */
[class*="channelTextArea_"] button {
  color: rgba(255,255,255,0.85) !important;
  transition: transform 0.15s ease, color 0.15s ease;
}
[class*="channelTextArea_"] button:hover {
  color: #fff !important;
  transform: scale(1.08);
}

/* Modals & popouts */
[class*="layer_"] [class*="modal_"],
[class*="popout_"] {
  background: rgba(30, 30, 35, 0.55) !important;
  backdrop-filter: blur(var(--lg-blur)) saturate(180%) !important;
  -webkit-backdrop-filter: blur(var(--lg-blur)) saturate(180%) !important;
  border: 1px solid var(--lg-border) !important;
  box-shadow:
    var(--lg-shadow),
    inset 0 1px 0 var(--lg-highlight) !important;
  border-radius: 16px !important;
}
`;

export default class LiquidGlassPlugin {
  private styleEl: HTMLStyleElement | null = null;

  start() {
    this.styleEl = document.createElement("style");
    this.styleEl.id = "hirotaka-liquid-glass";
    this.styleEl.textContent = CSS;
    document.head.appendChild(this.styleEl);
  }

  stop() {
    this.styleEl?.remove();
    this.styleEl = null;
  }
}