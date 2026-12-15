# The kit2d gesture library: design

**Status:** designed on 2026-12-11 by the main session; reviewed against the kit code the same day (fixes marked « review, 2026-12-11 »). The founder approved it in principle (« the best part … so wide »). Not yet built.

**Root:** `apps/web/src/lessons/common/gameworld/kit2d/gestures/`. Short names below: `K/` = `apps/web/src/lessons/common/gameworld/kit2d/`, `GW/` = `apps/web/src/lessons/common/gameworld/`.

**Sources:**
- a read-only study of the hand code in the 2D worlds (about 120 built gestures listed with file:line);
- the list of gestures needed by the remaining lessons, 6e–3e;
- the tape / bench / place contract;
- two competing designs: A (« primitives ») and B (« catalogue »).

This page merges them:
- **B's catalogue of named gestures is the API that agents call.**
- **A's pure primitives are what each named gesture is built on.**

Where A and B disagreed, §13 records the choice and why.

---

## 1. Why

The founder's words, 2026-12-11: « **The library must be the best part, it must be so wide so it gives more options** ».

What we have today:
- Every world re-codes its own hand. Examples:
  - `nestBoxes/places/scie.js:92-114` drags a stop along a ruler.
  - `muralWall/places/pochoir.js:189-215` drags a stencil grip along a ruler. It is the same gesture, coded a second time.
- The « slide » helper exists in five near-identical copies, and they drift apart:
  - `nestBoxes/places/common.js:69-98`
  - `honeyHarvest/places/common.js:21-50`
  - `schoolbagDay/places/common.js:21-46`
  - `automataMuseum/places/common.js:70-95`
  - `muralWall/places/common.js:194-217` (slideX)
- `kit2d askNumber` (`K/place.js:154-198`) has four re-implementations:
  - scienceStand
  - panoramicTower
  - partyRoad
  - affichesDuVernissage
- The lab formula for a 1-D grip is duplicated word for word: `nestBoxes/labs.js:196` = `muralWall/labs.js:379`.

Each copy carries its own breaches of the founder's rules:
- a handle that jumps under the finger;
- − / + that do not repeat when held;
- a click that solves the task for him;
- a refused piece that vanishes instead of gliding back;
- a drop refused at the edge of a wide table;
- a gesture with no mouse-only path, no keyboard path and no typed path.

There are also tape bugs:
- a cancel reads clientX 0;
- a right button is accepted on replay;
- holdRepeat adds one more press on replay.

So the library is:
1. **Wide.** Every gesture the remaining lessons need has a named entry, from the saw stop to the Scratch-like blocks. A lesson agent picks a verb and does not invent a hand.
2. **Right once.** Every founder rule and every tape rule is enforced in the core. A gesture built on it cannot break them.
3. **The base of every new place and every bench.** The existing worlds keep working, and they move onto it when they are next touched (§11).

---

## 2. What it holds, and what it never holds

### It holds: the code under the hand

| Area | Holds |
|---|---|
| Pointer | One left-button, primary pointer at a time; capture on the scene svg; grab offset kept; a dead zone that tells a tap from a drag; cancel without reading coordinates; a live gate |
| Geometry | Supports (axis, segment, ray, line, circle, arc, polyline, bezier, curve), scales (linear, log10, profile, custom), snap sets (step, list, ticks, rationals, angles, lattice, magnet), regions (rect, circle, polygon, capsule, arcBand, band, union), transforms, polygon cut and cover, exact intersections, right-triangle solver, exact fractions and decimal strings |
| Value | Clamp (const or function of state), snap, wrap / unwrap, magnets that snap and never judge, the same value from every source (drag, key, step, typed, tap, api) |
| Drop | Accepted anywhere on the target's **shape**, with a reach pad; a refused or missed piece **glides back**; it never vanishes or jumps home |
| Alternatives | Keyboard (arrows, Shift, Home/End, Tab between pieces, Space/Enter, Escape, R/F, 1–9); the typed twin (a field bound both ways); − / + held repeat that accelerates (tape-safe); a mouse-only click path that never decides for him |
| Housekeeping | Sound hooks (material sounds only), a11y attributes plus one live text per scene, the neutral overlay (focus ring, target halo, rubber band, ghost of the previous try, swept arc, guides), motion through `update(dt)`, the commit-and-run button, the multi-field typed ask |

### It never holds: what each lesson draws and says

- **No drawing of a story object.** No knob, saw, wheel, tracing paper, wall or Zéro. The world draws every object from its own state, in its own style, and pastes `h.attrs(id)` on the node it wants the hand to take. A student never sees two identical places.
- **No word of judgement.** The library never says « faux », plays `bad`, shows the right answer or chooses for him. `accepts()` returns `true | { say, family, sound }`, and only `=== true` accepts. The sentence is the world's. The library only says the **rule** of a typed field (« un nombre entier de 0 à 360 »).
- **No lesson name, no story text, no voice.** A gesture never speaks, so « never cut the voice » is untouched.
- **No clock and no chance of its own** (§3, C1–C2).
- **No reset of what he set.** Only the world calls `ctl.set`. « What he sets stays » is the default.

### Founder rules → where the library enforces them

| Founder rule | Mechanism |
|---|---|
| Every piece related to the lesson answers the hand | Any world node with `h.attrs(id)` is a hand target, and every value gesture has a `zone`. Building interactivity costs one line, so a lesson has no excuse for a dead piece |
| A number is never reached press by press | `hold` repeats and accelerates; `twin` lets him type; `stamp` / `transfer` take a typed count (`batch`) instead of one drag per unit. `pressesTo()` is pure, so tests assert a press budget |
| A drop is accepted anywhere on the target object | `region.contains` + reach pad (`targets.pick`); thin sides get a capsule of at least 28 units |
| A refused piece glides back | The session owns the glide (`snap.glide` through `later`). No code path makes a piece vanish |
| What he sets stays | Gestures never reset; `ghost` shows his previous try; moving a centre never resets the angle or ratio |
| Nothing scrolls, one screen 1366×768 | Dock controls are fields and buttons only (C4); the gallery screenshots every stage at 1366×768 |
| The world judges, never « faux » | `accepts()` contract; the refusal sound is `bump`, never `bad` |
| Replay-exact | §3: injected `later` / `rand`, quantised points, tape-thinned samples, no `click()` |
| Choices shuffled on screen | `choiceRow` and `labelDrop` deal their lists with `num.shuffle(list, ctx.rand)` (`K/num.js:27`) by default. `tap` hits objects the world drew and placed, so it deals nothing |
| A wrong answer never reveals the right one | Magnets, `turn` targets and `rigid` targets pull to **every** candidate, never to the answer alone (§5.4); a halo marks where a piece will land, never whether it is right |
| No fine motor skill is ever the obstacle | Generous regions, magnets, `minRadius` for turns, a click path and a keyboard path for every gesture |
| The alignment is always visible (rejected sighting step) | `align` always draws the sight line; there is no option to hide it. A visible line does not make a sighting step acceptable: any use of `align` in the papillon or réciproque lessons goes to the founder as a proposition first |

---

## 3. The contract: tape, place, bench

The library is designed against these facts of the kit (line numbers as of today).

### 3.1 The tape (`K/resume.js`)

- It listens on `window` in the capture phase (`resume.js:182-269`), so it records events a place later refuses.
- Pointer tokens are `d`/`m`/`r`/`x` (`resume.js:95-96`). x,y are measured against the scene box, 3840 units per box width (`resume.js:36`, `boxOf` `:166-172`).
- A move is kept only every 24 units, and the last move before the release is always kept (`:194-223`).
- The kept/dropped test compares **unrounded** box units against the last kept **unrounded** point (`:199-204`), while the token stores `Math.round` of them (`b36`, `:97`, `:181`). So at replay a place sees only the kept points, rounded: two kept points may be less than 24 apart once rounded, and a point the live place saw may not exist at all.
- Replay sends events to the recorded node with `clientX = box.left + units × box.width / 3840` (`:276-292`): a replay on another screen size gives the same units, not the same pixels.
- Other tokens: `k` = click (`:224-235`); `i`/`h` = input/change with the full value (`:236-245`); `y`/`Y`/`z` = keydown / repeat / keyup (`:253-269`); `+n`/`=id` = planned steps (`:133-163`); `w` = motion time (`:396-408`).
- On replay every pointer becomes pointerId 1, primary, mouse, button 0 or −1 (`:283-294`).
- During replay, `setPointerCapture` and `releasePointerCapture` are no-ops (`:369-377`). A piece still in the air at the end gets an `x` (`:383-384`).
- Node paths: `pathOf` / `nodeAt` (`:66-93`) store child indices plus the first 18 characters of the button label. If a node is missing at replay, the tape stops there (`:378`).
- The tape is capped at 5000 tokens (`TAPE_MAX`, `:34`).
- What counts as the stage's (`world2d.js:442-449`): never the lab, Zéro's card, the ▶ keys or the fiche bench. Keys are recorded only when `M.isOpen() || !scene.paused` (`world2d.js:451`).

### 3.2 The rules a gesture obeys

| # | Rule | How the library meets it |
|---|---|---|
| C1 | No clock or chance of its own. Delays go through the injected `later` (place: `ctx.later` / `ctx.afterVoice`, `world2d.js:236, 1209`); chance comes from `ctx.rand`; long motion goes through `update(dt)` (`world2d.js:1476-1478`) | `env.later` and `env.rand` only. `env` has **no `now`** at all. Generation numbers stand in for cancellable timers, because `ctx.later` cannot be cancelled (`resume.js:145-163`). `resume.test.js:78-85` today scans only `<world>/places/`; it will also scan `K/gestures/**` (§10.1). Motion replays in steps of 50 ms (`resume.js:321-327`) where the live loop used frames of about 16.7 ms, and the total is kept to the microsecond only. So a motion verb's state is a **closed-form function of the elapsed time** (no step-by-step integration such as `v -= k·v·dt`), clamped at its end, and anything decided from it (a lever's held time, a spin's stop) is snapped to a whole value at a settle point |
| C2 | Never decide by elapsed time (replay `now` jumps 1000 ms per `d`, `resume.js:278, 391`) | No double tap, no flick speed, no `timeStamp`. A long press is a `later` step that checks state. Hold ticks are planned steps. Spin turns come from the drag's **distance** |
| C3 | Live and replay feed a gesture **the same point sequence** | (Corrected by the review of 2026-12-11.) Rounding alone is not enough: the tap-vs-drag decision, ticks, `onMove` writes and every `sample:true` gesture depend on **which** points arrive, and at replay only the tape's kept points arrive (§3.1). So, for **every** gesture, not only `sample:true` ones: **live**, the session runs the tape's own thinning rule (`quant.thin`, the same function `resume.js` uses, on the same unrounded box units and the same anchor) and holds back the last dropped point as the tail, delivered just before `pointerup`, as the tape does (`resume.js:219`); **at replay** (`env.replaying()`), it never re-thins and takes every point as it comes. Every point is then `quant.q`: rounded in **box units**, as the tape rounds them, and mapped to the svg by a **pure formula** (§5.1), never through `getScreenCTM` of a pixel point. Live and replay states are then byte-equal at any screen size. The dead zone is decided on these points only |
| C4 | Pointer coordinates only inside the scene svg. The dock is 380 px pinned right (`kit2d.css:455-457`); the scene keeps its 960/712 aspect (`kit2d.css:446-450`) | No gesture drags in the dock. Dock controls are fields, buttons and native range inputs, recorded as values or clicks |
| C5 | Every target node sits at the same path at replay | Live and replay run the same code, so a node made the same way in both is safe. What matters is a tape saved by **older** code: `pathOf` stores child indices (`resume.js:66-80`), so a node inserted **before** a recorded target shifts it. The library inserts only two things, placed so that no recorded target moves: the overlay `<g>` inside the svg after `front` and before `drag` (the drag layer has `pointer-events:none`, `kit2d.css:1126-1128`, so it is never a recorded target), and **one** live text owned by world2d **outside** `stage` and `modal`, so it is in no path at all (§5.1). No `elementFromPoint` (`tunable/hand.js:41` does). Labels carry no voice or sound state |
| C6 | Capture on the svg, looked up at call time | `env.svg.setPointerCapture?.(id)`. Never on a piece (the gps.js:265-268 pattern), never `hasPointerCapture`, never `lostpointercapture`. A drag ends only on `pointerup` / `pointercancel` |
| C7 | Never dispatch DOM events | Steps, commits and drops call handlers directly. A lint test greps for `.click(` and `dispatchEvent` |
| C8 | Keys only through the module's `key(e)` / `keyUp(e)` (`world2d.js:1448-1459`) | `h.key` / `h.keyUp` are returned for the place to forward. One step per keydown, `e.repeat` treated the same live and at replay. No held-key state (the lever toggles on Space) |
| C9 | Hover changes nothing that is kept | Hover only paints the halo (CSS or overlay), never state |
| C10 | Left button, primary pointer only | The session refuses everything else and checks `pointerId` on move and release. A one-line tape fix needs the founder's word (§12): `resume.js` pointerdown records only `e.button === 0 && e.isPrimary !== false` |

