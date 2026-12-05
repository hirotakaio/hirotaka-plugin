import { Image } from 'react-native'
import { beforeJSX } from '@valenced/react/jsx-runtime'
import { isGifSource, STICKER_DISPLAY_SIZE } from './gifAsSticker'

interface GifImageProps {
  source?: unknown
  style?: unknown
  resizeMode?: string
  [key: string]: unknown
}

export default plugin({
  start({ cleanup }) {
    cleanup(
      beforeJSX(Image, args => {
        const props = args[1] as GifImageProps | null | undefined

        if (!props || !isGifSource(props.source)) {
          return args
        }

        args[1] = {
          ...props,
          style: [
            props.style,
            {
              width: STICKER_DISPLAY_SIZE,
              height: STICKER_DISPLAY_SIZE,
            },
          ],
          resizeMode: 'contain',
        }

        return args
      }),
    )
  },
})
