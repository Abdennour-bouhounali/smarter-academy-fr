/**
 * « Le chantier du préau » — the BENCHES of the fiche's windows (kit2d/bench.js, mounted by kit2d/fiche.js ›
 * `labOf(box, lab, key, kit)`): the story's own things moved by hand. 'outil' — a frame whose parts he labels (a press
 * turns a part from nothing to « connu » to « ? »), the four jigs lighting live: which lock; 'resoudre' — the chevron's
 * end dragged (its length, its angle about A): the five measures of the piece, the other angle by 90°; 'accoles' — the
 * truss's ridge S, its feet A and B dragged: the common montant, both pans, both angles. A bench only shows: it never
 * marks him.
 */
import { bench, clamp, gripSvg, textSvg } from '../kit2d/bench';
import { JIGS, JIG_NAME, atanD, cosD, locksOf, round, sinD } from './field';

const VIEW = [720, 370];
const BLUE = '#3b6cf6';
const GREEN = '#2f9e5b';
const ORANGE = '#f08a24';
const INK = '#16203d';

// ───────────────────────── 'outil': labels on a frame, the jigs that lock ─────────────────────────

/** The frame of the bench: A (90, 300), B (420, 300), C (420, 120). */
const F = { A: [90, 300], B: [420, 300], C: [420, 120] };
const SPOT = { AB: [255, 300], BC: [420, 210], AC: [255, 210], A: [150, 284], C: [404, 168] };
const PARTS = ['AB', 'BC', 'AC', 'A', 'C'];
const STATE = ['', 'connu', '?'];
/** Which jigs lock for the labels of `v` (0 nothing, 1 known, 2 asked) — PURE. */
export const outilLocks = (v) => {
  const known = PARTS.filter((p) => v[p] === 1);
  const asked = PARTS.find((p) => v[p] === 2);
  return asked ? locksOf(known, asked) : [];
};
const lockText = ([j, c]) => (j === 'pyth' ? 'Pythagore' : `${JIG_NAME[j]} en $${c}$`);

function outilBench(first = { AC: 1, AB: 1, BC: 2 }) {
  const zero = Object.fromEntries(PARTS.map((p) => [p, 0]));
  return {
    tag: 'Clique sur une pièce : « connu », « ? », puis rien',
    first: { ...zero, ...first },
    vars: [],
    cases: [
      { label: 'l’auvent', set: { ...zero, AC: 1, AB: 1, BC: 2 } },
      { label: 'l’appentis', set: { ...zero, AC: 1, A: 1, BC: 2 } },
      { label: 'le pignon', set: { ...zero, AB: 1, BC: 1, A: 2 } },
      { label: 'piège : deux angles', set: { ...zero, A: 1, C: 1, AB: 2 } },
    ],
    quests: [
      {
        ask: 'Étiquette le cadre pour que SEUL le cosinus en $C$ se verrouille.',
        ok: (v) => {
          const l = outilLocks(v);
          return l.length === 1 && l[0][0] === 'cos' && l[0][1] === 'C';
        },
      },
      {
        ask: 'Pose au moins une étiquette « connu » et une « ? » sans qu’aucun gabarit ne se verrouille.',
        ok: (v) => PARTS.some((p) => v[p] === 1) && PARTS.some((p) => v[p] === 2) && outilLocks(v).length === 0,
      },
    ],
    settle: (v) => v,
    view: VIEW,
    press: {
      part: (v, p) => {
        const next = (v[p] + 1) % 3;
        const patch = { [p]: next };
        if (next === 2) for (const q of PARTS) if (q !== p && v[q] === 2) patch[q] = 0;
        return patch;
      },
    },
    draw: (v) => {
      let svg = `<polygon points="${[F.A, F.B, F.C].map((p) => p.join(',')).join(' ')}" fill="#f3e2c4" stroke="${BLUE}" stroke-width="5"/>`;
      svg += `<path d="M404 300 V284 H420" fill="none" stroke="${BLUE}" stroke-width="2"/>`;
      for (const [n, p] of Object.entries(F))
        svg += textSvg(p[0] + (n === 'A' ? -18 : 18), p[1] + (n === 'C' ? -6 : 22), n, { size: 18 });
      for (const p of PARTS) {
        const [x, y] = SPOT[p];
        const s = v[p];
        const fill = s === 1 ? '#dff3e6' : s === 2 ? '#e3ebff' : '#fff';
        const stroke = s === 1 ? GREEN : s === 2 ? BLUE : '#c9d2e6';
        svg += `<g data-press="part:${p}" style="cursor:pointer"><rect x="${x - 38}" y="${y - 16}" width="76" height="32" rx="9" fill="${fill}" stroke="${stroke}" stroke-width="2.5"/>${textSvg(x, y + 6, s ? STATE[s] : p.length === 1 ? `angle ${p}` : p, { size: 14 })}</g>`;
      }
      const locks = outilLocks(v);
      JIGS.forEach((j, i) => {
        const on = locks.some(([k]) => k === j);
        svg += `<rect x="520" y="${40 + i * 70}" width="170" height="54" rx="10" fill="${on ? '#dff3e6' : '#fff'}" stroke="${on ? GREEN : '#c9d2e6'}" stroke-width="2.5"/>`;
        svg += textSvg(605, 74 + i * 70, `${JIG_NAME[j]}${on ? ' 🔒' : ''}`, { size: 16 });
      });
      const asked = PARTS.find((p) => v[p] === 2);
      const lines = !asked
        ? ['Pose une étiquette « ? » sur la mesure cherchée.']
        : locks.length
          ? [`Se verrouille : ${locks.map(lockText).join(', ')}.`, 'Toutes ses pièces connues, sauf une cherchée.']
          : ['Aucun gabarit ne se verrouille.', 'Chacun serre une pièce ni connue ni cherchée.'];
      return {
        formula: locks.length ? '$\\text{un outil se verrouille}$' : '$\\text{aucun outil}$',
        tone: locks.length ? 'ok' : 'no',
        svg,
        lines,
      };
    },
  };
}

