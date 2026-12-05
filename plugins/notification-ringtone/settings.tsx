import Page from '@valenced/components/Page'
import { Design } from '@valenced/discord/design'

const { Stack, TableRowGroup, Text } = Design

export default function SettingsScreen() {
  return (
    <Page>
      <Stack spacing={20}>
        <TableRowGroup title="Notification sounds">
          <Text>
            This plugin currently provides a settings page only. Android owns
            Discord's notification sounds, so open your device Settings,
            choose Apps, select Discord, then open Notifications to adjust
            sounds supported by your device.
          </Text>
        </TableRowGroup>

        <TableRowGroup title="Sound files">
          <Text>
            If your Android version and device expose a sound picker, you can
            choose a supported audio file from device storage in the system
            notification settings.
          </Text>
        </TableRowGroup>

        <TableRowGroup title="Current limitations">
          <Text>
            The plugin does not yet import or preview audio inside Discord,
            provide a searchable ringtone library, or assign separate custom
            sounds to notification types. Existing Android notification
            channels cannot be silently reconfigured by a plugin.
          </Text>
        </TableRowGroup>
      </Stack>
    </Page>
  )
}
