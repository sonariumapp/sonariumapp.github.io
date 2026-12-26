# Playback

How a track goes from a search result to sound on Android.

## stream resolution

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

The resolved audio source travels with candidates and retries so fallback does
not lose the source that resolved. The next track is prefetched while the
current one plays, and cached head candidates are reused, so next and
auto-advance no longer wait for a full provider round trip. The stream picker
shows resolving and error states with retries, cross-source search and a
**Wrong version** action for Monochrome and other provider plugins.

## shuffle modes

Shuffle has four modes: random, balanced, explore and smart.

- **random** ignores play counts and shuffles uniformly.
- **balanced** gives a moderate preference to less-played tracks.
- **explore** strongly favours the least-played tracks.
- **smart** uses the balanced weighting and adds related recommendations to
  the queue while shuffle is active. Your own tracks stay at least two thirds
  of the queue, recommendations are interleaved after every two user tracks,
  recently played tracks move to the back, and same-artist or same-album
  neighbours are avoided when another track can take the slot. Smart Shuffle
  reuses the active discovery provider, then falls back to the personalized
  feed.

The 1.0.6 Discovery variety setting was removed; recommendation providers
receive a fixed variety.

## expiry

Stream URLs from YouTube and similar providers are temporary. Two checks decide
whether a candidate is stale:

- If the URL has an `expire` parameter, it is stale once the current time passes
  that timestamp minus a 60-second margin.
- Otherwise, resolution time plus the stream expiry setting, which defaults to
  30 minutes.

Expired candidates are re-resolved instead of replayed.

## recovery

If playback dies with a 403, a media element error or a fatal HLS error, the
queue item is re-resolved with fresh candidates. The stale candidate list is
thrown away entirely so recovery does not keep hitting the same dead URL. HLS
streams that fail to decode get one in-place recovery attempt before the item
is re-resolved.

The Monochrome Cloudflare playback check has a per-attempt watchdog, retries
stalled loads and shows **Try again** / **Cancel** instead of spinning forever.
HTTP errors and renderer crashes also close it cleanly.

## loopback proxy

Downloaded tracks and provider streams for the WebView engine are served from a
local HTTP proxy on `127.0.0.1`. Its `/stream/`, `/local/` and `/media/` routes
require the random 128-bit per-launch token query parameter returned by the
`stream_server_token` command. The token is compared in constant time, and
persisted local URLs are rebound to the current port and token after a restart.
The local stream server rejects non-regular files. Strict googlevideo Range
responses are fetched in bounded 256 KiB chunks and the proxy validates the
upstream range start offset and total length. Release builds block cleartext
HTTP for every host except `127.0.0.1` and `localhost`, exactly for this.
Nothing else is allowed cleartext.

Since 1.0.3 the native engine streams Monochrome directly from the provider
(HTTPS, no CORS) instead of through the proxy; that removed the extra hop behind
the FLAC stutter and the long start delay. Strict offline mode disables the
direct native provider path so streams go back through the proxy's checks. HLS
URLs still play directly in the WebView and are not covered by the proxy gate
yet.

## audio on Android

On Android the native Media3/ExoPlayer path is the default:
`core.playback.nativeAudio` is on by default. The foreground media service owns
audible playback through ExoPlayer: a native queue window (current plus up to
two resolved upcoming tracks) for gapless advance, native audio focus and
transport. The WebView keeps the queue and the UI. Preamp, speed/pitch, EQ,
bass, loudness, ReplayGain and limiter are applied natively; **DSP bypass /
external EQ** neutralises the native chain. Output is non-exclusive Android
audio by default and the WebView DSP stays bypassed on this path.

With `core.playback.nativeAudio` off audio plays in the WebView: one hidden
HTML5 `<audio>` element with HLS through hls.js/MSE, proxied streams through
the app's own fMP4 media source pipeline, and local files directly. The Android
media service still owns the media session (notification, lock screen, widget,
transport actions and the noisy pause mirrored from WebView state), and the
WebView DSP is active.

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

1.0.6 additions:

- playback restore covers the native queue and activity/process recreation more
  completely; saved position and session state restore paused without starting
  playback on their own. Full native/WebView state restore across process death
  remains pending.
- Bluetooth route changes no longer republish USB status or reapply playback
  parameters, removing a pause/start delay when Bluetooth audio connects.
- audio output changes re-evaluate USB routes; the diagnostics report output
  path, exclusive format, sample-rate match and fallback reason.

1.0.8 additions:

- the active provider's candidate lookup times out after 15 seconds and falls
  back to other installed streaming providers; recovery keeps the current item
  and pending re-invalidations instead of dropping them, and clears stale source
  state on failure.
