# Hirotaka Lib

A shared library plugin for Hirotaka's Valenced plugins.

Hirotaka Lib exposes Valenced's native component collection, shared design tokens, and small utility helpers through a decorated plugin API. It does not replace or copy Valenced's built-in components.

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
    const { Button } = hirotaka.components
    const spacing = hirotaka.tokens.spacing.md
    const radius = hirotaka.tokens.radius.md
    const safeValue = hirotaka.clamp(18, 0, 16)

    console.log({ Button, spacing, radius, safeValue })
  },
})
```

The library API is available as `hirotaka` in dependent plugin lifecycle arguments.

## API

- `version`: library API version.
- `components`: Valenced's native component collection.
- `tokens.spacing`: shared spacing values from 4 to 32.
- `tokens.radius`: shared corner-radius values.
- `clamp(value, min, max)`: constrains a number to a range.
- `mergeStyles(...styles)`: shallow-merges style objects from left to right.
- `cx(...values)`: joins non-empty class names.

## Compatibility

Version 1.x supports the Valenced API range declared in the manifest. Keep the library enabled while dependent plugins are running; Valenced handles dependency startup and shutdown ordering.
