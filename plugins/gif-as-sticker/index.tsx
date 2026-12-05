import { Image } from 'react-native'
import { instead } from '@valenced/patcher'
import { isGifSource, STICKER_DISPLAY_SIZE } from './gifAsSticker'

export default plugin({
  start({ cleanup }) {
    cleanup(
      instead(Image as any, 'render', (args: any[], original: (...a: any[]) => unknown) => {
        const props = args[0]
        if (props && isGifSource(props.source)) {
          args[0] = {
            ...props,
            resizeMode: 'contain',
            style: [
              props.style,
              { width: STICKER_DISPLAY_SIZE, height: STICKER_DISPLAY_SIZE },
            ],
          }
        }
        return original(...args)
      }),
    )
  },
})
