/**
 * « La place aux jets d’eau » — the world's DRAWINGS and their maths (inline SVG strings, PURE: no DOM). PALE decor
 * (GAME_WORLD.md §0 A2): sand paving, a pale evening sky; the brand blue for what he handles, the water light cyan,
 * the lamps warm yellow, the numbers dark ink. One viewBox for every place: W × H (kit2d's scene box).
 *
 * THE SQUARE IS DRAWN TO SCALE, THE SAME BOTH WAYS (A19): 50 px per metre across and up. The ruler of brass discs runs
 * from −8 to 8 (x ↦ 480 + 50x), the floor line at y = 640 (h ↦ 640 − 50h). An arch IS the graph of its program: its
 * feet ARE the solutions, on the discs. Under the floor a pale strip (y 640–700) shows where the box's curve would go:
 * dashed, CLIPPED at y = 700, its value written at the cut.
 *   place 1  the carpet of 6 rows × 8 columns of floor nozzles: water in the rows (valves), electricity in the columns
 *            (switches); a nozzle sprays when its row AND its column are on: the counter is the product r × c;
 *   place 2  the arches h = (ax + b)(cx + d): where each factor is 0, the water touches the floor;
 *   place 3  the program card: the terms as rows of factor PIECES, a shared piece pulled out, a square split in two,
 *            the mould a² − b² = (a − b)(a + b); the box develops his product back.
 */

export const W = 960;
export const H = 712;
export const INK = '#16203d';
export const BLUE = '#3b6cf6';
const LAMP = '#ffd75e';

// ─────────────────────────────── numbers (PURE) ───────────────────────────────

/** A number as KaTeX writes it in French: « -3 », « 2{,}5 ». */
export const tn = (v) => {
  const r = Math.round(v * 1000) / 1000;
  return String(r).replace('.', '{,}');
};
/** A number as the text writes it: « −3 », « 2,5 ». */
export const txt = (v) => {
  const r = Math.round(v * 1000) / 1000;
  return String(r).replace('.', ',').replace('-', '−');
};
/** Equal within a rounding of the drawing. */
export const same = (a, b) => Math.abs(a - b) < 1e-9;

// ─────────────────────────────── a factor, a product (PURE) ───────────────────────────────

/**
 * A FACTOR a·x + b, written as the program writes it: `lead` 'x' (« x + 1 », « 2x - 2 ») or 'n' (« 3 - x »,
 * « 5 - 2x »). [a, b, lead].
 */
export const fx = (a, b, lead = 'x') => [a, b, lead];
export const valueOf = ([a, b], x) => a * x + b;
/** The value of x where the factor is 0. */
const zeroOf = ([a, b]) => -b / a;
/** « x + 1 », « 3 - x », « 2x - 2 », « 5 - 2x » (KaTeX). */
export function factorTex([a, b, lead = 'x'], letter = 'x') {
  const ax = (k) => `${Math.abs(k) === 1 ? '' : tn(Math.abs(k))}${letter}`;
  if (!b) return `${a < 0 ? '-' : ''}${ax(a)}`;
  if (lead === 'n') return `${tn(b)} ${a < 0 ? '-' : '+'} ${ax(a)}`;
  return `${a < 0 ? '-' : ''}${ax(a)} ${b < 0 ? '-' : '+'} ${tn(Math.abs(b))}`;
}
/** A product of two factors: { f: [F1, F2] } → « (x + 1)(3 - x) ». */
export const productTex = (f, letter = 'x') => f.map((g) => `(${factorTex(g, letter)})`).join('');
/** h at x for a product of factors. */
export const hAt = (f, x) => f.reduce((p, g) => p * valueOf(g, x), 1);
/** Its two feet, the smaller first. */
export const feetOf = (f) => f.map(zeroOf).sort((p, q) => p - q);
/** Its top: { x, h } (half-way between the feet). */
export function topOf(f) {
  const [p, q] = feetOf(f);
  const x = (p + q) / 2;
  return { x, h: hAt(f, x) };
}

// ─────────────────────────────── polynomials (PURE) ───────────────────────────────

