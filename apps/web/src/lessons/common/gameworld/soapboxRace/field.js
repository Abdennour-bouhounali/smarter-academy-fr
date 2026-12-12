/**
 * « La course de caisses à savon » — the world's PURE geometry and its drawings (inline SVG strings: PALE decor, the
 * brand blue for every shape, the wheels dark grey; red only for what is wrong with his choice).
 *
 * A CART (an X chassis seen from above) in centimetres: the bolt O at the origin, the rear axle on the line y = r,
 * forward is −y. The red plank runs along uR = B / OB, the blue one along uB = C / OC, with
 *   B = (√(OB² − r²) ; r)   C = (−√(OC² − r²) ; r).
 * A wheel sits on its plank at a SIGNED distance t from O: t < 0 on the front half (the butterfly: M = tM·uR, tM = −OM),
 * t > 0 on the rear half. A hub off the plank's line (« la patte décalée ») is moved `off` cm across it.
 * The axle lines (MN) and (BC) meet at P, or never: the cart turns about P (radius R = |P Q|, Q the middle of [BC]) and
 * drifts R(1 − cos(s / R)) sideways after s metres; parallel axles roll straight. Nothing here knows the story's numbers.
 */
export const W = 960;
export const H = 712;
export const INK = '#16203d';
export const BLUE = '#3b6cf6';
const TAPE = { red: '#e0707f', blue: '#5b8cf0' };

export const round = (x, d = 2) => Math.round(x * 10 ** d) / 10 ** d;
/** The same number inside a formula. */
export const texN = (v, d = 4) => {
  const t = round(v, d);
  const [i, f] = String(Math.abs(t)).split('.');
  return `${t < 0 ? '-' : ''}${i.replace(/\B(?=(\d{3})+(?!\d))/g, '\\,')}${f ? `{,}${f}` : ''}`;
};

const sub = (a, b) => [a[0] - b[0], a[1] - b[1]];
const cross = (a, b) => a[0] * b[1] - a[1] * b[0];
const len = (v) => Math.hypot(v[0], v[1]);

/** A cart from its rear lengths and its two front wheels' signed places (see the head). PURE. */
export function cartOf({ r, OB, OC, tM, tN, off = 0 }) {
  const B = [Math.sqrt(OB * OB - r * r), r];
  const C = [-Math.sqrt(OC * OC - r * r), r];
  const uR = [B[0] / OB, B[1] / OB];
  const uB = [C[0] / OC, C[1] / OC];
  const M = [tM * uR[0] - off * uR[1], tM * uR[1] + off * uR[0]];
  const N = [tN * uB[0], tN * uB[1]];
  return { r, OB, OC, tM, tN, off, B, C, M, N, uR, uB };
}
/** The usual cart: front wheels at OM and ON in front of the bolt (`side` −1: on the rear half instead). PURE. */
export const cartFrom = ({ OM, OB, ON, OC, r, sideM = 1, sideN = 1, off = 0 }) =>
  cartOf({ r, OB, OC, tM: -sideM * OM, tN: -sideN * ON, off });

