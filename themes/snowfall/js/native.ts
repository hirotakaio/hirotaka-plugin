import type { ComponentType, ReactNode } from 'react'

export interface NativeViewProps {
  style?: unknown
  pointerEvents?: 'none' | 'box-none' | 'box-only' | 'auto'
  onLayout?: (event: { nativeEvent: { layout: { width: number; height: number } } }) => void
  children?: ReactNode
}

export const RCTView = 'RCTView' as unknown as ComponentType<NativeViewProps>
