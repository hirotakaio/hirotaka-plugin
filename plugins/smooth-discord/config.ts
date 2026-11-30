export interface SmoothSettings {
  enabled: boolean
  /** Shortens long React Native `Animated.timing` animations. */
  fasterAnimations: boolean
  /** Shortens long Reanimated `withTiming` animations (experimental). */
  fasterMotion: boolean
  /** Skips `LayoutAnimation` (list/layout shifting animations). */
  noLayoutAnimations: boolean
}

export const DEFAULT_SETTINGS: SmoothSettings = {
  enabled: true,
  fasterAnimations: true,
  fasterMotion: false,
  noLayoutAnimations: true,
}

/** Animations longer than this (ms) are shortened to this. Never 0. */
export const MAX_DURATION_MS = 120

/** Asks Hermes to free memory. Returns false if the build doesn't expose gc(). */
export function cleanMemory(): boolean {
  try {
    if (typeof gc === 'function') {
      gc()
      return true
    }
  } catch {}
  return false
}
