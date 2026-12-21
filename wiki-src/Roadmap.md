# roadmap

in order of intent, not in order of promises. this is a hobby-scale project,
and things move when they move.

## 1.0.6 - performance, plugin isolation, storage and audio (released 2026-12-21)

shipped in 1.0.6:

- smart shuffle joins random, balanced and explore modes: related
  recommendations fill the queue while keeping your own tracks first and moving
  recently played tracks back.
- playback restore covers the native queue and activity/process recreation more
  completely; saved position and session state restore paused without starting
  playback on their own.
- bluetooth route changes no longer reapply USB playback parameters, removing a
  pause/start delay on Bluetooth audio. diagnostics use the routed AudioTrack to
  report the Bluetooth profile and device-supported sample rates such as
  96 kHz; Android keeps codec/LDAC negotiation and the non-exclusive mixer path.
- exclusive USB output is opt-in on Android 14+: Media3's AudioTrack is pinned
  to a USB DAC and requests `BIT_PERFECT` mixer attributes at the decoded rate
  when the DAC advertises a matching format, bypassing Sonarium DSP, ReplayGain,
  preamp and speed, with automatic Android mixer fallback and a diagnostic
  reason. DSD is not supported and no DAC hardware verification has run yet.
- logic plugins run in a dedicated Web Worker over typed JSON-only RPC with
  network, DOM, storage, wasm and Tauri/Android bridge globals locked down; CSP
  drops `unsafe-eval`. view plugins still render in the app page and await the
  phase-3 iframe host.
- redacted logs/exported logs/diagnostics with local crash/ANR markers and
  recent native playback failures, strict-offline JS HTTP guard, backup import
  and local stream server hardening.
- storage breakdown plus safe Clear cache, history retention (forever or
  30/90/180/365 days), baseline profiles, R8 shrinking and APK size and
  trimming budgets in CI and release checks. `scripts/perf-benchmark.py` adds
  repeatable cold/warm start and PSS benchmarking; release hardware numbers
  are not claimed yet.
- a Cloudflare playback check watchdog with retry and cancel instead of an
  endless spinner, plus HTTP errors and renderer crashes closing it cleanly.
- Hebrew (`he_IL`) localization with RTL layout support, localized lyrics UI,
  LibreTranslate translation engine in the shared lyrics engine and cached
  translated lyrics in the backend API with `target_language`. Sonarium is the
  default theme and the Discovery variety slider was removed.
- verified release tags submit the signed APK to HoloMarket moderation and
  refresh the Komi Store index.

still pending: Android 8.1/9 hardware/emulator pass, Bluetooth/call matrix,
Android 15–17 UI edge checks, view plugin iframe isolation, DAC hardware
verification, DSD support, and full native/WebView state restore across
process death.

## 1.0.5 - hardening and native playback polish (released 2026-12-16)

it focused on trust and reliability rather than new surface area:

- Native Media3 is the default audible engine with native DSP: EQ, bass boost,
  loudness, preamp, playback speed/pitch, ReplayGain and limiter; DSP bypass
  neutralises the native chain. Audio focus, media keys, lock-screen controls
  and per-item position restore stay in sync.
- Native Media3 play confirmation is ownership-correct: ExoPlayer transport
  state is authoritative and live native sessions survive WebView recreation.
- The local stream proxy requires a per-launch token; SSRF, DNS, redirect and
  backup restore paths have regression coverage. Backup restore validates the
  archive and SQLite migrations before swapping live files, stops native
  playback first and cleans stale WAL/SHM files.
- Hide Slop is unified with explanations and source metadata. Missing or empty
  plugin permission lists keep legacy access for existing registry plugins,
  `["none"]` opts into default deny, network hosts can be scoped and
  cross-plugin global settings namespaces are blocked.
- Strict-offline mode filters remote artwork across the UI, player bar and
  media session; Monochrome reporting and challenge recovery are wired; the
  stream picker has explicit resolving/error/retry and wrong-version and
  cross-source search actions.
- Release engineering pins workflow actions, verifies provenance and checks
  changelog consistency; the Sonarium light and heavy device torture scripts
  live in `scripts/`.

still pending after 1.0.5: Android 8.1/9 hardware/emulator pass,
Bluetooth/call matrix, and full native/WebView state restore across process
death. exclusive USB audio transport and phase-2 logic plugin worker isolation
landed in 1.0.6.

## 1.0.4 - playback reliability

Shipped in 1.0.4: next-track prefetch and cached head candidates, a native stall
watchdog that only fires when data stops, downloads winning over cached remote
URLs, monochrome 404 vs 429/timeout handling, a clean install selecting
Monochrome, low-RAM mode, LAN access off by default, the Sonarium theme and
Hide Slop. Bluetooth/call hardware coverage and the Android 8.1/9 pass remain
thin.

## native app

the current app is a tauri webview ui over a rust core. the plan is a fully
native jetpack compose app that keeps the nuclear backend: same streaming, same
plugin ideas, same data model. the webview version is not a detour. it is the
working baseline that defines what the native app has to beat.

keeping the nuclear backend also keeps the selective upstream sync relevant. we
take playback, resolver, plugin, and security fixes from nuclear and skip
desktop-only work in the Android app. see
[the upstream sync policy](https://git.cafe/sonariumapp/sonarium/blob/HEAD/docs/upstream-sync-policy.md).

## one distribution

there is no in-app updater. updates happen through your app source, ideally
F-Droid, or a manual APK install. the app never downloads and installs an APK by
itself.

## stable releases

1.0.0 shipped in December 2026. 1.0.6 is the current release (2026-12-21);
1.0.5 shipped on 2026-12-16. Patch releases follow the same signing key, so
they upgrade in place. Hotfixes are patch releases with a short changelog; a
published version is never replaced again.

## hifi audio

the current paths are honest about their limits: ReplayGain comes from local
tags and downloads, DSP bypass / external EQ neutralises Sonarium DSP
(including the native chain), and the DSP tab shows the active output device
and sample rate. By default both WebView and native audio are mixed by Android
at the system rate, so there is no bit-perfect claim.

1.0.6 adds an opt-in Android 14+ exclusive USB path that pins Media3's
AudioTrack to a USB DAC and requests `BIT_PERFECT` mixer attributes when the
DAC advertises a matching format, bypassing Sonarium DSP/ReplayGain/preamp/speed
and falling back to Android's mixer with a diagnostic reason. It is not a
custom UAPP-style USB host driver, still goes through
`AudioTrack`/AudioFlinger, and no DAC hardware verification has run yet.
DSD/DoP (`.dsf` / `.dff`) is still not supported; native DSD remains future
work.

## jam hardening

[Sonarium Jam](/docs/sonarium-jam/) pairs every browser with a revocable device
token. Remaining work is transport hardening: Jam is still plain HTTP on the
LAN. Keep it off on shared Wi-Fi, and revoke devices you no longer use.

## not planned

- telemetry, ever
- AI features, LLM integrations, chatbots
- app store distribution
- desktop support beyond what the fork inherited; Android only
