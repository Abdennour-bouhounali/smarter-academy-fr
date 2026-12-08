/**
 * « LE MONDE RÉGLABLE » — THE REGISTRY OF SCENE KINDS (GAME_WORLD.md « Le monde réglable » › « A scene kind »).
 *
 * A lesson on this world is a ROAD OF PLACES (`world/places.js` of the lesson). A place is one full-stage SCENE of a
 * registered KIND; the frame (`World.jsx`) draws everything around it and every place shares it. One loop, the
 * atelier's own, made into play: RÉGLER (he sets the world with his hand), ANNONCER (his prediction is a thing of the
 * world: a price on the till, a flag), LANCER (« Lancer ▸ », Entrée), REGARDER (the world plays what HIS numbers do).
 * No question card, no QCM, no « Valider », no « faux »; a wrong announcement is RUN and never shows the right one
 * before the world itself reaches it; then a NEW goal is dealt.
 *
 * ─────────────────────────── WRITING A KIND ───────────────────────────
 *
 *   registerScene('rhythm', mountRhythm)            once, in the kind's own module (imported by `kinds.js`)
 *   mountScene('rhythm')(el, spec, ctx) → api       the frame does this when the place opens
 *
 * `el`   an empty <div> that IS the scene's area: 1080 × 478 px of the 1366 × 768 stage (x 270–1350, y 122–600), under
 *        the formula line, beside the instruments, above Zéro's bubble and the lever. Draw everything in it (SVG and
 *        DOM, or a React root of your own); nothing may leave it, nothing scrolls, no text under 12 px.
 * `spec` the place's data, from the lesson (`place.scene`): whatever the kind needs (its function, goals, numbers).
 * `ctx`  what the frame gives every kind:
 *   ctx.say(text, mood?)           Zéro's bubble — a sentence with `$…$` (typeset by KaTeX); mood '' | 'happy' | 'sad'
 *   ctx.formula(text)              the formula line on TOP, centred — call it on every change of a handle (live)
 *   ctx.sound(name, a?, b?)        the lab's palette (`lessonlab/sound.js › SOUNDS`: tick, click, select, pair, fit,
 *                                  rest, hop, found, complete, crown, swap, pencil, erase, on, open, drawer…); every
 *                                  gesture must be heard; the frame's switch silences it
 *   ctx.later(fn, ms) / ctx.wait(ms) / ctx.frame(cb) → off    timers and a per-frame callback (cb(dt, now)) that die
 *                                  with the place: never a raw setTimeout or requestAnimationFrame
 *   ctx.motion                     false under `prefers-reduced-motion`: jump to the end of every animation
 *   ctx.battery.set(cells)         a new goal's battery (1–8 launches); ctx.battery.spend() → Promise<recharged>
 *                                  before every launch: an empty battery is recharged by Zéro (a beat, a sentence),
 *                                  it costs a star, it NEVER blocks
 *   ctx.lever.set({ ready, label?, onPull })   the frame's « Lancer ▸ » (and the Entrée key): `onPull` is called when
 *                                  he pulls it while `ready`; set `ready: false` while the world plays
 *   ctx.ghost(ghostStages, realStages) → { same, part }   compare his announcement with the run (`rules.js ›
 *                                  ghostOutcome`); pause a beat at `part`, show both, say only what each showed
 *   ctx.record({ name, x, y, unitX?, unitY?, words? })   one run, to the INSTRUMENTS he holds — the receipt roll (the
 *                                  table), the neon (the points), the tag (the formula), the sentence strip (the words)
 *                                  fill by themselves; `ctx.instruments` = the ids he holds ['roll', 'neon', …];
 *                                  `words` (TeX lines) replace the strip's words for that run
 *   ctx.lived(value)               what he last lived here, for a scene that prints no row (a ride's « autre jour »):
 *                                  the place's lesson window gives it to `lesson.example(value)` instead of a row's x
 *   ctx.words(lines)               the sentence strip writes THESE lines now (an equation writing itself line by line
 *                                  as a walker goes); null gives the strip back its own words
 *   ctx.machine(name, mods, units?) tells the instruments which function is in play (its name, its modules); ONE
 *                                  book per function: a function met again keeps its rows, a place replayed from the
 *                                  map tears off the rows from that place on (`rules.js › booksBefore`)
 *   ctx.onServed({ gem })          a person of the world leaves served: `gem: true` drops a gem in his wallet
 *   ctx.evidence({ build, values, ok, first })   an answer that may count (the lesson's claim builder `build(values)`,
 *                                  e.g. `numbersOf('image', [151])`): sent only on a FIRST try, never « Démo », never
 *                                  in a preview or a replayed place (`rules.js › countsHere`)
 *   ctx.onDone({ miss, recharges? })   the place is won (its last goal, usually a one-launch key): stars are
 *                                  `starsOf({ miss, recharges })`, the frame seals the key, the road goes on
 *   ctx.solving()                  true while « Démo ▸ » plays your `solve` (what it does never counts)
 * `api`  what the kind returns:
 *   dispose()                      remove everything (the frame calls it when the place closes or the world goes)
 *   solve() → Promise              « Démo ▸ »: play the CURRENT goal to its end with the same gestures (sets the
 *                                  handles, pulls the lever); the walk calls it again until the place is done
 *   onKey(key, { shift }) → bool   'left' | 'right' (choose a handle), 'up' | 'down' (change it; shift: ×10),
 *                                  'digit' (+ { digit }), 'back', 'comma', 'minus' / 'plus' (the keys − +) — Entrée
 *                                  is the lever's, the frame handles it
 *   state() → object               (optional) what `window.__tunable.state().scene` shows a walk
 *
 * The rules a kind keeps: decor PALE, colour only on what he handles; everything he drags also answers the keyboard and
 * buttons; when he moves one handle EVERY dependent thing updates in the same frame; light AND dark theme (the frame
 * root carries `data-theme`, use its CSS variables `--tw-…`); tu, never « faux », French typography.
 */

