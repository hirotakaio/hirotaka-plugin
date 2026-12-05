export const STICKER_DISPLAY_SIZE = 80

/**
 * Detects direct GIF image sources, including query strings and fragments.
 * Non-GIF images are left unchanged.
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
