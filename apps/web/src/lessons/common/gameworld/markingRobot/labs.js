/**
 * « Le robot traceur » — the BENCHES of the fiche's windows (kit2d/bench.js, mounted by kit2d/fiche.js ›
 * `labOf(box, lab, key, kit)`): the day's own objects, large, moved by hand. The window's `lab` carries its data
 * (`{ kind, … }`, the story's).
 *   decoupe  the city-stade's ribbon of 27 blocks (three rows of nine): a seam pressed opens or closes; a block pressed
 *            paints its piece alone on the small pitch; the main programme of the pieces' names, the different pieces;
 *   atelier  « carré (côté) »: the square's corner dragged sets the input, the calls typed, the stylo relevé or not at
 *            the end of the definition: the line painted, the stray line when it stays down;
 *   frise    a crossing of L m (its cases) and its teeth: the count and the gap typed — the teeth that fill it, or the
 *            rest, or the tooth on the pavement; and a rosace of m teeth turned by a: whole turns, or not.
 * A bench only shows, it never marks. Its readers are the world's own (`field.js`), tested.
 */
import { bench, clamp, textSvg } from '../kit2d/bench';
import { fr } from '../kit2d/num';
import {
  CITY,
  JOB_NAMES,
  JOBS,
  LEON_SEAMS,
  START,
  cardName,
  judgeCut,
  pieceRun,
  piecesOf,
  runOf,
  twinsOf,
} from './field';

const VIEW = [720, 370];
const BLUE = '#3b6cf6';
const INK = '#16203d';
const RED = '#e0405e';
const r3 = (x) => Math.round(x * 1000) / 1000;
const dec = (v) => fr(r3(v)).replace(',', '{,}');
const n1 = (x) => Math.round(x * 10) / 10;

// ───────────────────────── decoupe: the ribbon cut ─────────────────────────

/** The seams of a mask (bit k − 1 set: the seam after block k is open). PURE. */
export const seamsOf = (mask) => {
  const out = [];
  for (let k = 1; k < CITY.length; k += 1) if (Math.floor(mask / 2 ** (k - 1)) % 2) out.push(k);
  return out;
};
/** A list of seams as a mask. PURE. */
export const maskOf = (seams) => seams.reduce((m, k) => m + 2 ** (k - 1), 0);
const BOX = (i) => [16 + (i % 9) * 78, 176 + Math.floor(i / 9) * 62, 70, 40];
const shortOf = (b) =>
  ({
    penDown: '✎ baissé',
    penUp: '✎ relevé',
    forward: `avancer ${fr(b.args?.[0])}`,
    turnLeft: `↺ ${b.args?.[0]}°`,
    turnRight: `↻ ${b.args?.[0]}°`,
  })[b.op] ?? b.op;
const JOB_FILL = { A: '#e7eefe', B: '#fdf1dc', C: '#e3f5ea', D: '#fdf1dc', E: '#e7eefe' };