const KINDS = new Map();
const OPTIONS = new Map();

/**
 * Registers a scene kind: `mount(el, spec, ctx) → { dispose, solve, onKey, state? }`. A kind is registered once.
 * `options.wide`: the kind lays itself out on a WIDER area when the window is wider than 1366 (the stage is full
 * screen: `el` is then 1080 + the extra width, still 478 high — read its own width); without it, `el` stays
 * 1080 × 478, centred in the scene's room.
 * `options.bookless(spec)`: true for a place of this kind that writes NOTHING in the instruments (a ground that is no
 * single function): the frame then draws no rail there, and the scene stands in the middle of the stage.
 * `options.bleed`: the place IS the whole screen (owner, 2026-12-04: « the whole screen must look like a road in the
 * city », not a box in the middle): `el` is the stage's whole width (478 high: read its own width, draw the place's
 * background across all of it) and the frame's backdrop takes the kind's sky above it and its ground under it — the
 * kind's CSS sets `--tw-wall` and `--tw-floor` on `.tw-app[data-tw-bleed='<kind>']`, light and dark. A function
 * `bleed(spec) → name` gives a kind several backdrops (a street, a meadow), named `data-tw-bleed='<name>'`.
 */
export function registerScene(kind, mount, options = {}) {
  OPTIONS.set(kind, {
    wide: Boolean(options.wide),
    bookless: options.bookless ?? null,
    bleed: typeof options.bleed === 'function' ? options.bleed : options.bleed ? () => kind : null,
  });
  if (typeof kind !== 'string' || !/^[a-z][a-z-]*$/.test(kind)) throw new Error(`tunable: bad scene kind « ${kind} »`);
  if (typeof mount !== 'function') throw new Error(`tunable: scene kind « ${kind} » has no mount function`);
  if (KINDS.has(kind) && KINDS.get(kind) !== mount) throw new Error(`tunable: scene kind « ${kind} » registered twice`);
  KINDS.set(kind, mount);
}

/** The mount function of a kind — throws for a kind nobody registered (a lesson naming a kind that does not exist). */
export function mountScene(kind) {
  const mount = KINDS.get(kind);
  if (!mount) throw new Error(`tunable: no scene kind « ${kind} » (registered: ${sceneKinds().join(', ')})`);
  return mount;
}

/** A kind's options (`registerScene`). */
export const sceneOptions = (kind) => OPTIONS.get(kind) ?? { wide: false, bookless: null, bleed: null };

/** The kinds registered so far (a test, an error message). */
export const sceneKinds = () => [...KINDS.keys()];
