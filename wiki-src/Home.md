# sonarium

sonarium is a mobile and desktop first music player. local files, downloads,
playlists, lyrics, plugins. built on the nuclear backend and api
ecosystem. same idea, rebuilt for phones.

the android app is the current release. local files, downloads, playlists,
lyrics, plugins.

- **android first.** a flat phone ui, a foreground media service and webview
  audio with local eq and replaygain.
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
- **desktop beta.** Sonarium Desktop 1.0.0-beta.1 is the first public beta of
  the separate native GPUI desktop app, packaged for Linux x86_64. snap is not
  supported; use unsnap to migrate to Flatpak.

## start here

- [[installation]] get the apk or install the desktop beta
- [[desktop]] Sonarium Desktop 1.0.0-beta.1 packages, caveats and links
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

Sonarium Desktop 1.0.0-beta.1 is the first public desktop beta (2027-01-01), a
separate native GPUI app for Linux x86_64 with AppImage, tarball, deb, rpm,
Flatpak and source packages, plus Arch/AUR, Gentoo/Void/Nix recipes, Homebrew
and an install script. macOS has a build script and Homebrew formula but is not
hardware-verified here; Windows is not built yet. snap is not supported; use
[unsnap](https://github.com/popey/unsnap) or an active fork to migrate to
Flatpak. see [[desktop]].

## upstream

we track nuclear selectively. see
[docs/upstream-sync-policy.md](https://git.cafe/sonariumapp/sonarium/blob/HEAD/docs/upstream-sync-policy.md)
in the app repo.
