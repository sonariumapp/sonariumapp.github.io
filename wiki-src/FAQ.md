# FAQ

## Is Sonarium free?

Yes. Sonarium is free, open source.

## Does it track me?

No. There is no telemetry, analytics, crash reporting, or account endpoint.

Network requests go only to the providers and plugins you enable: searches,
streams, lyrics, artwork, plugin and theme registry checks, and update checks.
The built-in host blocklist drops known ad and tracker hosts. Listening history
and stats stay on the device.

## Is Sonarium a RAT or malware? Why did my antivirus warn me?

No. Sonarium is an AGPL music player, not a remote access tool. It is not on
the Play Store yet, so every sideloaded build triggers the same Play Protect
"unknown app" prompt that F-Droid apps get. An antivirus can also flag a
self-signed player that uses a WebView and a media service; that is a
heuristic, not evidence.

It does not request accessibility, device admin, overlay, SMS, contacts,
location, camera or screen capture, and it has no remote shell or self-updater.
The source and the APK hashes are public. See the [trust notes](https://github.com/sonariumapp/sonarium/blob/dev/docs/TRUST.md)
for the permission table and the verification steps.

## Why does it need internet?

Because it is a streaming player. The app talks to the metadata and streaming
sources you enable to search, resolve stream URLs, fetch lyrics and artwork,
and check the public plugin and theme registries. There is no update check and
no self-updater. Local files work offline.

## Why are P2P sync, Spotify sync and stream verification gone?

They were removed on purpose. P2P/LAN sync duplicated Jam's listener and kept
peer state for a feature that does not help one phone. Spotify account sync
needed cookies or a loopback OAuth handoff, which breaks the no-accounts rule.
Stream verification sent artist, title and a generated ID to a third-party
mapping service. The self-updater, SponsorBlock, telemetry, wrapped stats, MCP
and LSP are gone for the same kind of reason: less attack surface, no hidden
accounts or external lookups. See [Removed features](/docs/removed-features/).

## Will it be on F-Droid?

Planned, not yet. F-Droid builds everything from source, so the build has to be
reproducible from their infrastructure first. See
[Installation](/docs/installation/) and [Roadmap](/docs/roadmap/).

## How do I verify an APK?

If the release publishes a SHA-256, compare it:

```sh
sha256sum sonarium-*.apk
```

Then check that the signature matches our release key:

```sh
apksigner verify --print-certs sonarium-*.apk
```

The certificate fingerprint should match across releases:
`c246983b70bf9958620ee8c2c4432d37909bdb63980ef600652831c3ced349d6`.
Building from source skips the trust question entirely.

## Does it work with a VPN or proxy?

Yes. Streams resolve over normal HTTP(S) requests and yt-dlp, and there is no
telemetry endpoint. Routing it through a VPN or a SOCKS/HTTP proxy in an Android
per-app VPN setup is fine.

## What if an artist is blocked in my country?

Sonarium keeps several sources, and a track that the active source cannot
serve falls through to the other streaming sources you have installed. That
covers the common case where one catalogue is missing a creator in your
region but another has it.

If every configured source is blocked, import the album or track as a local
file; local playback never touches a provider. Sonarium does not ship a VPN or
proxy and does not bypass a provider's geo-block by itself, but the app works
normally when you route it through your own VPN or per-app proxy.

## Are plugins and themes safe?

Plugins are store-only on Android, pinned by SHA-256, and reviewed. Community
plugins and themes go through the checked registries in
[sonarium-community-plugins](https://git.cafe/sonariumapp/sonarium-community-plugins)
and
[sonarium-community-themes](https://git.cafe/sonariumapp/sonarium-community-themes),
with GitHub mirrors.
Passing CI is not automatic acceptance. See [Plugins](/docs/plugins/) and
[Themes](/docs/themes/).

## Is Jam open to anyone on my network?

No. Jam pairs each browser with a QR code and a 6-digit code, then requires a
per-device bearer token. You can revoke devices from the QR popover. See
[Sonarium Jam](/docs/sonarium-jam/) and [HTTP API](/docs/api/).

## Why is it called Sonarium if it is based on Nuclear?

Because it is a fork with its own identity, not a reskin of Nuclear's name.
Nuclear is the engine and the upstream we sync from. Sonarium is the Android
product built on it, with its own decisions about security and mobile behavior.
Credit belongs to nukeop and Nuclear contributors.

## Can I build it myself?

Yes. See [Building](/docs/building/).

## Is there a desktop version?

Not yet. A desktop port is in progress, built on the nuclear desktop codebase.
There is no download and no release date.

## Is there an iOS version?

No. Android for now.


## What is the Google developer verification warning?

Starting in 2026/2027 Google will require every developer to submit personal
identity details before an app can run on a certified Android device with Play
Services. Sonarium uses the
[FreeDroidWarn](https://github.com/woheller69/FreeDroidWarn) library to show
that notice once per app version, with links to the alternatives.

The practical options are: use a free Android system without Play Services
(LineageOS, /e/OS, CalyxOS, GrapheneOS), remove Play Services if it is a system
app, or keep installing apps over ADB. A device without Play Services, like
LineageOS, is not subject to the certified-device requirement.
