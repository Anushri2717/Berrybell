# Build prompt — "Parfait Builder · Berrybell Creamery"

Copy everything below the line into your AI builder (Cursor, Lovable, Bolt, v0…).

---

Build a **single self-contained `index.html`** (inline `<style>` and `<script>`, no framework, no build step, no libraries) for a fictional dessert shop called **Berrybell Creamery**. It is a full-screen, **non-scrolling** interactive page where the visitor builds a strawberry parfait in a glass mason jar in seven clicks. Every value below is exact. Follow it literally and do not invent extra sections, copy, images or libraries.

## 0. What the page does (summary)

A tall glass mason jar stands on a pink terrazzo tile in front of a soft pink wall and floor, with blossom-branch shadows at the top right. All of that is in the video clips; you don't draw any of it. Each click:
1. hides the UI,
2. shows a huge faded italic word behind the jar,
3. plays a real photographic pour clip (granola tumbling in, yogurt spooned in, compote swirling, honey drizzling…),
4. brings the UI back with the new layer named on an anatomy list, the stepper turned to the next ingredient and the price counted up.

After step 7 a receipt card slides in. **Place order** turns it into a "Serving…" card, a widely spaced "enjoy" appears behind the jar and the camera pushes in on the finished parfait.

The recipe order never changes: granola → Greek yogurt → berry compote → honey → yogurt cloud → fresh berries → the crunch (optional last step).

## 1. Assets (load these and nothing else)

### Videos
There are seven clips, each 1920×1080, 25 fps, 4.24 s, H.264, with no audio. Each clip starts on the exact frame the previous one ends on, so together they play as one continuous build. Create all seven up front as `<video muted playsinline preload="auto">` (no `controls`, no `autoplay`, no `loop`), stacked in the same box with `position:absolute; inset:0; width:100%; height:100%; object-fit:cover`.

| # | Clip (starts → ends) | URL |
|---|---|---|
| 1 | empty jar → granola layer | https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261208_115749_1f847817-1bde-439e-9b01-0dbe5eeb4c58.mp4 |
| 2 | + thick Greek yogurt | https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261208_115758_93bc3c63-90b2-48a9-bf10-7b8ad3052065.mp4 |
| 3 | + berry compote swirl | https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261208_115802_48abe274-3e87-4fa1-b0d7-8092545c8125.mp4 |
| 4 | + honey drizzle | https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261208_115806_2939e195-9e24-4ebe-a4ff-70753ed07e07.mp4 |
| 5 | + yogurt cloud above the rim | https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261208_115810_244334b2-acea-4313-acb1-236a47fb11b5.mp4 |
| 6 | + raspberries and strawberries | https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261208_115814_4623161b-42d6-4902-acc4-abb4d4511d96.mp4 |
| 7 | + granola crumble, pistachio, mint | https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261208_120046_2b0e20af-d1af-47a2-afa7-8a8ad6c3dd66.mp4 |

Clip geometry is the same in every frame, as fractions of the clip box:
- jar centre x = **0.4945**
- jar body x = **0.396 → 0.594**
- rim y = **0.261**
- base y = **0.833**
- clip edge colour = **#e4c3c8**

### Fonts (Google Fonts)
```html
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=DM+Mono:wght@400;500&display=swap" rel="stylesheet">
```
- **Instrument Serif** 400, normal and italic: logo, names, prices, titles and the big word.
- **DM Mono** 400 and 500: every small uppercase label, spec, counter and receipt row.
- Buttons use `system-ui, -apple-system, 'Segoe UI', sans-serif`.

(Optional: for a fully offline file, embed both fonts as base64 woff2 `@font-face` rules.)

