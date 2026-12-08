/**
 * « L’atelier des rendez-vous » (`tools/MultipleAtelier.jsx`, its lesson in `tools.js`) — THE PURE PART,
 * tested by `multipleAtelier.test.js`. Two numbers a and b are two RHYTHMS (two jumpers, two wheels, two lamps, two rows
 * of bricks); one clock `t` runs for all of them. Here: where each rhythm stands at `t`, where they meet (the common
 * multiples), the first meeting (the lesson's « plus petit multiple commun », written in full, never abbreviated), the
 * formula of the line on top, the bricks added to the shorter row, the hundred-square, the twin « partager » (a common
 * divisor) of every situation, and the real situations of a 14-year-old's week, each with its own words.
 * The decompositions are « L’atelier des premiers »'s (`primeAtelier.js`); the smallest common multiple is written here
 * (shared code never imports a lesson's folder: a lesson is reached through its pack); the PGCD, the agreement of a
 * counted noun and the French typography are the authoring kit's (`kit/authoring/numbers.js`), never rewritten.
 */
import { formatFr } from '@smarter-academy/core';
import { counted, fr, gcd } from '../../gameworld/kit/authoring/numbers';
import { powTex, powersOf } from './primeAtelier';

/** The smallest common multiple of two whole numbers ≥ 1. */
const lcm = (a, b) => (a / gcd(a, b)) * b;
/** The smallest common multiple of decompositions: every prime seen, each with its LARGER exponent. [{ p, e }], primes increasing. */
function lcmPowers(...lists) {
  const best = new Map();
  for (const fs of lists) for (const { p, e } of fs) best.set(p, Math.max(best.get(p) ?? 0, e));
  return [...best.entries()].sort((x, y) => x[0] - y[0]).map(([p, e]) => ({ p, e }));
}

export { gcd, lcm };

/** The numbers he may set: a step, a period, a number of teeth, a length. */
export const MIN = 2;
export const MAX = 90;
export const clampN = (v) => Math.max(MIN, Math.min(MAX, Math.round(v)));
const EPS = 1e-9;
const NBSP = ' ';

// ───────────────────────── the rhythms on one clock ─────────────────────────

/** How far the views run: three meetings. */
export const spanOf = (a, b) => 3 * lcm(a, b);
/** The multiples of a from a up to `upto` (0 left out). */
export const multiplesOf = (a, upto) => Array.from({ length: Math.floor(upto / a + EPS) }, (_, i) => (i + 1) * a);
/** The common multiples of a and b from the first one up to `upto` (0 left out). */
export const commonOf = (a, b, upto) => multiplesOf(lcm(a, b), upto);
/** Is n a multiple of a (n ≥ 0)? */
export const isMultiple = (n, a) => n % a === 0;
/**
 * A jumper of step a at the time t (t real, it is animated): `i` the jumps landed, `land` where he stands, `f` how far
 * into the next jump (0 … 1), `up` his height in that jump (0 on the ground).
 */
export function hopOf(a, t) {
  const i = Math.floor(t / a + EPS);
  const f = Math.max(0, t / a - i);
  return { i, land: i * a, f, up: Math.sin(Math.PI * f) };
}
/** The next common multiple strictly after t. */
export const nextMeet = (a, b, t) => (Math.floor(t / lcm(a, b) + EPS) + 1) * lcm(a, b);
/** The next landing of either rhythm strictly after t. */
export const nextEvent = (a, b, t) => Math.min((Math.floor(t / a + EPS) + 1) * a, (Math.floor(t / b + EPS) + 1) * b);

/**
 * The line on top, live: where the two rhythms stand at t. Together on a common multiple: « 36 = 12 × 3 = 18 × 2 »;
 * apart: « 12 × 2 = 24 ≠ 18 × 1 = 18 ». `together` says which; `gold` colours the meeting.
 */
