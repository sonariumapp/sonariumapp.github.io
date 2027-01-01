# Removed features

Sonarium keeps the Nuclear engine and the parts that make listening better on
Android. It does not carry every upstream surface. This page records what was
removed and why. The file-level boundary is in the repository's
`docs/fork-boundary.md`.

## P2P and LAN sync

Removed in beta.6, together with the LAN sync server and its pairing flow. The
server let two devices replicate library and queue state over the local
network. It duplicated Jam's pairing and listener surface, kept peer state and
token material around, and did not improve listening on one phone. Jam stays
for remote control, not for library replication.

## Spotify account sync

Removed. It needed account cookies or a loopback OAuth handoff, which breaks the
no-accounts rule and adds a credential path to a music player. Public Spotify
playlists can still be imported read-only by URL.

## Stream verification

Removed, including the third-party mapping service. The check sent artist,
title and a generated author ID to an external service on every track. It was a
privacy leak and unreliable. The app now retries candidates and resolves a
fresh URL on 403 or stale streams, with the local host blocklist.

## SponsorBlock

Removed. It looked up segments per track on an external service. The local host
blocklist covers ad and tracker hosts without a per-track third-party call.

## Self-updater and in-app APK install

Removed. There is no updater plugin, no updater artifact and no APK installer
bridge. Updates come from the signed release page, Obtainium or F-Droid. An app
that can silently replace itself is a much larger attack surface.

## Telemetry, wrapped stats and vibe cards

Removed. No analytics, crash reporting or server-side listening profile.
History and stats stay on the device.

## MCP and LSP

Not ported. Desktop and LLM developer surfaces with no mobile listening value,
and extra dependencies and code paths to maintain and secure.

## Desktop services

MPD, Discord Rich Presence, the Windows mixer and desktop media controls remain
in the inherited Android tree, but they compile for desktop and are never
initialized on Android. Sonarium Desktop 1.0.0-beta.1 is a separate native GPUI
app in
[sonariumapp/sonarium-desktop](https://github.com/sonariumapp/sonarium-desktop)
with its own Linux packages, MPRIS, MPD and Discord Rich Presence.

## What this is not

This is not a claim that upstream is bad. Nuclear is the engine and the upstream
we sync from; playback, resolver, plugin and security fixes still flow in
selectively. The removals are product and threat-model decisions for a private,
account-free player.
