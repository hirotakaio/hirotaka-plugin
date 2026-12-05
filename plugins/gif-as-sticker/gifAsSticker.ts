export const STICKER_MAX_SIZE = 160
export const DEFAULT_SHRINK_PERCENT = 30
export const SHRINK_PERCENT_OPTIONS = [30, 35, 40, 50] as const

export type ShrinkPercent = (typeof SHRINK_PERCENT_OPTIONS)[number]

/**
 * Returns true only for image URLs whose path ends in .gif.
 * Query strings and fragments are allowed because Discord CDN URLs use them.
 */
export function isGifSource(source: unknown): boolean {
  const uri =
    typeof source === 'string'
      ? source
      : source && typeof source === 'object' && 'uri' in source
        ? (source as { uri?: unknown }).uri
        : undefined

  return typeof uri === 'string' && /\.gif(?:$|[?#])/i.test(uri)
}

/** Calculates a bounded display edge after the selected size reduction. */
export function getStickerMaxSize(shrinkPercent: number): number {
  const safePercent = SHRINK_PERCENT_OPTIONS.includes(
    shrinkPercent as ShrinkPercent,
  )
    ? shrinkPercent
    : DEFAULT_SHRINK_PERCENT

  return Math.round(STICKER_MAX_SIZE * (1 - safePercent / 100))
}
