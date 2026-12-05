export const STICKER_MAX_SIZE = 160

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