/** Where the two axle lines meet (null: they are parallel). PURE. */
export function meetOf(c) {
  const d1 = sub(c.N, c.M);
  const d2 = sub(c.C, c.B);
  const den = cross(d1, d2);
  if (Math.abs(den) < 1e-9 * len(d1) * len(d2)) return null;
  const t = cross(sub(c.B, c.M), d2) / den;
  return [c.M[0] + t * d1[0], c.M[1] + t * d1[1]];
}
/** How the cart rolls: straight, or about P with its radius R (m), its distance from the bolt (m). PURE. */
export function turnOf(c) {
  const P = meetOf(c);
  if (!P) return { straight: true, P: null, R: Infinity, far: Infinity };
  const Q = [(c.B[0] + c.C[0]) / 2, (c.B[1] + c.C[1]) / 2];
  return { straight: false, P, R: len(sub(Q, P)) / 100, far: len(P) / 100 };
}
/** Sideways drift (m) after s metres (the bales stop it at a half turn). PURE. */
export function driftAt(c, s) {
  const { straight, R } = turnOf(c);
  if (straight) return 0;
  return R * (1 - Math.cos(Math.min(s, Math.PI * R) / R));
}
/** The order of a plank read from its wheels: front `t`, rear `end` (cm), its letters [front, rear]. PURE. */
export function orderOf(t, end, [f, b]) {
  if (t < 0) return `${f}, O, ${b}`;
  return t < end ? `O, ${f}, ${b}` : `O, ${b}, ${f}`;
}
/** Where the front wheel falls on the chalk gauge: its plank's rear half [O, end] cut in n parts. PURE. */
export function gaugeAt(front, end, n) {
  const at = (front * n) / end;
  return { at, on: Math.abs(at - Math.round(at)) < 1e-9, mark: Math.round(at) };
}
/** The cart's pose after s cm of roll: a translation, or a turn of `deg` about P (SVG degrees). PURE. */
export function poseAt(c, s) {
  const { straight, P } = turnOf(c);
  if (straight) return { dx: 0, dy: -s, deg: 0, P: null };
  const Q = [(c.B[0] + c.C[0]) / 2, (c.B[1] + c.C[1]) / 2];
  const R = len(sub(Q, P));
  const sign = Q[0] < P[0] ? 1 : -1;
  return { dx: 0, dy: 0, deg: (sign * (s / R) * 180) / Math.PI, P };
}

// ─────────────────────────────── drawing a cart ───────────────────────────────

/** A view: the cart's O at (ox, oy) px, k px a centimetre. */
const px = (V, p) => [round(V.ox + V.k * p[0], 2), round(V.oy + V.k * p[1], 2)];
/** The point of a plank at signed distance t (cm), as pixels. */
export const plankPx = (V, c, plank, t) =>
  px(V, plank === 'red' ? [t * c.uR[0], t * c.uR[1]] : [t * c.uB[0], t * c.uB[1]]);

const wheelSvg = (p, dir, k, cls = '') => {
  const deg = round((Math.atan2(dir[1], dir[0]) * 180) / Math.PI + 90, 2);
  // a wheel grows with the view, up to a size that never hides its plank (the big views of 6,4 px/cm)
  const lw = Math.min(64, Math.max(16, 20 * k));
  const ww = Math.min(22, Math.max(7, 7 * k));
  return `<rect class="ks-wheel ${cls}" x="${round(p[0] - ww / 2, 2)}" y="${round(p[1] - lw / 2, 2)}" width="${round(ww, 2)}" height="${round(lw, 2)}" rx="3" transform="rotate(${deg} ${p[0]} ${p[1]})"/>`;
};
const chipSvg = (p, letter, tone) =>
  `<g class="ks-chip ks-chip--${tone}"><circle cx="${p[0]}" cy="${p[1]}" r="12"/><text x="${p[0]}" y="${round(p[1] + 5, 2)}" text-anchor="middle">${letter}</text></g>`;

/** A line through two points, drawn across the whole view (dashed). */
function lineAcross(a, b, cls) {
  const d = sub(b, a);
  const n = len(d) || 1;
  const e = [(d[0] / n) * 3000, (d[1] / n) * 3000];
  return `<line class="${cls}" x1="${round(a[0] - e[0], 1)}" y1="${round(a[1] - e[1], 1)}" x2="${round(a[0] + e[0], 1)}" y2="${round(a[1] + e[1], 1)}"/>`;
}

/**
 * A cart drawn at view V. o: { front: cm of each plank's front half, ticks, letters [M, B, N, C], axles (dashed lines
 * extended, P ringed), pose {deg, dy, P} (rolled), hide: a wheel not drawn (being carried), halves, seat [tRed, tBlue],
 * bracket (the patte's line drawn through O and B), labels: the lengths written on the planks }.
 */