export function liveTex(a, b, t) {
  const A = hopOf(a, t);
  const B = hopOf(b, t);
  if (A.land === B.land && A.land > 0)
    return {
      together: true,
      tex: `${tx(A.land)} = ${a} \\times ${A.i} = ${b} \\times ${B.i}`,
    };
  return {
    together: false,
    tex: `${a} \\times ${A.i} = ${tx(A.land)} \\;\\neq\\; ${b} \\times ${B.i} = ${tx(B.land)}`,
  };
}
/** The first meeting as the formula of the lesson writes it: « 36 = 12 × 3 = 18 × 2 ». */
export const firstTex = (a, b) => {
  const M = lcm(a, b);
  return `${tx(M)} = ${a} \\times ${M / a} = ${b} \\times ${M / b}`;
};
/** A whole number inside LaTeX: « 13\,248 ». */
export const tx = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '\\,');

/** The product a × b is a common multiple too: the how-many-th? (a × b = M × PGCD, so the PGCD-th.) */
export const productRank = (a, b) => gcd(a, b);

/** The decompositions and the rule of the lesson's second key: every prime seen, each with its larger exponent. */
export function factorsOf(a, b) {
  const pa = powersOf(a);
  const pb = powersOf(b);
  const big = lcmPowers(pa, pb);
  return { a: powTex(pa), b: powTex(pb), lcm: powTex(big), M: lcm(a, b) };
}

// ───────────────────────── the bricks ─────────────────────────

/** One brick more on the SHORTER row (on the first row when both end together): the rows end together at the meetings. */
export function addShorter({ ka, kb }, a, b) {
  if (ka * a < kb * b) return { ka: ka + 1, kb };
  if (kb * b < ka * a) return { ka, kb: kb + 1 };
  return { ka: ka + 1, kb };
}
/** Do the two rows end at the same place? */
export const rowsMeet = ({ ka, kb }, a, b) => ka * a === kb * b;
/** The bricks of each row at the next place where both end together (from where they are). */
export function bricksToMeet(k, a, b) {
  let s = addShorter(k, a, b);
  while (!rowsMeet(s, a, b)) s = addShorter(s, a, b);
  return s;
}
/** The largest count of bricks a row may hold (the drawing stays readable). */
export const MAX_BRICKS = 40;

// ───────────────────────── the hundred-square ─────────────────────────

/** The numbers of a page of the hundred-square: page 0 is 1 … 100. */
export const pageCells = (p) => Array.from({ length: 100 }, (_, i) => 100 * p + i + 1);
/** The page that shows n. */
export const pageOf = (n) => Math.max(0, Math.floor((n - 1) / 100));
/** What a cell is: a multiple of both, of a, of b, or none. */
export const cellKind = (n, a, b) => {
  const A = isMultiple(n, a);
  const B = isMultiple(n, b);
  return A && B ? 'both' : A ? 'a' : B ? 'b' : 'none';
};
export const MAX_PAGE = 99;

// ───────────────────────── the words ─────────────────────────

/** The first multiples of a as a list: « 12, 24, 36, 48… ». */
export const listOf = (xs) => `${xs.map((x) => formatFr(x)).join(', ')}…`;

/** What the side panel says of the meetings. */
export function meetWords(a, b) {
  const M = lcm(a, b);
  const rank = productRank(a, b);
  const lines = [
    fr(`${formatFr(a)} et ${formatFr(b)} se retrouvent à ${listOf([M, 2 * M, 3 * M])} : les multiples communs.`),
    fr(`Le premier qui n'est pas 0, ${formatFr(M)}, est leur plus petit multiple commun.`),
  ];
  if (rank === 1)
    lines.push(
      fr(`Ici, c'est leur produit : $${a} \\times ${b} = ${tx(a * b)}$. Ils n'ont aucun diviseur commun sauf 1.`),
    );
  else
    lines.push(
      fr(
        `Le produit $${a} \\times ${b} = ${tx(a * b)}$ est aussi un multiple commun, mais pas le premier : c'est le ${ordinal(rank)}.`,
      ),
    );
  return lines;
}
/** « 1er », « 2e ». */
export const ordinal = (n) => (n === 1 ? '1er' : `${n}e`);

