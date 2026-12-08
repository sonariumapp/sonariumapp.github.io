# Roadmap

In order of intent, not in order of promises. This is a hobby-scale project,
and things move when they move.

## 1.0.0

The next Android release is 1.0.0. It is in progress and has no tag or release
date. See [what is coming in 1.0.0](/docs/whats-coming/) for the release notes.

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

A desktop port is in progress, built on the nuclear desktop codebase. It is not
available yet and there is no release date.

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
