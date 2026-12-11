/**
 * « LIGNE EXPRESS » — THE BENCHES OF THE LESSON'S WINDOWS, « 📘 Fiche » (GAME_WORLD.md « Ligne Express »). Owner,
 * 2026-12-06: the windows that structure the lesson's ideas are very important — richer, open whenever he wants; owner,
 * 2026-12-11: the manipulation has more space and is more powerful, he tests the rule while he reads it or hears it.
 * The window itself is kit2d's (`kit2d/fiche.js`), the bench's frame too (`kit2d/bench.js`); here, one bench per window,
 * chosen by the window's `lab.kind`:
 *   machine     a battery filled minute after minute: a cells a minute, x minutes — and the cells that were already there
 *   line        the GPS graph: his ruler goes from (0 ; départ) to the point he places; does it draw d(x) = ax?
 *   ratio       x seconds, all alike, stretched like an accordion until the last one touches the meeting point
 *   situations  a starting amount, then x equal blocks: the same object is proportional, or is not
 * A bench only shows: it never marks him.
 */
import { bench, clamp, gripSvg, textSvg } from '../kit2d/bench';
import { rider } from '../kit2d/rideArt';
import { fr } from './rules';

const VIEW = [720, 370];
const BLUE = '#3b6cf6';
const PALE = '#dfe6f5';
const ORANGE = '#d9730d';

/** A number inside a formula: « 2{,}5 », « 1\,200 », « ≈ » is the caller's (PURE). */
export const texN = (n, digits = 2) =>
  fr(n, digits)
    .replace(',', '{,}')
    .replace(/[\s  ]/g, '\\,')
    .replace('−', '-');
const same = (p, q) => Math.abs(p - q) < 1e-9;
/** « = 7 » or « ≈ 5,71 » (PURE). */
export const isOrAbout = (n, digits = 2) =>
  `${same(Math.round(n * 10 ** digits), n * 10 ** digits) ? '=' : '\\approx'} ${texN(n, digits)}`;
/** « 4x », « x », « 0x » and what is added: the writing of x ↦ ax + b (PURE). */
export const ruleTex = (a, b = 0) => `${a === 1 ? '' : texN(a)}x${b ? ` + ${texN(b)}` : ''}`;
const many = (n, word) => `${fr(n)} ${word}${n >= 2 && word.length > 2 ? 's' : ''}`;

// ───────────────────────── 1. the battery: a cells a minute ─────────────────────────

/** The longest charge: 20 minutes, and never more than the 100 cells of a battery (PURE). */
export const longest = ({ a, b }) => Math.min(20, Math.floor((100 - b) / Math.max(1, a)));

