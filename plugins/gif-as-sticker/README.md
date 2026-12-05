# GIF as Sticker

Displays animated GIFs in Discord messages at a compact, sticker-like size.

## Features

- Keeps GIF animation intact.
- Preserves aspect ratio with contain sizing.
- Offers 30%, 35%, 40%, and 50% of-original display-size presets.
- Shows a visual comparison and the selected pixel dimensions in settings.
- Lets users enable or disable compact GIF display.
- Leaves non-GIF images unchanged.
- Stores the selected size preference.

The presets use the original 160px display limit as their baseline:

| Preset | Maximum display edge |
| --- | ---: |
| 30% | 48px |
| 35% | 56px |
| 40% | 64px |
| 50% | 80px |

## Important limitation

This release changes the GIF's rendered display dimensions only. It does **not** re-encode or resize the original GIF attachment before upload, so other people may still receive and see the original-size file. The current documented Valenced plugin APIs expose native file read/write operations, but do not provide a supported attachment-upload interception and replacement API. The plugin does not claim to shrink the uploaded file.

Actual pre-upload GIF processing needs a reliable hook into Discord's attachment pipeline and must preserve the original upload flow. That part remains unimplemented rather than risking broken or silently altered uploads.

## Version

1.1.1
