# HTTP API

Sonarium Jam exposes a local-network HTTP API. The canonical base is
`http://<lan-ip>:<port>/api/v1`. The old `/api` paths remain as aliases.

## Authentication

Every browser pairs once. Open the Jam QR popover in Sonarium, scan the QR or
enter the 6-digit code, and the browser receives a per-device bearer token.
Tokens are stored hashed on the phone and survive app restarts.

```sh
curl -X POST http://192.168.1.20:4120/api/v1/pair \
  -H 'Content-Type: application/json' \
  -d '{"code":"123456","name":"Kitchen"}'
```

The response contains the token and a device record. Send the token on every
other request:

```sh
curl http://192.168.1.20:4120/api/v1/queue \
  -H "Authorization: Bearer <token>"
```

Server-sent events accept the token as `?token=` because `EventSource` cannot
set headers. `GET /health` and `POST /pair` are the only unauthenticated routes.
Pairing allows 5 attempts per minute per source address.

## Endpoints

- `GET /health`
- `GET /queue`, `POST /queue/add`, `/queue/remove`, `/queue/go-to`,
  `/queue/clear`
- `GET /playback`, `POST /playback/play`, `/pause`, `/toggle`, `/next`,
  `/previous`, `/seek`, `/shuffle`, `/repeat`, `GET/POST /playback/volume`
- `GET /settings`, `GET/POST /settings/{id}`
- `GET /events` — server-sent events for queue, playback, and settings
- `POST /search`, `GET /lyrics/current`
- `POST /navigation/navigate`, `/back`, `/forward`,
  `GET /navigation/current`
- `GET /playlists`, `POST /playlists/from-queue`
- `POST /favorites/tracks/add`, `/remove`
- `GET /downloads`, `POST /downloads/queue`, `POST /downloads/cancel`,
  `DELETE /downloads`
- `DELETE /downloads/{key}`, `POST /downloads/{key}/retry`
- `GET /auth/devices`, `DELETE /auth/revoke-all`

## Errors

One shape for every error:

```json
{"error":{"code":"unauthorized","message":"Pair this device from Sonarium to use Jam."}}
```

Common codes: `unauthorized`, `invalid_pairing_code`, `rate_limited`,
`bridge_error`.

## Limits

Jam is a local-network service over plain HTTP. Keep it off on public Wi-Fi,
revoke devices you no longer use, and remember that a paired browser can change
playback, the queue, and some settings. See [Sonarium Jam](/docs/sonarium-jam/).
