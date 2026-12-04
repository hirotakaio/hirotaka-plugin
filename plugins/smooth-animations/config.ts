export interface SmoothSettings {
  /** Master switch. When off, the plugin changes nothing. */
  enabled: boolean
  /** Give springs that don't specify their own physics an iPhone-style feel. */
  iosSprings: boolean
  /** Use a quicker, slightly tighter spring instead of the default smooth one. */
  snappy: boolean
}

export const DEFAULT_SETTINGS: SmoothSettings = {
  enabled: true,
  iosSprings: true,
  snappy: false,
}
