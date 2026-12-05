import Page from '@valenced/components/Page'
import { Design } from '@valenced/discord/design'

const { Stack, TableRowGroup, Text } = Design

export default function SettingsScreen() {
  return (
    <Page>
      <Stack spacing={20}>
        <TableRowGroup title="Coming Soon">
          <Text>
            Notification Ringtone is not available yet. Custom sound importing,
            previews, ringtone search, and notification-specific sound controls
            are planned for a future update.
          </Text>
        </TableRowGroup>
      </Stack>
    </Page>
  )
}