export function cartSvg(c, V, o = {}) {
  const [lM, lB, lN, lC] = o.letters ?? ['M', 'B', 'N', 'C'];
  const front = o.front ?? Math.max(-c.tM, -c.tN, 10) + 10;
  const ends = {
    red: [Math.min(-front, c.tM - 6), Math.max(c.OB, c.tM) + 8],
    blue: [Math.min(-front, c.tN - 6), Math.max(c.OC, c.tN) + 8],
  };
  let s = '';
  for (const plank of ['red', 'blue']) {
    const [a, b] = ends[plank].map((t) => plankPx(V, c, plank, t));
    s += `<line class="ks-plank${o.live === plank ? ' is-live' : ''}" x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" data-ks-plank="${plank}"/>`;
    if (o.halves) {
      const f = plankPx(V, c, plank, ends[plank][0]);
      s += `<line class="ks-half" x1="${f[0]}" y1="${f[1]}" x2="${round(V.ox, 2)}" y2="${round(V.oy, 2)}"/>`;
    }
    for (const t of ends[plank]) {
      const q = plankPx(V, c, plank, t);
      s += `<circle cx="${q[0]}" cy="${q[1]}" r="6" fill="${TAPE[plank]}"/>`;
    }
    if (o.ticks)
      for (let t = Math.ceil(ends[plank][0] / 10) * 10; t <= ends[plank][1]; t += 10) {
        if (!t) continue;
        const q = plankPx(V, c, plank, t);
        s += `<circle cx="${q[0]}" cy="${q[1]}" r="2.2" class="ks-hole"/>`;
        if (t % 20 === 0) s += `<text class="ks-tick" x="${q[0] + 10}" y="${q[1] - 6}">${Math.abs(t)}</text>`;
      }
  }
  if (o.bracket) {
    const [a, b] = [plankPx(V, c, 'red', -front - 20), plankPx(V, c, 'red', c.OB + 20)];
    s += `<line class="ks-axis" x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}"/>`;
    const m0 = plankPx(V, c, 'red', c.tM);
    const m1 = px(V, c.M);
    s += `<line class="ks-bracket" x1="${m0[0]}" y1="${m0[1]}" x2="${m1[0]}" y2="${m1[1]}"/>`;
  }
  const [M, B, N, C] = [c.M, c.B, c.N, c.C].map((p) => px(V, p));
  // the axle rods, then their lines extended (dashed) and where they meet
  s += `<line class="ks-axle" x1="${M[0]}" y1="${M[1]}" x2="${N[0]}" y2="${N[1]}"/><line class="ks-axle" x1="${B[0]}" y1="${B[1]}" x2="${C[0]}" y2="${C[1]}"/>`;
  if (o.axles) {
    s += lineAcross(M, N, 'ks-dash') + lineAcross(B, C, 'ks-dash');
    const P = meetOf(c);
    if (P) {
      const p = px(V, P);
      s += `<circle class="ks-meet" cx="${p[0]}" cy="${p[1]}" r="9"/>`;
    }
  }
  if (o.seat) {
    const [a, b] = [plankPx(V, c, 'red', o.seat[0]), plankPx(V, c, 'blue', o.seat[1])];
    s += `<line class="ks-seat${o.seatTone ? ` is-${o.seatTone}` : ''}" x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}"/>`;
  }
  const dF = sub(c.N, c.M);
  const dR = sub(c.C, c.B);
  const wheels = [
    ['M', M, dF, 'red', lM],
    ['B', B, dR, 'red', lB],
    ['N', N, dF, 'blue', lN],
    ['C', C, dR, 'blue', lC],
  ];
  for (const [id, p, d] of wheels) if (o.hide !== id) s += wheelSvg(p, d, V.k, o.liveWheel === id ? 'is-live' : '');
  s += `<circle class="ks-bolt" cx="${round(V.ox, 2)}" cy="${round(V.oy, 2)}" r="9" data-ks-bolt="1"/>`;
  // a cart TURNING carries no writing: its letters and lengths would be read askew (they come back once it stops)
  const turning = Boolean(o.pose?.P);
  if (o.letters !== false && !turning) {
    s += chipSvg([round(V.ox - 22, 2), round(V.oy + 4, 2)], 'O', 'ink');
    for (const [id, p, , tone, letter] of wheels)
      if (o.hide !== id) s += chipSvg([round(p[0] + (p[0] < V.ox ? -24 : 24), 2), round(p[1] - 16, 2)], letter, tone);
  }
  for (const [plank, t, text] of turning ? [] : (o.labels ?? [])) {
    const q = plankPx(V, c, plank, t / 2);
    s += `<text class="ks-len" x="${q[0] + (q[0] < V.ox ? -14 : 14)}" y="${q[1] + 18}" text-anchor="${q[0] < V.ox ? 'end' : 'start'}" data-ks-len="${plank}">${text}</text>`;
  }
  const pose = o.pose;
  if (!pose) return `<g class="ks-cart">${s}</g>`;
  if (pose.P) {
    const p = px(V, pose.P);
    return `<g class="ks-cart" transform="rotate(${round(pose.deg, 3)} ${p[0]} ${p[1]})">${s}</g>`;
  }
  return `<g class="ks-cart" transform="translate(0 ${round(pose.dy * V.k, 2)})">${s}</g>`;
}