function machineBench({ plus = 4 } = {}) {
  const [X0, FLOOR, CW, RH, MAX] = [104, 219, 27, 23, 8];
  const cell = (x, row, fill, stroke) =>
    `<rect x="${x + 1.5}" y="${FLOOR - (row + 1) * RH + 1.5}" width="${CW - 3}" height="${RH - 3}" rx="5" fill="${fill}" stroke="${stroke}" stroke-width="1.5"/>`;
  const height = (y) => clamp(Math.round((FLOOR - y) / RH), 0, MAX);
  return {
    tag: 'Charge la batterie : tire les poignées',
    first: { a: 4, b: 0, x: 3, tried: [] },
    vars: [
      { id: 'a', before: 'chaque minute :', after: 'cases', min: 0, max: MAX, size: 1 },
      { id: 'b', before: 'déjà là :', after: 'cases', min: 0, max: MAX, size: 1 },
      { id: 'x', before: '$x =$', after: 'minutes', min: 0, max: longest, size: 2 },
    ],
    cases: [
      { label: '$5x$', set: { a: 5, b: 0, x: 4 } },
      { label: `le piège : $4x + ${plus}$`, set: { a: 4, b: plus, x: 0 } },
    ],
    quests: [
      { ask: 'Garde $f(x) = 4x$ et trouve la durée qui donne 60 cases.', ok: (v) => v.a === 4 && !v.b && v.x === 15 },
      { ask: 'Fabrique une fonction qui n’est pas linéaire.', ok: (v) => v.b > 0 },
    ],
    // his tries on this function: the images he has read, kept side by side
    settle: (v) => {
      const of = `${v.a}-${v.b}`;
      const x = clamp(v.x, 0, longest(v));
      const tried = v.of === of ? v.tried : [];
      return { of, x, tried: [...tried.filter((t) => t !== x), x].slice(-8) };
    },
    view: VIEW,
    drag: {
      a: ([, y]) => ({ a: height(y) }),
      b: ([, y]) => ({ b: height(y) }),
      x: ([x], v) => ({ x: clamp(Math.round((x - X0) / CW), 0, longest(v)) }),
    },
    press: { x: (v, x) => ({ x: Number(x) }) },
    draw: (v) => {
      const x = Math.min(v.x, longest(v));
      const y = v.a * x + v.b;
      const right = X0 + x * CW;
      const tries = [...v.tried].sort((p, q) => p - q);
      const col = (i) => 148 + i * 68;
      const changes = new Set(tries.filter((t) => t > 0).map((t) => fr((v.a * t + v.b) / t))).size > 1;
      return {
        formula: `$f(x) = ${ruleTex(v.a, v.b)} \\qquad f(${x}) = ${v.a} \\times ${x}${v.b ? ` + ${v.b}` : ''} = ${y}$`,
        tone: v.b ? 'no' : 'ok',
        svg: `<rect x="${X0 - 4}" y="${FLOOR - MAX * RH - 4}" width="${20 * CW + 8}" height="${MAX * RH + 8}" rx="12" fill="#fff" stroke="#c9d3ea" stroke-width="3"/>
          ${Array.from({ length: x * v.a }, (_, i) => cell(X0 + Math.floor(i / v.a) * CW, i % v.a, Math.floor(i / v.a) % 2 ? '#6f95fb' : BLUE, '#fff')).join('')}
          ${Array.from({ length: v.b }, (_, i) => cell(52, i, '#ffd9b0', ORANGE)).join('')}
          <line x1="46" y1="${FLOOR + 2}" x2="86" y2="${FLOOR + 2}" stroke="#9aa8c7" stroke-width="3"/>
          ${textSvg(48, FLOOR + 53, 'déjà là', { size: 15, cls: v.b ? 'is-no' : 'is-soft' })}
          ${gripSvg('b', 24, FLOOR - v.b * RH, 'y')}
          <line x1="${X0}" y1="${FLOOR - v.a * RH}" x2="678" y2="${FLOOR - v.a * RH}" stroke="${BLUE}" stroke-width="2" stroke-dasharray="6 5"/>${gripSvg('a', 686, FLOOR - v.a * RH, 'y')}
          <line x1="${X0}" y1="${FLOOR + 22}" x2="${X0 + 20 * CW}" y2="${FLOOR + 22}" stroke="${PALE}" stroke-width="8" stroke-linecap="round"/><line x1="${X0}" y1="${FLOOR + 22}" x2="${right}" y2="${FLOOR + 22}" stroke="${BLUE}" stroke-width="8" stroke-linecap="round"/>
          ${[0, 5, 10, 15, 20].map((t) => textSvg(X0 + t * CW, FLOOR + 53, t, { size: 15, cls: 'is-soft' })).join('')}
          ${textSvg(686, FLOOR + 53, 'min', { size: 15, cls: 'is-soft' })}${gripSvg('x', right, FLOOR + 22)}
          ${['x', 'f(x)', 'f(x) ÷ x'].map((t, i) => textSvg(104, 297 + i * 26, t, { size: 17, anchor: 'end', cls: 'is-soft' })).join('')}
          <line x1="20" y1="304" x2="700" y2="304" stroke="${PALE}" stroke-width="2"/><line x1="20" y1="330" x2="700" y2="330" stroke="${PALE}" stroke-width="2"/>
          ${tries
            .map(
              (t, i) =>
                `<g data-press="x:${t}"><rect x="${col(i) - 31}" y="277" width="62" height="82" rx="9" fill="${t === x ? '#dfe8ff' : 'transparent'}"/>${textSvg(col(i), 297, t, { size: 17 })}${textSvg(col(i), 323, v.a * t + v.b, { size: 17, cls: t === 0 ? (v.b ? 'is-no' : 'is-ok') : '' })}${textSvg(col(i), 349, t ? fr((v.a * t + v.b) / t) : '—', { size: 17, cls: v.b ? 'is-no' : 'is-ok' })}</g>`,
            )
            .join('')}`,
        lines: v.b
          ? [
              `$f(0) = ${v.b}$, pas 0 : $f$ n’est pas linéaire.`,
              changes
                ? 'Dans ton tableau, $f(x) \\div x$ change d’une durée à l’autre.'
                : 'Essaie plusieurs durées : regarde $f(x) \\div x$ dans ton tableau.',
            ]
          : [
              '$f(0) = 0$ : on multiplie, et rien d’autre. $f$ est linéaire.',
              `Dans ton tableau, $f(x) \\div x = ${v.a}$ à chaque fois : c’est le coefficient.`,
            ],
      };
    },
  };
}

