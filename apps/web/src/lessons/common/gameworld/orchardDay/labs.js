/**
 * « La journée au verger » — the BENCHES of the fiche's windows (kit2d/bench.js, mounted by kit2d/fiche.js ›
 * `labOf(box, lab, key, kit)`): the day's own crate stacks, large, moved by hand (owner, 2026-12-11). A stack is a
 * column of crates on ONE crate axis.
 *   range    beside the morning's 5 ; 9 ; 4 ; 11 ; 6 he pulls a sixth stack: the ribbon from the lowest top to the
 *            highest follows, its length the range;
 *   centre   the same six stacks: the mean's level line, and — once he ranges them — the two middle stacks and the median;
 *   compare  the Reinettes' last stack (10) he pulls, beside the Golden: two ribbons, two mean lines.
 * Pure readers (`labLines`, `sixOf`, `teamsOf`) are tested; a bench only shows, it never marks.
 */
import { bench, clamp, gripSvg, textSvg } from '../kit2d/bench';
import { fr, meanOf, medianOf, rangeOf, sorted, sumOf } from './field';

const MORNING = [5, 9, 4, 11, 6];
const REINETTES = [6, 9, 8, 7, 10];
const GOLDEN = [12, 4, 8, 11, 5];
const t = (n) => fr(n).replace(',', '{,}');
// a series written in plain text, « 5 ; 9 ; 4 » (a non-breaking space before each semicolon): a list may wrap, a formula never
const list = (s) => s.map((n) => fr(n)).join('\u00a0; ');

/** What the lab writes for the number typed (PURE). */
export function labLines(n, kind) {
  if (kind === 'centre') {
    const s = [...MORNING, n];
    const m = meanOf(s);
    const exact = Math.abs(m * 100 - Math.round(m * 100)) < 1e-9;
    return [
      `Moyenne : $\\frac{${sumOf(s)}}{6} ${exact ? '=' : '\\approx'} ${t(Math.round(m * 100) / 100)}$`,
      `Rangée : ${list(sorted(s))}`,
      `Médiane : $${t(medianOf(s))}$, à égale distance des deux valeurs du milieu.`,
    ];
  }
  if (kind === 'compare') {
    const r = [...REINETTES.slice(0, 4), n];
    const [rr, rg] = [rangeOf(r), rangeOf(GOLDEN)];
    return [
      `Reinettes : ${list(r)}, étendue $${rr}$.`,
      `Golden : ${list(GOLDEN)}, étendue $${rg}$.`,
      rg < rr
        ? 'Les Golden sont maintenant les plus régulières.'
        : rg === rr
          ? 'Les deux équipes sont aussi régulières.'
          : 'Les Reinettes restent les plus régulières.',
    ];
  }
  const s = [...MORNING, n];
  return [`Les piles : ${list(s)}`, `Étendue : $${Math.max(...s)} - ${Math.min(...s)} = ${rangeOf(s)}$`];
}

// ───────────────────────── the benches ─────────────────────────

const VIEW = [720, 370];
const BLUE = '#3b6cf6';
const LIFT = 54; // his grip, above his stack's number
const GOLD = '#d9a520';
const fx = (n) => fr(n).replace('−', '-'); // a number inside TeX
/** A crate stack of the bench: `n` crates of `ch` px on the ground `g`, centred on x; its value above. */
const stack = (x, n, { g, ch, cw = 40, cls = '', ring = '' }) =>
  `<g class="ov-stack ${cls}">${Array.from(
    { length: n },
    (_, k) =>
      `<g class="ov-crate"><rect x="${x - cw / 2}" y="${g - (k + 1) * ch}" width="${cw}" height="${ch}" rx="3"${ring ? ` style="stroke:${ring};stroke-width:3"` : ''}/><path d="M${x - cw / 2 + 4} ${g - (k + 0.5) * ch}h${cw - 8}"/></g>`,
  ).join(
    '',
  )}${n ? '' : `<path d="M${x - cw / 2} ${g}h${cw}" stroke="${ring || '#9a6a2c'}" stroke-width="3" stroke-dasharray="5 4"/>`}${textSvg(x, g - n * ch - 8, n, { size: 16 })}</g>`;
