# Notification Ringtone

Replace Discord's in-app notification sounds with your own ringtones. It adds a **Notification** section to Discord's settings, below the Valenced section.

## What it does

- **Pick a sound to change**: new message, mention, incoming call, someone joins voice, mute and more.
- **Choose a ringtone** for it. Tapping a ringtone assigns it and plays a preview.
- **Search bar**: filters your ringtones as you type. **Search online for this** looks up openly licensed sounds on [Openverse](https://openverse.org); preview them and tap **Add** to keep one.
- **Import**: paste an `https://` link, or the path of an audio file on your phone (`.mp3`, `.wav`, `.ogg`, `.m4a`, `.aac`, `.opus`, `.flac`). Files are copied into Discord's own storage, so they keep working if you move the original.

Each sound can be put back to Discord's own at any time, and the whole plugin can be turned off with one switch.

## Limits

- This changes the sounds Discord plays **while it is open**. Push notifications shown while Discord is closed or in the background are played by Android itself, and a plugin cannot change them. Use Android's notification settings for Discord for that.
- Discord prepares some sounds when it starts. If a sound doesn't change, restart Discord once.
- Importing a file needs its real path. `content://` links from Android's file picker can't be read yet. A proper file picker is planned as a follow-up.
- Online results come from Openverse. Check each sound's license before reuse.

## How it works

Discord plays its sounds through its native sound player, naming each one (`message1`, `mention1`, ...). The plugin wraps that player and, for a sound you've assigned, hands it your file or link instead. If your sound fails to load, Discord's own sound is used so notifications are never silent by accident.