// ───────────────────────── 2. the GPS: his ruler on the graph ─────────────────────────

/** Does the ruler from (0 ; r) to (x ; y) draw the line of d(x) = ax? (PURE) */
export const ruled = ({ a, r, x, y }) => r === 0 && same(y, a * x);

function lineBench() {
  // ONE unit for both axes (owner, 2026-12-08): 33 px for a second, 33 px for a metre
  const [U, OX, OY, XM, YM] = [33, 46, 336, 18, 9];
  const px = (x) => OX + x * U;
  const py = (y) => OY - y * U;
  const half = (n) => Math.round(n * 2) / 2;
  /** The straight line from (0 ; r) through (x ; y), cut at the frame. */
  const ray = (r, x, y) => {
    const s = (y - r) / x;
    let xe = XM;
    if (r + s * xe > YM) xe = (YM - r) / s;
    if (r + s * xe < 0) xe = -r / s;
    return `x1="${px(0)}" y1="${py(r)}" x2="${px(xe)}" y2="${py(r + s * xe)}"`;
  };
  return {
    tag: 'Place ton point, pose la règle',
    first: { a: 2, r: 0, x: 4, y: 3, dots: false },
    vars: [
      { id: 'a', before: '$d(x) =$', after: '$x$', min: 0, max: YM, digits: 1, size: 3 },
      { id: 'r', before: 'règle : de $(0\\,;$', after: '$)$', min: 0, max: YM, digits: 1, size: 3 },
      { id: 'x', before: 'à $($', min: 1, max: XM, size: 2 },
      { id: 'y', before: '$;$', after: '$)$', min: 0, max: YM, digits: 1, size: 3 },
    ],
    cases: [
      { label: '$0{,}5x$', set: { a: 0.5, r: 0, x: 6, y: 5, dots: false } },
      { label: 'le piège : sans l’origine', set: { a: 2, r: 3, x: 3, y: 6, dots: true } },
    ],
    quests: [
      { ask: 'Trace la droite qui représente $d(x) = 2x$.', ok: (v) => v.a === 2 && ruled(v) },
      { ask: 'Choisis une autre fonction linéaire et trace sa droite.', ok: (v) => v.a !== 2 && ruled(v) },
    ],
    settle: (v) => ({ dots: v.dots || ruled(v) }),
    view: VIEW,
    drag: {
      m: ([x, y]) => ({
        x: clamp(Math.round((x - OX) / U), 1, XM),
        y: clamp(half((OY - y) / U), 0, YM),
        dots: false,
      }),
      r: ([, y]) => ({ r: clamp(half((OY - y) / U), 0, YM) }),
    },
    draw: (v) => {
      const ok = ruled(v);
      const want = v.a * v.x;
      const onIt = same(v.y, want);
      const color = ok ? '#14763f' : ORANGE;
      const known = Array.from({ length: XM + 1 }, (_, x) => [x, v.a * x]).filter(([, y]) => y <= YM);
      // its name stands where the ruler does not pass: under it on the right, or on its left at the edge
      const [nx, ny, anchor] = v.x > XM - 3 ? [-34, v.y < 1.5 ? -14 : -4, 'end'] : [20, v.y < 1.5 ? -20 : 34, 'start'];
      return {
        formula: `$d(${v.x}) = ${texN(v.a)} \\times ${v.x} = ${texN(want)}$`,
        tone: ok ? 'ok' : 'no',
        svg: `${Array.from({ length: XM + 1 }, (_, i) => `<line x1="${px(i)}" y1="${py(0)}" x2="${px(i)}" y2="${py(YM)}" stroke="#e3e9f6" stroke-width="1.5"/>`).join('')}
          ${Array.from({ length: YM + 1 }, (_, i) => `<line x1="${px(0)}" y1="${py(i)}" x2="${px(XM)}" y2="${py(i)}" stroke="#e3e9f6" stroke-width="1.5"/>${i ? textSvg(px(0) - 21, py(i) + 5, i, { size: 14, anchor: 'end', cls: 'is-soft' }) : ''}`).join('')}
          ${Array.from({ length: XM / 2 }, (_, i) => textSvg(px(2 * i + 2), py(0) + 20, 2 * i + 2, { size: 14, cls: 'is-soft' })).join('')}
          <path d="M ${px(0)} ${py(YM) - 8} V ${py(0)} H ${px(XM) + 12}" fill="none" stroke="#16203d" stroke-width="3"/>
          ${textSvg(px(0) - 21, py(0) + 20, 0, { size: 14, anchor: 'end', cls: 'is-soft' })}
          ${textSvg(px(0) + 10, 16, 'distance (m)', { size: 14, anchor: 'start', cls: 'is-soft' })}${textSvg(718, py(0) + 20, 'temps (s)', { size: 14, anchor: 'end', cls: 'is-soft' })}
          <line ${ray(v.r, v.x, v.y)} stroke="${color}" stroke-width="5" stroke-linecap="round"/>
          ${v.dots ? known.map(([x, y]) => `<circle cx="${px(x)}" cy="${py(y)}" r="6.5" fill="#fff" stroke="${BLUE}" stroke-width="3"/>`).join('') : ''}
          ${v.r ? `<line x1="${px(0)}" y1="${py(0)}" x2="${px(0)}" y2="${py(v.r)}" stroke="${ORANGE}" stroke-width="5" stroke-dasharray="7 5"/><circle cx="${px(0)}" cy="${py(0)}" r="8" fill="${ORANGE}"/>` : ''}
          ${gripSvg('r', px(0), py(v.r), 'y')}${gripSvg('m', px(v.x), py(v.y), 'xy')}
          ${textSvg(px(v.x) + nx, py(v.y) + ny, `(${v.x} ; ${fr(v.y)})`, { size: 17, anchor, cls: onIt ? 'is-ok' : 'is-no' })}`,
        lines: ok
          ? [
              `Ta règle passe par l’origine et par $(${v.x}\\,;${texN(v.y)})$ : c’est la droite de $d$.`,
              'Tous les points calculés (en bleu) sont dessus.',
            ]
          : [
              onIt
                ? `$d(${v.x}) = ${texN(want)}$ : ton point est bien placé.`
                : `$d(${v.x})$ vaut $${texN(want)}$, et ton point est à la hauteur $${texN(v.y)}$.`,
              v.r
                ? `$d(0) = 0$, mais la règle part de $(0\\,;${texN(v.r)})$ : elle manque l’origine.`
                : 'La règle passe par l’origine : c’est déjà un point de la droite.',
            ],
      };
    },
  };
}

