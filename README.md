# TV Remote (Android TV / Google TV)

A local-only, phone-friendly web remote for Android TV / Google TV devices (built for a OnePlus TV) using the **Android TV Remote v2 protocol over Wi-Fi** via [`androidtv-remote`](https://www.npmjs.com/package/androidtv-remote). No ADB, no developer mode.

Next.js (App Router) + TypeScript + Tailwind. All TV communication happens server-side in API routes; the browser only talks to this app.

> **Security: do not expose this app to the internet.** There is no authentication. Anyone who can reach it can control your TV. Run it only on your home network and never port-forward it or put it behind a public tunnel.

## Install and run

```bash
npm install
npm run dev -- -H 0.0.0.0
```

Open <http://localhost:3000> on the laptop, or `http://<laptop-ip>:3000` from a phone (see below).

## Find the TV IP address

On the TV: **Settings > Network & Internet > (your Wi-Fi network) > IP address** (usually something like `192.168.1.50`). Consider giving the TV a DHCP reservation in your router so the address never changes.

## Pair the TV (once)

1. Switch the TV on and make sure the laptop and TV are on the same network.
2. Open the app, enter the TV IP and press **Connect**. A 6-character code appears on the TV.
3. Type the code into the app and press **Pair**.

The generated client certificate and key plus the TV IP are saved to `.data/tv.json` (git-ignored, mode 0600), so you only pair once. The app reconnects automatically on the first request after the server starts. Use the gear icon > **Re-pair / Forget TV** to delete the saved pairing.

## Open it from a phone on the same Wi-Fi

1. Find the laptop's LAN IP (`ipconfig getifaddr en0` on macOS, `hostname -I` on Linux, `ipconfig` on Windows).
2. Start the server with `-H 0.0.0.0` as above.
3. On the phone (same Wi-Fi) open `http://<laptop-ip>:3000`.
4. Optional: use the browser's "Add to Home Screen" for a full-screen app (a web manifest is included; no service worker).

If the page loads but is not interactive in dev mode, check `allowedDevOrigins` in `next.config.ts` (private ranges `192.168.*.*`, `10.*.*.*`, `172.*.*.*` are already allowed). A production build (`npm run build && npm start -- -H 0.0.0.0`) avoids dev-origin restrictions entirely.

## Features

- Power, D-pad (with hold-to-repeat), OK, Back, Home, Menu
- Volume +/- (hold-to-repeat), Mute, Channel up/down
- Play/Pause, Rewind, Fast-forward
- Live TV (sends the TV key) and YouTube / Netflix quick-launch (via `sendAppLink`)
- Type on TV: enter text in a box on your phone (so you can use your keyboard's dictation and review it), then send it as key presses. Supports a-z (sent lowercase), 0-9, space and `, . - = ; ' / @ + * #`; other characters are rejected. Requires a focused text field on the TV.
- Haptic feedback (`navigator.vibrate`, Android browsers), press animations, error toasts
- Desktop keyboard: arrow keys = D-pad, Enter = OK, Esc/Backspace = Back

## API

| Route | Body | Description |
| --- | --- | --- |
| `POST /api/tv/connect` | `{ "host": "192.168.1.50" }` | Starts pairing; the TV shows a code. Replaces any saved pairing. |
| `POST /api/tv/pair` | `{ "code": "1A2B3C" }` | Submits the code shown on the TV. |
| `GET /api/tv/status` | | `{ paired, connected, host, phase, lastError }` |
| `POST /api/tv/key` | `{ "key": "VOLUME_UP" }` | Short key press; key must be whitelisted (`lib/tv/keys.ts`). |
| `POST /api/tv/power` | | Sends the power key. |
| `POST /api/tv/text` | `{ "text": "stranger things", "submit": true }` | Types text as key presses (max 200 chars); `submit` presses Enter at the end. |
| `POST /api/tv/app` | `{ "app": "youtube" \| "netflix" }` | Launches an app link. |
| `POST /api/tv/disconnect` | `{ "forget": true }` (optional) | Drops the connection; `forget` also deletes the saved pairing. |

Errors are JSON: `{ "ok": false, "code": "TV_UNREACHABLE", "error": "..." }`.

## Project layout

- `lib/tv/` protocol logic: `manager.ts` (singleton on `globalThis`), `storage.ts`, `keys.ts` (whitelist), `errors.ts`, `http.ts`, and `androidtv-remote.d.ts` (the package ships no types).
- `app/api/tv/*` thin route handlers (`runtime = "nodejs"`).
- `components/`, `lib/client/` the mobile UI.

## Troubleshooting

- **"Could not reach the TV"**: the TV must be fully on. Many TVs close ports 6466/6467 in standby, so the remote cannot wake a sleeping TV; wake it with the physical remote first.
- **TV on a different network / VLAN / guest Wi-Fi**: the laptop and TV must be on the same subnet. Client isolation ("AP isolation") or separate VLANs block the connection. Check you can `ping <tv-ip>`.
- **Ports 6466/6467 blocked**: pairing uses TCP 6467 and control uses TCP 6466. Check firewalls with `nc -vz <tv-ip> 6467` and `nc -vz <tv-ip> 6466`.
- **Wrong code**: the pairing session ends on a wrong code. Press Connect again to get a fresh one.
- **"TV no longer recognises this remote"**: the TV forgot the pairing (e.g. after a factory reset). Use Re-pair / Forget TV.
- **Phone cannot open the page**: confirm `-H 0.0.0.0`, the same Wi-Fi, and that the laptop firewall allows inbound connections on port 3000.
- **Menu key does nothing**: some Android TV builds ignore `KEYCODE_MENU`.

## Scripts

```bash
npm run dev        # development
npm run build      # production build
npx tsc --noEmit   # type-check
npm run lint       # eslint
```
