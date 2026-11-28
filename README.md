# Hirotaka Plugins for Valenced

One Valenced plugin in this repository.

## Install

Add this repository in Valenced's plugin repository settings:

https://hirotakammi-dotcom.github.io/hirotaka-plugin/index.json

Then install **Tsundere Mode** and reload Valenced if prompted.

## Plugins

| Plugin | ID | Authors | What it does |
|---|---|---|---|
| Tsundere Mode | `hirotakammi.tsundere` | dxckie, hirotakammi-dotcom | Rewrites outgoing messages in a playful tsundere style. Enable or disable it with the **Tsundere Mode** switch in plugin settings. |

## Credits

Tsundere Mode combines the original implementation and phrase variations from Hirotaka's plugin with additional transformation rules, reply categories, and protected Discord formatting from [Tsundereify by dxckie](https://github.com/dxckie-cell/valenced-plugins/tree/main/plugins/tsundereify).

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
