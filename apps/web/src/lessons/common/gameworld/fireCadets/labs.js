/**
 * « Les jeunes sapeurs-pompiers » — the BENCHES of the fiche's windows (kit2d/bench.js, mounted by kit2d/fiche.js ›
 * `labOf(box, lab, key, kit)`): the story's own things moved by hand. The window's `lab` carries its kind (`{ kind,
 * first }`, the story's): 'composee' — a measure (the ladder's metres, the lance's litres, the sand's kilograms) cut in
 * as many equal pieces as units, ONE piece dragged by its top; 'mesure' — the pump's slices of a minute laid along the
 * litres, a volume found (×) or a duration (÷); 'unites' — two number magnets with their unit cards, the operation,
 * the card flipped, the units simplified. A bench only shows: it never marks him.
 */
import { bench, clamp, gripSvg, textSvg } from '../kit2d/bench';
import { kindOf, round, texN, txtN, unitDiv, unitMul, unitOf, unitTex, unitText } from './field';

const VIEW = [720, 370];
const BLUE = '#3b6cf6';
const ORANGE = '#f08a24';
const INK = '#16203d';

// ───────────────────────── 'composee': ONE piece of the measure ─────────────────────────

/** The three measures of the yard: their units, their room, their scale (px for one unit of the measure). */
const MODES = {
  v: { top: 'm', bot: 's', max: 60, k: 5, what: 'la hauteur', per: 'seconde', grip: 'mètres' },
  D: { top: 'L', bot: 'min', max: 2000, k: 0.15, what: 'le volume', per: 'minute', grip: 'litres' },
  rho: { top: 'kg', bot: 'L', max: 100, k: 3, what: 'la masse', per: 'litre', grip: 'kilogrammes' },
};
const G = { x: 70, y0: 340, w: 70 };

