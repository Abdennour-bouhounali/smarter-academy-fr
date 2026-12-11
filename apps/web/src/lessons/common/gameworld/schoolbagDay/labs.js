/**
 * « La pesée des cartables » — the BENCHES of the fiche's windows (kit2d/bench.js, mounted by kit2d/fiche.js ›
 * `labOf(box, lab, key, kit)`): the day's own boards, large, moved by hand (owner, 2026-12-11). The window's `lab` carries
 * its data (`{ kind, axis, masses | counts }`, the story's). Every board is the world's orthonormal one: 1 kg across is
 * 1 bag up (field.js › boardOf).
 *   classe  he slides a new bag along the masses: it lands on its class's bar; its class zoomed, left bound in;
 *   tracer  he sorts Nolan's raw sheet and his own bag card by card: the bars rise, the heights' sum against the total;
 *   groupe  he moves a bound (and turns « au moins » / « moins de »): the group's bars lit, its share on 100 cells.
 * Pure readers (`labLines`, `withBag`, `sortedCounts`, `groupCount`) are tested; a bench only shows, it never marks.
 */
import { bench, clamp, gripSvg, textSvg } from '../kit2d/bench';
import { fr } from '../kit2d/num';
import {
  barsSvg,
  boardOf,
  cellAt,
  cellSvg,
  classOf,
  countIn,
  countsOf,
  doubleCount,
  kg,
  kg1,
  litSvg,
  loOf,
  percentOf,
  sumOf,
} from './field';

const cl = (lo) => `$[${lo}\\,;${lo + 1}[$`;
/** A class as a drawing writes it (« [6 ; 7[ »). */
const clTxt = (lo) => `[${lo} ; ${lo + 1}[`;
const dec = (v, digits = 1) => fr(v, digits).replace(',', '{,}');

/** What each lab may be given and what it starts on: [min, max, first]; 'groupe' takes whole bounds only. */
export const LAB_RANGE = { classe: [2, 8.9, 6.3], tracer: [3, 8.9, 6], groupe: [2, 9, 5] };

/** What the lab writes for the number typed (PURE). */
export function labLines(lab, v) {
  const A = lab.axis;
  if (lab.kind === 'groupe') {
    const total = sumOf(lab.counts);
    const n = countIn(A, lab.counts, v, A.start + A.count * A.step);
    return [
      `Au moins $${v}$ kg : $${n}$ cartables sur $${total}$.`,
      `$\\dfrac{${n}}{${total}} = ${dec(n / total, 2)} = ${dec(percentOf(n, total))}\\,\\%$`,
    ];
  }
  const t = Math.round(v * 10);
  const k = classOf(A, t);
  const lo = loOf(A, k);
  const counts = countsOf({ ...A, count: Math.max(A.count, k + 1) }, [...lab.masses, t]);
  const first = `$${lo} \\leqslant ${dec(v)} < ${lo + 1}$ : la classe ${cl(lo)}.`;
  if (lab.kind === 'tracer')
    return [
      k >= A.count ? `${first} Une classe de plus s’ouvre.` : first,
      `Les hauteurs : $${counts.join(' + ')} = ${sumOf(counts)}$.`,
    ];
  return [first, `Sa barre monte de $${counts[k] - 1}$ à $${counts[k]}$.`];
}

// ───────────────────────── the benches ─────────────────────────

const VIEW = [720, 370];
const ORANGE = '#d9730d';
const BLUE = '#3b6cf6';
const T = (t) => kg(t); // a mass in tenths, as said (63 → « 6,3 »)
const ALL = (n) => Array.from({ length: n }, (_, i) => i);

/** The counts of the bags of the « classe » bench with his new bag `t` (tenths) on top of its class. PURE. */
export function withBag(A, masses, t) {
  const counts = countsOf(A, masses);
  const k = classOf(A, t);
  return { counts, k, after: counts.map((c, i) => (i === k ? c + 1 : c)) };
}
/** Two neighbour bars of the same height, one of them his bag's (PURE). */
export const evenNeighbour = (after, k) => after[k] === after[k - 1] || after[k] === after[k + 1];

