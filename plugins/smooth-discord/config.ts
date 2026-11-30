export interface SmoothSettings {
  enabled: boolean
  /** React Native `Animated` timing/spring become instant. */
  instantAnimations: boolean
  /** Reanimated `withTiming`/`withSpring` become instant. */
  instantMotion: boolean
  /** Removes `LayoutAnimation` (list/layout shifting animations). */
  noLayoutAnimations: boolean
  /** Runs the garbage collector every 2 minutes. */
  autoCleanMemory: boolean
}

export const DEFAULT_SETTINGS: SmoothSettings = {
  enabled: true,
  instantAnimations: true,
  instantMotion: true,
  noLayoutAnimations: true,
  autoCleanMemory: false,
}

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
