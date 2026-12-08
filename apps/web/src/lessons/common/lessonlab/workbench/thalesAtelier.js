/**
 * « L’atelier de Thalès » (`tools/ThalesAtelier.jsx`, its lesson in `tools.js`) — THE PURE PART, tested by
 * `thalesAtelier.test.js`. Two lines cross at A; M and B stand on the first, N and C on the second. A number of the
 * figure is SIGNED along its line: AM > 0 puts M on the side of B (the nested triangles), AM < 0 on the other side of A
 * (the « papillon »). Every length that decides something is EXACT (the world kit's `kit/exact.js`: text « 2,5 »,
 * « 2/3 », never a float); floats exist for drawing only. Here: the thirteen real situations (true numbers of France
 * today), the geometry of a figure (its points, its frame), the three ratios and what they say, the bench that measures
 * what cannot be reached (the fourth proportional), the ratio table and its cross product, the parallel tester.
 */
import {
  approx,
  equal,
  isDecimal,
  magnitude,
  minus,
  over,
  plus,
  read,
  square,
  tex,
  times,
  write,
} from '../../gameworld/kit/exact';

const NB = ' ';
const NNB = ' ';
const ex = (v) => (typeof v === 'number' ? read(String(Math.round(v * 1e6) / 1e6)) : read(v));
const signOf = (x) => (read(x).n < 0n ? -1 : 1);

// ───────────────────────── numbers, as the screen writes them ─────────────────────────

/** Groups the integer part of « 12345,5 » by thousands with `sep`. */
const grouped = (text, sep, comma = ',') => {
  const [int, dec] = text.split(',');
  const neg = int.startsWith('-');
  const digits = neg ? int.slice(1) : int;
  const g = digits.length >= 4 ? digits.replace(/\B(?=(\d{3})+(?!\d))/g, sep) : digits;
  return `${neg ? '-' : ''}${g}${dec != null ? `${comma}${dec}` : ''}`;
};
/** An exact number as French text: « 2,5 », « 1 250 » (thin no-break space), « 2/3 ». */
export const nText = (x) => {
  const w = write(ex(x));
  return w.includes('/') ? w : grouped(w, NNB);
};
/** An exact number as TeX: « 2{,}5 », « 1\,250 », « \dfrac{2}{3} ». */
export const nTex = (x) => {
  const v = ex(x);
  if (!isDecimal(v)) return tex(v);
  return grouped(write(v), '\\,', '{,}');
};
/** A float rounded to `p` decimals, as TeX (no trailing zero): 0,43. */
export const roundTex = (v, p = 2) => nTex(Math.round(v * 10 ** p) / 10 ** p);
/** Is this exact number short enough to be written as it is (a decimal of three places at most)? */
const plain = (x) => {
  const v = ex(x);
  return isDecimal(v) && (write(v).split(',')[1] ?? '').length <= 3;
};
/** A value as TeX: itself when plain, else its fraction and its rounding. */
export const valueTex = (x) => (plain(x) ? nTex(x) : `${tex(ex(x))} \\approx ${roundTex(approx(ex(x)))}`);
/** A ratio a / b as a TeX fraction of the two lengths. */
const fracTex = (a, b) => `\\dfrac{${nTex(a)}}{${nTex(b)}}`;

// ───────────────────────── the situations ─────────────────────────

/**
 * A situation: `fig` the figure (AB, AC, BC the big triangle, exact text; `m`, `n` the signed AM, AN on arrival;
 * `step` the notch of a dragged point; `orient` how it stands on screen: `bis` the angle of the bisector, or `u` / `v`
 * the angle of one line and `turn` the side of the other, in screen degrees, y down; `angle` a drawing angle when the
 * true one would be a needle), `pts` what each point is in real life, `meas` the bench: s1 / b1 = s2 / b2, each a
 * segment with its word, its value and its stepper range [min, max, step]; `unknown` the one computed; `scene` the
 * drawing; `say` the sentence of the result.
 */
