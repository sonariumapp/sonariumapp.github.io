# Desktop

Sonarium for desktop is in progress. It is private for now: not packaged, not
released, and there is no download. There are no desktop screenshots either,
because there is no build to show.

## What it is

A desktop music player built on the Nuclear desktop codebase, wired to the
Sonarium plugin and theme registries. The goal is the same library, queue,
playlists, lyrics and plugins as the Android app, in a layout that uses a
desktop window.

Linux is the first target. Windows follows. macOS is inherited from Nuclear
and is not a focus.

## What is in the tree

- local files, downloads and offline playback
- queue, playlists, favorites, history and lyrics
- Sonarium plugins and themes from the curated registries
- a desktop player bar, a multi-column library and a collapsible queue
- 5 band eq, preamp, replaygain, limiter, crossfade and a bit perfect bypass
- Sonarium Jam remote control, MPRIS media controls and Discord rich presence
- no telemetry, no accounts and no tracking, with the ad and tracker host
  blocklist in the HTTP layer and stream proxy

This is code, not a shipped product. No desktop build has been hardware
verified yet. Linux on Wayland, X11 and Xwayland is the target. Windows with
WebView2, MSI/NSIS and SMTC is the target. macOS is inherited and untested.

## What it is not

- not a public beta and not a stable release
- no working download, package or installer
- no update channel and no signed desktop artifacts
- no release date

`install.sh` on Linux and `install.ps1` on Windows exist for the first release,
but they stop until a public release asset exists.

## Status

The Android app is the current release. Desktop work stays private until the
first build is ready to show. Watch the [roadmap](/docs/roadmap/) and the
[changelog](/changelog/) for the public milestone. There is nothing to
download from this page.
