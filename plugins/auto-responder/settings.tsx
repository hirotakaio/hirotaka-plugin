import Page from '@valenced/components/Page'
import { Design } from '@valenced/discord/design'
import type { PluginSettingsComponent } from '@valenced/plugins/types'
import { useState } from 'react'
import { ScrollView } from 'react-native'
import type { ComponentProps } from 'react'
import { VARIABLES, parseIds, sanitize } from './responder'
import type { ResponderSettings } from './responder'

type SettingComponentProps = ComponentProps<
  PluginSettingsComponent<{ jsonStorage: ResponderSettings }>
>

const { Button, Stack, TableRow, TableRowGroup, TableSwitchRow, Text, TextInput } =
  Design

const TABS = ['AFK', 'Rules', 'Blacklist', 'Limits', 'Logs'] as const
type Tab = (typeof TABS)[number]

const newId = () => Math.random().toString(36).slice(2) + Date.now().toString(36)

type ListKey = 'blockServers' | 'blockUsers' | 'blockChannels' | 'ignoreWords'

export default function SettingsComponent({
  api: { jsonStorage: storage },
}: SettingComponentProps) {
  const s = sanitize(storage.use())
  // Always write on top of the latest value.
  const save = (patch: Partial<ResponderSettings>) =>
    storage.set({ ...sanitize(storage.cache), ...patch })

  const [tab, setTab] = useState<Tab>('AFK')
  const [msg, setMsg] = useState(s.afkMessage)
  const [ruleName, setRuleName] = useState('')
  const [ruleWords, setRuleWords] = useState('')
  const [ruleReply, setRuleReply] = useState('')
  const [ruleExact, setRuleExact] = useState(false)
  const [cooldown, setCooldown] = useState(String(s.cooldownSec))
  const [perMinute, setPerMinute] = useState(String(s.maxPerMinute))
  const [inputs, setInputs] = useState<Record<string, string>>({})
  const [note, setNote] = useState('')

  const addToList = (key: ListKey, ids: boolean) => {
    const raw = (inputs[key] ?? '').trim()
    if (!raw) return
    const values = ids
      ? parseIds(raw)
      : raw.split(/[,\n]+/).map(v => v.trim()).filter(Boolean)
    if (values.length === 0) {
      setNote('No valid ID found. IDs are long numbers.')
      return
    }
    const current = sanitize(storage.cache)[key]
    save({ [key]: Array.from(new Set([...current, ...values])) })
    setInputs({ ...inputs, [key]: '' })
    setNote('')
  }

  const removeFromList = (key: ListKey, value: string) =>
    save({ [key]: sanitize(storage.cache)[key].filter(v => v !== value) })

  const listEditor = (
    key: ListKey,
    title: string,
    description: string,
    placeholder: string,
    ids: boolean,
  ) => (
    <TableRowGroup title={title} description={description}>
      <Stack spacing={8}>
        <TextInput
          label={placeholder}
          placeholder={placeholder}
          value={inputs[key] ?? ''}
          onChange={(value: string) => setInputs({ ...inputs, [key]: value })}
        />
        <Button text="Add" size="sm" onPress={() => addToList(key, ids)} />
      </Stack>
      {s[key].length === 0 ? (
        <TableRow label="None added" />
      ) : (
        s[key].map(value => (
          <TableRow
            key={value}
            label={value}
            trailing={
              <Button
                text="Remove"
                size="sm"
                variant="destructive"
                onPress={() => removeFromList(key, value)}
              />
            }
          />
        ))
      )}
    </TableRowGroup>
  )

  return (
    <Page>
      <ScrollView
        contentContainerStyle={{ paddingBottom: 64 }}
        keyboardShouldPersistTaps="handled"
      >
        <Stack spacing={24}>
          <TableRowGroup title="Auto Responder">
            <TableSwitchRow
              label="Enable Auto Responder"
              subLabel={
                s.enabled
                  ? 'On. AFK and your rules can reply for you.'
                  : 'Paused. AFK and custom rules will not reply.'
              }
              value={s.enabled}
              onValueChange={(value: boolean) => save({ enabled: value })}
            />
          </TableRowGroup>

          <Stack spacing={8}>
            {TABS.map(name => (
              <Button
                key={name}
                text={name === 'Rules' ? `Rules (${s.rules.length})` : name}
                size="sm"
                variant={tab === name ? 'primary' : 'secondary'}
                onPress={() => setTab(name)}
              />
            ))}
          </Stack>

          {note ? <Text variant="text-sm/medium">{note}</Text> : null}

          {tab === 'AFK' ? (
            <>
              <TableRowGroup
                title="AFK message"
                description={`Variables: ${VARIABLES.join('  ')}`}
              >
                <Stack spacing={8}>
                  <TextInput
                    label="AFK message"
                    placeholder="I am currently AFK. I'll get back to you later!"
                    value={msg}
                    onChange={(value: string) => setMsg(value)}
                  />
                  <Button
                    text="Save message"
                    size="md"
                    disabled={msg === s.afkMessage}
                    onPress={() => save({ afkMessage: msg })}
                  />
                </Stack>
              </TableRowGroup>

              <TableRowGroup title="Status & Conditions">
                <TableSwitchRow
                  label="Enable AFK status"
                  subLabel="Automatically respond to incoming messages while you are away."
                  value={s.afkOn}
                  onValueChange={(value: boolean) =>
                    save({ afkOn: value, afkSince: value ? Date.now() : 0 })
                  }
                />
                <TableSwitchRow
                  label="Auto-disable AFK on outgoing messages"
                  subLabel="Turns off AFK when you send a message yourself. Automated replies never turn it off."
                  value={s.autoDisableAfk}
                  onValueChange={(value: boolean) => save({ autoDisableAfk: value })}
                />
                <TableSwitchRow
                  label="Reply to Direct Messages (DMs)"
                  subLabel="Automatically reply to incoming DMs."
                  value={s.replyDms}
                  onValueChange={(value: boolean) => save({ replyDms: value })}
                />
                <TableSwitchRow
                  label="Reply when mentioned / replied to in servers"
                  subLabel="In servers, reply when a message mentions or replies to you."
                  value={s.replyMentions}
                  onValueChange={(value: boolean) => save({ replyMentions: value })}
                />
              </TableRowGroup>
            </>
          ) : null}

          {tab === 'Rules' ? (
            <>
              <TableRowGroup
                title="Add new rule"
                description={`When a message has one of the keywords, send the reply. Variables: ${VARIABLES.join('  ')}`}
              >
                <Stack spacing={8}>
                  <TextInput
                    label="Rule name"
                    placeholder="Price question"
                    value={ruleName}
                    onChange={(value: string) => setRuleName(value)}
                  />
                  <TextInput
                    label="Keywords (comma separated)"
                    placeholder="price, cost, how much"
                    value={ruleWords}
                    onChange={(value: string) => setRuleWords(value)}
                  />
                  <TextInput
                    label="Reply"
                    placeholder="Hi {user}, DM me later."
                    value={ruleReply}
                    onChange={(value: string) => setRuleReply(value)}
                  />
                  <TableSwitchRow
                    label="Exact match"
                    subLabel="Message must be exactly a keyword. Off: keyword can be anywhere."
                    value={ruleExact}
                    onValueChange={(value: boolean) => setRuleExact(value)}
                  />
                  <Button
                    text="Add rule"
                    size="md"
                    disabled={!ruleWords.trim() || !ruleReply.trim()}
                    onPress={() => {
                      save({
                        rules: [
                          ...sanitize(storage.cache).rules,
                          {
                            id: newId(),
                            name: ruleName.trim() || 'Rule',
                            keywords: ruleWords.trim(),
                            reply: ruleReply.trim(),
                            exact: ruleExact,
                            enabled: true,
                          },
                        ],
                      })
                      setRuleName('')
                      setRuleWords('')
                      setRuleReply('')
                      setRuleExact(false)
                    }}
                  />
                </Stack>
              </TableRowGroup>

              <TableRowGroup title="Rule list">
                {s.rules.length === 0 ? (
                  <TableRow label="No rules yet" subLabel="Add one above." />
                ) : (
                  s.rules.map(rule => (
                    <TableRow
                      key={rule.id}
                      label={rule.name}
                      subLabel={`${rule.exact ? 'Exact' : 'Contains'}: ${rule.keywords}\n→ ${rule.reply}`}
                      trailing={
                        <Stack spacing={4}>
                          <Button
                            text={rule.enabled ? 'On' : 'Off'}
                            size="sm"
                            variant={rule.enabled ? 'primary' : 'secondary'}
                            onPress={() =>
                              save({
                                rules: sanitize(storage.cache).rules.map(r =>
                                  r.id === rule.id ? { ...r, enabled: !r.enabled } : r,
                                ),
                              })
                            }
                          />
                          <Button
                            text="Remove"
                            size="sm"
                            variant="destructive"
                            onPress={() =>
                              save({
                                rules: sanitize(storage.cache).rules.filter(
                                  r => r.id !== rule.id,
                                ),
                              })
                            }
                          />
                        </Stack>
                      }
                    />
                  ))
                )}
              </TableRowGroup>
            </>
          ) : null}

          {tab === 'Blacklist' ? (
            <>
              {listEditor(
                'blockServers',
                'Blacklisted servers',
                'Never auto-reply inside these servers.',
                'Server ID',
                true,
              )}
              {listEditor(
                'blockUsers',
                'Blacklisted users',
                'Ignore all DMs and mentions from these users.',
                'User ID or @mention',
                true,
              )}
              {listEditor(
                'blockChannels',
                'Blacklisted channels',
                'Ignore messages in these channels or DMs.',
                'Channel ID or #channel',
                true,
              )}
              {listEditor(
                'ignoreWords',
                'Ignored keywords & command prefixes',
                'Skip messages with these words, or starting with a symbol like ! or /.',
                'Keyword or prefix',
                false,
              )}
              <Stack spacing={8}>
                {['!', '/', '.', '?'].map(prefix => (
                  <Button
                    key={prefix}
                    text={`Add prefix ${prefix}`}
                    size="sm"
                    variant="secondary"
                    onPress={() => {
                      const cur = sanitize(storage.cache).ignoreWords
                      if (!cur.includes(prefix)) save({ ignoreWords: [...cur, prefix] })
                    }}
                  />
                ))}
              </Stack>
            </>
          ) : null}

          {tab === 'Limits' ? (
            <TableRowGroup
              title="Loop breaker & account protection"
              description="Keep these low. Many automatic replies can get an account flagged."
            >
              <Stack spacing={8}>
                <TextInput
                  label="Per-user cooldown (seconds)"
                  placeholder="60"
                  value={cooldown}
                  onChange={(value: string) => setCooldown(value)}
                />
                <TextInput
                  label="Max replies per minute"
                  placeholder="5"
                  value={perMinute}
                  onChange={(value: string) => setPerMinute(value)}
                />
                <Button
                  text="Save limits"
                  size="md"
                  onPress={() => {
                    save({
                      cooldownSec: Number(cooldown),
                      maxPerMinute: Number(perMinute),
                    })
                    const next = sanitize({
                      cooldownSec: Number(cooldown),
                      maxPerMinute: Number(perMinute),
                    })
                    setCooldown(String(next.cooldownSec))
                    setPerMinute(String(next.maxPerMinute))
                  }}
                />
              </Stack>
              <TableSwitchRow
                label="Simulate human typing"
                subLabel="Shows typing and waits 1.5 to 3.5 seconds before replying."
                value={s.humanTyping}
                onValueChange={(value: boolean) => save({ humanTyping: value })}
              />
            </TableRowGroup>
          ) : null}

          {tab === 'Logs' ? (
            <TableRowGroup
              title="Recent trigger logs"
              description="Stores the last 100 auto replies."
            >
              {s.logs.length === 0 ? (
                <TableRow label="No response logs yet" />
              ) : (
                s.logs
                  .slice(-40)
                  .reverse()
                  .map(log => (
                    <TableRow
                      key={`${log.t}-${log.senderId}`}
                      label={`${log.sender} · ${log.kind === 'afk' ? 'AFK' : log.rule ?? 'Rule'}`}
                      subLabel={`${new Date(log.t).toLocaleString()} · ${log.where}\n${log.reply}`}
                    />
                  ))
              )}
              {s.logs.length > 0 ? (
                <Button
                  text="Clear logs"
                  size="sm"
                  variant="destructive"
                  onPress={() => save({ logs: [] })}
                />
              ) : null}
            </TableRowGroup>
          ) : null}
        </Stack>
      </ScrollView>
    </Page>
  )
}