const seg = (name, word, v, range) => ({ name, word, v, range });
export const SITUATIONS = [
  {
    id: 'free',
    icon: 'free',
    name: 'À moi',
    line: 'Ta figure, tes longueurs',
    fig: { AB: '6', AC: '8', BC: '7', m: '3', n: '4', step: '0,5', orient: { bis: 90 } },
    pts: {
      A: 'le sommet commun',
      M: 'un point de la droite $(AB)$',
      N: 'un point de la droite $(AC)$',
      B: 'le bout du 1er côté',
      C: 'le bout du 2e côté',
    },
    meas: {
      scene: 'figure',
      unit: 'cm',
      s1: seg('AM', 'AM', 3, [0.5, 10, 0.5]),
      b1: seg('AB', 'AB', 6, [1, 12, 0.5]),
      s2: seg('AN', 'AN', 4, [0.5, 10, 0.5]),
      b2: seg('AC', 'AC', 8, [1, 12, 0.5]),
      unknown: 'b2',
      say: (x) => `Avec $(MN) \\parallel (BC)$, $AC$ mesure ${x}${NB}cm.`,
    },
  },
  {
    id: 'tree',
    icon: 'tree',
    name: 'L’arbre et son ombre',
    line: 'Inès plante un bâton dans l’ombre',
    fig: { AB: '12', AC: '15', BC: '9', m: '1,6', n: '2', step: '0,4', orient: { u: 0, turn: -1 } },
    pts: {
      A: 'la pointe des deux ombres',
      M: 'le pied du bâton',
      N: 'le haut du bâton',
      B: 'le pied de l’arbre',
      C: 'le haut de l’arbre',
    },
    meas: {
      scene: 'tree',
      unit: 'm',
      s1: seg('AM', 'l’ombre du bâton', 1.6, [0.4, 4, 0.1]),
      b1: seg('AB', 'l’ombre de l’arbre', 12, [2, 30, 0.5]),
      s2: seg('MN', 'le bâton', 1.2, [0.5, 2, 0.1]),
      b2: seg('BC', 'l’arbre', 9, [2, 30, 0.5]),
      unknown: 'b2',
      say: (x) => `L’arbre d’Inès mesure ${x}${NB}m de haut.`,
    },
  },
  {
    id: 'eiffel',
    icon: 'eiffel',
    name: 'L’ombre de la tour Eiffel',
    line: 'Un bâton de 1,2 m à côté',
    fig: { AB: '440', AC: '550', BC: '330', m: '88', n: '110', step: '22', orient: { u: 0, turn: -1 } },
    pts: {
      A: 'la pointe de l’ombre',
      M: 'un point de l’ombre',
      N: 'le rayon de soleil au-dessus de $M$',
      B: 'le pied de la tour',
      C: 'le sommet de la tour',
    },
    meas: {
      scene: 'eiffel',
      unit: 'm',
      s1: seg('AM', 'l’ombre du bâton', 1.6, [0.4, 4, 0.1]),
      b1: seg('AB', 'l’ombre de la tour', 440, [100, 800, 10]),
      s2: seg('MN', 'le bâton', 1.2, [0.5, 2, 0.1]),
      b2: seg('BC', 'la tour', 330, [100, 800, 10]),
      unknown: 'b2',
      say: (x) => `Calculée ainsi, la tour mesure ${x}${NB}m (330${NB}m en vrai, antennes comprises).`,
    },
  },
  {
    id: 'river',
    icon: 'river',
    name: 'La largeur de la rivière',
    line: 'Hugo vise un arbre sur l’autre rive',
    fig: { AB: '40', AC: '50', BC: '30', m: '-8', n: '-10', step: '2', orient: { u: 0, turn: -1 } },
    pts: {
      A: 'un piquet planté sur la rive',
      M: 'un 2e piquet, sur la rive',
      N: 'Hugo, quand le 1er piquet cache l’arbre',
      B: 'la rive, juste en face de l’arbre',
      C: 'l’arbre, sur l’autre rive',
    },
    meas: {
      scene: 'river',
      unit: 'm',
      s1: seg('AM', 'entre les deux piquets', 8, [2, 20, 1]),
      b1: seg('AB', 'du piquet au point face à l’arbre', 40, [10, 80, 2]),
      s2: seg('MN', 'de la rive à Hugo', 6, [2, 12, 0.5]),
      b2: seg('BC', 'la largeur de la rivière', 30, [10, 80, 1]),
      unknown: 'b2',
      say: (x) => `La rivière mesure ${x}${NB}m de large, et Hugo ne s’est pas mouillé.`,
    },
  },
  {
    id: 'pinhole',
    icon: 'pinhole',
    name: 'Le sténopé',
    line: 'Léa regarde son ami dans une boîte',
    fig: { AB: '2', AC: '2,5', BC: '1,5', m: '-0,2', n: '-0,25', step: '0,1', orient: { u: 0, turn: -1 } },
    pts: {
      A: 'le petit trou de la boîte',
      M: 'l’image des pieds, au fond',
      N: 'l’image de la tête, au fond',
      B: 'les pieds de son ami',
      C: 'la tête de son ami',
    },
    meas: {
      scene: 'pinhole',
      unit: 'm',
      s1: seg('AM', 'la profondeur de la boîte', 0.2, [0.1, 0.5, 0.05]),
      b1: seg('AB', 'la distance de son ami', 2, [1, 10, 0.5]),
      s2: seg('MN', 'l’image au fond', 0.15, [0.05, 1, 0.05]),
      b2: seg('BC', 'son ami', 1.5, [1, 2, 0.05]),
      unknown: 's2',
      say: (x, v) => `Au fond de la boîte, l’ami de Léa mesure ${nText(times(v, 100))}${NB}cm, la tête en bas.`,
    },
  },
  {
    id: 'projector',
    icon: 'projector',
    name: 'Le vidéoprojecteur',
    line: 'Jade recule le projecteur',
    fig: { AB: '3,6', AC: '3,9', BC: '1,5', m: '2,4', n: '2,6', step: '0,2', orient: { u: 0, turn: -1 } },
    pts: {
      A: 'l’objectif',
      M: 'le bas de l’image, le mur à 2,4 m',
      N: 'le haut de cette image',
      B: 'le bas de l’image, le mur à 3,6 m',
      C: 'le haut de cette image',
    },
    meas: {
      scene: 'projector',
      unit: 'm',
      s1: seg('AM', 'le mur, avant', 2.4, [1, 4, 0.2]),
      b1: seg('AB', 'le mur, après', 3.6, [1.5, 6, 0.1]),
      s2: seg('MN', 'l’image, avant', 1, [0.5, 2, 0.1]),
      b2: seg('BC', 'l’image, après', 1.5, [0.5, 4, 0.1]),
      unknown: 'b2',
      say: (x) => `Sur le mur, l’image mesure maintenant ${x}${NB}m de haut.`,
    },
  },
  {
    id: 'ladder',
    icon: 'ladder',
    name: 'L’échelle et l’étagère',
    line: 'Nathan cale une planche',
    fig: { AB: '5', AC: '4', BC: '3', m: '1,25', n: '1', step: '0,25', orient: { v: 90, turn: 1 } },
    pts: {
      A: 'le haut de l’échelle, contre le mur',
      M: 'la planche touche l’échelle',
      N: 'la planche touche le mur',
      B: 'le pied de l’échelle',
      C: 'le pied du mur',
    },
    meas: {
      scene: 'ladder',
      unit: 'm',
      s1: seg('AN', 'du haut à la planche, sur le mur', 1, [0.5, 3, 0.25]),
      b1: seg('AC', 'le mur sous l’échelle', 4, [2, 6, 0.5]),
      s2: seg('MN', 'la planche', 0.75, [0.25, 3, 0.25]),
      b2: seg('BC', 'du pied de l’échelle au mur', 3, [1, 4, 0.25]),
      unknown: 's2',
      say: (x) => `Nathan coupe une planche de ${x}${NB}m.`,
    },
  },
  {
    id: 'ironing',
    icon: 'ironing',
    name: 'La planche à repasser',
    line: 'Ses pieds se croisent : un papillon',
    fig: { AB: '0,75', AC: '0,75', BC: '0,9', m: '-0,25', n: '-0,25', step: '0,05', orient: { bis: 90 } },
    pts: {
      A: 'le croisement des deux pieds',
      M: 'un pied, sous la planche',
      N: 'l’autre pied, sous la planche',
      B: 'un pied, au sol',
      C: 'l’autre pied, au sol',
    },
    meas: {
      scene: 'ironing',
      unit: 'm',
      s1: seg('AM', 'du croisement à la planche', 0.25, [0.1, 0.5, 0.05]),
      b1: seg('AB', 'du croisement au sol', 0.75, [0.5, 1, 0.05]),
      s2: seg('MN', 'l’écart sous la planche', 0.3, [0.1, 1, 0.05]),
      b2: seg('BC', 'l’écart au sol', 0.9, [0.5, 1.2, 0.05]),
      unknown: 's2',
      say: (x) => `Chloé mesure ${x}${NB}m entre les pieds, sous la planche.`,
    },
  },
  {
    id: 'scissors',
    icon: 'scissors',
    name: 'Les ciseaux',
    line: 'Les anneaux et les pointes',
    fig: { AB: '12', AC: '12', BC: '8', m: '-6', n: '-6', step: '1', orient: { bis: 0 } },
    pts: {
      A: 'la vis des ciseaux',
      M: 'un anneau',
      N: 'l’autre anneau',
      B: 'la pointe d’une lame',
      C: 'la pointe de l’autre lame',
    },
    meas: {
      scene: 'scissors',
      unit: 'cm',
      s1: seg('AM', 'de la vis à l’anneau', 6, [3, 10, 1]),
      b1: seg('AB', 'de la vis à la pointe', 12, [6, 20, 1]),
      s2: seg('MN', 'l’écart des anneaux', 4, [1, 8, 0.5]),
      b2: seg('BC', 'l’écart des pointes', 8, [2, 20, 0.5]),
      unknown: 'b2',
      say: (x) => `Les pointes s’écartent de ${x}${NB}cm.`,
    },
  },
  {
    id: 'ski',
    icon: 'ski',
    name: 'La piste de ski',
    line: 'Lucas descend la piste',
    fig: { AB: '250', AC: '240', BC: '70', m: '100', n: '96', step: '10', orient: { v: 0, turn: -1 } },
    pts: {
      A: 'le départ de la piste',
      M: 'Lucas, sur la piste',
      N: 'à la verticale de Lucas, à la hauteur du départ',
      B: 'l’arrivée',
      C: 'à la verticale de l’arrivée, à la hauteur du départ',
    },
    meas: {
      scene: 'ski',
      unit: 'm',
      s1: seg('AM', 'la piste déjà descendue', 100, [10, 250, 10]),
      b1: seg('AB', 'la piste entière', 250, [100, 500, 10]),
      s2: seg('MN', 'la descente de Lucas', 28, [5, 150, 1]),
      b2: seg('BC', 'le dénivelé de la piste', 70, [20, 150, 5]),
      unknown: 's2',
      say: (x) => `Lucas est déjà ${x}${NB}m plus bas que le départ.`,
    },
  },
  {
    id: 'skate',
    icon: 'skate',
    name: 'La rampe de skate',
    line: 'Yanis construit un tremplin',
    fig: { AB: '2', AC: '1,6', BC: '1,2', m: '1', n: '0,8', step: '0,1', orient: { v: 0, turn: 1 } },
    pts: {
      A: 'le bas de la rampe',
      M: 'le haut du pied de soutien',
      N: 'le bas du pied de soutien',
      B: 'le haut de la rampe',
      C: 'au sol, sous le haut',
    },
    meas: {
      scene: 'skate',
      unit: 'm',
      s1: seg('AN', 'du bas de la rampe au pied', 0.8, [0.2, 1.6, 0.1]),
      b1: seg('AC', 'la rampe, au sol', 1.6, [1, 3, 0.1]),
      s2: seg('MN', 'le pied de soutien', 0.6, [0.1, 2, 0.1]),
      b2: seg('BC', 'la hauteur de la rampe', 1.2, [0.5, 2, 0.1]),
      unknown: 's2',
      say: (x) => `Yanis coupe un pied de soutien de ${x}${NB}m.`,
    },
  },
  {
    id: 'map',
    icon: 'map',
    name: 'Le zoom sur une carte',
    line: 'Tom écarte deux doigts',
    fig: { AB: '5', AC: '4', BC: '3', m: '2', n: '1,6', step: '0,2', orient: { u: 20, turn: 1 } },
    pts: {
      A: 'le centre du zoom, entre les doigts',
      M: 'le collège, avant le zoom',
      N: 'la gare, avant le zoom',
      B: 'le collège, après le zoom',
      C: 'la gare, après le zoom',
    },
    meas: {
      scene: 'map',
      unit: 'cm',
      s1: seg('AM', 'le collège, avant', 2, [1, 4, 0.5]),
      b1: seg('AB', 'le collège, après', 5, [2, 12, 0.5]),
      s2: seg('MN', 'la rue, avant', 1.2, [0.5, 3, 0.1]),
      b2: seg('BC', 'la rue, après', 3, [1, 12, 0.5]),
      unknown: 'b2',
      say: (x) => `Après le zoom, la rue mesure ${x}${NB}cm sur l’écran de Tom.`,
    },
  },
  {
    id: 'thumb',
    icon: 'thumb',
    name: 'Le pouce et le bateau',
    line: 'Emma cache un bateau avec son pouce',
    fig: { AB: '360', AC: '360', BC: '12', m: '120', n: '120', step: '20', orient: { bis: 0 }, angle: 24 },
    pts: {
      A: 'l’œil d’Emma',
      M: 'un point de la visée de l’avant',
      N: 'un point de la visée de l’arrière',
      B: 'l’avant du bateau',
      C: 'l’arrière du bateau',
    },
    meas: {
      scene: 'thumb',
      unit: 'm',
      s1: seg('AM', 'le bras tendu', 0.6, [0.4, 0.8, 0.05]),
      b1: seg('AB', 'la distance du bateau', 360, [50, 1000, 10]),
      s2: seg('MN', 'le pouce', 0.02, [0.01, 0.03, 0.005]),
      b2: seg('BC', 'le bateau', 12, [4, 40, 1]),
      unknown: 'b1',
      say: (x) => `Le bateau est à ${x}${NB}m d’Emma.`,
    },
  },
];
export const situationOf = (id) => SITUATIONS.find((s) => s.id === id) ?? SITUATIONS[0];

