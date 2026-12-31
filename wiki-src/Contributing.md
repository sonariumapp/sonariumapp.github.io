# contributing

Sonarium is a small open-source project with a lot of surface area, and we need
more people. If you write Android, Kotlin, Rust, TypeScript or React, test
apps on phones, write docs, or can translate, there is work to do.

## developers and testers

start with the app repository and its contributing guide:

- [sonarium app](https://github.com/sonariumapp/sonarium) — `dev` is where the
  next release is being built
- [CONTRIBUTING.md](https://github.com/sonariumapp/sonarium/blob/dev/CONTRIBUTING.md)
- [issues](https://github.com/sonariumapp/sonarium/issues)
- [help wanted](https://github.com/sonariumapp/sonarium/issues?q=is%3Aissue+is%3Aopen+label%3A%22help+wanted%22)
- [good first issue](https://github.com/sonariumapp/sonarium/issues?q=is%3Aissue+is%3Aopen+label%3A%22good+first+issue%22)

areas where help is especially useful:

- Android 8.1, 9 and 15–17 testing, plus Bluetooth, call and USB DAC hardware
- native audio: exclusive USB audio, DSD paths, playback state restore
- plugin execution isolation and capability hardening
- accessibility, small-phone layouts and long-translation checks
- F-Droid metadata, reproducible builds and release tooling
- docs, the website and the plugin/theme registries

rules, in short: small reviewable changes, one logical change per pull
request, [Conventional Commits](https://www.conventionalcommits.org/en/v1.0.0/)
with a sign-off, tests or checks for your change, and no drive-by, autonomous
AI-agent or vibecoded contributions from new contributors. AI-assisted changes
are welcome when you personally review, understand and test them and disclose
the assistance in every commit with an `Assisted-by: <tool or model>` trailer
alongside your sign-off. open an issue or discuss first if a change is large.

## translators

the mobile app ships eleven locales: English (`en_US`), German, Spanish, French,
Hebrew, Italian, Japanese, Polish, Portuguese (Brazil), Russian and Simplified
Chinese. some strings still fall back to English, and long translations need
layout checks on small phones.

translations live in the app repository:

- [locale files](https://github.com/sonariumapp/sonarium/tree/dev/packages/i18n/src/locales)
- [crowdin.yml](https://github.com/sonariumapp/sonarium/blob/dev/crowdin.yml)

if you are a native speaker who wants to help own a locale, open an issue or
comment on the tracker instead of sending a bulk machine-translated file.
english copy is the source of truth; keep technical terms and brand names as
they are.

## other ways to help

- submit a plugin or theme through the community registries:
  [plugins](https://github.com/sonariumapp/sonarium-community-plugins) and
  [themes](https://github.com/sonariumapp/sonarium-community-themes)
- report bugs with the diagnostics the issue template asks for, minus anything
  personal
- try release candidates on real devices and report what broke
- improve these docs and the [website](https://github.com/sonariumapp/sonariumapp.github.io)

behavior and contribution rules are in
[CONTRIBUTING.md](https://github.com/sonariumapp/sonarium/blob/dev/CONTRIBUTING.md)
and the [code of conduct](https://github.com/sonariumapp/sonarium/blob/dev/CODE_OF_CONDUCT.md).
