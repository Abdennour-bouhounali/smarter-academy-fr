/**
 * What the custom rounds of lesson `prouver-avec-le-calcul-litteral` share (they came from the prototype
 * `docs/reports/mockups/chantier/l4.js`, where they were written on the prototype's `core.js`): things the hand moves
 * (a token, a card), a drag with a way home, a box, a zone, a few text helpers — all drawn with the imports of the slab
 * yard's public API (`slabYard/index.js`).
 *
 * KEPT LOCALLY because `slabYard/index.js` does not give it: the engine's state `G` (the prototype read `G.busy` to
 * refuse a gesture once the round was solved). Here each round keeps its own `over` flag (`roundEnd`): the engine
 * already refuses a press or a button click while it is busy (`drag`, `button`), and the flag stops what the hand cannot
 * reach — the solver's loops and a second `done`.
 */
import { el, text, drag, moveTo, done, num, anim } from '../../../../../../common/gameworld/slabYard';

export const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
export const shuffle = (a) =>
  a
    .map((v) => [Math.random(), v])
    .sort((p, q) => p[0] - q[0])
    .map((p) => p[1]);
export const zone = (x, y, w, h) => ({ px: x, py: y, pw: w, ph: h });
/** A number in a calculation: a negative one in brackets, « (−2) ». */
export const par = (n) => (n < 0 ? `(${num(n)})` : num(n));
/** A question set smaller, so that a long sentence holds on one line of the quiz. */
export const small = (t, rem = 1.6) =>
  `<span style="font-size:${rem}rem;line-height:1.25;display:inline-block">${t}</span>`;
export const left = (t) => (t.setAttribute('text-anchor', 'start'), t);
export const right = (t) => (t.setAttribute('text-anchor', 'end'), t);
/** The first value where two expressions differ: the one the student fed if possible, so the board can show it. */
export const witness = (f, g, first) =>
  [first, 5, 3, 2, 7, -1, 10].find((v) => v !== undefined && Math.abs(f(v) - g(v)) > 1e-9);
/** A soft appearance (the engine's `anim`: a no-op where the browser has none). */
export const appear = (node, frames, opts) => anim(node, frames, opts);

/** The end of a round: `over` once it is solved; `finish` calls the engine's `done` once. */
export function roundEnd() {
  const st = { over: false };
  st.finish = (msg, opts) => {
    if (st.over) return;
    st.over = true;
    done(msg, opts);
  };
  return st;
}

// —— things the hand moves ——
export function token(x, y, label, { r = 28, size = 22, stroke = 'var(--sq)', fill = 'var(--panel2)' } = {}) {
  const g = el('g', { class: 'pc', transform: `translate(${x},${y})` });
  g.r = el('circle', { r, fill, stroke, 'stroke-width': 3 }, g);
  g.t = text(label, 0, size * 0.36, size, '', g);
  return Object.assign(g, { px: x, py: y, hx: x, hy: y });
}
export function card(x, y, w, h, label, { size = 22, stroke = 'var(--sq)', fill = 'var(--panel2)' } = {}) {
  const g = el('g', { class: 'pc', transform: `translate(${x},${y})` });
  g.r = el('rect', { x: 0, y: 0, width: w, height: h, rx: 12, fill, stroke, 'stroke-width': 3 }, g);
  g.t = text(label, w / 2, h / 2 + size * 0.36, size, '', g);
  return Object.assign(g, { px: x, py: y, pw: w, ph: h, hx: x, hy: y });
}
/** Drag with a way home: `onDrop(point, moved)` returns true when it kept the thing. A press without a move is a click. */
export function movable(g, onDrop) {
  drag(g, {
    start: () => g.parentNode.appendChild(g),
    move: (q, dx, dy) => !g.used && moveTo(g, g.hx + dx, g.hy + dy),
    end: (q, moved) => {
      if (g.used) return;
      if (!onDrop(q, moved)) moveTo(g, g.hx, g.hy);
    },
  });
}
export const box = (x, y, w, h, fill = 'var(--bed)', extra = {}) =>
  el('rect', { x, y, width: w, height: h, rx: 12, fill, ...extra });