export const VIEWS = [
  { id: 'figure', label: 'La figure' },
  { id: 'measure', label: 'Mesurer' },
  { id: 'table', label: 'Le tableau' },
  { id: 'tester', label: 'Le testeur' },
];
const VIEW_IDS = VIEWS.map((v) => v.id);
export const HIDE = ['AM', 'AN', 'MN', 'AB', 'AC', 'BC'];

/**
 * THE FIGURE OF « La figure » and of the tester: one comfortable SCALENE triangle (Â ≈ 29,7°, no right angle), lying
 * on its side so that it fills a wide stage — never a situation's real one (a shadow's 2/15 puts M and N on A). It
 * opens at k = 1/2, nested, or as a papillon for a situation that is one.
 */
export const FIG = { AB: '8', AC: '10', BC: '5', step: '0,5', orient: { bis: 0 } };

// ───────────────────────── the state ─────────────────────────

/** What a situation opens with: its figure, its bench, its table and its tester. */
export function startOf(id) {
  const s = situationOf(id);
  const { meas, fig } = s;
  const papillon = read(fig.m).n < 0n;
  return {
    sit: s.id,
    m: papillon ? '-4' : '4',
    n: papillon ? '-5' : '5',
    tm: fig.m,
    lock: true,
    meas: Object.fromEntries(['s1', 'b1', 's2', 'b2'].map((k) => [k, meas[k].v])),
    unknown: meas.unknown,
    hide: 'AN',
    test: { am: 4, ab: 8, an: 5, ac: 10, side: 'same' },
  };
}
/** The state, whatever the host kept: every value inside its range. */
export function settle(state) {
  const base = { view: 'figure', ...startOf('tree') };
  const w = { ...base, ...(state ?? {}) };
  const s = situationOf(w.sit);
  const start = startOf(s.id);
  const okM = (x, len) => {
    try {
      const v = read(x);
      return v.n !== 0n && approx(magnitude(v)) <= approx(read(len)) + 1e-9;
    } catch {
      return false;
    }
  };
  return {
    ...w,
    sit: s.id,
    view: VIEW_IDS.includes(w.view) ? w.view : 'figure',
    m: okM(w.m, FIG.AB) ? write(read(w.m)) : start.m,
    n: okM(w.n, FIG.AC) ? write(read(w.n)) : start.n,
    tm: okM(w.tm, s.fig.AB) ? write(read(w.tm)) : start.tm,
    lock: w.lock !== false,
    unknown: ['s1', 'b1', 's2', 'b2'].includes(w.unknown) ? w.unknown : start.unknown,
    hide: HIDE.includes(w.hide) ? w.hide : 'AN',
    meas: { ...start.meas, ...(w.meas ?? {}) },
    test: { ...start.test, ...(w.test ?? {}), side: w.test?.side === 'other' ? 'other' : 'same' },
  };
}