// ───────────────────────── 'resoudre': the chevron dragged by its end ─────────────────────────

/** 1 px a cm; A at (60, 340). */
const R = { k: 1, A: [60, 340] };
/** The five measures of a piece from its chevron c (cm) and its angle a (degrees) — PURE, rounded as the saw cuts. */
export const pieceOf = ({ c, a }) => ({ BC: Math.round(c * sinD(a)), AB: Math.round(c * cosD(a)), C: 90 - a });

function resoudreBench(first = { c: 300, a: 18 }) {
  return {
    tag: 'Tire le bout du chevron : sa longueur, son angle',
    first,
    vars: [
      { id: 'c', before: 'chevron', after: 'cm', min: 100, max: 320, digits: 0, size: 4, hook: 'data-ps-lab-c' },
      { id: 'a', before: 'angle en A', after: '°', min: 5, max: 80, digits: 0, size: 3, hook: 'data-ps-lab-a' },
    ],
    cases: [
      { label: '300 cm à 18°', set: { c: 300, a: 18 } },
      { label: '250 cm à 23°', set: { c: 250, a: 23 } },
      { label: 'piège : 190 cm à 54°', set: { c: 190, a: 54 } },
    ],
    quests: [
      { ask: 'Avec un angle de 30°, fais un montant de 100 cm.', ok: (v) => v.a === 30 && pieceOf(v).BC === 100 },
      { ask: 'Fais une pièce dont la traverse et le montant sont égaux.', ok: (v) => v.a === 45 },
    ],
    settle: (v) => ({ c: clamp(Math.round(v.c), 100, 320), a: clamp(Math.round(v.a), 5, 80) }),
    view: VIEW,
    drag: {
      end: ([x, y]) => {
        const dx = Math.max(1, x - R.A[0]);
        const dy = Math.max(0, R.A[1] - y);
        return {
          c: clamp(Math.round(Math.hypot(dx, dy) / R.k), 100, 320),
          a: clamp(Math.round(atanD(dy / dx)), 5, 80),
        };
      },
    },
    draw: (v) => {
      const p = pieceOf(v);
      const [ax, ay] = R.A;
      const bx = ax + v.c * cosD(v.a) * R.k;
      const cy = ay - v.c * sinD(v.a) * R.k;
      let svg = `<polygon points="${ax},${ay} ${round(bx, 1)},${ay} ${round(bx, 1)},${round(cy, 1)}" fill="#f3e2c4" stroke="${BLUE}" stroke-width="5"/>`;
      svg += `<path d="M${round(bx - 14, 1)} ${ay} V${ay - 14} H${round(bx, 1)}" fill="none" stroke="${BLUE}" stroke-width="2"/>`;
      svg += textSvg((ax + bx) / 2, ay + 24, `${p.AB} cm`, { size: 15 });
      svg += textSvg(bx + 12, (ay + cy) / 2, `${p.BC} cm`, { size: 15, anchor: 'start' });
      svg += textSvg(ax + 60, ay - 10, `${v.a}°`, { size: 15, cls: 'is-ok' });
      svg += textSvg(bx - 24, cy + 46, `${p.C}°`, { size: 15 });
      svg += gripSvg('end', round(bx, 1), round(cy, 1), 'xy');
      return {
        formula: `$\\widehat{A} = ${v.a}^\\circ \\quad \\widehat{C} = ${p.C}^\\circ$`,
        tone: 'ok',
        svg,
        lines: [
          `$BC = ${v.c} \\times \\sin ${v.a}^\\circ \\approx ${p.BC}$ cm ; $AB = ${v.c} \\times \\cos ${v.a}^\\circ \\approx ${p.AB}$ cm`,
          `$\\widehat{C} = 90^\\circ - ${v.a}^\\circ = ${p.C}^\\circ$`,
        ],
      };
    },
  };
}

// ───────────────────────── 'accoles': the truss's ridge and feet dragged ─────────────────────────

