# sonarium

Sonarium is an Android music player based on Nuclear by nukeop, through ivan's
nuclear-mobile fork. Same idea, rebuilt for phones.

- **android first.** A Tauri WebView UI with a Media3 media session for the
  notification, lock screen and widget. The native Media3 engine is the default
  player on Android; the WebView player remains available when
  `playback.nativeAudio` is off. See [Playback](/docs/playback/).
- **desktop beta.** Sonarium Desktop 1.0.0-beta.1 is the first public beta of
  the separate native GPUI desktop app, packaged for Linux x86_64. snap is not
  supported; use unsnap to migrate to Flatpak.
- **1.0.8 (prepared, not yet tagged).** Discord Rich Presence host for the
  official Android Discord app and public Sonarium Mobile RPC plugin, lyrics
  translation button backed by a LibreTranslate-compatible server, more
  resilient YouTube streaming and proxy recovery, fail-closed plugin registry
  and install/path safety, plugin settings and widget cleanup, storage/temp
  sweep hardening and desktop-only code removal. 1.0.7 is the latest published
  release (2026-12-23).
- **1.0.7.** Less work in performance mode and Android battery saver, bounded
  query cache defaults and stream prefetch, the native audio engine built in,
  permanent audio-focus loss and noisy-route fixes, history SQLite recovery
  and removal of unused legacy dashboard widget code.
- **1.0.6.** Smart Shuffle, playback restore, Bluetooth/LDAC diagnostics,
  opt-in exclusive USB output on Android 14+, Cloudflare playback-check
  watchdog, logic plugins in a dedicated Web Worker with CSP without
  `unsafe-eval`, redacted local diagnostics, storage breakdown/cache controls
  and history retention, baseline profiles/R8/APK budgets, Hebrew/RTL,
  Sonarium as the default theme, and HoloMarket/Komi Store release support.
- **lossless streaming.** Monochrome FLAC reported up to 24-bit / 96 kHz, with
  the provider's reported depth and rate in the stream picker.
- **your music.** Local files, offline downloads, playlists and lyrics.
- **plugins.** Plugins work through the Sonarium plugin registry, which syncs
  upstream Nuclear plugins and enforces declared capabilities. Registry
  verification fails closed, installs validate the manifest id and version and
  stay inside app data, and plugin settings/widgets are cleaned up on disable,
  unload or remove. Logic plugins run in a dedicated Web Worker over typed
  JSON-only RPC; view plugins still render in the app page and are not isolated
  yet, and same-realm worker prototype/dynamic-import escape limits remain
  documented in [Plugins](/docs/plugins/).
- **nuclear backend and APIs only.** No unrelated third-party services.
- **private by default.** No telemetry, no tracking, no accounts, no Google
  Play. A generated host blocklist drops known ad and tracker requests, and
  strict offline mode blocks non-loopback requests at the app boundaries. Logs
  and local diagnostics redact URLs, tokens and sensitive fields and stay
  on-device unless you share them.
- **hardened.** No in-app APK sideloading, no P2P or Spotify sync server,
  scoped file access, token-protected local stream proxy, Jam pairing with
  revocable tokens, worker-hosted logic plugins, fail-closed registry signing
  and CSP without `unsafe-eval`.
- **android + desktop beta.** Desktop-only services, packaging and window code
  were removed from the Android app tree in 1.0.8. Sonarium Desktop
  1.0.0-beta.1 is a separate native GPUI app for Linux x86_64 with its own
  packages and MPRIS, MPD and Discord Rich Presence. The optional Discord
  presence host in the Android app only binds the installed official Android
  Discord app.
- **AGPL-3.0-only.** Android package `com.sonarium.app`; desktop package
  `com.sonarium.desktop`.
- **honest audio limits.** Android output remains non-exclusive and mixed by
  Android by default. Opt-in exclusive USB output on Android 14+ requests
  `BIT_PERFECT` mixer attributes when the DAC supports the format, has not
  been verified on DAC hardware, and DSD is not supported. There is no
  bit-perfect claim by default.

## start here