// ───────────────────────── 3. the meeting point: x equal seconds ─────────────────────────

function ratioBench() {
  const [X0, ROAD] = [30, 176];
  const END = 610; // where the meeting point stands
  const metre = (v) => (END - X0) / v.y;
  return {
    tag: 'Étire les secondes jusqu’au rendez-vous',
    first: { x: 36, y: 252, a: 4 },
    vars: [
      { id: 'y', before: 'rendez-vous à', after: 'm,', min: 1, max: 999, size: 3 },
      { id: 'x', before: 'au bout de', after: 's', min: 1, max: 60, size: 2 },
      { id: 'a', before: 'à', after: 'm par seconde', min: 0, max: 999, digits: 2, size: 6 },
    ],
    cases: [
      { label: '5 s, 40 m', set: { x: 5, y: 40, a: 5 } },
      { label: 'le piège : $252 - 36$', set: { x: 36, y: 252, a: 216 } },
      { label: 'le piège : $36 \\div 252$', set: { x: 36, y: 252, a: 0.14 } },
    ],
    quests: [
      { ask: 'Trouve la vitesse qui amène au rendez-vous.', ok: (v) => same(v.a * v.x, v.y) },
      {
        ask: 'Un autre rendez-vous : 40 m au bout de 5 s. Quel coefficient ?',
        ok: (v) => v.x === 5 && v.y === 40 && same(v.a * v.x, v.y),
      },
    ],
    view: VIEW,
    drag: {
      a: ([x], v) => {
        const m = Math.max(0, (x - X0) / metre(v));
        // close to the meeting point, the last second touches it
        return { a: Math.abs(m - v.y) * metre(v) < 7 ? v.y / v.x : Math.round((m / v.x) * 10) / 10 };
      },
    },
    press: { divide: (v) => ({ a: v.y / v.x }) },
    draw: (v) => {
      const k = metre(v);
      const at = v.a * v.x;
      const there = same(at, v.y);
      const out = X0 + at * k > 700;
      const xe = Math.min(700, X0 + at * k);
      const step = v.a * k;
      const shown = step < 2 ? 1 : Math.min(v.x, Math.ceil((700 - X0) / step));
      const bike = clamp(xe, 60, 660);
      const c = (x, y, w, t, cls = '') =>
        `<rect x="${x}" y="${y}" width="${w}" height="34" rx="8" fill="#fff" stroke="#c9d3ea" stroke-width="2"/>${textSvg(x + w / 2, y + 23, t, { size: 18, cls })}`;
      return {
        formula: there
          ? `$a = ${v.y} \\div ${v.x} ${isOrAbout(v.a)}$`
          : `$a \\times ${v.x} = ${v.y}$ ?$\\qquad ${isOrAbout(v.a).startsWith('=') ? texN(v.a) : `(${isOrAbout(v.a)})`} \\times ${v.x} ${isOrAbout(at)}$`,
        tone: there ? 'ok' : 'no',
        svg: `<rect x="0" y="${ROAD - 18}" width="720" height="64" fill="#e6eaf4"/><line x1="0" y1="${ROAD + 38}" x2="720" y2="${ROAD + 38}" stroke="#fff" stroke-width="3" stroke-dasharray="22 16"/>
          <g transform="translate(${END} ${ROAD - 18})"><path d="M0 0 V-112" stroke="#16203d" stroke-width="4"/><path d="M0 -112 h56 l-12 15 l12 15 h-56 z" fill="${there ? '#58b27c' : '#f2b84b'}" stroke="#16203d" stroke-width="3" stroke-linejoin="round"/></g>
          ${textSvg(END + 2, ROAD - 140, `${v.y} m`, { size: 17, anchor: 'start' })}
          <g transform="translate(${bike - 22} ${ROAD - 18}) scale(.72)">${rider('velo', BLUE)}</g>
          ${
            step < 2
              ? `<rect x="${X0}" y="${ROAD - 12}" width="${Math.max(2, xe - X0)}" height="36" rx="3" fill="${BLUE}"/>`
              : Array.from({ length: shown }, (_, i) => {
                  const x = X0 + i * step;
                  return `<rect x="${x}" y="${ROAD - 12}" width="${Math.min(step, 712 - x)}" height="36" rx="${Math.min(5, step / 3)}" fill="${i % 2 ? '#8fabfb' : BLUE}" stroke="#fff" stroke-width="${step > 8 ? 1.5 : 0.5}"/>${step >= 46 && x + step < 700 ? textSvg(x + step / 2, ROAD + 12, fr(v.a), { size: 16, cls: i % 2 ? '' : 'is-white' }) : ''}`;
                }).join('')
          }
          <line x1="${END}" y1="${ROAD - 18}" x2="${END}" y2="${ROAD + 46}" stroke="#16203d" stroke-width="4" stroke-dasharray="6 4"/>
          ${gripSvg('a', xe, ROAD + 6)}
          ${textSvg(X0, ROAD + 72, `${many(v.x, 'seconde')} de ${fr(v.a)} m, ${same(at, Math.round(at * 100) / 100) ? '' : 'environ '}${fr(at)} m en tout${out ? ' : bien trop loin !' : ''}`, { anchor: 'start', size: 17, cls: there ? 'is-ok' : 'is-no' })}
          ${textSvg(150, 296, 'temps (s)', { anchor: 'end', size: 16, cls: 'is-soft' })}${textSvg(150, 340, 'distance (m)', { anchor: 'end', size: 16, cls: 'is-soft' })}
          ${c(166, 272, 76, '1')}${c(166, 316, 76, fr(v.a), there ? 'is-ok' : 'is-no')}${c(330, 272, 88, fr(v.x))}${c(330, 316, 88, fr(v.y))}
          <path d="M 324 289 H 252 M 262 283 L 252 289 L 262 295 M 324 333 H 252 M 262 327 L 252 333 L 262 339" fill="none" stroke="${BLUE}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
          ${textSvg(288, 316, `÷ ${v.x}`, { size: 17, cls: 'is-blue' })}
          ${there ? textSvg(450, 318, `une seconde : ${same(v.a, Math.round(v.a * 100) / 100) ? '' : 'environ '}${fr(v.a)} m`, { anchor: 'start', size: 18, cls: 'is-ok' }) : `<g data-press="divide" transform="translate(448 290)"><rect width="254" height="44" rx="12" fill="${BLUE}"/>${textSvg(127, 29, `Partager ${v.y} m en ${v.x}`, { size: 17, cls: 'is-white' })}</g>`}`,
        lines: there
          ? [
              `On partage l’image par le nombre : $a = f(${v.x}) \\div ${v.x} ${isOrAbout(v.a)}$.`,
              same(v.a, Math.round(v.a * 100) / 100)
                ? `On vérifie : $${texN(v.a)} \\times ${v.x} = ${v.y}$. Donc $f(x) = ${ruleTex(v.a)}$.`
                : `Sa valeur exacte est le quotient $${v.y} \\div ${v.x}$.`,
            ]
          : [
              at < v.y
                ? `Au bout de ${many(v.x, 'seconde')}, le vélo n’a pas atteint le rendez-vous : il manque ${fr(v.y - at)} m.`
                : `Au bout de ${many(v.x, 'seconde')}, le vélo a dépassé le rendez-vous de ${fr(at - v.y)} m.`,
            ],
      };
    },
  };
}

