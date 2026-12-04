# Plugins

Sonarium keeps Nuclear's plugin model: a plugin is a zip with a manifest,
TypeScript source, and a SHA-256 pin in the registry.

## Install flow

1. The store fetches the registry from `sonariumapp/sonarium-plugins`.
2. The zip is downloaded into app-private storage under `plugins/.downloads`.
3. The SHA-256 is compared with the registry entry. A mismatch refuses the
   install.
4. The zip is extracted, registered, and compiled with esbuild inside the
   WebView.
5. The compiled module is evaluated with the plugin API injected.

Plugins can register metadata, streaming, lyrics, dashboard, playlist, and
discovery providers, plus custom views, widgets, and navigation entries.

## Registry and community plugins

The app reads `sonariumapp/sonarium-plugins`. That registry ships only
mobile-capable entries, hides desktop-only plugins, and merges the community
registry from
[sonarium-community-plugins](https://github.com/sonariumapp/sonarium-community-plugins).

Community submissions are built and checked in that repo: manifest, categories
and permissions, forbidden native and browser APIs, esbuild bundle, size limits,
and the SHA-256 of the exact zip. Passing CI is not automatic acceptance. A
maintainer still reviews the code.

## Write a plugin

```sh
npm install
npm run new -- --id=nuclear-plugin-my-plugin --name="My Plugin" \
  --author=your-name --description="What it does." --category=metadata
npm run validate
```

The scaffold lives in `template/`. Use `api.Http.fetch` for network access. Raw
`fetch`, Tauri APIs, Node builtins, `eval`, cookies, and web storage are
rejected by CI. The SDK types live in `@nuclearplayer/plugin-sdk`.

Custom views should fit a 392 px Android viewport. Test on a phone, not only in
a desktop window.

## Updates

Plugin auto-update is on by default and goes through the same download and hash
check. The registry is pinned and mobile-filtered.

See [the security model](/docs/security-model/) and
[the HTTP API](/docs/api/) for the host boundary.
