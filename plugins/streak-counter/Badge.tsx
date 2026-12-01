import { React, ReactNative } from '@valenced/react'
import type { BadgeStyle } from './config'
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
  /** Counter that flips every second while animations are running. */
  frame: number
}

/** Re-renders every `intervalMs` while `enabled`. Used for the two-frame animations only. */
export function useTicker(intervalMs: number, enabled: boolean): number {
  const [tick, setTick] = React.useState(0)
  React.useEffect(() => {
    if (!enabled) return
    const id = setInterval(() => setTick(t => (t + 1) % 1000000), intervalMs)
    return () => clearInterval(id)
  }, [intervalMs, enabled])
  return tick
}

export function Badge(props: BadgeProps) {
  const { View, Text } = ReactNative
  const look = lookFor(props.style, props.stage, props.light, props.cooling)
  const odd = props.animate && props.frame % 2 === 1
  const scale = look.flameScale * (look.breathes && odd ? 1.14 : 1)
  const dimmed = look.warns && odd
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
      <Text
        style={{
          fontSize: 13,
          opacity: look.flameOpacity,
          transform: [{ scale }],
          ...(glow ?? {}),
        }}
      >
        {look.flame}
      </Text>
      {look.frost || look.particles ? (
        <Text style={{ fontSize: 9, marginLeft: 1, color: look.text, opacity: 0.8 }}>
          {look.frost || look.particles}
        </Text>
      ) : null}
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