// ───────────────────────── 4. a starting amount, then equal blocks ─────────────────────────

/** The four situations of the evening: what is there at 0 (`of`), what one more unit brings, how each is named. */
const SITES = {
  farine: { f: 'm', x: 'louche', unit: 'g', per: 40, start: 0, b: 250, what: 'le bol', one: 'Une louche de plus' },
  taxi: { f: 'p', x: 'km', unit: '€', per: 2, start: 3, b: 3, what: 'la prise en charge', one: 'Un kilomètre de plus' },
  velo: {
    f: 'd',
    x: 'seconde',
    unit: 'm',
    per: 6,
    start: 0,
    b: 30,
    what: 'l’avance au départ',
    one: 'Une seconde de plus',
  },
};
const siteArt = {
  farine: (v) => {
    const h = v.x ? 10 + Math.min(44, v.x * 2.4) : 0;
    const half = 22 + h * 1.15;
    const heap = v.start
      ? `M${-half} ${-8 - h} Q0 ${-22 - h} ${half} ${-8 - h} Q${half * 0.7} -6 0 -6 Q${-half * 0.7} -6 ${-half} ${-8 - h} Z`
      : `M${-30 - h} -2 Q${-14 - h * 0.3} ${-14 - h} 0 ${-16 - h} Q${14 + h * 0.3} ${-14 - h} ${30 + h} -2 Z`;
    return `<g transform="translate(150 136)">
      ${v.start ? '<path d="M-88 -72 Q-80 -3 0 -3 Q80 -3 88 -72 Z" fill="#dfe9ff" stroke="#16203d" stroke-width="3.5"/>' : ''}
      ${v.x ? `<path d="${heap}" fill="#fff6e0" stroke="#d3bf93" stroke-width="2.5"/>` : ''}
      ${v.start ? '<path d="M-94 -72 h188" stroke="#16203d" stroke-width="5" stroke-linecap="round"/>' : ''}
      <rect x="-112" y="0" width="224" height="12" rx="5" fill="#c7cede" stroke="#16203d" stroke-width="3"/><rect x="-96" y="12" width="192" height="26" rx="8" fill="#fff" stroke="#16203d" stroke-width="3"/></g>`;
  },
  taxi: () =>
    `<g transform="translate(150 152)"><rect x="-130" y="20" width="260" height="8" rx="4" fill="#d6dbea"/><path d="M-100 8 V-20 Q-100 -34 -84 -36 L-58 -40 L-34 -72 H34 L60 -40 L88 -34 Q104 -30 104 -14 V8 Z" fill="#ffd25e" stroke="#16203d" stroke-width="3.5" stroke-linejoin="round"/><path d="M-44 -40 L-28 -64 H-3 V-40 Z M5 -40 V-64 H28 L46 -40 Z" fill="#eaf2ff" stroke="#16203d" stroke-width="2.5"/><rect x="-22" y="-86" width="44" height="14" rx="4" fill="#fff" stroke="#16203d" stroke-width="2.5"/>${textSvg(0, -74, 'TAXI', { size: 13 })}<circle cx="-56" cy="8" r="17" fill="#16203d"/><circle cx="-56" cy="8" r="7" fill="#dfe6f5"/><circle cx="60" cy="8" r="17" fill="#16203d"/><circle cx="60" cy="8" r="7" fill="#dfe6f5"/></g>`,
  velo: () =>
    `<rect x="20" y="172" width="260" height="8" rx="4" fill="#d6dbea"/><g transform="translate(146 172) scale(1.15)">${rider('velo', BLUE)}</g>`,
};

