/**
 * Hirotaka UI Library
 *
 * Shared design tokens and small style helpers for dependent plugins.
 * Prefer Valenced's native components for actual UI elements.
 */

export interface HirotakaUIApi {
  readonly version: string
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
}

const tokens: HirotakaUIApi['tokens'] = Object.freeze({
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

const hirotakaUI: HirotakaUIApi = Object.freeze({
  version: '1.0.0',
  tokens,

  clamp(value, min, max) {
    if (min > max) {
      throw new RangeError('HirotakaUI.clamp: min cannot be greater than max')
    }

    return Math.min(max, Math.max(min, value))
  },

  mergeStyles<T extends Record<string, unknown>>(...styles: Array<Partial<T> | null | undefined | false>): T {
    const merged: Record<string, unknown> = {}

    for (const style of styles) {
      if (style) Object.assign(merged, style)
    }

    return merged as T
  },
})

export default plugin({
  start({ unscoped, decorate }) {
    unscoped.hirotakaUI = hirotakaUI

    decorate(dependent => {
      dependent.api.hirotakaUI = hirotakaUI

      return () => {
        Reflect.deleteProperty(dependent.api, 'hirotakaUI')
      }
    })
  },

  stop({ unscoped }) {
    Reflect.deleteProperty(unscoped, 'hirotakaUI')
  },
})

declare module '@valenced/plugins/types' {
  interface PluginApi {
    hirotakaUI: HirotakaUIApi
  }

  interface UnscopedPluginApi {
    hirotakaUI: HirotakaUIApi
  }
}