### Icons
All icons are inline 24×24 SVGs: `viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"`.
- granola (clusters): `<circle cx="8" cy="14" r="3"/><circle cx="15" cy="12.5" r="3.5"/><circle cx="11" cy="8" r="2.5"/><path d="M4 19.5h16"/>`
- yogurt (bowl): `<path d="M4 11h16a8 8 0 0 1-16 0z"/><path d="M8 11c0-2.5 1.8-4 4-4s4 1.5 4 4"/>`
- compote (spiral): `<path d="M11 12a1 1 0 1 0 2 0a2.5 2.5 0 1 0-5 0a4 4 0 1 0 8 0a5.5 5.5 0 1 0-11 0"/>`
- honey (drop): `<path d="M12 3c3 4.5 6 7.6 6 11a6 6 0 0 1-12 0c0-3.4 3-6.5 6-11z"/>`
- cloud: `<path d="M7 18h10a4 4 0 0 0 .6-7.95A5.5 5.5 0 0 0 7 9.5a4.25 4.25 0 0 0 0 8.5z"/>`
- berry: `<path d="M12 8c3.5 0 6 2.2 6 5.5S15 21 12 21s-6-4.2-6-7.5S8.5 8 12 8z"/><path d="M9 4.5c1.2 1.5 4.8 1.5 6 0M12 8V3.5"/>`
- crunch (star over a line): `<path d="M12 3l1.8 3.9 4.2.4-3.2 2.8 1 4.1L12 12l-3.8 2.2 1-4.1L6 7.3l4.2-.4z"/><path d="M4 19h16"/>`
- play: `<path d="M8 5.5v13l11-6.5z" fill="currentColor" stroke="none"/>`
- pause: `<rect x="7" y="5.5" width="3.2" height="13" rx="1" fill="currentColor" stroke="none"/><rect x="13.8" y="5.5" width="3.2" height="13" rx="1" fill="currentColor" stroke="none"/>`
- reset: `<path d="M4.5 12a7.5 7.5 0 1 0 2.2-5.3"/><path d="M4.5 4v4h4"/>`

## 2. Design tokens

```css
:root{
  --page:#e4c3c8;  --wall:#f8e6ec;  --accent:#d8738c;  --ink:#3b2530;  --dark:#2a1820;
  --muted:rgba(59,37,48,.55);  --price:#7a1d3a;  --cur:#8b2a46;  --tag:#e2557c;
  --dot:#b0244a;  --mlfill:#a83a5a;
  --ease:cubic-bezier(.22,.8,.24,1);  --push:cubic-bezier(.65,0,.25,1);
  --u:min(1vw,1.6vh);      /* layout unit */
  --sw:1600px;             /* stage width in px, set from JS on every resize */
}
html,body{margin:0;height:100%;overflow:hidden;background:var(--page);color:var(--ink);}
```

Use `--page` as the html/body background so it matches the clip edges.

**Ingredient colours** (used for layer-list dots and the cursor fill):

| Ingredient | Colour |
|---|---|
| granola | #c9935a |
| yogurt | #ffffff |
| compote | #b0244a |
| honey | #d6a24a |
| cloud | #ffffff |
| berries | #e2557c |
| crunch | #9aae5a |

**Behind-jar word colours:**

| Word | Colour |
|---|---|
| the base | #b07a4a |
| greek yogurt | #c79aa8 |
| berry swirl | #b8405f |
| honey | #c99545 |
| cloud | #c79aa8 |
| fresh berries | #c2405e |
| the crunch | #b9894f |
| enjoy | #c47a90 |

## 3. Step data (fixed)

