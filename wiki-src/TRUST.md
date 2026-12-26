# Trust, antivirus warnings and "is this a RAT?"

Short answer: no. Sonarium is an AGPL music player, not a remote access tool.
This page explains what it does, what it does not do, and how to check the APK
yourself instead of trusting a warning dialog.

## why people ask

Sonarium is not on the Play Store yet. Android therefore treats the APK as an
unknown app, and Play Protect shows the same "unsafe app blocked" or "app
scanned" prompt it shows for every sideloaded build, including F-Droid apps. An
antivirus can also flag a self-signed, sideloaded player because it packs a
WebView, a native media service, an adblock host list and a plugin loader.
Those are heuristics, not evidence of a RAT.

A real RAT needs things Sonarium does not have: accessibility service access,
device admin, overlay windows, SMS or call access, contacts, location, screen
capture, or a remote command server. The manifest below does not ask for any of
them.

## what Sonarium is

- A fork of Nuclear, AGPL 3.0, with the source public:
  <https://github.com/sonariumapp/sonarium>
- Local-first: local files, downloads, lyrics and the queue work offline.
- No accounts, no telemetry, no analytics, no crash reporting, no ads.
- No self-updater. The app never downloads and installs another APK.

## permissions and why

| Permission | Why |
| --- | --- |
| Internet | Search, stream and fetch artwork/lyrics from the providers you choose. |
| Wake lock | Keep playback alive with the screen off. |
| Foreground service (media playback) | The media notification and lock-screen controls. |
| Notifications | The playback notification on Android 13+. |
| Read media audio | Only when you scan local music. |
| Ignore battery optimizations | Optional prompt so Android does not freeze playback. |
| Vibrate | Optional haptics. |

It does not request location, camera, microphone, contacts, SMS, call log,
accessibility, device admin, overlay, or "install unknown apps".

## where the network goes

- Music providers and metadata sources you select (Spotify, YouTube, SoundCloud,
  Monochrome, archive.org, Deezer and the like).
- The public plugin and theme registries on GitHub/GitCafe.
- Nowhere else. There is no Sonarium account backend and no analytics endpoint.

The privacy dashboard keeps a local, redacted request log. Strict offline mode
blocks non-loopback requests at the JS HTTP host, plugin, app API, native HTTP,
stream proxy, YouTube resolver commands, download commands and native artwork
loader boundaries. Loopback is still allowed. Direct native audio URLs are
skipped in strict offline mode so the loopback proxy and its policy checks stay
in the path, and remote artwork is filtered across the UI, player bar and media
session. Lyrics translation is blocked before any request in strict offline
mode. Logs, exported logs and diagnostics redact URLs, query strings, auth
headers, bearer tokens and sensitive fields; local diagnostics stay on-device
unless you share them.

## the APK you download

- Built from the tagged source and signed with the Sonarium release key
  (`CN=Sonarium Release`, SHA-256
  `c246983b70bf9958620ee8c2c4432d37909bdb63980ef600652831c3ced349d6`).
- Every release publishes the APK SHA-256 and a `release-manifest.json`.
- GitHub releases also carry a build provenance attestation.
- The release workflow refuses a debug signer, a missing ABI, a version
  mismatch or a failed APK size/trimming check.

Check it (substitute the version you downloaded, for example `1.0.7`):

```bash
sha256sum sonarium-*.apk
apksigner verify --print-certs sonarium-*.apk
```

Compare the hash with the release page and the certificate with the fingerprint
above. If they do not match, do not install it.

## google developer verification

Android apps on certified devices with Play Services will require developer
identity verification from 2026/2027. Sonarium is a FOSS/sideloaded app and
uses the [FreeDroidWarn](https://github.com/woheller69/FreeDroidWarn) notice to
explain this once per version. The app continues to work on LineageOS, /e/OS,
CalyxOS, GrapheneOS and any device without Play Services, and it can always be
installed over ADB.

## if an antivirus still complains

1. Compare the hash with the release page; a modified APK is the real risk.
2. Check the signer certificate, not only the file name.
3. Build from source if you want zero trust in binaries:
   see [Building](/docs/building/).
4. Report the exact vendor, version and detection name so it can be submitted
   as a false positive; do not install from a mirror that does not publish a
   hash.

## what we do not do

- No remote shell, no screen streaming, no keylogging, no background SMS.
- No hidden second APK, no dynamic code download outside curated plugins.
- Logic plugins are SHA-256 pinned, compiled on the host and run in a
  restricted Web Worker with host-enforced capabilities and typed JSON-only
  RPC; the registry check fails closed, installs validate manifest id/version
  and stay inside app data, and the CSP has no `unsafe-eval`. View plugins
  still render in the app page and are not iframe-isolated yet; the same-realm
  worker still has prototype/dynamic-import escape limits, so install only
  plugins you trust.
- No desktop services or packaging code remain in the app tree.
- No "anti-theft" or device-admin features.

If you find behaviour that contradicts this page, that is a security bug.
Report it through the security policy in the repository root.