/** The crate axis: 0 … max, one tick a crate (every two past 10). */
const axis = (x, max, { g, ch }) =>
  `<path d="M${x} ${g}V${g - max * ch - 8}" stroke="#16203d" stroke-width="2"/>${Array.from(
    { length: max + 1 },
    (_, k) =>
      k % 2
        ? ''
        : `<path d="M${x - 5} ${g - k * ch}h10" stroke="#16203d" stroke-width="2"/>${textSvg(x - 10, g - k * ch + 5, k, { size: 13, anchor: 'end', cls: 'is-soft' })}`,
  ).join('')}<path d="M${x} ${g}H${x + 4}" stroke="#16203d" stroke-width="2"/>`;
/** A RIBBON from level lo to hi over [x0, x1]: the range, its length at the right. */
const ribbon = (x0, x1, lo, hi, { g, ch, color = GOLD, label = true }) =>
  `<rect x="${x0}" y="${g - hi * ch}" width="${x1 - x0}" height="${Math.max((hi - lo) * ch, 3)}" fill="${color}" fill-opacity=".16"/><path d="M${x0} ${g - hi * ch}H${x1}M${x0} ${g - lo * ch}H${x1}M${x1 + 8} ${g - hi * ch}V${g - lo * ch}" stroke="${color}" stroke-width="3" fill="none"/>${label ? textSvg(x1 + 14, g - ((lo + hi) / 2) * ch + 7, hi - lo, { size: 20, anchor: 'start', cls: color === GOLD ? '' : 'is-no' }) : ''}`;
/** A level line at k crates over [x0, x1], dashed. */
const level = (x0, x1, k, { g, ch, color = BLUE }) =>
  `<path d="M${x0} ${g - k * ch}H${x1}" stroke="${color}" stroke-width="3" stroke-dasharray="10 6"/>`;

/** The six stacks of the range and centre benches: the morning's five and his sixth (PURE). */
export const sixOf = (n) => [...MORNING, n];
/** The two teams of the compare bench, his number as the Reinettes' last stack (PURE). */
export const teamsOf = (n) => ({ r: [...REINETTES.slice(0, 4), n], g: GOLDEN });

