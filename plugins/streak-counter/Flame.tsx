import { React, ReactNative } from '@valenced/react'

export interface FlameColors {
  outer: string
  mid: string
  inner: string
  core: string
}

/** Loops a 0 to 1 to 0 value. Runs on the native driver, so it costs no JS work per frame. */
function useLoop(active: boolean, duration: number, linear = false): ReactNative.Animated.Value {
  const { Animated, Easing } = ReactNative
  const [value] = React.useState(() => new Animated.Value(0.5))
  React.useEffect(() => {
    if (!active) {
      value.setValue(0.5)
      return
    }
    const ease = linear ? Easing.linear : Easing.inOut(Easing.sin)
    const loop = linear
      ? Animated.loop(Animated.timing(value, { toValue: 1, duration, easing: ease, useNativeDriver: true }), {
          resetBeforeIteration: true,
        })
      : Animated.loop(
          Animated.sequence([
            Animated.timing(value, { toValue: 1, duration, easing: ease, useNativeDriver: true }),
            Animated.timing(value, { toValue: 0, duration, easing: ease, useNativeDriver: true }),
          ]),
        )
    if (linear) value.setValue(0)
    loop.start()
    return () => loop.stop()
  }, [active, duration, linear, value])
  return value
}

export interface FlameProps {
  size: number
  colors: FlameColors
  animate: boolean
  /** Higher is slower. Flames calm down as they cool. */
  speed: number
  /** How far the flame stretches and sways. */
  amp: number
}

/**
 * A flame drawn from four stacked teardrops: outer, middle, inner and a bright core.
 * Each layer flickers and sways on its own timing, so the fire looks alive.
 */
export function Flame({ size, colors, animate, speed, amp }: FlameProps) {
  const { View, Animated } = ReactNative
  const a = useLoop(animate, 360 * speed)
  const b = useLoop(animate, 470 * speed)
  const c = useLoop(animate, 610 * speed)
  const d = useLoop(animate, 300 * speed)

  const layer = (value: ReactNative.Animated.Value, factor: number, lift: number, color: string, sway: number) => {
    const side = size * factor
    return (
      <Animated.View
        key={color + factor}
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: size * lift,
          alignItems: 'center',
          transform: [
            { scaleY: value.interpolate({ inputRange: [0, 1], outputRange: [1 - 0.08 * amp, 1 + 0.12 * amp] }) },
            { rotate: value.interpolate({ inputRange: [0, 1], outputRange: [`${-sway * amp}deg`, `${sway * amp}deg`] }) },
          ],
        }}
      >
        <View style={{ transform: [{ scaleY: 1.22 }] }}>
          <View
            style={{
              width: side,
              height: side,
              backgroundColor: color,
              borderTopLeftRadius: side / 2,
              borderBottomLeftRadius: side / 2,
              borderBottomRightRadius: side / 2,
              borderTopRightRadius: 0,
              transform: [{ rotate: '-45deg' }],
            }}
          />
        </View>
      </Animated.View>
    )
  }

  return (
    <View style={{ width: size * 1.1, height: size * 1.3, justifyContent: 'flex-end' }}>
      {layer(a, 0.74, 0.1, colors.outer, 5)}
      {layer(b, 0.54, 0.12, colors.mid, 7)}
      {layer(c, 0.34, 0.14, colors.inner, 9)}
      {layer(d, 0.17, 0.16, colors.core, 6)}
    </View>
  )
}

export interface SnowflakeProps {
  size: number
  color: string
  animate: boolean
}

/** A six-armed snowflake built from three bars. Turns slowly when animated. */
export function Snowflake({ size, color, animate }: SnowflakeProps) {
  const { View, Animated } = ReactNative
  const spin = useLoop(animate, 9000, true)
  const bar = (deg: number) => (
    <View
      key={deg}
      style={{
        position: 'absolute',
        width: Math.max(1.5, size * 0.14),
        height: size,
        borderRadius: size,
        backgroundColor: color,
        transform: [{ rotate: `${deg}deg` }],
      }}
    />
  )
  return (
    <Animated.View
      style={{
        width: size,
        height: size,
        alignItems: 'center',
        justifyContent: 'center',
        transform: [{ rotate: spin.interpolate({ inputRange: [0, 1], outputRange: ['0deg', animate ? '360deg' : '0deg'] }) }],
      }}
    >
      {[0, 60, 120].map(bar)}
      <View style={{ width: size * 0.26, height: size * 0.26, borderRadius: size, backgroundColor: color }} />
    </Animated.View>
  )
}

export interface ParticleProps {
  color: string
  animate: boolean
}

/** A tiny speck that rises and fades, like a cooling ember. */
export function Particle({ color, animate }: ParticleProps) {
  const { Animated } = ReactNative
  const rise = useLoop(animate, 1500, true)
  return (
    <Animated.View
      style={{
        width: 3,
        height: 3,
        borderRadius: 3,
        marginLeft: 2,
        backgroundColor: color,
        opacity: animate ? rise.interpolate({ inputRange: [0, 0.2, 1], outputRange: [0, 0.9, 0] }) : 0.6,
        transform: [{ translateY: animate ? rise.interpolate({ inputRange: [0, 1], outputRange: [3, -7] }) : 0 }],
      }}
    />
  )
}
