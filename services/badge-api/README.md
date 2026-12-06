# Hirotaka Badge API (Cloudflare Workers + D1)

This is the companion backend for the custom profile badge plugin. Cloudflare D1 is SQLite-compatible; badge extension fields are stored as JSON text in `extra_json`.

## Deploy

1. Create a Cloudflare account and open Workers & Pages.
2. Create a D1 database named `hirotaka-badges`.
3. Replace the placeholder `database_id` in `wrangler.toml` with the ID Cloudflare provides.
4. Install Wrangler and deploy the Worker from this directory.
5. Apply the schema migration with Wrangler's D1 migration command.
6. Test `/health`, then `/v1/users/<Discord-user-ID>/badges`.

## API

- `GET /health` — service health.
- `GET /v1/users/:discordUserId/badges` — public badge list for a Discord account.

The public API is read-only at this stage. Publishing, editing, and deleting badges must be added after Discord OAuth2 identity verification and owner-based authorization. Never put an admin secret in the distributed plugin.

D1 has plan and storage quotas; it is not unlimited. Keep badge icons on an HTTPS image host and store their URLs rather than image binaries in the database.
