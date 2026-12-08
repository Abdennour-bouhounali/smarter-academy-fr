/**
 * « La tour panoramique » — the tower's GEOMETRY and its drawings (inline SVG strings, PURE: no DOM). ONE idea carries
 * every place (GAME_WORLD.md §0 A9): the lift's SHAFT IS THE GRAPH'S AXIS OF ORDINATES. Heights are LEVELS, durations
 * SECONDS, and one level up the shaft is exactly as long as one second along the time axis (A19: every frame is
 * orthonormal BY CONSTRUCTION — `frameOf` takes ONE unit `U`; near-square: `FRAMES` are tested). The cabin is drawn at
 * Zéro's standing size (owner, 2026-12-04: « the robot is too small here »): its FLOOR — a bright line — is the exact
 * level, and the horizontal guide to the graph leaves from that line. The ground (level 0) is the axis of abscissas:
 * what is under it (the car park) is under the axis, on the shaft and on the graph alike.
 */
export const INK = '#16203d';
export const BLUE = '#3b6cf6';
export const TEAL = '#19a3a8';
export const RED = '#e0405e';
export const AMBER = '#f2b84b';
export const GOLD = '#f6c453';
export const W = 960;
export const H = 712;
/** The cabin: as tall as a person (Zéro stands in it at 0.7 of his size), whatever the frame's unit. */
export const CAB = { w: 64, h: 104 };
/** The shaft, left of the axis of ordinates: [left, right] from the axis (px). The strip by the axis is the height column's. */
export const SHAFT = { left: 100, cabin: 34, strip: 26 };

const f2 = (n) => Number(n.toFixed(2));

/** A frame: ONE unit `U` (px) for a second across and a level up; (ox, oy) the pixel of (0 s ; level 0). PURE. */
export function frameOf({ U, ox, oy, xMax, yMin = 0, yMax }) {
  return {
    U,
    ox,
    oy,
    xMax,
    yMin,
    yMax,
    w: xMax * U,
    h: (yMax - yMin) * U,
    px: (x) => ox + x * U,
    py: (y) => oy - y * U,
    xAt: (X) => (X - ox) / U,
    yAt: (Y) => (oy - Y) / U,
  };
}
/** The frames of the three places: seconds across, levels up, the same px for both. */
export const FRAMES = {
  verre: frameOf({ U: 34, ox: 336, oy: 656, xMax: 13, yMin: 0, yMax: 16 }),
  facade: frameOf({ U: 32, ox: 336, oy: 560, xMax: 14, yMin: -4, yMax: 13 }),
  monte: frameOf({ U: 34, ox: 336, oy: 656, xMax: 13, yMin: 0, yMax: 16 }),
};
/** The box a frame's ink reaches (the cabin above its top level, the labels): a test keeps it inside W × H. PURE. */
export const boundsOf = (F) => ({
  x0: F.ox - SHAFT.left - 30,
  y0: F.py(F.yMax) - 34,
  x1: F.px(F.xMax) + 24,
  y1: Math.max(F.py(F.yMin) + 4, F.oy + 50),
});

/**
 * The segment of the line y = ax + b inside a frame → [[x0, y0], [x1, y1]] (units) or null. PURE.
 */
export function clipLine(F, a, b, xFrom = 0, xTo = F.xMax) {
  let lo = xFrom;
  let hi = xTo;
  if (a === 0)
    return b >= F.yMin && b <= F.yMax
      ? [
          [lo, b],
          [hi, b],
        ]
      : null;
  const xa = (F.yMin - b) / a;
  const xb = (F.yMax - b) / a;
  lo = Math.max(lo, Math.min(xa, xb));
  hi = Math.min(hi, Math.max(xa, xb));
  if (!(hi > lo)) return null;
  return [
    [lo, a * lo + b],
    [hi, a * hi + b],
  ];
}
/** How long (seconds, whole) a cabin on y = ax + b stays inside the frame from 0 s. PURE. */
export function lastSecond(F, a, b, cap = F.xMax) {
  let x = 0;
  while (x + 1 <= cap && a * (x + 1) + b >= F.yMin && a * (x + 1) + b <= F.yMax) x += 1;
  return x;
}

