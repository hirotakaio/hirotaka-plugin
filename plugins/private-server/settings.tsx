import Page from '@valenced/components/Page'
import { Design } from '@valenced/discord/design'

const { Stack, Card, Text } = Design

export default function SettingsComponent() {
  return (
    <Page>
      <Stack spacing={24}>
        <Card>
          <Stack spacing={12}>
            <Text>Private Server</Text>
            <Text>
              Mobile UI prototype. Server permission changes are not connected
              in this version.
            </Text>
            <Text>
              Do not rely on this prototype to make a server private. It does
              not change channel visibility, role permissions, or member access.
            </Text>
          </Stack>
        </Card>

        <Card>
          <Stack spacing={12}>
            <Text>Planned privacy behavior</Text>
            <Text>
              • Keep the server owner able to access every channel.
            </Text>
            <Text>
              • Allow selected trusted roles and members to retain access.
            </Text>
            <Text>
              • Restrict other members and new members across server channels.
            </Text>
            <Text>
              • Save existing channel permission overwrites before applying
              changes, then restore them when privacy is disabled.
            </Text>
            <Text>
              • Confirm the operation and safely recover if any channel update
              fails.
            </Text>
          </Stack>
        </Card>

        <Card>
          <Stack spacing={8}>
            <Text>Current status</Text>
            <Text>
              UI prototype only. The Server Settings button, trusted-member
              picker, permission updates, and restore system are not implemented.
            </Text>
          </Stack>
        </Card>
      </Stack>
    </Page>
  )
}