/** The words of the jumps view at t: how many jumps each has made, where they stand. */
export function hopWords(a, b, t) {
  const A = hopOf(a, t);
  const B = hopOf(b, t);
  if (A.land === B.land && A.land > 0)
    return fr(
      `Ensemble sur ${formatFr(A.land)} : ${counted(A.i, ['saut', 'sauts'])} de ${a} et ${counted(B.i, ['saut', 'sauts'])} de ${b}.`,
    );
  if (A.land === 0 && B.land === 0) return fr('Au départ, les deux sont sur 0.');
  return fr(`Le premier est sur ${formatFr(A.land)}, le second sur ${formatFr(B.land)} : pas encore ensemble.`);
}

/** The words of the wheels at t teeth: how many turns each has made. */
export function turnWords(a, b, t) {
  const n = Math.floor(t + EPS);
  const M = lcm(a, b);
  if (n > 0 && n % M === 0)
    return fr(
      `${counted(n, ['dent est passée', 'dents sont passées'])} : la roue de ${a} a fait ${counted(n / a, ['tour', 'tours'])}, celle de ${b} ${counted(n / b, ['tour', 'tours'])}. Les deux marques sont de nouveau face à face.`,
    );
  return fr(
    `${counted(n, ['dent est passée', 'dents sont passées'])} : la marque rouge revient toutes les ${a} dents, la bleue toutes les ${b}.`,
  );
}

/** The words of the bricks. */
export function brickWords(k, a, b) {
  const la = k.ka * a;
  const lb = k.kb * b;
  if (la === lb)
    return fr(
      `Les deux rangées finissent ensemble à ${formatFr(la)} : $${k.ka} \\times ${a} = ${k.kb} \\times ${b} = ${tx(la)}$.`,
    );
  return fr(
    `La première rangée finit à ${formatFr(la)}, la seconde à ${formatFr(lb)} : ${la < lb ? 'la première' : 'la seconde'} est plus courte.`,
  );
}

/** The share of the twin bench: a and b into PGCD identical bags. */
export const sharePlan = (a, b) => {
  const g = gcd(a, b);
  return { g, pa: a / g, pb: b / g };
};

// ───────────────────────── when, where: the unit of a situation ─────────────────────────

const two = (m) => String(m).padStart(2, '0');
/** A clock time: start [h, min] plus `mins` minutes → « 8 h 36 », « 8 h le lendemain ». */
export function clockOf(start, mins) {
  const tot = start[0] * 60 + start[1] + mins;
  const day = Math.floor(tot / 1440);
  const r = tot % 1440;
  const h = Math.floor(r / 60);
  const m = r % 60;
  const at = `${h}${NBSP}h${m ? `${NBSP}${two(m)}` : ''}`;
  if (day === 0) return at;
  return day === 1 ? `${at} le lendemain` : `${at}, ${day} jours plus tard`;
}
/** A duration in seconds: « 45 s », « 5 min », « 2 min 30 s ». */
export function durationOf(s) {
  const m = Math.floor(s / 60);
  const r = s % 60;
  if (!m) return `${s}${NBSP}s`;
  return `${formatFr(m)}${NBSP}min${r ? ` ${r}${NBSP}s` : ''}`;
}
/** A value of a situation, in its own words: a clock time, a duration, or a count with its unit. */
export function whenOf(sit, v) {
  const u = sit.unit;
  if (u.kind === 'clock') return clockOf(u.start, v * (u.per === 'h' ? 60 : 1));
  if (u.kind === 'dur') return durationOf(v);
  return u.forms ? counted(v, u.forms) : formatFr(v);
}

// ───────────────────────── the situations ─────────────────────────