/** A polynomial as its coefficients [a0, a1, a2, …]. */
const polyAdd = (p, q) => Array.from({ length: Math.max(p.length, q.length) }, (_, i) => (p[i] ?? 0) + (q[i] ?? 0));
export const polyScale = (p, k) => p.map((c) => c * k);
export function polyMul(p, q) {
  const out = Array(p.length + q.length - 1).fill(0);
  p.forEach((a, i) => q.forEach((b, j) => (out[i + j] += a * b)));
  return out;
}
export const polyAt = (p, x) => p.reduce((s, c, i) => s + c * x ** i, 0);
export const polyEq = (p, q) => polyAdd(p, polyScale(q, -1)).every((c) => Math.abs(c) < 1e-9);
/**
 * A polynomial written as on paper, highest or lowest power first: `order` 'up' (« 5x - x^2 », the programs of the
 * town hall) or 'down' (« x^2 - 4 »).
 */
export function polyTex(p, { letter = 'x', order = 'up' } = {}) {
  const idx = p.map((_, i) => i).filter((i) => Math.abs(p[i]) > 1e-9);
  if (order === 'down') idx.reverse();
  if (!idx.length) return '0';
  return idx
    .map((i, k) => {
      const c = p[i];
      const abs = Math.abs(c);
      const unit = i === 0 ? '' : i === 1 ? letter : `${letter}^${i}`;
      const body = unit ? `${abs === 1 ? '' : tn(abs)}${unit}` : tn(abs);
      return k ? `${c < 0 ? ' - ' : ' + '}${body}` : `${c < 0 ? '-' : ''}${body}`;
    })
    .join('');
}

// ─────────────────────────────── the square's lattice (PURE) ───────────────────────────────

/** The place's lattice: 50 px per metre both ways, the centre plate at 480, the floor at 640. */
export const LAT = { x0: 480, floor: 640, u: 50, cut: 700, min: -8, max: 8 };
export const RX = (x, L = LAT) => L.x0 + L.u * x;
export const RY = (h, L = LAT) => L.floor - L.u * h;
/** A ruler position from a point of the scene: snapped to the half metre, inside the ruler. */
export const snapX = (px, L = LAT) => Math.max(L.min, Math.min(L.max, Math.round(((px - L.x0) / L.u) * 2) / 2));

/**
 * The graph of a program on a lattice (`h(x)` a function): the WATER between the feet (above the floor), and the
 * parts « sous le sol » from `from` to `to`, dashed, CLIPPED at the strip's bottom (`lowest`, −1,2 m on the place's
 * lattice). → { water: d | '', under: [d] }. PURE.
 */
export function curveOf(h, { feet = null, from = -8, to = 8, L = LAT, step = 0.05 } = {}) {
  const lowest = -(L.cut - L.floor) / L.u;
  const pt = (x, y) => `${RX(x, L).toFixed(1)} ${RY(y, L).toFixed(1)}`;
  let water = '';
  if (feet) {
    const [p, q] = feet;
    const n = Math.max(8, Math.round((q - p) / step));
    water = Array.from({ length: n + 1 }, (_, i) => {
      const x = p + ((q - p) * i) / n;
      return `${i ? 'L' : 'M'}${pt(x, Math.max(0, h(x)))}`;
    }).join(' ');
  }
  const under = [];
  let cur = '';
  const n = Math.round((to - from) / step);
  for (let i = 0; i <= n; i++) {
    const x = from + ((to - from) * i) / n;
    const y = h(x);
    if (y <= 1e-9) cur += `${cur ? 'L' : 'M'}${pt(x, Math.max(lowest, y))} `;
    else if (cur) {
      under.push(cur.trim());
      cur = '';
    }
  }
  if (cur) under.push(cur.trim());
  return { water, under };
}

// ─────────────────────────────── the carpet (place 1, PURE) ───────────────────────────────

