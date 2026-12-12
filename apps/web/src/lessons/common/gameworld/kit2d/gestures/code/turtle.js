/**
 * KIT2D GESTURES — code/turtle.js: A PEN THAT MOVES (« mouvement » and « stylo » of Scratch) as ops for code/interp.js.
 * PURE: no DOM, no clock, no chance. It names no world: a robot that paints lines, a sprite with a pen — the units are
 * the world's (metres, « pas »).
 *
 * The frame of the numbers: x to the right, y UP, heading 0 = towards +x (east), counter-clockwise positive (« tourner
 * à gauche » adds). A world draws it with y flipped. Cosines are exact on the multiples of 30° (geom/vec.js).
 *
 *   turtle({ x = 0, y = 0, h = 0, pen = false }) → State   { x, y, h, pen, segs: [], moves: [], painted, rolled }
 *     segs   the lines painted: [{ a: [x, y], b: [x, y], len }]  (pen down)
 *     moves  every move: [{ a, b, len, pen }]                    (the dotted trace of a move pen up is the world's)
 *   OPS    { forward, back, turnLeft, turnRight, penDown, penUp, goto, pointTo, setX, changeY, clear }
 *          (state, args) → state — give them to createInterp({ ops: { ...OPS, ...yours } })
 *   heading(h)              h brought into [0, 360)
 *   merged(segs, eps)       the painted lines as maximal pieces of straight lines (overlaps and continuations joined,
 *                           directions forgotten): what is SEEN painted
 *   sameDrawing(a, b, eps)  two lists of segments paint the same lines (seen from above: order, direction and the
 *                           splitting into blocks do not count)
 *   overlap(a, b, eps)      the length painted by both (a line painted twice — the world makes it glow)
 *   paintedLength(segs)     the sum of the segments' lengths (a line painted twice counts twice: paint is paint)
 *   seenLength(segs, eps)   the length of the lines SEEN (merged): a line painted twice counts once
 *   back(state, start, eps) the turtle is back on its start point AND heading
 */
import { cosD, sinD } from '../geom/vec';

const tidy = (x) => {
  const r = Math.round(x * 1e9) / 1e9;
  return r === 0 ? 0 : r;
};

const heading = (h) => tidy(((h % 360) + 360) % 360);

export const turtle = ({ x = 0, y = 0, h = 0, pen = false } = {}) => ({
  x,
  y,
  h,
  pen,
  segs: [],
  moves: [],
  painted: 0,
  rolled: 0,
});

/** The state after a move to [x, y] (painted when the pen is down). */
function moveTo(st, x, y) {
  const a = [st.x, st.y];
  const b = [tidy(x), tidy(y)];
  const len = tidy(Math.hypot(b[0] - a[0], b[1] - a[1]));
  const m = { a, b, len, pen: st.pen };
  return {
    ...st,
    x: b[0],
    y: b[1],
    moves: [...st.moves, m],
    segs: st.pen && len > 0 ? [...st.segs, { a, b, len }] : st.segs,
    painted: st.pen ? tidy(st.painted + len) : st.painted,
    rolled: st.pen ? st.rolled : tidy(st.rolled + len),
  };
}

const forward = (st, [d]) => moveTo(st, st.x + d * cosD(st.h), st.y + d * sinD(st.h));

export const OPS = {
  forward,
  back: (st, [d]) => forward(st, [-d]),
  turnLeft: (st, [a]) => ({ ...st, h: heading(st.h + a) }),
  turnRight: (st, [a]) => ({ ...st, h: heading(st.h - a) }),
  penDown: (st) => ({ ...st, pen: true }),
  penUp: (st) => ({ ...st, pen: false }),
  goto: (st, [x, y]) => moveTo(st, x, y),
  setX: (st, [x]) => moveTo(st, x, st.y),
  changeY: (st, [dy]) => moveTo(st, st.x, st.y + dy),
  pointTo: (st, [h]) => ({ ...st, h: heading(h) }),
  clear: (st) => ({ ...st, segs: [], painted: 0 }),
};

