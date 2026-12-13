# Berrybell Creamery (MERN)

A website for a parfait shop. Visitors build a strawberry parfait one layer at a time while it pours on screen, adding or skipping each layer, place the order, and get told when it's ready. Staff run the orders from a counter screen.

- **React** (Vite) runs three code-split apps:
  - the website: `/`, `/menu`, `/about`, `/visit`, `/privacy`, `/terms`, plus a branded 404
  - the builder at `/build/:product`, one template shared by every product
  - the staff counter at `/counter`
- **Express + Node** serves the orders API.
- **MongoDB** (Mongoose) stores the orders.

## Run it

Requires Node 20+ and MongoDB on `mongodb://127.0.0.1:27017`. If MongoDB isn't reachable, the API falls back to an in-memory store and logs a warning.

```bash
npm install
cp server/.env.example server/.env      # then set STAFF_PIN

npm run dev        # API on :5050 + React dev server on :5180
```

- Website: http://localhost:5180
- Builder: http://localhost:5180/build/strawberry-parfait
- Counter (staff): http://localhost:5180/counter (asks for `STAFF_PIN`)

For production, build the client and let Express serve it:

```bash
npm run build && npm start     # everything on http://localhost:5050
```

## Tests

```bash
npm test                 # recipe + API tests (in-memory store)
MONGODB_TEST_URI=mongodb://127.0.0.1:27017/berrybell_test npm test   # also runs the MongoDB suite (drops that DB!)
npm run test:e2e         # Playwright: builds, starts a server, drives Chrome
```

- **Desktop e2e tests** run with reduced motion, so every step jumps to its finished frame. They cover:
  - the keyboard build, with screen-reader announcements and focus
  - placing an order, then staff marking it ready on `/counter` and the customer seeing "Ready for pickup"
  - finishing without the crunch (it shows as skipped on the receipt)
  - a failed order and its retry reusing one Idempotency-Key
  - Escape and P shortcuts
  - a wrong staff PIN
  - the site: home → menu → builder, skipping layers in the middle (the drawn jar takes over), ordered and shown on the counter with the skipped layers
  - skipping with the S key, the rule that an order needs at least one layer, the 404 page, and `/build` redirecting to the parfait
- **The phone e2e test** really plays the local 720p clip.

Locally, Playwright uses your installed Chrome. CI (`.github/workflows/ci.yml`) runs everything against a MongoDB service container with Playwright's Chromium.

## Adding and skipping layers

Everything about the parfait lives in `shared/products.js`: layers, prices and palette. The builder, menu, receipt, counter and API all read from it.

Every layer can be added or skipped (the **Skip this layer** link under the button, or the S key). On the last layer the link reads "Finish without crunch". An order needs at least one layer, and the layers it has stay in recipe order. The server checks this and prices the order itself.

The clips are one continuous take: each one starts from the jar the previous one left. So the builder plays the footage while nothing has been skipped. When a layer goes in after a skip, the stage crossfades to the drawn jar (`components/Vessel.jsx`): the food is drawn into the filmed empty jar, with each layer resting on the ones actually in it. The anatomy labels and ml scale follow the same layout (`stackLayers` in `products.js`), so the preview always matches the order.

Shop details (address, hours, phone, email) are `{{placeholders}}` in `client/src/site/siteInfo.js`. Replace them before launch. The Terms page also has a placeholder for your full terms.

## Features

- **Clips that load progressively.**
  - Desktop streams the 1080p originals from the CDN.
  - Phones, Save-Data and 2g/3g connections get the local 720p set (`client/public/clips`, about ¼ of the bytes).
  - The empty-jar poster shows instantly.
  - Clips load one step ahead, not all at once.
  - A pour waits for its clip and shows "Preparing …" if needed.
  - Crossfades start only once the new clip has a frame.
  - To regenerate the 720p set: `npm run clips`.
- **Keyboard and screen readers.**
  - Space / Enter / → adds a layer, P toggles autoplay, Esc starts over.
  - Each step is announced ("Granola added. Total $4.70. Next: greek yogurt.").
  - Focus moves to *Place order*, then to the status.
  - Hidden controls are `inert`.
- **Orders that can't double up.** Each built parfait gets an `Idempotency-Key`. Retries, double clicks and simultaneous requests return the same order. Orders are rate-limited per client.
- **Live status.** The receipt polls the order every 4 s. When staff mark it ready, the card turns to *Ready for pickup*, the tab title changes and a soft chime plays. The progress bar follows the server's estimate.
- **Counter screen** (`/counter`, PIN-protected). Two columns, *Being made* and *Ready for pickup*:
  - oldest orders first
  - new orders are highlighted, with a chime
  - one-click *Mark ready* / *Collected* / *Back to making*

## Project layout

```
shared/products.js      the parfait: layers, prices, theme, media, drawn look, stackLayers + order validation
shared/recipe.js        back-compat names for the parfait (STEPS, totalFor…)
server/src/app.js       Express app (routes, rate limits, static client); index.js connects + listens
server/src/store.js     MongoDB store (Order + Counter) with in-memory fallback, idempotency, statuses
server/src/staffAuth.js X-Staff-Pin check for staff routes
client/src/engine/      buildEngine.js: add/skip timeline (clips, or the drawn pour after a skip), preloading, autoplay, order + polling
client/src/BuilderApp.jsx  the builder page for one product
client/src/components/  Stage, Vessel (drawn layers), Header, Arc, ActiveCard, Receipt, CursorRing, Price, LayerRow, Icon
client/src/site/        the website: SiteApp (router), pages/, components/, site.css, siteInfo.js
client/src/counter/     staff counter screen (its own code-split chunk)
client/public/clips/    720p clips + poster (generated by scripts/make-clips.mjs)
e2e/                    Playwright tests
index.html              original single-file version (no server needed)
```

## API

| Method | Path | Who | Notes |
|---|---|---|---|
| GET | `/api/health` | anyone | `{ ok, store }` |
| GET | `/api/menu` | anyone | the parfait with its base price and steps |
| POST | `/api/orders` | anyone | body `{ layers: [...] }` (any layers, in recipe order), header `Idempotency-Key`; `201` new / `200` repeat; rate-limited |
| GET | `/api/orders/:number` | anyone | status `serving` → `ready` → `collected`, plus `etaSeconds` |
| GET | `/api/orders?active=1` | staff | header `X-Staff-Pin` |
| PATCH | `/api/orders/:number` | staff | body `{ status }` |
| GET | `/api/staff/check` | staff | PIN check for the counter screen |

The server validates the layers (at least one, known keys, recipe order) and prices orders itself. For example, the full parfait is $10.50; granola, compote and berries alone are $6.60. Orders record the `skipped` layer keys for the counter.

## Environment (`server/.env`)

| Variable | Default | |
|---|---|---|
| `PORT` | `5050` | |
| `MONGODB_URI` | `mongodb://127.0.0.1:27017/berrybell` | |
| `STORE` | | `memory` skips MongoDB |
| `STAFF_PIN` | | required for `/counter`; staff API returns 503 without it |
| `AUTO_READY` | `true` | orders turn ready by themselves after 3 min; set `false` when staff use `/counter` |
| `ORDER_RATE_LIMIT` | `20` | orders per client per 10 min |
| `API_RATE_LIMIT` | `300` | API requests per client per minute |
| `TRUST_PROXY` | | set `1` behind a reverse proxy so limits see real IPs |
| `CLIENT_ORIGIN` | `http://localhost:5180` | CORS, comma-separated |