/** The carpet's geometry: 6 rows (back y 300, front y 560), 8 columns, pitch 56 px at the back, 72 px at the front. */
export const CARPET = { rows: 6, cols: 8, back: 300, front: 560, pitchBack: 56, pitchFront: 72, cx: 512 };
const rowY = (r) => CARPET.back + ((CARPET.front - CARPET.back) * r) / (CARPET.rows - 1);
const pitch = (r) => CARPET.pitchBack + ((CARPET.pitchFront - CARPET.pitchBack) * r) / (CARPET.rows - 1);
export const nozzleAt = (r, c) => [CARPET.cx + (c - (CARPET.cols - 1) / 2) * pitch(r), rowY(r)];
/** The row valves on the pipe (x = 190), the column switches under the front row (y = 615), the general tap. */
const VALVE_X = 190;
const SWITCH_Y = 615;
const TAP = [110, 250];
const switchAt = (c) => [nozzleAt(CARPET.rows - 1, c)[0], SWITCH_Y];
/** The counter: rows open × columns on (× the general tap when it is drawn). */
export const countOf = ({ rows, cols, g = 1 }) => rows.filter(Boolean).length * cols.filter(Boolean).length * g;

// ─────────────────────────────── the people ───────────────────────────────

/** Zéro on foot, feet on (x, y), yellow boots (the paving is wet), 128 px tall at scale 1. */
export const zeroSvg = (x, y, s = 1, extra = '') =>
  `<g transform="translate(${x} ${y}) scale(${s})" data-wj-zero><g class="wj-zero">
    <path d="M-9 -38v26M9 -38v26" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>
    <path d="M-17 -14h15v12h-17zM2 -14h15l2 12h-17z" fill="#ffd23f" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>
    <g transform="translate(-30 -128)">
      <rect x="6" y="14" width="48" height="34" rx="14" fill="#fff" stroke="${INK}" stroke-width="3.5"/>
      <rect x="12" y="25" width="36" height="19" rx="8" fill="${INK}"/>
      <rect x="18" y="28" width="7" height="10" rx="3.5" fill="#6ff0ff"/><rect x="35" y="28" width="7" height="10" rx="3.5" fill="#6ff0ff"/>
      <path d="M30 14v-7" stroke="${INK}" stroke-width="2.5"/><circle cx="30" cy="5" r="4.5" fill="${BLUE}"/>
      <ellipse cx="30" cy="72" rx="24" ry="22" fill="#fff" stroke="${INK}" stroke-width="3.5"/>
      <path d="M8 68q-12 10 -8 24M52 68q12 10 8 24" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>
    </g>${extra}</g></g>`;

/** The look of the people of the square, by name: the same person keeps the same clothes in every place. */
const LOOK = {
  'Mme Rocher': { top: '#2f6f62', hair: '#9a9a9a', skin: '#e9bf9c', cap: true },
  Inès: { top: '#e7628b', hair: '#3a2416', skin: '#c98d68' },
  Tom: { top: '#f1a33a', hair: '#6b4426', skin: '#f0c8a6' },
  Hugo: { top: '#7a5cd6', hair: '#2b2b2b', skin: '#e7b48f' },
};

/** A person of the story, feet on (x, y); the name ABOVE the head (`key` is the hook for the walk). */
export function personSvg(x, y, name, { s = 0.8, label = true } = {}) {
  const { top = '#5a6788', hair = '#4a2f22', skin = '#e7b48f', cap = false } = LOOK[name] ?? {};
  return `<g transform="translate(${x} ${y})" data-wj-person="${name}"><g transform="scale(${s})">
    <path d="M-11 -60v52M11 -60v52" stroke="#3b4a6b" stroke-width="13" stroke-linecap="round"/>
    <ellipse cx="-13" cy="-4" rx="11" ry="5" fill="${INK}"/><ellipse cx="13" cy="-4" rx="11" ry="5" fill="${INK}"/>
    <path d="M-27 -112q-12 26 -6 50M27 -112q12 26 6 50" fill="none" stroke="${top}" stroke-width="12" stroke-linecap="round"/>
    <path d="M-27 -116q27 -12 54 0l-3 62h-48z" fill="${top}" stroke="${INK}" stroke-width="2.5"/>
    <circle cx="0" cy="-136" r="20" fill="${skin}" stroke="${INK}" stroke-width="2.5"/>
    <path d="M-21 -138q2 -26 22 -24q22 0 20 26q-6 -14 -22 -14q-14 0 -20 12z" fill="${hair}"/>
    ${cap ? `<path d="M-22 -146q22 -22 44 0z" fill="${BLUE}"/><path d="M14 -148h16" stroke="${BLUE}" stroke-width="5" stroke-linecap="round"/>` : ''}
    <circle cx="-7" cy="-134" r="2.5" fill="${INK}"/><circle cx="7" cy="-134" r="2.5" fill="${INK}"/>
    <path d="M-6 -124q6 5 12 0" fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round"/></g>
    ${label ? `<text x="0" y="${Math.round(-170 * s - 6)}" text-anchor="middle" class="wj-name">${name}</text>` : ''}
  </g>`;
}

