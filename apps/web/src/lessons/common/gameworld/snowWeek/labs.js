/**
 * « Une semaine à la neige » — the BENCHES of the fiche's windows (kit2d/bench.js, mounted by kit2d/fiche.js ›
 * `labOf(box, lab, key, kit)`): the week's situations under his hand. The window's `lab` carries its kind: 'rent' — a
 * ticket of the rental till is a bar of seven days and the fixed fee; he undoes the till's steps, in the order he
 * chooses, and sees the bar cut (the fee spread over the days when he divides first); 'zero' — the snowball's two
 * factors are the two sides of a rectangle, x slides along the snow, and the product is the rectangle's area, flat
 * when a side is 0; 'check' — a reading on the snow's line, its point seen through a lens that shows what the grid
 * hides, the calculation saying whether it is exact. A bench only shows: it never marks him.
 */
import { bench, clamp, gripSvg, textSvg } from '../kit2d/bench';
import { graph } from '../kit2d/graph';
import { about, ballAt, fr, priceOf, snowAt } from './field';

const RENT = { a: 7, b: 4 };
const BALL = { k: 0.5, r: 6 };
const SNOW = { a: 0.5, b: 3 };
const t = (n) => fr(n).replace(',', '{,}');

/** What the lab writes for the number typed (PURE). */
export function labLines(n, kind) {
  if (kind === 'zero') {
    const a = n;
    const b = BALL.r - n;
    const h = ballAt(BALL, n);
    return [
      `À ${fr(n)} m : $x = ${t(a)}$ et $6 - x = ${t(b)}$.`,
      `$h(${t(n)}) = 0{,}5 \\times ${t(a)} \\times ${b < 0 ? `(${t(b)})` : t(b)} = ${t(h)}$`,
      a === 0 || b === 0 ? 'Un facteur est nul : le produit aussi. 0 a cet antécédent.' : 'Aucun facteur n’est nul.',
    ];
  }
  if (kind === 'check') {
    const d = snowAt(SNOW, n);
    return [
      `On lit ${fr(n)} h. On calcule : $d(${t(n)}) = 0{,}5 \\times ${t(n)} + 3 = ${t(d)}$`,
      `La lecture « ${fr(d)} cm au bout de ${fr(n)} h » est exacte.`,
    ];
  }
  const x = (n - RENT.b) / RENT.a;
  const whole = Number.isInteger(x) && x >= 0;
  return [
    `$7x + 4 = ${n}$, donc $7x = ${n - RENT.b}$, donc $x = ${whole ? x : `\\frac{${n - RENT.b}}{7}`}$.`,
    whole
      ? `Vérification : $f(${x}) = ${priceOf(RENT, x)}$. Le ticket compte ${x} jour${x > 1 ? 's' : ''}.`
      : 'Pas un nombre entier de jours : ce ticket ne vient pas de la caisse.',
  ];
}

// ───────────────────────── the benches ─────────────────────────

const VIEW = [720, 370];
const BLUE = '#3b6cf6';
const INK = '#16203d';
const ORANGE = '#d9730d';
const GREEN = '#14763f';
const f2 = (n) => Number(n.toFixed(2));

/** The two tills of the window: the rental shop's, and the one of the exam. */
const TILLS = { f: { a: 7, b: 4 }, g: { a: 3, b: 8 } };
/** The ticket undone, step by step, in the order of `steps` (PURE): the numbers met, the last one is the days. */
export const undo = (amount, { a, b }, steps) => {
  const out = [amount];
  for (const s of steps) out.push(s === 'minus' ? out.at(-1) - b : out.at(-1) / a);
  return out;
};
/** A number on the bar: exact, or « ≈ » its hundredth. */
const num = (n) => about(n).replace('environ ', '≈ ');

