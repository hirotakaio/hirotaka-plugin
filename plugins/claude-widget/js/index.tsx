import React, { useEffect, useRef } from 'react'
import { Animated, StyleSheet, Text, View } from 'react-native'
import { afterJSX } from '@valenced/react/jsx-runtime'

const styles = StyleSheet.create({
  overlay: {
    position: 'absolute',
    right: 14,
    bottom: 76,
    zIndex: 9999,
    elevation: 9999,
    alignItems: 'center',
    justifyContent: 'center',
  },
  mascot: {
    fontSize:  thirty,
    textAlign: 'center',
    includeFontPadding: false,
  },
})

function CrabMascot() {
  const bob = useRef(new Animated.Value(0)).current
  const sway = useRef(new Animated.Value(0)).current

  useEffect(() => {
    const bobLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(bob, { toValue: -5, duration: 320, useNativeDriver: true }),
        Animated.timing(bob, { toValue: 0, duration: 320, useNativeDriver: true }),
      ]),
    )
    const swayLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(sway, { toValue: 1, duration: 450, useNativeDriver: true }),
        Animated.timing(sway, { toValue: -1, duration: 450, useNativeDriver: true }),
        Animated.timing(sway, { toValue: 0, duration: 450, useNativeDriver: true }),
      ]),
    )
    bobLoop.start()
    swayLoop.start()
    return () => {
      bobLoop.stop()
      swayLoop.stop()
    }
  }, [bob, sway])

  const rotate = sway.interpolate({
    inputRange: [-1, 1],
    outputRange: ['-8deg', '8deg'],
  })

  return React.createElement(
    Animated.View,
    {
      pointerEvents: 'none',
      style: [styles.overlay, { transform: [{ translateY: bob }, { rotate }] }],
    },
    React.createElement(Text, { style: styles.mascot }, '🦀'),
  )
}

function isFullScreenContainer(element: any) {
  if (!element || !element.props) return false
  const style = StyleSheet.flatten(element.props.style)
  return style?.flex === 1 && element.props.children != null
}

export default plugin({
  start({ cleanup, logger }) {
    // Attach only to full-screen React Native containers. The hook is removed on stop.
    cleanup(
      afterJSX(View, element => {
        if (!isFullScreenContainer(element)) return element

        const children = element.props.children
        const existing = Array.isArray(children) ? children : [children]
        if (existing.some((child: any) => child?.type === CrabMascot)) return element

        return React.cloneElement(element, {}, [
          ...existing,
          React.createElement(CrabMascot, { key: 'hirotaka-claude-widget' }),
        ])
      }),
    )
    logger.log('[Claude Widget] started')
  },
  stop({ logger }) {
    logger.log('[Claude Widget] stopped')
  },
})