/** A sketch « sans respecter l’échelle »: two crossed segments with their letters, in the order given. */
export function sketchSvg(x, y, { red, blue, lines = false, caption = 'figure sans respecter l’échelle' }) {
  // red: 'M, O, B' | 'O, M, B'; the letters laid along a fixed X, the order read from the words
  const place = (order, a, b) => {
    const letters = order.split(', ');
    const pts = [a, [x, y], b];
    return letters.map((l, i) => [l, pts[i]]);
  };
  const A = [x - 150, y - 90];
  const Bp = [x + 150, y + 90];
  const Cp = [x - 150, y + 90];
  const Dp = [x + 150, y - 90];
  const rp = place(red, A, Bp);
  const bp = place(blue, Dp, Cp);
  let s = `<line class="ks-sketch" x1="${A[0]}" y1="${A[1]}" x2="${Bp[0]}" y2="${Bp[1]}"/><line class="ks-sketch" x1="${Dp[0]}" y1="${Dp[1]}" x2="${Cp[0]}" y2="${Cp[1]}"/>`;
  const at = (list, l) => list.find((p) => p[0] === l)[1];
  if (lines) {
    const [m, b, n, c] = [at(rp, 'M'), at(rp, 'B'), at(bp, 'N'), at(bp, 'C')];
    s += lineAcross(m, n, 'ks-dash') + lineAcross(b, c, 'ks-dash');
  }
  for (const [l, p] of [...rp, ...bp])
    if (l !== 'O' || p === rp[1][1])
      s += `<circle cx="${p[0]}" cy="${p[1]}" r="5" fill="${INK}"/><text class="ks-letter" x="${p[0] + 10}" y="${p[1] - 10}">${l}</text>`;
  s += `<text class="ks-caption ks-caption--small" x="${x}" y="${y + 130}" text-anchor="middle">${caption}</text>`;
  return `<g class="ks-sketchbox">${s}</g>`;
}

// ─────────────────────────────── the places' decors ───────────────────────────────

