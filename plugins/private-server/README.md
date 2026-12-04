# Private Server

Version: 0.1.0

This is the first UI prototype for the Private Server Valenced plugin.

## Current scope

- Adds a plugin settings screen with the intended privacy behavior and safety limitations.
- Does not add a button to Discord's Server Settings yet.
- Does not change channel permission overwrites or member access.
- Does not claim that a server has become private.

## Planned implementation

A functional release needs a verified permission-update API and a reliable restoration design. It must preserve existing channel overwrites, keep the owner from being locked out, support an explicit trusted-role/member allowlist, confirm changes, and recover safely from partial failures.

Until those pieces are implemented and tested, this prototype must not be used as a server privacy or access-control tool.