/** The square grid, its two axes (the ground is the axis of abscissas), the numbers every 2. */
export function gridSvg(F, { id = '', xLabel = 'durée (s)', yLabel = 'niveau' } = {}) {
  const top = F.py(F.yMax);
  const bottom = F.py(F.yMin);
  const right = F.px(F.xMax);
  let g = `<defs><marker id="pt-arrow${id}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="8" markerHeight="8" orient="auto"><path d="M0 0 L10 5 L0 10 z" fill="${INK}"/></marker></defs>
    <rect x="${F.ox}" y="${top}" width="${F.w}" height="${F.h}" fill="#fff" rx="4" data-pt-grid="${F.U}"/>`;
  if (F.yMin < 0)
    g += `<rect x="${F.ox}" y="${F.oy}" width="${F.w}" height="${bottom - F.oy}" fill="#eef0f4" data-pt-under/>`;
  for (let x = 1; x <= F.xMax; x += 1)
    g += `<line x1="${F.px(x)}" y1="${top}" x2="${F.px(x)}" y2="${bottom}" class="pt-grid"/>${x % 2 === 0 ? `<text x="${F.px(x)}" y="${F.oy + 19}" class="pt-tick" text-anchor="middle" data-pt-xtick="${x}">${x}</text>` : ''}`;
  for (let y = F.yMin; y <= F.yMax; y += 1) {
    if (y === 0) continue;
    g += `<line x1="${F.ox}" y1="${F.py(y)}" x2="${right}" y2="${F.py(y)}" class="pt-grid" data-pt-yline="${y}"/>`;
  }
  g += `<line x1="${F.ox}" y1="${F.oy}" x2="${right + 16}" y2="${F.oy}" class="pt-axis" marker-end="url(#pt-arrow${id})"/>
    <line x1="${F.ox}" y1="${bottom}" x2="${F.ox}" y2="${top - 16}" class="pt-axis" marker-end="url(#pt-arrow${id})"/>
    <text x="${right + 20}" y="${F.oy + 36}" class="pt-axis-label" text-anchor="end">${xLabel}</text>
    <text x="${F.ox + 10}" y="${top - 14}" class="pt-axis-label">${yLabel}</text>`;
  return g;
}

/** The glass shaft against the axis of ordinates: its levels are the axis's graduations, numbered every 2 on its left. */
export function shaftSvg(F, { label = '' } = {}) {
  const x0 = F.ox - SHAFT.left;
  const top = F.py(F.yMax) - 30;
  const bottom = F.py(F.yMin);
  let g = `<rect x="${x0}" y="${top}" width="${SHAFT.left - 4}" height="${bottom - top}" rx="8" fill="#eaf3fb" stroke="#b9c9dd" stroke-width="2" data-pt-shaft/>
    <rect x="${F.ox - SHAFT.strip - 4}" y="${top + 4}" width="${SHAFT.strip}" height="${bottom - top - 8}" fill="#f8fbfe" stroke="#d5deea" stroke-width="1"/>`;
  for (let y = F.yMin; y <= F.yMax; y += 1) {
    const Y = F.py(y);
    const strong = y % 2 === 0;
    g += `<line x1="${x0 - (strong ? 8 : 4)}" y1="${Y}" x2="${x0 + 6}" y2="${Y}" stroke="#8fa0bb" stroke-width="${strong ? 2 : 1}"/>`;
    if (strong)
      g += `<text x="${x0 - 12}" y="${Y + 5}" class="pt-tick${y === 0 ? ' pt-tick--zero' : ''}" text-anchor="end" data-pt-ytick="${y}">${y < 0 ? `−${-y}` : y}</text>`;
  }
  if (label)
    // the shaft's name at its BASE: a cabin at the top level stands above the shaft's top, and would cover it there
    g += `<text x="${x0 + (SHAFT.left - 4) / 2}" y="${bottom + 18}" class="pt-name" text-anchor="middle" data-pt-shaft-name>${label}</text>`;
  return g;
}

const leg = (x) =>
  `<g transform="translate(${x} -32)"><path d="M0 0v24" stroke="${INK}" stroke-width="6" stroke-linecap="round"/><ellipse cx="4" cy="27" rx="10" ry="5.5" fill="${TEAL}" stroke="${INK}" stroke-width="3"/></g>`;
