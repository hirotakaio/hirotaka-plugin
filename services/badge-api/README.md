# Hirotaka Badge API

A small Node.js + SQLite service for storing custom profile badges. Designed to run as a separate Node.js server on Pterodactyl.

## Current status

This is the initial backend scaffold. It provides public badge reads and temporary admin-only create/delete endpoints for testing. **Do not put `ADMIN_API_KEY` in a Valenced plugin or distribute it to users.** Anyone who extracts a client-side plugin secret could publish or delete data.

For public multi-user publishing, the next required step is Discord OAuth2 account verification. The API must derive the badge owner from the verified Discord identity, enforce ownership on edits/deletes, and never trust a client-supplied owner ID. The plugin has not been connected to this API yet.

## Run on Pterodactyl

1. Create a separate Node.js server and set its startup command to `npm start`.
2. Upload this folder's contents to that server.
3. Install dependencies with `npm install`.
4. Copy `.env.example` to `.env` and set a random `ADMIN_API_KEY` of at least 32 characters.
5. Set `DATABASE_PATH` to a persistent location on the server, such as `./data/badges.sqlite`. Do not store the database in a temporary directory.
6. Set the allocated server port in `PORT`, then start the server.
7. Put the API behind HTTPS before allowing public use.

## Endpoints

- `GET /health` — health check.
- `GET /v1/users/:userId/badges` — public badges for a Discord user ID.
- `POST /v1/badges` — admin-key protected test creation.
- `DELETE /v1/badges/:id` — admin-key protected test deletion.

The write endpoints are for controlled setup/testing only until Discord OAuth2 ownership checks are implemented.

## Badge fields

`title`, `subtitle`, `description`, `iconUrl` (HTTPS), `rarity`, `rarityColor`, `buttonLabel`, and `buttonUrl` (HTTPS). Badges are not official Discord achievements; they are community-created profile decorations.
