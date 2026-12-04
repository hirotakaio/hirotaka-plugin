# Hirotaka Plugins and Themes for Valenced

A collection of Valenced plugins and themes by [Hirotaka](https://github.com/hirotakaio).

## Install

Add this repository in Valenced's plugin repository settings:

https://hirotakaio.github.io/hirotaka-plugin/index.json

Then browse and install the plugin or theme you want.

## Plugins

| Plugin | ID | Authors | What it does |
|---|---|---|---|
| Tsundere Mode | `com.hirotakaio.tsundere` | Hirotaka, dxckie | Rewrites outgoing messages in a playful tsundere style, with independent toggles for stuttering, openings, asides, endings, and special replies. |
| Claude Widget | `hirotakaio.claude-widget` | Hirotaka | A tiny pixel Claude character that walks, climbs, types, sleeps, reads and more on top of Discord. 168 styles. Drag and throw it with real physics. |
| Auto-Remove Embed | `com.hirotakaio.auto-remove-embed` | Hirotaka | Automatically removes link embeds from the messages you send, so links stay plain and clean. GIF links can be kept. |
| Ragebait Reply | `com.hirotakaio.ragebait-reply` | Hirotaka | Generates witty, exaggerated replies with built-in templates or an optional AI-compatible endpoint. Replies are reviewed and copied manually. |

## Themes

| Theme | ID | What it does |
|---|---|---|
| Minecraft Fonts | `hirotakaio.minecraft-fonts` | Replaces Discord's standard sans-serif font families with a compact pixel-style font inspired by Minecraft's classic UI. |
| Mint Green | `hirotakaio.mint-green` | Soft mint surfaces, gentle green accents, and readable contrast in all four Discord base themes. |

### Ragebait Reply

Ragebait Reply generates short, exaggerated responses for lighthearted debate. Paste a message into the plugin settings, choose a tone, and generate a draft. It offers:

- **Built-in mode**: local templates; works without an internet connection.
- **AI mode**: optional OpenAI-compatible chat-completions endpoint over HTTPS.
- **Automatic mode**: tries the configured AI endpoint, then falls back to built-in templates if the request fails.
- **Tone and intensity**: mild, sarcastic, dramatic, overconfident, fake intellectual, or dry humor.
- **Manual review**: copy the draft yourself. The plugin never sends messages automatically.

AI mode sends the pasted text to the endpoint you configure. An optional API token is stored in the plugin's local JSON settings and is not encrypted by the plugin. Use only a service you trust. Built-in mode does not send pasted text to a remote service.

### Auto-Remove Embed options

- **Remove embeds**: wraps links in your outgoing messages in `<...>` so Discord shows no embed preview. Only affects messages you send.
- **Keep GIFs**: leaves Tenor, Giphy and `.gif` links alone so GIFs still play. On by default.

Links inside code and links that are already wrapped are never changed.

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
