/**
 * KIT2D GESTURES — code/repeat.js: A MOTIF REPEATED BY A LOOP (GESTURE_LIBRARY_DESIGN.md §6.5 « repeat », §6.9; the
 * robot's frieze and rosace, any « répéter n fois » shown turn by turn). PURE: no DOM, no clock, no chance.
 *
 *   wrapRange(list, from, to, op = 'repeat', args = [null])   the blocks from … to (0-based, inclusive) of a script put
 *                                                            in a C-block's mouth (the mouth dragged around them)
 *   turnsOf(steps, path) → [{ k, i, n }]   where each turn of the loop at `path` starts in a trace (k: the step index
 *                                          0-based of its control step; i: the turn, 1-based; n: its count)
 *   left(step, path) → number | null       the turns still to run at this step of the loop at `path` (the count
 *                                          ticking down on the mouth), null outside it
 *   fillCount(length, advance, eps)  → { n, exact, rest }   how many motifs of `advance` fill `length` (n × advance ≤
 *                                          length; exact when equal)
 *   closeCount(angle, eps) → { n, exact }  how many turns of `angle` make a full turn (n × angle = 360°)
 *   closes(n, angle, eps) → bool           n turns of `angle` make whole turns
 */
const samePath = (a, b) => a.length === b.length && a.every((x, i) => x === b[i]);

export function wrapRange(list, from, to, op = 'repeat', args = [null]) {
  const a = Math.max(0, Math.min(from, to));
  const b = Math.min(list.length - 1, Math.max(from, to));
  return [...list.slice(0, a), { op, args: [...args], body: list.slice(a, b + 1) }, ...list.slice(b + 1)];
}

export function turnsOf(steps, path) {
  const out = [];
  steps.forEach((s, k) => {
    if (!s.control || !samePath(s.path, path) || s.frames.length !== 1) return;
    const l = s.loops[s.loops.length - 1];
    if (l && samePath(l.path, path)) out.push({ k, i: l.i, n: l.n });
  });
  return out;
}

export function left(step, path) {
  const l = step?.loops?.find((x) => samePath(x.path, path));
  if (!l) return null;
  return l.n === null ? null : l.n - l.i + 1;
}

export function fillCount(length, advance, eps = 1e-9) {
  const q = length / advance;
  const n = Math.floor(q + eps);
  const rest = Math.round((length - n * advance) * 1e9) / 1e9;
  return { n, exact: Math.abs(rest) <= eps * Math.max(1, length), rest };
}

export function closeCount(angle, eps = 1e-9) {
  const q = 360 / angle;
  const n = Math.round(q);
  return { n, exact: Math.abs(q - n) <= eps };
}

export const closes = (n, angle, eps = 1e-9) => {
  const t = (n * angle) / 360;
  return Math.abs(t - Math.round(t)) <= eps && Math.round(t) !== 0;
};