function classeBench(lab) {
  const A = lab.axis;
  const G = boardOf({ gx: 52, gy: 306, unit: 32, xMax: 9, yMax: 8, id: 'lc' });
  const [Z0, ZW, ZY] = [410, 220, 236]; // his bag’s class, zoomed: lo … lo + 1 across 220 px
  const t10 = (v) => Math.round(v.m * 10);
  return {
    tag: 'Glisse le cartable sur l’axe des masses',
    first: { m: LAB_RANGE.classe[2], trap: false },
    vars: [
      {
        id: 'm',
        before: 'un cartable de',
        after: 'kg',
        min: LAB_RANGE.classe[0],
        max: LAB_RANGE.classe[1],
        digits: 1,
        size: 3,
        hook: 'data-sb-lab-x',
      },
    ],
    cases: [
      { label: '2 kg pile', set: { m: 2, trap: false } },
      { label: 'le piège : 7 kg pile', set: { m: 7, trap: true } },
    ],
    quests: [
      { ask: 'Fais grandir la barre de $[7\\,;8[$ avec le cartable le plus léger possible.', ok: (v) => t10(v) === 70 },
      {
        ask: 'Pose le cartable pour que deux barres voisines aient la même hauteur.',
        ok: (v) => {
          const { after, k } = withBag(A, lab.masses, t10(v));
          return evenNeighbour(after, k);
        },
      },
    ],
    settle: (v) => ({ trap: v.trap && t10(v) === 70 }),
    view: VIEW,
    drag: { bag: ([x]) => ({ m: clamp(Math.round(((x - G.px(0)) / G.unit) * 10) / 10, 2, 8.9), trap: false }) },
    draw: (v) => {
      const t = t10(v);
      const { counts, k, after } = withBag(A, lab.masses, t);
      const lo = loOf(A, k);
      const [cx, cy] = cellAt(G, lo, counts[k]);
      const zx = (x) => Z0 + (x - lo) * ZW;
      const ticks = ALL(11)
        .map(
          (i) =>
            `<line x1="${zx(lo + i / 10)}" y1="${ZY - (i % 5 ? 8 : 14)}" x2="${zx(lo + i / 10)}" y2="${ZY}" stroke="#16203d" stroke-width="${i % 5 ? 1.5 : 2.5}"/>`,
        )
        .join('');
      const total = sumOf(after);
      return {
        formula: `$${lo} \\leqslant ${dec(v.m)} < ${lo + 1}$`,
        tone: '',
        svg: `${litSvg(G, lo)}${G.svg}${barsSvg(G, A, counts)}
          ${v.trap ? cellSvg(...cellAt(G, lo - 1, counts[k - 1]), G.unit, { cls: 'is-grey' }) : ''}
          ${cellSvg(cx, cy, G.unit, { cls: 'is-mark' })}
          <line x1="${G.px(v.m)}" y1="${cy + G.unit / 2}" x2="${G.px(v.m)}" y2="${G.gy}" stroke="${BLUE}" stroke-width="2" stroke-dasharray="4 4"/>
          ${gripSvg('bag', cx, cy, 'x')}
          ${textSvg(Z0, 40, `ce cartable : ${T(t)} kg`, { size: 18, anchor: 'start' })}
          ${textSvg(Z0, 72, `la barre ${clTxt(lo)} : ${counts[k]} → ${after[k]}`, { size: 17, anchor: 'start', cls: 'is-blue' })}
          ${textSvg(Z0, 102, `en tout : ${total} cartables`, { size: 16, anchor: 'start', cls: 'is-soft' })}
          <line x1="${Z0}" y1="${ZY}" x2="${Z0 + ZW}" y2="${ZY}" stroke="#16203d" stroke-width="3"/>${ticks}
          <rect x="${Z0}" y="${ZY - 30}" width="${ZW}" height="16" rx="4" fill="${BLUE}" fill-opacity=".14"/>
          <circle cx="${Z0}" cy="${ZY}" r="8" fill="${BLUE}"/><circle cx="${Z0 + ZW}" cy="${ZY}" r="8" fill="#fff" stroke="${BLUE}" stroke-width="3"/>
          ${textSvg(Z0, ZY + 28, lo, { size: 17 })}${textSvg(Z0 + ZW, ZY + 28, lo + 1, { size: 17 })}
          ${textSvg(Z0, ZY + 50, 'dedans', { size: 15, cls: 'is-ok' })}${textSvg(Z0 + ZW, ZY + 50, `ouvre ${clTxt(lo + 1)}`, { size: 15, cls: 'is-soft' })}
          <path d="M ${zx(v.m)} ${ZY - 52} v 44" stroke="${BLUE}" stroke-width="4"/>${textSvg(clamp(zx(v.m), Z0 + 24, Z0 + ZW - 24), ZY - 60, T(t), { size: 16, cls: 'is-blue' })}`,
        lines: [
          labLines({ ...lab, kind: 'classe' }, v.m).join(' '),
          v.trap
            ? `Le piège : $7$ kg pile n’est pas dans ${cl(6)}, il ferme cette classe et ouvre ${cl(7)}.`
            : t % 10 === 0
              ? `$${lo}$ kg pile : la borne de gauche est dans sa classe.`
              : `La hauteur d’une barre est l’effectif de sa classe : $${total}$ cartables en tout.`,
        ],
      };
    },
  };
}

