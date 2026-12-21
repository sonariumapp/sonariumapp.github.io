# security model

this fork drops or hardens several things from nuclear. here is the honest
list.

## not a RAT

Sonarium is not a remote access tool. It has no accessibility service, device
admin, overlay windows, screen capture, SMS or contacts access, no remote shell
and no self-updater. The antivirus / Play Protect question, the permission
table and the APK verification steps are in [Trust](/docs/trust/).

## removed

- **telemetry.** There is none here. No analytics or crash reporting libraries
  are in the dependencies.
- **in-app APK installs and self-updater.** The Android build has no
  download-and-install path and no apk installer bridge. Updates come from the
  release page, a store or manual install; the app never downloads and installs
  another APK by itself.
- **desktop servers.** MPD and Discord Rich Presence are never initialized on
  Android.
- **P2P and Spotify sync.** The LAN sync server, its pairing flow and the
  Spotify account handoff are gone.
- **stream verification.** No artist, title or generated author ID is sent to a
  third-party mapping service.
- **SponsorBlock.** The external per-track segment lookup is gone.

## built-in adblocker

The native HTTP layer and the local stream proxy refuse a generated host list
compiled from the ad and privacy lists AdNauseam enables by default (EasyList
and EasyPrivacy), plus explicit ad and AI-widget hosts the lists miss. Only
network host rules are used; path, cosmetic and scriptlet rules do not apply to
a native host filter. Matching is exact or dot-parent, so
`evil-doubleclick.net` is not treated as doubleclick, and blocked requests never
leave the device.

Provider and media hosts are allowlisted because a broad privacy list would
otherwise break their APIs: YouTube, SoundCloud, Spotify, Deezer, Bandcamp,
Discogs, MusicBrainz, Cover Art Archive, ListenBrainz, Last.fm, khinsider,
LRCLIB, Kugou, QQ Music, GitHub, the registries and the app itself. Allow wins
over block.

Sonarium does not reproduce AdNauseam's click simulation. Only the network list
defaults are used. Regenerate the list with `node scripts/update-adblock.mjs`;
the generated file is committed so release builds stay offline and
reproducible.

## stream proxy

The local stream proxy binds `127.0.0.1` only, requires a random 128-bit
per-launch token in the `token` query parameter on every `/stream/`, `/local/`
and `/media/` data route, and refuses non-loopback cleartext upstreams, ad and
tracker hosts, and private or loopback proxy targets. Native HTTP clients also
reject private-network, DNS-rebinding, unsafe redirect and IPv4-mapped or
tunnel targets. Without those checks any local app could use the port as an
SSRF bridge into other loopback services.

The token is handed only to the app WebView through the `stream_server_token`
Tauri command and compared in constant time. Persisted local URLs are rebound to
the current port and token when used. Local files are served separately and are
limited to audio extensions under shared storage; the stream server rejects
non-regular files.

## strict offline

Strict offline mode blocks non-loopback network destinations at the JS HTTP host
as well as the native sync, app API, plugin `api.Http`, native `http_fetch`,
desktop yt-dlp, the Monochrome native bridge, the stream proxy, download
commands and the native service artwork loader. Loopback stays available so
local files, downloads, Jam and MPD keep working. Remote artwork is filtered
across the UI, player bar and media session paths, and local files and
downloads remain playable while strict offline is on.

It is not a complete firewall: raw WebView fetch paths and direct or HLS audio
stream URLs are not covered yet, and view plugin code still runs in the page
realm (logic plugins are in the hardened worker). The privacy dashboard keeps a
local, redacted request log; hosts and paths stay in memory, are never saved,
and query strings are stripped.

## logs and diagnostics

Logs, exported logs and diagnostics redact URLs, query strings, auth headers,
bearer tokens and sensitive key/value pairs. Local diagnostics show crash/ANR
markers from the previous session and recent native playback failures (up to
five), stay on-device and are only shared when you export them.

## media session lyrics

The current track's lyrics are published as MediaSession extras
(`lyrics.lrc`, `lyrics.plain`, `lyrics.offset_ms`) so controllers can sync
them. Any app with media-control or notification-listener access can read
them. They stay in the local session and are never uploaded by Sonarium.

## scoped writes

The WebView downloads things: music and plugin zips. The download command
resolves the target path and refuses anything outside the app's private data
directory. It canonicalizes the parent and checks that it starts with the app
data directory. A compromised UI cannot write into shared storage or overwrite
arbitrary files. Exporting a finished download to your public Downloads folder
goes through the one Android bridge method that uses MediaStore, not raw file
writes.

## encrypted backups

Backups are encrypted locally with Argon2id and AES-256-GCM and contain
settings, playlists, queue, favorites, downloads metadata and history; audio
files, downloads, plugins and existing backups are left out. The passphrase is
never stored, and without it the backup cannot be restored.

Restore checks archive limits, paths and compression ratios, rejects
case-variant skipped folders and entries whose declared size does not match the
archive payload, validates and migrates the SQLite history database before
replacing live files, clears stale WAL/SHM sidecars and swaps the live history
pool safely. After a successful restore the app stops native playback and
position checkpoints, then reloads so in-memory stores cannot overwrite the
restored files. A wrong passphrase or malformed archive is rejected before live
files are touched. Android backup is disabled in the manifest, so app-private
files are not part of the normal Android backup flow.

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

## plugins

Install plugins from the Sonarium marketplace; Android is store-only and
refuses local plugin paths. The registry is verified with a pinned Ed25519
signature, each install or update must carry a version, download URL and
SHA-256, and the app refuses to extract a zip whose hash does not match. Logic
plugins compile on the host and run in a dedicated Web Worker with a hardened
global scope and typed JSON-only RPC; network, DOM, storage, messaging, wasm and
Tauri/Android bridge globals are locked down before plugin code runs. The CSP
has no `unsafe-eval`; it keeps `wasm-unsafe-eval` for esbuild-wasm compilation
and `blob:` for module imports, with `worker-src 'self'`.

Worker-hosted logic plugins cannot register custom views or widgets yet;
view plugin code still runs in the app page realm and can reach the app DOM and
bridge. That is the main remaining plugin isolation gap until phase 3 iframe
isolation. The worker is same-origin, not an OS process sandbox, and has no CPU
or memory quota; CSP and WebView process isolation remain the outer boundary.

Host-enforced permissions cover network scopes, guarded domain hosts
(`history`, `favorites`, `playlists`, `shell`), and global settings behind
`storage` (including cross-plugin namespace isolation). A missing or empty
`permissions` list keeps legacy full access for existing registry plugins;
`["none"]` opts into default deny. Unknown permissions are warnings and grant
nothing. Auto-update is on by default. Themes are schema-validated JSON CSS
vars under `themes/store`; they are not hash- or signature-pinned.

See [Plugins](/docs/plugins/) for the full permissions model.
