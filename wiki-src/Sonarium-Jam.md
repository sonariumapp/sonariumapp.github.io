# Sonarium Jam

Jam is the local-network remote. It serves the Jam web app and an HTTP API from
the phone, so another browser on the same network can control playback, the
queue, search, and lyrics.

## Enable and pair

1. Open **Settings → Integrations → Jam** and enable it. The settings page shows
   the remote URL and the API URL.
2. Open the QR button in the top bar. The QR contains the Jam URL and a short
   pairing code.
3. Scan it, or open the URL and enter the 6-digit code. The browser receives a
   per-device token and stores it locally.
4. The token survives app restarts. Revoke paired devices from the same QR
   popover at any time.

The server binds one of the ports 4120–4129 and serves the app at the root and
the API under `/api/v1`. The old `/api` paths remain as aliases. The pairing
code is regenerated when the server starts.

## Authentication

- `POST /api/v1/pair` with `{"code":"123456","name":"Kitchen"}` returns a
  device token.
- Every other endpoint needs `Authorization: Bearer <token>`.
- Server-sent events accept the token as `?token=`.
- Pairing attempts are limited to 5 per minute per source address.
- Only SHA-256 hashes of tokens are stored on the phone.
- `GET /api/v1/health` and `POST /api/v1/pair` are the only unauthenticated
  routes.
- `GET /api/v1/auth/devices` lists paired devices.
- `DELETE /api/v1/auth/revoke-all` revokes every paired device.

## What it can do

- play, pause, seek, next, previous, volume
- shuffle and repeat
- queue add, remove, jump, clear
- search and add results to the queue
- lyrics, favorites, and save queue as playlist
- view downloads, start downloading the queue, retry or cancel downloads
- theme, language, and a few playback settings

## Limits

Jam is still a local-network service over plain HTTP. Keep it off on public
Wi-Fi, and revoke devices you no longer use. The listener only exists while Jam
is enabled.

See [the HTTP API reference](/docs/api/) for endpoints and payloads.
