import { instead } from '@valenced/patcher'
import * as jsxRuntime from '@valenced/react/jsx-runtime'
import { isGifSource, STICKER_DISPLAY_SIZE } from './gifAsSticker'

const seen = new Set<string>()

function nameOf(type: any): string {
  if (typeof type === 'string') return type
  return type?.displayName || type?.name || type?.type?.displayName || type?.type?.name || 'Unknown'
}

export default plugin({
  start({ cleanup }) {
    const runtime = jsxRuntime as any
    for (const key of ['jsx', 'jsxs']) {
      if (typeof runtime[key] !== 'function') continue
      cleanup(
        instead(runtime, key, (args: any[], original: (...a: any[]) => unknown) => {
          const props = args[1]
          if (props && (isGifSource(props.source) || isGifSource(props.uri))) {
            const name = nameOf(args[0])
            if (!seen.has(name)) {
              seen.add(name)
              console.log('[gif-as-sticker] GIF element:', name, Object.keys(props), JSON.stringify(props.style))
            }
            args[1] = {
              ...props,
              resizeMode: 'contain',
              style: [props.style, { maxWidth: STICKER_DISPLAY_SIZE, maxHeight: STICKER_DISPLAY_SIZE }],
            }
          }
          return original(...args)
        }),
      )
    }
  },
})
