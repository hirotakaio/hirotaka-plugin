# Notification Ringtone

A hybrid Valenced plugin that provides direct access to Android's notification sound controls for Discord.

## Features

- Adds a **Notification** category to Discord Settings, configured immediately after Valenced.
- Opens Android's app-level notification settings for Discord.
- Opens Android's notification-channel settings page.
- Lets users use Android's own sound-selection flow, including supported local audio files.
- Uses the system UI for sound preview and confirmation.
- Does not silently rewrite channel configuration or play duplicate notification sounds.

## Android behavior and limitations

Android notification channels own their sound configuration. Android documents that a channel's sound can only be set before it is first submitted to the notification manager. Existing channels cannot be silently reconfigured by this plugin. Device manufacturers may customize the settings UI and available sound-picker options.

The plugin therefore opens Android's settings screens rather than claiming it can automatically replace Discord's existing channel sounds. Users make and confirm changes in Android Settings.

## Build

This is a hybrid plugin. It needs the official Valenced plugin-template build pipeline, JDK 25+, Android SDK platform 36, and GitHub Packages read access for the Valenced API.
