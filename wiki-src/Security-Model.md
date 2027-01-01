# Security model

This fork drops or hardens several things from Nuclear. Here is the honest
list.

## Removed

- **Telemetry.** There is none in Nuclear and none here. No analytics or crash
  reporting libraries are in the dependencies.
- **In-app APK installs.** The Android build has no download-and-install path.
  When an update is available, the app opens the release page in your browser
  and you install it yourself.
- **Desktop servers.** MPD and Discord rich presence are compiled out of the
  Android build. The library code is behind cfg gates and never initialized on
  Android. Sonarium Desktop 1.0.0-beta.1 is a separate native GPUI app in
  `sonarium-desktop` and is not part of the Android app tree.
- **P2P and Spotify sync.** Both are removed. The LAN sync server is gone too.

## Stream proxy

The local stream proxy binds `127.0.0.1` only and refuses non-loopback cleartext
upstreams, ad and tracker hosts, and private or loopback proxy targets. Without
that last check any local app could use the port as an SSRF bridge into other
loopback services. Local files are served separately and are limited to audio
extensions under shared storage.

## Media session lyrics

The current track's lyrics are published as MediaSession extras
(`lyrics.lrc`, `lyrics.plain`, `lyrics.offset_ms`) so controllers can sync
them. Any app with media-control or notification-listener access can read
them. They stay in the local session and are never uploaded by Sonarium.

## Scoped writes

The WebView downloads things: music and plugin zips. The download command
resolves the target path and refuses anything outside the app's private data
directory. It canonicalizes the parent and checks that it starts with the app
data directory. A compromised UI cannot write into shared storage or overwrite
arbitrary files. Exporting a finished download to your public Downloads folder
goes through the one Android bridge method that uses MediaStore, not raw file
writes.

## Sonarium Jam

The HTTP remote control server. See [Sonarium Jam](/docs/sonarium-jam/). It is
opt-in and off by default. Every browser pairs with a QR code or 6-digit code
and receives a per-device bearer token. Only SHA-256 hashes of tokens are
stored, pairing is limited to 5 attempts per minute per address, and devices can
be revoked from the QR popover or with `DELETE /api/v1/auth/revoke-all`.

It also filters callers by source IP and host header: private, loopback, and
link-local addresses only, and the host header must be an IP, localhost, or a
private DNS name such as `.lan`, `.local`, `.home`, `.internal`, or
`.localdomain`. A public domain gets a 403.

Pairing is auth, but the transport is still plain HTTP on the LAN, and a hostile
device on the same Wi-Fi can reach the pairing endpoint. Do not enable Jam on
public Wi-Fi.

## Plugins

Install plugins from the marketplace. Each release is pinned with a SHA-256 and
the app refuses to extract a zip whose hash does not match. Themes work the same
way and run as styles and limited React trees.
