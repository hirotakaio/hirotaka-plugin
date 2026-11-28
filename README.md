# Hirotaka Plugins

A personal repository of Valenced plugins.

## Available plugins

- **Tsundere Mode** (`hirotakammi.tsundere`) — toggle playful tsundere-style rewriting of outgoing messages.

## Repository URL

`https://hirotakammi-dotcom.github.io/hirotaka-plugin/index.json`

## Publishing

Every push to `main` runs GitHub Actions. It installs dependencies, builds each plugin, packages versioned ZIP files, generates `index.json`, and publishes the repository to the `gh-pages` branch.

The published branch contains `index.json` and `pool/`. Source code remains on `main`.
