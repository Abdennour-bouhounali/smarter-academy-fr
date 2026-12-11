/**
 * « La tour panoramique » — the BENCHES of the fiche's windows (kit2d/bench.js, mounted by kit2d/fiche.js ›
 * `labOf(box, lab, key, kit)`). Every bench keeps the tower's one idea: the lift's SHAFT IS THE AXIS OF ORDINATES, a
 * level up the shaft as long as a second along the time axis (orthonormal by construction, `frameOf`), the cabin's
 * floor level with its point. `lab.kind`: 'lift' — he sets the start and what each second adds, and moves the time:
 * the column in the shaft is the start once and the step x times; 'line' — he places two points, the ruler draws
 * their line to the shaft, where the cabin stands at its ordinate at the origin; 'signs' — he tilts the line around
 * its start on the shaft, under the ground too: the signs of a and b, and where it cuts the ground (which says nothing
 * of b); 'calc' — he moves two stopwatches on the time axis, the readings give a by the differences, then b back to
 * the shaft. A bench only shows: it never marks him.
 */
import { bench, clamp, gripSvg, textSvg } from '../kit2d/bench';
import { fr } from '../kit2d/num';
import { AMBER, BLUE, clipSvg, frameOf, gridSvg, lastSecond, stepSvg, zeroSvg } from './tower';

/** The frame of the benches (lift, line, calc): seconds across, levels up, ONE unit. */
export const LAB_FRAME = frameOf({ U: 19, ox: 150, oy: 318, xMax: 12, yMax: 13 });
/** The car park's frame (signs): levels under the ground too. */
export const SIGNS_FRAME = frameOf({ U: 19, ox: 150, oy: 262, xMax: 12, yMin: -4, yMax: 10 });
/** The bench's scene, in its own units. */
export const LAB_BOX = { w: 720, h: 370 };
/** What the lift draws for (a, b): the points second by second inside the frame. PURE. */
export const labPoints = (a, b, F = LAB_FRAME) =>
  Array.from({ length: lastSecond(F, a, b) + 1 }, (_, x) => [x, a * x + b]).filter(
    ([, y]) => y >= F.yMin && y <= F.yMax,
  );

const ORANGE = '#d9730d';
const GREEN = '#14763f';
const GOLD_FILL = '#fff1cc';
const f2 = (n) => Number(n.toFixed(2));
/** A number in LaTeX: comma, a true minus. */
const t = (n) => fr(n).replace(',', '{,}').replace('−', '-');
/** A number on the scene: comma, a true minus. */
const s = (n) => fr(n);
const gcd = (a, b) => (b === 0 ? Math.abs(a) : gcd(b, a % b));
/** p / q as LaTeX: an integer, a decimal that ends, or a fraction. PURE. */
export function ratioTex(p, q) {
  if (q < 0) return ratioTex(-p, -q);
  const g = gcd(p, q) || 1;
  const [n, d] = [p / g, q / g];
  if (d === 1) return String(n);
  if ([2, 4, 5, 10, 20].includes(d)) return t(n / d);
  return `${n < 0 ? '-' : ''}\\frac{${Math.abs(n)}}{${d}}`;
}
/** « ax + b » in LaTeX, a and b given as LaTeX of numbers (PURE). */
function affine(aTex, bTex) {
  const neg = (x) => x.startsWith('-');
  const ax = aTex === '0' ? '' : aTex === '1' ? 'x' : aTex === '-1' ? '-x' : `${aTex}x`;
  if (!ax) return bTex;
  if (bTex === '0') return ax;
  return `${ax} ${neg(bTex) ? '-' : '+'} ${neg(bTex) ? bTex.slice(1) : bTex}`;
}
export const affineOf = (a, b) => affine(t(a), t(b));

