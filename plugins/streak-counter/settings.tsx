import Page from '@valenced/components/Page'
import { AlertActionCreators } from '@valenced/discord/actions'
import { Design } from '@valenced/discord/design'
import { React } from '@valenced/react'
import type { PluginSettingsComponent } from '@valenced/plugins/types'
import type { ComponentProps } from 'react'
import { Badge, useTicker } from './Badge'
import {
  BADGE_STYLES,
  COOLING_PRESETS,
  MAX_FRIENDS,
  POSITIONS,
  POSITION_NAMES,
  STYLE_INFO,
  emptyFriend,
  emptyPersonal,
  sanitize,
} from './config'
import type { Settings, StreakData } from './config'
import { getUser, listFriends, useIsLightTheme } from './discord'
import { ensureAttached, update } from './store'
import { dayKey, effectiveCount } from './streak'
import { STAGE_NAMES, VISUAL_STAGES } from './styles'

type SettingComponentProps = ComponentProps<PluginSettingsComponent<{ jsonStorage: StreakData }>>

const {
  AlertActionButton,
  AlertModal,
  Stack,
  TableRow,
  TableRowGroup,
  TableSwitchRow,
  TextInput,
} = Design

const SEARCH_RESULTS = 6

interface Confirmation {
  key: string
  title: string
  content: string
  confirmText: string
  onConfirm: () => void
  /** Optional second action, shown above Cancel. */
  extra?: { text: string; onPress: () => void }
}

/** Every deletion goes through this dialog. */
function confirm({ key, title, content, confirmText, onConfirm, extra }: Confirmation) {
  const close = () => AlertActionCreators.dismissAlert(key)
  AlertActionCreators.openAlert(
    key,
    <AlertModal
      title={title}
      content={content}
      actions={
        <>
          <AlertActionButton
            text={confirmText}
            variant="destructive"
            onPress={() => {
              close()
              onConfirm()
            }}
          />
          {extra ? (
            <AlertActionButton
              text={extra.text}
              variant="secondary"
              onPress={() => {
                close()
                extra.onPress()
              }}
            />
          ) : null}
          <AlertActionButton text="Cancel" variant="tertiary" onPress={close} />
        </>
      }
    />,
  )
}

function friendName(id: string): string {
  return getUser(id)?.name ?? `Friend ${id.slice(-4)}`
}

