# Discord Rich Presence

Discord Rich Presence shows what you are listening to in Sonarium on your
Discord profile. On Android it is an optional plugin,
[`sonarium-mobile-rpc`](https://github.com/sonariumapp/sonarium-mobile-rpc)
(AGPL-3.0-only), not a built-in app feature. The plugin watches Sonarium
playback and the queue, and passes the current track to the host through the
`api.DiscordPresence` capability. The host does the actual Discord update.

## how it works

- The plugin runs as a normal logic plugin in the worker sandbox. It cannot
  open a Discord connection or call Android's Discord SDK by itself.
- A Sonarium Android build with native Discord Rich Presence support exposes
  `api.DiscordPresence`. That host bridge uses the Discord Social SDK 1.10+
  unauthenticated Rich Presence flow (`SetApplicationId`, `UpdateRichPresence`,
  `ClearRichPresence`).
- The host owns the Discord application id and native session. The plugin never
  sees the application id and never asks for a Discord login, token or OAuth.
- When enabled, the plugin maps playback and queue state to a small snapshot:
  title, artist, optional album, play/pause state, position, duration and a
  playback start timestamp.
- The plugin is off by default. It registers its settings and does nothing
  until you turn it on.

Sonarium 1.0.7 and older do not include `api.DiscordPresence`. On those builds
the plugin still loads and shows its settings, with the status
`Unavailable — host build does not include Discord RPC support.` It does not
crash, subscribe to playback or share anything.

## requirements

- Android. The plugin manifest targets `android` only; the desktop Discord
  integration is a separate desktop setting.
- The official Discord app installed and signed in on the same device, with
  activity sharing / Rich Presence enabled for the application the host uses.
- A Sonarium build that includes the native Discord Rich Presence host
  capability. A store entry for the plugin is also needed for a normal Android
  install.
- The plugin enabled under **Preferences → Plugins**.

## what it does and does not do

- Updates presence from playback: track changes, play/pause, seeks and
  duration becoming known.
- Paused tracks are sent as a paused activity with no start or end timestamps,
  so Discord holds the presence without a running timer.
- Stopping playback, clearing the current item, turning the setting off,
  disabling the plugin or unloading it clears presence.
- One presence owner at a time. If another plugin already holds presence, this
  plugin shows an error instead of fighting over it.
- No album artwork, buttons or listening-history stats. The host contract
  carries text metadata and playback times only.
- No scrobbling and no Discord login or token. The plugin makes no network
  calls of its own: it does not use `fetch`, `XMLHttpRequest`, `WebSocket`,
  `api.Http` or native bridges. It only calls the host's `api.DiscordPresence`,
  `api.Playback`, `api.Queue` and plugin-scoped `api.Settings` RPC shims.
- What leaves the plugin: title, artist, optional album, `isPlaying`, position
  and duration in seconds, and `startedAt` while playing. The host validates it
  and passes it to the Discord SDK.

## limits

- Android only, and only on builds with the host bridge above.
- Updates depend on Sonarium running and receiving playback state. Android can
  pause, freeze or kill background apps; if Sonarium stops or is killed,
  updates stop and Discord can keep the last activity until the native session
  ends or presence is cleared. Presence resumes when Sonarium runs again with
  the plugin enabled.
- Paused presence has no elapsed or remaining timer.
- Host errors appear in the status field as `Error — <message>`. The plugin
  retries the same snapshot after at least 15 seconds and catches every
  lifecycle and host call, so failures never crash playback or the plugin
  host.

## modded Discord clients

Direct support for Discord client mods is not bundled in the main plugin yet.
The plugin only talks to Sonarium's host API; it cannot inject into another
Discord client or call a mod's internal code. Each mod below would need a
separate companion plugin or bridge. None of these projects are affiliated
with Sonarium, and modded Discord clients violate Discord's Terms of Service —
use them at your own risk. The official Discord app path above is the
supported one.

- **Aliucord Manager** ([aliucord.com](https://aliucord.com),
  [Manager source](https://github.com/Aliucord/Manager), OSL-3.0): the
  installer/patcher for Aliucord on the legacy Discord Android app. Manager
  only installs the patched client and exposes no RPC surface.
- **Raincord** ([raincord.dev](https://raincord.dev),
  [source on Codeberg](https://codeberg.org/raincord)): no external RPC API.
  Its built-in Rich Presence uses Discord's internal Flux
  `LOCAL_ACTIVITY_UPDATE` action, which is not available to outside clients.
- **Valenced** ([valenced.app](https://valenced.app),
  [source](https://github.com/Valenced/valenced), GPL-3.0): its plugin SDK could
  support a separate companion plugin fed by a Sonarium bridge. That would be
  a new Valenced-side plugin, not direct support from `sonarium-mobile-rpc`.
- **Unbound** ([unbound.rip](https://unbound.rip),
  [source](https://github.com/marioparaschiv/unbound), GPL-3.0): a mobile
  Discord mod. Presence would similarly need a separate Unbound addon using
  its internal Flux action; Unbound does not expose a public RPC API for this.

## setup

1. Install the plugin on a compatible Sonarium build. Once the host capability
   and registry entry ship, install **Discord Rich Presence** from the plugin
   store. Until then the plugin lives at
   [sonariumapp/sonarium-mobile-rpc](https://github.com/sonariumapp/sonarium-mobile-rpc):
   the built zip is checked in under `dist/sonarium-plugin-mobile-rpc/0.1.0/`
   and can be rebuilt with Node 22.12+ and `npm install && npm run build`.
   Retail Android builds only install plugins from the signed registry and
   refuse local zip paths, so the plugin also needs a host build that includes
   it in the registry or a development install path. On 1.0.7 or older it shows
   `Unavailable` and does nothing else.
2. Open **Preferences → Plugins → Discord Rich Presence** and turn on **Share
   listening activity on Discord**. It is off by default. The same place shows
   two read-only fields: **Discord Rich Presence status** and **Discord Rich
   Presence endpoint**. There are no other options.
3. Keep the official Discord app installed and signed in on the phone, with
   activity sharing enabled for the host's Discord application. There is no
   pairing code and no Discord login in Sonarium.
4. Play something in Sonarium. While playing, the status reads
   `Active — sharing playback on Discord.`; pause gives
   `Paused — Discord presence is held without a timer.`; stop clears it.
5. Turn the toggle off, disable the plugin or unload it to clear presence.

### status values

- `Unavailable — host build does not include Discord RPC support.` — no host
  capability, or the host reports `available: false`.
- `Off — enable above to share listening activity on Discord.` — the host
  supports it and the toggle is off.
- `Ready — waiting for playback.` — enabled, nothing shared yet.
- `Active — sharing playback on Discord.` — a playing snapshot was accepted.
- `Paused — Discord presence is held without a timer.` — a paused snapshot was
  accepted.
- `Error — <message>` — the host rejected a call; retried on the next change
  or after at least 15 seconds.
- `Off — plugin is disabled.` — the plugin was disabled or unloaded.

## privacy

- No Discord account, token, OAuth or login. The plugin never asks for
  credentials.
- No network calls from the plugin. It declares only the `discord-presence`,
  `playback` and `queue` permissions and stores only plugin-scoped settings.
- Only the now-playing metadata listed above goes to the host and then to
  Discord. Nothing is scrobbled or sent to Sonarium servers.
- Presence visibility is controlled by Discord's activity sharing settings.
  Turn the plugin toggle off if you do not want your Discord activity to show
  what you are listening to.
