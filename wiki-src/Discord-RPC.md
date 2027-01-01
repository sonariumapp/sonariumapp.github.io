# Sonarium Mobile RPC

Sonarium Mobile RPC is the Android-only plugin for showing Sonarium playback
outside the app. Its main path is Discord Rich Presence through Sonarium's
native Android host bridge. It also has opt-in custom-status sharing for Fluxer
and Stoat; that is plain status text, not Rich Presence.

The plugin lives at
[sonariumapp/sonarium-mobile-rpc](https://github.com/sonariumapp/sonarium-mobile-rpc)
(AGPL-3.0-only, package `sonarium-plugin-mobile-rpc`). Integration support is
**mobile/Android only**. Desktop playback is a separate plugin and host path, see
[Sonarium Desktop RPC](/docs/desktop-rpc/).

## how the Discord path works

- The plugin watches Sonarium playback and the queue and calls the host's
  `api.DiscordPresence` capability.
- On Android 1.0.9+, the host binds directly to the official Discord app's
  exported local RPC service (`com.discord.socialsdk.rpc.IDiscordRpcService`)
  and sends standard `SET_ACTIVITY` frames. The host probes for the official
  app (`com.discord`) at startup instead of waiting for playback.
- The host owns the Discord application id and native session. The plugin
  cannot open a Discord connection or talk to Discord directly. It has no
  `Connect()`, OAuth, Discord user token or bundled Discord SDK.
- The plugin is off by default. It registers its settings and shares nothing
  until you enable it.
- A Sonarium Android build must include the local Discord host bridge
  (`api.DiscordPresence`) and declare the explicit `discord-presence`
  permission. It ships in 1.0.9+; older builds do not have it. On a build
  without the capability, the plugin still loads safely and shows
  `Unavailable — host build does not include Discord RPC support.`
- The official Discord app (`com.discord`) must be installed and signed in on
  the same device. If it is missing, the host reports that clearly and retries
  when it becomes available; the plugin needs no Discord token.

## supported Discord paths

- **Official Discord app** (`com.discord`): supported through the host's local
  Binder RPC bridge when Discord is installed and signed in on the same Android
  device, with activity sharing / Rich Presence enabled for the host's
  application.
- **Official Phoenix mode**: Discord's native Phoenix client switched on
  inside the official Discord app (Nitro Early Access) is the same `com.discord`
  package and uses the same host bridge when Discord is installed and signed
  in.

## what it shares on Discord

- Updates presence from playback: track changes, play/pause, seeks, duration
  becoming known, and optional artwork, links or buttons when those settings are
  configured. Reconnects and republishes the current playback state when the
  Discord app is quit or reopened, so it shows up as the latest Discord activity.
- Optional artwork comes from a public http(s) track artwork URL; local-file
  artwork is not uploaded. Up to two link buttons can be configured.
- Paused tracks are sent without start or end timestamps. The Discord card
  keeps the artist line only; it does not show "Paused" or a timer while paused.
- Stopping playback, clearing the current item, turning the setting off,
  disabling the plugin or unloading it clears presence when this plugin owns
  it.
- Ownership is last-writer-wins: another authorised plugin can replace the
  presence and becomes the owner. The endpoint diagnostic shows
  `owned by <pluginId>` informationally.
- What leaves the plugin for Discord: title, artist, optional album,
  `isPlaying`, position and duration in seconds, `startedAt` while playing,
  optional public artwork URL, optional song/album/artist link URLs built
  locally from track metadata, and up to two button labels and URLs. Listening
  stats are not shared; the plugin no longer requests History.
- No scrobbling and no Discord login or token. For the Discord path the plugin
  makes no network calls: it does not use `fetch`, `XMLHttpRequest`,
  `WebSocket`, `api.Http` or native bridges. It only calls the host's
  `api.DiscordPresence`, `api.Playback`, `api.Queue` and plugin-scoped
  `api.Settings` RPC shims. The song title and album artwork/text link to the
  same album search page and the artist line links to the artist search page
  on MusicBrainz (default), Discogs or Off.

## requirements

- Android. The plugin is Android-only.
- A Sonarium 1.0.9+ Android build with the local Discord Rich Presence host
  capability for the Discord path, plus the `discord-presence` permission. The
  plugin also declares `playback` and `queue` for its state reads.
- The official Discord app installed and signed in on the same device, with
  activity sharing / Rich Presence enabled for the host's application.
- A store entry for the plugin for a normal Android install; the plugin is
  enabled under **Preferences → Plugins**.
- Fluxer or Stoat only if you opt into custom status for those services (see
  below); they are independent of the Discord host bridge.

## setup

1. Install **Sonarium Mobile RPC** (v0.2.2) from the plugin store on a
   compatible Sonarium build (1.0.9+). The plugin lives at
   [sonariumapp/sonarium-mobile-rpc](https://github.com/sonariumapp/sonarium-mobile-rpc)
   and its built zip is checked in under
   `dist/sonarium-plugin-mobile-rpc/0.2.2/`. On older builds without the host
   capability it shows `Unavailable` and does nothing else for Discord.
2. Open **Preferences → Plugins → Sonarium Mobile RPC** and turn on **Share
   listening activity on Discord**. It is off by default.
3. Optional Discord settings: **Link track pages on Discord** (MusicBrainz
   default, Discogs or Off), and button label/URL fields for up to two link
   buttons. Empty URLs hide a button; invalid URLs are dropped. Listening stats
   are not shared. **Discord Rich Presence status** and **Discord Rich Presence
   endpoint** are read-only diagnostics. Fluxer and Stoat custom status are
   separate opt-in modes described below.
4. Keep the official Discord app installed and signed in on the phone, with
   activity sharing enabled for the host's Discord application. There is no
   pairing code and no Discord login in Sonarium.
5. Play something in Sonarium. While playing, the status reads
   `Active — sharing playback on Discord.`; pause gives
   `Paused — presence kept without timers.`; stop clears presence.
6. Turn the toggle off, disable the plugin or unload it to clear presence.

## desktop

Sonarium Desktop 1.0.0-beta.1 is a separate native GPUI beta for Linux x86_64
with its own built-in Discord Rich Presence toggle. The separate
[Sonarium Desktop RPC](/docs/desktop-rpc/) plugin and host capability remain
research for Windows, Linux and macOS and are not in the plugin registry yet.
Official Discord, Vesktop, Legcord, WebCord with arRPC and Dorion expose the
local desktop Discord IPC socket or named pipe. The Android Binder bridge above
is not used on desktop.

### Discord status values

- `Unavailable — host build does not include Discord RPC support.` — no host
  capability, or the host reports `available: false`.
- `Off — enable above to share listening activity on Discord.` — the host
  supports it and the toggle is off.
- `Ready — waiting for playback.` — enabled, nothing shared yet.
- `Active — sharing playback on Discord.` — a playing snapshot was accepted.
- `Paused — presence kept without timers.` — a paused snapshot was
  accepted.
- `Error — <message>` — the host rejected a call; retried on the next change
  or after at least 15 seconds.
- `Off — plugin is disabled.` — the plugin was disabled or unloaded.

## Fluxer custom status (opt-in)

[Fluxer](https://fluxer.app) (AGPL-3.0) has no Rich Presence or activity API.
Sonarium Mobile RPC can optionally set your Fluxer **custom status** instead:
short text and emoji, max 128 characters. This is not Rich Presence: there is
no activity card, artwork, buttons or elapsed/remaining timer.

- The Fluxer mode is off by default and uses a Fluxer user session token from
  plugin-scoped settings. It sends `PATCH /v1/users/@me/settings` with a
  `custom_status` object.
- Before changing anything, the plugin snapshots your current custom status
  and restores it when playback stops, the option is disabled, the plugin is
  disabled or unloaded.
- **Token warning:** a Fluxer user session token grants full account access.
  It is stored locally in plugin-scoped settings and is never logged by the
  plugin. Treat it like a password; sign out and back in to revoke it if it
  leaks.
- The concept follows
  [`letruxux/fluxer-rpc`](https://github.com/letruxux/fluxer-rpc), which mirrors
  Discord Rich Presence to Fluxer through custom status. Sonarium's Fluxer
  mode is independent: it has no Lanyard or Discord dependency.

## Stoat custom status (opt-in)

[Stoat](https://stoat.chat) (formerly Revolt; AGPL-3.0; Android package
`chat.revolt`) also has no Rich Presence. Sonarium Mobile RPC can optionally set
your Stoat **custom status** (text, max 128 characters). Again, this is not
Rich Presence: no artwork, buttons or timers.

- The Stoat mode is off by default and uses a Stoat session token from
  plugin-scoped settings. It sends
  `PATCH https://api.stoat.chat/users/@me` with the `X-Session-Token` header.
- Stoat rate-limits status updates to 2 requests per 10 seconds; the plugin
  throttles its updates to stay inside that limit.
- The plugin snapshots your original status and restores it when playback
  stops, the option is disabled, the plugin is disabled or unloaded.
- **Token warning:** a Stoat session token grants full account access. It is
  stored locally in plugin-scoped settings and is never logged by the plugin.
  Treat it like a password; sign out and back in to revoke it if it leaks.

## other chat platforms

Not supported today. Spacebar presence support is experimental; Matrix,
Mattermost, Rocket.Chat and Zulip have no Rich Presence equivalent and could
only ever be custom-status targets in a future option. Guilded has shut down,
and TeamSpeak/Mumble are voice services, so neither applies.

## Open Rich Presence Protocol (ORP)

There is no active public ORP standard. The only project using that exact name,
[OpenRichPresence/ORP](https://github.com/OpenRichPresence/ORP) and its
[api](https://github.com/OpenRichPresence/api), is an abandoned 2019 README
idea/prototype with no transport or auth spec. The active "ORP" name today
means Open Relay Protocol, which is unrelated WebRTC signaling. The plugin repo
includes only an experimental pure helper mapping to the old `orp:music` JSON
shape; it does not implement ORP transport support.

## side-by-side Phoenix, Sunbird and PhoeCord

These are not the official in-app Phoenix mode and have no direct support from
the plugin:

- **Side-by-side Phoenix** (`com.discord.phoenix`), usually built with
  [DiscordPhoenixPatcher](https://github.com/Vendicated/DiscordPhoenixPatcher)
  (ISC): the plugin cannot target a different Android package. The host would
  need Binder package support for `com.discord.phoenix`, and the patched app
  must seed the Discord SDK's RPC cache. DiscordPhoenixPatcher added an
  `RpcCacheProvider` for that in
  [PR #25](https://github.com/Vendicated/DiscordPhoenixPatcher/pull/25), but
  [issue #72](https://github.com/Vendicated/DiscordPhoenixPatcher/issues/72) is
  open and reports that the provider causes logout after an app restart; the
  workaround omits it and gives up the Rich Presence fix.
- **Sunbird** ([sunbird.tools](https://sunbird.tools),
  [source](https://github.com/sunbird-tools/sunbird), EUPL-1.2): patches
  Discord Phoenix on Android and other platforms, including side-by-side
  builds, but has no mobile Rich Presence API for Sonarium to call.
- **PhoeCord** ([phoecord.dev](https://phoecord.dev), GPL-3.0-or-later):
  modifies Discord Phoenix, but its Android build is not released yet.

Modded Discord clients violate Discord's Terms of Service and can put accounts
at risk. They are not affiliated with Sonarium; use them at your own risk.

## modded Discord Android clients

The plugin only talks to Sonarium's host API; it cannot inject into another
Android app or dispatch a Discord client's internal Flux actions. These
clients need separate companion plugins or addons and are not supported by the
main plugin:

- **Aliucord / Aliucord Manager** ([aliucord.com](https://aliucord.com),
  [Manager source](https://github.com/Aliucord/Manager), OSL-3.0): Manager is
  only an installer/patcher for Aliucord on the legacy Discord app and exposes
  no presence or RPC API. Not supported.
- **Raincord** ([raincord.dev](https://raincord.dev),
  [source](https://codeberg.org/raincord/rain)): no external RPC API and no
  third-party plugin loader. Its built-in Rich Presence plugins dispatch
  Discord's internal Flux `LOCAL_ACTIVITY_UPDATE` action, so a bridge would
  have to be compiled into Rain and accepted upstream. Note the license
  discrepancy: `LICENSE` says MPL-2.0 while `package.json` says BSD-3-Clause.
- **Valenced** ([valenced.app](https://valenced.app),
  [source](https://github.com/Valenced/valenced), GPL-3.0): has an external
  JavaScript plugin SDK that can dispatch `LOCAL_ACTIVITY_UPDATE` through
  `@valenced/discord/common/flux`. A separate Valenced plugin could use a
  Sonarium bridge, but there is no public presence API and no plugin permission
  sandbox. Not bundled.
- **Unbound** ([unbound.rip](https://unbound.rip),
  [source](https://github.com/marioparaschiv/unbound), GPL-3.0): addons
  dispatch `flux.dispatch({ type: 'LOCAL_ACTIVITY_UPDATE', ... })`. Its public
  API is marketplace/catalog only, so a separate addon would be needed. Not
  bundled.

The plugin repo has optional, unpublished companion scaffolds under
`integrations/` for a proposed opt-in localhost bridge. They are not part of
`plugin.zip`, not loaded or enabled by the main plugin, and not verified on
devices. Modded clients violate Discord's Terms of Service; the official
Discord app path above is the supported one.

## limits

- Android only, and Discord Rich Presence needs a build with the local Binder
  host bridge (1.0.8+). The official Discord Android app must be installed and
  signed in. Fluxer and Stoat are custom-status text only, not Rich Presence.
- Updates depend on Sonarium running and receiving playback state. Android can
  pause, freeze or kill background apps; if Sonarium stops or is killed,
  updates stop and Discord can keep the last activity until the native session
  ends or presence is cleared. Presence resumes when Sonarium runs again with
  the plugin enabled.
- Paused Discord presence keeps the artist line without a Paused label or timer.
- Host errors appear in the status field as `Error — <message>`. The plugin
  retries the same snapshot after at least 15 seconds and catches every
  lifecycle and host call, so failures never crash playback or the plugin
  host.
- Fluxer and Stoat modes need their own user session tokens and make HTTPS
  requests to those services' APIs; a token is required and it carries full
  account access.

## privacy

- Discord path: no Discord account, token, OAuth or login; the plugin never
  asks for Discord credentials and makes no network calls of its own. Only the
  now-playing metadata listed above goes to the host and then to Discord.
- Fluxer and Stoat: only the opt-in custom-status text/emoji and the restore
  request go to those services, using tokens stored locally in plugin-scoped
  settings and never logged by the plugin. Tokens carry full account access.
- Discord presence visibility is controlled by Discord's activity sharing
  settings. Fluxer and Stoat status visibility follows those services' privacy
  settings. Turn the relevant toggle off if you do not want your activity
  shared.
- Nothing is scrobbled or sent to Sonarium servers.
