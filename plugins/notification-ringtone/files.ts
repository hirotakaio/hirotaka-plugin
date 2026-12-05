import { getNativeModule } from '@valenced/modules/native'

/** The parts of Discord's native file module this plugin uses. */
interface FileModule {
  readFile(path: string, encoding: 'base64' | 'utf8'): Promise<string>
  writeFile(
    storageDir: 'cache' | 'documents',
    path: string,
    data: string,
    encoding: 'base64' | 'utf8',
  ): Promise<string>
  removeFile(storageDir: 'cache' | 'documents', path: string): Promise<boolean>
  getConstants(): { DocumentsDirPath: string }
}

const MODULE_NAMES = ['NativeFileModule', 'DCDFileManager', 'RTNFileManager']
const FOLDER = 'notification-ringtone'
const AUDIO = /\.(mp3|wav|ogg|m4a|aac|opus|flac)$/i
/** About 10 MB of audio once base64 encoded. Ringtones are short. */
const MAX_BASE64_LENGTH = 14_000_000

function getFileModule(): FileModule | null {
  for (const name of MODULE_NAMES) {
    try {
      const module = getNativeModule<FileModule>(name)
      if (module && typeof module.readFile === 'function') return module
    } catch {}
  }
  return null
}

export function newId(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 6)
}

/** A readable name from a link or file path: ping%20sound.mp3 -> ping sound */
export function nameFrom(input: string): string {
  const last = input.split('?')[0].split('/').pop() ?? ''
  let decoded = last
  try {
    decoded = decodeURIComponent(last)
  } catch {}
  return (
    decoded.replace(AUDIO, '').replace(/[_-]+/g, ' ').trim().slice(0, 40) ||
    'Ringtone'
  )
}

export function isLink(input: string): boolean {
  return /^https:\/\/\S+$/i.test(input)
}

export function isLocalPath(input: string): boolean {
  return /^(file:\/\/)?\/\S/.test(input)
}

/**
 * Copies an audio file from the phone into this plugin's own folder, so it keeps working
 * if the original is moved. Returns the stored file's source and relative path.
 */
export async function importLocalFile(
  input: string,
  id: string,
): Promise<{ source: string; rel: string }> {
  const files = getFileModule()
  if (!files) throw new Error("Discord's file module wasn't found")

  const path = input.replace(/^file:\/\//, '')
  const extension = path.match(AUDIO)?.[0]
  if (!extension) {
    throw new Error('Pick an .mp3, .wav, .ogg, .m4a, .aac, .opus or .flac file')
  }

  let data: string
  try {
    data = await files.readFile(path, 'base64')
  } catch {
    throw new Error("That file couldn't be read. Check the path.")
  }
  if (!data) throw new Error('That file is empty')
  if (data.length > MAX_BASE64_LENGTH) throw new Error('That file is too big (10 MB max)')

  const rel = `${FOLDER}/${id}${extension.toLowerCase()}`
  const written = await files.writeFile('documents', rel, data, 'base64')
  const full =
    typeof written === 'string' && written
      ? written
      : `${files.getConstants().DocumentsDirPath}/${rel}`
  return { source: `file://${full.replace(/^file:\/\//, '')}`, rel }
}

export async function removeImportedFile(rel: string): Promise<void> {
  try {
    await getFileModule()?.removeFile('documents', rel)
  } catch {}
}
