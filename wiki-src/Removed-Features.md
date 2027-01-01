# Removed features

Sonarium keeps the Nuclear engine and the parts that make listening better on
Android. It does not carry every upstream surface. This page records what was
removed and why. The file-level boundary is in the repository's
[`docs/fork-boundary.md`](https://github.com/sonariumapp/sonarium/blob/dev/docs/fork-boundary.md).

## P2P and LAN sync

Removed in beta.6, together with the LAN sync server and its pairing flow. The
server let two devices replicate library and queue state over the local
network. It duplicated Jam's pairing and listener surface, kept peer state and
token material around, and did not improve listening on one phone. Jam stays
for remote control, not for library replication.

## Spotify account sync

Removed. It needed account cookies or a loopback OAuth handoff, which breaks the
no-accounts rule and adds a credential path to a music player. Public Spotify
playlists can still be imported read-only by URL; that covers the migration
case without an account.

## Stream verification

Removed, including the third-party mapping service. The check sent artist,
title and a generated author ID to an external service on every track. It was a
privacy leak and unreliable. The app now retries candidates and resolves a
fresh URL on 403 or stale streams, with the local host blocklist.

## SponsorBlock

Removed. It looked up segments per track on an external service. The local host
blocklist in the HTTP layer and stream proxy covers ad and tracker hosts
without a per-track third-party call.

## Self-updater and in-app APK install

Removed. There is no updater plugin, no updater artifact and no APK installer
bridge. Android updates through the signed release page, Obtainium or F-Droid.
An app that can download and silently replace itself is a much larger attack
surface than a signed release the user installs.

## Telemetry, wrapped stats and vibe cards

Removed. No analytics, crash reporting or server-side listening profile.
History and stats stay on the device. The wrapped and vibe surfaces depended on
that kind of profile and were not carried over.

## MCP and LSP

Not ported. LLM and developer surfaces with no mobile listening value, and
extra dependencies and code paths to maintain and secure.

## Desktop services

MPD, desktop Discord IPC, the Windows mixer, desktop media controls, desktop
window management, Flatpak/AppImage desktop packaging and desktop yt-dlp binary
setup are removed from this tree. Android does not carry desktop cfg branches
or desktop-only dependencies. The optional mobile Discord Rich Presence host is
separate: it talks to the installed official Discord Android app over its local
Binder RPC and cannot run without that app. Sonarium Desktop 1.0.0-beta.1 is a
separate native GPUI app in
[sonariumapp/sonarium-desktop](https://github.com/sonariumapp/sonarium-desktop)
with its own Linux packages, MPRIS, MPD and Discord Rich Presence.

## What this is not

This is not a claim that upstream is bad. Nuclear is the engine and the upstream
we sync from; playback, resolver, plugin and security fixes still flow in
selectively. The removals are product and threat-model decisions for a private,
account-free player.