function rangeBench() {
  const [g, ch, AX] = [334, 18, 40];
  const xs = (i) => 100 + i * 62;
  return {
    tag: 'Tire la sixième pile : le ruban suit',
    first: { n: 2, trap: false },
    vars: [
      { id: 'n', before: 'une sixième pile de', after: 'cagettes', min: 0, max: 14, size: 2, hook: 'data-ov-lab-x' },
    ],
    cases: [
      { label: 'une pile de 14', set: { n: 14, trap: false } },
      { label: 'le piège : la plus grande', set: { trap: true } },
    ],
    quests: [
      {
        ask: 'Ajoute une sixième pile qui ne change pas l’étendue du matin.',
        ok: (v) => rangeOf(sixOf(v.n)) === rangeOf(MORNING),
      },
      { ask: 'Fais monter l’étendue à 10.', ok: (v) => rangeOf(sixOf(v.n)) === 10 },
    ],
    view: VIEW,
    drag: { n: ([, y]) => ({ n: clamp(Math.round((g - LIFT - y) / ch), 0, 14), trap: false }) },
    draw: (v) => {
      const s = sixOf(v.n);
      const [hi, lo] = [Math.max(...s), Math.min(...s)];
      const iHi = s.indexOf(hi);
      const iLo = s.indexOf(lo);
      return {
        formula: `$\\text{étendue} = ${hi} - ${lo} = ${hi - lo}$`,
        tone: '',
        svg: `${axis(AX, 14, { g, ch })}${textSvg(AX, 14, 'cagettes', { size: 14, cls: 'is-blue' })}
          ${ribbon(xs(0) - 30, xs(5) + 30, lo, hi, { g, ch })}
          ${v.trap ? ribbon(xs(0) - 46, xs(0) - 34, 0, hi, { g, ch, color: '#e0405e', label: false }) : ''}
          ${s.map((n, i) => stack(xs(i), n, { g, ch, ring: i === iHi || i === iLo ? GOLD : i === 5 ? BLUE : '' })).join('')}
          <path d="M${AX} ${g}H${xs(5) + 34}" stroke="#16203d" stroke-width="2"/>
          ${gripSvg('n', xs(5), g - v.n * ch - LIFT, 'y')}
          ${textSvg(xs(5), g + 24, 'la tienne', { size: 14, cls: 'is-blue' })}
          ${textSvg(530, 120, `la plus grande : ${hi}`, { size: 17, anchor: 'start' })}${textSvg(530, 150, `la plus petite : ${lo}`, { size: 17, anchor: 'start' })}
          ${textSvg(530, 196, `étendue : ${hi} − ${lo} = ${hi - lo}`, { size: 18, anchor: 'start', cls: 'is-blue' })}
          ${v.trap ? textSvg(530, 240, `${hi} : pas l’étendue`, { size: 16, anchor: 'start', cls: 'is-no' }) : ''}`,
        lines: [
          `${labLines(v.n, 'range').join('. ')}.`,
          v.trap
            ? `Le piège : $${hi}$ est la plus grande pile, pas l’étendue : il faut encore retirer $${lo}$.`
            : v.n === 0
              ? 'Une pile vide compte aussi : sa valeur est $0$.'
              : 'Plus le ruban est court, plus les piles sont resserrées.',
        ],
      };
    },
  };
}

