# sonarium

Sonarium is an Android music player based on Nuclear by nukeop, through ivan's
nuclear-mobile fork. Same idea, rebuilt for phones.

- **android first.** A Tauri WebView UI with a Media3 media session for the
  notification, lock screen and widget. The native Media3 engine is the default
  player on Android; the WebView player remains available when
  `playback.nativeAudio` is off. See [Playback](/docs/playback/).
- **1.0.6.** Smart Shuffle, playback restore, Bluetooth/LDAC diagnostics,
  opt-in exclusive USB output on Android 14+, Cloudflare playback-check
  watchdog, logic plugins in a dedicated Web Worker with CSP without
  `unsafe-eval`, redacted local diagnostics, storage breakdown/cache controls
  and history retention, baseline profiles/R8/APK budgets, Hebrew/RTL and
  lyrics translation, Sonarium as the default theme, and HoloMarket/Komi Store
  release support.
- **lossless streaming.** Monochrome FLAC reported up to 24-bit / 96 kHz, with
  the provider's reported depth and rate in the stream picker.
- **your music.** Local files, offline downloads, playlists and lyrics.
- **plugins.** Plugins work through the Sonarium plugin registry, which syncs
  upstream Nuclear plugins and enforces declared capabilities. Logic plugins
  run in a dedicated Web Worker over typed JSON-only RPC; view plugins still
  render in the app page and are not isolated yet.
- **nuclear backend and APIs only.** No unrelated third-party services.
- **private by default.** No telemetry, no tracking, no accounts, no Google
  Play. A generated host blocklist drops known ad and tracker requests, and
  strict offline mode blocks non-loopback requests at the app boundaries. Logs
  and local diagnostics redact URLs, tokens and sensitive fields and stay
  on-device unless you share them.
- **hardened.** No in-app APK sideloading, no P2P or Spotify sync server,
  scoped file access, token-protected local stream proxy, Jam pairing with
  revocable tokens, worker-hosted logic plugins and CSP without `unsafe-eval`.
- **AGPL-3.0-only.** Package `com.sonarium.app`.
- **honest audio limits.** Android output remains non-exclusive and mixed by
  Android by default. Opt-in exclusive USB output on Android 14+ requests
  `BIT_PERFECT` mixer attributes when the DAC supports the format, has not
  been verified on DAC hardware, and DSD is not supported. There is no
  bit-perfect claim by default.

## start here

- [[installation]] get the APK
- [[building]] build it yourself
- [[contributing]] help with code, testing, translations and docs
- [[plugins]] install plugins or write your own
- [[themes]] curated themes and the community route
- [[sonarium-jam]] control the player from a browser
- [[Discord-RPC]] show what is playing on Discord, Fluxer or Stoat (Android plugin)
- [[Desktop-RPC]] desktop Discord/Vesktop Rich Presence plugin and host research
- [[api]] the Jam HTTP API
- [[playback]] stream resolution and native audio
- [[security-model]] what was removed, hardened and why
- [[trust]] antivirus warnings and verifying the APK
- [[roadmap]] where this goes next
- [[faq]]

## status

1.0.6 is the current release (2026-12-21). It adds Smart Shuffle (random,
balanced, explore and smart modes), more complete playback restore for the
native queue and activity/process recreation, a Bluetooth route-change delay
fix and Bluetooth/LDAC diagnostics, opt-in exclusive USB output on Android 14+
with fallback reasons, a per-attempt Cloudflare playback-check watchdog with
retry/cancel, logic plugins in a dedicated Web Worker over typed JSON-only RPC
with CSP without `unsafe-eval`, redacted logs and local diagnostics,
strict-offline JS enforcement and backup/local stream hardening, a storage
breakdown with safe Clear cache, history retention, baseline profiles/R8
shrinking and APK size budgets, Hebrew (`he_IL`) localization with RTL support
and lyrics translation support in the shared lyrics engine/backend API,
Sonarium as the default theme, and HoloMarket/Komi Store release automation.
1.0.5 added native Media3 by default with native DSP and position restore, a
per-launch token on the local stream proxy, strict-offline artwork filtering,
validated backup restore, enforced plugin capabilities with legacy
compatibility, Monochrome challenge recovery with wrong-version reporting, and
stream picker error/retry/cross-source actions. New Android installs seed the
default plugin stack when online: Monochrome, SoundCloud and YouTube for sound,
Spotify metadata with Apple artwork, and the Deezer dashboard. APK releases are
on [GitCafe](https://git.cafe/sonariumapp/sonarium/releases), mirrored on
[GitHub](https://github.com/sonariumapp/sonarium/releases), indexed on
[Komi Store](https://komistore.app/), and submitted to
[HoloMarket](https://neotica.id/holomarket) after verification (pending owner
moderation). No F-Droid yet. Desktop builds stay private and are not published.

## known limits

- Android output remains non-exclusive and mixed by Android by default. The
  opt-in exclusive USB path on Android 14+ has no DAC hardware verification
  yet and still uses Android `AudioTrack`/AudioFlinger, not a custom USB host
  driver.
- DSD/DSF/DFF is not supported.
- View plugins still render in the app page and are not iframe-isolated; the
  logic worker is same-origin, not an OS process sandbox.
- Bluetooth/call matrix and Android 8.1/9 compatibility runs remain pending;
  Android 15–17 UI edge checks are not fully covered yet.
- Full native/WebView state restore across process death remains pending.
- There is no in-app updater or app-store distribution; F-Droid has not been
  submitted.

## upstream

We track Nuclear selectively. See
[docs/upstream-sync-policy.md](https://github.com/sonariumapp/sonarium/blob/dev/docs/upstream-sync-policy.md)
in the app repo.