function composeeBench([a0 = 24, n0 = 16] = []) {
  return {
    tag: 'Tire le haut de la pièce, ou change les mesures',
    first: { mode: 'v', a: a0, n: n0, inv: 0 },
    vars: [
      {
        id: 'a',
        before: 'mesure',
        after: (v) => MODES[v.mode].top,
        min: 1,
        max: (v) => MODES[v.mode].max,
        digits: 1,
        size: 5,
        hook: 'data-fc-lab-a',
      },
      { id: 'n', before: 'en', after: (v) => MODES[v.mode].bot, min: 1, max: 30, size: 2, hook: 'data-fc-lab-n' },
    ],
    cases: [
      { label: '24 m en 16 s', set: { mode: 'v', a: 24, n: 16, inv: 0 } },
      { label: '750 L en 5 min', set: { mode: 'D', a: 750, n: 5, inv: 0 } },
      { label: '32 kg pour 20 L', set: { mode: 'rho', a: 32, n: 20, inv: 0 } },
      { label: 'piège : $16 \\div 24$', set: { mode: 'v', a: 24, n: 16, inv: 1 } },
    ],
    quests: [
      {
        ask: 'Fais une échelle qui monte à 2 m/s pendant plus de 10 secondes.',
        ok: (v) => v.mode === 'v' && !v.inv && v.n > 10 && round(v.a / v.n) === 2,
      },
      { ask: 'Fais une lance de 125 L/min.', ok: (v) => v.mode === 'D' && !v.inv && round(v.a / v.n) === 125 },
    ],
    settle: (v) => ({ a: clamp(round(v.a, 1), 1, MODES[v.mode].max), n: clamp(Math.round(v.n), 1, 30) }),
    view: VIEW,
    drag: {
      piece: ([, y], v) => {
        const M = MODES[v.mode];
        const p = Math.max(0, (G.y0 - y) / M.k);
        return { a: clamp(round(Math.round(p * v.n * 10) / 10, 1), 1, M.max) };
      },
    },
    press: { swap: (v) => ({ inv: v.inv ? 0 : 1 }) },
    draw: (v) => {
      const M = MODES[v.mode];
      const p = v.a / v.n;
      const ph = p * M.k;
      let svg = `<line x1="40" y1="${G.y0}" x2="420" y2="${G.y0}" stroke="${INK}" stroke-width="2"/>`;
      svg += `<rect x="${G.x}" y="${round(G.y0 - v.a * M.k, 2)}" width="${G.w}" height="${round(v.a * M.k, 2)}" fill="#e4e8f1" stroke="${INK}" stroke-width="2"/>`;
      svg += textSvg(G.x + G.w / 2, round(G.y0 - v.a * M.k - 12, 2), `${txtN(v.a)} ${M.top}`, { size: 17 });
      for (let i = 0; i < v.n; i += 1) {
        const yb = G.y0 - i * ph;
        svg += `<rect x="${G.x + 100}" y="${round(yb - ph, 2)}" width="${G.w}" height="${round(Math.max(ph, 0.5), 2)}" fill="${i ? '#dfe8fb' : '#c9d8fb'}" stroke="${BLUE}" stroke-width="2"/>`;
        if (ph >= 20) svg += textSvg(G.x + 135, round(yb - ph / 2 + 5, 2), `1 ${M.bot}`, { size: 13 });
      }
      svg += textSvg(G.x + 135, round(G.y0 - v.a * M.k - 12, 2), `${v.n} pièces`, { size: 15 });
      svg += gripSvg('piece', G.x + 135 + 60, round(G.y0 - ph, 2), 'y');
      svg += textSvg(G.x + 135 + 100, round(G.y0 - ph + 6, 2), `1 pièce : ${txtN(round(p, 3))} ${M.top}`, {
        anchor: 'start',
        size: 17,
      });
      svg += `<g data-press="swap" transform="translate(470 290)"><rect width="220" height="46" rx="12" fill="${BLUE}"/>${textSvg(110, 30, v.inv ? 'Remettre dans l’ordre' : 'Diviser à l’envers', { size: 16, cls: 'is-white' })}</g>`;
      const q = v.inv ? round(v.n / v.a, 3) : round(p, 3);
      const unit = v.inv ? `${M.bot}/${M.top}` : `${M.top}/${M.bot}`;
      const formula = v.inv
        ? `$\\dfrac{${v.n} \\text{ ${M.bot}}}{${texN(v.a)} \\text{ ${M.top}}} \\approx ${texN(q)} \\text{ ${unit}}$`
        : `$\\dfrac{${texN(v.a)} \\text{ ${M.top}}}{${v.n} \\text{ ${M.bot}}} = ${texN(q)} \\text{ ${unit}}$`;
      const exact = Math.abs(p * 1000 - Math.round(p * 1000)) < 1e-6;
      const lines = v.inv
        ? [
            `${txtN(q)} ${M.bot} pour UN ${M.top === 'm' ? 'mètre' : M.top === 'L' ? 'litre' : 'kilogramme'} : ce n’est pas la quantité pour une ${M.per === 'litre' ? 'unité' : M.per}.`,
            'Le quotient à l’envers change d’unité.',
          ]
        : [
            `${exact ? '' : 'environ '}${txtN(round(p, 3))} ${M.top} à chaque ${M.per} : la quantité pour UNE unité.`,
            `Les ${v.n} pièces refont ${M.what} : $${v.n} \\times ${texN(round(p, 3))} ${exact ? '=' : '\\approx'} ${texN(v.a)}$.`,
          ];
      return { formula, tone: v.inv ? 'no' : 'ok', svg, lines };
    },
  };
}

// ───────────────────────── 'mesure': the pump's slices along the litres ─────────────────────────

const R = { x0: 40, x1: 680, y: 220, max: 4000 };
const rX = (l) => round(R.x0 + ((R.x1 - R.x0) * l) / R.max, 2);