function decoupeBench() {
  const plane = { k: 8.5, x: 470, y: 140 };
  const px = ([x, y]) => [n1(plane.x + plane.k * x), n1(plane.y - plane.k * y)];
  return {
    tag: 'Ouvre ou ferme les coutures du ruban, touche un bloc : son morceau est peint seul',
    first: { mask: 0, lit: 0 },
    vars: [],
    cases: [
      { label: 'le découpage de Léon', set: { mask: maskOf(LEON_SEAMS), lit: 19 } },
      { label: 'sans coupe', set: { mask: 0, lit: 0 } },
    ],
    quests: [
      {
        ask: 'Coupe le ruban : chaque morceau, un seul travail du robot.',
        ok: (v) => judgeCut(seamsOf(v.mask)).ok === true,
      },
      { ask: 'Coupe comme Léon, tous les six blocs.', ok: (v) => v.mask === maskOf(LEON_SEAMS) },
    ],
    settle: (v) => ({ mask: clamp(v.mask, 0, 2 ** 26 - 1) }),
    view: VIEW,
    press: {
      seam: (v, arg) => {
        const bit = 2 ** (Number(arg) - 1);
        return { mask: Math.floor(v.mask / bit) % 2 ? v.mask - bit : v.mask + bit };
      },
      block: (v, arg) => ({ lit: Number(arg) + 1 }),
    },
    draw: (v) => {
      const seams = seamsOf(v.mask);
      const pieces = piecesOf(CITY, seams);
      const lit = v.lit ? pieces.find((p) => v.lit >= p.from && v.lit <= p.to) : null;
      const run = lit ? pieceRun(CITY, lit, START) : runOf(CITY, START);
      let s = `<rect x="${plane.x - 8}" y="${plane.y - 13.5 * plane.k - 8}" width="${29 * plane.k + 16}" height="${13.5 * plane.k + 16}" rx="6" fill="#dcefd8"/>`;
      for (const g of run.segs) {
        const [ax, ay] = px(g.a);
        const [bx, by] = px(g.b);
        s += `<line x1="${ax}" y1="${ay}" x2="${bx}" y2="${by}" stroke="${BLUE}" stroke-width="5" stroke-linecap="round"/><line x1="${ax}" y1="${ay}" x2="${bx}" y2="${by}" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/>`;
      }
      CITY.forEach((b, i) => {
        const [x, y, w, h] = BOX(i);
        const on = lit && i + 1 >= lit.from && i + 1 <= lit.to;
        s += `<g data-press="block:${i}" style="cursor:pointer"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6" fill="${on ? '#ffe28a' : JOB_FILL[JOBS[i]]}" stroke="${BLUE}" stroke-width="1.5"/>${textSvg(x + w / 2, y + 26, shortOf(b), { size: 13 })}</g>`;
      });
      for (let k = 1; k < CITY.length; k += 1) {
        const [x, y, w, h] = BOX(k - 1);
        const open = seams.includes(k);
        const cx = k % 9 === 0 ? x + w + 4 : x + w + 4;
        s += `<g data-press="seam:${k}" style="cursor:pointer"><rect x="${cx - 6}" y="${y - 4}" width="12" height="${h + 8}" fill="transparent"/><line x1="${cx}" y1="${y - 4}" x2="${cx}" y2="${y + h + 4}" stroke="${open ? RED : '#c9d3e6'}" stroke-width="${open ? 4 : 2}" stroke-dasharray="${open ? '' : '3 3'}"/></g>`;
      }
      const tw = twinsOf(pieces);
      const two = pieces.find((p) => new Set(JOBS.slice(p.from - 1, p.to)).size > 1);
      const names = pieces.map((p) => (new Set(JOBS.slice(p.from - 1, p.to)).size > 1 ? '?' : cardName(p)));
      const verdict = judgeCut(seams);
      s += textSvg(16, 40, `${pieces.length} morceau${pieces.length > 1 ? 'x' : ''}`, { size: 22, anchor: 'start' });
      s += textSvg(16, 76, `${tw.cards.length} à écrire`, { size: 22, anchor: 'start', cls: 'is-blue' });
      s += textSvg(16, 112, lit ? `morceau ${lit.from}–${lit.to} : ${fr(run.painted)} m peints` : 'tout le ruban', {
        size: 16,
        anchor: 'start',
        cls: 'is-soft',
      });
      return {
        formula:
          pieces.length > 1 && pieces.length <= 6
            ? `$\\text{${names.join(' ; ')}}$`
            : `$${pieces.length}\\ \\text{morceau${pieces.length > 1 ? 'x' : ''}}$`,
        tone: verdict.ok ? 'ok' : two && seams.length ? 'no' : '',
        svg: s,
        lines: [
          verdict.ok
            ? 'Chaque morceau fait un seul travail : les deux zones sont jumelles, on en écrit une.'
            : two && seams.length
              ? `Le morceau ${two.from}–${two.to} fait deux travaux : ${[...new Set(JOBS.slice(two.from - 1, two.to))].map((j) => JOB_NAMES[j]).join(' et ')}.`
              : 'Coupe là où un travail du robot finit.',
          `$${pieces.length}$ morceau${pieces.length > 1 ? 'x' : ''}, $${tw.cards.length}$ à écrire : les jumeaux (mêmes blocs, mêmes nombres) s’écrivent une seule fois.`,
        ],
      };
    },
  };
}

// ───────────────────────── atelier: « carré (côté) » ─────────────────────────

