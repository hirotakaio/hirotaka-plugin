/// <reference types="@valenced/themes-api" />

export default plugin({
  preInit({ themes }) {
    themes.registerGroup('hirotaka-emojis', {
      name: 'Hirotaka • Emojis',
      description: 'Original glossy smartphone-style emoji artwork',
    })

    themes.registerEmojiPack('hirotaka-emojis', 'ios-inspired', {
      name: 'iOS-Inspired Emojis',
      description:
        'A starter set of original glossy emoji artwork. Missing emoji use the device or Discord fallback.',
      images: 'assets/emojis',
    })
  },
})