/** Zéro standing, his feet on (0, 0), about 132 px tall at scale 1; a little tower on his chest. */
export const zeroBody = () => `<g class="pt-zero">${leg(-9)}${leg(9)}
    <g transform="translate(-30 -132)">
      <circle cx="30" cy="5" r="5" fill="${AMBER}" stroke="${INK}" stroke-width="2"/><rect x="28" y="9" width="4" height="10" fill="${INK}"/>
      <rect x="6" y="18" width="48" height="34" rx="14" fill="#fff" stroke="${INK}" stroke-width="3.5"/>
      <rect x="12" y="24" width="36" height="21" rx="9" fill="${INK}"/>
      <rect class="pt-eye" x="18" y="28" width="7" height="10" rx="3.5" fill="#6ff0ff"/><rect class="pt-eye" x="35" y="28" width="7" height="10" rx="3.5" fill="#6ff0ff"/>
      <ellipse cx="30" cy="78" rx="25" ry="24" fill="#fff" stroke="${INK}" stroke-width="3.5"/>
      <rect x="17" y="66" width="26" height="22" rx="5" fill="${BLUE}" stroke="${INK}" stroke-width="2"/>
      <path d="M30 69l5 16h-10z" fill="#fff"/>
      <path d="M6 74q-12 10 -8 26M54 74q12 10 8 26" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>
    </g></g>`;
export const zeroSvg = (x, y, s = 1) =>
  `<g transform="translate(${x} ${y}) scale(${s})" data-pt-zero>${zeroBody()}</g>`;

/**
 * The cabin at `level`, Zéro standing in it at 0.7 of his size (never tiny: the cabin is as tall as he is, the frame's
 * unit does not shrink them). Its floor is the bright line the guide leaves from. `screen`: what its display shows.
 */
export function cabinSvg(F, level, { screen = null, who = true, ghost = false } = {}) {
  const x = F.ox - SHAFT.left + 2;
  const Y = f2(F.py(level));
  const show = screen === null ? '' : String(screen).replace('-', '−');
  return `<g transform="translate(${x} ${Y})" data-pt-cabin="${f2(level)}" class="pt-cabin${ghost ? ' is-ghost' : ''}">
    <rect x="0" y="${-CAB.h}" width="${CAB.w}" height="${CAB.h}" rx="8" fill="#fff" fill-opacity=".82" stroke="${BLUE}" stroke-width="3"/>
    <rect x="${CAB.w / 2 - 19}" y="${-CAB.h + 5}" width="38" height="19" rx="5" fill="#fff8e6" stroke="${AMBER}" stroke-width="2"/>
    <text x="${CAB.w / 2}" y="${-CAB.h + 20}" class="pt-screen" text-anchor="middle" data-pt-screen>${show}</text>
    ${who ? zeroSvg(CAB.w / 2, -3, 0.58) : ''}
    <line x1="-4" y1="0" x2="${SHAFT.left - 2}" y2="0" stroke="${BLUE}" stroke-width="5" stroke-linecap="round" data-pt-floor/>
  </g>`;
}

/** A person of the story, feet on (x, y), about as tall as a cabin (`s`: the drawing is 150 px at 1): `shirt` colour, `hair`, a `badge` on the shirt (a drawn card, no word: it would be under 12 px), the name under. */
export const personSvg = (
  x,
  y,
  { name, shirt = TEAL, hair = '#4a2f22', skin = '#e7b48f', badge = '', cap = '', s = 0.66 },
) =>
  `<g transform="translate(${x} ${y})" data-pt-person="${name}"><g transform="scale(${s})">
    <path d="M-12 -46v40M12 -46v40" stroke="#3a4a6b" stroke-width="9" stroke-linecap="round"/>
    <ellipse cx="-12" cy="-4" rx="10" ry="5" fill="${INK}"/><ellipse cx="12" cy="-4" rx="10" ry="5" fill="${INK}"/>
    <path d="M-26 -108q26 -12 52 0l-4 64h-44z" fill="${shirt}" stroke="${INK}" stroke-width="3"/>
    ${badge ? `<rect x="-17" y="-90" width="20" height="13" rx="3" fill="#fff" stroke="${INK}" stroke-width="2"/><path d="M-13 -84h12" stroke="${INK}" stroke-width="2"/>` : ''}
    <path d="M-26 -104q-14 24 -8 48M26 -104q14 24 8 48" fill="none" stroke="${skin}" stroke-width="7" stroke-linecap="round"/>
    <circle cx="0" cy="-128" r="20" fill="${skin}" stroke="${INK}" stroke-width="3"/>
    <path d="M-21 -130q2 -26 22 -24q22 0 20 26q-6 -14 -22 -14q-14 0 -20 12z" fill="${hair}"/>
    ${cap ? `<path d="M-22 -140q22 -22 44 0l8 4h-58z" fill="${cap}" stroke="${INK}" stroke-width="2.5"/>` : ''}
    <circle cx="-7" cy="-128" r="2.5" fill="${INK}"/><circle cx="7" cy="-128" r="2.5" fill="${INK}"/>
    <path d="M-6 -119q6 5 12 0" fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round"/></g>
    <text x="0" y="18" text-anchor="middle" class="pt-name">${name}</text>
  </g>`;

