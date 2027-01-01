# FAQ

## is Sonarium free?

Yes. Sonarium is free, open source under AGPL-3.0-only.

## does it collect data?

No. There are no analytics, crash reporting, tracking libraries, accounts or
account endpoints.

Network requests go only to the providers and plugins you enable: searches,
streams, lyrics, artwork, and the public plugin and theme registry checks. There
is no update check. The built-in host blocklist drops known ad and tracker
hosts. Listening history and stats stay on your device. Logs, exported logs and
diagnostics redact URLs, query strings, auth headers, bearer tokens and
sensitive key/value pairs; local crash/ANR markers and recent native playback
failures stay on-device and are only shared if you export them.

Lyrics translation is opt-in and only sends lyrics to the
LibreTranslate-compatible endpoint you configure when you press the translate
button. Strict offline mode blocks translation before any request is sent.

## is Sonarium a RAT or malware? Why did my antivirus warn me?

No. Sonarium is an AGPL music player, not a remote access tool. It is not on
the Play Store yet, so every sideloaded build triggers the same Play Protect
"unknown app" prompt that F-Droid apps get. An antivirus can also flag a
self-signed player that uses a WebView and a media service; that is a
heuristic, not evidence.

It does not request accessibility, device admin, overlay, SMS, contacts,
location, camera or screen capture, and it has no remote shell or self-updater.
The source and the APK hashes are public. See the [trust notes](/docs/trust/)
for the permission table and the verification steps.

## why does it need internet?

Because it is a streaming player. The app talks to the metadata and streaming
sources you enable to search, resolve stream URLs, fetch lyrics and artwork,
and check the public plugin and theme registries. The plugin marketplace and
first-run default plugin downloads and streaming also need network. Sonarium
does not download, install or update a yt-dlp binary; Android uses its built-in
native YouTube resolver. There is no update check and no self-updater. Local
files and downloads work offline.

Strict offline mode blocks non-loopback requests at the JS HTTP host, app API,
plugin `api.Http`, native `http_fetch`, Monochrome native bridge, stream proxy,
YouTube resolver commands, download commands and native artwork loaders;
loopback stays allowed so local files and downloads keep working. It is not a
full network firewall: raw WebView fetch paths and direct or HLS audio stream
URLs are not covered yet, and view plugin code still runs in the page realm.

## how does backup restore work?

Backups are encrypted with Argon2id + AES-256-GCM and contain settings,
playlists, queue, favorites, downloads metadata and history, not audio files or
plugin code. Creation and restore enforce file-count and size limits. Restore
rejects malformed, truncated, duplicate or unsafe-path archives, case-variant
skipped folders and entries whose declared size does not match the payload, and
validates and migrates the SQLite history database before replacing live files.
It quiesces JS queue and playback-position persistence, stops native playback
and position checkpoints, clears stale WAL/SHM sidecars, reloads the app and
replaces only the backed-up data files; audio downloads and installed plugins
are untouched. If restore fails before reload, persistence starts again.

## how do storage controls and history retention work?

Settings shows a storage breakdown for cache, downloads, local files, history
and plugins. **Clear cache** removes disposable caches and leaves downloads and
other user data untouched; cache and temp cleanup refuses symlinked cache paths
and removes symlinks without following them, in-memory caches trim on Android
`onTrimMemory` and caches have a 64 MB budget. History retention can keep plays
forever or prune after 30, 90, 180 or 365 days, applied at startup and when the
setting changes. Downloads check free space before saving, keep local files and
playlists out of download deletion, and ask before removing a download or
clearing the queue. Persisted downloads, favorites, queue, layout, shortcuts,
mobile enhancements, personalized feed and provider selections are sanitized on
load so corrupt or partial data falls back safely instead of crashing startup;
setting definitions are normalized on registration.

## why are P2P sync, Spotify sync and stream verification gone?

They were removed on purpose. P2P/LAN sync duplicated Jam's listener and kept
peer state for a feature that does not help one phone. Spotify account sync
needed cookies or a loopback OAuth handoff, which breaks the no-accounts rule.
Stream verification sent artist, title and a generated ID to a third-party
mapping service. The self-updater, SponsorBlock, telemetry, wrapped stats, MCP
and LSP are gone for the same kind of reason: less attack surface, no hidden
accounts or external lookups. See [Removed features](/docs/removed-features/).

