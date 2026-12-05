import { Image } from 'react-native'
import { beforeJSX } from '@valenced/react/jsx-runtime'
import { STICKER_MAX_SIZE, isGifSource } from './gifAsSticker'
import SettingsComponent from './settings'

interface GifStickerSettings {
  enabled: boolean
}

interface GifImageProps {
  source?: unknown
  style?: unknown
  resizeMode?: string
  [key: string]: unknown
}

export default plugin<{ jsonStorage: GifStickerSettings }>({
  jsonStorage: {
    load: true,
    default: {
      enabled: true,
    },
  },

  start({ cleanup, jsonStorage }) {
    cleanup(
      beforeJSX(Image, args => {
        const props = args[1] as GifImageProps | null | undefined

        if (
          !props ||
          jsonStorage.cache?.enabled === false ||
          !isGifSource(props.source)
        ) {
          return args
        }

        args[1] = {
          ...props,
          style: [
            props.style,
            {
              maxWidth: STICKER_MAX_SIZE,
              maxHeight: STICKER_MAX_SIZE,
            },
          ],
          resizeMode: 'contain',
        }

        return args
      }),
    )
  },

  SettingsComponent,
})