/** The ticket is a bar: seven days of x and the fee. He takes the fee away, or cuts in seven, in the order he likes. */
function rentBench() {
  const X0 = 150;
  const LONG = 550;
  const ROWS = [62, 162, 262];
  const top = (amount) => [50, 100, 200, 400].find((n) => amount <= n);
  return {
    tag: 'Défais la caisse : choisis l’ordre des étapes',
    first: { f: 'f', amount: 46, steps: [] },
    vars: [
      {
        id: 'amount',
        before: 'un ticket de',
        after: '€',
        min: (v) => TILLS[v.f].b,
        max: 400,
        size: 3,
        hook: 'data-sw-lab-x',
      },
    ],
    cases: [
      { label: '$3x + 8 = 29$', set: { f: 'g', amount: 29, steps: [] } },
      { label: 'le piège : diviser d’abord', set: { f: 'f', amount: 46, steps: ['div', 'minus'] } },
      { label: '↺ recommencer', set: { steps: [] } },
    ],
    quests: [
      {
        ask: 'Retrouve le nombre de jours du ticket de 46 €.',
        ok: (v) => v.f === 'f' && v.amount === 46 && v.steps.join() === 'minus,div',
      },
      {
        ask: 'Trouve un ticket qui ne vient pas de la caisse.',
        ok: (v) => v.steps.join() === 'minus,div' && !Number.isInteger(undo(v.amount, TILLS[v.f], v.steps)[2]),
      },
    ],
    settle: (v) => ({
      amount: Math.max(v.amount, TILLS[v.f].b),
      steps: (v.of ?? v.amount) === v.amount && (v.till ?? v.f) === v.f ? v.steps : [],
      of: v.amount,
      till: v.f,
    }),
    view: VIEW,
    drag: {
      amount: ([x], v) => ({
        amount: clamp(Math.round(((x - X0) / LONG) * top(v.amount)), TILLS[v.f].b, top(v.amount)),
        steps: [],
      }),
    },
    press: { step: (v, s) => (v.steps.includes(s) || v.steps.length > 1 ? null : { steps: [...v.steps, s] }) },
    draw: (v) => {
      const T = TILLS[v.f];
      const k = LONG / top(v.amount);
      const vals = undo(v.amount, T, v.steps);
      const days = (v.amount - T.b) / T.a;
      const right = v.steps.join() === 'minus,div';
      const wrong = v.steps[0] === 'div';
      const fee = T.b * k;
      const day = days * k;
      // a bar of the a days and the fee, from x; `spread`: the fee cut into a parts, one in each day
      const bar = (y, { parts = T.a, withFee = true, spread = false, cut = false } = {}) => {
        const w = spread ? day + fee / T.a : day;
        let s = '';
        for (let i = 0; i < parts; i += 1) {
          const x = X0 + i * w;
          s += `<rect x="${f2(x)}" y="${y}" width="${f2(Math.max(1, day))}" height="44" fill="${cut && i === 0 ? '#cfe0ff' : '#eef3ff'}" stroke="${BLUE}" stroke-width="${cut && i === 0 ? 3 : 1.5}"/>`;
          if (spread)
            s += `<rect x="${f2(x + day)}" y="${y}" width="${f2(fee / T.a)}" height="44" fill="#ffe3c4" stroke="${ORANGE}" stroke-width="1.5"/>`;
          if (cut && w >= 3)
            s += `<line x1="${f2(x)}" y1="${y - 6}" x2="${f2(x)}" y2="${y + 50}" stroke="${INK}" stroke-width="2"/>`;
          if (day >= 30 && !spread)
            s += textSvg(x + day / 2, y + 29, '<tspan font-style="italic">x</tspan>', { size: 17 });
        }
        if (withFee && !spread)
          s += `<rect x="${f2(X0 + parts * day)}" y="${y}" width="${f2(fee)}" height="44" fill="#ffe3c4" stroke="${ORANGE}" stroke-width="2"/>${fee >= 16 ? textSvg(X0 + parts * day + fee / 2, y + 29, T.b, { size: 16, cls: 'is-no' }) : ''}`;
        return s;
      };
      const tile = (s, y, label) => {
        const at = v.steps.indexOf(s);
        const used = at >= 0;
        return `<g data-press="step:${s}"><rect x="14" y="${y}" width="112" height="58" rx="14" fill="${used ? BLUE : '#fff'}" stroke="${BLUE}" stroke-width="3"/>${textSvg(70, y + 38, label, { size: 24, cls: used ? 'is-white' : 'is-blue' })}${used ? `<circle cx="120" cy="${y + 4}" r="13" fill="${INK}"/>${textSvg(120, y + 10, at + 1, { size: 15, cls: 'is-white' })}` : ''}</g>`;
      };
      const label = (y, s, cls = '') => textSvg(X0, y - 8, s, { anchor: 'start', size: 15, cls });
      let rows = `${label(ROWS[0], `le ticket : ${fr(v.amount)} € = ${T.a} parts égales à x, et ${T.b} € fixes`)}${bar(ROWS[0])}
        <line x1="${X0 + LONG * (v.amount / top(v.amount))}" y1="${ROWS[0] - 4}" x2="${X0 + LONG * (v.amount / top(v.amount))}" y2="${ROWS[0] + 48}" stroke="${BLUE}" stroke-width="2"/>${gripSvg('amount', X0 + v.amount * k, ROWS[0] + 22)}`;
      if (v.steps[0] === 'minus')
        rows += `${label(ROWS[1], `− ${T.b} : il reste ${num(vals[1])} € pour les ${T.a} jours`)}${bar(ROWS[1], { withFee: false })}`;
      if (wrong)
        rows += `${label(ROWS[1], `÷ ${T.a} : ${T.a} parts de ${num(vals[1])} € — le fixe est réparti dedans`, 'is-no')}${bar(ROWS[1], { spread: true, cut: true })}`;
      if (right)
        rows += `${label(ROWS[2], `÷ ${T.a} : une part, ${Number.isInteger(vals[2]) ? `x = ${vals[2]} : ${vals[2]} jour${vals[2] > 1 ? 's' : ''}` : `x ${num(vals[2])}`}`, 'is-ok')}${bar(ROWS[2], { withFee: false, cut: true })}`;
      if (wrong && v.steps.length === 2)
        rows += `${label(ROWS[2], `− ${T.b} sur une seule part : ${num(vals[2])}`, 'is-no')}<rect x="${X0}" y="${ROWS[2]}" width="${f2(Math.max(1, vals[2] * k))}" height="44" fill="#fff0e0" stroke="${ORANGE}" stroke-width="3" stroke-dasharray="6 4"/>`;
      const eq = (n) => `${T.a}x + ${T.b} = ${n}`;
      const formula = right
        ? `$${eq(v.amount)} \\iff ${T.a}x = ${vals[1]} \\iff x = ${Number.isInteger(vals[2]) ? vals[2] : `\\frac{${vals[1]}}{${T.a}}`}$`
        : v.steps[0] === 'minus'
          ? `$${eq(v.amount)} \\iff ${T.a}x = ${vals[1]}$`
          : wrong
            ? `$${v.amount} \\div ${T.a}${v.steps.length === 2 ? ` - ${T.b}` : ''} \\approx ${t(Math.round(vals.at(-1) * 100) / 100)}$`
            : `$${eq(v.amount)}$`;
      const back = right ? priceOf(T, vals[2]) : null;
      return {
        formula,
        tone: right ? 'ok' : wrong ? 'no' : '',
        svg: `${tile('minus', 96, `− ${T.b}`)}${tile('div', 196, `÷ ${T.a}`)}${textSvg(70, 290, 'les étapes', { size: 14, cls: 'is-soft' })}${textSvg(70, 308, 'à défaire', { size: 14, cls: 'is-soft' })}${rows}`,
        lines: right
          ? v.f === 'f'
            ? labLines(v.amount, 'rent')
            : [
                `$${eq(v.amount)}$, donc $${T.a}x = ${vals[1]}$, donc $x = ${Number.isInteger(vals[2]) ? vals[2] : `\\frac{${vals[1]}}{${T.a}} \\approx ${t(Math.round(vals[2] * 100) / 100)}`}$.`,
                `Vérification : $${T.a} \\times ${Number.isInteger(vals[2]) ? vals[2] : `\\frac{${vals[1]}}{${T.a}}`} + ${T.b} = ${t(back)}$.`,
              ]
          : wrong
            ? [
                `Diviser d’abord coupe aussi les ${T.b} € fixes en ${T.a} morceaux.`,
                v.steps.length === 2
                  ? `Vérification : $${T.a} \\times ${t(Math.round(vals[2] * 100) / 100)} + ${T.b} \\approx ${t(Math.round(priceOf(T, vals[2]) * 100) / 100)}$, pas ${v.amount}.`
                  : 'La dernière étape de la caisse se défait la première.',
              ]
            : ['La caisse multiplie, puis ajoute : on défait la dernière étape d’abord.'],
      };
    },
  };
}

