# Themes

Sonarium ships a small set of basic themes and a marketplace of advanced
themes. Both are applied before the first screen paints, and both follow the
system, light, or dark mode you pick.

## The curated registry

The app reads `v2/themes.json` from
[sonarium-themes](https://github.com/sonariumapp/sonarium-themes). That repo is
the filter: a theme is only listed if it is complete enough for the phone shell.

`theme-registry` is the upstream mirror. It is not what the app reads.

## Install and apply

1. Open **Settings → Themes → Store**.
2. Install a theme. It applies immediately.
3. Switch between installed themes under **My themes**.
4. The top bar theme button cycles system, light, and dark.

Themes downloaded from the store are stored in app data, so they survive
restarts. Uninstalling the active theme returns to the default basic theme.

## What a mobile theme needs

- every shell token in both `vars` and `dark`
- readable text: body, muted, primary, and accent labels at least 4.5:1
- seekbar fill against its track at least 3:1
- no blur or backdrop-filter; surfaces stay opaque, only `overlay` may use alpha
- no remote assets and no executable content

CI checks tokens and contrast. It does not check taste. A maintainer still
reviews the result.

## Community themes

Community submissions live in
[sonarium-community-themes](https://github.com/sonariumapp/sonarium-community-themes).

```sh
npm run new -- --id=my-theme --name="My Theme" --author=your-name
npm run validate
```

After review, a maintainer imports the theme into `sonarium-themes` with
`scripts/import-community.mjs`. That keeps the app on one curated registry.