/** The bars of the « tracer » bench: the sheet's masses he has sorted (and his own one), each counted once — or, the
 * trap, a mass on a bound counted in both classes it touches. PURE. */
export function sortedCounts(A, masses, sorted, twice = false) {
  const values = sorted.map((i) => masses[i]);
  const count = Math.max(A.count, ...values.map((t) => classOf(A, t) + 1));
  const B = { ...A, count };
  return twice ? doubleCount(B, values) : countsOf(B, values);
}

function tracerBench(lab) {
  const A = lab.axis;
  const G = boardOf({ gx: 46, gy: 312, unit: 30, xMax: 10, yMax: 6, id: 'lt' });
  const N = lab.masses.length + 1; // the sheet and his own bag
  const masses = (v) => [...lab.masses, Math.round(v.x * 10)];
  const CW = 54;
  const C0 = 360 - ((N - 1) * 56 + CW) / 2;
  return {
    tag: 'Range la feuille, carte par carte',
    first: { x: 5, sorted: [], twice: false },
    vars: [
      { id: 'x', before: 'mon cartable :', after: 'kg', min: 3, max: 9.9, digits: 1, size: 3, hook: 'data-sb-lab-x' },
    ],
    cases: [
      { label: 'tout ranger', set: { sorted: ALL(N), twice: false } },
      { label: 'le piège : compter deux fois', set: (v) => ({ sorted: ALL(N), twice: true, twiceX: v.x }) },
    ],
    quests: [
      {
        ask: `Range les ${N} cartables, le tien compris : la somme des hauteurs fait ${N}.`,
        ok: (v) => v.sorted.length === N && !v.twice,
      },
      {
        ask: 'Donne à ton cartable une masse qui ouvre une classe de plus, et range-le.',
        ok: (v) => v.x >= 8 && v.sorted.includes(N - 1) && !v.twice,
      },
    ],
    settle: (v) => ({ twice: v.twice && v.twiceX === v.x }),
    view: VIEW,
    press: {
      card: (v, i) => {
        const n = Number(i);
        return { sorted: v.sorted.includes(n) ? v.sorted.filter((s) => s !== n) : [...v.sorted, n], twice: false };
      },
    },
    draw: (v) => {
      const all = masses(v);
      const counts = sortedCounts(A, all, v.sorted, v.twice);
      const sum = sumOf(counts);
      const B = { ...A, count: counts.length };
      const cols = counts.map((c, i) =>
        v.sorted
          .filter((s) => classOf(B, all[s]) === i)
          .map((s) => ({ label: kg1(all[s]), cls: s === N - 1 ? 'is-mark' : '' }))
          .concat(
            Array(Math.max(0, c - v.sorted.filter((s) => classOf(B, all[s]) === i).length)).fill({ cls: 'is-grey' }),
          ),
      );
      const extra = counts.length > A.count;
      const cards = all
        .map((t, i) => {
          const x = C0 + i * 56;
          const done = v.sorted.includes(i);
          const mine = i === N - 1;
          return `<g data-press="card:${i}" style="cursor:pointer"><rect x="${x}" y="14" width="${CW}" height="40" rx="8" fill="${done ? '#eef1f7' : mine ? '#fff1c7' : '#fff8dc'}" stroke="${done ? '#b8c1d9' : mine ? '#f2b84b' : '#d9c98f'}" stroke-width="2" ${done ? 'stroke-dasharray="5 4"' : ''}/>${textSvg(x + CW / 2, 40, kg1(t), { size: 16, cls: done ? 'is-soft' : '' })}</g>`;
        })
        .join('');
      return {
        formula: `$${counts.join(' + ')} = ${sum}$`,
        tone: v.twice ? 'no' : sum === N ? 'ok' : '',
        svg: `${cards}${textSvg(C0, 78, `la feuille de Nolan, et ton cartable : ${v.sorted.length} rangé${v.sorted.length > 1 ? 's' : ''} sur ${N}`, { size: 15, anchor: 'start', cls: 'is-soft' })}
          ${extra ? litSvg(G, loOf(A, A.count), loOf(A, counts.length)) : ''}${G.svg}${barsSvg(G, B, cols)}
          ${textSvg(400, 190, `la somme des hauteurs : ${sum}`, { size: 18, anchor: 'start', cls: v.twice ? 'is-no' : sum === N ? 'is-ok' : 'is-blue' })}
          ${textSvg(400, 220, `l’effectif total : ${N} cartables`, { size: 16, anchor: 'start', cls: 'is-soft' })}
          ${extra ? textSvg(400, 260, `${counts.length - A.count === 1 ? 'une classe de plus' : `${counts.length - A.count} classes de plus`} : ${clTxt(loOf(A, A.count))}${counts.length - A.count > 1 ? ' …' : ''}`, { size: 16, anchor: 'start', cls: 'is-blue' }) : ''}`,
        lines: [
          v.twice
            ? `Le piège : une masse pile sur une borne comptée dans ses deux classes : la somme fait $${sum}$, pas $${N}$.`
            : sum === N
              ? `Chaque cartable est dans une classe, et une seule : $${sum}$ en tout.`
              : `Encore $${N - sum}$ cartable${N - sum > 1 ? 's' : ''} à ranger : la somme doit faire $${N}$.`,
          extra && v.sorted.includes(N - 1)
            ? `Ton cartable de $${dec(v.x)}$ kg est hors des classes : une classe de plus s’ouvre.`
            : 'La borne de gauche est dans sa classe, celle de droite non.',
        ],
      };
    },
  };
}

