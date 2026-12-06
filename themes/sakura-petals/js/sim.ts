export interface Petal {
  x: number
  y: number
  /** Size multiplier, 0.6 to 1.3. */
  scale: number
  /** Fall speed in px per second. */
  fall: number
  swayAmp: number
  swayFreq: number
  swayPhase: number
  /** Rotation in degrees and its speed in degrees per second. */
  rot: number
  spin: number
  /** Flutter angle in radians and its speed in radians per second. */
  flip: number
  flipSpeed: number
  /** Index into the palette's colors. */
  color: number
  alpha: number
}

const between = (min: number, max: number) => min + Math.random() * (max - min)

function randomPetal(w: number, h: number, scatter: boolean): Petal {
  return {
    x: between(-20, w + 20),
    // Scatter fills the whole screen at launch, otherwise petals start above it.
    y: scatter ? between(-20, h) : between(-0.2 * h, -20),
    scale: between(0.6, 1.3),
    fall: between(28, 62),
    swayAmp: between(14, 38),
    swayFreq: between(0.6, 1.6),
    swayPhase: between(0, Math.PI * 2),
    rot: between(0, 360),
    spin: between(-70, 70),
    flip: between(0, Math.PI * 2),
    flipSpeed: between(1.2, 3.4),
    color: Math.floor(Math.random() * 4),
    alpha: between(0.55, 0.85),
  }
}

/** Creates a fresh set of petals spread over the screen. */
export function createPetals(count: number, w: number, h: number): Petal[] {
  const safeCount = Math.max(0, Math.floor(count))
  const petals: Petal[] = []
  for (let i = 0; i < safeCount; i++) petals.push(randomPetal(w, h, true))
  return petals
}

/** Adds or removes petals so exactly `count` remain. */
export function resize(petals: Petal[], count: number, w: number, h: number) {
  const safeCount = Math.max(0, Math.floor(count))
  while (petals.length > safeCount) petals.pop()
  while (petals.length < safeCount) petals.push(randomPetal(w, h, false))
}

/** Moves every petal forward by `dtMs` milliseconds. */
export function step(
  petals: Petal[],
  w: number,
  h: number,
  dtMs: number,
  speed: number,
  wind: boolean,
  now: number,
) {
  // Clamp large pauses (for example, returning from the background).
  const dt = Math.min(Math.max(dtMs, 0), 100) / 1000
  const safeSpeed = Number.isFinite(speed) ? Math.max(0, speed) : 1
  const gust = wind
    ? Math.sin(now / 3700) * 14 + Math.sin(now / 1300) * 6 + 4
    : 0

  for (const petal of petals) {
    petal.swayPhase += petal.swayFreq * dt
    petal.y += petal.fall * safeSpeed * dt
    petal.x +=
      (gust + Math.cos(petal.swayPhase) * petal.swayAmp * petal.swayFreq) *
      dt *
      safeSpeed
    petal.rot += petal.spin * dt * safeSpeed
    petal.flip += petal.flipSpeed * dt * safeSpeed

    if (petal.x < -50) petal.x = w + 50
    else if (petal.x > w + 50) petal.x = -50

    if (petal.y > h + 30) {
      // Reset every field; otherwise a respawned petal inherits the old
      // rotation, spin and flutter phase.
      Object.assign(petal, randomPetal(w, h, false))
    }
  }
}