Known pitfalls, each closed by construction:
- **P1:** holdRepeat adds one press on replay and leaks window listeners → `core/hold.js`.
- **P2:** typed numbers are lost → `twin` flushes before every press, never rewrites the field he is typing in, and listens to `input`.
- **P3:** steering sticks after the pause or the lab → no held keys.
- **P4:** right button and second finger → C10.
- **P5:** listeners outlive the place, because `ctx.on` is world-scoped (`world2d.js:231, 1208`; `dom.js:17-45` removes them only when the world is disposed) → `env.on` keeps its own list of removers, emptied by `h.dispose()`, and every handler first checks `svg.isConnected` (a place that forgets `dispose` leaves inert listeners, never live ones).
- **P6:** a click after a redraw never comes → taps fire on pointerup or pointerdown, never on `click`.
- **P7:** capture on a redrawn piece → C6.
- **P8:** the bench rescales under his hand → `freeze` hook (`bench.js:219`).
- **P9:** tape size → no state writes on moves that do not change the snapped value; long motions run through `update`.

### 3.3 Place (`K/place.js`) and bench (`K/bench.js`)

**Place:**
- `scene()` (`place.js:52-80`) builds the shell (`console.js:146-213`): an svg `[data-<P>-svg]` in `[data-<P>-scene-box]`. The layers `things`, `pieces`, `front`, `drag` are written by **`place.js:58`** into the art string, not by `console.js`. The scene box keeps the aspect 960/712 (`kit2d.css:446-450`) and the svg fills it (`width/height:100%`, « meet » letterbox when the viewBox has another shape). Today every world passes 960 × 712, but `placeShell`'s default `h` is 768 (`console.js:146`).
- `carry()` (`place.js:86-151`) uses `dropSnap` radius 90 to a target **centre** (`:133`). It does not check the button or the pointer id.
- ctx (`world2d.js:1193-1215`) gives `on`, `later`, `afterVoice`, `rand`, `now`, `sfx`, `touch`, `field`, `button`.

**Bench:**
- Mounted by `fiche.js:131-137`. Each change rewrites the svg (`spec.draw`).
- `data-drag` / `data-press` are delegated on the svg (`bench.js:201-223`). Left button only, one pointer (`:203, 225, 229`).
- Grab offset (`:214-217`), height frozen while held (`:219`), capture on the svg (`:220`). Settle happens only on release (`:236-237`).
- Typed vars are judged after 900 ms on a real `setTimeout` (`:148-173`). This is allowed because the bench is off the tape (`world2d.js:446`).

**The library keeps both APIs:**
- `carry(ctx, sc, o)` and `askNumber(ctx, sh, o, done)` keep their signatures and are re-based on the library.
- The bench keeps `data-drag="id[:arg]"`, `spec.drag[id]([x,y], v, v0, arg)`, `data-press` and settle-on-release.

### 3.4 Helpers reused, not rewritten

- `K/snap.js`: `snapRotate` (:16), `dropSnap` (:22, kept for old code), `glide` (:32).
- `K/bench.js`: `clamp` (:27), `fieldValue` / `fieldRule` (:30, :38), `gripSvg` (:246).
- `K/console.js`: `field` (:27, caret and « ⌨ tape le nombre »), `button` (:60), `toSvg` (:169-180).
- `K/num.js`: `typed` (:17), `fr` (:7), `shuffle` (:27).
- `K/graph.js`: `G.px` / `G.py` (:38), so a lattice or axis track can be built on a kit graph.
- The `HOLD` timing table from `common/holdRepeat.js:9`. Only the table is reused; the mechanism is not tape-safe.
- Sounds (`world2d.js:313-336`): tap, good, great, bad, bump, bonus, up, down, whoosh, page.

---

## 4. Layout

```
kit2d/gestures/
  index.js            export { hand, track, geom, shape, quant }  ·  hand.place(ctx, sc) · hand.bench(svg, toView, kit)
  geom/               PURE: no DOM, no clock, no Math.random (A's primitives)
    vec.js            add sub mul dot cross len dist norm perp lerp angleOf unwrap rot eq
    support.js        axis segment ray line circle arc polyline bezier curve(f) path(fn) → Support
    scale.js          linear log10 profile(areaAtHeight) piecewise custom → Scale
    snapset.js        step list ticks rationals angles lattice magnet compose none → SnapSet
    ruler.js          ruler({support, scale, snap, min, max, wrap}) → Ruler (THE 1-D value object, place AND bench)
    region.js         rect circle polygon capsule arcBand band union inset → Region
    transform.js      translate rotate reflect scale(homothety) compose apply unwrap coincide
    polygon.js        area centroid contains cut clipHalfPlane overlap covers
    intersect.js      lineLine lineCircle circleCircle segSeg (exact)
    solve.js          rightTriangle triangleBySides lawOfCosines
    exact.js          frac {n,d}; decimal strings: shiftComma, sciOf
    chance.js         spinPlan(rand, sectors, o), draw(rand, device, n)
    parse.js          typed(s, kind): number whole signed fraction sci angle pair (wraps num.typed) → {ok,v}|{ok:false,rule}
    space.js          cavalier iso orbit project sectionOf latLon↔xyz netFold
  tracks/             B's « tracks »: thin factories over geom (support+scale+snap) for the verbs
    line.js path.js angle.js diagonal.js lattice.js stops.js log.js columns.js
  core/
    env.js            envForPlace(ctx, sc) · envForBench(svg, toView, kit) (the ONLY file allowed setTimeout)
    quant.js          TAPE_UNITS / TAPE_STEP imported from resume.js; q(at); thin(prev, p)
    session.js        createHand(env, opts) → Hand: the one pointer session of a scene + registry of gestures
    dial.js           the value object every number-setting gesture shares
    targets.js        pick(at, targets, {pad, fits}) → {target, verdict:'ok'|'refused'|'miss'}; glide back
    timing.js         generation-guarded after / debounce / ticker; glideTo (wraps snap.glide)
    keys.js           internal focus model, default keymap, direction-aware arrows, target-hop for carries
    hold.js           tape-safe − / + with acceleration; pressesTo() (pure)
    twin.js           field ↔ dial; flush; debounce through later; never rewrite the field being typed in
    ask.js            multi-field typed answer (row, fraction, a÷b, pair, between); askNumber compat
    sound.js          material sound hooks → env.sfx
    overlay.js        neutral svg in the 'hand' layer: ring, halo, band, ghost, plate, arc, guides
    a11y.js           attrs(id) strings; the scene's one live text
    motion.js         update(dt) driver for long animations
  value/   slide range stretch level levels stops ratchet slideOn point turn crank scrub lever sweep steps choiceRow
  pieces/  carry sortInto slots orderRow swapSeats pairUp link labelDrop stack transfer stamp deal span plug
  press/   tap board cells brush lasso commit
  figure/  rigid enlarge centre drawSegment cut assemble split triangle align repeat tile rulerTool protractor
           compass setSquare fold loupe
  space/   plane view foldNet cubes globe
  chance/  spin roll sectors
  algebra/ balance cancel comma units
  code/    blocks defineBlock runner gridPath
  __tests__/ (see §10)
```

Outside kit2d, because they name things:
- `GW/handGallery/`: a dev/teacher-only world, prefix `hg`, on its own dev route (not `?monde=…`, §10.2). It has one place file per family, so agents never share a file.
- `apps/web/e2e/hand-gallery.mjs`.

`K/index.js` gains `export * as gestures from './gestures/index.js'`.

---

## 5. API per module

### 5.1 `core/env.js`: the only door to the outside

```js
Env = {
  svg,                 // place: sc.sh.svg   bench: its svg
  toSvg(e) → [x,y],    // place: sc.sh.toSvg (console.js:169)   bench: toView(e.clientX, e.clientY)
  on(target, ev, fn),  // addEventListener + its own remover list (h.dispose); every handler first checks svg.isConnected (P5)
  later(fn, ms),       // place: ctx.later (taped)   bench: setTimeout (off tape)
  replaying(),         // place: ctx.replaying (NEW in world2d ctx, = rec.replaying)   bench: () => false  (C3)
  rand(),              // place: ctx.rand   bench: none → chance gestures refuse a bench env without rand
  sfx, touch?(),       // ctx.sfx, ctx.touch
  layer(name, svg),    // sc.set: the library writes only 'drag' and 'hand'
  field?, button?,     // ctx.field / ctx.button (place only): twins, steppers, commit, ask
  say?(text, tone),    // ONLY for a typed field's rule sentence
  tape,                // { units: 3840, step: 24, box: the scene box node, view: [w, h] } for quant; bench: null (no quantisation)
}
envForPlace(ctx, sc) · envForBench(svg, toView, kit)
```

