# Installation

Sonarium ships as a signed APK for Android and, in beta, as native packages for
Linux x86_64 in the separate Sonarium Desktop app. There is no Play Store
listing and no account to sign into.

## direct download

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

Release builds ship a universal APK with `arm64-v8a` and `armeabi-v7a` and are
signed with the Sonarium release key. If you installed an early beta signed
with a different key, uninstall it once before upgrading.

Some file managers refuse the download when the browser renames it. Rename the
file so it ends in `.apk` and try again.

You can verify the download first. See [the FAQ](/docs/faq/) and
[the trust notes](/docs/trust/).

## supported Android

Android 8.1 (API 27) is the floor. The APK is compiled with `minSdk 27` and the
Oreo paths (notification channel, foreground service start, legacy storage
export) are guarded in code. There is no Oreo hardware in the test lab, so
treat Android 8.1 as built-and-audited but not device-proven; a report from an
8.1 device is welcome. Android 9 through 17 are expected to work; the current
test phone runs Android 17.

Keep Android System WebView updated. The UI uses modern CSS (`oklch`,
`color-mix`, `dvh`, `:has`) and needs Chromium 111 or newer in the WebView.
Older WebViews will render wrong colours or refuse some layouts.

## upgrading from the early betas

beta.1 was signed with an Android debug key and beta.2 was unsigned. From
beta.3 on, every release is signed with the Sonarium release key. Android sees
that as a different app than beta.1, so uninstall beta.1 first, then install
beta.3. After that, every future release upgrades in place with no uninstall.

## Obtainium

Add `https://github.com/sonariumapp/sonarium` in
[Obtainium](https://obtainium.imranr.dev/). It tracks the newest signed APK
from GitHub Releases and updates it in place. If a build is published as a
pre-release, enable "include prereleases".

With Obtainium or the direct APK there is no account and no Play Store.

## Komi Store

[Komi Store](https://komistore.app/) automatically indexes public GitHub
repositories that publish releases. Sonarium's GitHub repo is
[sonariumapp/sonarium](https://github.com/sonariumapp/sonarium), so search
Sonarium in Komi Store or add the repository to get the same signed APK. The
release workflow also asks Komi Store to refresh its index after release
verification succeeds. No special account is needed.

Komi Store serves the same signed release APK from GitHub, so it shares the
signing lineage and updates install over GitHub, GitCafe and Obtainium builds
without uninstalling.

## HoloMarket

Not listed yet. Verified tagged releases are submitted to
[HoloMarket](https://neotica.id/holomarket)'s moderation queue after
verification and require owner approval before they appear. The same signed
release APK is uploaded, so once accepted it updates over GitHub/GitCafe builds
without uninstalling. Sonarium requires Android 8.1 (API 27). HoloMarket is a
third-party store; Sonarium has no account integration with it.

## F-Droid

Not available yet, and nothing has been submitted or built. A recipe is
prepared in the app repository, but no date is promised. F-Droid builds every
package from source and signs with its own key, so its APK would be a separate
install lineage from the release APK; switching would require uninstalling and
reinstalling. Byte-identical reproducible builds are not achieved or verified
yet.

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

## platforms

- **GrapheneOS:** works. Use the usual "install unknown apps" permission per
  app. No accessibility service or exotic permissions needed.
- **LineageOS:** works. Nothing special required. MicroG is irrelevant because
  Sonarium uses no Google services.
- **Waydroid:** expected to work, but treat it as untested and unsupported
  until someone reports otherwise.
- **Desktop:** Sonarium Desktop 1.0.0-beta.1 is a public beta for Linux x86_64
  in the separate `sonarium-desktop` app. Desktop-only services, packaging and
  window code were removed from the Android tree in 1.0.8.

## first run

Internet is only needed for streaming, lyrics, artwork, plugin and theme
registry checks, and first-run plugin downloads. There is no update check and no
self-updater. Local files and downloads work offline. With network available,
the app seeds its default plugin stack on first launch on Android (YouTube,
SoundCloud, metadata, artwork and dashboard plugins). Sonarium does not
download or install yt-dlp; Android uses its built-in native YouTube resolver.
See [Playback](/docs/playback/).
