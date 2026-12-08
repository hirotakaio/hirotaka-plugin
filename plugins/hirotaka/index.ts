/**
 * Hirotaka Lib
 *
 * Shared native UI components, design tokens, and utilities
 * for Hirotaka's Valenced plugins.
 */

import SettingsComponent from './settings'

type ValencedDesign = typeof import('@valenced/discord/design').Design
type ValencedComponents = typeof import('@valenced/components')

export type HirotakaUI = Pick<
  ValencedDesign,
  'Button' | 'Card' | 'TextInput' | 'AlertModal'
> & {
  /** Native Discord switch component from @valenced/components. */
  Switch: ValencedComponents['FormSwitch']
  /** Alias for Valenced's AlertModal component. */
  Modal: ValencedDesign['AlertModal']
}

export interface HirotakaLibApi {
  readonly version: string
  readonly components: ValencedComponents
  readonly ui: HirotakaUI
  readonly tokens: {
    readonly spacing: Readonly<{
      xs: 4
      sm: 8
      md: 12
      lg: 16
      xl: 24
      xxl: 32
    }>
    readonly radius: Readonly<{
      sm: 6
      md: 10
      lg: 14
      pill: 999
    }>
  }
  clamp(value: number, min: number, max: number): number
  mergeStyles<T extends Record<string, unknown>>(
    ...styles: Array<Partial<T> | null | undefined | false>
  ): T
  cx(...values: Array<string | false | null | undefined>): string
}

const tokens: HirotakaLibApi['tokens'] = Object.freeze({
  spacing: Object.freeze({
    xs: 4,
    sm: 8,
    md: 12,
    lg: 16,
    xl: 24,
    xxl: 32,
  }),
  radius: Object.freeze({
    sm: 6,
    md: 10,
    lg: 14,
    pill: 999,
  }),
})

const createHirotakaLib = (
  components: ValencedComponents,
  design: ValencedDesign,
): HirotakaLibApi => {
  const ui: HirotakaUI = Object.freeze({
    Button: design.Button,
    Card: design.Card,
    Switch: components.FormSwitch,
    TextInput: design.TextInput,
    Modal: design.AlertModal,
    AlertModal: design.AlertModal,
  })

  return Object.freeze({
    version: '1.2.0',
    components,
    ui,
    tokens,

    clamp(value, min, max) {
      if (min > max) {
        throw new RangeError('HirotakaLib.clamp: min cannot be greater than max')
      }

      return Math.min(max, Math.max(min, value))
    },

    mergeStyles<T extends Record<string, unknown>>(
      ...styles: Array<Partial<T> | null | undefined | false>
    ): T {
      const merged: Record<string, unknown> = {}

      for (const style of styles) {
        if (style) Object.assign(merged, style)
      }

      return merged as T
    },

    cx(...values) {
      return values.filter(Boolean).join(' ')
    },
  })
}

export default plugin({
  start({ unscoped, decorate }) {
    const hirotaka = createHirotakaLib(
      unscoped.components,
      unscoped.discord.design.Design,
    )

    unscoped.hirotaka = hirotaka

    decorate(dependent => {
      dependent.api.hirotaka = hirotaka

      return () => {
        Reflect.deleteProperty(dependent.api, 'hirotaka')
      }
    })
  },

  stop({ unscoped }) {
    Reflect.deleteProperty(unscoped, 'hirotaka')
  },
  SettingsComponent,
})

declare module '@valenced/plugins/types' {
  interface PluginApi {
    hirotaka: HirotakaLibApi
  }

  interface UnscopedPluginApi {
    hirotaka: HirotakaLibApi
  }
}
