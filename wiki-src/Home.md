# sonarium

sonarium is an android music player built on the nuclear backend and api
ecosystem. same idea, rebuilt for phones.

a mobile first music player for android. local files, downloads, playlists,
lyrics, plugins.

- **android first.** a flat phone ui, a foreground media service and webview
  audio with local eq and replaygain.
- **your music.** local files, offline downloads, playlists, lyrics and
  plugins. scan music already on the phone.
- **plugins and themes.** store-only installs on android, hash-pinned and
  reviewed. community submissions go through the curated registries.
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

beta.8 is the current development line: themes and plugin styles render
correctly, local files survive restarts, the phone library can be scanned, and
jam uses paired devices. apk releases are on
[gitcafe](https://git.cafe/sonariumapp/sonarium/releases), mirrored on
[github](https://github.com/sonariumapp/sonarium/releases). no f-droid yet.

## upstream

we track nuclear selectively. see
[docs/upstream-sync-policy.md](https://git.cafe/sonariumapp/sonarium/blob/HEAD/docs/upstream-sync-policy.md)
in the app repo.
