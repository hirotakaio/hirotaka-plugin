import { onFluxEventDispatched } from '@valenced/discord/flux'
import { STICKER_DISPLAY_SIZE } from './gifAsSticker'

const GIF_NAME = /\.gif(?:$|[?#])/i

function isGifAttachment(a: any): boolean {
  return (
    a?.content_type === 'image/gif' ||
    GIF_NAME.test(String(a?.filename ?? '')) ||
    GIF_NAME.test(String(a?.url ?? ''))
  )
}

// Scales width/height so the larger side equals the sticker size (aspect ratio kept).
// Already-small media is left alone, so running this twice changes nothing.
function shrink(media: any): void {
  if (!media || typeof media.width !== 'number' || typeof media.height !== 'number') return
  const longest = Math.max(media.width, media.height)
  if (!longest || longest <= STICKER_DISPLAY_SIZE) return
  const scale = STICKER_DISPLAY_SIZE / longest
  media.width = Math.max(1, Math.round(media.width * scale))
  media.height = Math.max(1, Math.round(media.height * scale))
}

function patchMessage(message: any): void {
  if (!message) return
  if (Array.isArray(message.attachments)) {
    for (const attachment of message.attachments) {
      if (isGifAttachment(attachment)) shrink(attachment)
    }
  }
  if (Array.isArray(message.embeds)) {
    for (const embed of message.embeds) {
      if (embed?.type !== 'gifv' && embed?.type !== 'image') continue
      const gifLike =
        embed.type === 'gifv' ||
        GIF_NAME.test(String(embed.url ?? '')) ||
        GIF_NAME.test(String(embed.image?.url ?? ''))
      if (!gifLike) continue
      shrink(embed.image)
      shrink(embed.thumbnail)
      shrink(embed.video)
    }
  }
}

export default plugin({
  start({ cleanup }) {
    for (const type of ['MESSAGE_CREATE', 'MESSAGE_UPDATE'] as const) {
      cleanup(
        onFluxEventDispatched<any>(type, payload => {
          patchMessage(payload.message)
          return payload
        }),
      )
    }
    cleanup(
      onFluxEventDispatched<any>('LOAD_MESSAGES_SUCCESS', payload => {
        if (Array.isArray(payload.messages)) payload.messages.forEach(patchMessage)
        return payload
      }),
    )
  },
})
