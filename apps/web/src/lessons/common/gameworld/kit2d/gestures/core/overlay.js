/**
 * KIT2D GESTURES — core/overlay.js: THE NEUTRAL MARKS OF THE HAND (GESTURE_LIBRARY_DESIGN.md §5.9 « Overlay », §2). The
 * library draws NO story object: only these neutral marks, in the 'hand' layer (the svg's `<g data-<P>-layer="hand">`,
 * pointer-events none, never a recorded target, C5), drawn FROM STATE ONLY, dressed by the world's own CSS:
 *
 *   ring    the focus ring (where the keyboard is)              <P>-hand-ring
 *   halo    the target a piece WILL land on — it judges nothing <P>-hand-halo
 *   band    the rubber band of a segment being drawn             <P>-hand-band
 *   ghost   his previous try (on by default for value verbs)     <P>-hand-ghost
 *   plate   a small neutral label (a value beside the hand)      <P>-hand-plate
 *   arc     the swept arc of a turn                              <P>-hand-arc
 *   guide   a guide line (an alignment, a projection)            <P>-hand-guide
 * Every mark carries both classes `<P>-hand-<kind>` and `k2-hand-<kind>` (kit2d's base look, the world's dress).
 *
 * PURE builders (markup strings; numbers written with at most 2 decimals, so a snapshot is stable):
 *   ring(shape, { pad = 6, P })               shape: [x, y] (a circle of radius `r`, default 22), a Region, or a box
 *                                             [x0, y0, x1, y1] given as { bbox }
 *   halo(region, { P })                       the region's own outline: rect, circle, polygon, union (each part); any
 *                                             other kind its bounding box with round corners
 *   band(a, b, { P })                         a line from a to b
 *   ghost(what, { P, at })                    what: a Region (its outline), { points } (a polyline), or { markup } (the
 *                                             world's own svg of the piece) moved to `at`
 *   plate(text, at, { P, size = 18, anchor = 'middle' })   a rect and its text (escaped); the width is estimated from the
 *                                             length (0.6 em a character) — the world's CSS may restyle it
 *   arc(centre, r, from, to, { P, pie = false, yDown = true })   the arc from `from` to `to` degrees, counter-clockwise
 *                                             ON SCREEN when to > from (as support.arc); quarter turns exact (cosD / sinD);
 *                                             |to − from| ≥ 360 draws the whole circle; `pie` closes it at the centre
 *   guide(a, b, { P })                        a line (dashed by kit2d.css)
 *   outline(region, cls)                      the svg element of a region's shape, with class `cls`
 *
 *   createOverlay(env, { prefix }) → Overlay  the layer's state:
 *        Overlay = { set(key, markup | null), get(key), clear(), markup() → string, paint() → bool (written?),
 *                    ring, halo, band, ghost, plate, arc, guide   (the builders, prefix already given) }
 *   attachOverlay(hand, { focus, ringOf }) → Overlay   the same, painted on `h.paint()` (hook 'paint'); it also draws
 *        the focus ring: `focus()` → { id, arg } | null (attachKeys' `item`, else h.focused()), and the gesture's
 *        `ringOf?(arg)` → [x, y] | Region | { bbox } | null — or the option `ringOf(id, arg)` (the world's)
 *
 * Choices (spec silent):
 * - Paint order, back to front: guide, halo, ghost, band, arc, plate, ring; inside a kind, the order of the first `set`.
 *   A key's kind is the part before its first ':' (« halo:slot-3 »), else the key itself; an unknown kind paints last
 *   but one (before the ring).
 * - `paint()` writes the layer only when the markup changed since the last write, OR when the layer node is no longer
 *   the one it wrote into (the place redrew its svg with innerHTML: the layer is gone, or back empty — review S4b): no
 *   DOM work on a move that changed nothing (P9's spirit; the overlay is never on the tape anyway).
 * - The overlay is never a judge: no mark says right or wrong; a halo means « it will be taken here » only.
 */
import { cosD, sinD } from '../geom/vec';

const KINDS = ['guide', 'halo', 'ghost', 'band', 'arc', 'plate', 'ring'];

/** A number for svg markup: at most 2 decimals, no « -0 ». */
export function n(x) {
  const r = Math.round(x * 100) / 100;
  return String(r === 0 ? 0 : r);
}

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const cls = (P, kind) => `${P}-hand-${kind} k2-hand-${kind}`;
const pts = (list) => list.map((p) => `${n(p[0])},${n(p[1])}`).join(' ');

