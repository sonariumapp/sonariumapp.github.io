# Roadmap

In order of intent, not in order of promises. This is a hobby-scale project,
and things move when they move.

## 1.0.5 - hardening and native playback polish (in preparation)

The 1.0.5 tree is unreleased at the time of writing. It focuses on trust and
reliability rather than new surface area:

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

Still pending after 1.0.5: Android 8.1/9 hardware or emulator pass,
Bluetooth/call matrix, exclusive USB audio transport, phase-2 plugin worker
isolation and full native/WebView state restore across process death.

## 1.0.4 - playback reliability

Shipped in 1.0.4: next-track prefetch and cached head candidates, a native stall
watchdog that only fires when data stops, downloads winning over cached remote
URLs, monochrome 404 vs 429/timeout handling, a clean install selecting
Monochrome, low-RAM mode, LAN access off by default, the Sonarium theme and
Hide Slop. Bluetooth/call hardware coverage and the Android 8.1/9 pass remain
thin.

## Native app

The current app is a Tauri WebView UI over a Rust core. The plan is a fully
native Jetpack Compose app that keeps the Nuclear backend: same streaming, same
plugin ideas, same data model. The WebView version is not a detour. It is the
working baseline that defines what the native app has to beat.

Keeping the Nuclear backend also keeps the selective upstream sync relevant. We
take playback, resolver, plugin, and security fixes from Nuclear and skip
desktop-only work in the Android app. See
[the upstream sync policy](https://git.cafe/sonariumapp/sonarium/blob/HEAD/docs/upstream-sync-policy.md).

## One distribution

There is no in-app updater. Updates happen through your app source, ideally
F-Droid, or a manual APK install. The app never downloads and installs an APK by
itself.

## Stable releases

1.0.0 shipped in December 2026. 1.0.4 is the current published release and
1.0.5 is in preparation. Patch releases follow the same signing key, so they
upgrade in place. Hotfixes are patch releases with a short changelog; a
published version is never replaced again.

## HiFi audio

The current paths are honest about their limits: ReplayGain comes from local
tags and downloads, DSP bypass / external EQ neutralises Sonarium DSP, and the
DSP tab shows the active output device and sample rate. Both WebView and native
audio are mixed by Android at the system rate, so this is not bit-perfect.

Exclusive native USB DAC output is the next step. It needs the native Rust
audio engine, not the WebView: direct `AudioTrack` output, Android 14
`BIT_PERFECT` mixer attributes, sample-rate matching and DSD over PCM or native
DSD for `.dsf` / `.dff` files. DSD is not claimable until that path exists, so
the app does not pretend to decode it today.

## Jam hardening

[Sonarium Jam](/docs/sonarium-jam/) pairs every browser with a revocable device
token. Remaining work is transport hardening: Jam is still plain HTTP on the
LAN. Keep it off on shared Wi-Fi, and revoke devices you no longer use.

## Not planned

- telemetry, ever
- AI features, LLM integrations, chatbots
- app store distribution
- desktop support beyond what the fork inherited; Android only
