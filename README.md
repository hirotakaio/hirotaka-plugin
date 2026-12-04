# Hirotaka Plugins and Themes for Valenced

A personal collection of Valenced plugins and themes by [Hirotaka](https://github.com/hirotakaio).

## Install

Add this repository in Valenced's plugin repository settings:

https://hirotakaio.github.io/hirotaka-plugin/index.json

Then browse and install the plugin or theme you want.

## Plugins

| Plugin | ID | Authors | What it does |
|---|---|---|---|
| Tsundere Mode | `com.hirotakammi.tsundere` | Hirotaka, dxckie | Rewrites outgoing messages in a playful tsundere style, with independent toggles for stuttering, openings, asides, endings, and special replies. |
| Smooth Animations | `hirotakammi.smooth-discord` | Hirotaka | Gives spring animations that don't set their own physics an iPhone-style feel. Scoped to `Animated.spring` only; never changes durations or touches Reanimated. Version 3.0.0. |
| Claude Widget | `hirotakammi.claude-widget` | Hirotaka | A tiny pixel Claude character that walks, climbs, types, sleeps, reads and more on top of Discord. 168 styles. Drag and throw it with real physics. |
| Remove Embed | `com.hirotakammi.remove-embed` | Hirotaka | Automatically removes link embeds from the messages you send, so links stay plain and clean. GIF links can be kept. |

The older plugin IDs are intentionally retained so existing installations can receive updates without being treated as new plugins.

## Themes

| Theme | ID | What it does |
|---|---|---|
| Minecraft Fonts | `hirotakammi.minecraft-fonts` | Replaces Discord's standard sans-serif font families with a compact pixel-style font inspired by Minecraft's classic UI. |
| Mint Green | `hirotakammi.mint-green` | Soft mint surfaces, gentle green accents, and readable contrast in all four Discord base themes. |

### Remove Embed options

- **Remove embeds**: wraps links in your outgoing messages in `<...>` so Discord shows no embed preview. Only affects messages you send.
- **Keep GIFs**: leaves Tenor, Giphy and `.gif` links alone so GIFs still play. On by default.

Links inside code and links that are already wrapped are never changed.

### Smooth Animations options

- **Enable Smooth Animations**: master switch. When off, the plugin changes nothing.
- **iPhone-style springs**: when Discord starts a React Native `Animated.spring` animation that doesn't set its own physics, the plugin gives it a critically damped spring (about 0.5 s response, no overshoot), the way most iOS system transitions behave. Animations that already choose their own stiffness, damping, bounciness or speed are left exactly as they were.
- **Snappier springs**: uses a quicker spring (about 0.35 s response) with a very slight settle.

Changes apply to animations started after you change a setting.

**What it deliberately does not do.** Earlier versions capped animation durations by patching `Animated.timing` and optionally Reanimated `withTiming`, which are shared by Discord's whole UI, and caused navigation freezes. Version 3.0 does not change durations, does not patch `Animated.timing`, and does not touch Reanimated. It also does not change keyboard animations.

**Safety.** Every hook falls back to the original arguments if anything goes wrong, and after three unexpected errors the plugin stops touching animations for the rest of the session.

**Troubleshooting:** if anything feels wrong, turn off **Enable Smooth Animations** and restart Discord to compare. If the problem remains with the plugin off, the cause is outside this plugin. If it only happens while enabled, report the Valenced debug log and your device and Discord versions.

### Claude Widget options

- **Style**: 12 colors and 10 accessories make 120 styles. You can also roll a random style, or get a new one on every launch.
- **Behaviors**: walking, crawling, climbing the screen edges, walking upside down on the top, sleeping, reading, thinking, jumping, waving and dancing.
- **Size and activity**: Small, Medium or Large; Calm, Normal or Energetic.
- **Climb walls and ceiling**: turn off to keep it on the floor.

The character never blocks touches. If it doesn't show up, restart Discord once after enabling the plugin.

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