```js
const BASE = 3.50;
const STEPS = [
 {key:'granola', bar:'GRANOLA', name:'Granola',       spec:'House-made granola · 60 g',           btn:'Add granola',      add:1.20, word:'the base',      wordColor:'#b07a4a', dot:'#c9935a', y:77.1, icon:'granola'},
 {key:'yogurt',  bar:'YOGURT',  name:'Greek yogurt',  spec:'Greek yogurt · 100 g',                btn:'Spoon in yogurt',  add:1.40, word:'greek yogurt',  wordColor:'#c79aa8', dot:'#ffffff', y:66.7, icon:'yogurt'},
 {key:'compote', bar:'COMPOTE', name:'Berry compote', spec:'Strawberry-raspberry compote · 80 g', btn:'Swirl in compote', add:1.10, word:'berry swirl',   wordColor:'#b8405f', dot:'#b0244a', y:53.5, icon:'compote'},
 {key:'honey',   bar:'HONEY',   name:'Honey',         spec:'Raw wildflower honey · 15 g',         btn:'Drizzle honey',    add:0.60, word:'honey',         wordColor:'#c99545', dot:'#d6a24a', y:45.0, icon:'honey'},
 {key:'cloud',   bar:'CLOUD',   name:'Yogurt cloud',  spec:'Whipped Greek yogurt · 100 g',        btn:'Top with yogurt',  add:1.20, word:'cloud',         wordColor:'#c79aa8', dot:'#ffffff', y:35.6, icon:'cloud'},
 {key:'berries', bar:'BERRIES', name:'Fresh berries', spec:'Raspberries + strawberries · 30 g',   btn:'Top with berries', add:0.80, word:'fresh berries', wordColor:'#c2405e', dot:'#e2557c', y:28.5, icon:'berry'},
 {key:'crunch',  bar:'FINISH',  name:'The crunch',    spec:'Granola crumble + pistachio · 8 g',   btn:'Scatter crunch',   add:0.70, word:'the crunch',    wordColor:'#b9894f', dot:'#9aae5a', y:19.4, icon:'crunch', optional:true},
];
const FILL_TOPS = [83.3, 72, 61, 47.5, 42, 34, 24, 19]; // ml-fill top (% of stage height) for state 0…7
```
- Base price is **$3.50**; the full total is **$10.50**, or $9.80 without the crunch.
- `state` (0…7) is the number of layers added so far.
- The pill reads `PREVIEW · EMPTY JAR` at state 0, then `PREVIEW · AFTER ` + the uppercase name of the last added layer (e.g. `PREVIEW · AFTER GRANOLA`, `PREVIEW · AFTER GREEK YOGURT`).

## 4. Structure

```
body
├─ .scene (position:fixed; inset:0; overflow:hidden)
│   └─ .stage (position:absolute; left:0; top:0; transform-origin:0 0; 16:9, size set by JS)
│       ├─ 7 × <video class="clip">
│       ├─ .wordmask (inset:0; mask-image = jar-hole canvas)  → .wordinner (inset:0) → span.word
│       ├─ .pill  (fx, reveal)
│       ├─ .ml    (fx, reveal) — line, ticks, labels, fill
│       ├─ .layers (fx) — anatomy rows
│       └─ .jarhit (invisible, clickable)
├─ header (position:fixed; top:0; left:0; right:0; z-index:10)
├─ .arc (position:fixed; z-index:5) — circle outline + 7 items   (fx)
├─ .card (position:fixed; z-index:6)                             (fx, reveal)
├─ .receipt (position:fixed; z-index:7)
└─ .cursor (position:fixed; z-index:50; pointer-events:none)
```

## 5. Stage sizing (JS, on load and resize)

Let `W = innerWidth` and `H = innerHeight`.

**Landscape (W/H ≥ 1):**
```
SW = max(W, H*16/9);
SW = max(SW, W / (2*0.4945));          // centring the jar never exposes an edge
SH = SW*9/16;
edgeFade = false;
if (SH > 1.12*H){ SH = 1.12*H; SW = SH*16/9; edgeFade = true; }
SX = W/2 - SW*0.4945;                   // jar centred horizontally
SY = max((H-SH)/2, max(60, 0.075*H) - 0.085*SH);   // pill always clears the header
```
If `edgeFade` is true, give every video `mask-image: linear-gradient(90deg, transparent, #000 7%, #000 93%, transparent)` (and the `-webkit-` prefix).

