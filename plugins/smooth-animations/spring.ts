/**
 * iPhone-style spring physics.
 *
 * UIKit/SwiftUI describe springs by a "response" (how long one oscillation
 * takes, in seconds) and a "damping ratio" (1 = no overshoot). React Native's
 * Animated.spring wants stiffness / damping / mass, so we convert:
 *
 *   omega     = 2 * PI / response
 *   stiffness = omega^2 * mass
 *   damping   = 2 * dampingRatio * omega * mass
 *
 * With mass fixed at 1 and dampingRatio = 1 the spring is critically damped:
 * it settles as fast as possible without bouncing, which is the feel of most
 * iOS system transitions.
 */

export interface SpringPreset {
  /** Seconds per oscillation. Smaller is faster. */
  response: number
  /** 1 = no overshoot, below 1 = slight bounce. */
  dampingRatio: number
}

export const PRESETS = {
  smooth: { response: 0.5, dampingRatio: 1 },
  snappy: { response: 0.35, dampingRatio: 0.9 },
} as const satisfies Record<string, SpringPreset>

export type PresetName = keyof typeof PRESETS

export interface SpringPhysics {
  stiffness: number
  damping: number
  mass: number
}

export function physicsFor(name: PresetName): SpringPhysics {
  const { response, dampingRatio } = PRESETS[name]
  const omega = (2 * Math.PI) / response
  return {
    stiffness: omega * omega,
    damping: 2 * dampingRatio * omega,
    mass: 1,
  }
}

/**
 * Every key React Native's Animated.spring accepts to describe the spring's
 * physics. If a caller sets any of them, they chose a feel on purpose.
 */
const PHYSICS_KEYS = [
  'bounciness',
  'speed',
  'tension',
  'friction',
  'stiffness',
  'damping',
  'mass',
] as const

export function hasExplicitPhysics(config: object): boolean {
  const record = config as Record<string, unknown>
  return PHYSICS_KEYS.some(key => record[key] !== undefined)
}

/**
 * Fills in spring physics only when the caller gave none.
 *
 * Returns the exact same object when there is nothing to change, so callers
 * can detect "no change" with ===. Never mutates the input and never touches
 * toValue, velocity, callbacks, useNativeDriver, or any other option.
 */
export function applySpringDefaults(config: unknown, name: PresetName): unknown {
  if (config === null || typeof config !== 'object' || Array.isArray(config)) {
    return config
  }
  if (hasExplicitPhysics(config)) return config
  return { ...(config as object), ...physicsFor(name) }
}
