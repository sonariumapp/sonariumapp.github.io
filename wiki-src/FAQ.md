# FAQ

## Is Sonarium free?

Yes. Sonarium is free, open source.

## Does it track me?

No. There is no telemetry, analytics, crash reporting, or account endpoint.

Network requests go only to the providers and plugins you enable: searches,
streams, lyrics, artwork, plugin and theme registry checks, and update checks.
The built-in host blocklist drops known ad and tracker hosts. Listening history
and stats stay on the device.

## Why does it need internet?

Because it is a streaming player. The app talks to the Nuclear-related metadata
and streaming APIs to search, resolve stream URLs, fetch lyrics, and check for
updates. The yt-dlp helper binary is downloaded once. Local files work offline.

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

The certificate fingerprint should match across releases. Building from source
skips the trust question entirely.

## Does it work with a VPN or proxy?

Yes. Streams resolve over normal HTTP(S) requests and yt-dlp, and there is no
telemetry endpoint. Routing it through a VPN or a SOCKS/HTTP proxy in an Android
per-app VPN setup is fine.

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

## Is there an iOS version?

No. The mobile app is Android only.