const box = (fill) => `<rect width="${W}" height="${H}" fill="${fill}"/>`;
/** M. Lefèvre's garage floor seen from above: grey concrete, the open door at the top, the workbench on the right. */
export const garageDecor = () =>
  `${box('#f2f3f1')}<rect x="0" y="56" width="${W}" height="656" fill="#eceeeb"/>
  <rect x="300" y="56" width="300" height="40" fill="#f8f8f4" stroke="#d6d9d2" stroke-width="2"/><text class="ks-caption ks-caption--small" x="450" y="82" text-anchor="middle">porte ouverte · allée</text>
  <rect x="772" y="110" width="176" height="420" rx="10" fill="#f3e9da" stroke="#d8c9b0" stroke-width="3"/><text class="ks-caption ks-caption--small" x="860" y="134" text-anchor="middle">l’établi</text>
  ${[0, 1, 2, 3, 4, 5].map((i) => `<line x1="0" y1="${160 + i * 100}" x2="760" y2="${160 + i * 100}" stroke="#e4e6e2" stroke-width="2"/>`).join('')}`;
/** The control tent's canvas: the inspection bench on the left, the sheet pinned top right, the test ramp at the bottom. */
export const tentDecor = () =>
  `${box('#f6f4ee')}<rect x="10" y="62" width="590" height="458" rx="14" fill="#fbfaf6" stroke="#dcd6c6" stroke-width="3"/>
  <text class="ks-caption ks-caption--small" x="24" y="86">le banc de contrôle</text>`;
/** The start, at the top of the côte: the lanes run down, the desk of the commissaire on the right. */
export const startDecor = () =>
  `${box('#f4f4f0')}<rect x="0" y="56" width="470" height="656" fill="#ecedea"/>
  ${[0, 1, 2].map((i) => `<line x1="${70 + i * 165}" y1="56" x2="${70 + i * 165}" y2="${H}" stroke="#fff" stroke-width="4" stroke-dasharray="18 14"/>`).join('')}
  <rect x="0" y="96" width="470" height="8" fill="#fff"/><text class="ks-caption ks-caption--small" x="20" y="90">ligne de départ</text>`;

// ─────────────────────────────── the test ramp ───────────────────────────────

/** The test ramp: 24 m, 36 px a metre, its chalk line, the bales 1,5 m each side. */
export const RAMP = { x0: 48, y: 628, k: 36, m: 24, bales: 1.5 };
/** The ramp drawn, and the path of a cart released on it (the drift at the ramp's scale, stopped in the bales). */
export function rampSvg({ c = null, shown = 0, ghost = null, side = 1 } = {}) {
  const { x0, y, k, m, bales } = RAMP;
  const x1 = x0 + m * k;
  let s = `<rect x="${x0 - 30}" y="${y - 74}" width="${m * k + 60}" height="148" rx="10" fill="#efeee8" stroke="#d6d2c4" stroke-width="2"/>`;
  s += `<line class="ks-chalk" x1="${x0}" y1="${y}" x2="${x1}" y2="${y}"/>`;
  for (const sg of [-1, 1])
    for (let i = 0; i <= m; i += 2)
      s += `<rect x="${x0 + i * k - 14}" y="${round(y + sg * bales * k - (sg > 0 ? 0 : 14), 2)}" width="28" height="14" rx="4" fill="#ecd48c" stroke="#c9ad5e" stroke-width="1.5"/>`;
  s += `<text class="ks-caption ks-caption--small" x="${x0}" y="${y - 58}">la piste d’essai · 24 m</text>`;
  s += `<g transform="translate(${x1 - 150} ${y + 66})"><line x1="0" y1="0" x2="${5 * k}" y2="0" stroke="${INK}" stroke-width="3"/><text class="ks-tick" x="${(5 * k) / 2}" y="-6" text-anchor="middle">5 m</text></g>`;
  const path = (cc, upto, cls) => {
    let d = '';
    for (let i = 0; i <= 48; i += 1) {
      const sm = (upto * i) / 48;
      const off = Math.min(driftAt(cc, sm), bales + 0.3);
      d += `${i ? 'L' : 'M'}${round(x0 + sm * k, 1)} ${round(y + side * off * k, 1)}`;
    }
    return `<path class="${cls}" d="${d}"/>`;
  };
  if (ghost) s += path(ghost, m, 'ks-path is-ghost');
  if (c && shown > 0) {
    s += path(c, shown, 'ks-path');
    const off = Math.min(driftAt(c, shown), bales + 0.3);
    s += `<rect class="ks-minicart" x="${round(x0 + shown * k - 20, 1)}" y="${round(y + side * off * k - 12, 1)}" width="40" height="24" rx="6"/>`;
  }
  return s;
}
/** Did the cart leave its lane before the end (into the bales)? PURE. */
export const intoBales = (c) => driftAt(c, RAMP.m) > RAMP.bales;

