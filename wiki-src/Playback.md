# Playback

## Stream resolution

When a queue item needs to play:

1. If the track was downloaded already, it plays from the local stream server
   over loopback. No network is involved.
2. Local files and blob or data URLs play directly.
3. Otherwise the active streaming provider plugin is asked for candidates.
4. Candidates are tried in order. One that fails is dropped and the next is
   tried. If the active source has nothing playable (region block, licensing
   gap or a removed upload), the other installed streaming sources are asked
   before the item errors out.
5. Only one resolution runs at a time. Picking a new track aborts the old
   resolution and cleans up the abandoned item's state.

## Expiry

Stream URLs from YouTube and similar providers are temporary. Two checks decide
whether a candidate is stale:

- If the URL has an `expire` parameter, it is stale once the current time passes
  that timestamp minus a 60-second margin.
- Otherwise, resolution time plus the stream expiry setting, which defaults to
  30 minutes.

Expired candidates are re-resolved instead of replayed.

## Recovery

If playback dies with a 403 or a media element error, the queue item is
re-resolved with fresh candidates. The stale candidate list is thrown away
entirely so recovery does not keep hitting the same dead URL.

## Audio on Android

By default, audio decodes in the WebView `<audio>` element. A foreground Media3
service mirrors the session for the lock screen, notification, Bluetooth and
headset controls, and the widget.

`core.playback.nativeAudio` (off by default) switches audible playback to an
ExoPlayer inside that service. It removes the WebView decode step but skips the
WebView DSP, and it plays one item at a time. Making it the default is the 1.0.0
audio workstream.

## yt-dlp

Provider plugins can resolve through the yt-dlp host the app exposes. The binary
is not shipped inside the APK. On first need it is downloaded from the yt-dlp
nightly releases into the app's private data directory and verified against
yt-dlp's published checksums and signing key before use. It re-checks on later
launches and updates when needed.

This is why the app needs internet even for things that might seem local, and
why it works fine over a VPN or proxy.