## will it be on F-Droid?

Planned, not yet. A recipe is prepared in the app repository, but nothing has
been submitted or built, and no date is promised. F-Droid builds everything
from source and signs with its own key, so its APK would be a separate install
lineage from the release APK; byte-identical reproducible builds are not
verified yet. See [Installation](/docs/installation/) and
[Roadmap](/docs/roadmap/).

## how do I verify an APK?

From 1.0.0 each release publishes `sonarium-<version>.apk.sha256`, a
`release-manifest.json` and a build provenance attestation on GitHub. Compare
the checksum:

```sh
sha256sum sonarium-*.apk
```

Then check that the signature matches our release key:

```sh
apksigner verify --print-certs sonarium-*.apk
```

The certificate fingerprint should match across releases:
`c246983b70bf9958620ee8c2c4432d37909bdb63980ef600652831c3ced349d6`.
From beta.3 onward the release key is fixed. beta.1 was signed with a debug key
and beta.2 was unsigned, so their fingerprints will not match. Building from
source skips the trust question entirely.

## does it work with a VPN or proxy?

Yes. Streams resolve over normal HTTP(S) requests and built-in resolvers, and
there is no telemetry endpoint. Routing it through a VPN or a SOCKS/HTTP proxy
in an Android per-app VPN setup is fine.

## what if an artist is blocked in my country?

Sonarium keeps several sources, and a track that the active source cannot
serve falls through to the other streaming sources you have installed. That
covers the common case where one catalogue is missing a creator in your
region but another has it.

If every configured source is blocked, import the album or track as a local
file; local playback never touches a provider. Sonarium does not ship a VPN or
proxy and does not bypass a provider's geo-block by itself, but the app works
normally when you route it through your own VPN or per-app proxy.

## why does audio pause when I unplug headphones or change Bluetooth?

A move back to the phone speaker or a USB headphone/speaker disconnect pauses
cleanly and releases audio focus. Since 1.0.3 a change to a Bluetooth or cast
route no longer pauses, and a brief "not playing" state while a stream starts
no longer stops playback. 1.0.6 also stops reapplying USB playback parameters
on Bluetooth route changes, removing a pause/start delay when Bluetooth audio
connects. Diagnostics report the routed Bluetooth profile and
device-supported sample rates (such as 96 kHz for LDAC-capable headsets);
Android still negotiates the codec and owns the non-exclusive mixer path, so
Bluetooth is never claimed bit-perfect. Bluetooth hardware coverage is still
thin; report the headset or car model if something misbehaves.

## does it support exclusive USB or bit-perfect audio?

Android output remains non-exclusive and mixed by Android by default, so there
is no bit-perfect claim by default. On Android 14+, **Exclusive USB output** is
an opt-in DSP-panel setting when a USB DAC is connected: it pins Media3's
AudioTrack to the DAC and requests `BIT_PERFECT` mixer attributes at the
decoded sample rate when the DAC advertises a matching format, bypassing
Sonarium DSP, ReplayGain, preamp and speed. Unsupported cases fall back to
Android's mixer with a diagnostic reason. It still uses
`AudioTrack`/AudioFlinger, is not a custom UAPP-style USB host driver, and has
not been verified on DAC hardware yet. DSD/DSF/DFF is not supported and DSD over
PCM is not implemented.

## does it run on Android 8.1?

Yes, `minSdk 27`. The Oreo storage, notification and foreground-service paths
are built and audited, but there is no Oreo device in the test lab yet, so
treat 8.1 as best-effort until a real run is reported (Android 8.1/9 remain
pending in the release checklist).

## are plugins and themes safe?

Plugins are store-only on Android, pinned by SHA-256, and reviewed. In 1.0.6,
logic plugins run in a dedicated Web Worker with a hardened global scope and
typed JSON-only RPC; network, DOM, storage, wasm and Tauri/Android bridge
globals are locked down and the CSP drops `unsafe-eval` (keeping
`wasm-unsafe-eval` for esbuild-wasm). View plugin code still renders in the app
page and is not iframe-isolated yet. The worker is same-origin, not an OS
process sandbox, and has no CPU or memory quota. Same-realm prototype methods
and dynamic `import()` of `blob:`/`data:` modules remain reachable limits, so
install only plugins you trust. Host-enforced plugin permissions cover network
scopes, guarded domain grants and global settings; missing or empty permission
lists keep legacy access for existing plugins and `["none"]` opts into default
deny.

