# Hirotaka Lib

A shared library plugin for Hirotaka's Valenced plugins.

Hirotaka Lib exposes Valenced's native UI components, common design tokens, and small utility helpers through a decorated plugin API. It wraps the native components with short, consistent names; it does not recreate Discord's UI.

## Dependency

Add Hirotaka Lib to a dependent plugin's `manifest.json`:

```json
{
  "dev.hirotaka.lib": {
    "version": ">=1 <2"
  }
}
```

Valenced installs required dependencies automatically when a plugin is installed from a repository.

## Usage

Import the library's type augmentation in the dependent plugin:

```ts
import type {} from 'dev.hirotaka.lib'

export default plugin({
  start({ hirotaka }) {
    const { Button, Card, Switch, TextInput, Modal } = hirotaka.ui

    // Use the native Valenced components in your plugin's JSX.
    // Their props and behavior follow the Valenced component API.
    console.log({ Button, Card, Switch, TextInput, Modal })
  },
})
```

## UI components

| Hirotaka Lib name | Native Valenced component |
| --- | --- |
| `ui.Button` | `Design.Button` |
| `ui.Card` | `Design.Card` |
| `ui.Switch` | `components.FormSwitch` |
| `ui.TextInput` | `Design.TextInput` |
| `ui.Modal` | `Design.AlertModal` |
| `ui.AlertModal` | `Design.AlertModal` |

These are aliases to Valenced's native components, so their accepted props remain the native component props. The `Modal` alias specifically refers to the alert-modal component.

The full native exports remain available through `hirotaka.components` and Valenced's `Design` API.

## Other API

- `version`: library API version.
- `components`: Valenced's native component collection.
- `tokens.spacing`: shared spacing values from 4 to 32.
- `tokens.radius`: shared corner-radius values.
- `clamp(value, min, max)`: constrains a number to a range.
- `mergeStyles(...styles)`: shallow-merges style objects from left to right.
- `cx(...values)`: joins non-empty class names.

## Settings page

Hirotaka Lib includes an informational settings page in Valenced. It shows the installed library version, available UI aliases, design tokens, utility helpers, and dependency/API guidance. It does not contain configurable switches because the library itself has no user preferences.

## Compatibility

Version 1.x supports the Valenced API range declared in the manifest. Keep the library enabled while dependent plugins are running; Valenced handles dependency startup and shutdown ordering.
