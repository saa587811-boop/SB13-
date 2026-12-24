# Ghost Bus NYX AI — integration contract (phase 1)

This branch adds a local-first integration core. It does **not** claim that remote AI,
operator telemetry, cloud synchronization, or a 3D avatar are already live.

## Implemented in this phase
- Local archive API: `window.GhostBusNYX.archive.list()` and `.add(record)`.
- Export of local archive records as JSON from the app.
- A conservative GHOST candidate detector requiring at least two delayed,
  independent missing observations. It returns `PENDING` until evidence is sufficient.
- Optional HTTPS NYX backend base URL setting. No API key is stored in the app.
- A remote chat request contract: POST `/v1/chat/completions` with
  `{ message, app: "ghost-bus-nyx-ai" }`. Backend must authenticate/rate-limit
  requests and return JSON. The app does not send credentials.

## Required next integrations
1. Deploy a secured NYX backend and configure its URL through server-side secrets.
2. Add official operator adapters (GTFS static / GTFS-RT / SIRI / operator APIs),
   with timestamps, provenance, freshness and licence metadata.
3. Feed trusted, time-stamped vehicle/stop observations into `detectGhost`.
   A candidate must never be shown as a confirmed ghost without operator evidence.
4. Add authenticated cloud archive sync, consent, deletion/export and conflict handling.
5. Integrate a licensed 3D avatar renderer and speech/TTS service; this phase does not
   pretend that a static page is a 3D avatar.

## Safety and privacy
- Device location remains user-initiated.
- No covert camera, microphone, face identification or passenger tracking.
- API secrets belong on the backend, never in JavaScript, APK assets, or local storage.
- Show unavailable/stale data explicitly; never fabricate live arrivals or vehicle positions.