**Portrait (W/H < 1):**
```
SH = min(0.66*H, 1.2*W);  SW = SH*16/9;
SX = W/2 - SW*0.4945;     SY = 0.47*H - 0.57*SH;
```
Videos get `mask-image: linear-gradient(180deg, transparent, #000 10%, #000 88%, transparent)` so they fade into the #e4c3c8 page.

Set `.stage` width and height to SW and SH, its transform to `translate(SXpx,SYpx)` (plus the push-in, §10), and `--sw` to `SWpx` on `:root`. Lay out the arc, card and receipt again after every resize.

## 6. Header

Use `display:flex; align-items:flex-start; padding:calc(1.8*var(--u)) calc(2.2*var(--u)); gap:calc(2.2*var(--u))`, left to right:

1. **Logo** "Berrybell Creamery": Instrument Serif, `font-size:max(20px,calc(1.75*var(--u)))`, `letter-spacing:-.01em`, ink.
2. **Tagline** "• REAL FRUIT / GREEK YOGURT / GOODNESS": DM Mono, `max(9px,calc(.62*var(--u)))`, uppercase, `letter-spacing:.12em`, muted. Align it to the logo baseline.
3. **Step bars** (centred, `margin:0 auto`): seven columns, each `calc(4.9*var(--u))` wide, `gap:calc(1.1*var(--u))`.
   - Each column has a 2px bar with background `rgba(59,37,48,.16)` and a label below it: `01 GRANOLA`, `02 YOGURT`, `03 COMPOTE`, `04 HONEY`, `05 CLOUD`, `06 BERRIES`, `07 FINISH`. Labels are DM Mono, `max(8.5px,calc(.58*var(--u)))`, `letter-spacing:.08em`, muted, margin-top 8px.
   - **Done** bars (index < state): use `background-image:linear-gradient(var(--accent),var(--accent)); background-repeat:no-repeat; background-size:0% 100%` → `100% 100%`, with `transition:background-size .8s var(--ease)` so they fill left→right.
   - The **current** bar (index == state, state < 7) is solid `#8b2a46` and its label turns ink.
4. **Right group** (`display:flex; align-items:center; gap:calc(1.6*var(--u))`):
   - Counter `01/07`: DM Mono `max(11px,calc(.8*var(--u)))`. It shows `min(state+1,7)` zero-padded.
   - Price `$3.50`: Instrument Serif `max(24px,calc(2.2*var(--u)))`, colour #7a1d3a. The `$` is a small superscript: `<sup>` with font-size .5em and vertical-align .75em.
   - Two round frosted buttons, `width/height:max(34px,calc(3*var(--u)))`, border-radius 50%, no border, `background:rgba(255,255,255,.62)`, `backdrop-filter:blur(6px)`, `box-shadow:0 4px 14px rgba(59,37,48,.10)`, ink icons at 45 % size. They use `transition:transform .3s var(--ease), background .3s`. On hover: `transform:scale(1.07); background:#fff`.
     - **play**: shows the play triangle, and the pause icon while autoplay is running.
     - **reset**: circular arrow.

## 7. Elements inside the stage

All positions are percentages of the stage. Sizes that scale with the clip use `calc(var(--sw) * k)`.

### Preview pill
- Position: `left:49.45%; top:10.2%; transform:translate(-50%,-50%)`.
- Text: DM Mono `max(10px, calc(var(--sw)*.0073))`, `letter-spacing:.16em`, uppercase, ink, `white-space:nowrap`.
- Background: `rgba(255,255,255,.55)`, `backdrop-filter:blur(6px)`, `padding:.6em 1.4em`, `border-radius:999px`.

