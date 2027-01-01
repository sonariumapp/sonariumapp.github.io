# Desktop

Sonarium Desktop is the native GPUI player for Linux, in its first public beta.
It is a separate app from the Android player and lives in
[sonariumapp/sonarium-desktop](https://github.com/sonariumapp/sonarium-desktop).
There is no stable desktop release yet.

## 1.0.0-beta.1

Released 2027-01-01 as a prerelease. Linux x86_64 is the packaged target.

- native GPUI Linux shell on Wayland and X11/XWayland, with automatic fallback
- local library and artwork, favorites, playlists, queue, history and lyrics
- streaming providers (YouTube, archive.org, Monochrome), downloads and offline
  mode
- 5-band EQ, preamp, ReplayGain, limiter, crossfade and DSP bypass
- Sonarium plugins and themes, Jam remote control, MPRIS, Discord Rich
  Presence and MPD
- no telemetry, no accounts, no tracking; adblock hosts in the HTTP layer and
  stream proxy

## downloads and packages

The release page is
[sonariumapp/sonarium-desktop v1.0.0-beta.1](https://github.com/sonariumapp/sonarium-desktop/releases/tag/v1.0.0-beta.1).
Direct links for every asset and its SHA-256 are at [/download/](/download/).
Checksums are also published in `SHA256SUMS.txt` on the release.

- `Sonarium-1.0.0-beta.1-linux-x86_64.AppImage` - portable AppImage, also
  installed by `install.sh`
- `Sonarium-1.0.0-beta.1-linux-x86_64.tar.gz` - portable tarball with the
  binary, desktop entry, metainfo and license
- `sonarium_1.0.0.beta.1_amd64.deb` - Debian/Ubuntu package
- `sonarium-1.0.0.beta.1-1.x86_64.rpm` - Fedora/openSUSE package
- `Sonarium-1.0.0-beta.1-linux-x86_64.flatpak` - Flatpak bundle, or
  `flatpak install flathub com.sonarium.desktop` once the Flathub update is
  merged
- `sonarium-desktop-1.0.0-beta.1.tar.gz` - source tarball

### install script

```sh
SONARIUM_VERSION=1.0.0-beta.1 sh -c 'curl -fsSL https://raw.githubusercontent.com/sonariumapp/sonarium-desktop/main/install.sh | sh'
```

Without `SONARIUM_VERSION`, the script follows the latest release. The script
installs the AppImage to `~/.local/bin/sonarium`, verifies `SHA256SUMS.txt`
when present and writes the `com.sonarium.desktop.desktop` entry and icon.

### distro and package manager recipes

- **Arch/AUR:** `sonarium-desktop-bin` (prebuilt tarball) and
  `sonarium-desktop` (built from source); recipes are in `aur/`. If AUR is
  unreachable, [VAUR](https://github.com/bflycomputer/vaur) is a verified AUR
  replacement and works as a drop-in.
- **Gentoo, Void, Nix:** recipes are in `packaging/gentoo/`,
  `packaging/void/`, `packaging/nix/` and the `flake.nix` output
  `sonarium-desktop`.
- **Homebrew (Linux and macOS):**
  `brew tap sonariumapp/tap && brew install sonarium`. Linux uses the prebuilt
  tarball; macOS builds from source with Rust.
- **macOS:** `packaging/macos/build-macos.sh` builds `Sonarium.app`, `.zip` and
  `.dmg` on macOS (requires Xcode CLT and Rust). Not hardware-verified in this
  release.
- **Windows:** not built yet.
- **snap:** not supported. To migrate off snap to Flatpak, use
  [unsnap](https://github.com/popey/unsnap) or an active fork with the updated
  snap-to-Flatpak list
  ([ptrlow1/unsnap](https://github.com/ptrlow1/unsnap),
  [robje/unsnap](https://github.com/robje/unsnap)).

## beta caveats

- Linux x86_64 is the packaged target for this release; macOS build script and
  Homebrew formula are included but not hardware-verified here, and Windows is
  not built yet.
- this is a beta, not a stable release: there is no stable update channel or
  signed desktop artifact yet.
- Monochrome streaming can require a configured session and falls back to
  YouTube once when Monochrome fails; the session and fallback settings are
  still rough.
- some theme and layout polish issues remain in the native shell.

Report installer, packaging and player issues at
[sonariumapp/sonarium-desktop/issues](https://github.com/sonariumapp/sonarium-desktop/issues)
with your distro, session (Wayland/X11), package type and app version.
Release notes are in
[`docs/releases/1.0.0-beta.1.md`](https://github.com/sonariumapp/sonarium-desktop/blob/main/docs/releases/1.0.0-beta.1.md).

See also [Installation](/docs/installation/#desktop-beta) for Android and
desktop setup.
