# sonarium

sonarium is an android-first music player with native audio and lossless
flac streaming. local files, downloads, playlists, lyrics and plugins, built
on the nuclear backend and api ecosystem.

the android app is the current release. local files, downloads, playlists,
lyrics, plugins.

- **native audio and lossless.** a media3/exoplayer engine with a gapless
  queue window and native audio focus, plus monochrome flac up to 24-bit /
  96 khz with the real depth and rate in the stream picker.
- **your music.** local files, offline downloads, playlists, lyrics and
  plugins. scan music already on the phone.
- **plugins and themes.** store-only installs on android, reviewed before they
  reach the curated registries.
- **nuclear backend.** uses the nuclear backend and api packages. no unrelated
  third-party services.
- **private by default.** no telemetry, no tracking, no accounts, no google
  play. a small host blocklist drops known ad and tracker requests.
- **hardened.** no in-app apk sideloading, no p2p or spotify sync server,
  scoped file access, and jam pairing with revocable tokens.

## start here

- [[installation]] get the apk
- [[building]] build it yourself
- [[plugins]] install plugins or write your own
- [[themes]] curated themes and the community route
- [[sonarium-jam]] control the player from a browser
- [[api]] the jam http api
- [[playback]] stream resolution and playback
- [[security-model]] what we removed and why
- [[roadmap]] where this goes next
- [[faq]]

## status

beta.10 is the current release: a design pass on the dense mobile screens,
download integrity, plugin icons, dual-ABI apks and an experimental native
Media3 engine. new installs start with the default plugin stack: monochrome,
soundcloud and youtube for sound, spotify metadata with apple artwork, and the
deezer dashboard. apk releases are on
[gitcafe](https://git.cafe/sonariumapp/sonarium/releases), mirrored on
[github](https://github.com/sonariumapp/sonarium/releases). no f-droid yet.

a desktop port is in progress, built on the nuclear desktop codebase. it is not
available yet and there is no release date.

## upstream

we track nuclear selectively. see
[docs/upstream-sync-policy.md](https://git.cafe/sonariumapp/sonarium/blob/HEAD/docs/upstream-sync-policy.md)
in the app repo.
