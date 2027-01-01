# Sonarium Desktop RPC

Sonarium Desktop RPC is the desktop plugin for showing Sonarium playback in a
running Discord client. It uses the same `api.DiscordPresence` contract and
layout as [Sonarium Mobile RPC](/docs/discord-rpc/), but targets the desktop
hosts: Tauri and GPUI on Linux, Windows and macOS.

The plugin lives at
[sonariumapp/sonarium-desktop-rpc](https://github.com/sonariumapp/sonarium-desktop-rpc)
(AGPL-3.0-only, package `sonarium-plugin-desktop-rpc`, version `0.1.0`). Its
tests pass (50/50), but desktop host wiring and hardware verification are still
pending. It is not in the plugin registry yet. Sonarium Desktop 1.0.0-beta.1 is
a public native GPUI beta for Linux x86_64; this plugin is not part of the
Android app, and desktop-only Discord IPC code was removed from the Android app
tree in 1.0.8. The desktop app has its own built-in Discord RPC toggle, separate
from this plugin.

## status

- The plugin source and built zip are in the repo (`dist/sonarium-plugin-desktop-rpc/0.1.0/`).
- The Tauri and GPUI shells in `sonarium-desktop` already contain Rust Discord
  IPC transports for their built-in Discord RPC toggle
  (`packages/player/src-tauri/src/discord/ipc.rs`,
  `apps/sonarium-gpui/src/discord_ipc.rs`), including socket discovery, PING/PONG
  and Windows named pipes.
- What is still missing is host work: exposing that transport to the plugin
  worker as `api.DiscordPresence` (getStatus, setNowPlaying, clear) and guarding
  it with the `discord-presence` permission. Until that lands, the plugin shows
  the safe unavailable status on hosts without the capability.

## how the Discord path works

- The plugin watches playback and the queue and calls the host's
  `api.DiscordPresence` capability. It never opens sockets or runs native
  commands itself.
- The desktop host connects to Discord's local IPC server. On Linux and macOS
  that is a Unix domain socket named `discord-ipc-0` through `discord-ipc-9`
  under `$XDG_RUNTIME_DIR`, `$TMPDIR`, `$TMP`, `$TEMP`, then `/tmp`. On Windows
  it is the named pipe `\\?\pipe\discord-ipc-0` through `discord-ipc-9`.
- Frames are an 8-byte little-endian header (`opcode`, `length`) followed by
  JSON. A handshake (`{"v":1,"client_id":"..."}`) waits for `READY`; activity
  updates use `SET_ACTIVITY`; the host answers `PING` with `PONG` and reconnects
  when the client restarts.
- No Discord login, OAuth, user token or bundled Discord SDK is used. The user
  signs in to their own Discord client, enables activity sharing, and Sonarium
  only talks to that local client.
- The host owns the application id (`integrations.discord.applicationId`,
  default `1038970224050962582`, editable in Preferences → Integrations).

## supported clients and platforms

- **Official Discord desktop** (Stable, PTB, Canary): native on Linux, Windows
  and macOS; Flatpak `com.discordapp.Discord`; Snap `snap.discord`.
- **Vesktop**: native and Flatpak, when Rich Presence/arRPC is enabled and
  Discord activity privacy allows sharing.
- **Legcord** (formerly ArmCord): native and Flatpak via its arRPC Rich
  Presence.
- **WebCord**: no built-in IPC server; only works with an external arRPC
  bridge.
- **Dorion**: works with its RPC server/plugin enabled; Flatpak needs a
  runtime socket symlink.
- **Fluxer and Stoat**: optional custom-status providers (not Rich Presence)
  through the host's scoped `api.Http.fetch`, same as the mobile plugin.

The deciding factors are socket paths and sandbox permissions, not the display
server:

- **Linux X11, Wayland and XWayland**: identical Unix socket paths. Native
  packages (deb, rpm, AppImage, tarball) work. AppImage's libwayland preload
  workaround is display-only.
- **Flatpak**: host must grant socket access. Sonarium's current Flatpak
  manifest has no Discord socket grant. Native Sonarium can scan Flatpak
  Discord clients under `$XDG_RUNTIME_DIR/app/com.discordapp.Discord/`, and
  Flatpak Sonarium needs overrides or a bridge/symlink such as `tuxcast bridge`
  or `discord-flatpak-rpc-bridge`.
- **Snap**: Discord exposes `$XDG_RUNTIME_DIR/snap.discord/discord-ipc-0`;
  strict snap confinement and Sonarium's current snap plugs make Snap RPC
  unverified and likely unavailable without an interface.
- **Windows 10/11**: named pipes `\\?\pipe\discord-ipc-{0..9}`; official Discord
  and Vesktop arRPC both expose them. No special permission or firewall rule is
  needed. Verified by design only; hardware testing is pending.
- **macOS**: best-effort `$TMPDIR/discord-ipc-{n}`, not hardware-verified.

## research and layout

The repo follows the same layout as Sonarium Mobile RPC:

- `README.md`, `COMPATIBILITY.md`, `HOST_CONTRACT.md`, `LICENSE`
- `src/` plugin code and `tests/` (50 tests)
- `docs/DISCORD_IPC.md` protocol and discovery notes, `docs/CLIENTS.md`
  Discord/Vesktop/Legcord/WebCord/Dorion findings, `docs/PLATFORMS.md`
  X11/Wayland/Flatpak/Snap/Windows research
- `integrations/` per-client and per-platform notes (`vesktop`, `legcord`,
  `webcord`, `dorion`, `flatpak`, `snap`, `windows`, `x11-wayland`)

## requirements

- Sonarium Desktop with the `api.DiscordPresence` host capability and
  `discord-presence` permission (host integration pending).
- A running Discord-compatible client with Rich Presence enabled (Vesktop and
  Legcord need their Rich Presence/arRPC setting on; Dorion needs RPC enabled;
  WebCord needs external arRPC).
- Plugin enabled under Preferences → Plugins, with **Share listening activity on
  Discord** turned on. It is off by default.

## limits

- No hardware testing on Linux, Windows or macOS has been recorded yet for the
  plugin; status and discovery notes are research/design claims.
- Flatpak and Snap sandboxing can block the local IPC socket. Sonarium's
  Flatpak/Snap manifests do not include Discord socket access.
- The desktop plugin host does not yet expose `api.DiscordPresence`; the
  existing desktop Discord RPC toggle is built into the app, separate from this
  plugin.
- Fluxer and Stoat are custom status text only, not Rich Presence, and their
  tokens have full account access and are stored in plugin settings until a
  host vault exists.
- Discord Rich Presence visibility is controlled by Discord's activity privacy
  setting. No Discord account, token or OAuth is used by Sonarium.
