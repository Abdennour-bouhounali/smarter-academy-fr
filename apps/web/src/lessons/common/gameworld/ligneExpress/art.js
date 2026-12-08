/**
 * « LIGNE EXPRESS » — THE DRAWINGS, as SVG strings (GAME_WORLD.md « Ligne Express »): the evening city (pale, owner
 * 2026-12-02: decor PALE in every world), Zéro on his electric cargo bike, the riders of the convoy, a graph. Drawn in
 * code, never a generated image (CLAUDE.md « Content and culture »). Shapes in the brand blue, dark ink for text only.
 */

const INK = '#16203d';
const BLUE = '#3b6cf6';
const TEAL = '#19a3a8';

/** A little seeded random: the same city every evening. */
export function seeded(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

/**
 * The far skyline: one tile `w` wide, drawn three times side by side so it loops. Without `fill`, the buildings take
 * their group's colour (the hour tints it, `engine.js › eve`). A window is lit from the start (`lx-win--0`) or lights
 * up at a later hour (`lx-win--1` … `--5`); one in five flickers (`lx-win--f`).
 */
export function skyline(w, h, seed, { fill, win, minH, maxH, minW, maxW, windows = true }) {
  const r = seeded(seed);
  const f = fill ? ` fill="${fill}"` : '';
  let x = 0;
  let out = '';
  while (x < w) {
    const bw = minW + r() * (maxW - minW);
    const bh = minH + r() * (maxH - minH);
    const y = h - bh;
    out += `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${(bw - 4).toFixed(1)}" height="${bh.toFixed(1)}" rx="3"${f}/>`;
    if (r() < 0.35)
      out += `<rect x="${(x + bw / 2 - 3).toFixed(1)}" y="${(y - 14).toFixed(1)}" width="3" height="14"${f}/>`;
    if (windows)
      for (let wy = y + 12; wy < h - 14; wy += 18)
        for (let wx = x + 8; wx < x + bw - 14; wx += 14)
          if (r() < 0.8) {
            const k = r() < 0.45 ? 0 : 1 + Math.floor(r() * 5);
            const flick = r() < 0.2;
            out += `<rect x="${wx.toFixed(1)}" y="${wy.toFixed(1)}" width="6" height="8" rx="1.5" fill="${win}" class="lx-win lx-win--${k}${flick ? ' lx-win--f' : ''}"${flick ? ` style="animation-delay:${(r() * 6).toFixed(2)}s"` : ''}/>`;
          }
    x += bw;
  }
  return [0, 1, 2].map((k) => `<g transform="translate(${k * w} 0)">${out}</g>`).join('');
}

/** Street lamps and trees along the pavement, one tile `w` wide, twice. */
export function pavement(w, seed) {
  const r = seeded(seed);
  let out = '';
  for (let x = 40; x < w; x += 170 + r() * 90) {
    if (r() < 0.55)
      out += `<g transform="translate(${x.toFixed(0)} 0)"><rect x="-2.5" y="-118" width="5" height="118" fill="#9fb0d8"/><path d="M0 -118 q0 -10 16 -10" fill="none" stroke="#9fb0d8" stroke-width="5"/><circle cx="18" cy="-124" r="7" fill="#fff6c9" class="lx-lamp"/><circle cx="18" cy="-124" r="22" fill="#fff6c9" opacity=".22" class="lx-halo"/></g>`;
    else
      out += `<g transform="translate(${x.toFixed(0)} 0)"><rect x="-3" y="-44" width="6" height="44" fill="#c9a98d"/><circle cy="-62" r="${(24 + r() * 8).toFixed(0)}" fill="#b9dcc4"/><circle cx="-14" cy="-50" r="16" fill="#a9d2b6"/><circle cx="14" cy="-48" r="15" fill="#c4e4cd"/></g>`;
  }
  return [0, 1, 2].map((k) => `<g transform="translate(${k * w} 0)">${out}</g>`).join('');
}

/** ZÉRO, standing or sitting: his feet (or his seat) at (0, 0), facing right. `chest`: what his screen says. */
export function zeroBody(chest = '', { legs = true } = {}) {
  return `<g class="lx-zero">
    ${legs ? `<path d="M-8 -31v24M8 -31v24" stroke="${INK}" stroke-width="5" stroke-linecap="round"/><ellipse cx="-5" cy="-4" rx="9" ry="5" fill="${TEAL}" stroke="${INK}" stroke-width="3"/><ellipse cx="11" cy="-4" rx="9" ry="5" fill="${TEAL}" stroke="${INK}" stroke-width="3"/>` : ''}
    <g transform="translate(-29 -108)">
      <circle cx="29" cy="5" r="4" fill="#f2b84b" class="lx-antenna"/>
      <rect x="27.5" y="7" width="3" height="8" fill="${INK}"/>
      <rect x="9" y="13" width="40" height="27" rx="11" fill="#fff" stroke="${INK}" stroke-width="3.5"/>
      <rect x="14.5" y="18.5" width="29" height="16" rx="7" fill="${INK}"/>
      <rect class="lx-eye" x="19.5" y="22" width="6" height="8" rx="3" fill="#6ff0ff"/>
      <rect class="lx-eye" x="32.5" y="22" width="6" height="8" rx="3" fill="#6ff0ff"/>
      <path class="lx-face lx-face--happy" d="M18.5 28.5 q4 -7.5 8 0 M31.5 28.5 q4 -7.5 8 0" fill="none" stroke="#6ff0ff" stroke-width="3" stroke-linecap="round"/>
      <path class="lx-face lx-face--oops" d="M19.5 22.5 l6 3.5 l-6 3.5 M38.5 22.5 l-6 3.5 l6 3.5" fill="none" stroke="#ff9db3" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>
      <ellipse cx="29" cy="60" rx="21" ry="20" fill="#fff" stroke="${INK}" stroke-width="3.5"/>
      <rect x="14" y="50" width="30" height="19" rx="5" fill="#0d2233"/>
      <text x="29" y="64.5" text-anchor="middle" font-size="12" font-weight="900" fill="#6ff0ff" class="lx-chest">${chest}</text>
    </g>
  </g>`;
}

/** ZÉRO ON HIS CARGO BIKE: the wheels on the ground at y = 0, the cargo box in front, his helmet on. */
/**
 * His bike's look, chosen free at the start (owner, 2026-12-07, decision 2: no shop — one free choice of colour and
 * helmet): the colour of the frame and the cargo box, the helmet's shape and colour.
 */
export const BIKE_COLORS = [
  { id: 'bleu', name: 'Bleu', c: BLUE },
  { id: 'turquoise', name: 'Turquoise', c: TEAL },
  { id: 'violet', name: 'Violet', c: '#7a6ff0' },
  { id: 'rose', name: 'Rose', c: '#e86fa3' },
  { id: 'orange', name: 'Orange', c: '#e8893a' },
];
export const HELMETS = [
  { id: 'classique', name: 'Classique', c: '#ff7a59' },
  { id: 'crete', name: 'À crête', c: '#ffd25e' },
  { id: 'visiere', name: 'À visière', c: '#2fbf71' },
];
/** The helmet, on Zéro's head (in his body's units). */
export function helmet(id = 'classique') {
  const h = HELMETS.find((x) => x.id === id) ?? HELMETS[0];
  const dome = `<path d="M-26 -112 q29 -26 58 0" fill="${h.c}" stroke="${INK}" stroke-width="3"/>`;
  if (h.id === 'crete')
    return `${dome}<path d="M-4 -128 q6 -14 16 -10 q-6 4 -4 12" fill="${h.c}" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>`;
  if (h.id === 'visiere')
    return `${dome}<path d="M26 -112 q14 -2 20 6 h-22 z" fill="${INK}" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>`;
  return dome;
}

export function zeroBike(chest = '', look = {}) {
  const tint = BIKE_COLORS.find((x) => x.id === look.color)?.c ?? BLUE;
  return `<g class="lx-bike">
    <g class="lx-wheel" transform="translate(-58 -24)"><circle r="24" fill="none" stroke="${INK}" stroke-width="5"/><circle r="17" fill="#eef3ff"/><path d="M-17 0h34M0 -17v34M-12 -12l24 24M12 -12l-24 24" stroke="#9fb0d8" stroke-width="2"/><circle r="4" fill="${INK}"/></g>
    <g class="lx-wheel" transform="translate(70 -24)"><circle r="24" fill="none" stroke="${INK}" stroke-width="5"/><circle r="17" fill="#eef3ff"/><path d="M-17 0h34M0 -17v34M-12 -12l24 24M12 -12l-24 24" stroke="#9fb0d8" stroke-width="2"/><circle r="4" fill="${INK}"/></g>
    <path d="M-58 -24 L-18 -24 L8 -62 M-18 -24 L-26 -66 M8 -62 L-26 -66 M8 -62 L70 -24" fill="none" stroke="${tint}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>
    <rect x="22" y="-86" width="68" height="44" rx="8" fill="${tint}" stroke="${INK}" stroke-width="3"/>
    <path d="M30 -64 h52" stroke="#fff" stroke-width="2" opacity=".5"/>
    <path d="M62 -80 L46 -60 H56 L50 -46 L68 -68 H58 Z" fill="#ffd25e" stroke="#fff" stroke-width="1.5"/>
    <rect x="-36" y="-72" width="22" height="9" rx="4" fill="${INK}"/>
    <path d="M8 -62 L2 -92 h14" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>
    <rect x="-44" y="-50" width="20" height="13" rx="3" fill="#ffd25e" stroke="${INK}" stroke-width="2.5" class="lx-batt"/>
    <g transform="translate(-24 -66) scale(.78)">${zeroBody(chest, { legs: false })}
      ${helmet(look.helmet)}
    </g>
    <path d="M-20 -62 L-4 -36 L-12 -26" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round" class="lx-leg"/>
  </g>`;
}

/** A RIDER of the convoy, tinted: a scooter, a bike or roller skates under a simple figure. */
export function rider(kind, tint) {
  const body = `<g transform="translate(0 -58)"><circle cy="-46" r="14" fill="#f5d6bd" stroke="${INK}" stroke-width="3"/><path d="M-15 -52 q15 -18 30 0" fill="${tint}" stroke="${INK}" stroke-width="3"/><rect x="-14" y="-32" width="28" height="36" rx="10" fill="${tint}" stroke="${INK}" stroke-width="3"/><path d="M-6 4 l-6 20 M6 4 l8 20" stroke="${INK}" stroke-width="5" stroke-linecap="round"/></g>`;
  if (kind === 'trottinette')
    return `<g><path d="M-34 -12 h60 M22 -12 L30 -78 h-12" fill="none" stroke="${INK}" stroke-width="6" stroke-linecap="round"/><circle cx="-30" cy="-10" r="10" fill="${tint}" stroke="${INK}" stroke-width="3"/><circle cx="26" cy="-10" r="10" fill="${tint}" stroke="${INK}" stroke-width="3"/><g transform="translate(-6 -8)">${body}</g></g>`;
  if (kind === 'rollers')
    return `<g>${body}<g transform="translate(-10 -6)"><rect x="-10" y="-8" width="22" height="9" rx="4" fill="${tint}" stroke="${INK}" stroke-width="2.5"/><circle cx="-6" cy="3" r="4" fill="${INK}"/><circle cx="8" cy="3" r="4" fill="${INK}"/></g><g transform="translate(14 -6)"><rect x="-10" y="-8" width="22" height="9" rx="4" fill="${tint}" stroke="${INK}" stroke-width="2.5"/><circle cx="-6" cy="3" r="4" fill="${INK}"/><circle cx="8" cy="3" r="4" fill="${INK}"/></g></g>`;
  return `<g><circle cx="-36" cy="-20" r="20" fill="none" stroke="${INK}" stroke-width="5"/><circle cx="40" cy="-20" r="20" fill="none" stroke="${INK}" stroke-width="5"/><path d="M-36 -20 L-4 -20 L18 -52 L-14 -52 Z M18 -52 L40 -20 M18 -52 l-4 -16 h12" fill="none" stroke="${tint}" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"/><g transform="translate(-8 -14)">${body}</g></g>`;
}

/**
 * A GRAPH: axes from (gx, gy) — the origin, bottom left — `w` wide, `h` tall, `xMax` × `yMax` units, a line every
 * `xStep` / `yStep`. Returns the markup and the two maps from units to pixels.
 */
export function graph({ gx, gy, w, h, xMax, yMax, xStep, yStep, xLabel, yLabel, id = '' }) {
  const px = (x) => gx + (x / xMax) * w;
  const py = (y) => gy - (y / yMax) * h;
  let g = `<rect x="${gx}" y="${gy - h}" width="${w}" height="${h}" fill="#fff" rx="6"/>`;
  for (let x = xStep; x <= xMax; x += xStep)
    g += `<line x1="${px(x)}" y1="${gy}" x2="${px(x)}" y2="${gy - h}" class="lx-grid"/><text x="${px(x)}" y="${gy + 22}" class="lx-tick" text-anchor="middle">${x}</text>`;
  for (let y = yStep; y <= yMax; y += yStep)
    g += `<line x1="${gx}" y1="${py(y)}" x2="${gx + w}" y2="${py(y)}" class="lx-grid"/><text x="${gx - 10}" y="${py(y) + 5}" class="lx-tick" text-anchor="end">${y}</text>`;
  g += `<line x1="${gx}" y1="${gy}" x2="${gx + w + 18}" y2="${gy}" class="lx-axis" marker-end="url(#lx-arrow${id})"/>`;
  g += `<line x1="${gx}" y1="${gy}" x2="${gx}" y2="${gy - h - 18}" class="lx-axis" marker-end="url(#lx-arrow${id})"/>`;
  g += `<text x="${gx - 10}" y="${gy + 22}" class="lx-tick" text-anchor="end">0</text>`;
  g += `<text x="${gx + w + 10}" y="${gy + 44}" class="lx-axis-label" text-anchor="end">${xLabel}</text>`;
  g += `<text x="${gx + 10}" y="${gy - h - 12}" class="lx-axis-label">${yLabel}</text>`;
  const defs = `<defs><marker id="lx-arrow${id}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="8" markerHeight="8" orient="auto"><path d="M0 0 L10 5 L0 10 z" fill="${INK}"/></marker></defs>`;
  return { svg: defs + g, px, py };
}

/**
 * Zéro on his bike SEEN FROM BEHIND, riding away from us (owner, 2026-12-08: « create a 3d illusion, the vélo-robot
 * must look like they are really going forward »): for a road drawn in perspective. Its origin is where the rear wheel
 * touches the road; about 150 units tall. `.lx-bikeback__bob` and the two `.lx-pedal` bob while the place rides.
 */
export function zeroBikeBack(look = {}) {
  const tint = BIKE_COLORS.find((x) => x.id === look.color)?.c ?? BLUE;
  return `<g class="lx-bikeback">
    <ellipse cy="2" rx="40" ry="8" fill="${INK}" opacity=".16"/>
    <ellipse cy="-24" rx="7" ry="24" fill="${INK}"/><ellipse cy="-24" rx="2.5" ry="17" fill="#5b6588"/>
    <g class="lx-bikeback__bob">
      <rect x="-37" y="-94" width="74" height="42" rx="9" fill="${tint}" stroke="${INK}" stroke-width="3.5"/>
      <path d="M-40 -98 H40" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>
      <rect x="-46" y="-102" width="12" height="8" rx="4" fill="${INK}"/><rect x="34" y="-102" width="12" height="8" rx="4" fill="${INK}"/>
      <path d="M-10 -30 Q0 -58 10 -30" fill="none" stroke="${tint}" stroke-width="6" stroke-linecap="round"/>
      <g class="lx-pedal lx-pedal--a"><path d="M-8 -60 L-17 -38" stroke="${INK}" stroke-width="5" stroke-linecap="round"/><rect x="-25" y="-39" width="14" height="5" rx="2.5" fill="${INK}"/></g>
      <g class="lx-pedal lx-pedal--b"><path d="M8 -60 L17 -38" stroke="${INK}" stroke-width="5" stroke-linecap="round"/><rect x="11" y="-39" width="14" height="5" rx="2.5" fill="${INK}"/></g>
      <rect x="-12" y="-66" width="24" height="9" rx="4.5" fill="${INK}"/>
      <path d="M-17 -90 L-34 -98 M17 -90 L34 -98" stroke="${INK}" stroke-width="4.5" stroke-linecap="round"/>
      <ellipse cy="-84" rx="20" ry="19" fill="#fff" stroke="${INK}" stroke-width="3.5"/>
      <rect x="-9" y="-93" width="18" height="13" rx="4" fill="#dfe6f7"/><circle cy="-73" r="3" fill="#ffd25e"/>
      <rect x="-19" y="-131" width="38" height="27" rx="11" fill="#fff" stroke="${INK}" stroke-width="3.5"/>
      <path d="M-20 -119 Q-20 -138 0 -138 Q20 -138 20 -119 Z" fill="${tint}" stroke="${INK}" stroke-width="3"/>
      <rect x="-1.5" y="-146" width="3" height="8" fill="${INK}"/><circle cy="-149" r="4" fill="#f2b84b"/>
    </g>
  </g>`;
}

/** A teammate on a bike SEEN FROM BEHIND, in her colour — beside `zeroBikeBack` on a road drawn in perspective. */
export function riderBack(tint) {
  return `<g class="lx-bikeback"><ellipse cy="2" rx="30" ry="7" fill="${INK}" opacity=".16"/><ellipse cy="-24" rx="7" ry="24" fill="${INK}"/>
    <g class="lx-bikeback__bob"><path d="M-30 -92 H30" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>
    <path d="M-8 -60 L-15 -38 M8 -60 L15 -38" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>
    <rect x="-15" y="-104" width="30" height="46" rx="11" fill="${tint}" stroke="${INK}" stroke-width="3.5"/>
    <circle cy="-120" r="14" fill="#f5d6bd" stroke="${INK}" stroke-width="3"/><path d="M-14 -120 Q-14 -136 0 -136 Q14 -136 14 -120 Z" fill="${INK}"/></g></g>`;
}