- [[installation]] get the APK or install the desktop beta
- [[desktop]] Sonarium Desktop 1.0.0-beta.1 packages, caveats and links
- [[building]] build it yourself
- [[contributing]] help with code, testing, translations and docs
- [[plugins]] install plugins or write your own
- [[themes]] curated themes and the community route
- [[sonarium-jam]] control the player from a browser
- [[Discord-RPC]] show what is playing on Discord, Fluxer or Stoat (Android plugin)
- [[Desktop-RPC]] desktop Discord/Vesktop Rich Presence plugin research
- [[api]] the Jam HTTP API
- [[playback]] stream resolution and native audio
- [[security-model]] what was removed, hardened and why
- [[trust]] antivirus warnings and verifying the APK
- [[roadmap]] where this goes next
- [[faq]]

## status

1.0.7 is the latest published release (2026-12-23). 1.0.8 is prepared at
version 1.0.8 and has not been tagged or published yet; its APK assets and
download metadata are pending publication. 1.0.8 adds the Android Discord Rich
Presence Binder host and public Sonarium Mobile RPC plugin, the lyrics
translation button backed by a configurable LibreTranslate-compatible server,
playback recovery/timeout fixes, fail-closed plugin registry/install/path
safety and settings/widget cleanup, backup and storage/temp sweep hardening,
persisted-store validation, and removal of desktop-only code. 1.0.7 reduced
work in performance mode and battery saver, bounded caches/prefetch, built in
the native audio engine, fixed permanent audio-focus loss and noisy routes, and
added history SQLite recovery. 1.0.6 added Smart Shuffle, playback restore,
Bluetooth/LDAC diagnostics, opt-in exclusive USB output on Android 14+, logic
plugin worker isolation, storage controls and history retention, Hebrew/RTL,
and lyrics translation support in the shared engine/backend API. 1.0.5 added
native Media3 by default with native DSP and position restore, a per-launch
token on the local stream proxy, strict-offline artwork filtering, validated
backup restore, enforced plugin capabilities with legacy compatibility,
Monochrome challenge recovery with wrong-version reporting, and stream picker
error/retry/cross-source actions. New Android installs seed the default plugin
stack when online: Monochrome, SoundCloud and YouTube for sound, Spotify
metadata with Apple artwork, and the Deezer dashboard. APK releases are on
[GitCafe](https://git.cafe/sonariumapp/sonarium/releases), mirrored on
[GitHub](https://github.com/sonariumapp/sonarium/releases), indexed on
[Komi Store](https://komistore.app/), and submitted to
[HoloMarket](https://neotica.id/holomarket) after verification (pending owner
moderation). No F-Droid yet. Desktop builds are no longer part of the Android
app tree since 1.0.8.

Sonarium Desktop 1.0.0-beta.1 is the first public desktop beta (2027-01-01), a
separate native GPUI app for Linux x86_64 with AppImage, tarball, deb, rpm,
Flatpak and source packages, plus Arch/AUR, Gentoo/Void/Nix recipes, Homebrew
and an install script. macOS has a build script and Homebrew formula but is not
hardware-verified here; Windows is not built yet. snap is not supported; use
[unsnap](https://github.com/popey/unsnap) or an active fork to migrate to
Flatpak. see [[desktop]].

## known limits

- Android output remains non-exclusive and mixed by Android by default. The
  opt-in exclusive USB path on Android 14+ has no DAC hardware verification
  yet and still uses Android `AudioTrack`/AudioFlinger, not a custom USB host
  driver.
- DSD/DSF/DFF is not supported.
- View plugins still render in the app page and are not iframe-isolated; the
  logic worker is same-origin, not an OS process sandbox, and same-realm
  prototype/dynamic-import escape limits remain. Install only plugins you trust.
- Bluetooth/call matrix and Android 8.1/9 compatibility runs remain pending;
  Android 15–17 UI edge checks are not fully covered yet.
- Full native/WebView state restore across process death remains pending.
- There is no in-app updater or app-store distribution; F-Droid has not been
  submitted.
- 1.0.8 release assets, checksum, size and tag are pending publication; the
  download page and `releases.json` still point at the published 1.0.7 APK.

## upstream

We track Nuclear selectively. See
[docs/upstream-sync-policy.md](https://github.com/sonariumapp/sonarium/blob/dev/docs/upstream-sync-policy.md)
in the app repo.
