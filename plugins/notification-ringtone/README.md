# Notification Ringtone

A Valenced plugin for customizing Discord notification sounds on Android.

## Current implementation

- Registers a dedicated **Notification** category in Discord Settings.
- Places the section immediately after the Valenced section using the settings section index.
- Provides a settings page describing the planned sound-management features and the current platform limitation.

## Planned functionality

- Import audio files from device storage.
- Search an included sound library.
- Preview sounds before applying them.
- Assign different sounds to direct messages, group messages, server messages and mentions.
- Restore the default Discord notification sound.

## Platform limitation

This repository currently builds JavaScript-only plugins. Android notification sounds delivered while Discord is in the background are controlled by Android notification channels. A JavaScript plugin settings screen cannot replace those channel sounds by itself.

A real implementation of system-level sound replacement needs a native Android plugin component, a supported audio/file-picker integration, and device testing. Until that exists, this plugin intentionally does not display fake import, preview, or apply controls.

## Development

Run the repository build:

```sh
bun run build notification-ringtone
```