/** The little ones who play in the jets: seen, never asked anything. */
export const kidSvg = (x, y, top = '#5fb6e8') =>
  `<g transform="translate(${x} ${y})" class="wj-kid"><path d="M-6 -30v26M6 -30v26" stroke="#3b4a6b" stroke-width="7" stroke-linecap="round"/>
    <path d="M-14 -58q14 -6 28 0l-2 30h-24z" fill="${top}" stroke="${INK}" stroke-width="2"/>
    <path d="M-14 -54l-12 -14M14 -54l12 -14" stroke="${top}" stroke-width="6" stroke-linecap="round"/>
    <circle cx="0" cy="-70" r="12" fill="#f0c8a6" stroke="${INK}" stroke-width="2"/></g>`;

// ─────────────────────────────── the decor (PALE) ───────────────────────────────

/** The evening sky turning lavender, pale houses at the back of the square. */
const skySvg = (horizon) => `<defs><linearGradient id="wj-sky" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#ece6fb"/><stop offset="1" stop-color="#fbf3ea"/></linearGradient></defs>
  <rect width="${W}" height="${horizon}" fill="url(#wj-sky)"/>
  ${[
    [0, 120, 150],
    [130, 90, 120],
    [230, 150, 110],
    [700, 120, 130],
    [830, 130, 160],
  ]
    .map(
      ([x, w, h]) =>
        `<rect x="${x}" y="${horizon - h}" width="${w}" height="${h}" fill="#f1ecf6"/>${Array.from({ length: Math.floor(w / 40) }, (_, i) => `<rect x="${x + 14 + i * 40}" y="${horizon - h + 22}" width="16" height="22" rx="2" fill="#f7f2fb"/>`).join('')}`,
    )
    .join('')}`;

/** Place 1, the corner of the square where the little ones play, seen slightly from above. */
export const cornerSvg = () => `${skySvg(110)}
  <rect y="110" width="${W}" height="${H - 110}" fill="#f6efe1"/>
  ${Array.from({ length: 12 }, (_, i) => `<path d="M0 ${130 + i * 50}h${W}" stroke="#ece2cf" stroke-width="2"/>`).join('')}
  ${Array.from({ length: 16 }, (_, i) => `<path d="M${i * 64} 110v${H - 110}" stroke="#efe6d4" stroke-width="2"/>`).join('')}`;

/** Places 2 and 3: the whole square seen from the side, to scale; the strip under the floor. */
export const squareSvg = () => `${skySvg(LAT.floor)}
  <rect y="${LAT.floor}" width="${W}" height="${H - LAT.floor}" fill="#f2ead9"/>
  <rect y="${LAT.floor}" width="${W}" height="${LAT.cut - LAT.floor}" fill="#efe9f3"/>
  ${Array.from({ length: 16 }, (_, i) => `<path d="M${i * 64 + 32} ${LAT.cut}v${H - LAT.cut}" stroke="#e6dcc6" stroke-width="2"/>`).join('')}
  <path d="M0 ${LAT.floor}h${W}" stroke="#c9bba0" stroke-width="3"/>
  <text x="${W - 12}" y="${LAT.cut - 8}" text-anchor="end" class="wj-soft">sous le sol</text>`;

/** The ruler of brass discs, one per metre, numbered WITH their sign from the centre plate 0. */
export function rulerSvg(L = LAT) {
  let s = '';
  for (let x = L.min; x <= L.max; x++) {
    const cx = RX(x, L);
    s += x
      ? `<circle cx="${cx}" cy="${L.floor}" r="8" class="wj-disc"/>`
      : `<ellipse cx="${cx}" cy="${L.floor}" rx="${Math.min(22, L.u * 0.6)}" ry="9" class="wj-plate"/>`;
    s += `<text x="${cx}" y="${L.floor + 24}" text-anchor="middle" class="wj-num">${x < 0 ? `−${-x}` : x}</text>`;
  }
  return `<g data-wj-ruler>${s}</g>`;
}

