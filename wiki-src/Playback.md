# Playback

How a track goes from a search result to sound on Android.

## Stream resolution

When a queue item needs to play:

1. If the track was downloaded already, it plays from the local stream server
   over loopback. No network is involved. Downloads win over prefetched or
   cached remote streams.
2. Local files and blob or data URLs play directly.
3. Otherwise the active streaming provider plugin is asked for candidates.
4. Candidates are tried in order. One that fails is dropped and the next is
   tried. If the active source has nothing playable (region block, licensing
   gap or a removed upload), the other installed streaming sources are asked
   before the item errors out.
5. Only one resolution runs at a time. Picking a new track aborts the old
   resolution and cleans up the abandoned item's state.

The next track is prefetched while the current one plays, and cached head
candidates are reused, so next and auto-advance no longer wait for a full
provider round trip. The stream picker shows resolving and error states with
retries, cross-source search and a **Wrong version** action for Monochrome and
other provider plugins.

## Expiry

Stream URLs from YouTube and similar providers are temporary. Two checks decide
whether a candidate is stale:

- If the URL has an `expire` parameter, it is stale once the current time passes
  that timestamp minus a 60-second margin.
- Otherwise, resolution time plus the stream expiry setting, which defaults to
  30 minutes.

Expired candidates are re-resolved instead of replayed.

## Recovery

If playback dies with a 403, a media element error or a fatal HLS error, the
queue item is re-resolved with fresh candidates. The stale candidate list is
thrown away entirely so recovery does not keep hitting the same dead URL. HLS
streams that fail to decode get one in-place recovery attempt before the item
is re-resolved.

## Loopback proxy

Downloaded tracks and provider streams for the WebView engine are served from a
local HTTP proxy on `127.0.0.1`. Its `/stream/`, `/local/` and `/media/` routes
require the random 128-bit per-launch token query parameter returned by the
`stream_server_token` command. The token is compared in constant time, and
persisted local URLs are rebound to the current port and token after a restart.
Release builds block cleartext HTTP for every host except `127.0.0.1` and
`localhost`, exactly for this. Nothing else is allowed cleartext.

Since 1.0.3 the native engine streams Monochrome directly from the provider
(HTTPS, no CORS) instead of through the proxy; that removed the extra hop behind
the FLAC stutter and the long start delay. Strict offline mode disables the
direct native provider path so streams go back through the proxy's checks. HLS
URLs still play directly in the WebView and are not covered by the proxy gate
yet.

## Audio on Android

On Android the native Media3/ExoPlayer path is the default:
`core.playback.nativeAudio` is on by default. The foreground media service owns
audible playback through ExoPlayer: a native queue window (current plus up to
two resolved upcoming tracks) for gapless advance, native audio focus and
transport. The WebView keeps the queue and the UI. Preamp, speed/pitch, EQ,
bass, loudness, ReplayGain and limiter are applied natively; **DSP bypass /
external EQ** neutralises the native chain. Output is non-exclusive Android
audio and the WebView DSP stays bypassed on this path.

With `core.playback.nativeAudio` off (or on non-Android builds) audio plays in
the WebView: one hidden HTML5 `<audio>` element with HLS through hls.js/MSE,
proxied streams through the app's own fMP4 media source pipeline, and local
files directly. The Android media service still owns the media session
(notification, lock screen, widget, transport actions and the noisy pause
mirrored from WebView state), and the WebView DSP is active.

1.0.5 native engine behaviour:

- 15 second minimum / 50 second maximum buffer, 1.5 second start threshold,
  4 second rebuffer threshold, 6 MB target buffer, network wake mode for
  screen-off playback
- a stalled buffer (10 seconds without new buffered data) reports `stalled`
  and the item is re-resolved with a fresh URL
- audio focus pauses for other apps, including ads and videos, and resumes
  after they finish; media keys and lock-screen state stay in sync
- Bluetooth/cast route changes no longer pause through the
  `ACTION_AUDIO_BECOMING_NOISY` broadcast; a move back to a local speaker or a
  USB disconnect pauses cleanly and releases focus
- EQ, bass and loudness effects are created only when active and rebuilt after
  an audio-session change; next/previous keep the current track audible until
  the next source resolves; playback position saves per queue item and restores
  paused after restart, and a live native session is adopted after WebView or
  activity recreation

Upcoming tracks are prefetched (two by 1.0.5) so next, auto-advance and the
native lookahead window can start without waiting for a provider round trip.
Downloads resolve from disk first and prefetch skips them.

Either engine's output is still decoded and mixed by Android (non-exclusive).
There is no bit-perfect claim and no sample-rate negotiation yet. USB DACs are
detected and their route and sample rate are reported.

## Lossless

The built-in Monochrome provider streams lossless FLAC, reported up to 24-bit /
96 kHz. The stream picker shows the bit depth and sample rate reported by the
Monochrome picker response when available (there is no separate FLAC header
probe in 1.0.5). Matching weighs duration and version tags so a remix, live cut
or cover is not chosen over the real track, duplicate recordings are collapsed,
and track pages returned instead of audio are rejected by URL. Signed URLs and
queries are not written to logs. A failed lossless candidate falls through to
the other installed streaming providers.

## yt-dlp

On desktop, provider plugins can resolve through the yt-dlp host the app
exposes. The binary is not shipped inside the app; on first need it is downloaded
from the yt-dlp nightly releases into the app's private data directory and
verified against yt-dlp's published checksums and signing key before use.

Android does not download or update yt-dlp: the built-in YouTube resolver uses
native InnerTube/NewPipe inside the app and `ytdlp_ensure_installed` returns
early. The app still needs internet for streaming and first-run plugin seeding,
and works fine over a VPN or proxy.
