# faq

short answers to the common questions.

## is sonarium free?

yes. sonarium is free, open source, and licensed under agpl-3.0-only.

## does it track me?

no. there is no telemetry, analytics, crash reporting or account endpoint.

network requests go only to the providers and plugins you enable: searches,
streams, lyrics, artwork, plugin and theme registry checks and update checks.
the built-in host blocklist drops known ad and tracker hosts. listening history
and stats stay on the device.

## why does it need internet?

because it is a streaming player. the app talks to the nuclear-related metadata
and streaming apis to search, resolve stream urls, fetch lyrics and check for
updates. the yt-dlp helper binary is downloaded once. local files work offline.

## will it be on f-droid?

planned, not yet. f-droid builds everything from source, so the build has to be
reproducible from their infrastructure first. see [[installation]] and
[[roadmap]].

## how do i verify an apk?

if a sha256 is published with the release, compare it:

```sh
sha256sum sonarium-*.apk
```

and check the signature matches our release key:

```sh
apksigner verify --print-certs sonarium-*.apk
```

the certificate fingerprint should match across our releases. building from
source skips the trust question entirely.

## does it work with a vpn or proxy?

yes. streams resolve over normal http(s) requests and yt-dlp, and there is no
telemetry endpoint. routing it through a vpn or a socks/http proxy in an android
per-app vpn setup is fine.

## are plugins and themes safe?

plugins are store-only on android, pinned by sha256 and reviewed. community
plugins and themes go through the checked registries in
[sonarium-community-plugins](https://github.com/sonariumapp/sonarium-community-plugins)
and
[sonarium-community-themes](https://github.com/sonariumapp/sonarium-community-themes).
passing ci is not automatic acceptance. see [[plugins]] and [[themes]].

## is jam open to anyone on my network?

no. jam pairs each browser with a qr code and a 6-digit code, then requires a
per-device bearer token. you can revoke devices from the qr popover. see
[[sonarium-jam]] and [[api]].

## why is it called sonarium if it is based on nuclear?

because it is a fork with its own identity, not a reskin of nuclear's name.
nuclear is the engine and the upstream we sync from. sonarium is the android
product built on it, with its own decisions about security and mobile behavior.
credit belongs to nukeop and nuclear contributors.

## can i build it myself?

yes. see [[building]].

## is there an ios version?

no. android only.
