# GIF as Sticker

Displays animated GIFs in Discord messages at a compact, sticker-like size.

## Features

- Keeps GIF animation intact.
- Preserves aspect ratio with contain sizing.
- Offers 10%, 15%, 20%, 25%, 30%, 35%, 40%, and 50% of-original display-size presets.
- Shows a live size comparison and the selected maximum pixel dimensions in settings.
- Lets users enable or disable compact GIF display.
- Leaves non-GIF images unchanged.
- Stores the selected size preference.

The presets use the original 160px display limit as their baseline. The pixel value is the maximum width or height; the other dimension follows the GIF's aspect ratio.

| Preset | Maximum display edge |
| --- | ---: |
| 10% | 16px |
| 15% | 24px |
| 20% | 32px |
| 25% | 40px |
| 30% | 48px |
| 35% | 56px |
| 40% | 64px |
| 50% | 80px |

## Important limitation

This release changes the GIF's rendered display dimensions only. It does **not** re-encode or resize the original GIF attachment before upload, so other people may still receive and see the original-size file. The plugin changes the display size on devices where it is installed; it does not reduce the uploaded file size.

Actual pre-upload GIF processing needs a reliable hook into Discord's attachment pipeline and must preserve the original upload flow. That part remains unimplemented rather than risking broken or silently altered uploads.

## Version

1.1.3
