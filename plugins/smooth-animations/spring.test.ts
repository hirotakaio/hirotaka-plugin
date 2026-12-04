import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { applySpringDefaults, hasExplicitPhysics, physicsFor, PRESETS } from './spring'
import type { PresetName } from './spring'

const PHYSICS_KEYS = ['bounciness', 'speed', 'tension', 'friction', 'stiffness', 'damping', 'mass']

describe('physicsFor', () => {
  it('returns finite, positive physics for every preset', () => {
    for (const name of Object.keys(PRESETS) as PresetName[]) {
      const { stiffness, damping, mass } = physicsFor(name)
      for (const value of [stiffness, damping, mass]) {
        assert.ok(Number.isFinite(value) && value > 0, `${name} produced ${value}`)
      }
    }
  })

  it('makes the smooth preset critically damped (no overshoot)', () => {
    const { stiffness, damping, mass } = physicsFor('smooth')
    assert.ok(Math.abs(damping * damping - 4 * stiffness * mass) < 1e-9)
  })

  it('makes the snappy preset slightly underdamped and faster', () => {
    const smooth = physicsFor('smooth')
    const snappy = physicsFor('snappy')
    assert.ok(snappy.damping * snappy.damping < 4 * snappy.stiffness * snappy.mass)
    assert.ok(snappy.stiffness > smooth.stiffness)
  })
})

describe('applySpringDefaults', () => {
  it('returns non-object configs untouched', () => {
    for (const value of [undefined, null, 0, 'spring', true, [1, 2]]) {
      assert.equal(applySpringDefaults(value, 'smooth'), value)
    }
  })

  it('adds physics when the caller gave none', () => {
    const result = applySpringDefaults({ toValue: 1 }, 'smooth') as Record<string, unknown>
    assert.deepEqual(result, { toValue: 1, ...physicsFor('smooth') })
  })

  it('keeps every other option exactly as given', () => {
    const callback = () => {}
    const input = {
      toValue: 100,
      velocity: 3,
      useNativeDriver: true,
      delay: 20,
      isInteraction: false,
      onComplete: callback,
    }
    const result = applySpringDefaults(input, 'snappy') as typeof input
    assert.equal(result.toValue, 100)
    assert.equal(result.velocity, 3)
    assert.equal(result.useNativeDriver, true)
    assert.equal(result.delay, 20)
    assert.equal(result.isInteraction, false)
    assert.equal(result.onComplete, callback)
  })

  it('does not override a caller that chose any physics key', () => {
    for (const key of PHYSICS_KEYS) {
      const input = { toValue: 1, [key]: 5 }
      assert.equal(applySpringDefaults(input, 'smooth'), input, key)
    }
  })

  it('treats undefined physics values as not chosen', () => {
    const input = { toValue: 1, stiffness: undefined }
    assert.equal(hasExplicitPhysics(input), false)
    const result = applySpringDefaults(input, 'smooth') as Record<string, unknown>
    assert.equal(result.stiffness, physicsFor('smooth').stiffness)
  })

  it('never mutates the input object', () => {
    const input = Object.freeze({ toValue: 1 })
    const result = applySpringDefaults(input, 'smooth')
    assert.notEqual(result, input)
    assert.deepEqual(input, { toValue: 1 })
  })
})
