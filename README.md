# Hirotaka Plugins and Themes for Valenced

A personal collection of Valenced plugins and themes.

## Install

Add this repository in Valenced's plugin repository settings:

https://hirotakammi-dotcom.github.io/hirotaka-plugin/index.json

Then browse and install the plugin or theme you want.

## Plugins

| Plugin | ID | Authors | What it does |
|---|---|---|---|
| Tsundere Mode | `hirotakammi.tsundere` | dxckie, hirotakammi-dotcom | Rewrites outgoing messages in a playful tsundere style, with independent toggles for stuttering, openings, asides, endings, and special replies. |
| Smooth Discord | `hirotakammi.smooth-discord` | hirotakammi-dotcom | Makes Discord feel smoother by shortening long animations, skipping layout animations, and adding a manual memory cleanup button. Every option can be toggled in settings. |

## Themes

| Theme | ID | What it does |
|---|---|---|
| Minecraft Fonts | `hirotakammi.minecraft-fonts` | Replaces Discord's standard sans-serif font families with a compact pixel-style font inspired by Minecraft's classic UI. |
| Mint Green | `hirotakammi.mint-green` | Soft mint surfaces, gentle green accents, and readable contrast in all four Discord base themes. |

### Smooth Discord options

- **Faster animations**: shortens long standard animations to 120 ms or less. Short ones are left alone, and nothing is ever made instant.
- **Faster motion (experimental)**: the same for Reanimated animations. Off by default.
- **No layout animations**: stops lists and views from sliding around when content changes.
- **Clean memory now**: frees unused memory once. Only works if your Discord build supports it.

If anything feels wrong, switch the options off one at a time or turn the plugin off.

### Minecraft Fonts attribution

Minecraft Fonts uses **Silkscreen** by The Silkscreen Project Authors, distributed under the SIL Open Font License 1.1. It is a pixel-style alternative inspired by classic Minecraft UI typography; it does not redistribute Mojang's proprietary Minecraft font assets.

## Credits

Tsundere Mode combines the original implementation and phrase variations from Hirotaka's plugin with additional transformation rules, reply categories, and protected Discord formatting from [Tsundereify by dxckie](https://github.com/dxckie-cell/valenced-plugins/tree/main/plugins/tsundereify).

## Development

Plugins are stored under `plugins/<plugin-name>/`; font packs and other themes are stored under `themes/<theme-name>/`. Each folder has its own `manifest.json` and JavaScript entry point. Mint Green defines its Discord semantic color palettes directly in `themes/mint-green/js/index.ts` for Dark, Darker, Midnight, and Light. The theme overrides semantic tokens and leaves Discord's raw palette unchanged.

GitHub Actions builds both directories, packages each item separately, generates the repository index, and publishes the distributable files to the `gh-pages` branch.

To release an update, increase the item's version in its manifest and push to `main`.

## License

The repository source code is licensed under GPL-3.0. The Silkscreen font files remain under the SIL Open Font License 1.1; see `themes/minecraft-fonts/OFL.txt`.