### ml scale
- A 1px vertical line `rgba(59,37,48,.18)` at `left:61.2%`, `top:16%`, `height:67.3%` (so it ends at 83.3 %).
- Ticks: 6px horizontal hairlines to the right of the line at 100, 200 and 300 ml, placed at `y(ml) = 83.3 − 67.3·ml/350` (% of stage height). That gives 100 → 64.07 %, 200 → 44.84 %, 300 → 25.61 % and 350 → 16 %.
- Each tick has a label `100`, `200` or `300` beside it, and `350 ml` sits at the top. Labels are DM Mono `max(9px, calc(var(--sw)*.0062))`, muted; the top label is ink, weight 500.
- **Fill:** a 1.5px wide `#a83a5a` bar on the line, anchored at bottom 83.3 %. Its top equals `FILL_TOPS[state]`, so height = `(83.3 − top)%` of the stage height, with `transition:height .9s var(--ease)`.

### Layer anatomy list
- Add one row per added layer, absolutely positioned at `top: STEPS[i].y %`, `left:52%` (inside the jar), with `transform:translateY(-50%)`.
- Each row has a 1px **leader line** (`rgba(59,37,48,.35)`), `width:calc(var(--sw)*.146)`, `transform-origin:left center`.
- The **text** block sits at `left:calc(var(--sw)*.158)` from the row start and contains:
  - a 7px round dot in the ingredient colour (white dots get a `0 0 0 1px rgba(59,37,48,.2)` ring),
  - the name in Instrument Serif `max(15px, calc(var(--sw)*.0158))`. The **newest** row uses `max(17px, calc(var(--sw)*.018))`, so each previous row shrinks back when a new one arrives (font-size transition .6 s),
  - the spec beneath it in DM Mono `max(9.5px, calc(var(--sw)*.0068))`, muted.
- On entry the line goes `scaleX(0)` → `scaleX(1)` over .7 s on the ease. The text goes from `opacity:0; translateX(10px)` → `opacity:1; translateX(0)`, with opacity over .6 s and transform over .7 s on the ease, delayed .15 s.

### Big word behind the jar (jar-shaped hole)
- `.wordmask`: `position:absolute; inset:0; pointer-events:none; mask-image:url(<dataURL>); mask-size:100% 100%; mask-repeat:no-repeat` (add the `-webkit-` versions).
- `.wordinner`: `position:absolute; inset:0; transform-origin:49.45% 20%` (counter-scaled during the push-in, §10).
- `span.word`: `position:absolute; left:0; right:0; top:36%; transform:translateY(-50%); text-align:center` (so the word sits 14 % above centre). Instrument Serif **italic**, `font-size:calc(var(--sw)*.155)`, `letter-spacing:-.02em`, `line-height:1`, `white-space:nowrap`, `opacity:0; transition:opacity .45s var(--ease)`. Class `.show` sets opacity to **.36**.
- **Mask canvas** (build once at startup):
  1. Make a 1280×720 canvas and fill it white.
  2. Set `globalCompositeOperation='destination-out'` and `filter='blur(3px)'`, then fill the jar silhouette in black:
     - straight sides from x 507 to x 760, down to the base at y 600 (bottom corners rounded with radius 26),
     - shoulders: from y 240 the sides curve in to a neck x 520→747,
     - the neck runs up to the rim at y 188,
     - plus an ellipse over the contents' crown at centre (633,170), radii 118×62.
  3. Use `canvas.toDataURL()` as the mask image.

  The letters therefore always sit behind the jar.

### Jar hit-area
An invisible element at `left:39.6%; top:20%; width:19.8%; height:63.3%; cursor:pointer`. Clicking it runs one step.

## 8. Arc stepper and active card (fixed overlay, left of the jar)

Work in screen pixels:
- `cx = SX + 0.4945*SW`, `cy = SY + 0.57*SH`, `u = min(innerWidth/100, innerHeight*1.6/100)`.
- `R = min(SW*(0.4945-0.396)*3.3, cx - max(130, 9*u))`.

**Circle outline:** a fixed div at `left:cx-R; top:cy-R; width/height:2R`, `border:1px solid rgba(59,37,48,.22)`, `border-radius:50%`, `clip-path:inset(0 50% 0 0)` so only the left half shows.

