import { callNativeMethod } from '@valenced/modules/native'
import Page from '@valenced/components/Page'
import { Design } from '@valenced/discord/design'

const { Stack, TableRowGroup, Text, Button } = Design

export default function SettingsScreen() {
  return (
    <Page>
      <Stack spacing={20}>
        <TableRowGroup title="Notification sounds">
          <Text>
            Android controls sounds for notifications delivered while Discord
            is in the background. Open system settings to choose a sound,
            including a supported local audio file.
          </Text>
          <Button
            title="Open Discord notification settings"
            onPress={() => callNativeMethod('com.hirotakaio.notification-ringtone.openAppSettings', [])}
          />
          <Button
            title="Open notification channel settings"
            onPress={() => callNativeMethod('com.hirotakaio.notification-ringtone.openChannelSettings', [])}
          />
        </TableRowGroup>

        <TableRowGroup title="Available controls">
          <Text>• Set Discord's notification sound in Android settings.</Text>
          <Text>• Configure individual notification categories when Android exposes them.</Text>
          <Text>• Choose a local sound file through Android's sound picker when supported.</Text>
          <Text>• Preview and confirm sounds in Android's own settings interface.</Text>
        </TableRowGroup>

        <TableRowGroup title="Android limitation">
          <Text>
            Android owns notification-channel sounds. A channel's sound can
            only be set before the channel is first created. Existing channels
            cannot be silently reconfigured by this plugin. Use Android
            Settings to make changes supported by your device.
          </Text>
          <Text>
            This plugin does not intercept Discord notifications or play a
            second sound over them. Its buttons open real Android settings
            pages; they do not claim to apply changes automatically.
          </Text>
        </TableRowGroup>
      </Stack>
    </Page>
  )
}
