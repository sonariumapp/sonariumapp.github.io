# Roadmap

In order of intent, not in order of promises. This is a hobby-scale project,
and things move when they move.

## Native app

The current app is a Tauri WebView UI over a Rust core. The plan is a fully
native Jetpack Compose app that keeps the Nuclear backend: same streaming, same
plugin ideas, same data model. The WebView version is not a detour. It is the
working baseline that defines what the native app has to beat.

Keeping the Nuclear backend also keeps the selective upstream sync relevant. We
take playback, resolver, plugin, and security fixes from Nuclear and skip
desktop-only work in the android app. See
[the upstream sync policy](https://git.cafe/sonariumapp/sonarium/blob/HEAD/docs/upstream-sync-policy.md).

## Desktop

Sonarium Desktop 1.0.0-beta.1 is the first public beta (2027-01-01) of the
separate native GPUI desktop app in `sonarium-desktop`, packaged for Linux
x86_64. It brings the native Wayland/X11 shell with automatic fallback, local
library and artwork, favorites, playlists, queue, history and lyrics,
YouTube/archive.org/Monochrome streaming, downloads and offline mode, 5-band EQ,
preamp, ReplayGain, limiter, crossfade and DSP bypass, plugins and themes, Jam,
MPRIS, Discord Rich Presence and MPD. Packages include AppImage, tarball, deb,
rpm, Flatpak bundle and source, plus the install script, Arch/AUR (VAUR)
recipes, Gentoo/Void/Nix recipes, Homebrew for Linux and macOS, and a macOS app
bundle script. snap is not supported; use unsnap to move to Flatpak.

Still pending on desktop: stable release and stable update channel, signed
desktop artifact, Windows build, Linux/Windows/macOS hardware verification, and
theme/layout polish. See [Desktop](/docs/desktop/).

## Two distributions

The current single release APK will split into two:

- **FOSS build.** No self-update flow. Updates happen through your app source,
  ideally F-Droid, or manual APK installs.
- **GitHub build.** The same app plus a verified self-updater. It checks the
  Releases API, downloads the APK, verifies its SHA-256 against the release
  metadata, then hands the install to the system package installer. No silent
  installs; Android shows you the dialog.

What exists today is between those. The app checks the Releases API for a newer
version and opens the release page in your browser. There is no in-app install
yet.

## Beta releases

Once the distribution split exists, we want a beta channel: builds published
from the main branch more often than stable releases, labelled as beta, and
signed with the same key so a beta can be upgraded in place to stable. This lets
non-builders test fixes without compiling.

## Jam hardening

[Sonarium Jam](/docs/sonarium-jam/) pairs every browser with a revocable device
token. Remaining work is transport hardening: Jam is still plain HTTP on the
LAN. Keep it off on shared Wi-Fi, and revoke devices you no longer use.

## Not planned

- telemetry, ever
- AI features, LLM integrations, chatbots
- app store distribution