// ───────────────────────── the figure ─────────────────────────

/** cos Â of the big triangle, exact (al-Kashi): (AB² + AC² − BC²) / (2 AB × AC). */
export const cosOf = (fig) =>
  over(minus(plus(square(fig.AB), square(fig.AC)), square(fig.BC)), times(2, times(fig.AB, fig.AC)));
/** The drawing angle at A, in degrees. */
const angleOf = (fig) => fig.angle ?? (Math.acos(approx(cosOf(fig))) * 180) / Math.PI;

/** The two unit vectors of the lines (u towards B, v towards C), in screen coordinates (y down). */
export function linesOf(fig) {
  const a = angleOf(fig);
  const o = fig.orient ?? { bis: 90 };
  let tu;
  let tv;
  if (o.bis != null) {
    tu = o.bis + a / 2;
    tv = o.bis - a / 2;
  } else if (o.u != null) {
    tu = o.u;
    tv = o.u + o.turn * a;
  } else {
    tv = o.v;
    tu = o.v - o.turn * a;
  }
  const r = (t) => [Math.cos((t * Math.PI) / 180), Math.sin((t * Math.PI) / 180)];
  return { u: r(tu), v: r(tv) };
}

/** The five points (units, A at 0), for AM = m, AB, AN = n, AC (signed m, n; floats: drawing only). */
export function pointsOf(fig, m, n, ab = fig.AB, ac = fig.AC) {
  const { u, v } = linesOf(fig);
  const at = (d, k) => [d[0] * approx(ex(k)), d[1] * approx(ex(k))];
  return { A: [0, 0], M: at(u, m), B: at(u, ab), N: at(v, n), C: at(v, ac) };
}