function situationsBench() {
  const [X0, LONG, BAR] = [34, 640, 246];
  const XMAX = 20;
  const scale = (v) => LONG / Math.max(1, v.start + v.per * XMAX);
  const units = (n, s) => (s.x.length > 2 ? many(n, s.x) : `${fr(n)} ${s.x}`);
  return {
    tag: 'Ajoute, retire : regarde le départ',
    first: { site: 'farine', per: 40, start: 0, x: 3 },
    vars: [
      { id: 'x', before: '$x =$', min: 0, max: XMAX, size: 2 },
      { id: 'per', before: 'chaque unité ajoute', min: 1, max: 99, size: 2 },
      { id: 'start', before: 'au départ', min: 0, max: 999, size: 3 },
    ],
    cases: [
      { label: 'le piège : le bol', set: { site: 'farine', per: 40, start: 250, x: 3 } },
      { label: 'le taxi', set: { site: 'taxi', per: 2, start: 3, x: 4 } },
      { label: 'le vélo', set: { site: 'velo', per: 6, start: 0, x: 4 } },
      { label: 'la farine', set: { site: 'farine', per: 40, start: 0, x: 3 } },
    ],
    quests: [
      {
        ask: 'Sans le bol, verse 520 g de farine.',
        ok: (v) => v.site === 'farine' && v.per === 40 && !v.start && v.x === 13,
      },
      { ask: 'Montre une situation qui n’est pas proportionnelle.', ok: (v) => v.start > 0 && v.x > 0 },
    ],
    view: VIEW,
    drag: {
      x: ([x], v) => ({ x: clamp(Math.round(((x - X0) / scale(v) - v.start) / v.per), 0, XMAX) }),
    },
    press: {
      more: (v) => ({ x: Math.min(XMAX, v.x + 1) }),
      twice: (v) => ({ x: Math.min(XMAX, v.x * 2) }),
      start: (v) => ({ start: v.start ? 0 : SITES[v.site].b }),
    },
    draw: (v) => {
      const s = SITES[v.site];
      const k = scale(v);
      const total = v.start + v.per * v.x;
      const [b0, w] = [X0 + v.start * k, v.per * k];
      const key = (id, y, label, off = false) =>
        `<g ${off ? '' : `data-press="${id}"`} transform="translate(464 ${y})" opacity="${off ? 0.4 : 1}"><rect width="236" height="40" rx="12" fill="#fff" stroke="${BLUE}" stroke-width="2"/>${textSvg(118, 26, label, { size: 16, cls: 'is-blue' })}</g>`;
      const half = v.x > 0 && v.x * 2 <= XMAX;
      return {
        formula: `$${s.f}(x) = ${ruleTex(v.per, v.start)} \\qquad ${s.f}(${v.x}) = ${texN(total)}$`,
        tone: v.start ? 'no' : 'ok',
        svg: `${siteArt[v.site](v)}
          <g data-press="start"><rect x="40" y="20" width="220" height="${v.site === 'velo' ? 152 : 118}" fill="transparent"/></g>
          <rect x="300" y="66" width="140" height="62" rx="12" fill="#16203d"/>${textSvg(370, 107, `${fr(total)} ${s.unit}`, { size: 27, cls: 'is-white' })}
          ${key('more', 18, s.one, v.x >= XMAX)}${key('twice', 66, 'Deux fois plus', !half)}${key('start', 114, `${v.start ? 'Enlever' : 'Ajouter'} ${s.what}`)}
          ${[0, 5, 10, 15, 20].map((n) => `<line x1="${b0 + n * w}" y1="${BAR - 10}" x2="${b0 + n * w}" y2="${BAR}" stroke="#5b6588" stroke-width="2"/>${textSvg(b0 + n * w, BAR - 16, n === 20 ? '20' : n, { size: 15, cls: 'is-soft' })}`).join('')}
          ${textSvg(X0, BAR - 38, s.x.length > 2 ? `${s.x}s` : s.x, { anchor: 'start', size: 15, cls: 'is-soft' })}
          <rect x="${X0}" y="${BAR}" width="${LONG}" height="46" rx="6" fill="#eef2fb"/>
          ${v.start ? `<rect x="${X0}" y="${BAR}" width="${v.start * k}" height="46" rx="4" fill="#ffd9b0" stroke="${ORANGE}" stroke-width="2.5"/>${v.start * k > 60 ? textSvg(X0 + (v.start * k) / 2, BAR + 29, `${fr(v.start)} ${s.unit}`, { size: 16, cls: 'is-no' }) : ''}` : ''}
          ${w < 2 ? `<rect x="${b0}" y="${BAR}" width="${v.x * w}" height="46" fill="${BLUE}"/>` : Array.from({ length: v.x }, (_, i) => `<rect x="${b0 + i * w}" y="${BAR}" width="${w}" height="46" rx="4" fill="${i % 2 ? '#8fabfb' : BLUE}" stroke="#fff" stroke-width="1.5"/>${w >= 24 ? textSvg(b0 + (i + 0.5) * w, BAR + 28, v.per, { size: 14, cls: i % 2 ? '' : 'is-white' }) : ''}`).join('')}
          <line x1="${X0}" y1="${BAR + 46}" x2="${X0 + LONG + 10}" y2="${BAR + 46}" stroke="#16203d" stroke-width="3"/>
          ${textSvg(X0, BAR + 68, `0 ${s.unit}`, { size: 15, cls: 'is-soft' })}
          ${gripSvg('x', X0 + total * k, BAR + 46)}
          ${total * k > 70 ? textSvg(clamp(X0 + total * k, 80, 640), BAR + 88, `${fr(total)} ${s.unit}`, { size: 18, cls: 'is-blue' }) : ''}`,
        lines: v.start
          ? [
              `$x = 0$ donne déjà ${fr(v.start)} ${s.unit} (${s.what}) : ce n’est pas proportionnel.`,
              v.x
                ? `${units(v.x, s)} : ${fr(total)} ${s.unit}. Le double, ${units(2 * v.x, s)} : ${fr(v.start + 2 * v.x * v.per)} ${s.unit}, pas ${fr(2 * total)} ${s.unit}.`
                : 'Une grandeur proportionnelle partirait de 0.',
            ]
          : [
              `$x = 0$ donne 0 ${s.unit}, et chaque unité ajoute ${v.per} ${s.unit} : c’est proportionnel.`,
              v.x
                ? `$${ruleTex(v.per)} = ${texN(total)}$, donc $x = ${texN(total)} \\div ${v.per} = ${v.x}$.`
                : 'Ajoute une unité : elle donne le coefficient.',
            ],
      };
    },
  };
}