function centreBench() {
  const [g, ch, AX] = [334, 18, 40];
  const xs = (i) => 100 + i * 62;
  return {
    tag: 'Tire la sixième pile, range les piles',
    first: { n: 2, sorted: false, trap: false },
    vars: [
      { id: 'n', before: 'une sixième pile de', after: 'cagettes', min: 0, max: 14, size: 2, hook: 'data-ov-lab-x' },
    ],
    cases: [
      { label: 'une pile de 7', set: { n: 7, trap: false } },
      { label: 'le piège : le milieu sans ranger', set: { sorted: false, trap: true } },
    ],
    quests: [
      { ask: 'Donne à la sixième pile la hauteur qui fait une moyenne de 7.', ok: (v) => meanOf(sixOf(v.n)) === 7 },
      { ask: 'Rends la médiane égale à 6.', ok: (v) => medianOf(sixOf(v.n)) === 6 },
    ],
    view: VIEW,
    drag: { n: ([, y]) => ({ n: clamp(Math.round((g - LIFT - y) / ch), 0, 14) }) },
    press: { sort: (v) => ({ sorted: !v.sorted, trap: false }) },
    draw: (v) => {
      const s = sixOf(v.n);
      // the order on the ground: as picked, or ranged; his stack is the one he holds
      const order = s.map((n, i) => ({ n, i }));
      if (v.sorted) order.sort((a, b) => a.n - b.n || a.i - b.i);
      const m = meanOf(s);
      const med = medianOf(s);
      const exact = Math.abs(m * 100 - Math.round(m * 100)) < 1e-9;
      const mid = v.trap ? [order[2], order[3]] : v.sorted ? [order[2], order[3]] : [];
      const wrong = v.trap ? (order[2].n + order[3].n) / 2 : null;
      const mine = order.findIndex((o) => o.i === 5);
      return {
        formula: `$\\dfrac{${s.join(' + ')}}{6} = \\dfrac{${sumOf(s)}}{6} ${exact ? '=' : '\\approx'} ${fx(Math.round(m * 100) / 100)}$`,
        tone: '',
        svg: `${axis(AX, 14, { g, ch })}${textSvg(AX, 14, 'cagettes', { size: 14, cls: 'is-blue' })}
          ${order.map((o, k) => stack(xs(k), o.n, { g, ch, ring: mid.includes(o) ? (v.trap ? '#e0405e' : GOLD) : o.i === 5 ? BLUE : '' })).join('')}
          <path d="M${AX} ${g}H${xs(5) + 34}" stroke="#16203d" stroke-width="2"/>
          ${level(AX, xs(5) + 34, m, { g, ch })}${textSvg(xs(5) + 40, g - m * ch + 6, 'moyenne', { size: 14, anchor: 'start', cls: 'is-blue' })}
          ${gripSvg('n', xs(mine), g - v.n * ch - LIFT, 'y')}
          ${textSvg(xs(mine), g + 24, 'la tienne', { size: 14, cls: 'is-blue' })}
          <g data-press="sort" style="cursor:pointer"><rect x="520" y="22" width="180" height="40" rx="20" fill="#fff" stroke="${BLUE}" stroke-width="2.5"/>${textSvg(610, 48, v.sorted ? 'remettre en vrac' : 'ranger les piles', { size: 16, cls: 'is-blue' })}</g>
          ${textSvg(530, 110, `somme : ${sumOf(s)} cagettes`, { size: 16, anchor: 'start' })}
          ${textSvg(530, 140, `moyenne : ${sumOf(s)} ÷ 6 ${exact ? '=' : '≈'} ${fr(Math.round(m * 100) / 100)}`, { size: 16, anchor: 'start', cls: 'is-blue' })}
          ${textSvg(530, 180, v.sorted ? `médiane : ${fr(med)}` : v.trap ? `au milieu : ${fr(wrong)} ?` : 'médiane : ?', { size: 16, anchor: 'start', cls: v.trap ? 'is-no' : v.sorted ? 'is-ok' : 'is-soft' })}
          ${textSvg(530, 206, v.sorted ? `entre ${order[2].n} et ${order[3].n}` : v.trap ? 'sans ranger' : 'range d’abord', { size: 15, anchor: 'start', cls: 'is-soft' })}`,
        lines: v.trap
          ? [
              `Le piège : au milieu de la liste écrite, $${order[2].n}$ et $${order[3].n}$ donnent $${fx(wrong)}$ ; rangée, la série a pour médiane $${fx(med)}$.`,
            ]
          : [
              `La moyenne, un partage égal : chaque pile aurait $${fx(Math.round(m * 100) / 100)}$ cagettes${exact ? '' : ' environ'}.`,
              v.sorted
                ? `Rangée : ${list(sorted(s))}. Médiane : $${fx(med)}$, à égale distance de $${order[2].n}$ et $${order[3].n}$.`
                : 'Pour la médiane, range d’abord les piles.',
            ],
      };
    },
  };
}

