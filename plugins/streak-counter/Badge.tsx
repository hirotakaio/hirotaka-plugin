import { React, ReactNative } from '@valenced/react'
import type { BadgeStyle } from './config'
import { Flame, Particle, Snowflake } from './Flame'
import { lookFor } from './styles'
import type { VisualStage } from './styles'

export interface BadgeProps {
  style: BadgeStyle
  stage: VisualStage
  count: number
  showCount: boolean
  /** Friend name for friend badges. */
  label?: string
  light: boolean
  cooling: boolean
  animate: boolean
  /** Counter that flips every second while animations are running. Drives the critical warning only. */
  frame: number
}

/** Re-renders every `intervalMs` while `enabled`. */
export function useTicker(intervalMs: number, enabled: boolean): number {
  const [tick, setTick] = React.useState(0)
  React.useEffect(() => {
    if (!enabled) return
    const id = setInterval(() => setTick(t => (t + 1) % 1000000), intervalMs)
    return () => clearInterval(id)
  }, [intervalMs, enabled])
  return tick
}

const ICON = 15

export function Badge(props: BadgeProps) {
  const { View, Text } = ReactNative
  const look = lookFor(props.style, props.stage, props.light, props.cooling)
  const dimmed = look.warns && props.animate && props.frame % 2 === 1
  const glow = look.glow
    ? { textShadowColor: look.glow, textShadowRadius: 6, textShadowOffset: { width: 0, height: 0 } }
    : null
  const description = props.label
    ? `${props.label}: ${props.count}-day streak`
    : `${props.count}-day streak`

  return (
    <View
      accessible
      accessibilityLabel={description}
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        alignSelf: 'flex-start',
        paddingHorizontal: 7,
        paddingVertical: 3,
        marginTop: 4,
        borderRadius: 999,
        backgroundColor: look.background,
        borderColor: look.border,
        borderWidth: look.borderWidth,
        opacity: dimmed ? 0.7 : 1,
      }}
    >
      <View
        style={{
          width: ICON + 3,
          height: ICON + 3,
          alignItems: 'center',
          justifyContent: 'flex-end',
          opacity: look.flameOpacity,
          transform: [{ scale: look.flameScale }],
        }}
      >
        {look.glow ? (
          <View
            style={{
              position: 'absolute',
              width: ICON * 1.3,
              height: ICON * 1.3,
              borderRadius: ICON,
              backgroundColor: look.glow,
              opacity: 0.22,
            }}
          />
        ) : null}
        {look.kind === 'snow' ? (
          <View style={{ flex: 1, justifyContent: 'center' }}>
            <Snowflake size={ICON} color={look.colors.outer} animate={props.animate} />
          </View>
        ) : (
          <Flame size={ICON} colors={look.colors} animate={props.animate} speed={look.speed} amp={look.amp} />
        )}
      </View>
      {look.particles ? <Particle color={look.colors.mid} animate={props.animate} /> : null}
      {Array.from({ length: look.frost }, (_, n) => (
        <View key={n} style={{ marginLeft: 2 }}>
          <Snowflake size={8} color={look.colors.inner} animate={props.animate} />
        </View>
      ))}
      {props.showCount ? (
        <Text style={{ marginLeft: 4, fontSize: 12, fontWeight: '700', color: look.text, ...(glow ?? {}) }}>
          {props.count}
        </Text>
      ) : null}
      {props.label ? (
        <Text
          numberOfLines={1}
          style={{ marginLeft: 5, maxWidth: 84, fontSize: 11, color: look.text, opacity: 0.75 }}
        >
          {props.label}
        </Text>
      ) : null}
    </View>
  )
}
