/**
 * KIT2D — A GRAPH THAT ANSWERS EACH GESTURE (GAME_WORLD.md §0 A9, A10, « kit2d »), as SVG strings. PURE: no DOM.
 * Born in « Ligne Express » (`art.js › graph`; owner, 2026-12-08: « enhance the graph design and how it changes in each
 * manipulation »). Shapes in the brand blue, dark ink for text only; the classes are `<prefix>-…` (kit2d.css draws the
 * `k2-` ones).
 *
 *   const G = graph({ gx, gy, unit, xMax, yMax, step, xLabel, yLabel, id, prefix });  → { svg, px, py, unit }
 *                                            `labelEvery` (default 1): a number every k grid lines — a dense lattice
 *                                            keeps its 1-unit squares and its numbers never touch.
 *                                            ORTHONORMAL (owner, 2026-12-08; GAME_WORLD.md §0): ONE `unit` (px per unit)
 *                                            for both axes, ONE `step`, so the grid is made of squares. The old form
 *                                            (`w`, `h`, `xStep`, `yStep`) is still read, and THROWS when the two scales
 *                                            or the two steps differ — change the situation's numbers or units, never
 *                                            squash an axis. `waiver` (a reason) lets one world's old graph through
 *                                            until it is redesigned: Ligne Express only (`rideArt.js › graph`).
 *                                            `G.bounds` {x0, y0, x1, y1}: the box its ink reaches, labels included —
 *                                            a caller TESTS it lies inside its viewBox (no clipped label).
 *   nowPoint(G, x, y, { label, prefix })     the point of NOW: a ring, its coordinates, its two guides to the axes
 *   stepMark(G, [x0, y0], [x1, y1], { dx, dy, prefix })   the STEP from one point to the next: « + 1 » across, « + ? »
 *                                            up — `dy: null` keeps the asked number hidden until he has found it
 *   ghost(G, points, { prefix })             the series of a previous set-up, kept as a grey ghost
 *   lineToAxis(G, [x0, y0], [x1, y1], { prefix })  a line carried to the edges of the frame, so where it meets an axis is seen
 *   originMark(G, { label, prefix })         the point at 0, named
 * An object beside the graph lies along the axis of ITS quantity on the same scale (A9): use `G.px` / `G.py` for its
 * own coordinates, so the links between the object and the graph are horizontal or vertical.
 */

const INK = '#16203d';
const fmt = (n) => (Number.isFinite(n) ? Number(n.toFixed(2)) : 0);

/** How far apart the two scales may be, in px per unit, before a graph is refused as not orthonormal. */
export const ORTHO_TOLERANCE = 0.5;

/**
 * A GRAPH: axes from (gx, gy) — the origin, bottom left — `xMax` × `yMax` units of `unit` px each, a line every `step`.
 * Returns the markup and the two maps from units to pixels. Throws on a frame that is not orthonormal (see above).
 */
export function graph({
  gx,
  gy,
  unit,
  w: wIn,
  h: hIn,
  xMax,
  yMax,
  step,
  xStep: xs,
  yStep: ys,
  xLabel,
  yLabel,
  id = '',
  prefix = 'k2',
  waiver = null,
  labelEvery = 1,
}) {
  const P = prefix;
  const w = unit ? xMax * unit : wIn;
  const h = unit ? yMax * unit : hIn;
  const xStep = xs ?? step;
  const yStep = ys ?? step;
  if (!waiver) {
    const ux = w / xMax;
    const uy = h / yMax;
    if (!(Math.abs(ux - uy) <= ORTHO_TOLERANCE) || xStep !== yStep)
      throw new Error(
        `kit2d graph: the frame must be orthonormal — ${fmt(ux)} px per unit across, ${fmt(uy)} up, steps ${xStep} and ${yStep}. Change the situation's numbers or units, never squash an axis (owner, 2026-12-08).`,
      );
  }
  const px = (x) => gx + (x / xMax) * w;
  const py = (y) => gy - (y / yMax) * h;
  let g = `<rect x="${gx}" y="${gy - h}" width="${w}" height="${h}" fill="#fff" rx="6"/>`;
  // a line every step; a number every `labelEvery` steps (a dense lattice keeps its squares, its numbers never touch)
  const labelled = (v, s) => Math.round(v / s) % labelEvery === 0;
  for (let x = xStep; x <= xMax; x += xStep)
    g += `<line x1="${px(x)}" y1="${gy}" x2="${px(x)}" y2="${gy - h}" class="${P}-grid"/>${labelled(x, xStep) ? `<text x="${px(x)}" y="${gy + 22}" class="${P}-tick" text-anchor="middle">${x}</text>` : ''}`;
  for (let y = yStep; y <= yMax; y += yStep)
    g += `<line x1="${gx}" y1="${py(y)}" x2="${gx + w}" y2="${py(y)}" class="${P}-grid"/>${labelled(y, yStep) ? `<text x="${gx - 10}" y="${py(y) + 5}" class="${P}-tick" text-anchor="end">${y}</text>` : ''}`;
  g += `<line x1="${gx}" y1="${gy}" x2="${gx + w + 18}" y2="${gy}" class="${P}-axis" marker-end="url(#${P}-arrow${id})"/>`;
  g += `<line x1="${gx}" y1="${gy}" x2="${gx}" y2="${gy - h - 18}" class="${P}-axis" marker-end="url(#${P}-arrow${id})"/>`;
  g += `<text x="${gx - 10}" y="${gy + 22}" class="${P}-tick" text-anchor="end">0</text>`;
  g += `<text x="${gx + w + 10}" y="${gy + 44}" class="${P}-axis-label" text-anchor="end">${xLabel}</text>`;
  g += `<text x="${gx + 10}" y="${gy - h - 12}" class="${P}-axis-label">${yLabel}</text>`;
  const defs = `<defs><marker id="${P}-arrow${id}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="8" markerHeight="8" orient="auto"><path d="M0 0 L10 5 L0 10 z" fill="${INK}"/></marker></defs>`;
  // the box its ink reaches (labels included, ~8 px a character): a caller checks it lies inside its viewBox, so no
  // label is ever clipped at the frame's edge (owner, 2026-12-08, a lab's « ↑ 9 m² : plus ha… »)
  const yChars = Math.max(1, String(yMax).length);
  const bounds = {
    x0: gx - 10 - 8 * yChars,
    y0: gy - h - 12 - 16,
    x1: Math.max(gx + w + 18 + 4, gx + 10 + 8 * String(yLabel ?? '').length),
    y1: gy + 44 + 4,
  };
  return { svg: defs + g, px, py, gx, gy, w, h, xMax, yMax, unit: w / xMax, prefix: P, bounds };
}