function mesureBench([D0 = 300, t0 = 6] = []) {
  return {
    tag: 'Règle le débit et la minuterie',
    first: { mode: 'volume', D: D0, t: t0, V: D0 * t0, op: '÷' },
    vars: [
      { id: 'D', before: 'débit', after: 'L/min', min: 50, max: 600, size: 3, hook: 'data-fc-lab-d' },
      { id: 't', before: 'durée', after: 'min', min: 0.1, max: 40, digits: 2, size: 4, hook: 'data-fc-lab-t' },
      { id: 'V', before: 'volume', after: 'L', min: 50, max: 4000, size: 4, hook: 'data-fc-lab-v' },
    ],
    cases: [
      { label: '300 L/min pendant 6 min', set: { mode: 'volume', D: 300, t: 6, op: '÷' } },
      { label: '2 100 L à 300 L/min', set: { mode: 'duree', D: 300, V: 2100, op: '÷' } },
      { label: 'piège : $2\\,100 \\times 300$', set: { mode: 'duree', D: 300, V: 2100, op: '×' } },
      { label: '450 L/min pendant 8 min', set: { mode: 'volume', D: 450, t: 8, op: '÷' } },
    ],
    quests: [
      {
        ask: 'Il faut 9 minutes pour verser 2 700 L : règle le débit.',
        ok: (v) => v.mode === 'duree' && v.op === '÷' && v.V === 2700 && v.D === 300,
      },
      {
        ask: 'Remplis 2 100 L en un nombre entier de minutes, moins de 7.',
        ok: (v) => v.mode === 'duree' && v.op === '÷' && v.V === 2100 && Number.isInteger(v.V / v.D) && v.V / v.D < 7,
      },
    ],
    settle: (v) => {
      const D = clamp(Math.round(v.D / 10) * 10, 50, 600);
      if (v.mode === 'volume') {
        const t = clamp(round(v.t, 2), 0.1, Math.floor(R.max / D));
        return { D, t, V: round(D * t, 2) };
      }
      const V = clamp(Math.round(v.V), 50, R.max);
      return { D, V, t: round(V / D, 2) };
    },
    view: VIEW,
    press: {
      mode: (v) => ({ mode: v.mode === 'volume' ? 'duree' : 'volume', op: '÷' }),
      op: (v) => ({ op: v.op === '÷' ? '×' : '÷' }),
    },
    drag: {
      end: ([x], v) => {
        const l = clamp(((x - R.x0) / (R.x1 - R.x0)) * R.max, 50, R.max);
        if (v.mode === 'volume')
          return {
            t: clamp(Math.round(l / v.D), 1, Math.floor(R.max / v.D)),
            V: v.D * clamp(Math.round(l / v.D), 1, Math.floor(R.max / v.D)),
          };
        return { V: Math.round(l / 50) * 50 };
      },
    },
    draw: (v) => {
      let svg = `<rect x="${R.x0}" y="${R.y}" width="${R.x1 - R.x0}" height="14" rx="4" fill="#cfd5df"/>`;
      for (let l = 0; l <= R.max; l += 500)
        svg += `<line x1="${rX(l)}" y1="${R.y + 16}" x2="${rX(l)}" y2="${R.y + 28}" stroke="${INK}" stroke-width="2"/>${textSvg(rX(l), R.y + 48, txtN(l), { size: 14 })}`;
      svg += textSvg(R.x1, R.y + 70, 'litres', { size: 14, anchor: 'end' });
      const full = Math.floor(v.t + 1e-9);
      const part = round(v.t - full, 6);
      const slice = (i, w) => {
        const a = rX(i * v.D);
        const b = rX(i * v.D + w * v.D);
        return `<rect x="${a}" y="${R.y - 60}" width="${round(b - a, 2)}" height="56" fill="${i % 2 ? '#7fa0f9' : BLUE}" opacity="0.85"/>${b - a >= 44 && w === 1 ? textSvg((a + b) / 2, R.y - 26, '1 min', { size: 13, cls: 'is-white' }) : ''}`;
      };
      for (let i = 0; i < Math.min(full, 80); i += 1) svg += slice(i, 1);
      if (part > 0) svg += slice(full, part);
      const end = rX(Math.min(R.max, v.D * v.t));
      svg += textSvg(R.x0, R.y - 80, `une tranche = ${txtN(v.D)} L, une minute`, { anchor: 'start', size: 16 });
      if (v.mode === 'duree')
        svg += `<line x1="${rX(v.V)}" y1="${R.y - 90}" x2="${rX(v.V)}" y2="${R.y + 14}" stroke="${ORANGE}" stroke-width="4" stroke-dasharray="8 5"/>`;
      svg += gripSvg('end', v.mode === 'duree' ? rX(v.V) : end, R.y + 100, 'x');
      const btn = (id, label, x) =>
        `<g data-press="${id}" transform="translate(${x} 16)"><rect width="200" height="46" rx="12" fill="${BLUE}"/>${textSvg(100, 30, label, { size: 15, cls: 'is-white' })}</g>`;
      // the buttons on top, the grip below the litres: a press never lands on the grip
      svg += btn('mode', v.mode === 'volume' ? 'Chercher une durée' : 'Chercher un volume', 260);
      if (v.mode === 'duree') svg += btn('op', v.op === '÷' ? 'Multiplier à la place' : 'Diviser', 480);
      if (v.mode === 'volume')
        return {
          formula: `$V = ${v.D} \\times ${texN(v.t)} = ${texN(round(v.D * v.t, 2))} \\text{ L}$`,
          tone: 'ok',
          svg,
          lines: [
            `${texN(v.t)} tranches de ${txtN(v.D)} L : je répète le débit, je multiplie.`,
            `Volume : ${txtN(round(v.D * v.t, 2))} L.`,
          ],
        };
      if (v.op === '×')
        return {
          formula: `$${texN(v.V)} \\times ${v.D} = ${texN(v.V * v.D)}$`,
          tone: 'no',
          svg,
          lines: [
            `$\\text{L} \\times \\text{L/min}$ donne des L²/min : pas une durée.`,
            `Combien de tranches de ${txtN(v.D)} L dans ${txtN(v.V)} L ? On divise.`,
          ],
        };
      const t = round(v.V / v.D, 2);
      const exact = Math.abs((v.V / v.D) * 100 - Math.round((v.V / v.D) * 100)) < 1e-9;
      return {
        formula: `$t = ${texN(v.V)} \\div ${v.D} ${exact ? '=' : '\\approx'} ${texN(t)} \\text{ min}$`,
        tone: 'ok',
        svg,
        lines: [
          `Combien de fois ${txtN(v.D)} L dans ${txtN(v.V)} L ? Je divise.`,
          `Durée : ${exact ? '' : 'environ '}${txtN(t)} min.`,
        ],
      };
    },
  };
}