/** The glass shaft left of the axis of ordinates, its levels numbered every 2 (a true minus under the ground). */
function shaft(F) {
  const top = F.py(F.yMax) - 8;
  const bottom = F.py(F.yMin);
  let g = `<rect x="${F.ox - 74}" y="${top}" width="68" height="${bottom - top}" rx="8" fill="#eaf3fb" stroke="#b9c9dd" stroke-width="2" data-pt-shaft/>`;
  for (let y = F.yMin; y <= F.yMax; y += 2)
    g += `<line x1="${F.ox - 80}" y1="${F.py(y)}" x2="${F.ox - 70}" y2="${F.py(y)}" stroke="#8fa0bb" stroke-width="2"/>${textSvg(F.ox - 86, F.py(y) + 5, s(y), { size: 14, anchor: 'end', cls: y === 0 ? '' : 'is-soft' })}`;
  return g;
}
/** The cabin with Zéro in it, its floor at `level`, the floor's bright line carried to the axis (A9). */
function cabin(F, level, { ghost = false } = {}) {
  const Y = f2(F.py(level));
  const shown = Number.isInteger(level) ? s(level) : `≈${s(Math.round(level * 10) / 10)}`;
  return `<g transform="translate(${F.ox - 70} ${Y})" class="pt-cabin${ghost ? ' is-ghost' : ''}" data-pt-cabin="${f2(level)}">
    <rect x="0" y="-68" width="58" height="68" rx="7" fill="#fff" fill-opacity=".85" stroke="${BLUE}" stroke-width="3"/>
    <rect x="7" y="-64" width="44" height="19" rx="5" fill="#fff8e6" stroke="${AMBER}" stroke-width="2"/>
    <text x="29" y="-49" class="pt-screen" text-anchor="middle">${shown}</text>
    ${zeroSvg(29, -3, 0.31)}
    <line x1="-2" y1="0" x2="70" y2="0" stroke="${BLUE}" stroke-width="4" stroke-linecap="round"/></g>`;
}
/** The grid with its shaft, the time axis's name after its arrow. */
const frame = (F, id) =>
  `${shaft(F)}${gridSvg(F, { id, xLabel: '', yLabel: 'niveau' })}${textSvg(F.px(F.xMax) + 22, F.oy + 5, 'durée (s)', { size: 14, anchor: 'start', cls: 'is-blue' })}<defs>${clipSvg(F, id)}</defs>`;
const halo = (svg) =>
  svg.replace('<text ', '<text paint-order="stroke" stroke="#fff" stroke-width="5" stroke-linejoin="round" ');
const dot = (F, x, y, fill, r = 7) =>
  `<circle cx="${f2(F.px(x))}" cy="${f2(F.py(y))}" r="${r}" fill="${fill}" stroke="#fff" stroke-width="2"/>`;
/** The segment of y = ax + b in the frame, as a path (clipped). */
const lineOf = (F, a, b, { stroke = BLUE, width = 4, dash = '', id = '' } = {}) =>
  `<g clip-path="url(#pt-clip${id})"><line x1="${F.px(0)}" y1="${f2(F.py(b))}" x2="${F.px(F.xMax)}" y2="${f2(F.py(a * F.xMax + b))}" stroke="${stroke}" stroke-width="${width}" stroke-linecap="round"${dash ? ` stroke-dasharray="${dash}"` : ''}/></g>`;

// ───────────────────────── 'lift': the start once, the step x times ─────────────────────────