/** A floor lamp on the disc x (or anywhere (px, py) when carried); `lit`: it shines. `id`: the hook of his hand. */
export function lampSvg(px, py, { lit = false, id = '', cls = '' } = {}) {
  const hook = id ? ` data-wj-lamp="${id}"` : '';
  return `<g transform="translate(${px} ${py})" class="wj-lamp ${lit ? 'is-lit' : ''} ${cls}"${hook}>
    ${lit ? '<circle r="34" cy="-8" class="wj-glow"/>' : ''}
    <circle r="26" cy="-8" fill="transparent"/>
    <path d="M-15 0a15 15 0 0 1 30 0z" fill="${lit ? LAMP : '#fff6d6'}" stroke="${INK}" stroke-width="2.5"/>
    <rect x="-17" y="-1" width="34" height="6" rx="3" fill="#8a8f9e"/></g>`;
}

/** The basket of lamps at the ruler's right end; `n`: the lamps still in it. */
const BASKET = [905, 600];
export function basketSvg(n) {
  const [x, y] = BASKET;
  let lamps = '';
  for (let i = 0; i < n; i++) lamps += lampSvg(x - 14 + i * 28, y - 6, { id: `basket-${i}` });
  return `<g class="wj-basket"><path d="M${x - 40} ${y - 8}h80l-8 34h-64z" fill="#e8d6b0" stroke="${INK}" stroke-width="2"/>
    ${lamps}<text x="${x}" y="${y - 38}" text-anchor="middle" class="wj-soft">les lampes</text></g>`;
}

/** The water of an arch between its feet (`dash`: how much of it has risen, 0…1 drawn by CSS) and its curve under the floor. */
export function archSvg(h, feet, { L = LAT, run = true, under = true, cls = '' } = {}) {
  const c = curveOf(h, { feet, L, from: L.min, to: L.max });
  let s = '';
  if (under) s += c.under.map((d) => `<path d="${d}" class="wj-under"/>`).join('');
  if (run && c.water)
    s += `<path d="${c.water}" class="wj-water ${cls}" pathLength="1"/><path d="${c.water}" class="wj-water__edge ${cls}" pathLength="1"/>`;
  return `<g data-wj-arch>${s}</g>`;
}

/** The probe's pole above Zéro: dotted, up to the height h (down into the strip, clipped, when h < 0). */
export function poleSvg(x, h, L = LAT) {
  const lowest = -(L.cut - L.floor) / L.u;
  const y = RY(Math.max(lowest, h), L);
  return `<g class="wj-pole"><path d="M${RX(x, L)} ${L.floor}V${y}" class="${h < 0 ? 'is-under' : ''}"/>
    <circle cx="${RX(x, L)}" cy="${y}" r="6"/>${h < lowest ? `<text x="${RX(x, L) + 10}" y="${y - 4}" class="wj-cut">${txt(h)} m</text>` : ''}</g>`;
}

/** Mme Rocher's control box on its post (place 2): its screen at (x, y), w × h; the formula is a plate over it. */
export const boxSvg = (x, y, w, h) =>
  `<g class="wj-box"><path d="M${x + 24} ${y + h}V${LAT.floor}" stroke="#8a8f9e" stroke-width="7"/>
    <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="12" fill="#e9eef8" stroke="${INK}" stroke-width="2.5"/>
    <rect x="${x + 8}" y="${y + 8}" width="${w - 16}" height="${h - 16}" rx="8" fill="#fbfcff" stroke="#c9d3e8" stroke-width="1.5"/></g>`;

// ─────────────────────────────── the carpet's drawing (place 1) ───────────────────────────────

/** A spray above an open nozzle (its row has water AND its column is on). */
const spray = (x, y, k) =>
  `<g class="wj-spray"><path d="M${x} ${y - 4}q-${6 + k} -26 -2 -${44 + k}M${x} ${y - 4}q${6 + k} -26 2 -${44 + k}M${x} ${y - 4}v-${50 + k}" /></g>`;