// ───────────────────────── 'unites': the magnets and their unit cards ─────────────────────────

/** The units a magnet's card can carry (pressed in turn). */
export const UNITS = ['m', 's', 'min', 'h', 'L', 'kg', 'm/s', 'm/min', 'L/min', 'kg/L'];
const CALCS = [
  { a: 1.5, ua: 'm/s', op: '×', b: 16, ub: 's' },
  { a: 2100, ua: 'L', op: '÷', b: 300, ub: 'L/min' },
  { a: 2100, ua: 'L', op: '×', b: 300, ub: 'L/min' },
  { a: 300, ua: 'L/min', op: '×', b: 2, ub: 'h' },
];
/** The unit of a op b (PURE). */
export const resultUnit = (ua, op, ub) => unitText((op === '×' ? unitMul : unitDiv)(unitOf(ua), unitOf(ub)));
const setOf = (c) => ({ a: c.a, b: c.b, ua: UNITS.indexOf(c.ua), ub: UNITS.indexOf(c.ub), op: c.op, flip: 0 });

function unitesBench(first = 0) {
  const unitCard = (x, u, flipped) => {
    const map = unitOf(u);
    const top = [];
    const bot = [];
    for (const [k, e] of Object.entries(map)) (e > 0 ? top : bot).push(k);
    const [up, down] = flipped ? [bot, top] : [top, bot];
    let s = `<rect x="${x - 60}" y="110" width="120" height="120" rx="12" fill="#f4f6fc" stroke="#9aa7c4" stroke-width="2"/><line x1="${x - 44}" y1="170" x2="${x + 44}" y2="170" stroke="${INK}" stroke-width="3"/>`;
    s += textSvg(x, 152, up.join('·') || '1', { size: 24 });
    if (down.length) s += textSvg(x, 210, down.join('·'), { size: 24 });
    return s;
  };
  return {
    tag: 'Change les unités, l’opération, puis simplifie',
    first: setOf(CALCS[first] ?? CALCS[0]),
    vars: [
      { id: 'a', before: 'premier nombre', min: 0.1, max: 9999, digits: 1, size: 5, hook: 'data-fc-lab-a' },
      { id: 'b', before: 'second nombre', min: 0.1, max: 9999, digits: 1, size: 5, hook: 'data-fc-lab-b' },
    ],
    cases: [
      { label: '$1{,}5$ m/s $\\times$ 16 s', set: setOf(CALCS[0]) },
      { label: '2 100 L $\\div$ 300 L/min', set: setOf(CALCS[1]) },
      { label: 'piège : 2 100 L $\\times$ 300 L/min', set: setOf(CALCS[2]) },
      { label: '300 L/min $\\times$ 2 h', set: setOf(CALCS[3]) },
    ],
    quests: [
      {
        ask: 'Compose un calcul dont le résultat est une masse, en kg.',
        ok: (v) => resultUnit(UNITS[v.ua], v.op, UNITS[v.ub]) === 'kg',
      },
      {
        ask: 'Compose un calcul dont le résultat est une vitesse.',
        ok: (v) => kindOf(unitOf(resultUnit(UNITS[v.ua], v.op, UNITS[v.ub]))) === 'une vitesse',
      },
    ],
    view: VIEW,
    press: {
      ua: (v) => ({ ua: (v.ua + 1) % UNITS.length, flip: 0 }),
      ub: (v) => ({ ub: (v.ub + 1) % UNITS.length, flip: 0 }),
      op: (v) => ({ op: v.op === '×' ? '÷' : '×', flip: 0 }),
      flip: (v) => ({ flip: v.op === '÷' ? 1 - v.flip : 0 }),
    },
    draw: (v) => {
      const ua = UNITS[v.ua];
      const ub = UNITS[v.ub];
      const u = resultUnit(ua, v.op, ub);
      const kind = kindOf(unitOf(u));
      const flipped = v.op === '÷' && v.flip;
      let svg = '';
      const mag = (x, n) =>
        `<rect x="${x - 75}" y="30" width="150" height="64" rx="12" fill="#fff" stroke="${INK}" stroke-width="3"/>${textSvg(x, 72, txtN(n), { size: 26 })}`;
      svg += mag(150, v.a) + mag(450, v.b);
      svg += `<g data-press="op" transform="translate(300 62)"><rect x="-32" y="-32" width="64" height="64" rx="14" fill="#fff" stroke="${BLUE}" stroke-width="3"/>${textSvg(0, 12, flipped ? '×' : v.op, { size: 32 })}</g>`;
      svg += `<g data-press="ua">${unitCard(150, ua, false)}</g><g data-press="ub">${unitCard(450, ub, flipped)}</g>`;
      svg +=
        textSvg(150, 254, 'touche : autre unité', { size: 15 }) +
        textSvg(450, 254, 'touche : autre unité', { size: 15 });
      if (v.op === '÷')
        svg += `<g data-press="flip" transform="translate(560 130)"><rect width="150" height="44" rx="12" fill="${BLUE}"/>${textSvg(75, 29, flipped ? 'Remettre' : 'Retourner ↻', { size: 15, cls: 'is-white' })}</g>`;
      svg += `<rect x="150" y="280" width="420" height="70" rx="14" fill="${kind === 'rien de connu' ? '#fdf0f2' : '#eaf7ee'}" stroke="${kind === 'rien de connu' ? '#c2334f' : '#2f9e5b'}" stroke-width="3"/>`;
      svg += textSvg(360, 324, `il reste : ${u}`, { size: 24 });
      const value = v.op === '×' ? v.a * v.b : v.a / v.b;
      const mixed = ['min', 'h'].every((x) => ua.split('/').includes(x) || ub.split('/').includes(x));
      const lines = mixed
        ? ['min et h ne s’annulent pas : ce ne sont pas les mêmes unités.', 'Écris d’abord les heures en minutes.']
        : kind === 'rien de connu'
          ? [`$${unitTex(unitOf(u))}$ : aucune grandeur connue ne s’écrit ainsi.`, 'Le calcul n’est pas cohérent.']
          : [
              `Il reste ${u} : le résultat est ${kind}.`,
              `$${texN(v.a)} ${v.op === '×' ? '\\times' : '\\div'} ${texN(v.b)} ${Math.abs(value * 1000 - Math.round(value * 1000)) < 1e-6 ? '=' : '\\approx'} ${texN(round(value, 3))}$ ${u}`,
            ];
      const sign = v.op === '×' || flipped ? '\\times' : '\\div';
      const ubTex = unitTex(flipped ? unitDiv({}, unitOf(ub)) : unitOf(ub));
      return {
        formula: `$${unitTex(unitOf(ua))} ${sign} ${ubTex} = ${unitTex(unitOf(u))}$`,
        tone: kind === 'rien de connu' || mixed ? 'no' : 'ok',
        svg,
        lines,
      };
    },
  };
}

const BENCHES = { composee: composeeBench, mesure: mesureBench, unites: unitesBench };

/** The bench of a window, as data (PURE): `kit2d/bench.js` mounts it. */
export const benchOf = ({ kind = 'composee', first } = {}) => ({
  prefix: 'fc',
  kind,
  ...BENCHES[kind](first),
});
export const labOf = (box, lab, key, kit) => bench(box, benchOf(lab), kit);