function atelierBench(lab) {
  const k = 100;
  const O = [70, 330];
  return {
    tag: 'Tire le coin du carré : l’appel choisit son côté',
    first: { side: typeof lab.first === 'number' ? lab.first : 1.3, calls: 2, up: 1 },
    vars: [
      { id: 'side', before: 'carré (', after: ')', min: 0.2, max: 2.4, digits: 1, size: 3, hook: 'data-rb-lab-x' },
      { id: 'calls', before: 'appels :', min: 1, max: 3, size: 1 },
    ],
    cases: [
      { label: 'le plot de Romane : stylo laissé baissé', set: { side: 0.4, calls: 2, up: 0 } },
      { label: 'la case de la marelle', set: { side: 0.6, calls: 1, up: 1 } },
    ],
    quests: [
      { ask: 'Un seul appel qui peint $6$ m de ligne.', ok: (v) => v.calls === 1 && r3(4 * v.side) === 6 },
      {
        ask: 'Deux appels qui peignent $8$ m, sans ligne en trop.',
        ok: (v) => v.calls === 2 && v.up === 1 && r3(8 * v.side) === 8,
      },
    ],
    settle: (v) => ({ side: clamp(r3(v.side), 0.2, 2.4), calls: clamp(v.calls, 1, 3) }),
    view: VIEW,
    drag: {
      corner: ([x], v) => {
        const K = k * Math.min(1, 560 / (v.calls * (v.side + 0.3) * k));
        return { side: clamp(Math.round(((x - O[0]) / K) * 10) / 10, 0.2, 2.4) };
      },
    },
    press: { up: (v) => ({ up: v.up ? 0 : 1 }) },
    draw: (v) => {
      const gap = 0.3;
      const scale = Math.min(1, 560 / (v.calls * (v.side + gap) * k));
      const K = k * scale;
      let s = '';
      for (let i = 0; i < v.calls; i += 1) {
        const x = O[0] + i * (v.side + gap) * K;
        s += `<rect x="${n1(x)}" y="${n1(O[1] - v.side * K)}" width="${n1(v.side * K)}" height="${n1(v.side * K)}" fill="none" stroke="${BLUE}" stroke-width="6"/>`;
        if (!v.up && i + 1 < v.calls)
          s += `<line x1="${n1(x)}" y1="${O[1]}" x2="${n1(x + (v.side + gap) * K)}" y2="${O[1]}" stroke="${RED}" stroke-width="6"/>`;
      }
      const cx = O[0] + v.side * K;
      const cy = O[1] - v.side * K;
      s += `<g data-drag="corner" style="cursor:grab"><circle cx="${n1(cx)}" cy="${n1(cy)}" r="22" fill="#fff" stroke="${INK}" stroke-width="3"/><circle cx="${n1(cx)}" cy="${n1(cy)}" r="8" fill="${BLUE}"/></g>`;
      s += `<g data-press="up" style="cursor:pointer"><rect x="520" y="20" width="190" height="44" rx="22" fill="${v.up ? '#fff' : '#fdeedd'}" stroke="${v.up ? BLUE : '#d9730d'}" stroke-width="2.5"/>${textSvg(615, 48, v.up ? 'stylo relevé ✓' : 'stylo baissé !', { size: 16, cls: v.up ? 'is-blue' : 'is-no' })}</g>`;
      const one = r3(4 * v.side);
      const stray = v.up ? 0 : r3((v.calls - 1) * (v.side + gap));
      return {
        formula: `$\\text{carré}(${dec(v.side)}) : 4 \\times ${dec(v.side)} = ${dec(one)}$ m`,
        tone: stray ? 'no' : '',
        svg: s,
        lines: [
          `$${v.calls}$ appel${v.calls > 1 ? 's' : ''} : $${v.calls} \\times ${dec(one)} = ${dec(v.calls * one)}$ m de ligne.`,
          stray
            ? `Le stylo reste baissé : $${dec(stray)}$ m de ligne en trop entre les carrés.`
            : 'Le bloc se termine stylo relevé : rien n’est peint entre deux appels.',
        ],
      };
    },
  };
}

// ───────────────────────── frise: the teeth and the rosace ─────────────────────────

