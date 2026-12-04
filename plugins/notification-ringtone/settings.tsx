import Page from '@valenced/components/Page'
import { Design } from '@valenced/discord/design'

const { Stack, TableRowGroup, Text } = Design

export default function SettingsScreen() {
  return (
    <Page>
      <Stack spacing={24}>
        <TableRowGroup title="Notification Ringtone">
          <Text>
            This plugin is the settings entry point for custom Discord
            notification sounds.
          </Text>
          <Text>
            The current repository uses JavaScript-only plugins. Replacing
            Android notification-channel sounds while Discord is in the
            background requires a native Android component; a JavaScript
            settings page cannot make that system-level change by itself.
          </Text>
        </TableRowGroup>

        <TableRowGroup title="Planned features">
          <Text>• Import audio files from device storage</Text>
          <Text>• Browse and search the included sound library</Text>
          <Text>• Preview sounds before selecting them</Text>
          <Text>• Assign separate sounds to DMs, group chats, servers and mentions</Text>
          <Text>• Restore the original Discord notification sound</Text>
        </TableRowGroup>

        <TableRowGroup title="Current status">
          <Text>
            Settings category and page registration are implemented. Sound
            importing, playback, searching and Android notification-channel
            updates are not enabled yet, so this version does not claim to
            change notification sounds.
          </Text>
        </TableRowGroup>
      </Stack>
    </Page>
  )
}
