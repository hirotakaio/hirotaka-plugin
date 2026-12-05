import { Image } from 'react-native'
import { beforeJSX } from '@valenced/react/jsx-runtime'
import {
  DEFAULT_SHRINK_PERCENT,
  getStickerMaxSize,
  isGifSource,
} from './gifAsSticker'
import SettingsComponent from './settings'

interface GifStickerSettings {
  enabled: boolean
  shrinkPercent: number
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
      shrinkPercent: DEFAULT_SHRINK_PERCENT,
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

        const maxSize = getStickerMaxSize(
          jsonStorage.cache?.shrinkPercent ?? DEFAULT_SHRINK_PERCENT,
        )

        args[1] = {
          ...props,
          style: [
            props.style,
            {
              maxWidth: maxSize,
              maxHeight: maxSize,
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