function liftBench(lab) {
  const F = LAB_FRAME;
  const own = { a: lab?.a ?? 2, b: lab?.b ?? 3 };
  const topX = (v) => (v.a === 0 ? F.xMax : Math.min(F.xMax, Math.floor((F.yMax - v.b) / v.a)));
  return {
    tag: 'Règle l’ascenseur : son départ, puis chaque seconde',
    first: { a: own.a, b: own.b, x: 2 },
    vars: [
      { id: 'b', before: 'départ : niveau', min: 0, max: 8, size: 2 },
      { id: 'a', before: 'chaque seconde :', after: 'niveaux', min: 0, max: 4, size: 2 },
      { id: 'x', before: 'au bout de', after: 's', min: 0, max: topX, size: 3, hook: 'data-pt-lab-x' },
    ],
    cases: [
      { label: '$b = 0$', set: { a: 2, b: 0, x: 4 } },
      { label: `le piège : $${affineOf(own.b, own.a)}$`, set: { a: own.b, b: own.a, x: 5 } },
    ],
    quests: [
      { ask: 'Amène la cabine au niveau 13.', ok: (v) => v.a * v.x + v.b === 13 },
      {
        ask: 'Règle un ascenseur linéaire qui est au niveau 8 au bout de 4 secondes.',
        ok: (v) => v.b === 0 && v.x === 4 && v.a * 4 === 8,
      },
    ],
    settle: (v) => ({ x: Math.min(v.x, topX(v)) }),
    view: [LAB_BOX.w, LAB_BOX.h],
    drag: {
      b: ([, Y]) => ({ b: clamp(Math.round(F.yAt(Y)), 0, 8) }),
      a: ([, Y], v) => ({ a: clamp(Math.round(F.yAt(Y) - v.b), 0, 4) }),
      x: ([X], v) => ({ x: clamp(Math.round(F.xAt(X)), 0, topX(v)) }),
    },
    draw: (v) => {
      const { a, b, x } = v;
      const h = a * x + b;
      const swapped = own.a !== own.b && a === own.b && b === own.a;
      const pts = labPoints(a, b);
      // the column in the shaft: the start once (gold), then one block of a per second (blue)
      const col = F.ox - 22;
      let column =
        b > 0
          ? `<rect x="${col}" y="${F.py(b)}" width="16" height="${b * F.U}" fill="${GOLD_FILL}" stroke="${AMBER}" stroke-width="2"/>`
          : '';
      for (let k = 0; k < x && a > 0; k += 1)
        column += `<rect x="${col}" y="${F.py(b + (k + 1) * a)}" width="16" height="${a * F.U}" fill="#dfe8ff" stroke="${BLUE}" stroke-width="2"/>`;
      // the same sum laid along a ribbon on the right, at the same scale
      const R = { x: 440, y: 118, u: 19 };
      let ribbon =
        b > 0
          ? `<rect x="${R.x}" y="${R.y}" width="${b * R.u}" height="34" rx="4" fill="${GOLD_FILL}" stroke="${AMBER}" stroke-width="2"/>${textSvg(R.x + (b * R.u) / 2, R.y + 23, s(b), { size: 16, cls: '' })}`
          : '';
      for (let k = 0; k < x && a > 0; k += 1) {
        const X0 = R.x + (b + k * a) * R.u;
        ribbon += `<rect x="${X0}" y="${R.y}" width="${a * R.u}" height="34" rx="4" fill="#dfe8ff" stroke="${BLUE}" stroke-width="2"/>${a * R.u >= 18 ? textSvg(X0 + (a * R.u) / 2, R.y + 23, s(a), { size: 15, cls: 'is-blue' }) : ''}`;
      }
      const ghost = swapped
        ? labPoints(own.a, own.b)
            .map(
              ([gx, gy]) =>
                `<circle cx="${F.px(gx)}" cy="${F.py(gy)}" r="7" fill="none" stroke="${ORANGE}" stroke-width="2.5" stroke-dasharray="3 3"/>`,
            )
            .join('')
        : '';
      const ownAt = own.a * x + own.b;
      return {
        formula: `$h(x) = ${affineOf(a, b)} \\qquad h(${x}) = ${a} \\times ${x} + ${b} = ${h}$`,
        svg: `${frame(F, '-lab')}${column}
          ${pts.map(([px, py]) => dot(F, px, py, px === 0 ? AMBER : px <= x ? BLUE : '#c4d0f2', px === 0 ? 8 : 6)).join('')}${ghost}
          ${a > 0 && x > 0 ? `${Array.from({ length: x }, (_, k) => stepSvg(F, k, b + k * a, a, { cls: k === 0 ? 'orig' : 'carry', label: false })).join('')}${halo(textSvg((F.px(0) + F.px(1)) / 2, F.py(b) + 18, '+1 s', { size: 13, cls: 'is-blue' }))}${halo(textSvg(F.px(1) + 9, F.py(b + a / 2) + 5, `+${a}`, { size: 13, anchor: 'start', cls: 'is-blue' }))}` : ''}
          <line x1="${F.ox}" y1="${F.py(h)}" x2="${F.px(x)}" y2="${F.py(h)}" class="pt-guide"/><line x1="${F.px(x)}" y1="${F.oy}" x2="${F.px(x)}" y2="${F.py(h)}" class="pt-guide"/>
          <circle cx="${F.px(x)}" cy="${F.py(h)}" r="12" class="pt-ring"/>
          ${cabin(F, h)}${gripSvg('b', col + 8, F.py(b), 'y')}${gripSvg('a', F.px(1), F.py(b + a), 'y')}${gripSvg('x', F.px(x), F.oy + 36)}
          ${textSvg(R.x, R.y - 22, `la colonne au bout de ${x} s`, { size: 15, anchor: 'start', cls: 'is-soft' })}${ribbon}
          ${textSvg(R.x, R.y + 72, b > 0 ? `départ : ${b} niveau${b > 1 ? 'x' : ''}, une seule fois` : 'départ : niveau 0', { size: 16, anchor: 'start', cls: '' })}
          ${textSvg(R.x, R.y + 98, `puis ${a} niveau${a > 1 ? 'x' : ''} × ${x} seconde${x > 1 ? 's' : ''}`, { size: 16, anchor: 'start', cls: 'is-blue' })}
          ${textSvg(R.x, R.y + 140, `niveau ${s(h)}`, { size: 26, anchor: 'start', cls: '' })}
          ${swapped ? textSvg(R.x, R.y + 172, `${affineOf(own.a, own.b).replace(/-/g, '−')} : niveau ${s(ownAt)}`, { size: 16, anchor: 'start', cls: 'is-no' }) : ''}`,
        lines: [
          `Chaque seconde ajoute ${a} niveau${a > 1 ? 'x' : ''} : $${a}$ est multiplié par $x$, ici $${a} \\times ${x} = ${a * x}$.`,
          b === 0
            ? `Avec $b = 0$, rien au départ : $h(x) = ${affineOf(a, 0)}$ est une fonction linéaire.`
            : `Le départ, $${b}$, s’ajoute une seule fois, quelle que soit la durée.`,
          ...(swapped
            ? [
                `$h(x) = ${affineOf(a, b)}$ n’est pas $${affineOf(own.a, own.b)}$ : à ${x} s, ${s(h)} et non ${s(ownAt)}. Ils ne se croisent qu’à 1 s.`,
              ]
            : []),
        ],
      };
    },
  };
}

