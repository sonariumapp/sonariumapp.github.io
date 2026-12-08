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

## Platforms

- **GrapheneOS:** works. Use the usual "install unknown apps" permission.
- **LineageOS:** works. MicroG is irrelevant because Sonarium uses no Google
  services.
- **Waydroid:** expected to work, but treat it as untested until someone
  reports otherwise.
- **Desktop:** not available yet. A port is in progress.

## First run

Internet is only needed for streaming, lyrics, artwork, plugin and theme
registry checks, and update checks. Local files work offline. On the first
streaming request the app fetches its yt-dlp helper into private storage. See
[Playback](/docs/playback/).