/** The products of the window: the snowball's, and the one of the exam. Each factor is x − its root, times k. */
const PRODUCTS = {
  h: { k: 0.5, roots: [0, 6], sides: ['x', '6 − x'], of: (x) => [x, 6 - x] },
  p: { k: 1, roots: [5, -3], sides: ['x − 5', 'x + 3'], of: (x) => [x - 5, x + 3] },
};
const sideTex = (s) => s.replace('−', '-');

/** The two factors are the sides of a rectangle; its area is the product, flat when one side is 0. */
function zeroBench() {
  const L = { x0: 60, w: 600, y: 316, lo: -6, hi: 9 };
  const U = L.w / (L.hi - L.lo);
  const R = { x: 30, y: 26, u: 17 };
  const at = (x) => L.x0 + (x - L.lo) * U;
  return {
    tag: 'Fais glisser x : les deux facteurs sont les côtés',
    first: { f: 'h', x: 2, seen: [] },
    vars: [{ id: 'x', before: '$x =$', min: -6, max: 9, digits: 1, size: 4, hook: 'data-sw-lab-x' }],
    cases: [
      { label: '$(x - 5)(x + 3)$', set: { f: 'p', x: 1 } },
      { label: 'le piège : $x = -6$', set: { f: 'h', x: -6 } },
    ],
    quests: [
      { ask: 'Trouve les deux antécédents de 0 par $h$.', ok: (v) => v.f === 'h' && v.seen.length === 2 },
      { ask: 'Avec $(x - 5)(x + 3)$, trouve-les aussi.', ok: (v) => v.f === 'p' && v.seen.length === 2 },
    ],
    settle: (v) => {
      const kept = (v.of ?? v.f) === v.f ? v.seen : [];
      const zero = PRODUCTS[v.f].roots.includes(v.x) && !kept.includes(v.x);
      return { of: v.f, seen: zero ? [...kept, v.x].sort((a, b) => a - b) : kept };
    },
    view: VIEW,
    drag: { x: ([X]) => ({ x: clamp(Math.round(((X - L.x0) / U + L.lo) * 2) / 2, L.lo, L.hi) }) },
    draw: (v) => {
      const P = PRODUCTS[v.f];
      const [a, b] = P.of(v.x);
      const area = P.k * a * b;
      const zero = a === 0 || b === 0;
      const [w, h] = [Math.abs(a) * R.u, Math.abs(b) * R.u];
      const side = (n) => (n < 0 ? `(${t(n)})` : t(n));
      const tick = (x) =>
        `<line x1="${at(x)}" y1="${L.y - 6}" x2="${at(x)}" y2="${L.y + 6}" stroke="${INK}" stroke-width="2"/>${textSvg(at(x), L.y + 26, fr(x), { size: 14, cls: 'is-soft' })}`;
      const ticks = Array.from({ length: L.hi - L.lo + 1 }, (_, i) => tick(L.lo + i)).join('');
      const pins = v.seen
        .map(
          (r) =>
            `<path d="M ${at(r)} ${L.y - 8} l -9 -22 h 18 z" fill="${GREEN}"/>${textSvg(at(r), L.y - 36, fr(r), { size: 16, cls: 'is-ok' })}`,
        )
        .join('');
      const colorOf = (n) => (n === 0 ? GREEN : n < 0 ? ORANGE : BLUE);
      return {
        formula: `$${v.f}(${t(v.x)}) = ${P.k === 1 ? '' : '0{,}5 \\times '}${side(a)} \\times ${side(b)} = ${t(area)}$`,
        tone: zero ? 'ok' : '',
        svg: `<rect x="${R.x}" y="${R.y}" width="${f2(Math.max(w, 3))}" height="${f2(Math.max(h, 3))}" fill="${zero ? '#dff6e8' : area < 0 ? '#fff0e0' : '#dbe6ff'}" stroke="${zero ? GREEN : BLUE}" stroke-width="3"/>
          ${textSvg(R.x + Math.max(w, 3) / 2, R.y + Math.max(h, 3) + 22, `${P.sides[0]} = ${fr(a)}`, { size: 17, cls: a === 0 ? 'is-ok' : a < 0 ? 'is-no' : 'is-blue' })}
          ${textSvg(R.x + Math.max(w, 3) + 10, R.y + Math.max(h, 3) / 2 + 6, `${P.sides[1]} = ${fr(b)}`, { anchor: 'start', size: 17, cls: b === 0 ? 'is-ok' : b < 0 ? 'is-no' : 'is-blue' })}
          <rect x="474" y="26" width="236" height="150" rx="16" fill="#fff" stroke="#c9d6ff" stroke-width="2.5"/>
          ${textSvg(592, 58, 'le produit', { size: 16, cls: 'is-soft' })}${textSvg(592, 100, `${P.k === 1 ? '' : '0,5 × '}${side(a).replace('{,}', ',')} × ${side(b).replace('{,}', ',')}`, { size: 20 })}
          ${textSvg(592, 148, `= ${fr(area)}`, { size: 30, cls: zero ? 'is-ok' : '' })}
          <rect x="474" y="190" width="236" height="62" rx="16" fill="${zero ? '#dff6e8' : '#f4f6fb'}"/>${textSvg(592, 228, zero ? 'un côté est nul : aire 0' : `antécédents trouvés : ${v.seen.length}`, { size: 16, cls: zero ? 'is-ok' : '' })}
          <line x1="${L.x0}" y1="${L.y}" x2="${L.x0 + L.w}" y2="${L.y}" stroke="${INK}" stroke-width="2.5"/>${ticks}${pins}
          <line x1="${at(v.x)}" y1="${L.y - 46}" x2="${at(v.x)}" y2="${L.y}" stroke="${colorOf(zero ? 0 : 1)}" stroke-width="3"/>${gripSvg('x', at(v.x), L.y - 46)}`,
        lines: [
          zero
            ? `Un facteur est nul, donc le produit est nul : ${fr(v.x)} est un antécédent de 0.`
            : `Aucun facteur n’est nul : $${v.f}(${t(v.x)}) \\neq 0$.`,
          v.f === 'h' && v.x === -6
            ? `Avec $x = -6$ : $6 - x = 6 - (-6) = 12$, pas 0. C’est $x = 6$ qui annule $6 - x$.`
            : `$${sideTex(P.sides[0])} = 0$ ou $${sideTex(P.sides[1])} = 0$ : un facteur nul suffit.`,
        ],
      };
    },
  };
}