/** 1 px a cm; H at (370, 345). */
const A3 = { k: 1, H: [370, 345] };
/** The truss of a montant sh and two half-traverses ah, hb (cm) — PURE: both pans, both angles. */
export const trussOf = ({ sh, ah, hb }) => ({
  AS: Math.round(Math.hypot(sh, ah)),
  SB: Math.round(Math.hypot(sh, hb)),
  A: Math.round(atanD(sh / ah)),
  B: Math.round(atanD(sh / hb)),
});

function accolesBench(first = { sh: 130, ah: 225, hb: 155 }) {
  return {
    tag: 'Tire le faîte S, ou les pieds A et B',
    first,
    vars: [
      { id: 'sh', before: 'montant SH', after: 'cm', min: 50, max: 320, digits: 0, size: 4, hook: 'data-ps-lab-sh' },
      { id: 'ah', before: 'AH', after: 'cm', min: 50, max: 330, digits: 0, size: 4 },
      { id: 'hb', before: 'HB', after: 'cm', min: 50, max: 330, digits: 0, size: 4 },
    ],
    cases: [
      { label: 'la ferme du préau', set: { sh: 130, ah: 225, hb: 155 } },
      { label: 'le toit du début', set: { sh: 127, ah: 272, hb: 181 } },
      { label: 'piège : deux données dans SHB', set: { sh: 136, ah: 209, hb: 160 } },
    ],
    quests: [
      { ask: 'Déplace les pieds pour que $HB$ soit plus grand que $AH$.', ok: (v) => v.hb > v.ah },
      {
        ask: 'Un faîte à 110 cm et un grand pan à 27° environ.',
        ok: (v) => v.sh === 110 && Math.abs(atanD(110 / v.ah) - 27) < 0.5,
      },
    ],
    settle: (v) => ({
      sh: clamp(Math.round(v.sh), 50, 320),
      ah: clamp(Math.round(v.ah), 50, 330),
      hb: clamp(Math.round(v.hb), 50, 330),
    }),
    view: VIEW,
    drag: {
      S: ([, y]) => ({ sh: clamp(Math.round((A3.H[1] - y) / A3.k), 50, 320) }),
      A: ([x]) => ({ ah: clamp(Math.round((A3.H[0] - x) / A3.k), 50, 330) }),
      B: ([x]) => ({ hb: clamp(Math.round((x - A3.H[0]) / A3.k), 50, 330) }),
    },
    draw: (v) => {
      const t = trussOf(v);
      const [hx, hy] = A3.H;
      const A = [hx - v.ah * A3.k, hy];
      const B = [hx + v.hb * A3.k, hy];
      const S = [hx, hy - v.sh * A3.k];
      let svg = `<polygon points="${A.join(',')} ${S.join(',')} ${hx},${hy}" fill="#e3ebff" stroke="${BLUE}" stroke-width="4"/>`;
      svg += `<polygon points="${S.join(',')} ${hx},${hy} ${B.join(',')}" fill="#fff0dd" stroke="${BLUE}" stroke-width="4"/>`;
      svg += `<line x1="${hx}" y1="${hy}" x2="${S[0]}" y2="${S[1]}" stroke="${ORANGE}" stroke-width="6"/>`;
      svg += textSvg(hx + 10, (hy + S[1]) / 2, `${v.sh} cm`, { size: 15, anchor: 'start' });
      svg += textSvg((A[0] + S[0]) / 2 - 40, (A[1] + S[1]) / 2 - 8, `${t.AS} cm`, { size: 15 });
      svg += textSvg((B[0] + S[0]) / 2 + 40, (B[1] + S[1]) / 2 - 8, `${t.SB} cm`, { size: 15 });
      svg += textSvg(A[0] + 50, hy - 8, `${t.A}°`, { size: 14 });
      svg += textSvg(B[0] - 46, hy - 8, `${t.B}°`, { size: 14 });
      svg += `<line x1="${A[0] - 10}" y1="${hy}" x2="${B[0] + 10}" y2="${hy}" stroke="${INK}" stroke-width="2"/>`;
      svg += gripSvg('S', S[0], S[1], 'y') + gripSvg('A', A[0], A[1], 'x') + gripSvg('B', B[0], B[1], 'x');
      return {
        formula: '$ASH \\to SH \\to SHB$',
        tone: 'ok',
        svg,
        lines: [
          `Le montant $SH = ${v.sh}$ cm sert dans les deux triangles.`,
          `Grand pan $\\approx ${t.AS}$ cm à $${t.A}^\\circ$ ; petit pan $\\approx ${t.SB}$ cm à $${t.B}^\\circ$.`,
        ],
      };
    },
  };
}

const BENCHES = { outil: outilBench, resoudre: resoudreBench, accoles: accolesBench };

/** The bench of a window, as data (PURE): `kit2d/bench.js` mounts it. */
export const benchOf = ({ kind = 'outil', first } = {}) => ({
  prefix: 'ps',
  kind,
  ...BENCHES[kind](first),
});
export const labOf = (box, lab, key, kit) => bench(box, benchOf(lab), kit);
