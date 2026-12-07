// TypeScript, plugins/cat-typing/state.ts, Valenced, Discord Android
export const COATS = {
  orange: '#f4a64f',
  gray: '#a9adb8',
  white: '#f5f1ea',
}

export interface Settings {
  coat: keyof typeof COATS
  side: 'left' | 'center' | 'right'
  /** dp per art pixel */
  scale: number
  /** dp above the bottom of the chat view */
  lift: number
  /** ms without typing before the cat leaves */
  idle: number
}

export const DEFAULTS: Settings = { coat: 'orange', side: 'right', scale: 5, lift: 80, idle: 1500 }