function compareBench() {
  const [g, ch, AX] = [330, 18, 40];
  const rx = (i) => 92 + i * 46;
  const gx = (i) => 372 + i * 46;
  return {
    tag: 'Tire la dernière pile des Reinettes',
    first: { n: 10, trap: false },
    vars: [
      {
        id: 'n',
        before: 'dernière pile des Reinettes :',
        after: 'cagettes',
        min: 0,
        max: 14,
        size: 2,
        hook: 'data-ov-lab-x',
      },
    ],
    cases: [
      { label: 'une pile de 0', set: { n: 0, trap: false } },
      { label: 'le piège : même moyenne', set: { n: 10, trap: true } },
    ],
    quests: [
      {
        ask: 'Rends les deux équipes aussi régulières l’une que l’autre.',
        ok: (v) => rangeOf(teamsOf(v.n).r) === rangeOf(GOLDEN),
      },
      {
        ask: 'Donne aux Reinettes une moyenne plus haute que les Golden, en restant les plus régulières.',
        ok: (v) => meanOf(teamsOf(v.n).r) > meanOf(GOLDEN) && rangeOf(teamsOf(v.n).r) < rangeOf(GOLDEN),
      },
    ],
    settle: (v) => ({ trap: v.trap && v.n === 10 }),
    view: VIEW,
    drag: { n: ([, y]) => ({ n: clamp(Math.round((g - LIFT - y) / ch), 0, 14), trap: false }) },
    draw: (v) => {
      const { r, g: G } = teamsOf(v.n);
      const [mr, mg] = [meanOf(r), meanOf(G)];
      const [er, eg] = [rangeOf(r), rangeOf(G)];
      const team = (s, x) =>
        `${ribbon(x(0) - 26, x(4) + 26, Math.min(...s), Math.max(...s), { g, ch })}${s.map((n, i) => stack(x(i), n, { g, ch, cw: 36, ring: s === r && i === 4 ? BLUE : '' })).join('')}${level(x(0) - 26, x(4) + 26, meanOf(s), { g, ch })}`;
      const verdict =
        er < eg
          ? 'les Reinettes sont les plus régulières'
          : er === eg
            ? 'les deux équipes sont aussi régulières'
            : 'les Golden sont les plus régulières';
      return {
        formula: `$${Math.max(...r)} - ${Math.min(...r)} = ${er} \\qquad ${Math.max(...G)} - ${Math.min(...G)} = ${eg}$`,
        tone: '',
        svg: `${axis(AX, 14, { g, ch })}${textSvg(AX, 14, 'cagettes', { size: 14, cls: 'is-blue' })}
          ${team(r, rx)}${team(G, gx)}
          <path d="M${AX} ${g}H${gx(4) + 30}" stroke="#16203d" stroke-width="2"/>
          ${textSvg((rx(0) + rx(4)) / 2, g + 26, 'Reinettes', { size: 16 })}${textSvg((gx(0) + gx(4)) / 2, g + 26, 'Golden', { size: 16 })}
          ${gripSvg('n', rx(4), g - v.n * ch - LIFT, 'y')}
          ${textSvg(618, 90, 'moyennes', { size: 15, anchor: 'start', cls: 'is-soft' })}${textSvg(618, 116, `${fr(mr)} et ${fr(mg)}`, { size: 17, anchor: 'start', cls: 'is-blue' })}
          ${textSvg(618, 160, 'étendues', { size: 15, anchor: 'start', cls: 'is-soft' })}${textSvg(618, 186, `${er} et ${eg}`, { size: 17, anchor: 'start' })}`,
        lines: [
          `Moyennes : $${fx(mr)}$ et $${fx(mg)}$ ; étendues : $${er}$ et $${eg}$, ${verdict}.`,
          v.trap
            ? `Le piège : même moyenne ne veut pas dire pareilles : les étendues $${er}$ et $${eg}$ départagent.`
            : mr === mg
              ? 'Même moyenne : c’est l’étendue qui départage.'
              : `${mr > mg ? 'Les Reinettes' : 'Les Golden'} cueillent plus en moyenne.`,
        ],
      };
    },
  };
}

/** French typography outside the formulas: a no-break space before « : ; ! ? » and inside « » (PURE). */
const nb = (s) =>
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

const BENCHES = { range: rangeBench, centre: centreBench, compare: compareBench };

/** The bench of a window, as data (PURE): `kit2d/bench.js` mounts it. */
export const benchOf = (lab = {}) => french({ prefix: 'ov', kind: lab.kind, ...BENCHES[lab.kind](lab) });
/** kit2d's `spec.labOf`: the window's `lab: { kind }` mounted into the fiche's column. */
export const labOf = (box, lab, key, kit) => bench(box, benchOf(lab), kit);