/**
 * The carpet: nozzles (a spray where row AND column are on), the pipe with its valves (water in the open rows), the
 * column switches (lit when on) — or the LID over them —, the general tap when `g` is not null.
 * `hot`: the controls answer the hand (`data-wj-valve`, `data-wj-switch`, `data-wj-tap`).
 */
export function carpetSvg({ rows, cols, g = null, lid = false, hot = true }) {
  const flow = (r) => rows[r] && g !== 0;
  let s = `<path d="M${CARPET.cx - 3.5 * 56 - 40} ${CARPET.back - 30}L${CARPET.cx + 3.5 * 56 + 40} ${CARPET.back - 30}L${CARPET.cx + 3.5 * 72 + 50} ${CARPET.front + 28}L${CARPET.cx - 3.5 * 72 - 50} ${CARPET.front + 28}z" fill="#ece3d1" stroke="#d6c8ad" stroke-width="2"/>`;
  // the pipe from the general tap down the left edge, a branch per row
  s += `<path d="M${TAP[0]} ${TAP[1]}V${rowY(5)}" class="wj-pipe ${g !== 0 ? 'is-full' : ''}"/>`;
  for (let r = 0; r < CARPET.rows; r++) {
    const y = rowY(r);
    const [x0] = nozzleAt(r, 0);
    s += `<path d="M${TAP[0]} ${y}H${x0}" class="wj-pipe ${flow(r) ? 'is-full' : ''}"/>`;
  }
  for (let r = 0; r < CARPET.rows; r++)
    for (let c = 0; c < CARPET.cols; c++) {
      const [x, y] = nozzleAt(r, c);
      const on = flow(r) && cols[c];
      s += `<ellipse cx="${x}" cy="${y}" rx="${9 + r * 0.8}" ry="${4 + r * 0.4}" class="wj-nozzle ${on ? 'is-on' : ''}"/>`;
      if (on) s += spray(x, y, r);
    }
  // the valves: wheels on each row's branch
  for (let r = 0; r < CARPET.rows; r++) {
    const y = rowY(r);
    s += `<g class="wj-valve ${rows[r] ? 'is-open' : ''}" ${hot ? `data-wj-valve="${r}"` : ''} transform="translate(${VALVE_X} ${y})">
      <circle r="26" class="wj-hit"/><circle r="18" class="wj-wheel"/>
      <path d="M-18 0h36M0 -18v36M-12.7 -12.7l25.4 25.4M12.7 -12.7l-25.4 25.4" class="wj-spokes"/><circle r="5" class="wj-hub"/></g>`;
  }
  // the column switches under the front row, or the lid over them
  if (lid)
    s += `<g data-wj-lid><rect x="230" y="590" width="570" height="55" rx="10" class="wj-lid"/>
      <text x="515" y="625" text-anchor="middle" class="wj-lid__t">couvercle</text></g>`;
  else
    for (let c = 0; c < CARPET.cols; c++) {
      const [x, y] = switchAt(c);
      s += `<g class="wj-switch ${cols[c] ? 'is-on' : ''}" ${hot ? `data-wj-switch="${c}"` : ''} transform="translate(${x} ${y})">
        <circle r="26" class="wj-hit"/><circle r="22" class="wj-switch__ring"/><circle r="13" class="wj-switch__btn"/></g>`;
    }
  if (g !== null)
    s += `<g class="wj-tap ${g ? 'is-open' : ''}" ${hot ? 'data-wj-tap="g"' : ''} transform="translate(${TAP[0]} ${TAP[1]})">
      <circle r="30" class="wj-hit"/><rect x="-24" y="-12" width="48" height="24" rx="8" class="wj-tap__body"/>
      <path d="M0 -12v-16M-16 -28h32" class="wj-tap__handle"/></g>
      <text x="${TAP[0]}" y="${TAP[1] - 44}" text-anchor="middle" class="wj-soft">robinet général</text>`;
  return s;
}

/** Mme Rocher's post and its counter (x 830–950, y 110–300); the counter's text is a plate over it. */
export const postSvg = () => `<g class="wj-post"><path d="M866 296V640" stroke="#8a8f9e" stroke-width="8"/>
  <rect x="776" y="96" width="180" height="200" rx="14" fill="#e9eef8" stroke="${INK}" stroke-width="2.5"/>
  <rect x="786" y="108" width="160" height="66" rx="8" fill="#fbfcff" stroke="#c9d3e8" stroke-width="1.5"/></g>`;