export default function SettingsComponent({ api: { jsonStorage: storage } }: SettingComponentProps) {
  ensureAttached(storage)
  const data = sanitize(storage.use())
  const { settings } = data
  const now = Date.now()
  const today = dayKey(now)

  const [query, setQuery] = React.useState('')
  const [previewStage, setPreviewStage] = React.useState(0)
  const light = useIsLightTheme()
  const frame = useTicker(1000, settings.animations)

  const change = (patch: Partial<Settings>) =>
    void update(d => ({ ...d, settings: { ...d.settings, ...patch } }))
  const toggle = (key: keyof Settings) => (value: boolean) => change({ [key]: value })

  const trackedIds = Object.keys(data.friends)
  const atLimit = trackedIds.length >= MAX_FRIENDS
  const needle = query.trim().toLowerCase()
  const candidates = listFriends()
    .filter(f => !data.friends[f.id] && (needle === '' || f.name.toLowerCase().includes(needle)))
    .slice(0, SEARCH_RESULTS)

  const resetPersonal = () => void update(d => ({ ...d, personal: emptyPersonal() }))
  const resetFriend = (id: string) =>
    void update(d => (d.friends[id] ? { ...d, friends: { ...d.friends, [id]: emptyFriend() } } : d))
  const stopTracking = (id: string) =>
    void update(d => {
      const { [id]: _removed, ...rest } = d.friends
      return { ...d, friends: rest }
    })
  const resetAll = () =>
    void update(d => ({
      ...d,
      personal: emptyPersonal(),
      friends: Object.fromEntries(trackedIds.map(id => [id, emptyFriend()])),
    }))

  const stage = VISUAL_STAGES[previewStage]
  const preset = COOLING_PRESETS[settings.coolingPreset]
  const personalCount = effectiveCount(data.personal, now)

  return (
    <Page>
      <Stack spacing={24}>
        <TableRowGroup title="General">
          <TableSwitchRow
            label="Personal streak"
            subLabel="Count the days you send at least one message."
            value={settings.personalEnabled}
            onValueChange={toggle('personalEnabled')}
          />
          <TableSwitchRow
            label="Friend streaks"
            subLabel="Count the days you and a friend both write in your DM."
            value={settings.friendEnabled}
            onValueChange={toggle('friendEnabled')}
          />
          <TableSwitchRow
            label="Show streak badges"
            subLabel="A small badge on top of Discord. It never blocks touches."
            value={settings.showBadges}
            onValueChange={toggle('showBadges')}
          />
          <TableSwitchRow
            label="Cooling effects"
            subLabel="The badge fades and frosts over as the day runs out. Your streak is only reset when a whole day has been missed."
            value={settings.cooling}
            onValueChange={toggle('cooling')}
          />
          <TableSwitchRow
            label="Animations"
            subLabel="Turn off to keep every badge perfectly still."
            value={settings.animations}
            onValueChange={toggle('animations')}
          />
          <TableRow
            label="Cooling speed"
            subLabel={`${preset.name}: cold after ${Math.round(preset.cold * 100)}% of the day, critical after ${Math.round(preset.critical * 100)}%. Tap to change.`}
            onPress={() => change({ coolingPreset: (settings.coolingPreset + 1) % COOLING_PRESETS.length })}
          />
        </TableRowGroup>

        <TableRowGroup
          title="Badge style"
          description="Tap a style to use it. Cooling preview shows how every style looks at each stage."
        >
          {BADGE_STYLES.map(style => (
            <TableRow
              key={style}
              label={STYLE_INFO[style].name}
              subLabel={settings.style === style ? `${STYLE_INFO[style].description} (selected)` : STYLE_INFO[style].description}
              trailing={
                <>
                  <Badge
                    style={style}
                    stage={stage}
                    count={7}
                    showCount={settings.showCount}
                    light={light}
                    cooling={settings.cooling}
                    animate={settings.animations}
                    frame={frame}
                  />
                </>
              }
              onPress={() => change({ style })}
            />
          ))}
          <TableRow
            label="Cooling preview"
            subLabel={`${STAGE_NAMES[stage]}. Tap to see the next stage.`}
            onPress={() => setPreviewStage((previewStage + 1) % VISUAL_STAGES.length)}
          />
        </TableRowGroup>

        <TableRowGroup title="Appearance">
          <TableSwitchRow
            label="Show streak count"
            subLabel="Turn off to show only the icon."
            value={settings.showCount}
            onValueChange={toggle('showCount')}
          />
          <TableSwitchRow
            label="Show friend info"
            subLabel="Show a friend's name next to their badge."
            value={settings.showFriendInfo}
            onValueChange={toggle('showFriendInfo')}
          />
          <TableRow
            label="Badge position"
            subLabel={`${POSITION_NAMES[settings.position]}. Tap to change.`}
            onPress={() =>
              change({ position: POSITIONS[(POSITIONS.indexOf(settings.position) + 1) % POSITIONS.length] })
            }
          />
        </TableRowGroup>

        <TableRowGroup title="Your streak">
          <TableRow
            label="Current streak"
            subLabel={
              data.personal.lastDay
                ? `Last counted day: ${data.personal.lastDay}. Best: ${data.personal.best}.`
                : 'No messages counted yet.'
            }
            trailing={<TableRow.TrailingText text={`${personalCount} ${personalCount === 1 ? 'day' : 'days'}`} />}
          />
        </TableRowGroup>

        <TableRowGroup
          title="Friend streaks"
          description="Only one-on-one DMs count, and only messages this device sees while Discord is running. Bots are ignored."
        >
          {trackedIds.length === 0 ? (
            <TableRow label="No friends tracked yet" subLabel="Pick a friend below to start." />
          ) : (
            trackedIds.map(id => {
              const f = data.friends[id]
              const count = effectiveCount(f, now)
              const status =
                f.mineDay === today && f.theirsDay === today
                  ? 'Done for today'
                  : f.mineDay === today
                    ? 'Waiting for them today'
                    : f.theirsDay === today
                      ? 'Your turn today'
                      : 'Nobody has written today'
              const name = friendName(id)
              return (
                <TableRow
                  key={id}
                  label={name}
                  subLabel={`${status}. Last active: ${f.lastDay ?? 'never'}. Best: ${f.best}. Tap to reset or stop tracking.`}
                  trailing={<TableRow.TrailingText text={`${count} ${count === 1 ? 'day' : 'days'}`} />}
                  onPress={() =>
                    confirm({
                      key: `streak-counter-friend-${id}`,
                      title: `Reset streak with ${name}?`,
                      content: 'This clears the streak and its dates. You can keep tracking this friend afterwards.',
                      confirmText: 'Reset streak',
                      onConfirm: () => resetFriend(id),
                      extra: { text: 'Stop tracking', onPress: () => stopTracking(id) },
                    })
                  }
                />
              )
            })
          )}
        </TableRowGroup>

        <TableRowGroup
          title="Track a friend"
          description={atLimit ? `You can track up to ${MAX_FRIENDS} friends.` : 'Search your friends, then tap one to start.'}
        >
          {atLimit ? null : (
            <TextInput
              placeholder="Search friends"
              value={query}
              onChange={setQuery}
              isClearable
              onClear={() => setQuery('')}
            />
          )}
          {atLimit
            ? null
            : candidates.map(friend => (
                <TableRow
                  key={friend.id}
                  label={friend.name}
                  subLabel="Tap to track"
                  onPress={() => {
                    setQuery('')
                    void update(d =>
                      d.friends[friend.id] || Object.keys(d.friends).length >= MAX_FRIENDS
                        ? d
                        : { ...d, friends: { ...d.friends, [friend.id]: emptyFriend() } },
                    )
                  }}
                />
              ))}
          {!atLimit && candidates.length === 0 ? (
            <TableRow label="No matching friends" subLabel="Friends this device cannot read are not listed." />
          ) : null}
        </TableRowGroup>

        <TableRowGroup title="Data management" description="Streak data stays on this device.">
          <TableRow
            label="Reset personal streak"
            variant="danger"
            onPress={() =>
              confirm({
                key: 'streak-counter-reset-personal',
                title: 'Reset your streak?',
                content: 'Your current and best streak are cleared. Friend streaks are not touched.',
                confirmText: 'Reset',
                onConfirm: resetPersonal,
              })
            }
          />
          <TableRow
            label="Reset all streak data"
            subLabel="Clears your streak and every friend streak. Tracked friends stay in the list."
            variant="danger"
            onPress={() =>
              confirm({
                key: 'streak-counter-reset-all',
                title: 'Reset all streak data?',
                content: 'Your streak and all friend streaks are cleared. This cannot be undone.',
                confirmText: 'Reset everything',
                onConfirm: resetAll,
              })
            }
          />
        </TableRowGroup>
      </Stack>
    </Page>
  )
}