- pausing while a stream resolves cancels the in-flight resolution and clears the
  item's loading state. Clearing a source or stopping clears native PLAYING and
  mirror state, the foreground notification and the wake lock instead of leaving
  a phantom media session.
- an already-loaded source is kept across queue re-renders, native window
  resyncs do not reapply a saved start position, and explicit streaming provider
  choices persist across restarts and metadata-provider pairing.
- native Media3 validates playback URLs before queueing (loopback proxy routes
  on ports 9100-9109 or public HTTPS), parses queues off the main looper, applies
  a pending seek after startup, reports HTTP response details on native errors,
  treats a user-stop focus loss as a user pause, and guards cleanup after
  destroy.
- YouTube probes request a range past 1 MiB with the client User-Agent and
  reject redirects or capped URLs; InnerTube retries with a fresh visitor
  session; the stream proxy fetches strict googlevideo responses in bounded
  256 KiB chunks. Candidate matching prefers studio versions over remix, live,
  cover and music video matches, and the Monochrome challenge timeout is 20
  seconds with faster per-attempt timers.

Upcoming tracks are prefetched (two by 1.0.5) so next, auto-advance and the
native lookahead window can start without waiting for a provider round trip.
Downloads resolve from disk first, prefetch skips them, and downloads check
free space before saving.

### exclusive USB output (opt-in, Android 14+)

`core.playback.usbExclusive` is off by default and surfaced in the DSP panel
when a USB DAC is connected; `core.playback.usbPreferredDevice` picks the DAC.
Media3 still decodes the track, and its audio sink uses a Sonarium `AudioTrack`
provider:

- the `AudioTrack` is pinned with `setPreferredDevice` to the selected USB
  output (preferred id if still connected, else the first USB output);
- on API 34+ the decoded PCM format must match a mixer format the DAC
  advertises through `AudioManager.getSupportedMixerAttributes`; Sonarium
  requests `AudioMixerAttributes` with `MIXER_BEHAVIOR_BIT_PERFECT` for that
  sample rate, PCM encoding and channel layout, then verifies it with
  `getPreferredMixerAttributes`;
- the created `AudioTrack` must report the same sample rate;
- while the exclusive path is active, Sonarium's native DSP effects,
  ReplayGain, preamp and speed changes are neutralised;
- any unsupported case (off, no USB DAC, API below 34, no matching mixer
  format, rejected attributes or device pin, sample-rate mismatch,
  offload/tunnel, DSD source) falls back to Media3's default `AudioTrack` /
  Android mixer path and reports a fallback reason in diagnostics;
- USB hotplug re-evaluates the route.

This is not a custom UAPP-style USB host driver; it still uses Android
`AudioTrack` and AudioFlinger and cannot bypass an OS/HAL that ignores the
request. No DAC hardware verification has run yet; the policy and
format/fallback logic have JVM unit tests. DSD/DSF/DFF is not supported and
DoP is not implemented.

### Bluetooth and LDAC diagnostics

Diagnostics use the routed AudioTrack (with Bluetooth A2DP/SCO/LE Audio and
USB fallback) to report the active device, Bluetooth profile and
device-supported sample rates, such as 96 kHz on an LDAC-capable headset.
Android keeps ownership of codec and LDAC negotiation, and the output remains
the non-exclusive Android mixer path. Sonarium does not force LDAC mode and
never claims bit-perfect Bluetooth output. The noisy-route check also uses the
routed AudioTrack so a connected-but-inactive Bluetooth device does not mask a
move back to the speaker.

### output limits

By default either engine's output is decoded and mixed by Android
(non-exclusive) and there is no bit-perfect claim. The opt-in exclusive USB
path only uses the decoded PCM rate; it does not switch to arbitrary rates
beyond that. `sampleRate` in diagnostics is the system output property, while
exclusive diagnostics report the actual `AudioTrack` rate and whether it
matched the requested decoded rate. USB DACs are detected and reported with
their route and sample rate.

## lossless

The built-in Monochrome provider streams lossless FLAC, reported up to 24-bit /
96 kHz. The stream picker shows the bit depth and sample rate reported by the
Monochrome picker response when available (there is no separate FLAC header
probe). Matching weighs duration and version tags so a remix, live cut or cover
is not chosen over the real track, duplicate recordings are collapsed, and
track pages returned instead of audio are rejected by URL. Signed URLs and
queries are not written to logs. A failed lossless candidate falls through to
the other installed streaming providers.

## youtube resolution

Sonarium does not download, install or update a yt-dlp binary. The Kotlin
NewPipe plugin is the primary YouTube path, with an in-process InnerTube and
Piped fallback inside the Rust host when the plugin cannot handle a video (live
streams, age restrictions, extractor regressions). The app still needs internet
for streaming and first-run plugin seeding, and works fine over a VPN or proxy.