/** The svg element of a region's shape. */
export function outline(region, c) {
  const [x0, y0, x1, y1] = region.bbox;
  switch (region.kind) {
    case 'rect':
      return `<rect class="${c}" x="${n(x0)}" y="${n(y0)}" width="${n(x1 - x0)}" height="${n(y1 - y0)}"/>`;
    case 'circle':
      return `<circle class="${c}" cx="${n(region.centre[0])}" cy="${n(region.centre[1])}" r="${n((x1 - x0) / 2)}"/>`;
    case 'polygon':
      return `<polygon class="${c}" points="${pts(region.points)}"/>`;
    case 'union':
      return region.regions.map((r) => outline(r, c)).join('');
    default: {
      const rr = region.radius ?? Math.min(12, (x1 - x0) / 2, (y1 - y0) / 2);
      return `<rect class="${c}" x="${n(x0)}" y="${n(y0)}" width="${n(x1 - x0)}" height="${n(y1 - y0)}" rx="${n(rr)}"/>`;
    }
  }
}

/** The focus ring around a point, a region or a box. */
export function ring(shape, { pad = 6, r = 22, P = 'k2' } = {}) {
  const c = cls(P, 'ring');
  if (Array.isArray(shape)) return `<circle class="${c}" cx="${n(shape[0])}" cy="${n(shape[1])}" r="${n(r + pad)}"/>`;
  const [x0, y0, x1, y1] = shape.bbox;
  if (shape.kind === 'circle')
    return `<circle class="${c}" cx="${n(shape.centre[0])}" cy="${n(shape.centre[1])}" r="${n((x1 - x0) / 2 + pad)}"/>`;
  return `<rect class="${c}" x="${n(x0 - pad)}" y="${n(y0 - pad)}" width="${n(x1 - x0 + 2 * pad)}" height="${n(
    y1 - y0 + 2 * pad,
  )}" rx="${n(pad)}"/>`;
}

/** The target a piece will land on (it judges nothing). */
export function halo(region, { P = 'k2' } = {}) {
  return `<g class="${cls(P, 'halo')}">${outline(region, `${P}-hand-halo-shape`)}</g>`;
}

/** The rubber band of a segment being drawn. */
export function band(a, b, { P = 'k2' } = {}) {
  return `<line class="${cls(P, 'band')}" x1="${n(a[0])}" y1="${n(a[1])}" x2="${n(b[0])}" y2="${n(b[1])}"/>`;
}

/** His previous try. */
export function ghost(what, { P = 'k2', at } = {}) {
  const c = cls(P, 'ghost');
  if (what?.markup !== undefined) {
    const t = at ? ` transform="translate(${n(at[0])} ${n(at[1])})"` : '';
    return `<g class="${c}"${t}>${what.markup}</g>`;
  }
  if (what?.points) return `<polyline class="${c}" points="${pts(what.points)}"/>`;
  return `<g class="${c}">${outline(what, `${P}-hand-ghost-shape`)}</g>`;
}

/** A small neutral label. */
export function plate(text, at, { P = 'k2', size = 18, anchor = 'middle' } = {}) {
  const t = String(text);
  const w = Math.max(size, [...t].length * size * 0.6) + size * 0.8;
  const h = size * 1.6;
  const x0 = anchor === 'start' ? at[0] : anchor === 'end' ? at[0] - w : at[0] - w / 2;
  const tx = anchor === 'start' ? x0 + size * 0.4 : anchor === 'end' ? at[0] - size * 0.4 : at[0];
  return (
    `<g class="${cls(P, 'plate')}">` +
    `<rect x="${n(x0)}" y="${n(at[1] - h / 2)}" width="${n(w)}" height="${n(h)}" rx="${n(h / 2)}"/>` +
    `<text x="${n(tx)}" y="${n(at[1])}" font-size="${n(size)}" text-anchor="${anchor}" dominant-baseline="central">${esc(
      t,
    )}</text></g>`
  );
}

