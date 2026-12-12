/**
 * KIT2D GESTURES — core/quant.js: THE POINTS A GESTURE SEES ARE THE TAPE'S POINTS (GESTURE_LIBRARY_DESIGN.md §3.1, §3.2
 * C3, §5.1 « quant »). PURE: no DOM, no clock, no chance.
 *
 * The tape (`kit2d/resume.js`) measures a pointer against the SCENE BOX in units (3840 across the box), keeps a move
 * only when it lies 24 units or more from the last KEPT move (unrounded), always keeps the last move before the release
 * (the « tail »), and stores every kept point ROUNDED. At replay a place sees only those rounded kept points. So a
 * gesture is fed, live and at replay, the same sequence: live, the session runs this file's copy of the tape's rule on
 * the same unrounded units and the same anchor, and holds the dropped tail back until the release; then every point is
 * rounded as the tape rounds it and mapped to the svg by a pure formula (never `getScreenCTM` of a pixel point).
 *
 *   TAPE_UNITS = 3840   TAPE_STEP = 24   BOX_ASPECT = 712 / 960 (the scene box's height over its width, kit2d.css)
 *   unitsOf(rect, clientX, clientY)   → [ux, uy]   unrounded box units (rect: the scene box's getBoundingClientRect())
 *   round(u)                          → [nx, ny]   the tape's rounding (Math.round, and −0 written as 0, as b36 does)
 *   thin(prev, p, step = TAPE_STEP)   → true when p is KEPT (≥ step from the last kept unrounded point `prev`)
 *   toScene(n, view, { aspect })      → [x, y]     rounded units → the svg's point (viewBox `[w, h]` or `[x, y, w, h]`,
 *                                                  « meet » letterbox in a box of TAPE_UNITS × TAPE_UNITS·aspect)
 *   fromScene(at, view, { aspect })   → [ux, uy]   the inverse (a test or a world that plans a path in scene units)
 *   q(u, view, o)                     → [x, y]     toScene(round(u)): the point a gesture is given
 *   thinner(start, step)              → { move(u) → u | null (null: held back as the tail), release() → tail | null,
 *                                         anchor() }   the live side of the rule, one per held pointer
 *   tapeOf(events, step)              → [{ t, n }] what the tape WRITES for a pointer's events [{ t: 'd'|'m'|'r'|'x',
 *                                         u }] (n rounded): the local copy of resume.js's recording rule, as a pure
 *                                         function. `s3-quant.test.js` proves it agrees with resume.js on recorded
 *                                         samples (a real `createTape` on a small fake DOM).
 *
 * LOCAL COPY (spec §11, S3): resume.js does not export its constants or its rule yet (S0 needs the founder's word). Until
 * it does, UNITS (resume.js:36), STEP (:37), the rule (:194-223) and the rounding (b36, :97) are copied here; the day S0
 * lands, `TAPE_UNITS`, `TAPE_STEP` and `thin` become imports and the agreement test stays.
 *
 * Choices (spec silent):
 * - The box's height in units is TAPE_UNITS × aspect with the CONSTANT aspect 712 / 960 (§5.1: 2848), never read from
 *   the page, so the formula is the same number on every screen. A world whose box has another shape passes `aspect`.
 * - A viewBox with an origin ([x, y, w, h]) is supported: the origin is added after the « meet » mapping.
 * - The result is not tidied: with the kit's 960 × 712 viewBox, s = 4 and every point is an exact quarter.
 */

/** Units across the scene box (resume.js:36). */
export const TAPE_UNITS = 3840;
/** A move is kept only this far (in units) from the last kept one (resume.js:37). */
export const TAPE_STEP = 24;
/** The scene box's height over its width (kit2d.css: aspect-ratio 960 / 712). */
export const BOX_ASPECT = 712 / 960;

/** A pointer's position in unrounded box units (resume.js:168-172). */
export function unitsOf(rect, clientX, clientY) {
  const k = TAPE_UNITS / (rect.width || 1);
  return [(clientX - rect.left) * k, (clientY - rect.top) * k];
}

/** The tape's rounding: Math.round, −0 written as 0 (b36 then n36 give 0). */
export const round = (u) => [Math.round(u[0]) || 0, Math.round(u[1]) || 0];

/** Is p kept by the tape, `prev` being the last kept unrounded point? (resume.js:200: dropped when < step) */
export const thin = (prev, p, step = TAPE_STEP) => !(Math.hypot(p[0] - prev[0], p[1] - prev[1]) < step);

const viewOf = (view) => (view.length === 4 ? view : [0, 0, view[0], view[1]]);

/** The « meet » mapping of a viewBox in the box: { s, off, origin }. */
function meet(view, aspect = BOX_ASPECT) {
  const [vx, vy, w, h] = viewOf(view);
  const H = TAPE_UNITS * aspect;
  const s = Math.min(TAPE_UNITS / w, H / h);
  return { s, off: [(TAPE_UNITS - w * s) / 2, (H - h * s) / 2], origin: [vx, vy] };
}

/** Rounded box units → the svg point. PURE: the same number on every screen and at replay. */
export function toScene(n, view, { aspect = BOX_ASPECT } = {}) {
  const { s, off, origin } = meet(view, aspect);
  return [(n[0] - off[0]) / s + origin[0], (n[1] - off[1]) / s + origin[1]];
}

/** An svg point → box units (unrounded). */
export function fromScene(at, view, { aspect = BOX_ASPECT } = {}) {
  const { s, off, origin } = meet(view, aspect);
  return [(at[0] - origin[0]) * s + off[0], (at[1] - origin[1]) * s + off[1]];
}

/** The point a gesture is given: rounded as the tape rounds, then mapped. */
export const q = (u, view, o) => toScene(round(u), view, o);

/** The live side of the rule for one held pointer: `start` is the pointerdown's unrounded units. */
export function thinner(start, step = TAPE_STEP) {
  let anchor = start;
  let tail = null;
  return {
    move(u) {
      if (!thin(anchor, u, step)) {
        tail = u;
        return null;
      }
      anchor = u;
      tail = null;
      return u;
    },
    release() {
      const t = tail;
      tail = null;
      return t;
    },
    anchor: () => anchor,
  };
}

/** What the tape writes for one pointer's events (unrounded units in, rounded kept points out). */
export function tapeOf(events, step = TAPE_STEP) {
  const out = [];
  let th = null;
  for (const { t, u } of events) {
    if (t === 'd') {
      th = thinner(u, step);
      out.push({ t, n: round(u) });
    } else if (!th) continue;
    else if (t === 'm') {
      const kept = th.move(u);
      if (kept) out.push({ t: 'm', n: round(kept) });
    } else if (t === 'r' || t === 'x') {
      const tail = th.release();
      if (tail) out.push({ t: 'm', n: round(tail) });
      out.push({ t, n: round(u) });
      th = null;
    }
  }
  return out;
}