const C = (n, forms) => counted(n, forms);
/** French typography on a sentence (`fr`), and a number never split from its unit: « 12 min », « 8 h 36 », « 400 m ». */
export const say = (t) =>
  fr(t)
    .replace(/(\d) (h|min|s|cm|m)(?!\p{L})/gu, `$1${NBSP}$2`)
    .replace(/(\d\u00a0h) (\d)/gu, `$1${NBSP}$2`);
/**
 * The wall of situations: true rhythms of a 14-year-old's week, France 2026. Each: `a`, `b` its two numbers; `la`, `lb`
 * the names of its two rhythms; `axis` the unit under the graduations; `unit` how a value is said (`whenOf`); `glyph`
 * the drawing of its lamps (`multiplePictures.jsx`); `say(a, b)` the first meeting in its words; `share(a, b)` the SAME
 * two numbers used for an equal sharing (the twin bench), `shareQ` and `meetQ` the two questions. The first card,
 * « À moi », is the free mode.
 */
export const SITUATIONS = [
  {
    id: 'free',
    icon: '✏️',
    name: 'À moi',
    line: 'Tes deux nombres, tes sauts',
    a: 6,
    b: 8,
    la: 'Premier',
    lb: 'Second',
    axis: '',
    unit: { kind: 'count' },
    glyph: 'dot',
    say: (a, b) => {
      const M = lcm(a, b);
      return `Le sauteur de ${a} et celui de ${b} se posent ensemble pour la première fois sur ${formatFr(M)}.`;
    },
    shareQ: (a, b) => `${a} billes rouges et ${b} billes bleues dans des sacs tous pareils, sans reste ?`,
    share: (a, b) => {
      const { g, pa, pb } = sharePlan(a, b);
      return `${C(g, ['sac', 'sacs'])} au plus, chacun avec ${C(pa, ['bille rouge', 'billes rouges'])} et ${C(pb, ['bille bleue', 'billes bleues'])}.`;
    },
    meetQ: (a, b) => `Un sauteur de ${a} et un sauteur de ${b} partent de 0 : où se posent-ils ensemble ?`,
  },
  {
    id: 'bus',
    icon: '🚌',
    name: 'Deux lignes de bus',
    line: 'Toutes les 12 min et 18 min, ensemble à 8 h',
    a: 12,
    b: 18,
    la: 'Ligne 1',
    lb: 'Ligne 2',
    axis: 'min',
    unit: { kind: 'clock', start: [8, 0], per: 'min' },
    glyph: 'bus',
    say: (a, b) => {
      const M = lcm(a, b);
      return `Les deux bus repartent ensemble à ${clockOf([8, 0], M)} : ${C(M / a, ['départ', 'départs'])} de la ligne 1 depuis 8 h, ${C(M / b, ['départ', 'départs'])} de la ligne 2.`;
    },
    shareQ: (a, b) => `${a} croissants et ${b} pains au chocolat en sachets identiques, sans reste ?`,
    share: (a, b) => {
      const { g, pa, pb } = sharePlan(a, b);
      return `${C(g, ['sachet', 'sachets'])} au plus, chacun avec ${C(pa, ['croissant', 'croissants'])} et ${C(pb, ['pain au chocolat', 'pains au chocolat'])}.`;
    },
    meetQ: () => 'Partis ensemble à 8 h, quand les deux bus repartent-ils ensemble ?',
  },
  {
    id: 'lighthouse',
    icon: '🗼',
    name: 'Deux phares',
    line: 'Un éclair toutes les 10 s et toutes les 15 s',
    a: 10,
    b: 15,
    la: 'Phare 1',
    lb: 'Phare 2',
    axis: 's',
    unit: { kind: 'dur' },
    glyph: 'flash',
    say: (a, b) => {
      const M = lcm(a, b);
      return `Les deux éclairs partent ensemble toutes les ${durationOf(M)} : ${C(M / a, ['éclair', 'éclairs'])} du premier phare, ${C(M / b, ['éclair', 'éclairs'])} du second.`;
    },
    shareQ: (a, b) => `${a} cartes postales et ${b} timbres en lots identiques, sans reste ?`,
    share: (a, b) => {
      const { g, pa, pb } = sharePlan(a, b);
      return `${C(g, ['lot', 'lots'])} au plus, chacun avec ${C(pa, ['carte', 'cartes'])} et ${C(pb, ['timbre', 'timbres'])}.`;
    },
    meetQ: () => 'Les deux éclairs partent ensemble : quand se croisent-ils de nouveau ?',
  },
  {
    id: 'track',
    icon: '🏃',
    name: 'La piste de 400 m',
    line: 'Lucas fait un tour en 60 s, Jade en 75 s',
    a: 60,
    b: 75,
    la: 'Lucas',
    lb: 'Jade',
    axis: 's',
    unit: { kind: 'dur' },
    glyph: 'run',
    say: (a, b) => {
      const M = lcm(a, b);
      return `Lucas et Jade repassent ensemble sur la ligne au bout de ${durationOf(M)} : Lucas a fait ${C(M / a, ['tour', 'tours'])}, Jade ${C(M / b, ['tour', 'tours'])}.`;
    },
    shareQ: (a, b) => `${a} dossards jaunes et ${b} dossards verts en paquets identiques, sans reste ?`,
    share: (a, b) => {
      const { g, pa, pb } = sharePlan(a, b);
      return `${C(g, ['paquet', 'paquets'])} au plus, chacun avec ${C(pa, ['dossard jaune', 'dossards jaunes'])} et ${C(pb, ['dossard vert', 'dossards verts'])}.`;
    },
    meetQ: () => 'Partis ensemble de la ligne, quand y repassent-ils ensemble ?',
  },
  {
    id: 'hotdog',
    icon: '🌭',
    name: 'Les hot-dogs',
    line: 'Saucisses par 10, pains par 6',
    a: 10,
    b: 6,
    la: 'Saucisses',
    lb: 'Pains',
    axis: '',
    unit: { kind: 'count', forms: ['hot-dog', 'hot-dogs'] },
    glyph: 'food',
    say: (a, b) => {
      const M = lcm(a, b);
      return `Avec ${C(M / a, ['paquet', 'paquets'])} de saucisses et ${C(M / b, ['sachet', 'sachets'])} de pains : ${C(M, ['hot-dog', 'hot-dogs'])}, il ne reste rien.`;
    },
    shareQ: (a, b) => `${a} sachets de ketchup et ${b} de moutarde sur des plateaux identiques, sans reste ?`,
    share: (a, b) => {
      const { g, pa, pb } = sharePlan(a, b);
      return `${C(g, ['plateau', 'plateaux'])} au plus, chacun avec ${C(pa, ['ketchup', 'ketchups'])} et ${C(pb, ['moutarde', 'moutardes'])}.`;
    },
    meetQ: () => 'Combien de hot-dogs faire pour avoir autant de saucisses que de pains ?',
  },
  {
    id: 'meds',
    icon: '💊',
    name: 'Deux traitements',
    line: 'Un sirop toutes les 6 h, un comprimé toutes les 8 h',
    a: 6,
    b: 8,
    la: 'Sirop',
    lb: 'Comprimé',
    axis: 'h',
    unit: { kind: 'clock', start: [8, 0], per: 'h' },
    glyph: 'pill',
    say: (a, b) => {
      const M = lcm(a, b);
      return `Pris ensemble à 8 h, on les reprend ensemble à ${clockOf([8, 0], 60 * M)} : ${formatFr(M)} h plus tard.`;
    },
    shareQ: (a, b) => `${a} pansements et ${b} compresses en trousses identiques, sans reste ?`,
    share: (a, b) => {
      const { g, pa, pb } = sharePlan(a, b);
      return `${C(g, ['trousse', 'trousses'])} au plus, chacune avec ${C(pa, ['pansement', 'pansements'])} et ${C(pb, ['compresse', 'compresses'])}.`;
    },
    meetQ: () => 'Pris ensemble à 8 h, quand les reprend-on ensemble ?',
  },
  {
    id: 'drums',
    icon: '🥁',
    name: 'La batterie',
    line: 'Un motif de 3 temps contre un de 4',
    a: 3,
    b: 4,
    la: 'Caisse claire',
    lb: 'Grosse caisse',
    axis: 'temps',
    unit: { kind: 'count', forms: ['temps', 'temps'] },
    glyph: 'drum',
    say: (a, b) => {
      const M = lcm(a, b);
      return `Les deux motifs retombent ensemble au bout de ${C(M, ['temps', 'temps'])} : ${C(M / a, ['fois', 'fois'])} le premier, ${C(M / b, ['fois', 'fois'])} le second.`;
    },
    shareQ: (a, b) => `${a} baguettes et ${b} balais en lots identiques, sans reste ?`,
    share: (a, b) => {
      const { g, pa, pb } = sharePlan(a, b);
      return `${C(g, ['lot', 'lots'])} au plus, chacun avec ${C(pa, ['baguette', 'baguettes'])} et ${C(pb, ['balai', 'balais'])}.`;
    },
    meetQ: () => 'Les deux motifs partent ensemble : quand retombent-ils ensemble ?',
  },
  {
    id: 'tiles',
    icon: '🧱',
    name: 'La frise du mur',
    line: 'Carreaux de 15 cm et de 20 cm, en deux rangées',
    a: 15,
    b: 20,
    la: 'Carreaux 1',
    lb: 'Carreaux 2',
    axis: 'cm',
    unit: { kind: 'count', forms: ['cm', 'cm'] },
    glyph: 'tile',
    say: (a, b) => {
      const M = lcm(a, b);
      return `Les deux rangées finissent ensemble à ${C(M, ['cm', 'cm'])} : ${C(M / a, ['carreau', 'carreaux'])} de ${a} cm, ${C(M / b, ['carreau', 'carreaux'])} de ${b} cm.`;
    },
    shareQ: (a, b) => `Une baguette de ${a} cm et une de ${b} cm coupées en morceaux égaux, les plus longs possible ?`,
    share: (a, b) => {
      const { g, pa, pb } = sharePlan(a, b);
      return `Des morceaux de ${C(g, ['cm', 'cm'])} : ${C(pa, ['morceau', 'morceaux'])} et ${C(pb, ['morceau', 'morceaux'])}.`;
    },
    meetQ: () => 'À quelle longueur les deux rangées finissent-elles ensemble ?',
  },
  {
    id: 'lights',
    icon: '🚦',
    name: 'Deux feux',
    line: 'Un cycle de 90 s, un de 60 s, verts ensemble',
    a: 90,
    b: 60,
    la: 'Feu 1',
    lb: 'Feu 2',
    axis: 's',
    unit: { kind: 'dur' },
    glyph: 'light',
    say: (a, b) => {
      const M = lcm(a, b);
      return `Les deux feux repassent au vert ensemble au bout de ${durationOf(M)} : ${C(M / a, ['cycle', 'cycles'])} du premier, ${C(M / b, ['cycle', 'cycles'])} du second.`;
    },
    shareQ: (a, b) => `${a} flyers et ${b} affiches en piles identiques, sans reste ?`,
    share: (a, b) => {
      const { g, pa, pb } = sharePlan(a, b);
      return `${C(g, ['pile', 'piles'])} au plus, chacune avec ${C(pa, ['flyer', 'flyers'])} et ${C(pb, ['affiche', 'affiches'])}.`;
    },
    meetQ: () => 'Verts ensemble maintenant : quand le sont-ils de nouveau ?',
  },
  {
    id: 'pool',
    icon: '🏊',
    name: 'À la piscine',
    line: 'Emma nage une longueur en 40 s, Hugo en 30 s',
    a: 40,
    b: 30,
    la: 'Emma',
    lb: 'Hugo',
    axis: 's',
    unit: { kind: 'dur' },
    glyph: 'swim',
    say: (a, b) => {
      const M = lcm(a, b);
      return `Emma et Hugo touchent le mur de départ ensemble au bout de ${durationOf(M)} : ${C(M / a, ['longueur', 'longueurs'])} pour Emma, ${C(M / b, ['longueur', 'longueurs'])} pour Hugo.`;
    },
    shareQ: (a, b) => `${a} bonnets et ${b} lunettes en sacs identiques, sans reste ?`,
    share: (a, b) => {
      const { g, pa, pb } = sharePlan(a, b);
      return `${C(g, ['sac', 'sacs'])} au plus, chacun avec ${C(pa, ['bonnet', 'bonnets'])} et ${C(pb, ['paire de lunettes', 'paires de lunettes'])}.`;
    },
    meetQ: () => 'Partis ensemble, quand se retrouvent-ils au mur de départ ?',
  },
  {
    id: 'bike',
    icon: '🚲',
    name: 'Le plateau et le pignon',
    line: 'Plateau de 40 dents, pignon de 16 dents',
    a: 40,
    b: 16,
    la: 'Plateau',
    lb: 'Pignon',
    axis: 'dents',
    unit: { kind: 'count', forms: ['dent', 'dents'] },
    glyph: 'gear',
    say: (a, b) => {
      const M = lcm(a, b);
      return `Les deux marques se retrouvent après ${C(M, ['maillon', 'maillons'])} de chaîne : ${C(M / a, ['tour', 'tours'])} du plateau, ${C(M / b, ['tour', 'tours'])} du pignon.`;
    },
    shareQ: (a, b) => `${a} rayons rouges et ${b} rayons noirs en lots identiques, sans reste ?`,
    share: (a, b) => {
      const { g, pa, pb } = sharePlan(a, b);
      return `${C(g, ['lot', 'lots'])} au plus, chacun avec ${C(pa, ['rayon rouge', 'rayons rouges'])} et ${C(pb, ['rayon noir', 'rayons noirs'])}.`;
    },
    meetQ: () => 'Après combien de maillons les deux marques sont-elles de nouveau face à la chaîne ?',
  },
  {
    id: 'canteen',
    icon: '🍟',
    name: 'À la cantine',
    line: 'Des frites tous les 4 jours, du poisson tous les 6',
    a: 4,
    b: 6,
    la: 'Frites',
    lb: 'Poisson',
    axis: 'jours',
    unit: { kind: 'count', forms: ['jour', 'jours'] },
    glyph: 'plate',
    say: (a, b) => {
      const M = lcm(a, b);
      return `Frites et poisson le même jour : ${C(M, ['jour', 'jours'])} de cantine plus tard, et ainsi de suite.`;
    },
    shareQ: (a, b) => `${a} pommes et ${b} poires dans des corbeilles identiques, sans reste ?`,
    share: (a, b) => {
      const { g, pa, pb } = sharePlan(a, b);
      return `${C(g, ['corbeille', 'corbeilles'])} au plus, chacune avec ${C(pa, ['pomme', 'pommes'])} et ${C(pb, ['poire', 'poires'])}.`;
    },
    meetQ: () => 'Frites et poisson aujourd’hui : quand de nouveau le même jour ?',
  },
  {
    id: 'tram',
    icon: '🚋',
    name: 'Le métro et le tram',
    line: 'Toutes les 4 min et 10 min, ensemble à 7 h 40',
    a: 4,
    b: 10,
    la: 'Métro',
    lb: 'Tram',
    axis: 'min',
    unit: { kind: 'clock', start: [7, 40], per: 'min' },
    glyph: 'tram',
    say: (a, b) => {
      const M = lcm(a, b);
      return `Le métro et le tram repartent ensemble à ${clockOf([7, 40], M)}, ${formatFr(M)} min après 7 h 40.`;
    },
    shareQ: (a, b) => `${a} tickets de métro et ${b} tickets de tram en carnets identiques, sans reste ?`,
    share: (a, b) => {
      const { g, pa, pb } = sharePlan(a, b);
      return `${C(g, ['carnet', 'carnets'])} au plus, chacun avec ${C(pa, ['ticket de métro', 'tickets de métro'])} et ${C(pb, ['ticket de tram', 'tickets de tram'])}.`;
    },
    meetQ: () => 'Partis ensemble à 7 h 40, quand repartent-ils ensemble ?',
  },
  {
    id: 'alarms',
    icon: '⏰',
    name: 'Deux rappels',
    line: '« Boire » toutes les 20 min, « pause écran » toutes les 45 min',
    a: 20,
    b: 45,
    la: 'Boire',
    lb: 'Pause',
    axis: 'min',
    unit: { kind: 'clock', start: [14, 0], per: 'min' },
    glyph: 'bell',
    say: (a, b) => {
      const M = lcm(a, b);
      return `Lancés à 14 h, les deux rappels sonnent ensemble à ${clockOf([14, 0], M)}.`;
    },
    shareQ: (a, b) => `${a} fiches de révision et ${b} surligneurs en pochettes identiques, sans reste ?`,
    share: (a, b) => {
      const { g, pa, pb } = sharePlan(a, b);
      return `${C(g, ['pochette', 'pochettes'])} au plus, chacune avec ${C(pa, ['fiche', 'fiches'])} et ${C(pb, ['surligneur', 'surligneurs'])}.`;
    },
    meetQ: () => 'Lancés ensemble à 14 h, quand sonnent-ils ensemble ?',
  },
].map((s) => ({
  ...s,
  line: say(s.line),
  say: (a, b) => say(s.say(a, b)),
  share: (a, b) => say(s.share(a, b)),
  shareQ: (a, b) => say(s.shareQ(a, b)),
  meetQ: (a, b) => say(s.meetQ(a, b)),
}));
export const situationOf = (id) => SITUATIONS.find((s) => s.id === id) ?? SITUATIONS[0];