// ───────────────────────── 'line': two points, the ruler, the shaft ─────────────────────────

/** The line through two points, as fractions: { dx, dy, bp } with a = dy / dx and b = bp / dx (null when dx = 0). PURE. */
export function lineThrough(x1, y1, x2, y2) {
  const dx = x2 - x1;
  if (dx === 0) return null;
  const dy = y2 - y1;
  return { dx, dy, bp: y1 * dx - dy * x1, a: dy / dx, b: (y1 * dx - dy * x1) / dx };
}

function lineBench(lab) {
  const F = LAB_FRAME;
  const own = { a: lab?.a ?? 1, b: lab?.b ?? 4 };
  const fOwn = (x) => own.a * x + own.b;
  const on = (x, y) => fOwn(x) === y;
  return {
    tag: 'Place deux points : la règle trace leur droite',
    first: { x1: 1, y1: fOwn(1), x2: 7, y2: 9 },
    vars: [
      { id: 'x1', before: '1ᵉʳ point : $($', min: 0, max: 12, size: 2, hook: 'data-pt-lab-x' },
      { id: 'y1', before: ';', after: '$)$', min: 0, max: 13, size: 2 },
      { id: 'x2', before: '2ᵉ point : $($', min: 0, max: 12, size: 2 },
      { id: 'y2', before: ';', after: '$)$', min: 0, max: 13, size: 2 },
    ],
    cases: [
      { label: '$g(x) = 2x + 3$', set: { x1: 1, y1: 5, x2: 4, y2: 11 } },
      { label: 'le piège : partir de l’origine', set: { x1: 0, y1: 0, x2: 4, y2: fOwn(4) } },
    ],
    quests: [
      {
        ask: `Place deux points de $h(x) = ${affineOf(own.a, own.b)}$ : la droite de $h$ apparaît.`,
        ok: (v) => v.x1 !== v.x2 && on(v.x1, v.y1) && on(v.x2, v.y2),
      },
      {
        ask: 'Trace la droite qui coupe l’axe des ordonnées au niveau 1 et passe par $(3\\,;\\,7)$.',
        ok: (v) => {
          const L = lineThrough(v.x1, v.y1, v.x2, v.y2);
          return !!L && L.a === 2 && L.b === 1;
        },
      },
    ],
    view: [LAB_BOX.w, LAB_BOX.h],
    drag: {
      p: ([X, Y], v, v0, k) => ({
        [`x${k}`]: clamp(Math.round(F.xAt(X)), 0, 12),
        [`y${k}`]: clamp(Math.round(F.yAt(Y)), 0, 13),
      }),
    },
    draw: (v) => {
      const L = lineThrough(v.x1, v.y1, v.x2, v.y2);
      const P = (k) => [v[`x${k}`], v[`y${k}`]];
      const label = ([x, y]) => `(${s(x)} ; ${s(y)})`;
      const pin = (k) => {
        const [x, y] = P(k);
        const good = on(x, y);
        // the label on the side the line leaves free: under a rising line, over a falling one
        const right = x < 9;
        let below = L ? L.a > 0 === right : true;
        if (y >= 11) below = true;
        if (y <= 1) below = false;
        return `<circle cx="${F.px(x)}" cy="${F.py(y)}" r="20" fill="none" stroke="${good ? GREEN : ORANGE}" stroke-width="4"/>${gripSvg(`p:${k}`, F.px(x), F.py(y), 'xy')}${halo(textSvg(F.px(x) + (right ? 30 : -30), F.py(y) + (below ? 30 : -22), label([x, y]), { size: 15, anchor: right ? 'start' : 'end', cls: good ? 'is-ok' : 'is-no' }))}`;
      };
      const both = !!L && on(v.x1, v.y1) && on(v.x2, v.y2);
      const tex1 = `(${v.x1}\\,;\\,${v.y1})`;
      const tex2 = `(${v.x2}\\,;\\,${v.y2})`;
      const aT = L && ratioTex(L.dy, L.dx);
      const bT = L && ratioTex(L.bp, L.dx);
      const inShaft = L && L.b >= F.yMin && L.b <= F.yMax;
      // the panel: the two points, the function's own line beside them
      const off = [1, 2].map((k) => P(k)).find(([x, y]) => !on(x, y));
      const lines = !L
        ? [
            v.y1 === v.y2
              ? 'Les deux points sont confondus : il en faut deux différents pour tracer une droite.'
              : `Deux points l’un au-dessus de l’autre : une fonction ne donne qu’une image à $${v.x1}$.`,
          ]
        : [
            `La droite passe par $${tex1}$ et $${tex2}$ : $y = ${affine(aT, bT)}$.`,
            L.b === 0
              ? 'Elle passe par l’origine : à 0 s, la cabine est au sol.'
              : `Elle coupe l’axe des ordonnées en $(0\\,;\\,${bT})$, pas à l’origine : son ordonnée à l’origine est $${bT}$.`,
            both
              ? `Les deux points sont sur la droite de $h$ : deux points suffisent pour la tracer.`
              : `$h(${off[0]}) = ${fOwn(off[0])}$, pas $${off[1]}$ : le point $(${off[0]}\\,;\\,${off[1]})$ n’est pas sur la droite de $h$.`,
            ...(own.b !== 0 && [1, 2].some((k) => v[`x${k}`] === 0 && v[`y${k}`] === 0)
              ? [
                  `La droite de $h$ ne passe pas par l’origine : elle part de $(0\\,;\\,${t(own.b)})$, car $h(0) = ${t(own.b)}$.`,
                ]
              : []),
          ];
      return {
        formula: L
          ? `$${tex1} \\ \\text{et}\\ ${tex2} \\Rightarrow y = ${affine(aT, bT)}$`
          : `$${tex1} \\ \\text{et}\\ ${tex2}$`,
        tone: both ? 'ok' : '',
        svg: `${frame(F, '-lab')}
          ${L ? lineOf(F, L.a, L.b, { stroke: both ? GREEN : BLUE, width: 4, id: '-lab' }) : ''}
          ${L && inShaft ? `${dot(F, 0, L.b, AMBER, 8)}${cabin(F, L.b)}` : ''}
          ${pin(1)}${pin(2)}
          ${textSvg(450, 92, 'la droite de', { size: 16, anchor: 'start', cls: 'is-soft' })}${textSvg(450, 124, `h(x) = ${affineOf(own.a, own.b).replace(/-/g, '−')}`, { size: 22, anchor: 'start', cls: 'is-blue' })}
          ${textSvg(450, 172, `h(${v.x1}) = ${fOwn(v.x1)}`, { size: 17, anchor: 'start', cls: on(v.x1, v.y1) ? 'is-ok' : 'is-no' })}
          ${textSvg(450, 200, `h(${v.x2}) = ${fOwn(v.x2)}`, { size: 17, anchor: 'start', cls: on(v.x2, v.y2) ? 'is-ok' : 'is-no' })}
          ${L && !inShaft ? textSvg(450, 240, `elle coupe l’axe hors du puits`, { size: 15, anchor: 'start', cls: 'is-soft' }) : ''}`,
        lines,
      };
    },
  };
}

