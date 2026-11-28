# Claude Widget

A lightweight Valenced plugin that adds a small animated orange crab mascot to full-screen React Native containers in Discord.

## Features

- Quiet animated mascot with a gentle bobbing/walking motion.
- No messages, speech bubbles, sounds, Discord commands, or network requests.
- Uses Valenced's JSX runtime hook and removes the hook when the plugin stops.

## Install

Add this repository to Valenced:

`https://hirotakammi-dotcom.github.io/hirotaka-plugin/index.json`

Then browse for **Claude Widget** and install it.

## Development

Requires Bun (or Node.js 22.18+).

```sh
bun install
bun run build
bun run serve
```

The project uses the official Valenced plugin CLI. The production build is packaged by GitHub Actions and published to the `gh-pages` branch.

## Notes

The mascot is an original lightweight crab-themed widget and is not an official Anthropic or Claude product. Rendering depends on Discord's current React Native view structure; test on your installed Valenced/Discord version.
