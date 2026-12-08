# What's coming in 1.0.0

1.0.0 is in progress. There is no `v1.0.0` tag, no 1.0.0 APK and no release
date yet. 1.0.0-beta.10 remains the current release. The items below come from
the app changelog; they are not a download promise.

## Encrypted backups

Settings, playlists, queue, favorites, downloads metadata and history export as
one encrypted backup with argon2id and aes-256-gcm. Restoring a backup reloads
the app so in-memory stores cannot overwrite the restored files.

## Privacy and offline

A privacy dashboard shows the last local requests, redacted, with a clear
action. Strict offline mode blocks non-loopback requests at the plugin and app
API boundaries.

## A signed plugin registry

The plugin registry is signed with ed25519 and checked before the app trusts a
download URL or a pinned hash. The registry audit also checks icons and pinned
hashes in CI.

## Native queue and DSP

An experimental native media3 queue window plays contiguous resolved tracks
gaplessly behind `core.playback.nativeAudio`. It stays off by default; the
WebView path is still the default. The native engine mirrors the 5 band eq,
bass boost and loudness onto the Android audio session.

## Playlist import

Public Spotify playlists can be imported by URL without an account. The import
carries metadata only and needs no login.

## Release checksums

Release builds publish a `.sha256` file, a `release-manifest.json` and sigstore
provenance. beta.10 predates that work, so 1.0.0 is the first tag that will
exercise the full artifact set.

## Not settled yet

The release date, the final asset list and the 1.0.0 version code stay targets
until the tag exists. Download links stay on 1.0.0-beta.10 until then.