/**
 * Questions of every day, each answered by ONE of the two benches: an equal sharing (a common divisor, the largest)
 * or a meeting (a common multiple, the smallest that is not 0). Pressing one lights its bench, with these numbers.
 */
export const QUESTIONS = [
  { id: 'ribbons', side: 'share', text: 'Couper deux rubans en morceaux égaux, les plus longs possible' },
  { id: 'lights', side: 'meet', text: 'Deux guirlandes qui clignotent : quand s’allument-elles ensemble ?' },
  { id: 'albums', side: 'share', text: 'Ranger toutes ses photos en pages identiques' },
  { id: 'pool', side: 'meet', text: 'Deux amis qui vont à la piscine : quand le même jour ?' },
  { id: 'teams', side: 'share', text: 'Former des équipes identiques avec les filles et les garçons' },
  { id: 'stacks', side: 'meet', text: 'Deux piles de boîtes : quand ont-elles la même hauteur ?' },
].map((q) => ({ ...q, text: fr(q.text) }));
/** What a bench answers with the two numbers. */
export function benchWords(side, a, b) {
  if (side === 'share') {
    const { g } = sharePlan(a, b);
    return fr(
      `On partage : on cherche un diviseur commun de ${a} et de ${b}, le plus grand. Ici $\\mathrm{PGCD}(${a} ; ${b}) = ${g}$.`,
    );
  }
  return fr(
    `On se retrouve : on cherche un multiple commun de ${a} et de ${b}, le plus petit qui n'est pas 0. Ici ${formatFr(lcm(a, b))}.`,
  );
}

/** The views of the atelier (the kit's tabs). */
export const VIEWS = [
  { id: 'hops', label: 'Sauts' },
  { id: 'gears', label: 'Roues' },
  { id: 'lamps', label: 'Clignotants' },
  { id: 'bricks', label: 'Briques' },
  { id: 'grid', label: 'Grille' },
  { id: 'share', label: 'Partager ?' },
];
/** The views that run on the clock `t`. */
export const CLOCK_VIEWS = ['hops', 'gears', 'lamps', 'grid'];
