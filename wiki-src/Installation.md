# Installation

Sonarium ships as a signed APK for Android. There is no Play Store listing and
no account to sign into.

## Direct download

The newest signed APK is always at [/download/](/download/). That page points
at the current release and falls back between GitCafe and GitHub, so it does not
go stale between builds.

You can also browse
[GitCafe Releases](https://git.cafe/sonariumapp/sonarium/releases) or the
[GitHub mirror](https://github.com/sonariumapp/sonarium/releases) directly.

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

## Supported Android

Android 8.1 (API 27) is the floor. The APK is compiled with `minSdk 27` and the
Oreo paths (notification channel, foreground service start, legacy storage
export) are guarded in code. There is no Oreo hardware in the test lab, so
treat Android 8.1 as built-and-audited but not device-proven; a report from an
8.1 device is welcome. Android 9 through 17 are expected to work; the current
test phone runs Android 17.

Keep Android System WebView updated. The UI uses modern CSS (`oklch`,
`color-mix`, `dvh`, `:has`) and needs Chromium 111 or newer in the WebView.
Older WebViews will render wrong colours or refuse some layouts.

## Upgrading from the early betas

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
Sonarium in Komi Store to get the same signed APK. No special account is
needed.

## HoloMarket

Not listed yet. Tagged releases are submitted to
[HoloMarket](https://neotica.id/holomarket) after verification and require
owner moderation. Once accepted, the listing will use the same signed release
APK. Sonarium requires Android 8.1 (API 27).

## F-Droid

Not available yet. F-Droid builds every package from source, so the build has
to be reproducible on their infrastructure first. There is no date promised.

## Platforms

- **GrapheneOS:** works. Use the usual "install unknown apps" permission per
  app. No accessibility service or exotic permissions needed.
- **LineageOS:** works. Nothing special required. MicroG is irrelevant because
  Sonarium uses no Google services.
- **Waydroid:** expected to work, but treat it as untested and unsupported
  until someone reports otherwise.
- **Desktop:** not available or published. Desktop builds stay private and
  there is no release date.

## First run

Internet is only needed for streaming, lyrics, artwork, plugin and theme
registry checks, and first-run plugin and helper downloads. There is no update
check and no self-updater. Local files and downloads work offline. With network
available, the app seeds its default plugin stack on first launch on Android
(YouTube, SoundCloud, metadata, artwork and dashboard plugins). Android uses its built-in native YouTube resolver; no separate yt-dlp helper is downloaded on Android. See
[Playback](/docs/playback/).
