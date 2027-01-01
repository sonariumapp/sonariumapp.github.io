# Plugins

Sonarium keeps Nuclear's plugin model: a plugin is a zip with a manifest and
source, pinned by a SHA-256 in the registry.

## how it works

When you install a plugin:

1. The store reads `plugins.json` and `plugins.json.sig` from
   `sonariumapp/sonarium-plugins`, fetched from GitCafe first with raw GitHub
   as the fallback so registry changes land within minutes instead of sitting
   in a CDN cache for half a day. The registry is verified with a pinned
   Ed25519 signature; verification fails closed if the native verifier returns
   no verdict, and Rust checks require exact key/signature lengths with strict
   verification that rejects weak keys and non-canonical signatures.
2. The zip is downloaded into app-private storage under `plugins/.downloads`.
3. The SHA-256 is computed and compared with the registry entry. A mismatch
   refuses the install.
4. The zip is extracted, its manifest id and version must match the registry
   entry, it is registered in your local plugin registry, and logic plugins
   are compiled with esbuild wasm on the host.
5. Logic plugin code runs in a dedicated Web Worker with a typed JSON-only RPC
   shim for the plugin API. Network, DOM, storage, wasm and Tauri/Android
   bridge globals are locked down before plugin code runs, non-JSON values are
   rejected at the RPC boundary, and the CSP has no `unsafe-eval` (it keeps
   `wasm-unsafe-eval` for esbuild-wasm and `blob:` for module imports).

Logic plugins can register metadata, streaming, lyrics, dashboard, playlist and
discovery providers, plus settings, navigation and playback hooks. Provider
arguments and results cross the worker boundary as plain JSON. Custom
view/widget registration (`api.Views.register`, settings widgets) is
unavailable inside the worker until view iframe isolation lands; those calls
fail with `plugin-view-host-unavailable` or `plugin-widget-host-unavailable`.
View plugin code still renders in the app page and is not iframe-isolated yet,
so it can reach the app DOM and bridge. The logic worker is same-origin, not an
OS process sandbox, and has no CPU or memory quota. Own-property shadowing does
not remove WebIDL prototype methods reachable through
`Object.getPrototypeOf(globalThis)`, and dynamic `import()` of `blob:`/`data:`
modules still runs in the same worker realm, so install only plugins you trust
until a stronger isolation host lands. The SDK types live in
`@nuclearplayer/plugin-sdk`.

Plugin settings and custom widget registrations are unregistered and archived
when a plugin is disabled, restored when it is enabled again, and removed with
stored setting values when the plugin is uninstalled. Malformed setting
definitions are dropped, a missing or crashing custom widget renders an
unavailable fallback instead of taking down settings, and widget lookups ignore
malformed plugin ids. Managed plugin paths reject `.`/`..`, path separators and
paths outside app data or the plugins directory.

## registry and community plugins

The app reads `sonariumapp/sonarium-plugins`. That registry ships only
mobile-capable entries, hides desktop-only plugins, and merges the community
registry from
[sonarium-community-plugins](https://git.cafe/sonariumapp/sonarium-community-plugins).
An entry without a version, download URL and SHA-256 cannot be installed from
the store.

Community submissions are built and checked in that repo: manifest, categories
and permissions, forbidden native and browser APIs, esbuild bundle, size limits,
and the SHA-256 of the exact zip. Passing CI is not automatic acceptance. A
maintainer still reviews the code.

## permissions

Plugins declare capabilities in `package.json` under `nuclear.permissions`. As
of the 1.0.6 tree the host enforces them; they are no longer informational.

- `network` or `network:*` allows unrestricted network access through
  `api.Http.fetch`.
- `network:api.example.com,*.cover.example` scopes network access to those
  hosts. Loopback is always allowed for the local stream server; ports are
  ignored.
- Domain grants: `library`, `history`, `favorites`, `playlists`, `downloads`,
  `storage`, `credentials`, `shell`, `playback`, `queue`. `history:read` is
  treated as `history`.
- `discord-presence` must be declared explicitly in every plugin manifest,
  including legacy plugins with an empty permission list; `api.DiscordPresence`
  never rides the legacy full-access default. The host owns the Discord
  application id, validates snapshots, and tracks last-writer ownership.
- A missing or empty `permissions` list is legacy: all non-explicit capabilities
  are allowed and a warning is logged. Existing registry plugins serialize
  `"permissions": []`, so treating empty as default-deny broke their network
  and playback access.
- `"permissions": ["none"]` opts into default-deny (no network, no guarded
  domain grants). A new plugin that wants the strict model declares `none` or
  its explicit capability list.

`api.Ytdlp` needs unrestricted `network`; a host-scoped plugin is denied.

Enforcement lives in `createPluginAPI`, on the host side of the worker RPC,
which wraps the hosts:

- `api.Http` checks the network policy before the strict-offline gate.
- `api.History`, `api.Favorites`, `api.Playlists` and `api.Shell` require their
  domain grant.
- `api.Settings.getGlobal` / `setGlobal` require `storage` and cannot touch
  another plugin's `plugin.<id>.*` namespace.
- `api.DiscordPresence` and `api.Playback` require their explicit grants.
- Unknown permissions are ignored for grants and reported as manifest warnings.
- A denied call throws `PluginCapabilityError` with `plugin-capability-denied`
  and logs the plugin id.

The worker locks down raw bridge, storage, DOM, messaging, wasm and network
globals before plugin code runs; capability grants are a second, independent
layer enforced on the host. View plugins still run in the app page realm with
app DOM and bridge access, which is the remaining isolation gap. A hostile
logic plugin cannot directly reach the DOM or native bridge from the worker, but
it can still consume CPU or memory and attempt engine-level exploits; prototype
and dynamic-import escape limits mean the worker is not a full sandbox against
a determined hostile plugin. Install only plugins you trust. The installed
plugin card shows the declared permissions.

## write a plugin

```sh
npm install
npm run new -- --id=nuclear-plugin-my-plugin --name="My Plugin" \
  --author=your-name --description="What it does." --category=metadata
npm run validate
```

The scaffold lives in `template/`. Use `api.Http.fetch` for network access. Raw
`fetch`, Tauri APIs, Node builtins, `eval`, cookies, and web storage are
rejected by CI. On Android plugins are store-only; there is no local-path plugin
loader in release builds. Custom views should fit a 392 px Android viewport.
Test on a phone, not only in a desktop window.

See [the security model](/docs/security-model/),
[the HTTP API](/docs/api/) and
[Sonarium Mobile RPC](/docs/discord-rpc/) for the now-playing plugins and the
host boundaries. [Sonarium Desktop RPC](/docs/desktop-rpc/) documents the
separate desktop plugin research; Sonarium Desktop itself is a separate native
GPUI beta for Linux x86_64 with its own built-in Discord RPC toggle.

## updates

Plugin auto-update is on by default and goes through the same download and hash
check. The registry is pinned and mobile-filtered. The registry refuses a lower
version on auto-update.