// ─────────────────────────────── people ───────────────────────────────

/** Zéro on foot, at his standing size, feet on (x, y). */
export const zeroSvg = (x, y, s = 1) =>
  `<g transform="translate(${x} ${y}) scale(${s})" data-ks-zero><g class="ks-zero">
    <path d="M-9 -40v38M9 -40v38" stroke="${INK}" stroke-width="12" stroke-linecap="round"/>
    <ellipse cx="0" cy="-62" rx="25" ry="24" fill="#33498a" stroke="${INK}" stroke-width="3.5"/>
    <rect x="-24" y="-132" width="48" height="34" rx="14" fill="#fff" stroke="${INK}" stroke-width="3.5"/>
    <rect x="-18" y="-123" width="36" height="17" rx="8" fill="${INK}"/>
    <rect x="-12" y="-120" width="7" height="10" rx="3.5" fill="#6ff0ff"/><rect x="5" y="-120" width="7" height="10" rx="3.5" fill="#6ff0ff"/>
    <path d="M-20 -137q20 -18 40 0" fill="none" stroke="${BLUE}" stroke-width="6" stroke-linecap="round"/>
  </g></g>`;
const LOOK = {
  'M. Lefèvre': { top: '#7c8a6e', hair: '#d8d8d8' },
  'Mme Carvalho': { top: '#5b74b5', hair: '#3b2a22' },
  Ilan: { top: '#e39b4a', hair: '#2a1d18' },
  Maëlys: { top: '#b46ab4', hair: '#7a4a24' },
  Tiago: { top: '#4aa58a', hair: '#1f1a16' },
};
/** A person of the story, feet on (x, y), the name above the head. */
export const who = (name, x, y, s = 0.7) => {
  const { top, hair } = LOOK[name] ?? LOOK.Ilan;
  return `<g transform="translate(${x} ${y})" data-ks-person="${name}"><g transform="scale(${s})">
    <path d="M-10 -50v46M10 -50v46" stroke="${INK}" stroke-width="13" stroke-linecap="round"/>
    <path d="M-26 -106q26 -12 52 0l-3 60h-46z" fill="${top}" stroke="${INK}" stroke-width="3"/>
    <circle cx="0" cy="-126" r="20" fill="#e7b48f" stroke="${INK}" stroke-width="3"/>
    <path d="M-21 -128q2 -26 22 -24q22 0 20 26q-6 -14 -22 -14q-14 0 -20 12z" fill="${hair}"/>
  </g><text class="ks-name" x="0" y="${round(-160 * s, 1)}" text-anchor="middle">${name}</text></g>`;
};

// ─────────────────────────────── the opening question ───────────────────────────────

/** La Comète on the commissaire's board, exact at 2,4 px/cm, its four lengths written on its planks. */
export function hookSvg({ OM, OB, ON, OC, r }) {
  const c = cartFrom({ OM, OB, ON, OC, r });
  const V = { ox: 220, oy: 122, k: 2.05 };
  return `<rect width="440" height="260" rx="14" fill="#f7f6f1"/>${cartSvg(c, V, {
    labels: [
      ['red', -OM, `${OM} cm`],
      ['red', OB, `${OB} cm`],
      ['blue', -ON, `${ON} cm`],
      ['blue', OC, `${OC} cm`],
    ],
  })}<text class="ks-caption ks-caption--small" x="220" y="254" text-anchor="middle">La Comète, vue de dessus</text>`;
}