**Items:** Item `i` has angle `θ = 155 + (i − state)·18` degrees (maths convention: 180° = left, 90° = up).
- The active item sits at 155° (upper left). Past items (i < state) rise toward the top; upcoming items wait below.
- Place each item with a zero-size wrapper at (cx,cy) and `transform: rotate(-θdeg) translateX(Rpx) rotate(θdeg)`. Because the function lists match, a transform transition moves items **along the arc**: `transition: transform .9s var(--ease), opacity .6s var(--ease)`.
- Hide an item (`opacity:0; pointer-events:none`) if `i − state < −2`, if `i − state > 3`, or if its y (`cy − R·sin θ`) < `max(84, 7u)` (under the header).
- Past items have opacity .5; everything else is 1.
- **Inactive icon:** a circle `max(36px, calc(3.1*var(--u)))`, `background:#f6dfe6`, `box-shadow:0 0 0 calc(.45*var(--u)) rgba(255,255,255,.7)`, ink icon at 50 %. Past icons have a white background. A serif label sits to the right: Instrument Serif `max(15px, calc(1.35*var(--u)))`, `rgba(59,37,48,.62)`, `margin-left:1u`, nowrap.
- **Active icon:** grows to `max(48px, calc(4.4*var(--u)))` with `background:var(--accent)`, a white icon and `box-shadow:0 0 0 calc(.7*var(--u)) rgba(216,115,140,.18), 0 0 calc(3*var(--u)) rgba(216,115,140,.45)`. Its label hides. Animate width/height over .9 s on the ease. Clicking the active icon runs a step.
- On first layout, set the items with `transition:none`, then re-enable transitions on the next frame.

**Active card** (fixed):
- Position: `left = activeIconRightEdge + 1.6u`, vertically centred on the active icon (`transform:translateY(-50%)`).
- Title row: a 7px dot `#b0244a` + the name in Instrument Serif `max(24px, calc(2.1*var(--u)))`. On step 7 an outlined chip `OPTIONAL` follows: DM Mono 9px, tracking .14em, 1px muted border, radius 999px, padding 3px 8px.
- Spec: DM Mono `max(10px, calc(.72*var(--u)))`, muted, margin 4px 0 14px.
- Dark pill button:
  - `background:#2a1820; color:#fff; border:0; border-radius:999px; padding:.85em 1.1em .85em 1.4em; font:500 max(12px, calc(.95*var(--u))) system-ui,-apple-system,'Segoe UI',sans-serif`
  - `display:inline-flex; gap:.8em; align-items:center`
  - `box-shadow:0 6px 18px rgba(42,24,32,.18)`
  - Text: e.g. "Add granola", followed by a chip "+ $1.20" (DM Mono .78em, `background:#e2557c`, white, radius 999px, padding .35em .7em).
  - Hover: `translateY(-2px)` and `box-shadow:0 12px 26px rgba(42,24,32,.26)`, transition .3 s ease.
- Step 7 only: an underlined link below the button, "Finish without crunch →" (system sans 12px, muted, underline offset 3px, margin-top 12px). It skips the crunch and goes straight to the receipt.

## 9. Receipt (after the last step)

A fixed card `width:310px`:
- `background:rgba(255,250,251,.92); backdrop-filter:blur(10px); border-radius:14px; padding:22px 22px 18px; box-shadow:0 24px 60px rgba(59,37,48,.14); overflow:hidden`.
- Position: `left = max(24, arcLeft − 7u)` where `arcLeft = cx − R`, and `top = max(90, cy − 210)`.
- Hidden state: `opacity:0; transform:translateX(-40px); pointer-events:none`. Shown: `opacity:1; transform:none`, with `transition: opacity .6s var(--ease), transform .8s var(--ease), height .6s var(--ease)`.