In 1.0.8 the registry signature check fails closed when the native verifier
returns no verdict, Rust Ed25519 checks require exact key/signature lengths and
reject weak keys, marketplace installs validate the extracted manifest id and
version, and plugin paths are confined to app data. `discord-presence` must be
declared explicitly even by legacy plugins, and `playback` and `queue` are known
capabilities. Plugin settings and widgets are archived on disable, restored on
enable and cleaned up on unload/remove; malformed settings are dropped and a
crashing widget shows an unavailable fallback.

Community plugins and themes go through the checked registries in
[sonarium-community-plugins](https://git.cafe/sonariumapp/sonarium-community-plugins)
and
[sonarium-community-themes](https://git.cafe/sonariumapp/sonarium-community-themes),
with GitHub mirrors. Passing CI is not automatic acceptance. Themes are
schema-validated JSON CSS vars and are not hash- or signature-pinned. See
[Plugins](/docs/plugins/) and [Themes](/docs/themes/).

## which languages are supported?

Eleven locales ship: English (`en_US`), German, Spanish, French, Hebrew
(`he_IL`), Italian, Japanese, Polish, Portuguese (Brazil), Russian and
Simplified Chinese. 1.0.6 adds Hebrew localization and right-to-left layout
support, with translated mobile, dashboard, DSP, lyrics and settings strings
and RTL-safe controls; some strings still fall back to English.

Lyrics UI strings are localized across the supported locales. The shared lyrics
engine has a LibreTranslate-backed translation engine that batches and caches
translations, preserves synced line timestamps and keeps other annotations, and
the backend API can return cached translated lyrics with `target_language`. In
1.0.8 the lyrics player adds a translate button backed by a
LibreTranslate-compatible server configured in Preferences → Integrations, with
optional API key, cached translations, clear errors for missing/invalid
endpoints, auth, rate limits, unsupported languages, server and network
failures, and strict offline blocking before any request. LibreTranslate is a
third-party service: lyrics text is sent to the endpoint you configure, and
nothing is translated unless an endpoint is configured and you press translate.

## is Jam open to anyone on my network?

No. Jam pairs each browser with a QR code and a 6-digit code, then requires a
per-device bearer token. You can revoke devices from the QR popover. See
[Sonarium Jam](/docs/sonarium-jam/) and [HTTP API](/docs/api/).

## why is it called Sonarium if it is based on Nuclear?

Because it is a fork with its own identity, not a reskin of Nuclear's name.
Nuclear is the engine and the upstream we sync from. Sonarium is the Android
product built on it, with its own decisions about security and mobile behavior.
Credit belongs to nukeop and Nuclear contributors, and to ivan for
nuclear-mobile, and the license stays AGPL 3.0.

## can I build it myself?

Yes. See [Building](/docs/building/).

## is there a desktop version?

Yes, as a public beta. Sonarium Desktop 1.0.0-beta.1 is the first public beta of
the separate native GPUI desktop app in
[sonariumapp/sonarium-desktop](https://github.com/sonariumapp/sonarium-desktop),
packaged for Linux x86_64 as AppImage, tar.gz, deb, rpm and Flatpak, with Arch/AUR,
Gentoo/Void/Nix recipes, Homebrew and an install script. macOS has a build
script and Homebrew formula but is not hardware-verified here; Windows is not
built yet. snap is not supported; use
[unsnap](https://github.com/popey/unsnap) to move to Flatpak. There is no stable
desktop release or signed desktop artifact yet. See the [desktop notes](/docs/desktop/)
and [installation](/docs/installation/#desktop-beta).

## is there an iOS version?

No. The mobile app is Android only.

## what is the Google developer verification warning?

Starting in 2026/2027 Google will require every developer to submit personal
identity details before an app can run on a certified Android device with Play
Services. Sonarium uses the
[FreeDroidWarn](https://github.com/woheller69/FreeDroidWarn) library to show
that notice once per app version, with links to the alternatives.

The practical options are: use a free Android system without Play Services
(LineageOS, /e/OS, CalyxOS, GrapheneOS), remove Play Services if it is a system
app, or keep installing apps over ADB. A device without Play Services, like
LineageOS, is not subject to the certified-device requirement.
