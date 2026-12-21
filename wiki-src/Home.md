# sonarium

Sonarium is an Android music player based on Nuclear by nukeop, through ivan's
nuclear-mobile fork. Same idea, rebuilt for phones.

- **android first.** A Tauri WebView UI with a Media3 media session for the
  notification, lock screen and widget. The native Media3 engine is the default
  player on Android; the WebView player remains available when
  `playback.nativeAudio` is off. See [Playback](/docs/playback/).
- **1.0.5.** Native Media3 default with audio focus handling,
  synced system controls and native DSP, per-launch stream proxy token,
  strict-offline artwork filtering, plugin `["none"]` default-deny capability
  mode, safer backup restore and Monochrome wrong-version reporting.
- **lossless streaming.** Monochrome FLAC reported up to 24-bit / 96 kHz, with
  the provider's reported depth and rate in the stream picker.
- **your music.** Local files, offline downloads, playlists and lyrics.
- **plugins.** Plugins work through the Sonarium plugin registry, which syncs
  upstream Nuclear plugins and enforces declared capabilities.
- **nuclear backend and APIs only.** No unrelated third-party services.
- **private by default.** No telemetry, no tracking, no accounts, no Google
  Play. A generated host blocklist drops known ad and tracker requests, and
  strict offline mode blocks non-loopback requests at the app boundaries.
- **hardened.** No in-app APK sideloading, no P2P or Spotify sync server,
  scoped file access, token-protected local stream proxy and Jam pairing with
  revocable tokens.
- **AGPL-3.0-only.** Package `com.sonarium.app`.
- **honest audio limits.** Android output remains non-exclusive and mixed by
  Android; there is no bit-perfect claim.

## start here

- [[installation]] get the APK
- [[building]] build it yourself
- [[contributing]] help with code, testing, translations and docs
- [[plugins]] install plugins or write your own
- [[themes]] curated themes and the community route
- [[sonarium-jam]] control the player from a browser
- [[api]] the Jam HTTP API
- [[playback]] stream resolution and native audio
- [[security-model]] what was removed, hardened and why
- [[trust]] antivirus warnings and verifying the APK
- [[roadmap]] where this goes next
- [[faq]]

## status

1.0.5 is the current published release (2026-12-16): native Media3 by default
with native DSP and position restore, a per-launch token on the local stream
proxy, strict-offline artwork filtering, validated backup restore, enforced
plugin capabilities with legacy compatibility, faster Monochrome starts with
challenge recovery and wrong-version reporting, and stream picker
error/retry/cross-source actions. 1.0.4 added next-track prefetch, the native
stall watchdog, a clean install selecting Monochrome, low-RAM mode, LAN access
off by default, the Sonarium theme and Hide Slop. New Android installs seed the
default plugin stack when online: Monochrome, SoundCloud and YouTube for sound,
Spotify metadata with Apple artwork, and the Deezer dashboard. APK releases are
on [GitCafe](https://git.cafe/sonariumapp/sonarium/releases), mirrored on
[GitHub](https://github.com/sonariumapp/sonarium/releases) and indexed on
[Komi Store](https://komistore.app/). No F-Droid yet.
Desktop builds stay private and are not published.

## upstream

We track Nuclear selectively. See
[docs/upstream-sync-policy.md](https://github.com/sonariumapp/sonarium/blob/dev/docs/upstream-sync-policy.md)
in the app repo.
