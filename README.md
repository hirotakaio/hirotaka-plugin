# Hirotaka Plugins for Valenced

One Valenced plugin in this repository.

## Install

Add this repository in Valenced's plugin repository settings:

https://hirotakammi-dotcom.github.io/hirotaka-plugin/index.json

Then install **Tsundere Mode** and reload Valenced if prompted.

## Plugins

| Plugin | ID | What it does |
|---|---|---|
| Tsundere Mode | `hirotakammi.tsundere` | Rewrites your outgoing messages in a playful tsundere style. Enable or disable it with the **Tsundere Mode** switch in the plugin's settings. |

## Development

The repository uses GitHub Actions to build and publish plugins.

Source code is organized under `plugins/<plugin-name>/`. Each plugin includes a `manifest.json` describing its ID, version, dependencies, and entry point.

To make a change, edit the plugin source and push your changes to the `main` branch.

## Releasing

1. Update the plugin's `version` in `plugins/<plugin-name>/manifest.json`.
2. Push the changes to `main`.
3. GitHub Actions builds and packages the plugin, generates the repository index, and publishes the distributable files to the `gh-pages` branch.

The published branch contains `index.json` and the plugin package pool. Source code remains on `main`.

## License

Licensed under GPL-3.0.