**`quant` (C3), place only.** From a pointer event:
1. `u = [(e.clientX − box.left), (e.clientY − box.top)] × 3840 / box.width`, read from the **scene box** (the node the tape measures, `resume.js:166-172`), never from the svg;
2. live only: `thin` (the tape's rule, imported from `resume.js`) decides whether this point is delivered now or held as the tail;
3. `n = Math.round(u)` (the tape's own rounding);
4. svg point by a **pure** formula of `n`, the box aspect 960/712 and the viewBox `[w, h]` with « meet »: `s = min(3840 / w, 2848 / h)`, `off = ((3840 − w·s) / 2, (2848 − h·s) / 2)`, `at = ((n − off) / s)`. No `getScreenCTM`, no pixel: the result is the same number on every screen and at replay.

**Shell change (kit-owned):**
- `place.js:58` (`scene()`) adds a `hand` layer `<g data-<P>-layer="hand" class="k2-hand">` between `front` and `drag`, with `pointer-events:none`. A world that builds its own layers outside `scene()` gets it appended by `hand.place` as the svg's **last** child.
- world2d owns **one** visually hidden `<p class="k2-sr" aria-live="polite">`, placed outside `stage` and `modal` (so it is in no tape path), and passes it as `ctx.announce(text)`.
- Neither moves a node the tape can have recorded (C5): saved tapes keep working. The two walks with `E2E_RESUME=1` in S0 prove it.

### 5.2 `core/session.js`: one pointer session per scene

```js
const h = gestures.hand.place(ctx, sc, { prefix, deadZone: 6, live: () => !st.running, freeze, label: 'Scène' });
```

**The Hand it returns:**

| member | what |
|---|---|
| `h.<verb>(opts) → Ctl` | the catalogue (§6); every verb registers on this session |
| `key(e)`, `keyUp(e) → bool` | the place forwards them; `true` = consumed (the place calls `preventDefault`) |
| `update(dt)` | the place forwards it (motion; recorded as `w`) |
| `busy()` | a piece is held, is gliding, or a motion runs |
| `cancel()` | the held piece glides back (Escape, or the world opening a window) |
| `lockAll(on)` | freeze every gesture while the world runs or judges; what he set stays drawn |
| `focus(id)`, `focused()` | internal keyboard focus |
| `attrs(id, arg?)` | `data-<P>-hand="id[:arg]" role aria-valuemin/max/now/valuetext aria-label aria-pressed` for the world to paste |
| `flush()` | commits pending typed twins (P2); called automatically before every press, key or step |
| `announce(text)`, `paint()`, `dispose()` | |

**The Ctl a verb returns** (fields that do not apply to a verb are absent):

`get()`, `set(v, src)`, `nudge(k, src)`, `lock(on)`, `focus()`, `busy()`, `remove()`, `twin(field, o)`, `stepper(minus, plus, o)` (or `stepper: true` lets the library make the buttons), `keys(map)`, `dial`, `node`, which is the dock node of its stepper/twin row, ready for `sc.sh.setDock`.

**Algorithm:**

1. **`pointerdown` on `env.svg`.** Return if any of these holds: the svg is no longer connected, `!live()`, `e.button !== 0`, `e.isPrimary === false`, or a piece is already held. Otherwise:
   - `flush()`.
   - Hit test. First the closest node with `[data-<P>-hand]` outside the drag layer gives `id[:arg]`. Failing that, each gesture's `zone(at)` is tried in priority order. Both are geometric, in scene units.
   - `grip = gesture.start(at, arg)` gives `{ offset: 'keep'|'centre'|'jump'|'relative' }`. `jump` is the mouse-only « press on the ruler sets it ». `relative` is for a reading bar over a scrolling list.
   - `env.svg.setPointerCapture?.(e.pointerId)`, then `preventDefault`, `env.touch()`, the `pick` sound hook (§5.9; world2d has **no** `sfx.pick`, `world2d.js:313-336`), the `is-held` class and `freeze(true)`.
2. **`pointermove`.** Only from the same `pointerId`.
   - Live: `thin` first (C3): a dropped point is kept only as the tail. At replay: no thinning.
   - `at = quant.q(e)`. If it has not moved yet and `dist(at, start) < deadZone`, return. `deadZone` is in scene units and is decided on these delivered points only, so live and replay agree.
   - Otherwise `gesture.move(applyOffset(at))`.
   - The dial is quantised before state. On a new value: `onChange`, then a `tick`.
3. **`pointerup`** (same id). Live: the held tail is delivered first, as a move (the tape writes it the same way, `resume.js:219`). Then, without motion, `gesture.tap(at)`; otherwise `gesture.end(p)`. Then `freeze(false)`.
4. **`pointercancel`.** `gesture.cancel()` uses the last kept point and **never reads the event's coordinates**.
5. **Glide-back belongs to the session**, through `timing.glideTo` (8 × 26 ms via `env.later`).
   - A press on a gliding piece completes the glide at once, then picks it. This fixes the `carry back()` race.
   - The number of steps never depends on the environment. Reduced motion changes only the drawing, never the `+n` count.
6. **Taps.** Decided on pointerup without motion, or on pointerdown with `on:'down'` for scenes redrawn mid-press. No `click` listener exists. The timing hacks in `bureau.js:103,141` (`slidAt` 40 ms) and `pesee.js:161-166` (`later(80)`) become unnecessary.

### 5.3 `core/dial.js`: the shared value

```js
dial({ value, min, max /* number | () => number */, step | values: [...] | snap: SnapSet,
       magnet?: { targets, tolerance }, wrap?: [0, 360], unwrap?: true, format?: (v) => string,
       onChange(v, info), onCommit(v, info) })
// info = { source: 'drag'|'key'|'step'|'typed'|'tap'|'api', final, prev, arg }
→ { get, set(v, src), nudge(±k, src), toBounds('min'|'max'), lock, locked }
```

- `set` always clamps, then snaps, so every source gives the same value.
- A nudge at a bound plays `refuse` (bump) and leaves the value unchanged.
- **Exact values.** A step snap keeps an integer **index** `k` and returns `origin + k·step` rounded to the step's decimals (`Number((…).toFixed(d))`), never the raw product: `3 × 0.1` is `0.30000000000000004`, and a world that judges `v === 0.3` would refuse his right answer. The same for `next`, `nudge`, the twin's parsed value and every bound. Rational stops return an `exact.frac` beside the number.

### 5.4 `geom/` and `tracks/`

**Supports** share one shape:

```js
Support = { project(p) → {t, p, d}, point(t), tangent(t), length, clampT(t), closed, sign?(t, special) }
```
- Projection is exact on segment, ray (with `{through:true}` it crosses its origin with a sign), line and axis.
- On circle and arc, t is in degrees, unwrapped.
- Polyline uses arc length. Bezier uses a 64-sample LUT plus a Newton refine. `curve(f)` is a function graph.

**Scales:**
- `linear({at:[t0,v0], per})`
- `log10({from:[t0,e0], per})`
- `profile(areaAtHeight)`: exact volume ↔ height for sphere, cone and cylinder
- `piecewise`
- `custom(toV, toT)`

**Snap sets** (`{ snap(v), next(v, dir, mult), list?(lo,hi) }`):
- `step(s,{origin})`
- `list(values)`: uneven stops, ratio lists such as −2, −1, −1/2, 1/2…
- `ticks({major, minor})`
- `rationals({dens, lo, hi})`: AM/AB = k/n
- `angles({step}|{list})`
- `lattice({origin, unit, step, bounds})`
- `magnet(targets, tol)`: snaps, never judges. Its targets are **all the candidates** (every dot, every notch, every lattice point), never the right answer alone: a magnet that pulls only to the answer shows it (founder: a wrong answer never reveals the right one). The same holds for `turn`'s `target` (`snapRotate`, `snap.js:16`) and `rigid`'s `target`: in a judged gesture they lock onto every candidate, or are off
- `compose(magnet, step)`
- `none()`

**`ruler({support, scale, snap, min, max, wrap})`** is the 1-D value object for places **and** benches:
- `value(pt)`, `point(v)`, `next(v, dir, mult)`, `ticks(lo, hi)`.
- One formula serves both. `drag: { n: (pt) => ({ n: bags.value(pt) }) }` replaces `nestBoxes/labs.js:196` = `muralWall/labs.js:379`.

**Regions** (`{contains, distance (0 inside), centre, bbox}`):
- `rect`, `circle`, `polygon`
- `capsule(a, b, width ≥ 28)` for thin sides
- `arcBand`, `band(lo, hi, ruler)`
- `union`, `inset`

**Floating point.** Nothing in `geom/` is « exact » in binary floats except what `exact.js` holds as integers or strings. The rule: every geometric result is compared with a tolerance (`EPS = 1e-9` relative to the scene), and a result within `EPS` of a point the world named (a lattice node, a vertex, a known intersection) is **replaced by that point**, so a judged answer is never off by `1e-16`. Rotations by a multiple of 90° and reflections in an axis-parallel line are computed without `cos`/`sin` (`cos 90°` is `6e-17` in JS).

**Transforms:**
- `rotate`, `reflect`, `scale` (signed k), `translate`, `compose`
- `unwrap(prev, next)`: continuous, counts turns, keeps the sense
- `coincide(A, B, tol)`: cyclic order and parity → `{ok, map, err}`

**Polygons:**
- `cut(poly, line)` gives two polygons whose new vertices are snapped to named points within `EPS`.
- `covers(outline, pieces)`: **every piece inside the outline** (clipped area = own area, within `EPS`), area sums equal, and no overlap (SAT on convex parts, touching edges are not an overlap; a non-convex piece is split into convex parts first). Without the containment test, pieces of the right total area sticking out of the outline would pass.
- This proves the founder's cut-and-rebuild: hauban 36 → 4 triangles + 9 → 45.

**Other geometry:**
- `intersect.*`: points for compass arcs and rubber-band snap points (circle cases need a square root: within `EPS`, then snapped to a named point).
- `solve.rightTriangle({right, keep:'hyp'|'legA'|'angleA', drag})`. A fixed hypotenuse puts the vertex on a circle; a fixed angle puts it on a homothety ray.

**Exactness:**
- `exact.frac` for ratios and probabilities.
- `exact.shiftComma('3200000', -6)` = `'3,2'` (strings, no float error); `sciOf`.

**`chance.spinPlan(rand, sectors, {minTurns, extraTurns})`**:
- The outcome is drawn **first**, by weight, from rand. The landing angle inside the sector is also drawn from rand.
- `draw(rand, device, n)` covers die, bag and coin.

**`parse.typed(s, kind)`**:
- Kinds: number (French comma), whole, signed (− or -), fraction (`3/4`, `-1/2`, `1 1/2`), sci (`3,2 × 10^-4`, `3,2e-4`, `3,2·10⁻⁴`), angle (`45°`), pair (`(2 ; 3)`).
- A refusal gives the **rule**, never the expected value.

**`space.js`:**
- cavalière (k = 0.5, 45°) and iso projections; yaw/pitch orbit;
- `sectionOf(solid, plane)`: polygon or ellipse, within `EPS` (the floating-point rule above);
- `latLon↔xyz`;
- `netFold(graph, angles)`.
- Everything is flat-drawn in kit2d; there is no WebGL.

**Tracks** are B's named factories over these primitives, so a verb takes one `track:` option:
- `track.line({from,to,min,max})` and `track.axis(G,'x'|'y')` (on a kit graph)
- `track.path(support)`
- `track.angle({centre, zero, minRadius, unwrap})`
- `track.diagonal('mean'|'max'|'x'|'y'|vector)`: one mapping for the three corner→side mappings of scienceStand
- `track.lattice({…, curve?})`
- `track.stops([{v, at}], {rest, dead})`
- `track.log10`
- `track.columns([{x,max}], {unit, floor, halfWidth})`

Every track has `toValue(pt)`, `toPoint(v)` and `.drag(id, {step})`, which gives a ready bench `spec.drag` function.

### 5.5 Keyboard (`core/keys.js`)

- **Focus.** It is internal: an id in library state. It changes only through recorded events (a press, Tab, arrows, Escape). DOM focus is not used, because pieces are redrawn with innerHTML.
- **Which keys reach it.** Keys inside inputs, textareas and contenteditable are ignored, and so is everything while `!live()`.
- **Tab** cycles the scene's focusables only while a scene piece is focused. After Escape, Tab goes back to the page.
- **One gesture only:** the arrows act at once, without Tab.
- **Direction-aware arrows.** The arrow whose screen direction best matches `tangent(t)` increases the value: ↑ on a vertical ruler, ← or ↓ on a ray pointing down-left.

**Default keymap** (each verb can override it):

| key | action |
|---|---|
| ← → ↑ ↓ | step along the track; a node step on a lattice; with a carried piece, **hop** to the next target in that direction |
| Shift + arrow, PageUp / PageDown | big step (×5 or ×10, or the next major tick) |
| Home / End | bounds |
| Space | tap / toggle / pick up; starts a spin or a lever |
| Enter | lay the carried piece on the hopped target (through the **same** `accepts()`); validate a twin |
| Escape | the carried piece glides back; then focus leaves the scene |
| R / Shift+R | turn by the step (turn, rigid, assemble, tile, carry with `turnable`) |
| F | flip |
| 1–9 | send the focused item to bin n (`sortInto`), or pick option n |
| 0–9 , − / | go to the focused gesture's twin field. The library writes the character into the field itself, focuses it, and returns `true` (the place calls `preventDefault`, so the browser does not also insert it). The key is recorded as a `y` token on the body and replayed through `h.key`, which writes it again; what he types next in the field is recorded as `i` (`resume.js:236-245`). Keys typed **inside** a field never reach `h.key` (`world2d.js:1455`) |
| Delete / Backspace | remove a laid piece, line or link |

### 5.6 Typed twin (`core/twin.js`) and ask (`core/ask.js`)

```js
ctl.twin(field, { parse: 'whole'|'number'|'signed'|'fraction'|'sci'|'angle'|'pair' | fn,
                  min, max, digits, unit, settleMs: 700, rule?, preview: true, onCommit })
```

- **Typing moves the piece.** `input` events are recorded with their full value. Each one bumps a generation and plans a settle through `env.later`. When the settle runs and is still the latest, a valid value goes to `dial.set(v, 'typed')`.
- **Invalid text keeps HIS text.** The field gets `is-no`, and the rule is said once per generation, never the answer.
- **The drag writes the snapped value into the field**, unless the field holds pending text. A pointerdown flushes that text first.
- **Enter / `change`** settles at once.

```js
h.ask({ fields: [{ id, before, after, parse, unit }], layout: 'row'|'fraction'|'div'|'pair'|'between',
        judge(values, tries) → true | { say, family, wrong: [fieldIds], reset, next }, ev, key, form }, done)
```

- Enter goes to the next box; the last box judges. Each box is marked on its own.
- It replaces:
  - scienceStand `askNumber` (`places/common.js:48-88`, where Enter in box 1 did nothing: `panneau.js:310`)
  - panoramicTower `signedField` / askNumber (`common.js:43-142`)
  - partyRoad `askNumbers` (`common.js:37-~110`)
  - affiches askNumber (`common.js:42-89`)
  - `askFraction` (muralWall `common.js:96-148`)
  - `askDivision` (`departement.js:183-233`)
  - panneau q/r (`nestBoxes panneau.js:300-345`)
- `placeKit.askNumber` becomes `h.ask` with one field, and **keeps its signature**.

### 5.7 Hold (`core/hold.js`)

```js
ctl.stepper(minus, plus, { timing: HOLD /* holdRepeat.js:9 */, accel: [{ afterTicks: 6, mult: 2 }, { afterTicks: 14, mult: 5 }] })
attachHold(env, { minus, plus, step(dir, mult) })   ·   pressesTo(from, to, snapset, accel) → { presses, holdTicks }  // pure
```

- **On pointerdown** (button 0, primary): `flush()`, one step, then a tick chain through `env.later`, each tick guarded by `gen === held`. It stops on pointerup / pointercancel.
- **Acceleration counts ticks, not milliseconds**, so it is replay-exact without a clock.
- **It never listens to `click`.** The trailing `k` token is inert, which closes P1.
- **It calls `dial.nudge` directly**, never `button.click()` (C7).
- **Where the release is heard.** The buttons sit in the dock, not in the svg, so C6's svg capture does not apply: `pointerup` / `pointercancel` are heard through `env.on(window, …)` (live, and at replay, where the tape dispatches the release on the recorded node and it bubbles to `window`), checked against the held `pointerId`. A tick planned before the release stays in the tape's plan and is replanned after a replay (`resume.js:382`): the generation guard makes it a no-op, which is what keeps the press count equal.
- **Timing.** Replay ignores the milliseconds of `later` (steps run in recorded order), so the delays may ease exactly like `HOLD` today (`holdRepeat.js:9`, 380 → 130 → … → 26 ms): an interval computed from the tick count is already replay-exact. The step **multipliers** (`accel` ×2, ×5) are a separate choice: they make a held « + » skip values, which `holdRepeat` never did (open question for the founder, §13).
- The buttons are `tabindex=-1`, and a press on them does not steal the focus of a field he is typing in.
- Value lists walk an index. Angles wrap; everything else clamps and bumps.

### 5.8 Targets (`core/targets.js`)

```js
pick(hot, targets, { pad: 24, fits(piece, target) }) → { target, verdict: 'ok' | 'refused' | 'miss', say? }
```

- **Distance is measured to the target's shape** (0 inside). Ties (several shapes at distance 0, e.g. a slot lying on a table) go to the **smaller region** first, then to the nearest centre: otherwise a big table whose centre is nearer would swallow the slot drawn on it.
- **Compatibility.** A target given as `{c}` only becomes `circle(c, radius)`, and the old `carry` API is called with **`pad: 0`**, so it catches exactly what `dropSnap` caught (`snap.js:22-30`, radius 90 by default, `place.js:133`), with `hot: 'piece-centre'`: the old carry tests the **piece's** position (hand + grab offset, `place.js:121, 133`), not the hand point. The default `pad: 24` is for new verbs only.
- **`hot`** is the hand point by default, or `'piece-centre'` / `'piece-region'` (the ghost overlaps the target).
- **Halo:** the target under the ghost gets a halo in the overlay. It means « it will be taken here » and judges nothing.

### 5.9 Sound, overlay, a11y, motion

**Sounds** (material only; the world overrides with `sfx: {…} | false`):

| hook | default | when |
|---|---|---|
| `pick` | `tap` (soft) | lift, start of a press |
| `tick` | `up` / `down` by direction | each new snapped value, at most one per move event |
| `snap` | `tap` (high) | a magnet locks, a slot fills |
| `lay` | `tap` | a piece stays on a target |
| `refuse` | `bump` | a bound, a refused drop. **Never `bad`** |
| `back` | `whoosh` (low) | a glide back starts |

Sounds are muted at replay by the world (`world2d.js:308`), so they are safe to call.

**Overlay** classes are `<P>-hand-ring`, `-halo`, `-band`, `-ghost`, `-plate`, `-arc`, `-guide`. They are drawn from state only and are neutral, so the world dresses them in its own CSS. Each verb takes `overlay: {…} | false`. The ghost of the previous try is on by default for value verbs.

**a11y:**
- `h.attrs(id)` gives role and aria-value attributes in French (« 45 degrés, sens inverse des aiguilles »).
- The live text is written on commit only, not on every move.
- The library changes attributes, never node structure.

**Motion.** `h.update(dt)` drives spin, run, fold, reflow and separation after a cut. Short glides (≤ 10 steps) use `later`.

---

## 6. The catalogue

Tiers:
- **v1** is needed by a 3e lesson (built now, chapters 1→13) or replaces code that is already duplicated.
- **v2** serves only 6e–4e.
- Within v1, the build waves are in §11.

Every value verb takes `twin`, `stepper` and `keys`. Every piece verb takes the tap path `pick-then-target` and the keyboard path Space → hop → Enter. The column « Replaces » gives the existing code it absorbs when that world is next touched.

### 6.1 Foundations

| Verb | Signature (main options) | Lessons that need it | Tier | Replaces |
|---|---|---|---|---|
| `core/session` | §5.2 | all | v1 | the five `slide` copies, muralWall `slideX`, panoramicTower `dragOn` (`common.js:252-275`), `tunable/hand.js` handOf (`:10, :122-155`), gps / borne / convoy / crêpe / depot own captures, bench.js:197-237 |
| `twin` / `h.ask` | §5.6 | every value that is dragged, every typed answer | v1 | scie `sawDock` (`scie.js:169-183`), `linkLid` (`schoolbagDay common.js:61-73`), depot / convoy field sync (field ≠ line bug), the seven askNumber variants listed in §5.6, nestBoxes `askWhole` and muralWall ctx monkey-patches |
| `keys` | §5.5 | all | v1 | panneau keys (`scienceStand panneau.js:192-245`), piste / bougies / invites ← →, depot ↑↓, gps fix keys, repairs ← →, the tunable `typeInto` ×11 |
| `hold` / `h.steps` | `{dial, minus, plus, accel}` | rotation (angle), homothétie (k), sphère (lat/lon), fréquence (n), notation scientifique (exponent), puissances (n), grandeurs composées (duration), boucles (count), every 6e–4e number | v1 | `sachets.js:46` holdRepeat (P1), lab − / + without repeat (`nestBoxes/labs.js:198, 222-223`), crêpe ±1 (`crepe.js:349-361`), slabYard order counters, rhythm / lock arrows (`RhythmScene.jsx:504-519`, `LockScene.jsx:343-351`) |
| `h.commit` | `{label, enabled(st), run(done), lockWhileRunning}` | every « Scier / Lancer / Compter / Laisser brûler / Lancer la copie » | v1 | 5–10 lines rewritten in about 12 places (carnet, balcon, catapulte, location, askGo, bougies, papeterie, repro, traceur, gps, depot) |
| `h.choiceRow` | `{options, mode:'one'|'many', deal:true, onPick}` | direction toggles, sign before a value, the two-switch board, binary toggles | v1 | tunable choice chips (×9 scenes), `facade.js:381-405`, `traceur.js:520-566`, bench binary toggles |

### 6.2 Values along a track (`value/`)

| Verb | Signature | Lessons | Tier | Replaces |
|---|---|---|---|---|
| `h.slide` | `{track: line/axis/log10/diagonal, step|values|ticks, min, max (fn), grab:'keep', zone: region (a press sets it), magnet, ghost}` | notation scientifique (ruler of powers), calculer-un-angle, fréquence (n), grandeurs composées; 6e placer-des-décimaux, fractions sur une demi-droite, encadrer, échelle graphique; 5e relatifs; 4e ordres de grandeur | v1 | scie stop, pochoir marker, every bench axis grip (orchardDay ×3, schoolbagDay, foodTruck, snowWeek, partyRoad, affiches, tower), rocketClub playhead (`video.js:84-111`, 2-D radius refusal gone), catapulte Noé (`:103-126`, gets a click path), « Même prix » sign, panneau corner via `track.diagonal` (3 mappings become 1), depot / convoy slope handle (`depot.js:82-108`, `convoy.js:156-185`) |
| `h.range` | `{track, handles, minGap, order:'keep'|'swap', bandDrag}`; a press on the rail moves the nearest thumb | étendue, fluctuation band, order of magnitude 10ⁿ ≤ x < 10ⁿ⁺¹; 4e encadrer √x, médiane | v1 | departement frame (`departement.js:114-132`) |
| `h.stretch` | `{anchor, axis, unit, step, min, max, linked:{sumFixed|ratio|sameUnit}}` | histogramme, grandeurs composées (duration ↔ distance bar), fractions of what is left; 6e/5e bar models; 4e diagramme circulaire | v1 | SeriesAtelier bars, the bench stretch grips (cakeFrame) |
| `h.level` | `{container: profile | region, unit, graduations}`; value = volume | volume-boule-et-assemblages, conversions (1 dm³ = 1 L), grandeurs composées (tank); 5e litres/cm³ | v1 | the schoolbag lid (`pesee.js:173-183`, `tilleuls.js:265-275`, copied twice), solid / rate kinds |
| `h.levels` | `{track: columns([...]), judgeEach:false}` | exponents per prime (PGCD worlds), histogram classes | v1 | cartons level grips (`cartons.js:202-250`), honey piles (`honeyHarvest/labs.js:223-231`); also ends the « two judging moments » |
| `h.stops` | `{track: stops([{v, at}], {rest, dead})}`, live follow | uneven stops, frame-corner stops | v1 | etal knob (`etal.js:71-97`), cakeFrame `controle.js:55-71` and judo `echauffement.js:74-96` (carry misused as a slider: the frame now follows the hand) |
| `h.ratchet` | `{track, step, max, monotone:true, onStep, onFull}`; a tap on a cell ahead extends to it | fill a spreadsheet, unroll a mat | v1 | bureau fill handle (`bureau.js:84-105`, the 40 ms guard goes), hauban unroll (`hauban.js:605-665`, gets click and keys) |
| `h.slideOn` | `{path: segment|ray|line|circle|arc|polyline|bezier|curve(f), tMin, tMax, snap: rationals|step|lattice, through:[{at,name}], derived(t)}` | réciproque de Thalès (M on [AB], ratios live), papillon (through O, sign), homothétie (image on (OA)), rotation (point on the circle), sphère (meridian), triangle rectangle (observer on the ground); 6e médiatrice; 5e médianes; 4e translation, pavé | v1 | piste stake (`piste.js:172-219`, now with a grab offset), bougies point on a curve (`bougies.js:200-218`), ThalesAtelier |
| `h.point` | `{track: lattice({…, curve?}), max, plant:true, lockAxis, guides}`; a third plant past max → `onRefuse`, never silent | rotation / homothétie images on a grid, fréquence curve points, sphère map; 5e–4e graphs | v1 | facade lights (`facade.js:131-190`), gps fix point (`gps.js:758-816`), carnet lattice (`carnet.js:92-135`, the right-answer click goes), bench xy grips |
| `h.turn` | `{centre, track: angle({zero, minRadius:40, unwrap}), step|angles, min, max, direction, target:{angle, tol} (snapRotate), ghostOriginal:true}` | rotation P1–P3, rosettes, trigonometry (ladder lean), calculer-un-angle; 6e angles, clock hands; 5e demi-tour | v1 | stopwatch dial (`rocketClub/labs.js:345-351`, the 12 → 1 jump goes), SimilarAtelier turn, RootAtelier corner detent |
| `h.crank` | `{centre, unitsPerTurn, step, followers:[{ratio}], sample:true}` | multiples-et-diviseurs-communs (gears) | v1 | MultipleAtelier crank |
| `h.scrub` | `{track, step, flags:[{id,v}] (they stay), states(t), grab:'keep'|'relative'}` | rendezvous of cycles, grandeurs composées (position at t); 6e horaires | v1 | rhythm / lock flags (`RhythmScene.jsx:101-126`, `LockScene.jsx:99-118`), honey reading bar (`honeyHarvest/labs.js:420-422`), Plot scrub (`parts.jsx:258-285`) |
| `h.lever` | `{rail, notches, catch:30, rest, mode:'notch'|'hold-run', rate, max, settle}`; Space toggles (no held key) | hold-to-run worlds | v1 | gps knob (`gps.js:262-284`, now glides to rest, has keys), verre lever (`verre.js:60-231`), hold-to-go-faster (`World.jsx:774-781`) |
| `h.sweep` | `{cells, pitch, x0, onCount}`, `sample:true` | counting packs, multiplication as sum | v1 | `ligneExpress/repairs.js:77-104` (the hard-coded 540 and `clientX` go) |

### 6.3 Pieces (`pieces/`)

All of them share: shape targets (§5.8); glide back on refusal; a halo under the ghost; `copy(id)`; `turnable` / `flippable` during the carry (R / F; the ghost's `svg(x, y, {angle, flip, scale})`); and the tap policy `'pick-then-target'` by default (`'first-empty'` only where the choice is neutral, never « the right slot »).

| Verb | Signature | Lessons | Tier | Replaces |
|---|---|---|---|---|
| `h.carry` | `{pieces: id → {at, svg(x,y,pose), region?, copy?}, targets: id → [{id, region|c, accepts?}], drop(id, t, pose) → true|{say}, miss, copy, turnable, flippable, reach:24}` | the base of every piece verb | v1 | `K/place.js:86-151` (same API kept); the judo strips that fake rotation inside `svg()` |
| `h.sortInto` | `{items, bins:[{id, region, accepts}], allowMove, allowHome, judgeWhen:'drop'|'all'|'button', autoFinishAfter, keysToBin}` | fréquence (tally), histogramme classes, representations-des-solides (families); 4e médiane, diagramme; 5e effectifs; 6e tableaux, solides, angles | v1 | tient easels (no click path today), etiquettes trays (`etiquettes.js:252`, chose for him), pesee columns (`pesee.js:124-171`, `later(80)` hack), tilleuls late token, concours trophy, ecran receipts → bin, gateau cards |
| `h.slots` | `{sources (copies), slots:[{id, region, role}], allowSwap, removeByDragOff, tap, full:'refuse'|'replace-focused'}`; never a silent overwrite | **proof ladder** (démontrer-en-géométrie, réciproques: roles datum / property / conclusion, with typed holes through `h.ask`), till programmes, writings `g(x) = y`, unit chains | v1 | comptoir (`comptoir.js:186-262`), ecran holes (silent overwrite of hole 0), ticket labels (no mouse path), location track (silent overwrite), traceur job sheet (magic-number zones), foodTruck noteBench, affiches chainBench |
| `h.orderRow` | `{items, axis, locked, onReorder}`; reflow through motion; judged by the world on « done » | proof steps, notation scientifique (sort by magnitude); 4e médiane, fractions; 5e relatifs; 6e décimaux | v1 | MachineAtelier, ProofAtelier, ReverseAtelier racks |
| `h.swapSeats` | `{items, seats, onChange}` | ranking on seats | v1 | partage seats (`partage.js:133-171`, no click today) |
| `h.pairUp` / `h.cancel` | `{rowA, rowB, value, match → true|{say}, mode:'drag'|'tap'|'both', unpair, autoSolve}`; `cancel` = `{top, bottom, rest()}` | fraction irréductible, puissances d'exposant négatif, calculer avec des fractions; 4e simplifier, multiplier des fractions | v1 | cartons pairs (`cartons.js:124-200`), muralWall `cardsHand` (`common.js:250-305`, pointerdown tap), muralWall labs cards (`labs.js:166-180`): three implementations become one; slabYard canceller |
| `h.link` | `{setA, setB, cardinality, colours, accept, onLink, threads:'stay'}`; live rope while dragging; a wrong link stays grey with the world's reaction | triangles semblables (homologous), homothétie (point ↔ image), representations-des-solides (solid ↔ net ↔ view), sections; 4e cas d'égalité, graph ↔ formula | v1 | talentShow tie-rope (`repetition.js:108-134`, no rope drawn today), bench rope (`talentShow/labs.js:236-262`), SimilarAtelier link |
| `h.labelDrop` | `{tags (dealt), parts:[{id, region: capsule|arcBand|polygon}], accepts, onLabel}`; one tag per part (swap) | trigonometry (hypoténuse / adjacent / opposé), démontrer (∥ = ⊥ tags), triangles semblables, sphère (équateur, Greenwich); 5e–6e angle names | v1 | gateau label cards (`gateau.js:89-128`) |
| `h.stack` | `{piles, value, canMerge, merge, split, home}`; a tap picks a pile, the next tap picks the partner (he chooses) | prime factor piles | v1 | etiquettes piles (`etiquettes.js:142-253`, the click auto-found the partner) |
| `h.transfer` | `{containers:[{id, region, count, max}], unit, count:'one'|'fan', batch: twin}` | levelling, percentages (10 % coins), deck → tray | v1 | partage crates (`:133-160`, no click today), papeterie coins (`:152-182`), coulisses deck → tray (up to 9 drags), final.js seats |
| `h.stamp` | `{source, nextSpot(k), capacity, holdRepeat, batch: twin}` | copies onto a plateau, return-note pieces, flags on ticks, taxi km pieces | v1 | departement magnets (`:135-170`), stands slips (`:89-121`), retour note (16 drags become a typed 16), taxi row (`taxi.js:172-270`), repro bands, balcon flags (`:72-99`, no click today), facade / verre copied steps and blocks (ghost vanished on a miss) |
| `h.deal` | `{items, lots: dial, order:'round-robin'|'fill', onDealt}` | sachets (distribute), packets of k | v1 | sachets dealDock (`sachets.js:233-277`) |
| `h.span` | `{candidates, mode:'drag'|'tap'|'both', onSpan(lo, hi)}` | étendue | v1 | cueillette clips (`cueillette.js:88-105`, no click today), concours taps (`:97-125`): two gestures for one mechanic |
| `h.plug` | `{plug, socket, catch:84, pullOut:46, onIn, onOut}`; a tap toggles | input held for a duration | v1 | borne cable (`borne.js:227-297`) |

### 6.4 Presses (`press/`)

| Verb | Signature | Lessons | Tier | Replaces |
|---|---|---|---|---|
| `h.tap` | `{hit: regions | attr, mode:'one'|'many'|'ordered', max, on:'up'|'down', refuse → {say} (the thing shakes; the right one is never shown), invert(), clear()}` | probabilités (favourable outcomes, cells), trigonometry (pick a side), démontrer (useful data), frises (the motif's image), representations (the right view), sections (the shape); 6e axes; 4e événement contraire | v1 | nestBoxes `tap` (`common.js:101-107`, on click), muralWall `tap` (`:184-191`, pointerdown), five tap and two taps copies, cueillette / equipes / tilleuls toggles, bureau row pick, honey / muralWall / scienceStand lab picks, panneau break squares, tilleuls strip cut (`:193-200`) |
| `h.board` | `{rows:[{id, options}], go}` | « pas à pas / tout », two-switch boards | v1 | `facade.js:381-405`, `bureau.js:330-357` |
| `h.cells` | `{rows, cols, resizable:{maxR, maxC}, mode:'mark'|'type'|'drop', brush, invert, onChange}` | probabilité-deux-épreuves P1–P3, fréquence (count table); 6e tableaux, proportionnalité | v1 | tunable pairs grid |
| `h.brush` | `{cells, mode:'paint'|'erase', sample:true}` (supercover between thinned points) | probabilité-deux-épreuves (brush favourable cells); 6e/5e areas, counting squares | v1 | — |
| `h.lasso` | `{items, groupSize, sample:true, onGroup}`; closes on release | multiples-et-diviseurs-communs (common packets); 4e paquets; 6e division euclidienne | v1 | — |

### 6.5 Plane figures (`figure/`)

| Verb | Signature | Lessons | Tier | Replaces |
|---|---|---|---|---|
| `h.rigid` | `{figure, moves:{translate:{grid|vector}, turn:{centre|'own', step}, flip:{axes}}, target?:{points, tol:{pos, deg}}, onDrop(coincide, transform)}` (judged by `transform.coincide`) | rotation P3 (lengths kept: lay one on the other), triangles semblables (superpose), frises (translations); 4e translation, cas d'égalité; 5e demi-tour; 6e symétrique | v1 | SimilarAtelier move / turn |
| `h.enlarge` | `{centre (fixed|draggable), figure, grabVertex, kValues|step, kMin, kMax, allowNegative}` → `{k, image, factors:{len:k, area:k², vol:k³}}`; k = signed projection on (O, vertex) | homothétie P1–P3, effet d'une homothétie, triangles semblables, papillon (k < 0), sections of a pyramid; 4e agrandir-réduire | v1 | — |
| `h.centre` | `{point, snapPoints, transform, onMove}`; never resets his angle or ratio | rotation / homothétie « where is O? », rosette centre; 5e centre de symétrie | v1 | — |
| `h.drawSegment` | `{snapPoints(), kind:'segment'|'line'|'ray', style, accept(a,b), maxLines, undo:'tap-line'}`; also two taps | réciproque (draw (MN)), sections (on a cavalier figure), representations (hidden edges), joining images; 6e–4e constructions | v1 | — |
| `h.cut` | `{shape, allowedCuts, freeCut:false, maxCuts, onCut(pieces)}`; a tap on a dashed line cuts there | volume-boule (take an assembly apart), sections, cut-and-rebuild proofs; 5e parallélogramme, angle sum | v1 | hauban cut, cadre / gateau knives (`cadre.js:69-95`, `gateau.js:83-112`), panneau squares, tilleuls strip (its click no longer places the piece for him) |
| `h.assemble` | `{pieces, outline, slots|'free-fit', rotations, allowFlip, fits, onComplete (polygon.covers)}`; tap piece then tap place; R / F | the founder's cut-and-rebuild proofs everywhere (hauban 36 → 4 triangles + 9 → 45), volume-boule; 5e parallélogramme → rectangle | v1 | hauban dissection (`hauban.js:499-583`: no more jump home; adds glide, click, keys and the turn the brief asked for) |
| `h.split` | `{shape:'bar'|'disc'|'rect'|'set', n: dial, resplit, take:'tap'}` | calculer avec des fractions P2, probabilité (wheel of n equal parts); 6e–4e fractions | v1 | — |
| `h.triangle` | `{triangles, constraint:{rightAt, fixedSide, fixedAngle}, shared, snap:'nice'|'triples'}` → sides, angles, exact ratios | cosinus-sinus-tangente P1–P4, calculer-un-angle, résoudre-un-triangle-rectangle; 4e Pythagore, cosinus, inégalité triangulaire | v1 | the slope kind (`SlopeScene.jsx`) |
| `h.align` | `{points:[A,B], mover: path, tolerance, onAligned(order)}`; **the sight line is always drawn** | réciproque de Thalès P1 (same order on both lines), inaccessible height, papillon | v1 | — (the rejected sighting step is never rebuilt) |
| `h.repeat` | `{motif, transform(k), n: dial (hold « ↻ encore », typed), onStamp, undoLast}` | frises-pavages-rosaces P3, programmer-des-blocs P3; 4e frises; 6e répéter | v1 | — |
| `h.tile` | carry + `lattice{square|hex|tri}` + rotations + overlap refusal | frises-pavages-rosaces (pavage); 4e; 6e areas; 5e parallélogrammes | v1 | — |
| `h.rulerTool` | two phases: translate (zero → endpoint magnet), then turn along the segment; a tap on a segment lays it; readings exact × scale | triangles semblables, réciproque (AM, AB), effet d'une homothétie; 6e distance, échelle | v1 | — |
| `h.loupe` | `{ruler, levels:[10,100,1000] (buttons or a dock range: no wheel, no pinch), radius, onPlace}` | calculer-un-angle (0,1°), notation scientifique, volume-boule (rounding); 6e décimaux; 4e √ | v1 | panneau loupe (`scienceStand panneau.js:47-49`) |
| `h.protractor` | translate (centre magnet on a vertex), then turn (zero on a side); double scale; `mode:'measure'|'construct'`; buttons « poser sur le sommet » / « aligner » | 6e–5e angles (3e rotation and calculer-un-angle only for checking) | v2 | — |
| `h.compass` | opening = slide or « reporter cette longueur »; needle = carry with a point magnet; sweep = turn on an arc; intersections become pickable points | 6e–4e constructions (3e rotation P1 uses `slideOn` on a circle instead) | v2 | — |
| `h.setSquare` | carry glued to a guide line (path projection), right-angle edge through a point, « tracer » | 6e–4e perpendiculars and parallels (3e réciproque uses `drawSegment` through M) | v2 | — |
| `h.fold` | fold line = `drawSegment` (line) with candidate-axis magnets; « plier » animates; success = `coincide(fig, reflect(fig, axis))` | 6e axes, symétrique; 5e pliage; 4e frises (3e frises spots a reflection with `tap`) | v2 | — |

### 6.6 Space, flat-drawn 2.5-D (`space/`)

| Verb | Signature | Lessons | Tier |
|---|---|---|---|
| `h.plane` | `{solid:{box|cylinder|sphere|pyramid|cone|prism}, orientations, position: dial}` → section `{kind, dims, trueShape}` | sections-planes P1–P4, effet d'une homothétie (pyramid section), volume-boule (cap), sphère (parallels) | v1 |
| `h.globe` | `{step:5|10, mode:'two-sliders'|'free'}` = two `slideOn` (meridian, parallel); twin with N/S, E/W toggles | se-repérer-sur-une-sphère P1–P3 | v1 |
| `h.view` | `{model, yaw, pitch, snapViews:['face','dessus','gauche','cavalière']}`; angle from the drag delta, no inertia | representations-des-solides P1, sections; 6e–5e views | v1 |
| `h.foldNet` | `{net:{faces, hinges}, dihedral, order:'free'|'guided', onClosed}` | representations-des-solides P2; 6e–4e patrons | v1 |
| `h.cubes` | `{grid, projection, gravity, max}`; 3-D cursor (arrows + PageUp/PageDown); `sample:true` row-drag | representations-des-solides (build what three views show), effet d'une homothétie (×2 = 8 cubes); 6e–5e volumes | v1 |

### 6.7 Chance (`chance/`)

| Verb | Signature | Lessons | Tier | Replaces |
|---|---|---|---|---|
| `h.spin` | `{sectors:[{weight, label}], rand: env.rand, minTurns:3, flick:'distance', onFrame, onStop}`; outcome drawn at release, motion through `update` | probabilité une / deux épreuves, fréquence, boucles-et-conditions P3; 4e–6e probabilités | v1 | chance / pairs / trials own animations |
| `h.roll` | `{device: die(faces, weights)|bag(balls)|coin, batches:[1,10,100,1000], onResult}`; long series drawn, not animated one by one | fréquence-et-probabilité (a thousand throws, loaded die), probabilité-deux-épreuves; 5e–6e | v1 | trials launcher |
| `h.sectors` | `{n, snapDeg|denominators, minAngle}`; boundaries never cross, sum 360° | probabilité une épreuve (build a wheel with p = 3/8); 4e diagramme circulaire | v1 | — |

### 6.8 Algebra and numbers (`algebra/`)

| Verb | Signature | Lessons | Tier | Replaces |
|---|---|---|---|---|
| `h.comma` | `{digits, comma, mode:'move-comma'|'move-digits', minExp, maxExp}` → exact string and exponent | notation scientifique P1, puissances d'exposant négatif, conversions; 6e ×10, grands nombres; 4e puissances de dix | v1 | SciAtelier comma (`:268, 493-535`), sci kind |
| `h.balance` | `{lhs, rhs (term objects), ops:{add, sub, mul, div, move}}`; a term moved across flips its sign; the beam tips by the exact difference | mettre-un-problème-en-équation P2, équation x² = a P3, équation produit nul; 4e–5e équations | v1 | scale kind (`ScaleScene.jsx`), EquationAtelier pans |
| `h.units` | `slots` preset + F flips a card + symbolic cancel | conversions-grandeurs-composées P1–P3, grandeurs composées P3; 4e–6e conversions | v1 | convert kind |

### 6.9 Code (`code/`)

| Verb | Signature | Lessons | Tier |
|---|---|---|---|
| `h.blocks` | `{palette:[{kind, shape: stack|c|hat|reporter|boolean, slots}], scripts:1|n, maxBlocks, onChange(ast)}`; a tree, never pixels; number slots are twins | programmer-des-blocs-personnalisés, boucles-et-conditions, scripts-en-parallèle; 4e–6e Scratch | v1 |
| `h.defineBlock` | `{selection, naming, params}` | programmer-des-blocs P1–P2; 4e blocs personnalisés | v1 |
| `h.runner` | `{ast, interpreter, maxSteps, onStep}`; ⏮ ◀ ▶ ⏭; scrub without re-running side effects; chance from `env.rand` | boucles-et-conditions P4, scripts-en-parallèle; 5e–4e | v1 |
| `h.gridPath` | `{grid, start, obstacles, moveSet, toProgram()}`; cell by cell, `sample:true` | scripts-en-parallèle (two-sprite game); 6e programmer un chemin | v1 |

### 6.10 Nothing missed: needed gesture → verb

hand-session → `session` · press-a-thing → `tap` / `choiceRow` · hold stepper → `hold` / `steps` · typed-twin → `twin` · keyboard-drive → `keys` · slide-along-ruler → `slide` · slide-along-path → `slideOn` · range-handles → `range` · stretch-to-length → `stretch` · set-a-level → `level` · rotate-about-a-pivot → `turn` / `rigid` · lay-a-protractor → `protractor` · lay-a-ruler → `rulerTool` · compass-arc → `compass` · draw-a-segment → `drawSegment` · set-square → `setSquare` · fold-over-an-axis → `fold` · translate-by-a-vector → `rigid.translate` · enlarge-from-a-centre → `enlarge` · move-the-centre → `centre` · match-homologous → `link` · superpose → `rigid` + `target` · stamp-repeated-images → `repeat` · tile-the-plane → `tile` · cut-along-a-line → `cut` · assemble-pieces → `assemble` · split-into-equal-parts → `split` · fold-a-net → `foldNet` · cutting plane → `plane` · turn-the-view → `view` · stack-cubes → `cubes` · pin-on-a-globe → `globe` · spin → `spin` · roll / draw / toss → `roll` · sector-handles → `sectors` · sort-into-bins → `sortInto` · order-in-a-row → `orderRow` · two-way table → `cells` · brush / lasso → `brush` / `lasso` · Scratch blocks → `blocks` · custom block → `defineBlock` · step-run-scrub → `runner` · steer a path → `gridPath` · balance → `balance` · pair-and-cancel → `cancel` · decimal point → `comma` · unit factors → `units` · gear / timeline → `crank` / `scrub` · right triangle → `triangle` · label-by-drop → `labelDrop` · proof ladder → `slots` with roles + `ask` · align three points → `align` · place a point → `point` · connect representations → `link` · magnifier → `loupe`.

Built gestures that have no « needed » twin are absorbed too:
- `stops` (uneven knob)
- `ratchet`
- `levels` (per-column grips)
- `lever`
- `sweep`
- `plug`
- `stack`
- `transfer`
- `stamp`
- `deal`
- `span`
- `swapSeats`
- `board`
- the commit button

Built gestures the first draft left without a verb, now mapped (review, 2026-12-11):
- tower measuring-tool ends on hooks (`panoramicTower/places/monte.js:140-178`) → `stops`, one per end, the hooks as its stop list;
- guests into one of two vehicles (`partyRoad/places/invites.js:237-337`) → `sortInto` with `pick-then-target`;
- a table row carried onto a ruler (`partyRoad/places/bougies.js:192-243`) → `carry` with a `band` region target;
- the ladle poured into the bowl (`ligneExpress/places/crepe.js:688-718`) → `stamp` with `batch`;
- the estimate gauge (`schoolbagDay/places/departement.js:490-505`) → `slide` on a gauge the world draws (a native range stays allowed in the dock, C4);
- a free two-ended ruler fitted to dots (`ligneExpress/places/gps.js:~300-367`) → two `point`s on a lattice of the dots, or a redesign: the founder's decision 4 (§13).

**Deferred, explicitly:** pieces that are HTML nodes moved by CSS translate inside the scene (`ligneExpress/places/depot.js:345-389` parcel, `crepe.js` ladle). The session reads points in the svg only (C4, `quant` from the scene box), so such a piece must become svg before it moves onto the library.

---

## 7. How a place and a bench call it

**Place** (example: the saw stop, written with the library):

```js
import { gestures } from '../../kit2d';
let H = null;
export default {
  enter(ctx, st) {
    const sc = K.scene(ctx, { id: 'scie', art: wallArt });
    H = gestures.hand.place(ctx, sc, { live: () => !st.sawing });
    const ruler = gestures.geom.ruler({ support: gestures.geom.axis([X0, Y], 'x'),
      scale: gestures.geom.linear({ at: [X0, 0], per: PX }), snap: gestures.geom.step(1), min: 1, max: () => st.batten });
    const stop = H.slide({ id: 'stop', label: 'Butée', track: ruler, value: st.stop, grab: 'keep',
      zone: gestures.shape.rect(X0, Y - 40, st.batten * PX, 80),           // a press on the batten sets it (mouse-only)
      twin: { field: ctx.field('Longueur', 'cm', 'saw-len'), parse: 'whole' }, stepper: true, keys: { big: 10 },
      onMove: (v) => paint({ ...st, stop: v }), onEnd: (v) => { st.stop = v; paint(st); } });
    const saw = H.commit({ label: 'Scier ✂', enabled: () => st.stop > 0, run: (done) => cut(ctx, sc, st, done) });
    sc.sh.setDock(question(ctx), stop.node, saw.node);   // the world draws the knob with data-nx-hand="stop" ${H.attrs('stop')}
  },
  leave() { H?.dispose(); H = null; },
  key: (e) => H?.key(e), keyUp: (e) => H?.keyUp(e), update: (dt) => H?.update(dt),
};
```

The same `ruler` goes to the lab as `drag: { stop: (pt) => ({ stop: ruler.value(pt) }) }`: one formula for both.

**Rotation** (3e, « the tracing paper turned round O »):

```js
const paper = H.turn({ id: 'paper', centre: O, track: gestures.track.angle({ zero: A, minRadius: 40, unwrap: true }),
  step: 15, min: -360, max: 360, direction: 'both', ghostOriginal: true,
  twin: { field: ctx.field('Angle', '°', 'rot-deg'), parse: 'angle' }, stepper: true, keys: { big: 90 },
  onMove: (a) => paintPaper(sc, a), onEnd: (a) => world.react(ctx, sc, near(rotate(A, O, a), A2), a) });  // the world reacts
```

**Probability wheel** (3e « probabilité, une épreuve »):

```js
const wheel = H.spin({ id: 'wheel', centre: C, sectors: SECTORS, rand: ctx.rand, flick: 'distance', minTurns: 3,
  onFrame: (deg) => paintWheel(sc, deg), onStop: (i) => { st.tally[i] = (st.tally[i] ?? 0) + 1; world.afterSpin(ctx, i); } });
H.commit({ label: 'Lancer la roue', enabled: () => !wheel.busy(), run: (done) => wheel.launch(done) });   // Space too
```

**Bench** (`bench.js`): it builds `gestures.hand.bench(svg, toView, kit)` once.
- `data-drag`, `data-press`, `spec.drag[id](pt, v, v0, arg)`, the freeze and settle-on-release are unchanged.
- New and optional:
  - `spec.rulers = { id: ruler }`: the drag, the keys and the typed var all read the same object;
  - `spec.keys = { id: { inc, dec } }`;
  - `data-hold="id:arg"`: held repeat for lab − / +.
- `gripSvg` takes `H.attrs(id)`.

---

## 8. What changes in the kit (outside `gestures/`)

| File | Change | Needs the founder's word? |
|---|---|---|
| `K/place.js` | `carry` and `askNumber` re-based on `pieces/carry.js` and `core/ask.js`; same signatures; new `hand(ctx, sc, o)` | no (same API; guarded by tests) |
| `K/bench.js:197-237` | the session replaces its pointer code; keys and `data-hold` added | no |
| `K/place.js` `scene()` | the `hand` layer between `front` and `drag` (§5.1) | no: it moves no node a tape can name (C5); S0 proves it with two `E2E_RESUME=1` walks |
| `K/world2d.js` | `ctx.replaying` (= `rec.replaying`, C3) and `ctx.announce` (one live text outside `stage` / `modal`) | no (additive) |
| `K/resume.js` | record a pointerdown only for `button === 0 && isPrimary !== false`, and ignore other pointers' moves and releases (P4); export `TAPE_UNITS`, `TAPE_STEP` and the thinning rule as a pure function that the tape itself uses (so `quant.thin` cannot drift from it) | **yes**: it touches the shared tape |
| `K/resume.test.js` | the no-clock / no-chance scan covers `K/gestures/**` (`core/env.js` allow-listed), plus a grep for `.click(`, `dispatchEvent`, `elementFromPoint`, `hasPointerCapture`, `lostpointercapture` | no |
| `K/index.js` | `export * as gestures` | no |
| `kit2d.css` | neutral `k2-hand-*` and `k2-sr` rules | no |

---

## 9. Choices made in the merge (A vs B)

| Question | Choice | Why |
|---|---|---|
| Public API | B's named verbs `h.slide`, `h.turn`, `h.sortInto`… | An agent picks a verb by what the student does. The verbs are thin over A's `geom` + `core` |
| Pure layer | A's `geom/` (support, scale, snapset, ruler, region, transform, polygon, intersect, solve, exact, trace, chance, parse, space) + B's `tracks/` as sugar | Exact unit tests; one formula for a place and a bench |
| `env.now` | Absent (B) | A used it only to throttle sounds. One tick per move event does the same without a clock, and C1/C2 become impossible to break |
| Quantisation | Both: B's `q()` on every point, plus A's thinning for `sample:true` gestures | Byte-equal state live and at replay, not « rarely different » |
| Hold acceleration | By **tick count** (A) | Both were replay-exact: the tape runs steps by order and ignores their ms (`resume.js:162, 308-319`). Tick count is kept because it is simpler to test. Whether a held « + » also multiplies its step is open (§5.7, §13) |
| Lever with keys | Space toggles (A) | No held-key state (C8, P3) |
| Focus | Internal focus model (B); svg `tabindex=0` only so the world's keys arrive | Pieces are redrawn with innerHTML |
| Live text and overlay layer | Overlay layer in `place.js` `scene()`; one live text owned by world2d outside the stage | C5: nothing is inserted before a node a saved tape may name (review, 2026-12-11) |
| Carry click path | `pick-then-target` (both) | A click never solves the task for him |
| Refusal contract | `accepts() === true` only (A) | Ends the `atelier.js:126` « truthy refusal » class of bug |
| `globe`, `plane`, `view`, `foldNet`, `cubes`, `blocks`, `balance`, `units`, `lasso`, `rulerTool`, `loupe` | **v1** (B had most as v2) | A 3e lesson needs each of them (sphère, sections, représentations, programmation, équations, conversions, multiples, Thalès, angles), and 3e is being built now. The founder asked for wide |
| `protractor`, `compass`, `setSquare`, `fold` | v2 | 3e uses them only marginally, and a v1 verb covers each 3e case (`slideOn` on a circle, `drawSegment`, `tap`) |

---

## 10. Tests

### 10.1 Unit (vitest, `K/gestures/__tests__/`)

- **`geom.test.js`:**
  - projection exact on segment, ray (through O, signed), circle, arc (ends), polyline, bezier (t monotone);
  - `unwrap` across ±180, many turns, 12 → 1;
  - region distance inside / outside a polygon, a capsule and an arcBand;
  - `polygon.cut` and `covers` on the hauban case (36 → 4 triangles + 9 = 45);
  - `coincide` with rotated and flipped vertex order;
  - exact intersections;
  - `solve.rightTriangle` keeps the right angle, and cos/sin/tan stay constant for a fixed angle;
  - `space.sectionOf` exact for a box, a sphere (r = √(R² − d²)) and a pyramid (reduction k).
- **`tracks.test.js`:**
  - `toValue(toPoint(v)) = v` for every track;
  - log10 ticks;
  - `profile` (sphere volume exact at 5 heights);
  - stops rest and dead zone.
- **`dial.test.js`:**
  - clamp with function bounds; value lists; magnet then grid; wrap;
  - every source gives the same value;
  - `pressesTo()` ≤ a budget for the longest answer of every v1 verb (the founder's « never press by press » as a test).
- **`parse.test.js`:** every kind, French forms; every refusal's `rule` never contains the expected value.
- **`session.test.js`** (jsdom, fake env):
  - right button and second pointer ignored;
  - cancel never reads coordinates;
  - dead zone tap vs drag;
  - grab offset kept;
  - re-pick during a glide;
  - `lockAll`;
  - no `click` listener registered.
- **`hold.test.js`** (manual `later` queue):
  - tick count deterministic;
  - trailing click inert;
  - acceleration by tick count.
- **`twin.test.js`:**
  - the field being typed in is never rewritten;
  - pending text is flushed on pointerdown;
  - invalid text kept, rule said once per generation.
- **`targets.test.js`:**
  - a drop at the far end of a 510-wide table is accepted (the bdFestival case);
  - a thin side is hit;
  - refused vs miss;
  - a refused drop glides (step count is the same live and at replay).
- **`pieces.test.js`:**
  - a tap never chooses the slot;
  - a full slot row refuses, never overwrites;
  - `batch` lays n copies in one commit.
- **`chance.test.js`:**
  - the outcome depends on `rand` only;
  - the turn count depends on distance only;
  - weights respected over 10⁴ draws.
- **`tapeEquivalence.test.js` (the key property test).** For every value verb and every `sample:true` verb, two runs must end in a **deep-equal** state:
  - a seeded random dense fractional pointer path, run live;
  - the same path thinned and rounded the way `resume.js` writes it, run with fresh state.

  This guards C3 for good.
- **`resume.test.js` extended** as in §8.
- **`src/test/benchProof.js`:** a bench using `ruler`, keyboard grips and `data-hold`.

### 10.2 The e2e gallery

- **World:** `GW/handGallery/` (prefix `hg`, teacher/dev only, out of the student catalogue). NOT `?monde=gestes`: the founder removed every `?monde=<word>` on 2026-12-10 (`lessons/lessonEntry.js:11-14`, only `?monde=1`). It needs its own dev route, and world2d refuses to mount without a lesson's story (`world2d.js:225`), so the gallery carries its own neutral story object. The route file is shared app code: open question 6 (§13). It uses neutral shapes and one place per family:
  1. values
  2. paths and points
  3. pieces
  4. presses and tables
  5. figures
  6. chance and numbers
  7. space
  8. code
  9. v2 tools

  Each place exposes `window.__gestures` (state probe, dev builds only).
- **Script:** `apps/web/e2e/hand-gallery.mjs` drives every verb **three ways**:
  - mouse only (including the click paths);
  - keyboard only;
  - typed / press only.

  Each way must reach the same final state.
- **Twin replay** through `e2e/lib/twin.mjs` with `E2E_RESUME=1`, at **1366×768 and 1600×900** (the second shape catches C4), and a tape **saved at one size and replayed at the other** (the pure `quant` formula of §5.1). The replayed state must equal the live one.
- **Screenshots:** one per place at 1366×768, checked: nothing scrolls, the focus ring is visible, the halo shows under a ghost.
- **Lesson worlds:** each one that adopts the library keeps its own walk with `E2E_RESUME=1`.

---

## 11. Build plan: steps sized for one agent each

Rules for every step:
- One agent per step, on its own files.
- Steps in the same row of a wave run in parallel, because their files do not overlap.
- `scripts/wait-heavy.sh` decides when to start them.
- Each step ends with its own unit tests and its gallery place, and **one commit**.
- No world folder is touched, because other agents are editing them.
- **No shared file between parallel steps** (review, 2026-12-11). The first draft had several: the verb registry that `hand.place` returns, `value/` (S6 and S7), `pieces/` (S8 and S9), `figure/` (S11, S12, S15), `algebra/` (S10 and S14), the gallery's list of places, `hand-gallery.mjs`, and test files such as `geom.test.js` (S1 and S2) or `pieces.test.js` (S8 and S9). So:
  - S5 writes `gestures/verbs.js`, which imports **every** planned verb module by its final path, and creates each module as a stub that throws « pas encore construit » when called. A later step replaces only its own stub files and never edits `verbs.js`.
  - S5 also creates the nine gallery places and nine e2e drivers (`apps/web/e2e/hand-gallery/<family>.mjs`, run by one `hand-gallery.mjs` that S5 writes once) as stubs; each step fills in only its own.
  - Every step writes its **own** test files (`__tests__/<step>-<topic>.test.js`).

| Step | Files | Depends on | Parallel with | Proof |
|---|---|---|---|---|
| **S0** kit tape (needs his word) | `resume.js` P4 filter + exports (thinning as a pure function the tape itself uses); `resume.test.js` scan; `place.js` `scene()` hand layer; `world2d.js` `ctx.replaying` + `ctx.announce` | — | S1 | resume tests; two world walks with `E2E_RESUME=1`, on a tape saved **before** the change (C5) |
| **S1** geom base | `geom/vec` (with the angle helpers `unwrap` and `angleOf`, which `ruler` `wrap` and `track.angle` need), `support, scale, snapset, ruler, region, exact, parse` | — | S0 | geom / tracks / parse tests |
| **S2** geom figures | `geom/transform` (re-exports `vec.unwrap`), `polygon, intersect, solve, chance` | S1 (vec) | S3 | geom tests (hauban, coincide, solver, chance) |
| **S3** core session | `core/env, quant, session, targets, timing, sound`, `tracks/*` | S1 (S0's exports; a local copy of the thinning rule until S0 lands, replaced by the import the day it does, with a test that the two agree) | S2 | session, targets and tapeEquivalence harness |
| **S4a** core inputs | `core/dial, hold, twin, ask` | S3 | S4b | dial, hold and twin tests |
| **S4b** core presence | `core/keys, a11y, overlay, motion` | S3 | S4a | keys tests; overlay snapshot |
| **S5** adapters + gallery base | `place.js` carry/askNumber rebase, `bench.js` session rebase, `benchProof.js`, `handGallery/` shell + e2e script | S4a, S4b | — | every world walk still green (carry API unchanged), benchProof, gallery boots |
| **S6** value verbs | `value/slide, range, stretch, level, levels, stops, ratchet, sweep, steps, lever, scrub, choiceRow`; `handGallery/places/values.js` | S5 | S7, S8, S10 | unit + gallery three ways + twin |
| **S7** paths and turns | `value/slideOn, point, turn, crank`; `handGallery/places/paths.js` | S5 + S2 | S6, S8, S10 | same |
| **S8** carry family | `pieces/carry` (full), `sortInto, slots, orderRow, swapSeats, stack, transfer, stamp, deal, span, plug`; `handGallery/places/pieces.js` | S5 | S6, S7, S10 | pieces tests + gallery |
| **S9** pairs, links, presses | `pieces/pairUp, link, labelDrop`, `algebra/cancel` (a `pairUp` preset, moved here from S10), `press/tap, board, cells, brush, lasso, commit`; `handGallery/places/presses.js` | S8 (carry) | S11 | same |
| **S10** chance and numbers | `chance/spin, roll, sectors`, `algebra/comma`; `handGallery/places/chance.js` | S5 + S2 | S6, S7, S8 | chance tests + replay of a spin |
| **S11** figures I | `figure/rigid, enlarge, centre, drawSegment, triangle, align, split, repeat`; `handGallery/places/figures.js` | S7 | S9, S12 | same |
| **S12** figures II | `figure/cut, assemble, tile, rulerTool, loupe`; `handGallery/places/figures2.js` | S8 + S2 | S11, S13 | hauban case rebuilt in the gallery |
| **S13** space | `geom/space`, `space/plane, globe, view, foldNet, cubes`; `handGallery/places/space.js` | S7 | S12, S14 | section exactness; views |
| **S14** algebra and code | `algebra/balance, units`, `code/blocks, defineBlock, runner, gridPath`; `handGallery/places/code.js` | S8 (slots) | S13 | AST tests; a script runs on the gallery sprite |
| **S15** v2 tools | `figure/protractor, compass, setSquare, fold`; `handGallery/places/tools.js` | S11, S12 | — | gallery three ways |
| **S16** docs | add a « Gestures » section to `docs/` GAME_WORLD §0 and the `lesson-v2` skill: « pick a verb from GESTURE_LIBRARY_DESIGN.md before coding a hand » | S6–S14 | — | review |

**Order of value:**
- S0–S5 make the foundation (about 1 600 loc with tests).
- S6–S10 cover every 3e number, statistics, probability and algebra chapter, plus the duplicated code.
- S11–S14 cover 3e geometry, space and programming.
- S15 is the 6e–4e tools.

The v1 total is about 5 000 loc with tests.

---

## 12. Migration policy

1. **Kit first, worlds untouched.** S5 re-bases `carry`, `askNumber` and the bench session with the **same APIs**. The 10+ worlds that use them gain the button / pointer-id checks and the glide race fix without one line changed. They do **not** gain keys: a place's keys reach the hand only if the place forwards `key` / `keyUp` to `h.key` (§5.2), which is one line in that world, written when it is next touched. `askNumber` keeps `sfx.bad` on a wrong answer and on a non-number (`place.js:165, 184`) until the founder answers open question 7 (§13). Every world walk must stay green before S5 lands.
2. **New places use the library.** From S6 on, a lesson agent who writes a hand by hand instead of picking a verb must say why in the lesson's design file (DESIGN_2D_*.md). The `lesson-v2` skill and GAME_WORLD.md §0 get one line pointing here (S16).
3. **Existing world code moves only when that world is next touched**, one world per commit, its twin walk green before and after. §6's « Replaces » column is the to-do list. Nothing is rewritten in bulk, and no world folder is edited while other agents work in it.
4. **Bugs found in passing are listed, not fixed, unless he says so:**
   - `atelier.js:126` returns true on a refusal (the separator vanishes);
   - the equipes click passes non-stencil ids;
   - ecran and location overwrite a full slot row in silence;
   - the click paths of atelier, etiquettes, tilleuls, carnet, video and the trophy solve the task for him;
   - tient, cueillette clips and partage have no click path;
   - `repairs.js:128-132` uses `getBoundingClientRect`;
   - the partyRoad coteBench and tower signsBench grips show the wrong arrows;
   - rentBench resets the steps on a drag;
   - gps « ruler fitted to dots » needs 8 px precision.
   
   The one recommended early fix is `sachets.js:46` → `h.steps` (P1 extra press on replay plus a listener leak). It needs his word.
5. **Out of scope:** the tunable worlds (`tunable/*`), slabYard and the lessonlab ateliers keep their own engines. They are taped differently or not at all. They may adopt `geom/`, `parse` and `dial` later.

---

## 13. Risks

| # | Risk | Mitigation |
|---|---|---|
| R1 | A kit change shifts node paths, so saved tapes stop at their first mismatch | The hand layer goes after every layer a tape can name and the live text outside the stage (C5), so no recorded path moves. S0's proof replays a tape saved before the change. (The first draft put both in the shell and expected every tape to restart: not needed.) |
| R2 | Rounding the svg point (as the first draft did) differs from the tape's rounding of box units whenever the letterbox offset is not a whole number of tape units, and a `getScreenCTM` path gives different last bits on another screen | `quant` rounds in **box units**, exactly as the tape, then maps to the svg by a pure formula of the 960/712 box and the viewBox (§5.1). `tapeEquivalence` plus the 1600×900 twin catch a drift. The box aspect 960/712 is asserted at pointerdown (dev builds) |
| R3 | A uniform library makes places look alike (« a student never sees two identical places ») | The library draws only neutral overlay bits, dressed by the world's CSS; every object is the world's. The review of a lesson's screenshots checks it |
| R4 | Agents bypass the library and hand-roll again | The lesson-v2 skill line (S16); the `resume.test.js` grep flags own pointer capture in `places/` as a warning |
| R5 | v1 is wide (about 60 verbs); a half-built verb ships | A verb is « done » only with unit tests and the three-way gallery and twin replay. The gallery's list is the definition of done |
| R6 | Path-dependent gestures (brush, lasso, crank) feel coarse, because they see only tape-thinned points (6 units) | 6 scene units is below a finger's width; supercover fills the gaps; the gallery screenshots check the feel |
| R7 | Long free drags fill the 5000-token tape (P9) | No free drawing in v1; brush and lasso are cell- or item-bound; motions run through `update` (`w`) |
| R8 | The 2.5-D verbs (foldNet, view, cubes) are heavy for one agent | S13 may split into plane + globe and view + foldNet + cubes if the first half overruns |
| R9 | Re-rendering a whole layer on every move is slow on weak laptops | `onMove` repaints only the `pieces` layer; no state writes on moves that keep the snapped value; the bench keeps its own redraw |
| R10 | Internal focus is invisible to screen readers | `aria-*` attributes on the world's nodes plus the live text; full screen-reader support is not claimed in v1 |
| R11 | The bench env uses a real clock | Allowed only in `core/env.js` (allow-listed); the bench is off the tape (`world2d.js:446`) |

**Decisions waiting for the founder:**
1. The `resume.js` P4 filter, the tape exports and the shell layer (S0, R1).
2. Fix `sachets.js` hold now, or at its next touch.
3. Click paths of carries are « press the piece, then press where it goes », never « the click does it for him ».
4. The gps « ruler fitted to dots »: magnets onto dots, or a redesign.
5. Promoting the 3e space and code verbs to v1 (chosen by default, because he asked for wide).
6. Where the gesture gallery lives: `?monde=<word>` is gone (2026-12-10), so it needs a dev-only route in the app's router (shared code) and a neutral story to mount on.
7. `askNumber` today plays `bad` on a wrong answer and on a non-number (`place.js:165, 184`), while §2 says the library's refusal sound is `bump`, never `bad`. Keep `bad` for a judged wrong answer (the world's verdict) and use `bump` only for a field's rule? Changing it changes every world at once.
8. A held « + »: only faster (like `holdRepeat` today), or also by bigger steps (×2, ×5) after a while, which skips values?
9. Fold the C3 contract into decision 1: the tape exports its thinning rule as a function it uses itself, and `ctx.replaying` is added, so the hand sees exactly the points the tape keeps.
