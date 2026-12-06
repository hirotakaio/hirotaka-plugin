import { ToastActionCreators } from '@valenced/discord/actions'
import { onFluxEventDispatched } from '@valenced/discord/flux'
import { getModules } from '@valenced/modules/finders'
import { withName, withProps } from '@valenced/modules/finders/filters'
import { instead } from '@valenced/patcher'
import { STICKER_DISPLAY_SIZE } from './gifAsSticker'

// ---------------------------------------------------------------------------
// Part 1: display shrink (this is the part that already works for you)
// ---------------------------------------------------------------------------
const GIF_NAME = /\.gif(?:$|[?#])/i

function isGifAttachment(a: any): boolean {
  return (
    a?.content_type === 'image/gif' ||
    GIF_NAME.test(String(a?.filename ?? '')) ||
    GIF_NAME.test(String(a?.url ?? ''))
  )
}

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

// ---------------------------------------------------------------------------
// Part 2: upload probe. Changes nothing. After you send a GIF it shows toasts
// that list which CloudUpload methods ran and what the upload item looks like,
// so the real resize hook can be written from facts instead of guesses.
// ---------------------------------------------------------------------------
let toastSeq = 0
const toast = (text: string) => {
  try {
    ToastActionCreators.open(`gif-probe-${Date.now()}-${toastSeq++}`, { text })
  } catch {}
}

const seenMethods: string[] = []
let itemInfo = ''
let flushTimer: ReturnType<typeof setTimeout> | undefined

function scheduleFlush() {
  if (flushTimer) clearTimeout(flushTimer)
  flushTimer = setTimeout(() => {
    const text = seenMethods.join(', ')
    console.log('[gif-as-sticker] CloudUpload methods in call order:', text)
    console.log('[gif-as-sticker] upload item:', itemInfo)
    for (let i = 0; i < text.length && i < 600; i += 110) toast(text.slice(i, i + 110))
    if (itemInfo) toast(itemInfo.slice(0, 140))
    seenMethods.length = 0
  }, 2500)
}

function describeItem(self: any) {
  try {
    const item = self?.item
    const file = item?.file
    itemInfo =
      `item keys: ${Object.keys(item ?? {}).join('/')} | file keys: ${Object.keys(file ?? {}).join('/')} | ` +
      `uri: ${String(file?.uri ?? item?.uri ?? '').slice(-30)} | type: ${String(file?.mimeType ?? item?.mimeType ?? item?.type ?? '')}`
  } catch {}
}

function probeUpload(cleanup: (fn: any) => void, proto: any) {
  if (!proto || proto.__gifProbe) return
  proto.__gifProbe = true
  for (const name of Object.getOwnPropertyNames(proto)) {
    if (name === 'constructor') continue
    const desc = Object.getOwnPropertyDescriptor(proto, name)
    if (!desc || typeof desc.value !== 'function') continue
    try {
      cleanup(
        instead(proto, name, function (this: any, args: any[], orig: (...a: any[]) => any) {
          const gif = /gif/i.test(JSON.stringify([this?.item?.file?.uri, this?.item?.filename, this?.item?.file?.filename, this?.item?.mimeType, this?.item?.file?.mimeType]))
          if (gif) {
            if (!seenMethods.includes(name)) seenMethods.push(name)
            describeItem(this)
            scheduleFlush()
          }
          return orig.apply(this, args)
        }),
      )
    } catch {}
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

    cleanup(
      getModules(withName('CloudUpload') as any, (cls: any) => probeUpload(cleanup, cls?.prototype)) as any,
      getModules(withProps('CloudUpload') as any, (mod: any) => probeUpload(cleanup, mod?.CloudUpload?.prototype)) as any,
    )
  },
})