// ─────────────────────────────── the program card (place 3, PURE) ───────────────────────────────

/**
 * A PIECE of the card: { k: 'n', n } (a number), { k: 'v' } (the letter), { k: 'b', a, b } (a bracket a·x + b).
 * A TERM: { sign: ±1, side: 'L' | 'R', pieces }. A CARD: { letter, terms, eq?: true (an equation « … = … ») }.
 */
export const N = (n) => ({ k: 'n', n });
export const V = { k: 'v' };
export const B = (a, b) => ({ k: 'b', a, b });
/** A piece as a polynomial. */
const polyOfPiece = (p) => (p.k === 'n' ? [p.n] : p.k === 'v' ? [0, 1] : [p.b, p.a]);
const polyOfPieces = (ps) => ps.reduce((q, p) => polyMul(q, polyOfPiece(p)), [1]);
/** The pieces as written on a piece: « 5 », « x », « x + 3 ». */
export const pieceTex = (p, letter = 'x') =>
  p.k === 'n' ? tn(p.n) : p.k === 'v' ? letter : factorTex([p.a, p.b, 'x'], letter);
/** Two pieces are the same factor. */
export const samePiece = (p, q) =>
  p.k === q.k && (p.k === 'v' || (p.k === 'n' && same(p.n, q.n)) || (p.k === 'b' && p.a === q.a && p.b === q.b));
/** A term's polynomial, with its sign, as if it stood on the left. */
const polyOfTerm = (t) => polyScale(polyOfPieces(t.pieces), t.sign * (t.side === 'R' ? -1 : 1));
/** The program the card holds (everything moved to the left: left − right). */
export const polyOfCard = (card) => card.terms.reduce((q, t) => polyAdd(q, polyOfTerm(t)), [0]);
/** A product of pieces written as a monomial: [2][x] → « 2x », [x] → « x », [] → « 1 ». */
export function monoTex(ps, letter = 'x') {
  const nums = ps.filter((p) => p.k === 'n').reduce((s, p) => s * p.n, 1);
  const vs = ps.filter((p) => p.k === 'v').length;
  const bs = ps.filter((p) => p.k === 'b');
  const xs = vs === 0 ? '' : vs === 1 ? letter : `${letter}^${vs}`;
  // the same bracket twice is a square: « (x + 3)^2 »
  const groups = [];
  for (const p of bs) {
    const g = groups.find((q) => samePiece(q.p, p));
    if (g) g.n += 1;
    else groups.push({ p, n: 1 });
  }
  const br = groups.map((g) => `(${pieceTex(g.p, letter)})${g.n > 1 ? `^${g.n}` : ''}`).join('');
  if (!xs && !br) return tn(nums);
  return `${nums === 1 ? '' : nums === -1 ? '-' : tn(nums)}${xs}${br}`;
}
/** A term written with its sign: « + 5x », « - x^2 ». */
export const termTex = (t, letter, first) =>
  `${first ? (t.sign < 0 ? '-' : '') : t.sign < 0 ? ' - ' : ' + '}${monoTex(t.pieces, letter)}`;
/** The card as written: « 5x - x^2 », « x^2 = 2x ». */
export function cardTex(card) {
  const side = (s) => card.terms.filter((t) => t.side === s);
  const write = (ts) => (ts.length ? ts.map((t, i) => termTex(t, card.letter, i === 0)).join('') : '0');
  return card.eq ? `${write(side('L'))} = ${write(side('R'))}` : write(side('L'));
}

/**
 * THE COMMON FACTOR: the piece `p` pulled out of every term (each term must hold it). → the card with the piece
 * removed from each term and added to `front`, or null when one term does not hold it (it glides back). PURE.
 */