/** The group « au moins b kg » (up) or « moins de b kg » of a board: its count, or null when b cuts a class. PURE. */
export function groupCount(A, counts, b, up) {
  const end = A.start + A.count * A.step;
  if (!Number.isInteger((b - A.start) / A.step)) return null;
  return up ? countIn(A, counts, b, end) : countIn(A, counts, A.start, b);
}

function groupeBench(lab) {
  const A = lab.axis;
  const C = lab.counts;
  const total = sumOf(C);
  const G = boardOf({ gx: 46, gy: 318, unit: 32, xMax: 9, yMax: 8, id: 'lg' });
  const end = A.start + A.count * A.step;
  const [HX, HY, HC] = [470, 112, 20]; // the hundred cells: 10 × 10 of 20 px
  return {
    tag: 'Déplace la borne du groupe',
    first: { b: 6, up: true, slip: '' },
    vars: [
      { id: 'b', before: 'la borne :', after: 'kg', min: A.start, max: end, digits: 1, size: 3, hook: 'data-sb-lab-x' },
    ],
    cases: [
      { label: 'au moins 2 : tous', set: { b: A.start, up: true } },
      { label: 'le piège : 11 %', set: { b: 5, up: true, slip: '5:1' } },
      { label: 'le piège : 5,5 kg', set: { b: 5.5 } },
    ],
    quests: [
      {
        ask: 'Trouve le groupe « au moins … kg » qui fait $44\\,\\%$ des cartables.',
        ok: (v) => v.up && v.b === 5 && !v.slip,
      },
      { ask: 'Trouve le groupe « moins de … kg » qui fait $24\\,\\%$ des cartables.', ok: (v) => !v.up && v.b === 4 },
    ],
    settle: (v) => ({ slip: v.slip === `${v.b}:${v.up ? 1 : 0}` ? v.slip : '' }),
    view: VIEW,
    drag: { b: ([x]) => ({ b: clamp(Math.round(((x - G.px(0)) / G.unit) * 2) / 2, A.start, end) }) },
    press: { up: (v) => ({ up: !v.up }) },
    draw: (v) => {
      const n = groupCount(A, C, v.b, v.up);
      const [a, z] = v.up ? [v.b, end] : [A.start, v.b];
      const cut = n === null;
      const pct = cut ? 0 : percentOf(n, total);
      const shown = v.slip ? n : (n ?? 0) * (100 / total);
      const cells = ALL(100)
        .map((i) => {
          const on = i < shown;
          return `<rect x="${HX + (i % 10) * HC}" y="${HY + 9 * HC - Math.floor(i / 10) * HC}" width="${HC - 2}" height="${HC - 2}" rx="3" fill="${on ? (v.slip ? ORANGE : BLUE) : '#eef1f7'}" stroke="${on ? 'none' : '#d5dbea'}"/>`;
        })
        .join('');
      const say = v.up ? 'au moins' : 'moins de';
      return {
        formula: cut
          ? `$${dec(v.b)} \\text{ coupe } [${Math.floor(v.b)}\\,;${Math.floor(v.b) + 1}[$`
          : `$\\dfrac{${n}}{${total}} = ${dec(n / total, 2)} = ${dec(pct)}\\,\\%$`,
        tone: cut || v.slip ? 'no' : '',
        svg: `${cut ? '' : litSvg(G, a, z)}${G.svg}${barsSvg(
          G,
          A,
          C.map((c, i) =>
            Array.from({ length: c }, () => ({ cls: !cut && loOf(A, i) >= a && loOf(A, i) < z ? 'is-mark' : '' })),
          ),
        )}
          <line x1="${G.px(v.b)}" y1="${G.gy}" x2="${G.px(v.b)}" y2="${G.gy - G.h - 8}" stroke="${cut ? ORANGE : BLUE}" stroke-width="3" stroke-dasharray="7 5"/>
          ${gripSvg('b', G.px(v.b), G.gy - G.h - 20, 'x')}
          <g data-press="up" style="cursor:pointer"><rect x="${HX - 4}" y="22" width="204" height="40" rx="20" fill="#fff" stroke="${BLUE}" stroke-width="2.5"/>${textSvg(HX + 98, 48, `${say} ${dec(v.b).replace('{,}', ',')} kg ⇄`, { size: 17, cls: 'is-blue' })}</g>
          ${textSvg(HX + 98, 92, cut ? 'le groupe ne se lit pas' : v.slip ? `${n} cases : ${n} %` : `${n} sur ${total} : ${n} × 4 = ${dec(pct)} cases`, { size: 16, cls: cut || v.slip ? 'is-no' : 'is-blue' })}
          ${cells}`,
        lines: cut
          ? [
              `Le piège : la borne $${dec(v.b)}$ est au milieu de ${cl(Math.floor(v.b))} : on ne sait pas combien de ses cartables pèsent ${say} $${dec(v.b)}$ kg.`,
            ]
          : [
              `${v.up ? 'Au moins' : 'Moins de'} $${dec(v.b)}$ kg : $${n}$ cartables sur $${total}$, ${a < z ? `les barres de ${cl(a)} à ${cl(z - 1)}` : 'aucune barre'}.`,
              v.slip
                ? `Le piège : $${n}$ cartables sur $${total}$, ce n’est pas $${n}\\,\\%$ : on divise par $${total}$.`
                : `Chaque cartable vaut $100 \\div ${total} = ${100 / total}$ cases sur $100$.`,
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

const BENCHES = { classe: classeBench, tracer: tracerBench, groupe: groupeBench };

/** The bench of a window, as data (PURE): `kit2d/bench.js` mounts it. */
export const benchOf = (lab = {}) => french({ prefix: 'sb', kind: lab.kind, ...BENCHES[lab.kind](lab) });
/** kit2d's `spec.labOf`: the window's `lab` (its kind and the story's data) mounted into the fiche's column. */
export const labOf = (box, lab, key, kit) => bench(box, benchOf(lab), kit);
