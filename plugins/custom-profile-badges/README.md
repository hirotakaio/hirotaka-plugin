# Custom Profile Badges

A Valenced plugin for creating custom profile badges.

## Features
- Add, edit, delete, enable and disable badges.
- Customize title, subtitle, description, icon URL, rarity and rarity color.
- Save an optional action button label and URL as badge metadata.
- Load badges from the configured shared badge API.
- No Discord bot is required.

## Limitations in version 0.1.0
- Badges created in settings are stored locally on the current device.
- The current Cloudflare Worker exposes read-only badge retrieval. This plugin does not send unauthenticated write requests.
- To make badges visible to other people, the API needs authenticated create/update/delete endpoints. Discord OAuth2 can verify account ownership without adding a bot to a server.
- Custom badges are plugin-rendered UI, not official Discord achievements. Display compatibility depends on Valenced and Discord internal profile components.
- The action button fields are saved as metadata, but a custom detail panel and clickable button are not yet implemented.

## Setup
1. Deploy the Worker from the services/badge-api folder.
2. Enter its workers.dev URL in the plugin Shared badge service setting.
3. Install the plugin and create local badges.
