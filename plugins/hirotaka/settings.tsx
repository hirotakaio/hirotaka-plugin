import Page from '@valenced/components/Page'
import { Design } from '@valenced/discord/design'

const { TableRow, TableRowGroup } = Design

export default function SettingsComponent() {
  return (
    <Page>
      <TableRowGroup title="Hirotaka Lib">
        <TableRow
          label="Version"
          subLabel="1.2.0"
        />
        <TableRow
          label="Purpose"
          subLabel="A shared library of native Valenced UI components, design tokens, and helper utilities for dependent plugins."
        />
      </TableRowGroup>

      <TableRowGroup title="UI components">
        <TableRow label="Button" subLabel="Design.Button" />
        <TableRow label="Card" subLabel="Design.Card" />
        <TableRow label="Switch" subLabel="FormSwitch" />
        <TableRow label="Text Input" subLabel="Design.TextInput" />
        <TableRow label="Modal" subLabel="Design.AlertModal" />
      </TableRowGroup>

      <TableRowGroup title="Design tokens">
        <TableRow
          label="Spacing"
          subLabel="xs 4 · sm 8 · md 12 · lg 16 · xl 24 · xxl 32"
        />
        <TableRow
          label="Corner radius"
          subLabel="sm 6 · md 10 · lg 14 · pill 999"
        />
      </TableRowGroup>

      <TableRowGroup title="Utilities">
        <TableRow label="clamp()" subLabel="Keeps a number within a minimum and maximum." />
        <TableRow label="mergeStyles()" subLabel="Combines style objects from left to right." />
        <TableRow label="cx()" subLabel="Combines class names and ignores empty values." />
      </TableRowGroup>

      <TableRowGroup title="For plugin developers">
        <TableRow
          label="Dependency"
          subLabel="Add dev.hirotaka.lib to your plugin manifest before using the shared API."
        />
        <TableRow
          label="API"
          subLabel="Access the library from your plugin through api.hirotaka."
        />
      </TableRowGroup>
    </Page>
  )
}
