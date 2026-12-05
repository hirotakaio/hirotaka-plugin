# GIF as Sticker

Displays detected animated GIFs in a fixed, compact sticker-sized area in Discord.

## Features

- Uses one fixed display box of 80 × 80 pixels.
- Preserves the GIF's aspect ratio with `contain` sizing.
- Keeps the GIF animation intact.
- Does not add settings, size presets, or a preview.
- Leaves non-GIF image URLs unchanged.

## Important limitation

This changes the local rendered display dimensions only. It does **not** convert or resize the original GIF attachment before upload, so it does not change the uploaded file or guarantee that people without this plugin see the compact size.

The current detector recognizes direct image URLs ending in `.gif` (including URLs with query strings or fragments). A media URL ending in `.jpg`, such as some image-proxy URLs, cannot reliably be identified as an animated GIF from its filename alone. Those sources need reliable animation or MIME metadata from the renderer before they can be safely resized without affecting ordinary photos.

## Version

1.2.0
