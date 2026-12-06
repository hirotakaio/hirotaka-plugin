import type { ComponentType, ReactNode } from 'react'

export interface NativeViewProps {
  style?: unknown
  pointerEvents?: 'none' | 'box-none' | 'box-only' | 'auto'
  onLayout?: (e: {
    nativeEvent: { layout: { width: number; height: number } }
  }) => void
  children?: ReactNode
}

/**
 * React Native's plain view. Valenced only declares 'RCTView' as an intrinsic
 * type, so it has to be used as a string component to exist at runtime.
 */
export const RCTView = 'RCTView' as unknown as ComponentType<NativeViewProps>