/**
 * The frame that holds every point the figure may take (both sides of A when `both`), in a box W × H with a margin:
 * { s (px per unit), ox, oy } — X = ox + x s, Y = oy + y s.
 */
export function frameOf(pts, W, H, pad = 34) {
  const xs = pts.map((p) => p[0]);
  const ys = pts.map((p) => p[1]);
  const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  const s = Math.min((W - 2 * pad) / Math.max(x1 - x0, 1e-9), (H - 2 * pad) / Math.max(y1 - y0, 1e-9));
  return { s, ox: (W - (x1 + x0) * s) / 2, oy: (H - (y1 + y0) * s) / 2 };
}
/** The frame of the figure view: A, B, C — and their mirrors through A when `both` (the papillon). */
export function figureFrame(fig, W, H, pad, both) {
  const p = pointsOf(fig, 0, 0);
  const q = pointsOf(fig, 0, 0, -approx(read(fig.AB)), -approx(read(fig.AC)));
  return frameOf(both ? [p.A, p.B, p.C, q.B, q.C] : [p.A, p.B, p.C], W, H, pad);
}

/** The notch of a dragged point: t (units, signed) on the line of `which` → its exact text, never 0, never past B / C. */
export function snapAlong(fig, which, t, prev) {
  const len = read(which === 'm' ? fig.AB : fig.AC);
  const step = read(fig.step);
  const K = Math.floor(approx(over(len, step)) + 1e-9);
  let k = Math.round(t / approx(step));
  if (k === 0) k = t > 0 ? 1 : t < 0 ? -1 : prev != null ? signOf(prev) : 1;
  k = Math.max(-K, Math.min(K, k));
  return write(times(k, step));
}

