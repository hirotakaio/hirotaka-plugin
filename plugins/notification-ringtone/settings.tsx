import Page from '@valenced/components/Page'
import SearchInput from '@valenced/components/SearchInput'
import { Design } from '@valenced/discord/design'
import type { PluginSettingsComponent } from '@valenced/plugins/types'
import { ScrollView } from '@valenced/react/native'
import { useState } from 'react'
import type { ComponentProps } from 'react'
import {
  importLocalFile,
  isLink,
  isLocalPath,
  nameFrom,
  newId,
  removeImportedFile,
} from './files'
import { describe, searchSounds } from './search'
import type { OnlineSound } from './search'
import {
  listSounds,
  previewSound,
  reprepare,
  resolveSource,
  sanitize,
  status,
} from './sounds'
import type { Ringtone, RingtoneSettings } from './sounds'

type SettingComponentProps = ComponentProps<
  PluginSettingsComponent<{ jsonStorage: RingtoneSettings }>
>

const { Button, Stack, TableRow, TableRowGroup, TableSwitchRow, Text, TextInput } =
  Design

export default function SettingsComponent({
  api: { jsonStorage: storage },
}: SettingComponentProps) {
  const settings = sanitize(storage.use())
  // Always read the latest value after awaits.
  const current = () => sanitize(storage.cache)

  const [query, setQuery] = useState('')
  const [target, setTarget] = useState('message1')
  const [input, setInput] = useState('')
  const [message, setMessage] = useState('')
  const [importing, setImporting] = useState(false)
  const [searching, setSearching] = useState(false)
  const [online, setOnline] = useState<OnlineSound[]>([])

  const sounds = listSounds()
  const targetLabel = sounds.find(s => s.name === target)?.label ?? target
  const assignedId = settings.assignments[target]

  const q = query.trim().toLowerCase()
  const library = settings.library.filter(r => r.name.toLowerCase().includes(q))

  const play = (source: string) => {
    previewSound(source).catch((e: Error) => setMessage(e.message))
  }

  const use = (ringtone: Ringtone | null) => {
    const s = current()
    const assignments = { ...s.assignments }
    if (ringtone) assignments[target] = ringtone.id
    else delete assignments[target]
    const next = { ...s, assignments }
    storage.set(next)
    reprepare(target, resolveSource(next, target))
    if (ringtone) play(ringtone.source)
    setMessage(
      ringtone
        ? `${targetLabel} now plays "${ringtone.name}".`
        : `${targetLabel} is back to Discord's own sound.`,
    )
  }

  const addToLibrary = (ringtone: Ringtone) => {
    const s = current()
    storage.set({ ...s, library: [...s.library, ringtone] })
  }

  const remove = async (ringtone: Ringtone) => {
    const s = current()
    const affected = Object.keys(s.assignments).filter(
      name => s.assignments[name] === ringtone.id,
    )
    const assignments = { ...s.assignments }
    for (const name of affected) delete assignments[name]
    const next = {
      ...s,
      library: s.library.filter(r => r.id !== ringtone.id),
      assignments,
    }
    storage.set(next)
    for (const name of affected) reprepare(name, null)
    if (ringtone.rel) await removeImportedFile(ringtone.rel)
    setMessage(`Removed "${ringtone.name}".`)
  }

  const importInput = async () => {
    const value = input.trim()
    if (!value) return
    setImporting(true)
    try {
      const id = newId()
      if (isLink(value)) {
        addToLibrary({ id, name: nameFrom(value), source: value })
      } else if (isLocalPath(value)) {
        const { source, rel } = await importLocalFile(value, id)
        addToLibrary({ id, name: nameFrom(value), source, rel })
      } else if (value.startsWith('content:')) {
        throw new Error('content:// links can\'t be read. Use the file\'s path instead.')
      } else {
        throw new Error('Enter an https:// link or a file path like /storage/emulated/0/Notifications/ping.mp3')
      }
      setInput('')
      setMessage('Added to your ringtones.')
    } catch (e) {
      setMessage((e as Error).message)
    } finally {
      setImporting(false)
    }
  }

  const searchOnline = async () => {
    if (!q) {
      setMessage('Type something in the search bar first.')
      return
    }
    setSearching(true)
    setMessage('')
    try {
      const results = await searchSounds(query)
      setOnline(results)
      if (results.length === 0) setMessage('No sounds found. Try another word.')
    } catch (e) {
      setMessage((e as Error).message || 'The search failed.')
    } finally {
      setSearching(false)
    }
  }

  return (
    <Page>
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ padding: 16, paddingBottom: 64 }}
        keyboardShouldPersistTaps="handled"
      >
      <Stack spacing={24}>
        <TableRowGroup title="General">
          <TableSwitchRow
            label="Custom sounds"
            subLabel="Play your ringtones instead of Discord's own sounds while Discord is open."
            value={settings.enabled}
            onValueChange={(value: boolean) =>
              {
                const next = { ...current(), enabled: value }
                storage.set(next)
                for (const { name } of sounds) reprepare(name, resolveSource(next, name))
              }
            }
          />
        </TableRowGroup>

        {status.error ? (
          <Text variant="text-sm/medium">{status.error}</Text>
        ) : null}
        {message ? <Text variant="text-sm/medium">{message}</Text> : null}

        <Stack spacing={8}>
          <SearchInput
            onChange={(value: string) => setQuery(value)}
            size="md"
            clearable
          />
          <Button
            text="Search online for this"
            size="sm"
            variant="secondary"
            loading={searching}
            onPress={searchOnline}
          />
        </Stack>

        <TableRowGroup
          title="1. Pick a sound to change"
          description="Sounds Discord hasn't played yet may not react until you restart Discord once."
        >
          {sounds.map(sound => {
            const id = settings.assignments[sound.name]
            const name = settings.library.find(r => r.id === id)?.name
            return (
              <TableRow
                key={sound.name}
                label={sound.label}
                subLabel={name ?? "Discord's own sound"}
                trailing={
                  sound.name === target ? (
                    <TableRow.TrailingText text="Selected" />
                  ) : undefined
                }
                onPress={() => setTarget(sound.name)}
              />
            )
          })}
        </TableRowGroup>

        <TableRowGroup
          title={`2. Ringtone for "${targetLabel}"`}
          description="Tap a ringtone to use it and hear it."
        >
          <TableRow
            label="Discord's own sound"
            subLabel={assignedId ? 'Tap to go back to the default' : 'In use'}
            onPress={() => use(null)}
          />
          {library.map(ringtone => (
            <TableRow
              key={ringtone.id}
              label={ringtone.name}
              subLabel={
                ringtone.id === assignedId
                  ? 'In use'
                  : ringtone.rel
                    ? 'Imported file'
                    : 'Link'
              }
              onPress={() => use(ringtone)}
              trailing={
                <Button
                  text="Remove"
                  size="sm"
                  variant="destructive"
                  onPress={() => remove(ringtone)}
                />
              }
            />
          ))}
          {settings.library.length === 0 ? (
            <TableRow
              label="No ringtones yet"
              subLabel="Add one below, or search online."
            />
          ) : null}
        </TableRowGroup>

        {online.length > 0 ? (
          <TableRowGroup
            title="Online results"
            description="Tap to preview, then Add to keep it."
          >
            {online.map(sound => (
              <TableRow
                key={sound.id}
                label={sound.title}
                subLabel={describe(sound)}
                onPress={() => play(sound.url)}
                trailing={
                  <Button
                    text="Add"
                    size="sm"
                    onPress={() => {
                      addToLibrary({
                        id: newId(),
                        name: sound.title,
                        source: sound.url,
                      })
                      setMessage(`Added "${sound.title}".`)
                    }}
                  />
                }
              />
            ))}
          </TableRowGroup>
        ) : null}

        <TableRowGroup
          title="Import"
          description="Paste an https:// link, or the path of an audio file on your phone. Files are copied into Discord's storage."
        >
          <Stack spacing={8}>
            <TextInput
              label="Link or file path"
              placeholder="/storage/emulated/0/Notifications/ping.mp3"
              value={input}
              onChange={(value: string) => setInput(value)}
            />
            <Button
              text="Add ringtone"
              size="md"
              loading={importing}
              disabled={!input.trim()}
              onPress={importInput}
            />
          </Stack>
        </TableRowGroup>
      </Stack>
      </ScrollView>
    </Page>
  )
}
