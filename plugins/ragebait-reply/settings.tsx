import Page from '@valenced/components/Page'
import { Clipboard } from '@valenced/externals/react-native-clipboard'
import { Design } from '@valenced/discord/design'
import { useState } from 'react'
import type { ComponentProps } from 'react'
import type { PluginSettingsComponent } from '@valenced/plugins/types'
import {
  DEFAULT_SETTINGS,
  generateAIReply,
  generateBuiltInReply,
} from './ragebait'
import type { RagebaitSettings, ReplyTone } from './ragebait'

type Props = ComponentProps<
  PluginSettingsComponent<{ jsonStorage: RagebaitSettings }>
>

const {
  Button,
  Stack,
  TableRadioGroup,
  TableRadioRow,
  TableRowGroup,
  TableSwitchRow,
  Text,
  TextInput,
} = Design

const TONES: { label: string; value: ReplyTone }[] = [
  { label: 'Mild Ragebait', value: 'mild' },
  { label: 'Sarcastic', value: 'sarcastic' },
  { label: 'Dramatic', value: 'dramatic' },
  { label: 'Overconfident', value: 'overconfident' },
  { label: 'Fake Intellectual', value: 'intellectual' },
  { label: 'Dry Humor', value: 'dry' },
]

export default function SettingsComponent({ api: { jsonStorage: storage } }: Props) {
  const saved = { ...DEFAULT_SETTINGS, ...storage.use() }
  const [message, setMessage] = useState('')
  const [reply, setReply] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const update = (values: Partial<RagebaitSettings>) => {
    void storage.set(values)
  }

  const generate = async () => {
    const source = message.trim()
    if (!source) {
      setError('Paste a message or claim first.')
      return
    }

    setBusy(true)
    setError('')
    setReply('')
    try {
      if (saved.mode === 'ai') {
        setReply(await generateAIReply(source, saved))
      } else if (
        saved.mode === 'automatic' &&
        saved.endpoint.trim() &&
        saved.model.trim()
      ) {
        try {
          setReply(await generateAIReply(source, saved))
        } catch {
          setReply(generateBuiltInReply(source, saved.tone, saved.intensity))
          setError('AI was unavailable, so a built-in reply was generated instead.')
        }
      } else {
        setReply(generateBuiltInReply(source, saved.tone, saved.intensity))
      }
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not generate a reply.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <Page>
      <Stack spacing={18}>
        <TableRowGroup title="Generator">
          <TableSwitchRow
            label="Enable Ragebait Reply"
            subLabel="Enable the reply generator in this settings page."
            value={saved.enabled}
            onValueChange={enabled => update({ enabled })}
          />
        </TableRowGroup>

        <TextInput
          label="Message or claim"
          placeholder="Paste the message you want to reply to..."
          value={message}
          onChange={setMessage}
          size="lg"
          multiline
          numberOfLines={5}
        />

        <TableRadioGroup
          title="Reply tone"
          value={saved.tone}
          onChange={(tone: ReplyTone) => update({ tone })}
        >
          {TONES.map(tone => (
            <TableRadioRow
              key={tone.value}
              label={tone.label}
              value={tone.value}
            />
          ))}
        </TableRadioGroup>

        <TableRadioGroup
          title="Generation mode"
          value={saved.mode}
          onChange={(mode: RagebaitSettings['mode']) => update({ mode })}
        >
          <TableRadioRow
            label="Automatic (AI + built-in fallback)"
            subLabel="Try AI when configured; use built-in replies if unavailable."
            value="automatic"
          />
          <TableRadioRow
            label="Built-in only"
            subLabel="Works offline and does not send your message anywhere."
            value="built-in"
          />
          <TableRadioRow
            label="AI only"
            subLabel="Requires a compatible HTTPS chat-completions endpoint."
            value="ai"
          />
        </TableRadioGroup>

        <TableRowGroup title="Intensity">
          <TableRadioGroup
            value={String(saved.intensity)}
            onChange={(value: string) => update({ intensity: Number(value) })}
          >
            <TableRadioRow label="Low" value="25" />
            <TableRadioRow label="Medium" value="60" />
            <TableRadioRow label="High" value="90" />
          </TableRadioGroup>
        </TableRowGroup>

        <TableRowGroup title="Optional AI connection">
          <TextInput
            label="HTTPS chat-completions endpoint"
            placeholder="https://your-provider.example/v1/chat/completions"
            value={saved.endpoint}
            onChange={endpoint => update({ endpoint })}
            size="md"
            autoCapitalize="none"
            autoCorrect={false}
          />
          <TextInput
            label="Model"
            placeholder="Model name required by your endpoint"
            value={saved.model}
            onChange={model => update({ model })}
            size="md"
            autoCapitalize="none"
            autoCorrect={false}
          />
          <TextInput
            label="Optional API token"
            placeholder="Leave blank if your endpoint does not require one"
            value={saved.apiKey}
            onChange={apiKey => update({ apiKey })}
            size="md"
            autoCapitalize="none"
            autoCorrect={false}
            secureTextEntry
          />
          <Text color="text-muted" size="xs">
            AI requests send the pasted message to the endpoint you configure. The optional token is stored in this plugin's local settings and is not encrypted by this plugin. Only use an endpoint and token you trust.
          </Text>
        </TableRowGroup>

        <Button
          text={busy ? 'Generating…' : 'Generate reply'}
          variant="primary"
          disabled={!saved.enabled || busy || !message.trim()}
          onPress={generate}
        />

        {!!error && <Text color="text-danger">{error}</Text>}

        {!!reply && (
          <TableRowGroup title="Generated reply">
            <Text>{reply}</Text>
            <Button
              text="Copy reply"
              variant="secondary"
              onPress={() => Clipboard.setString(reply)}
            />
            <Text color="text-muted" size="xs">
              Review the text before using it. Nothing is sent automatically.
            </Text>
          </TableRowGroup>
        )}
      </Stack>
    </Page>
  )
}
