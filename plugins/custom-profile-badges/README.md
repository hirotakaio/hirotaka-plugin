# Custom Profile Badges

A Valenced plugin for adding custom badges to profile badge rows and badge catalogs.

## Included in 0.2.0
- Create, edit, delete, enable and disable badges.
- Customize title, subtitle, description, icon URL, rarity and rarity color.
- Save optional action-button label and URL metadata.
- Add locally created badges to the signed-in user's profile.
- Load other users' badges from the configured Cloudflare Worker read API.
- Integrate with profile badge rows and the badge directory/catalog.
- Suppress native badge fetches for custom badge IDs.
- No Discord bot is required.

## Important limitations
- Locally created badges remain on the current device. The current Worker only supports public GET requests, so this version does not publish badge changes to D1 or make local badges visible to other users.
- Shared create/update/delete requires authenticated API routes. Discord OAuth2 can verify the account without installing a bot in any server, but it requires an OAuth application and server-side credentials.
- The custom badge's action label and URL are exposed as metadata to the profile/catalog props. A dedicated detail panel with a working action button is not yet implemented.
- Custom badges are plugin-rendered UI, not official Discord achievements. Profile integration relies on Discord/Valenced internal modules and can break when those modules change.
- The D1 read API currently returns at most 200 badges per user.

## Setup
1. Deploy the Worker from `services/badge-api`.
2. Enter its `workers.dev` URL in the plugin's Shared badge service setting.
3. Install the plugin and create local badges.

## Checks
- Run `npm run test:badges` for badge validation/store tests.
- Run `npm run build` for the repository's Valenced plugin build.