// ───────────────────────── 'signs': the car park under the ground ─────────────────────────

function signsBench(lab) {
  const F = SIGNS_FRAME;
  const sign = (n) => (n > 0 ? '> 0' : n < 0 ? '< 0' : '');
  return {
    tag: 'Incline la droite',
    first: { a: lab?.a ?? -1, b: lab?.b ?? 8 },
    vars: [
      { id: 'a', before: '$a =$', min: -3, max: 3, digits: 1, size: 4, hook: 'data-pt-lab-x' },
      { id: 'b', before: '$b =$', min: -4, max: 10, size: 3 },
    ],
    cases: [
      { label: '$f(x) = 2x - 3$', set: { a: 2, b: -3 } },
      { label: '$g(x) = -x + 10$', set: { a: -1, b: 10 } },
      { label: 'le piège : où elle coupe le sol', set: { a: -2, b: 6 } },
    ],
    quests: [
      { ask: 'Fais une droite qui descend et qui part sous le sol.', ok: (v) => v.a < 0 && v.b < 0 },
      {
        ask: 'Fais une droite qui monte et qui coupe le sol à 2 s.',
        ok: (v) => v.a > 0 && Math.abs(2 * v.a + v.b) < 1e-9,
      },
    ],
    view: [LAB_BOX.w, LAB_BOX.h],
    drag: {
      b: ([, Y]) => ({ b: clamp(Math.round(F.yAt(Y)), -4, 10) }),
      a: ([X, Y], v) => ({ a: clamp(Math.round(((F.yAt(Y) - v.b) / Math.max(1, F.xAt(X))) * 2) / 2, -3, 3) }),
    },
    draw: (v) => {
      const { a, b } = v;
      // the tilt's grip: on the line, 4 s on, or where it leaves the frame before
      const xg = a === 0 ? 4 : Math.min(4, Math.max(1, ((a > 0 ? F.yMax : F.yMin) - b) / a - 0.3));
      const cut = a !== 0 && b !== 0 ? -b / a : null;
      const cutShown = cut !== null && cut > 0 && cut <= F.xMax;
      const up = a > 0 ? 'elle monte' : a < 0 ? 'elle descend' : 'elle reste au même niveau';
      const where = b > 0 ? 'au-dessus du sol' : b < 0 ? 'sous le sol, au parking' : 'au sol, à l’origine';
      const card = (y, head, sub, cls) =>
        `<rect x="474" y="${y}" width="238" height="86" rx="14" fill="#fff" stroke="#cfd8e8" stroke-width="2"/>${textSvg(490, y + 36, head, { size: 22, anchor: 'start', cls })}${textSvg(490, y + 66, sub, { size: 15, anchor: 'start', cls: 'is-soft' })}`;
      const arrow =
        a === 0
          ? ''
          : `<path d="M 640 ${a > 0 ? 70 : 34} L 680 ${a > 0 ? 34 : 70}" stroke="${BLUE}" stroke-width="5" stroke-linecap="round"/><path d="M 680 ${a > 0 ? 34 : 70} l ${a > 0 ? '-14 2 l 8 8' : '-14 -2 l 8 -8'} z" fill="${BLUE}" stroke="${BLUE}" stroke-width="4" stroke-linejoin="round"/>`;
      return {
        formula: `$f(x) = ${affineOf(a, b)} \\qquad a = ${t(a)} ${sign(a)} \\qquad b = ${t(b)} ${sign(b)}$`,
        svg: `${frame(F, '-sg')}
          ${lineOf(F, a, b, { id: '-sg' })}
          ${cutShown ? `<path d="M ${f2(F.px(cut))} ${F.oy - 10} l 9 10 l -9 10 l -9 -10 z" fill="${ORANGE}"/>${textSvg(f2(F.px(cut)), F.oy - 18, `${s(Math.round(cut * 100) / 100)} s`, { size: 15, cls: 'is-no' })}` : ''}
          ${dot(F, 0, b, AMBER, 9)}${cabin(F, b)}
          ${gripSvg('b', F.ox - 12, F.py(b), 'y')}${gripSvg('a', f2(F.px(xg)), f2(F.py(clamp(a * xg + b, F.yMin, F.yMax))), 'y')}
          ${arrow}
          ${card(18, `a = ${s(a)} ${sign(a).replace('<', '&lt;').replace('>', '&gt;')}`, up, 'is-blue')}
          ${card(120, `b = ${s(b)} ${sign(b).replace('<', '&lt;').replace('>', '&gt;')}`, `départ ${where}`, '')}
          ${cutShown ? card(222, `sol à ${s(Math.round(cut * 100) / 100)} s`, 'ne dit rien du signe de b', 'is-no') : ''}`,
        lines: [
          a === 0
            ? '$a = 0$ : de gauche à droite, elle reste au même niveau.'
            : `$a = ${t(a)} ${sign(a)}$ : de gauche à droite, ${up}.`,
          b === 0
            ? '$b = 0$ : elle part de l’origine.'
            : `$b = ${t(b)} ${sign(b)}$ : elle coupe l’axe des ordonnées ${b > 0 ? 'au-dessus' : 'en dessous'} de l’origine.`,
          ...(cutShown
            ? [
                `Elle coupe le sol à ${s(Math.round(cut * 100) / 100)} s : ce point ne dit rien du signe de $b$, qui se lit à $x = 0$.`,
              ]
            : []),
        ],
      };
    },
  };
}