/** The snow's line, read by his hand; a lens shows what the grid hides; the calculation says whether it is exact. */
function checkBench() {
  const G = graph({
    gx: 112,
    gy: 300,
    unit: 26,
    xMax: 12,
    yMax: 10,
    step: 1,
    xLabel: '',
    yLabel: 'neige (cm)',
    id: '-lab',
    prefix: 'sw',
  });
  const LENS = { x: 594, y: 132, r: 92, zoom: 6 };
  const STAKE = 52;
  return {
    tag: 'Lis le temps sur la courbe, puis vérifie',
    first: { y: 7, x: 9 },
    vars: [
      { id: 'y', before: 'neige', after: 'cm', min: 3, max: 9, digits: 1, size: 3 },
      { id: 'x', before: 'temps lu', after: 'h', min: 0, max: 12, digits: 1, size: 4, hook: 'data-sw-lab-x' },
    ],
    cases: [
      { label: '5 cm', set: { y: 5, x: 4 } },
      { label: 'le piège : on lit 9 h pour 7 cm', set: { y: 7, x: 9 } },
    ],
    quests: [
      { ask: 'Trouve la lecture exacte pour 7 cm.', ok: (v) => v.y === 7 && snowAt(SNOW, v.x) === 7 },
      { ask: 'Pour 5,4 cm, tape le temps exact.', ok: (v) => v.y === 5.4 && Math.abs(snowAt(SNOW, v.x) - 5.4) < 1e-9 },
    ],
    view: VIEW,
    drag: {
      x: ([X]) => ({ x: clamp(Math.round(((X - G.gx) / G.unit) * 2) / 2, 0, 12) }),
      y: ([, Y]) => ({ y: clamp(Math.round(((G.gy - Y) / G.unit) * 2) / 2, 3, 9) }),
    },
    draw: (v) => {
      const d = snowAt(SNOW, v.x);
      const exact = Math.abs(d - v.y) < 1e-9;
      const truth = (v.y - SNOW.b) / SNOW.a;
      const [X, Y, YD] = [G.px(v.x), G.py(v.y), G.py(d)];
      // the lens: the neighbourhood of his point, `zoom` times larger on both axes
      const zx = (x) => LENS.x + (x - v.x) * G.unit * LENS.zoom;
      const zy = (y) => LENS.y - (y - v.y) * G.unit * LENS.zoom;
      const span = LENS.r / (G.unit * LENS.zoom);
      const gap = d - v.y;
      return {
        formula: `$d(${t(v.x)}) = 0{,}5 \\times ${t(v.x)} + 3 = ${t(d)} ${exact ? '' : `\\neq ${t(v.y)}`}$`,
        tone: exact ? 'ok' : 'no',
        svg: `<g class="sw-gridbox">${G.svg}</g>${textSvg(G.px(12) + 26, G.gy + 5, 'temps (h)', { anchor: 'start', size: 14, cls: 'is-blue' })}
          <rect x="${STAKE - 6}" y="${G.py(10)}" width="12" height="${G.gy - G.py(10)}" rx="4" fill="#fff6e6" stroke="#f2b84b" stroke-width="2"/>
          <rect x="${STAKE - 16}" y="${Y}" width="32" height="${G.gy - Y}" rx="6" class="sw-snowpile"/>
          <line x1="${STAKE + 16}" y1="${Y}" x2="${G.px(12)}" y2="${Y}" stroke="${BLUE}" stroke-width="2.5" stroke-dasharray="8 5"/>${gripSvg('y', STAKE, Y, 'y')}
          <path d="M ${G.px(0)} ${G.py(snowAt(SNOW, 0))} L ${G.px(12)} ${G.py(snowAt(SNOW, 12))}" class="sw-trace"/>
          <line x1="${X}" y1="${Math.min(Y, YD)}" x2="${X}" y2="${G.gy}" stroke="${exact ? GREEN : ORANGE}" stroke-width="3" stroke-dasharray="6 4"/>
          <circle cx="${X}" cy="${YD}" r="6" fill="${exact ? GREEN : ORANGE}"/>${gripSvg('x', X, G.gy + 46)}
          <circle cx="${X}" cy="${Y}" r="24" fill="none" stroke="${INK}" stroke-width="2"/><line x1="${X + 17}" y1="${Y - 17}" x2="${LENS.x - LENS.r * 0.7}" y2="${LENS.y + LENS.r * 0.7}" stroke="#9aa7c4" stroke-width="2"/>
          <clipPath id="sw-lens"><circle cx="${LENS.x}" cy="${LENS.y}" r="${LENS.r}"/></clipPath>
          <circle cx="${LENS.x}" cy="${LENS.y}" r="${LENS.r}" fill="#fff"/>
          <g clip-path="url(#sw-lens)">
            ${Array.from({ length: 9 }, (_, i) => {
              const gx = Math.floor((v.x - span) * 2) / 2 + i * 0.5;
              const gy = Math.floor((v.y - span) * 2) / 2 + i * 0.5;
              return `<line x1="${f2(zx(gx))}" y1="${LENS.y - LENS.r}" x2="${f2(zx(gx))}" y2="${LENS.y + LENS.r}" stroke="#e3e8f8" stroke-width="${Number.isInteger(gx) ? 2 : 1}"/><line x1="${LENS.x - LENS.r}" y1="${f2(zy(gy))}" x2="${LENS.x + LENS.r}" y2="${f2(zy(gy))}" stroke="#e3e8f8" stroke-width="${Number.isInteger(gy) ? 2 : 1}"/>`;
            }).join('')}
            <line x1="${LENS.x - LENS.r}" y1="${LENS.y}" x2="${LENS.x + LENS.r}" y2="${LENS.y}" stroke="${BLUE}" stroke-width="3" stroke-dasharray="8 5"/>
            <line x1="${f2(zx(v.x - span))}" y1="${f2(zy(snowAt(SNOW, v.x - span)))}" x2="${f2(zx(v.x + span))}" y2="${f2(zy(snowAt(SNOW, v.x + span)))}" stroke="${BLUE}" stroke-width="5"/>
            <line x1="${LENS.x}" y1="${LENS.y - LENS.r}" x2="${LENS.x}" y2="${LENS.y + LENS.r}" stroke="${exact ? GREEN : ORANGE}" stroke-width="3" stroke-dasharray="6 4"/>
            <circle cx="${LENS.x}" cy="${f2(zy(d))}" r="8" fill="${exact ? GREEN : ORANGE}"/>
          </g>
          <circle cx="${LENS.x}" cy="${LENS.y}" r="${LENS.r}" fill="none" stroke="${INK}" stroke-width="4"/>
          ${textSvg(LENS.x, LENS.y + LENS.r + 26, exact ? 'pile sur la ligne' : `écart : ${fr(Math.abs(gap))} cm`, { size: 17, cls: exact ? 'is-ok' : 'is-no' })}
          ${textSvg(LENS.x, LENS.y + LENS.r + 50, 'la loupe grossit 6 fois', { size: 14, cls: 'is-soft' })}`,
        lines: exact
          ? labLines(v.x, 'check')
          : [
              `On lit ${fr(v.x)} h pour ${fr(v.y)} cm, mais $d(${t(v.x)}) = ${t(d)}$ : la lecture n’est qu’approchée.`,
              `L’équation donne la valeur exacte : $0{,}5x + 3 = ${t(v.y)}$, donc $x = ${t(truth)}$.`,
            ],
      };
    },
  };
}

const BENCHES = { rent: rentBench, zero: zeroBench, check: checkBench };

/** The bench of a window, as data (PURE): `kit2d/bench.js` mounts it. */
export const benchOf = ({ kind = 'rent' } = {}) => ({ prefix: 'sw', kind, ...BENCHES[kind]() });
export const labOf = (box, lab, key, kit) => bench(box, benchOf(lab), kit);