/** French typography outside the formulas: a no-break space before « : ; ! ? » and inside « » (PURE). */
export const nb = (s) =>
  typeof s === 'string'
    ? s
        .split(/(\$[^$]*\$)/)
        .map((p, i) => (i % 2 ? p : p.replace(/ ([:;!?»])/g, '\u00a0$1').replace(/« /g, '«\u00a0')))
        .join('')
    : s;
/** A bench whose every sentence (tag, cases, challenges, fields, lines) is written with French typography (PURE). */
const french = (spec) => ({
  ...spec,
  tag: nb(spec.tag),
  cases: spec.cases?.map((c) => ({ ...c, label: nb(c.label) })),
  quests: spec.quests?.map((q) => ({ ...q, ask: nb(q.ask) })),
  vars: spec.vars?.map((f) => ({
    ...f,
    before: nb(f.before),
    after: typeof f.after === 'function' ? (v) => nb(f.after(v)) : nb(f.after),
  })),
  draw: (v) => {
    const d = spec.draw(v);
    return { ...d, lines: d.lines?.map(nb) };
  },
});

const BENCHES = { machine: machineBench, line: lineBench, ratio: ratioBench, situations: situationsBench };

/** The bench of a window, as data (PURE): `kit2d/bench.js` mounts it. */
export const benchOf = (lab = {}) => french({ prefix: 'lx', kind: lab.kind, ...BENCHES[lab.kind](lab) });
/** The runner's `spec.labOf`. */
export const labOf = (box, lab, key, kit) => bench(box, benchOf(lab), kit);