// ───────────────────────── 'calc': two readings, a by the differences, then b ─────────────────────────

function calcBench(lab) {
  const F = LAB_FRAME;
  const CABINS = { h: { a: lab?.a ?? 2, b: lab?.b ?? 1 }, d: { a: -1, b: 12 } };
  return {
    tag: 'Deux relevés suffisent',
    first: { f: 'h', x1: 2, x2: 6, trap: false },
    vars: [
      { id: 'x1', before: '1ᵉʳ relevé à', after: 's', min: 0, max: 12, size: 2, hook: 'data-pt-lab-x' },
      { id: 'x2', before: '2ᵉ relevé à', after: 's', min: 0, max: 12, size: 2 },
    ],
    cases: [
      { label: 'une cabine qui descend', set: { f: 'd', x1: 3, x2: 8, trap: false } },
      { label: `le piège : $${CABINS.h.a * 2 + CABINS.h.b} \\div 2$`, set: { f: 'h', x1: 2, x2: 6, trap: true } },
    ],
    quests: [
      {
        ask: 'Prends deux relevés à 1 seconde d’écart : la différence des niveaux est $a$.',
        ok: (v) => Math.abs(v.x2 - v.x1) === 1,
      },
      { ask: 'Prends un relevé à 0 s : $b$ se lit sans calcul.', ok: (v) => v.x1 === 0 || v.x2 === 0 },
    ],
    view: [LAB_BOX.w, LAB_BOX.h],
    drag: { r: ([X], v, v0, k) => ({ [`x${k}`]: clamp(Math.round(F.xAt(X)), 0, 12), trap: false }) },
    draw: (v) => {
      const C = CABINS[v.f];
      const f = (x) => C.a * x + C.b;
      const [x1, x2] = [v.x1, v.x2];
      const [y1, y2] = [f(x1), f(x2)];
      const same = x1 === x2;
      const dx = x2 - x1;
      const dy = y2 - y1;
      const a = same ? null : dy / dx;
      const b = same ? null : y1 - a * x1;
      const watch = (k, x) =>
        `<g transform="translate(${F.px(x)} ${F.oy + (k === 1 ? 28 : 40)})"><g class="kb-grip" data-drag="r:${k}"><circle r="22" class="kb-hit"/><circle r="12"/></g><text y="5" text-anchor="middle" font-size="15" font-weight="900" fill="#fff" pointer-events="none">${k}</text></g>`;
      const trapLine =
        v.trap && x1 > 0
          ? `<g clip-path="url(#pt-clip-lab)"><line x1="${F.px(0)}" y1="${F.oy}" x2="${F.px(12)}" y2="${f2(F.py((y1 / x1) * 12))}" stroke="${ORANGE}" stroke-width="3.5" stroke-dasharray="9 6"/></g>${dot(F, 0, 0, ORANGE, 7)}`
          : '';
      const tri = same
        ? ''
        : `<path d="M ${F.px(x1)} ${F.py(y1)} H ${F.px(x2)} V ${F.py(y2)}" fill="none" stroke="#0f7c80" stroke-width="3.5"/>
           ${halo(textSvg((F.px(x1) + F.px(x2)) / 2, F.py(y1) + (dy >= 0 && F.py(y1) + 22 < F.oy - 4 ? 22 : -10), `${dx > 0 ? '+' : '−'}${Math.abs(dx)} s`, { size: 15, cls: '' }))}
           ${halo(textSvg(F.px(x2) + (dx > 0 ? 8 : -8), (F.py(y1) + F.py(y2)) / 2 + 5, `${dy >= 0 ? '+' : '−'}${Math.abs(dy)}`, { size: 15, anchor: dx > 0 ? 'start' : 'end', cls: '' }))}`;
      const back =
        same || x1 === 0
          ? ''
          : `<line x1="${F.px(x1)}" y1="${F.py(y1)}" x2="${F.ox}" y2="${F.py(b)}" stroke="${AMBER}" stroke-width="3" stroke-dasharray="6 5"/>`;
      const fx = `${C.a} \\times ${x1 < 0 ? `(${x1})` : x1}`;
      return {
        formula: same
          ? `$\\text{deux relevés à } ${x1} \\text{ s : } x_2 - x_1 = 0$`
          : `$a = (${y2} - ${y1 < 0 ? `(${y1})` : y1}) \\div (${x2} - ${x1}) = ${t(a)} \\qquad b = ${y1} - ${a < 0 ? `(${t(a)})` : t(a)} \\times ${x1} = ${t(b)}$`,
        tone: v.trap ? 'no' : '',
        svg: `${frame(F, '-lab')}
          ${same ? '' : lineOf(F, a, b, { stroke: '#9fb4ef', width: 3, id: '-lab' })}${trapLine}${tri}${back}
          ${same ? '' : `${dot(F, 0, b, AMBER, 8)}${cabin(F, b)}`}
          <line x1="${F.px(x1)}" y1="${F.oy}" x2="${F.px(x1)}" y2="${F.py(y1)}" class="pt-guide"/><line x1="${F.px(x2)}" y1="${F.oy}" x2="${F.px(x2)}" y2="${F.py(y2)}" class="pt-guide"/>
          ${dot(F, x1, y1, '#f2b84b', 8)}${dot(F, x2, y2, '#f2b84b', 8)}
          ${watch(1, x1)}${watch(2, x2)}
          <rect x="452" y="40" width="250" height="${v.trap ? 170 : 112}" rx="14" fill="#fff" stroke="#cfd8e8" stroke-width="2"/>
          ${textSvg(470, 70, 'le carnet du monte-charge', { size: 15, anchor: 'start', cls: 'is-soft' })}
          ${textSvg(470, 104, `à ${x1} s : niveau ${s(y1)}`, { size: 18, anchor: 'start', cls: '' })}
          ${textSvg(470, 134, `à ${x2} s : niveau ${s(y2)}`, { size: 18, anchor: 'start', cls: '' })}
          ${v.trap ? `${textSvg(470, 170, `${s(y1)} ÷ ${x1} = ${s(Math.round((y1 / x1) * 100) / 100)} :`, { size: 16, anchor: 'start', cls: 'is-no' })}${textSvg(470, 194, 'une droite qui part du sol', { size: 16, anchor: 'start', cls: 'is-no' })}` : ''}`,
        lines: same
          ? ['Deux relevés au même moment : aucune différence de durée, on ne peut pas diviser par 0.']
          : [
              dx > 0
                ? `En $${x2} - ${x1} = ${dx}$ s, la cabine ${dy >= 0 ? 'a monté' : 'est descendue'} de $${Math.abs(dy)}$ niveau${Math.abs(dy) > 1 ? 'x' : ''} : $a = ${t(a)}$.`
                : `Dans le même ordre : $${y2} - ${y1 < 0 ? `(${y1})` : y1} = ${dy}$ et $${x2} - ${x1} = ${dx}$, donc $a = ${t(a)}$.`,
              x1 === 0
                ? `Le relevé à 0 s donne le départ : $b = ${y1}$.`
                : `À ${x1} s, $a$ a apporté $${fx} = ${t(a * x1)}$ niveaux : $b = ${t(b)}$, donc $h(x) = ${affineOf(a, b)}$.`,
              ...(v.trap
                ? [
                    `$${y1} \\div ${x1}$ supposerait que la cabine partait du sol : la droite orange manque le relevé de ${x2} s.`,
                  ]
                : []),
            ],
      };
    },
  };
}

const BENCHES = { lift: liftBench, line: lineBench, signs: signsBench, calc: calcBench };

/** The bench of a window, as data (PURE): `kit2d/bench.js` mounts it. */
export const benchOf = (lab = {}) => {
  const kind = BENCHES[lab.kind] ? lab.kind : 'line';
  return { prefix: 'pt', kind, ...BENCHES[kind](lab) };
};
export const labOf = (box, lab, key, kit) => bench(box, benchOf(lab), kit);