const PASSAGES = [5.95, 7.65, 6.3];
function friseBench() {
  return {
    tag: 'Le nombre de tours et l’espace : la frise remplit-elle le passage ?',
    first: { L: PASSAGES[0], c: 0.5, g: 0.2, n: 5, m: 6, a: 50 },
    vars: [
      { id: 'n', before: 'répéter', after: 'fois', min: 1, max: 20, size: 2, hook: 'data-rb-lab-x' },
      { id: 'g', before: 'espace', after: 'm', min: 0, max: 1, digits: 2, size: 4 },
      { id: 'm', before: 'rosace :', after: 'dents', min: 2, max: 12, size: 2 },
      { id: 'a', before: 'tourner de', after: '°', min: 10, max: 180, size: 3 },
    ],
    cases: [
      { label: 'le passage de 7,65 m', set: { L: PASSAGES[1] } },
      { label: 'le passage de 6,3 m', set: { L: PASSAGES[2] } },
      { label: 'le piège : l’espace oublié', set: { L: PASSAGES[0], g: 0, n: 11 } },
    ],
    quests: [
      {
        ask: 'Remplis pile le passage de $7{,}65$ m avec des dents espacées de $0{,}35$ m.',
        ok: (v) => v.L === PASSAGES[1] && r3(v.g) === 0.35 && r3(v.n * (v.c + v.g)) === v.L,
      },
      { ask: 'Ferme une rosace de $8$ dents en un tour.', ok: (v) => v.m === 8 && v.m * v.a === 360 },
    ],
    settle: (v) => ({ n: clamp(v.n, 1, 20), g: clamp(r3(v.g), 0, 1) }),
    view: VIEW,
    press: { more: (v) => ({ n: Math.min(20, v.n + 1) }), less: (v) => ({ n: Math.max(1, v.n - 1) }) },
    draw: (v) => {
      const k = Math.min(80, 660 / v.L);
      const X0 = 30;
      const base = 130;
      const step = v.c + v.g;
      const end = r3(v.n * step);
      let s = `<rect x="0" y="40" width="720" height="110" fill="#e6e8ee"/><rect x="${n1(X0 + v.L * k)}" y="40" width="${n1(720 - X0 - v.L * k)}" height="110" fill="#d5d9e2"/><rect x="0" y="40" width="${X0}" height="110" fill="#d5d9e2"/>`;
      for (let i = 0; i < v.n; i += 1) {
        const x = X0 + i * step * k;
        const out = r3(i * step + v.c) > v.L;
        s += `<path d="M${n1(x)} ${base}l${n1(v.c * k)} 0l${n1((-v.c * k) / 2)} ${n1(-0.866 * v.c * k)}z" fill="none" stroke="${out ? RED : BLUE}" stroke-width="4" stroke-linejoin="round"/>`;
      }
      s += `<g data-press="less" style="cursor:pointer"><circle cx="40" cy="20" r="16" fill="#fff" stroke="${BLUE}" stroke-width="2.5"/>${textSvg(40, 26, '−', { size: 20, cls: 'is-blue' })}</g><g data-press="more" style="cursor:pointer"><circle cx="80" cy="20" r="16" fill="#fff" stroke="${BLUE}" stroke-width="2.5"/>${textSvg(80, 26, '+', { size: 20, cls: 'is-blue' })}</g>`;
      // the rosace: m teeth around a point, each turned by a
      const [RX, RY, RK] = [560, 270, 70];
      for (let i = 0; i < v.m; i += 1) {
        const t = (i * v.a * Math.PI) / 180;
        const p = (d) => [n1(RX + RK * Math.cos(t + d)), n1(RY - RK * Math.sin(t + d))];
        const [bx, by] = p(0);
        const [cx2, cy2] = p(Math.PI / 3);
        s += `<path d="M${RX} ${RY}L${bx} ${by}L${cx2} ${cy2}z" fill="none" stroke="${BLUE}" stroke-width="3"/>`;
      }
      const turns = (v.m * v.a) / 360;
      const fits = Math.abs(end - v.L) < 1e-9;
      return {
        formula: `$${v.n} \\times (${dec(v.c)} + ${dec(v.g)}) = ${dec(end)}$ m`,
        tone: fits ? 'ok' : end > v.L ? 'no' : '',
        svg: s,
        lines: [
          fits
            ? `La dernière dent touche le trottoir : $${dec(v.L)} \\div ${dec(step)} = ${v.n}$.`
            : end > v.L
              ? `La frise dépasse le passage de $${dec(v.L)}$ m : une dent est sur le trottoir.`
              : `Il reste $${dec(r3(v.L - end))}$ m jusqu’au trottoir.`,
          `Rosace : $${v.m} \\times ${v.a}^\\circ = ${v.m * v.a}^\\circ$ ${Number.isInteger(turns) ? '— des tours complets.' : '— le tour n’est pas complet.'}`,
        ],
      };
    },
  };
}

/** French typography outside the formulas: a no-break space before « : ; ! ? » and inside « » (PURE). */
const nbs = (s) =>
  typeof s === 'string'
    ? s
        .split(/(\$[^$]*\$)/)
        .map((p, i) => (i % 2 ? p : p.replace(/ ([:;!?»])/g, ' $1').replace(/« /g, '« ')))
        .join('')
    : s;
const french = (spec) => ({
  ...spec,
  tag: nbs(spec.tag),
  cases: spec.cases?.map((c) => ({ ...c, label: nbs(c.label) })),
  quests: spec.quests?.map((q) => ({ ...q, ask: nbs(q.ask) })),
  vars: spec.vars?.map((f) => ({
    ...f,
    before: nbs(f.before),
    after: typeof f.after === 'function' ? (v) => nbs(f.after(v)) : nbs(f.after),
  })),
  draw: (v) => {
    const d = spec.draw(v);
    return { ...d, lines: d.lines?.map(nbs) };
  },
});

const BENCHES = { decoupe: decoupeBench, atelier: atelierBench, frise: friseBench };

/** The bench of a window, as data (PURE): `kit2d/bench.js` mounts it. */
export const benchOf = (lab = {}) => french({ prefix: 'rb', kind: lab.kind, ...BENCHES[lab.kind](lab) });
/** kit2d's `spec.labOf`: the window's `lab` (its kind and the story's data) mounted into the fiche's column. */
export const labOf = (box, lab, key, kit) => bench(box, benchOf(lab), kit);