/** One notch further along the line (d = ±1), through A without stopping on it: a stepper, an arrow key. */
export function stepAlong(fig, which, cur, d) {
  const step = read(fig.step);
  const K = Math.floor(approx(over(which === 'm' ? fig.AB : fig.AC, step)) + 1e-9);
  let k = Math.round(approx(over(cur, step))) + d;
  if (k === 0) k += d;
  return write(times(Math.max(-K, Math.min(K, k)), step));
}

/** Where N goes when (MN) stays parallel to (BC): AN = AM × AC / AB, signed — and M for a given N. */
export const nFollowing = (fig, m) => write(over(times(m, fig.AC), fig.AB));
const mFollowing = (fig, n) => write(over(times(n, fig.AB), fig.AC));

/** Moves M (or N) to `value`; with the lock, the other follows. */
export function moved(fig, st, which, value) {
  if (!st.lock) return which === 'm' ? { m: value, n: st.n } : { m: st.m, n: value };
  return which === 'm' ? { m: value, n: nFollowing(fig, value) } : { m: mFollowing(fig, value), n: value };
}

/**
 * The three ratios of the figure. rM = AM / AB and rN = AN / AC are exact; MN / BC is exact when (MN) ∥ (BC)
 * (it is then k × BC / BC), else a float (MN² = m² + n² − 2 m n cos Â). `same` the sides of M and N agree;
 * `parallel` (MN) ∥ (BC); `eq` which ratios are equal.
 */
export function ratiosOf(fig, m, n) {
  const M = ex(m);
  const N = ex(n);
  const rM = over(magnitude(M), fig.AB);
  const rN = over(magnitude(N), fig.AC);
  const same = signOf(M) === signOf(N);
  const parallel = same && equal(rM, rN);
  const mn2 = minus(plus(square(M), square(N)), times(2, times(times(M, N), cosOf(fig))));
  const MN = parallel ? times(rM, fig.BC) : null;
  const mn = parallel ? approx(MN) : Math.sqrt(Math.max(0, approx(mn2)));
  const rMN = mn / approx(read(fig.BC));
  const close = (a, b) => Math.abs(a - b) < 1e-9;
  const eq = {
    mn: equal(rM, rN),
    m3: parallel || close(approx(rM), rMN),
    n3: parallel || close(approx(rN), rMN),
  };
  return { rM, rN, rMN, MN, mn, same, parallel, eq, kind: signOf(M) > 0 ? 'nested' : 'papillon' };
}