/** The line a segment lies on: a normalised direction (first non-zero coordinate positive) and its offset. */
function lineOf(s) {
  let dx = s.b[0] - s.a[0];
  let dy = s.b[1] - s.a[1];
  const L = Math.hypot(dx, dy);
  dx /= L;
  dy /= L;
  if (dx < -1e-12 || (Math.abs(dx) <= 1e-12 && dy < 0)) {
    dx = -dx;
    dy = -dy;
  }
  const off = -dy * s.a[0] + dx * s.a[1];
  const t0 = dx * s.a[0] + dy * s.a[1];
  const t1 = dx * s.b[0] + dy * s.b[1];
  return { dir: [dx, dy], off, lo: Math.min(t0, t1), hi: Math.max(t0, t1) };
}

/** The painted lines as maximal straight pieces: [{ dir, off, lo, hi }], sorted. */
export function merged(segs, eps = 1e-6) {
  const lines = [];
  for (const s of segs) {
    if (!(s.len > eps)) continue;
    const l = lineOf(s);
    const g = lines.find(
      (x) =>
        Math.abs(x.dir[0] - l.dir[0]) <= eps && Math.abs(x.dir[1] - l.dir[1]) <= eps && Math.abs(x.off - l.off) <= eps,
    );
    if (g) g.parts.push([l.lo, l.hi]);
    else lines.push({ dir: l.dir, off: l.off, parts: [[l.lo, l.hi]] });
  }
  const out = [];
  for (const g of lines) {
    const parts = g.parts.sort((p, q) => p[0] - q[0]);
    let cur = [...parts[0]];
    for (const p of parts.slice(1)) {
      if (p[0] <= cur[1] + eps) cur[1] = Math.max(cur[1], p[1]);
      else {
        out.push({ dir: g.dir, off: g.off, lo: cur[0], hi: cur[1] });
        cur = [...p];
      }
    }
    out.push({ dir: g.dir, off: g.off, lo: cur[0], hi: cur[1] });
  }
  const key = (m) => [m.dir[0], m.dir[1], m.off, m.lo].map((v) => Math.round(v / eps));
  return out.sort((p, q) => {
    const a = key(p);
    const b = key(q);
    for (let i = 0; i < 4; i += 1) if (a[i] !== b[i]) return a[i] - b[i];
    return 0;
  });
}

/** Two drawings paint the same lines. */
export function sameDrawing(a, b, eps = 1e-6) {
  const A = merged(a, eps);
  const B = merged(b, eps);
  const close = (x, y) => Math.abs(x - y) <= eps * 10;
  return (
    A.length === B.length &&
    A.every(
      (m, i) =>
        close(m.dir[0], B[i].dir[0]) &&
        close(m.dir[1], B[i].dir[1]) &&
        close(m.off, B[i].off) &&
        close(m.lo, B[i].lo) &&
        close(m.hi, B[i].hi),
    )
  );
}

/** The length painted by both drawings. */
export function overlap(a, b, eps = 1e-6) {
  const A = merged(a, eps);
  const B = merged(b, eps);
  let L = 0;
  for (const m of A)
    for (const n of B)
      if (
        Math.abs(m.dir[0] - n.dir[0]) <= eps &&
        Math.abs(m.dir[1] - n.dir[1]) <= eps &&
        Math.abs(m.off - n.off) <= eps
      )
        L += Math.max(0, Math.min(m.hi, n.hi) - Math.max(m.lo, n.lo));
  return tidy(L);
}

export const paintedLength = (segs) => tidy(segs.reduce((s, x) => s + x.len, 0));
export const seenLength = (segs, eps = 1e-6) => tidy(merged(segs, eps).reduce((s, m) => s + (m.hi - m.lo), 0));

/** Back on its start point and heading. */
export function back(st, start, eps = 1e-6) {
  const d = heading(st.h - start.h);
  return Math.abs(st.x - start.x) <= eps && Math.abs(st.y - start.y) <= eps && Math.min(d, 360 - d) <= eps;
}
