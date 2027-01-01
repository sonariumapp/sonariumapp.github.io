# Installation

Sonarium ships as a signed APK for Android and, in beta, as native packages for
Linux x86_64 in the separate Sonarium Desktop app. There is no Play Store
listing and no account to sign into.

## Direct download

The newest signed APK and the Sonarium Desktop beta assets are always at
[/download/](/download/). That page points at the current Android release,
falls back between GitCafe and GitHub, and lists the desktop packages with their
SHA-256 hashes.

You can also browse
[GitCafe Releases](https://git.cafe/sonariumapp/sonarium/releases) or the
[GitHub mirror](https://github.com/sonariumapp/sonarium/releases) directly for
Android, and
[sonarium-desktop releases](https://github.com/sonariumapp/sonarium-desktop/releases)
for desktop.

1. Download the APK.
2. Open it. Android asks once whether your browser or file manager may install
   apps. Grant that permission.
3. Install.

Release builds ship arm64-v8a and armeabi-v7a and are signed with the Sonarium
release key. If you installed an early beta signed with a different key,
uninstall it once before upgrading.

Some file managers refuse the download when the browser renames it. Rename the
file so it ends in `.apk` and try again.

You can verify the download first. See [the FAQ](/docs/faq/).

## Obtainium

Add `https://github.com/sonariumapp/sonarium` in
[Obtainium](https://obtainium.imranr.dev/). It tracks the newest signed APK
from GitHub Releases and updates it in place. If a build is published as a
pre-release, enable "include prereleases".

With Obtainium or the direct APK there is no account and no Play Store.

## F-Droid

Not available yet. F-Droid builds every package from source, so the build has
to be reproducible on their infrastructure first. There is no date promised.

## Desktop beta

Sonarium Desktop 1.0.0-beta.1 is the first public beta of the native GPUI
player. It is a separate app from the Android player in
[sonariumapp/sonarium-desktop](https://github.com/sonariumapp/sonarium-desktop).
Linux x86_64 is the packaged target. See the [desktop page](/docs/desktop/) for
the full package and caveat list.

The release page is
[sonarium-desktop v1.0.0-beta.1](https://github.com/sonariumapp/sonarium-desktop/releases/tag/v1.0.0-beta.1)
with checksums in `SHA256SUMS.txt`.

### install script

```sh
SONARIUM_VERSION=1.0.0-beta.1 sh -c 'curl -fsSL https://raw.githubusercontent.com/sonariumapp/sonarium-desktop/main/install.sh | sh'
```

The script installs the AppImage to `~/.local/bin/sonarium`, verifies
`SHA256SUMS.txt` when present and writes the desktop entry and icon. Without
`SONARIUM_VERSION`, it follows the latest release.

### packages

- **AppImage, tarball, deb, rpm, Flatpak:** direct assets on the release page,
  also listed at [/download/](/download/). The Flatpak bundle can be installed
  directly, or use `flatpak install flathub com.sonarium.desktop` once the
  Flathub update is merged.
- **Arch/AUR:** `sonarium-desktop-bin` (prebuilt tarball) and
  `sonarium-desktop` (built from source); recipes are in `aur/`. If AUR is
  unreachable, [VAUR](https://github.com/bflycomputer/vaur) works as a verified
  drop-in.
- **Gentoo, Void, Nix:** recipes in `packaging/gentoo/`, `packaging/void/`,
  `packaging/nix/` and the `flake.nix` output `sonarium-desktop`.
- **Homebrew (Linux and macOS):**
  `brew tap sonariumapp/tap && brew install sonarium`. Linux uses the prebuilt
  tarball; macOS builds from source with Rust.
- **macOS:** `packaging/macos/build-macos.sh` builds `Sonarium.app`, `.zip` and
  `.dmg` on macOS (requires Xcode CLT and Rust); not hardware-verified in this
  release.
- **Windows:** not built yet.
- **snap:** not supported. To migrate off snap to Flatpak, use
  [unsnap](https://github.com/popey/unsnap) or an active fork
  ([ptrlow1/unsnap](https://github.com/ptrlow1/unsnap),
  [robje/unsnap](https://github.com/robje/unsnap)).

Beta caveats: this is a beta with no stable update channel or signed desktop
artifact yet; Monochrome streaming may need a configured session and falls back
to YouTube once; some theme and layout polish issues remain.

## Platforms

- **GrapheneOS:** works. Use the usual "install unknown apps" permission.
- **LineageOS:** works. MicroG is irrelevant because Sonarium uses no Google
  services.
- **Waydroid:** expected to work, but treat it as untested until someone
  reports otherwise.
- **Desktop:** Sonarium Desktop 1.0.0-beta.1 is a public beta for Linux x86_64
  in the separate `sonarium-desktop` app.

## First run

Internet is only needed for streaming, lyrics, artwork, plugin and theme
registry checks, and update checks. Local files work offline. On the first
streaming request the app fetches its yt-dlp helper into private storage. See
[Playback](/docs/playback/).