/** The colour group of each ratio: all three equal → 'all'; two equal → 'pair' for those two; else its own. */
export function groupsOf(r) {
  if (r.eq.mn && r.eq.m3) return { m: 'all', n: 'all', mn: 'all' };
  return {
    m: r.eq.mn || r.eq.m3 ? 'pair' : 'm',
    n: r.eq.mn || r.eq.n3 ? 'pair' : 'n',
    mn: r.eq.m3 || r.eq.n3 ? 'pair' : 'mn',
  };
}

/** The formula line of the figure: the three ratios with their numbers, joined by = or ≠ (or ≈ for MN / BC). */
export function figureTex(fig, m, n) {
  const r = ratiosOf(fig, m, n);
  const a = `\\dfrac{AM}{AB}=${fracTex(magnitude(ex(m)), fig.AB)}`;
  const b = `\\dfrac{AN}{AC}=${fracTex(magnitude(ex(n)), fig.AC)}`;
  const c = r.parallel ? `\\dfrac{MN}{BC}=${fracTex(r.MN, fig.BC)}` : `\\dfrac{MN}{BC}\\approx ${roundTex(r.rMN)}`;
  const s1 = r.eq.mn ? '=' : '\\neq';
  const s2 = r.eq.n3 ? '=' : '\\neq';
  return `${a}\\;${s1}\\;${b}\\;${s2}\\;${c}`;
}

/** What the figure shows, in words (facts only). */
export function figureWords(r) {
  const k = `$${valueTex(r.rM)}$`;
  if (r.parallel && r.kind === 'nested')
    return `$(MN)$ est parallèle à $(BC)$${NB}: les trois rapports sont égaux, ils valent tous ${k}. Le triangle $AMN$ est une réduction de $ABC$.`;
  if (r.parallel)
    return `$M$ et $N$ sont de l’autre côté de $A$, et $(MN)$ est parallèle à $(BC)$${NB}: les trois rapports valent ${k}. Le triangle $AMN$ est retourné${NB}: c’est le papillon.`;
  if (!r.same && r.eq.mn)
    return `$\\dfrac{AM}{AB}=\\dfrac{AN}{AC}$, mais $M$ et $N$ ne sont pas du même côté de $A$${NB}: les points ne sont pas dans le même ordre, et $(MN)$ n’est pas parallèle à $(BC)$.`;
  if (!r.same)
    return `$M$ et $N$ ne sont pas du même côté de $A$${NB}: $(MN)$ traverse la figure, elle n’est pas parallèle à $(BC)$.`;
  return `$(MN)$ n’est pas parallèle à $(BC)$${NB}: les rapports $\\dfrac{AM}{AB}$ et $\\dfrac{AN}{AC}$ ne sont plus égaux.`;
}

// ───────────────────────── the bench: measure what you cannot reach ─────────────────────────

const PAIRS = { s1: ['b1', 's2', 'b2'], b1: ['s1', 'b2', 's2'], s2: ['s1', 'b2', 'b1'], b2: ['b1', 's2', 's1'] };
/**
 * The unknown of s1 / b1 = s2 / b2, exact: b2 = b1 × s2 / s1, s2 = s1 × b2 / b1, b1 = s1 × b2 / s2,
 * s1 = b1 × s2 / b2 — always (p × q) / r with [p, q, r] = PAIRS[unknown].
 */
