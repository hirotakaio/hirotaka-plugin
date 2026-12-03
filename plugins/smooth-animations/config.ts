export interface SmoothSettings {
  enabled: boolean
  /** Smooths long React Native Animated.timing transitions. */
  fasterAnimations: boolean
  /** Smooths long Reanimated withTiming transitions (experimental). */
  fasterMotion: boolean
}

export const DEFAULT_SETTINGS: SmoothSettings = {
  enabled: true,
  fasterAnimations: true,
  fasterMotion: false,
}

/** Long supported timings are capped at this duration; never set to zero. */
export const MAX_DURATION_MS = 180