export function pullOut(card, p) {
  if (card.terms.some((t) => t.side === 'R')) return null;
  const terms = [];
  for (const t of card.terms) {
    const i = t.pieces.findIndex((q) => samePiece(q, p));
    if (i < 0) return null;
    terms.push({ ...t, pieces: t.pieces.filter((_, j) => j !== i) });
  }
  return { ...card, terms, front: [...(card.front ?? []), p] };
}
/** The factor left in the bracket after the pulls: Σ sign × (the pieces left). */
export const bracketPoly = (card) => card.terms.reduce((q, t) => polyAdd(q, polyOfTerm(t)), [0]);
/** The product the card shows after the pulls: front × (bracket); its development (the box's check). */
const frontPoly = (card) => polyOfPieces(card.front ?? []);
export const productOfCard = (card) => polyMul(frontPoly(card), bracketPoly(card));
/** « x(5 - x) », « 2x(3 - 2x) ». */
export const commonTex = (card) =>
  `${monoTex(card.front ?? [], card.letter)}(${polyTex(bracketPoly(card), { letter: card.letter })})`;

/** A square number split in two equal pieces: [4] → [2][2] (only a number whose root the card shows). PURE. */
export const rootOfPiece = (p) => {
  if (!p || p.k !== 'n' || p.n < 0) return null;
  const r = Math.round(Math.sqrt(p.n) * 1000) / 1000;
  return r > 1 && same(r * r, p.n) ? r : p.n === 1 ? 1 : null;
};
export function splitPiece(card, ti, pi) {
  const t = card.terms[ti];
  const r = rootOfPiece(t?.pieces[pi]);
  if (r === null) return null;
  const pieces = [...t.pieces];
  pieces.splice(pi, 1, N(r), N(r));
  return { ...card, terms: card.terms.map((u, k) => (k === ti ? { ...u, pieces } : u)) };
}

/** THE MOULD a² − b² = (a − b)(a + b): `a`, `b` the pieces dropped in its two slots. → (A − B)(A + B) developed. */
export const mouldPoly = (a, b) => {
  const A = polyOfPieces(a);
  const Bq = polyOfPieces(b);
  return polyMul(polyAdd(A, polyScale(Bq, -1)), polyAdd(A, Bq));
};
/** « (2 - x)(2 + x) », « (2 - (x + 3))(2 + (x + 3)) ». */
export function mouldTex(a, b, letter = 'x') {
  const w = (ps) => {
    const t = monoTex(ps, letter);
    return ps.length === 1 && ps[0].k === 'b' ? `(${pieceTex(ps[0], letter)})` : t;
  };
  return `(${w(a)} - ${w(b)})(${w(a)} + ${w(b)})`;
}

/** A term moved across « = »: its side changes, its sign flips (the card stays the same equation). PURE. */
export const crossOver = (card, ti) => ({
  ...card,
  terms: card.terms.map((t, k) => (k === ti ? { ...t, side: t.side === 'L' ? 'R' : 'L', sign: -t.sign } : t)),
});

// ─────────────────────────────── the card's drawing ───────────────────────────────

/** The card on the box's screen (x 20–370, y 72–334): pieces 40 × 40. */
export const CARD = { x: 20, y: 72, w: 350, h: 262, size: 40, gap: 6 };
/** Where the piece j of term i stands (rows of terms: one row per term). */
export const pieceAt = (i, j) => [CARD.x + 62 + j * (CARD.size + CARD.gap), CARD.y + 30 + i * 62];
/** The slots of the third row: the front of the bracket, or the mould's a and b. */
export const SLOTS = {
  front: [CARD.x + 40, CARD.y + 182],
  a: [CARD.x + 120, CARD.y + 182],
  b: [CARD.x + 240, CARD.y + 182],
};

/** A piece drawn (its top-left at (x, y)); `hook`: `data-wj-piece` for his hand. */
export const pieceSvg = (x, y, p, letter, { hook = '', cls = '' } = {}) => {
  const t = pieceTex(p, letter).replace(/-/g, '−');
  const w = p.k === 'b' ? 78 : CARD.size;
  return `<g class="wj-piece ${cls}" ${hook ? `data-wj-piece="${hook}"` : ''} transform="translate(${x} ${y})">
    <rect width="${w}" height="${CARD.size}" rx="9"/><text x="${w / 2}" y="${CARD.size / 2 + 7}" text-anchor="middle">${t}</text></g>`;
};
/** Width of a piece. */
export const pieceW = (p) => (p.k === 'b' ? 78 : CARD.size);