export function solve(vals, unknown) {
  const [p, q, r] = PAIRS[unknown].map((k) => ex(vals[k]));
  return over(times(p, q), r);
}
/** The bench of a situation: every value (the unknown computed), the three lines of TeX, the sentence. */
export function benchOf(sit, vals, unknown) {
  const M = sit.meas;
  const x = solve(vals, unknown);
  const all = { ...vals, [unknown]: x };
  const L = (k) => M[k].name;
  const V = (k) => (k === unknown ? L(k) : nTex(all[k]));
  const [p, q, r] = PAIRS[unknown];
  const k = over(ex(all.s1), ex(all.b1));
  return {
    x,
    all,
    k,
    letters: `\\dfrac{${L('s1')}}{${L('b1')}}=\\dfrac{${L('s2')}}{${L('b2')}}`,
    numbers: `\\dfrac{${V('s1')}}{${V('b1')}}=\\dfrac{${V('s2')}}{${V('b2')}}`,
    cross: `${L(unknown)}=\\dfrac{${nTex(all[p])}\\times ${nTex(all[q])}}{${nTex(all[r])}}=${valueTex(x)}\\text{${NB}${M.unit}}`,
    say: M.say(plain(x) ? nText(x) : `environ ${nText(Math.round(approx(x) * 100) / 100)}`, x),
  };
}

// ───────────────────────── the table and its cross product ─────────────────────────

/**
 * The ratio table of the parallel figure with AM = |m|: the small triangle k × AB, k × AC, k × BC above the big one.
 * `hide` the cell turned into « ? »; `cross` how it is found: hide = (p × q) / r with the cells named.
 */
export function tableOf(fig, m, hide) {
  const k = over(magnitude(ex(m)), fig.AB);
  const big = { AB: read(fig.AB), AC: read(fig.AC), BC: read(fig.BC) };
  const cells = {
    AM: times(k, big.AB),
    AN: times(k, big.AC),
    MN: times(k, big.BC),
    ...big,
  };
  const COL = { AM: 0, AN: 1, MN: 2, AB: 0, AC: 1, BC: 2 };
  const TOP = ['AM', 'AN', 'MN'];
  const BOT = ['AB', 'AC', 'BC'];
  const col = COL[hide];
  const top = TOP.includes(hide);
  const other = col === 0 ? 1 : 0;
  // hide is top[col]: top[col] = top[other] × bot[col] / bot[other]; hide is bot[col]: bot[col] = bot[other] × top[col] / top[other]
  const [p, q, r] = top ? [TOP[other], BOT[col], BOT[other]] : [BOT[other], TOP[col], TOP[other]];
  return {
    k,
    cells,
    top: TOP,
    bottom: BOT,
    used: [p, q, r],
    diagonals: [
      [hide, r],
      [p, q],
    ],
    crossLetters: `${hide}=\\dfrac{${p}\\times ${q}}{${r}}`,
    crossNumbers: `${hide}=\\dfrac{${nTex(cells[p])}\\times ${nTex(cells[q])}}{${nTex(cells[r])}}=${valueTex(cells[hide])}`,
    products: `${hide}\\times ${r}=${p}\\times ${q}`,
  };
}

// ───────────────────────── the tester (the converse) ─────────────────────────

/**
 * The converse: AM, AB, AN, AC typed, and the side of N (`same` as M with respect to A, or `other`). Exact cross
 * products AM × AC and AN × AB; (MN) ∥ (BC) exactly when they are equal AND the points stand in the same order.
 */
export function testOf(t) {
  const [am, ab, an, ac] = [t.am, t.ab, t.an, t.ac].map(ex);
  const left = times(am, ac);
  const right = times(an, ab);
  const ratios = equal(left, right);
  const order = t.side === 'same';
  const parallel = ratios && order;
  const r1 = `\\dfrac{AM}{AB}=${fracTex(am, ab)}`;
  const r2 = `\\dfrac{AN}{AC}=${fracTex(an, ac)}`;
  let words;
  if (parallel)
    words = `Les rapports sont égaux et les points sont dans le même ordre${NB}: $(MN)$ est parallèle à $(BC)$.`;
  else if (ratios)
    words = `Les rapports sont égaux, mais $N$ est de l’autre côté de $A$${NB}: les points ne sont pas dans le même ordre, $(MN)$ n’est pas parallèle à $(BC)$.`;
  else words = `Les rapports ne sont pas égaux${NB}: $(MN)$ n’est pas parallèle à $(BC)$.`;
  return {
    ratios,
    order,
    parallel,
    left,
    right,
    tex: `${r1}\\;${ratios ? '=' : '\\neq'}\\;${r2}`,
    cross: `AM\\times AC=${nTex(am)}\\times ${nTex(ac)}=${nTex(left)}\\qquad AN\\times AB=${nTex(an)}\\times ${nTex(ab)}=${nTex(right)}`,
    words,
  };
}
/** The tester's figure (on FIG's lines): its points, N on the other side when `side` is « other ». */
export function testPoints(t) {
  const n = t.side === 'other' ? -t.an : t.an;
  return pointsOf(FIG, t.am, n, t.ab, t.ac);
}