**Order pane:**
- `ORDER SUMMARY`: DM Mono 10px, tracking .14em, muted.
- `Your parfait, composed.`: Instrument Serif 28px, line-height 1.05, margin 6px 0 14px.
- A ruled list of DM Mono 11px rows (flex, space-between, padding 7px 0, `border-top:1px solid rgba(59,37,48,.1)`):
  - `Mason jar` | `350 ml`
  - `Base` | `$3.50`
  - then one row per added layer: name | `+ $1.20` etc.
- A `TOTAL` row (DM Mono 10px tracking .14em muted) with `$10.50` (Instrument Serif 30px, #7a1d3a) and a top border.
- Full-width dark pill `Place order →` (same style as the card button, centred, margin-top 16px).

**Serving pane** (replaces the order pane in the same card):
- `ORDER #0427` (same label style).
- `Serving…` (Instrument Serif 28px).
- Text in system sans 13px, line-height 1.5, muted: "Your parfait is being layered at the counter, the same way you built it. Ready in about three minutes."
- A 2px progress track `rgba(59,37,48,.12)` whose accent fill goes `width:0` → `100%` over **3.2 s linear, .4 s delay**.
- An underlined link `Build another ↺`.

**Pane switch:**
1. Lock the card's height to the order pane's height.
2. Crossfade the two panes (.45 s): both are absolutely stacked, the order pane fades out and the serving pane fades in.
3. Animate the card height to the serving pane's height (.6 s).

## 10. Motion and interaction

**Reveal on load.**
- Park clip 1 on its first frame (`currentTime = 0`, paused, visible). This is the empty jar.
- When it fires `loadeddata` (or after 1.5 s at the latest), add `.in` to the body. Elements with `.reveal` go from `opacity:0; transform:translateY(14px)` to visible over **1 s** on the ease, with these `transition-delay`s:

| Element | Delay |
|---|---|
| logo | .05 s |
| tagline | .15 s |
| step bars | .25 s |
| right group | .3 s |
| pill | .45 s |
| card | .5 s |
| scale | .55 s |

  The pill keeps its centring transform, so compose it as `translate(-50%,-50%) translateY(14px)`. The arc fades in with the card.

**One step** (from the card button, the jar hit-area or the active arc icon; ignored while `busy`):
1. Set `busy = true`. Set the word text and colour to `STEPS[state]`, then add `.show`. Add `pour` to the body: every `.fx` element (tagline, step bars, counter, pill, ml scale, layer list, arc, card) gets `opacity:0` with `transition:opacity .28s`, the arc items go to 0, and the cursor ring un-fills.
2. After **260 ms**:
   - Take clip `state` (0-based), set `currentTime=0` and `playbackRate=1.6`, then call `play()`.
   - If it is not clip 1, bring it above the previous clip with `opacity:0` → `1` over **.32 s linear** (crossfading over the previous clip's last frame). Hide the old clip 360 ms later (`opacity:0`, behind).
3. Watch the clip with `requestVideoFrameCallback`, falling back to `requestAnimationFrame`. When `currentTime ≥ 4.0`:
   - `pause()` and set `currentTime = 4.0` (it rests on the new jar state).
   - `state++` and remove `.show` from the word.
   - Update the UI: step bars, counter, card content (the next step), pill text, the newest layer row (animates in), the ml fill (rises), and the arc (rotates 18° to the next ingredient).
   - Count the price from the old total to the new one over **650 ms** with ease-out cubic (`1 − (1−t)³`), formatted to two decimals.
4. **180 ms** later, remove `pour` (the UI fades back in .28 s). **650 ms** later, set `busy = false`.
5. If `state === 7`, or "Finish without crunch →" was clicked (no clip plays; finish at state 6): add `done` to the body (the arc and card fade out and become non-interactive). **250 ms** later, fill and show the receipt.

**Place order.**
- Switch panes (§9). Set the word to `enjoy`: colour #c47a90, `font-size:calc(var(--sw)*.20)`, `letter-spacing:.42em`, `padding-left:.42em` (to re-centre). Add `.show`.
- The layer list, ml scale and pill fade out.
- **350 ms** later, push in:
  - `k = 1.55` (landscape) or `1.35` (portrait).
  - Pivot `px = 0.4945·SW`, `py = 0.20·SH` (stage coordinates).
  - Stage transform: `translate(SX,SY) translate(px,py) scale(k) translate(-px,-py)`, with `transition: transform 1.6s cubic-bezier(.65,0,.25,1)`. The crown stays in view and the jar base runs off the bottom.
  - Counter-scale `.wordinner` with `scale(1/k)` about the same point (its transform-origin is 49.45% 20%), same duration and curve, so the letters keep their size while the jar grows.

**Build another ↺ / reset button.**
- Reverse the push-in (same transforms back to identity, **1.1 s**). Hide the receipt and word, and remove `done`/`pour`.
- Set state to 0, the price to $3.50 and clear the layer list and fill.
- Show clip 1 parked at `currentTime 0` with every other clip hidden and paused. Reset the receipt panes and the progress bar.

**Play button.**
- Toggles autoplay: run steps one after another with a **700 ms** pause between them, and stop at the receipt (the icon returns to play).
- Pressing play while the receipt is showing resets first and starts again after **1.2 s**.
- Any manual click still works; autoplay simply waits for `busy` to clear.

**Cursor ring** (mouse only; skip if `matchMedia('(pointer:coarse)')`):
- A 34px circle with a `1.5px solid rgba(59,37,48,.55)` border, centred on the pointer via transform.
- Position is lerped by **0.2 per frame** in a rAF loop. The native arrow cursor stays visible.
- Over the jar hit-area (and not `pour`/`done`) it grows to **58px** and fills with `STEPS[state].dot` (white layers use `#fbf3f5`) at opacity .9.
- Size, background and border transition .35 s on the ease.

## 11. Responsive: portrait (`@media (max-aspect-ratio: 1/1)`, plus the JS branch)

- **Header:** keeps the logo, price and the two round buttons. Hide the tagline and counter.
- **Step bars:** move to a fixed full-width row at the bottom (`left:16px; right:16px; bottom:14px`), seven bars with `flex:1`, gap 6px, labels hidden.
- **Stage:** uses the portrait box from §5.
- **Arc:** becomes a horizontal row of icons centred under the jar at `y = SY + 0.93·SH`, with item `x = W/2 + (i − state)·max(46, 9u)`. The active icon is in the middle. Use the same visibility window (−2…+3). Labels and the arc outline are hidden. Use `transform: translate(x,y)` with the same .9 s transition.
- **Layer list:** hidden (the pill still names the last layer).
- **Card:** centred under the icon row, `left:5vw; right:5vw; text-align:center`, with the button centred.
- **Receipt:** centred horizontally, `bottom:16px`, `width:min(310px, 100vw − 32px)`. It slides **up** 40px (`translateY(40px)` → `0`) instead of from the left.

## 12. Reduced motion

With `@media (prefers-reduced-motion: reduce)`:
- Set every transition and animation duration to `0.01s`.
- In JS, if `matchMedia('(prefers-reduced-motion: reduce)').matches`, clips don't play. Each step sets the clip's `currentTime = 4.0`, waits for `seeked`, shows it and then runs the same state update.

## 13. Quality bar

- There must be no scrollbars at any size and no edge of the clip may show (apart from the intentional edge fades).
- At 1440×900, 1920×1080, 1280×600 (short and wide: edge fade on), 390×844 and 768×1024 (portrait), the pill clears the header and the jar stays centred.
- The arc, card and receipt stay inside the viewport.
- Videos never show black frames: always crossfade over the previous clip's held last frame.
- No console errors. Wrap `play()` in a `.catch(()=>{})`.
