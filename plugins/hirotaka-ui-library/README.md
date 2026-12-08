# Hirotaka UI Library

Shared design tokens and lightweight style helpers for plugins in this repository.

This library intentionally uses Valenced's built-in components for actual interface elements. It provides common values and helpers so dependent plugins can keep a consistent appearance.

## Dependency

Add this to a dependent plugin's `manifest.json`:

```json
{
  "com.hirotakaio.ui-library": {
    "version": ">=1 <2"
  }
}
```

## Usage

Import the library's type augmentation in the dependent plugin:

```ts
import type {} from 'com.hirotakaio.ui-library'

export default plugin({
  start({ unscoped }) {
    const spacing = unscoped.hirotakaUI.tokens.spacing
    const cardRadius = unscoped.hirotakaUI.tokens.radius.md
    const safeValue = unscoped.hirotakaUI.clamp(18, 0, 16)

    console.log(spacing.md, cardRadius, safeValue)
  },
})
```

The scoped API is also available as `hirotakaUI` in dependent plugin lifecycle arguments.

## API

- `version`: library API version.
- `tokens.spacing`: shared spacing values from 4 to 32.
- `tokens.radius`: shared corner-radius values.
- `clamp(value, min, max)`: constrains a number to a range.
- `mergeStyles(...styles)`: shallow-merges style objects from left to right.

The library does not replace Valenced's native UI components or design system.