/** The swept arc of a turn: from `from` to `to` degrees about `centre`. */
export function arc(centre, r, from, to, { P = 'k2', pie = false, yDown = true } = {}) {
  const c = cls(P, 'arc');
  const sweep = to - from;
  if (Math.abs(sweep) >= 360) return `<circle class="${c}" cx="${n(centre[0])}" cy="${n(centre[1])}" r="${n(r)}"/>`;
  const sy = yDown ? -1 : 1;
  const at = (deg) => [centre[0] + r * cosD(deg), centre[1] + sy * r * sinD(deg)];
  const [a, b] = [at(from), at(to)];
  const large = Math.abs(sweep) > 180 ? 1 : 0;
  // counter-clockwise on screen (y down) is svg's sweep-flag 0
  const flag = sweep > 0 === yDown ? 0 : 1;
  const d = pie
    ? `M ${n(centre[0])} ${n(centre[1])} L ${n(a[0])} ${n(a[1])} A ${n(r)} ${n(r)} 0 ${large} ${flag} ${n(b[0])} ${n(
        b[1],
      )} Z`
    : `M ${n(a[0])} ${n(a[1])} A ${n(r)} ${n(r)} 0 ${large} ${flag} ${n(b[0])} ${n(b[1])}`;
  return `<path class="${c}" d="${d}"/>`;
}

/** A guide line. */
export function guide(a, b, { P = 'k2' } = {}) {
  return `<line class="${cls(P, 'guide')}" x1="${n(a[0])}" y1="${n(a[1])}" x2="${n(b[0])}" y2="${n(b[1])}"/>`;
}

const kindOf = (key) => {
  const k = String(key).split(':')[0];
  const i = KINDS.indexOf(k);
  return i < 0 ? KINDS.length - 1.5 : i;
};

/** The overlay layer's state, written into env.layer('hand'). */
export function createOverlay(env, { prefix } = {}) {
  const P = prefix ?? env.prefix ?? 'k2';
  const items = new Map();
  let written = null;
  let node; // the hand layer last written into (undefined: never looked up)
  const layerNow = () => env.svg?.querySelector?.(`[data-${P}-layer="hand"]`);
  const markup = () =>
    [...items.entries()]
      .map(([key, m], i) => ({ m, k: kindOf(key), i }))
      .sort((a, b) => a.k - b.k || a.i - b.i)
      .map((o) => o.m)
      .join('');
  const o = {
    prefix: P,
    set(key, m) {
      if (m === null || m === undefined || m === false || m === '') items.delete(key);
      else items.set(key, String(m));
    },
    get: (key) => items.get(key) ?? null,
    clear() {
      items.clear();
    },
    markup,
    paint() {
      const m = markup();
      const look = typeof env.svg?.querySelector === 'function';
      const cur = look ? layerNow() : undefined;
      if (look && !cur && m === '') {
        // nothing to draw and no layer: none is made (a session that draws nothing inserts nothing, C5)
        written = m;
        node = null;
        return false;
      }
      // a place that redraws its svg loses the layer (or brings back an empty one): the marks are written again
      const lost = look && cur !== node;
      if (m === written && !lost) return false;
      written = m;
      env.layer('hand', m);
      if (look) node = layerNow();
      return true;
    },
    ring: (shape, opt = {}) => ring(shape, { ...opt, P }),
    halo: (region, opt = {}) => halo(region, { ...opt, P }),
    band: (a, b, opt = {}) => band(a, b, { ...opt, P }),
    ghost: (what, opt = {}) => ghost(what, { ...opt, P }),
    plate: (text, at, opt = {}) => plate(text, at, { ...opt, P }),
    arc: (centre, r, from, to, opt = {}) => arc(centre, r, from, to, { ...opt, P }),
    guide: (a, b, opt = {}) => guide(a, b, { ...opt, P }),
  };
  return o;
}

/** The overlay of a session, painted on h.paint(), with the focus ring of the focused piece. */
export function attachOverlay(hand, { focus, ringOf } = {}) {
  const o = createOverlay(hand.env, { prefix: hand.prefix });
  const focusNow = () => {
    if (focus) return focus();
    const id = hand.focused();
    return id === null || id === undefined ? null : { id, arg: undefined };
  };
  const off = hand.hook('paint', () => {
    const f = focusNow();
    let shape = null;
    if (f) {
      const g = hand.gesture(f.id);
      shape = ringOf ? ringOf(f.id, f.arg) : (g?.ringOf?.(f.arg) ?? null);
    }
    o.set('ring', shape ? o.ring(shape) : null);
    o.paint();
  });
  return { ...o, dispose: off };
}