/** A point of the grid: a dot (`cls`: '', 'ok', 'no', 'mine', 'ghost'). */
export const dotSvg = (F, x, y, cls = '', r = 7) =>
  `<circle cx="${f2(F.px(x))}" cy="${f2(F.py(y))}" r="${r}" class="pt-dot${cls ? ` pt-dot--${cls}` : ''}" data-pt-dot="${x},${y}"/>`;
/** The point of NOW: a ring, its guide to the cabin's floor (horizontal — A9) and to the time axis. */
export const nowSvg = (F, x, y, label = '') =>
  `<g data-pt-now="${f2(x)},${f2(y)}"><line x1="${F.ox}" y1="${f2(F.py(y))}" x2="${f2(F.px(x))}" y2="${f2(F.py(y))}" class="pt-guide"/>
    <line x1="${f2(F.px(x))}" y1="${F.oy}" x2="${f2(F.px(x))}" y2="${f2(F.py(y))}" class="pt-guide"/>
    <circle cx="${f2(F.px(x))}" cy="${f2(F.py(y))}" r="12" class="pt-ring"/><circle cx="${f2(F.px(x))}" cy="${f2(F.py(y))}" r="5.5" class="pt-dot"/>
    ${label ? `<text x="${f2(F.px(x) + 14)}" y="${f2(F.py(y) - 12)}" class="pt-label">${label}</text>` : ''}</g>`;
/** The frame as a clip: a line's thick stroke and round ends never leave the grid (`clip-path="url(#pt-clip<id>)"`). */
export const clipSvg = (F, id = '') =>
  `<clipPath id="pt-clip${id}" data-pt-clip><rect x="${F.ox}" y="${F.py(F.yMax)}" width="${F.w}" height="${F.h}"/></clipPath>`;
/** The line y = ax + b carried across the frame to the shaft (where it meets the axis is seen). */
export function lineSvg(F, a, b, cls = '') {
  const s = clipLine(F, a, b);
  if (!s) return '';
  return `<line x1="${f2(F.px(s[0][0]))}" y1="${f2(F.py(s[0][1]))}" x2="${f2(F.px(s[1][0]))}" y2="${f2(F.py(s[1][1]))}" class="pt-line${cls ? ` pt-line--${cls}` : ''}" data-pt-line="${a},${b}"/>`;
}
/** The STEP of a line from the point of abscissa x: one second across, then `a` levels up (or down). */
export function stepSvg(F, x, y, a, { cls = '', label = true } = {}) {
  const X = f2(F.px(x));
  const Y = f2(F.py(y));
  const X2 = f2(F.px(x + 1));
  const Y2 = f2(F.py(y + a));
  return `<g class="pt-stair${cls ? ` pt-stair--${cls}` : ''}" data-pt-stair="${x}"><path d="M${X} ${Y}H${X2}V${Y2}" class="pt-stair__path"/><path d="M${X} ${Y}H${X2}V${Y2}z" class="pt-stair__fill"/>
    ${label ? `<text x="${f2((X + X2) / 2)}" y="${f2(Y + (a >= 0 ? 16 : -7))}" class="pt-stair__label" text-anchor="middle">+1 s</text><text x="${f2(X2 + 6)}" y="${f2((Y + Y2) / 2 + 5)}" class="pt-stair__label">${a >= 0 ? '+' : '−'}${Math.abs(a)}</text>` : ''}</g>`;
}