/** The point of now: a ring, its two guides to the axes, its coordinates beside it (`label`, e.g. « (7 ; 28) »). */
export function nowPoint(G, x, y, { label = null, prefix = G.prefix ?? 'k2' } = {}) {
  const P = prefix;
  const X = fmt(G.px(x));
  const Y = fmt(G.py(y));
  const text = label ?? `(${x}\u202f; ${y})`;
  return `<g class="${P}-now" data-${P}-now="${x},${y}">
    <line x1="${X}" y1="${Y}" x2="${X}" y2="${G.gy}" class="${P}-guide"/>
    <line x1="${G.gx}" y1="${Y}" x2="${X}" y2="${Y}" class="${P}-guide"/>
    <circle cx="${X}" cy="${Y}" r="13" class="${P}-now__ring"/>
    <circle cx="${X}" cy="${Y}" r="6" class="${P}-now__dot"/>
    <text x="${fmt(X + 16)}" y="${fmt(Y - 14)}" class="${P}-now__label">${text}</text>
  </g>`;
}

/**
 * The STEP between two points: across then up, each with its label. `dx` / `dy`: the labels (« + 1 », « + 4 g »);
 * `null` shows « ? » — the number asked is written only once he has found it (A10).
 */
export function stepMark(G, [x0, y0], [x1, y1], { dx = null, dy = null, prefix = G.prefix ?? 'k2' } = {}) {
  const P = prefix;
  const ax = fmt(G.px(x0));
  const ay = fmt(G.py(y0));
  const bx = fmt(G.px(x1));
  const by = fmt(G.py(y1));
  return `<g class="${P}-step" data-${P}-step>
    <path d="M${ax} ${ay} H${bx} V${by}" class="${P}-step__path"/>
    <text x="${fmt((ax + bx) / 2)}" y="${fmt(ay + 20)}" class="${P}-step__label" text-anchor="middle">${dx ?? '?'}</text>
    <text x="${fmt(bx + 8)}" y="${fmt((ay + by) / 2 + 5)}" class="${P}-step__label">${dy ?? '?'}</text>
  </g>`;
}

/** A previous series, kept grey behind the new one (a new set-up never erases what he saw). */
export function ghost(G, points, { prefix = G.prefix ?? 'k2' } = {}) {
  const P = prefix;
  if (!points.length) return '';
  const pts = points.map(([x, y]) => `${fmt(G.px(x))},${fmt(G.py(y))}`).join(' ');
  return `<g class="${P}-ghost" data-${P}-ghost><polyline points="${pts}" class="${P}-ghost__line"/>${points
    .map(([x, y]) => `<circle cx="${fmt(G.px(x))}" cy="${fmt(G.py(y))}" r="5" class="${P}-ghost__dot"/>`)
    .join('')}</g>`;
}

/** A line through two points, carried to the edges of the graph's frame: where it meets an axis is seen. */
export function lineToAxis(G, [x0, y0], [x1, y1], { prefix = G.prefix ?? 'k2' } = {}) {
  const P = prefix;
  if (x1 === x0)
    return `<line x1="${fmt(G.px(x0))}" y1="${G.gy}" x2="${fmt(G.px(x0))}" y2="${G.gy - G.h}" class="${P}-fitline"/>`;
  const a = (y1 - y0) / (x1 - x0);
  const at = (x) => y0 + a * (x - x0);
  // clipped to [0, xMax] × [0, yMax]
  const xs = [0, G.xMax, a ? (0 - y0) / a + x0 : null, a ? (G.yMax - y0) / a + x0 : null]
    .filter((x) => x !== null && x >= 0 && x <= G.xMax)
    .filter((x) => at(x) >= -1e-9 && at(x) <= G.yMax + 1e-9)
    .sort((p, q) => p - q);
  if (xs.length < 2) return '';
  const [xa, xb] = [xs[0], xs.at(-1)];
  return `<line x1="${fmt(G.px(xa))}" y1="${fmt(G.py(at(xa)))}" x2="${fmt(G.px(xb))}" y2="${fmt(G.py(at(xb)))}" class="${P}-fitline"/>`;
}

/** The point at 0, named (« l’origine », « au départ : 120 »). */
export function originMark(G, { y = 0, label = '', prefix = G.prefix ?? 'k2' } = {}) {
  const P = prefix;
  const Y = fmt(G.py(y));
  return `<g class="${P}-origin-mark"><circle cx="${G.gx}" cy="${Y}" r="7" class="${P}-origin"/>${label ? `<text x="${G.gx + 12}" y="${Y - 10}" class="${P}-now__label">${label}</text>` : ''}</g>`;
}
