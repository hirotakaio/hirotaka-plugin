import type { ComponentType, ReactNode } from 'react'

/** The parts of a touch event this plugin reads. */
export interface TouchLike {
  nativeEvent: {
    pageX?: number
    pageY?: number
    touches?: ReadonlyArray<{ pageX: number; pageY: number }>
  }
}

export interface NativeViewProps {
  style?: unknown
  pointerEvents?: 'none' | 'box-none' | 'box-only' | 'auto'
  hitSlop?: { top: number; bottom: number; left: number; right: number }
  onLayout?: (e: {
    nativeEvent: { layout: { width: number; height: number } }
  }) => void
  onStartShouldSetResponder?: () => boolean
  onResponderTerminationRequest?: () => boolean
  onResponderGrant?: (e: TouchLike) => void
  onResponderMove?: (e: TouchLike) => void
  onResponderRelease?: (e: TouchLike) => void
  onResponderTerminate?: (e: TouchLike) => void
  children?: ReactNode
}

/**
 * React Native's plain view. Valenced only declares 'RCTView' as an intrinsic
 * type, so it has to be used as a string component to exist at runtime.
 */
export const RCTView = 'RCTView' as unknown as ComponentType<NativeViewProps>
