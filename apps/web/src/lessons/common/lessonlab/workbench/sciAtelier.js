/**
 * « LA VIRGULE QUI VOYAGE » — the PURE part of the atelier of its lesson in `tools.js` (3e, chapter
 * « Puissances et racine carrée », world `grandZoom`); the component is `tools/SciAtelier.jsx`, the tests
 * `sciAtelier.test.js`. Nothing here asks, counts or keeps anything: it says what a number IS, written five ways.
 *
 * A NUMBER is { digits, order }: its significant digits (the first is not 0, the last is not 0) and the exponent of its
 * scientific notation — 150 000 000 is { digits: '15', order: 8 }, 0,000 07 is { digits: '7', order: -5 }.
 * THE ROW writes it with the comma after `point` digits, times 10^exp: exp = order + 1 − point, so the number never
 * changes; point = order + 1 is the number written in full, point = 1 is its scientific notation.
 */
export const MAX_CELLS = 26; // the comma row holds at most this many boxes (the mass of the Earth, in full, is 25)
const MAX_ROW = 32; // a unit is offered only when the number, written in it, fits this many boxes
const SIG = 8; // the significant digits a number of his may have
const NB = '\u202f'; // the thin no-break space between groups of three, in plain text

// ───────────────────────── numbers ─────────────────────────

/** How many boxes the number takes with the comma after `point` digits (a « 0 » before the comma when point ⩽ 0). */
export function cellsOf({ digits }, point) {
  const len = digits.length;
  if (point <= 0) return 1 - point + len;
  return Math.max(point, len);
}
/**
 * A number as he types it (« 0,0045 », « 73 000 », « 3.84 ») → { digits, order }; null when it is not a positive number
 * the row can hold (at most 8 significant digits, at most MAX_CELLS boxes written in full).
 */
export function parsePlain(text) {
  const t = String(text ?? '')
    .replace(/[\s\u00a0\u202f]/g, '')
    .replace('.', ',');
  if (!/^(\d+(,\d*)?|,\d+)$/.test(t)) return null;
  const [int, dec = ''] = t.split(',');
  let digits = int + dec;
  let point = int.length;
  while (digits.startsWith('0')) {
    digits = digits.slice(1);
    point -= 1;
  }
  digits = digits.replace(/0+$/, '');
  if (!digits || digits.length > SIG) return null;
  const num = { digits, order: point - 1 };
  return cellsOf(num, point) > MAX_CELLS ? null : num;
}
/** A computed value (a JS number > 0) → { digits, order }, on at most 8 significant digits. */
export function fromValue(x) {
  if (!(x > 0) || !Number.isFinite(x)) return null;
  const [m, e] = x.toExponential(SIG - 1).split('e');
  return { digits: m.replace('.', '').replace(/0+$/, ''), order: Number(e) };
}
/** The value of a number, as a JS number. */
export const valueOf = ({ digits, order }) => Number(`${digits[0]}.${digits.slice(1) || '0'}e${order}`);
/** The number kept to `k` significant digits; `exact` says whether nothing was dropped. */
export function roundSig(num, k) {
  if (num.digits.length <= k) return { ...num, exact: true };
  return { ...fromValue(Number(valueOf(num).toPrecision(k))), exact: false };
}
/** The same number times 10^k. */
const shift = (num, k) => ({ digits: num.digits, order: num.order + k });

/** Whole part and decimal part (strings) of the digits written with the comma after `point` of them. */
function splitOf(digits, point) {
  const len = digits.length;
  if (point <= 0) return { int: '0', dec: '0'.repeat(-point) + digits };
  if (point >= len) return { int: digits + '0'.repeat(point - len), dec: '' };
  return { int: digits.slice(0, point), dec: digits.slice(point) };
}
/** The same writing in TeX, the French way: thin spaces by groups of three, the comma `{,}`. */
export function writtenTex(digits, point) {
  const { int, dec } = splitOf(digits, point);
  const whole = int.replace(/\B(?=(\d{3})+$)/g, '\\,');
  return dec ? `${whole}{,}${dec.replace(/(\d{3})(?=\d)/g, '$1\\,')}` : whole;
}
/** The same writing in plain text (thin no-break spaces by groups of three, a comma). */
function writtenText(digits, point) {
  const { int, dec } = splitOf(digits, point);
  const whole = int.replace(/\B(?=(\d{3})+$)/g, NB);
  return dec ? `${whole},${dec.replace(/(\d{3})(?=\d)/g, `$1${NB}`)}` : whole;
}
/** The number written in full, as TeX: 150\,000\,000. */
export const fullTex = (num) => writtenTex(num.digits, num.order + 1);
/** Its first factor, as TeX: 1{,}5. */
const mantTex = (num) => writtenTex(num.digits, 1);
/** Its scientific notation, as TeX: 1{,}5 \times 10^{8}. */
export const sciTex = (num) => `${mantTex(num)} \\times 10^{${num.order}}`;
/** The walk's short reading of a number: « 1.5E8 ». */
export const sciKey = (num) => `${num.digits[0]}${num.digits.length > 1 ? `.${num.digits.slice(1)}` : ''}E${num.order}`;

// ───────────────────────── the wall of real numbers ─────────────────────────

/**
 * The wall. TRUE orders of magnitude, each in its own unit (`unit`, TeX) — `kind` the quantity, `base` the power of ten
 * that brings the unit to the kind's base unit (km → m: 3). `art` names its picture in the component.
 */
export const KINDS = {
  length: { name: 'longueur', unit: '\\text{m}' },
  speed: { name: 'vitesse', unit: '\\text{m/s}' },
  count: { name: 'nombre', unit: '' },
  data: { name: 'mémoire', unit: '\\text{octets}' },
  time: { name: 'durée', unit: '\\text{s}' },
  mass: { name: 'masse', unit: '\\text{kg}' },
};
export const OWN = 'own';
export const SITUATIONS = [
  {
    id: OWN,
    art: 'pencil',
    name: 'À moi',
    line: 'Tape tes chiffres, place la virgule.',
    kind: 'count',
    unit: '',
    base: 0,
  },
  {
    id: 'terre-soleil',
    art: 'sun',
    name: 'De la Terre au Soleil',
    line: 'La distance moyenne, en kilomètres.',
    text: '150000000',
    unit: '\\text{km}',
    kind: 'length',
    base: 3,
  },
  {
    id: 'terre-lune',
    art: 'moon',
    name: 'De la Terre à la Lune',
    line: 'Une fusée met environ trois jours.',
    text: '384000',
    unit: '\\text{km}',
    kind: 'length',
    base: 3,
  },
  {
    id: 'lumiere',
    art: 'light',
    name: 'La vitesse de la lumière',
    line: 'Les kilomètres faits en une seconde.',
    text: '300000',
    unit: '\\text{km/s}',
    kind: 'speed',
    base: 3,
  },
  {
    id: 'son',
    art: 'sound',
    name: 'La vitesse du son',
    line: 'Le tonnerre, dans l’air, en mètres par seconde.',
    text: '340',
    unit: '\\text{m/s}',
    kind: 'speed',
    base: 0,
  },
  {
    id: 'humains',
    art: 'people',
    name: 'Les humains sur Terre',
    line: 'Environ, en 2025.',
    text: '8200000000',
    unit: '\\text{personnes}',
    kind: 'count',
    base: 0,
  },
  {
    id: 'vues',
    art: 'video',
    name: 'La vidéo la plus vue',
    line: 'Une comptine animée : plus de 15 milliards de vues.',
    text: '15000000000',
    unit: '\\text{vues}',
    kind: 'count',
    base: 0,
  },
  {
    id: 'cellules',
    art: 'cell',
    name: 'Les cellules de ton corps',
    line: 'Environ, chez un adulte.',
    text: '30000000000000',
    unit: '\\text{cellules}',
    kind: 'count',
    base: 0,
  },
  {
    id: 'disque',
    art: 'disk',
    name: 'Un disque de 1 To',
    line: 'Le disque d’un ordinateur, en octets.',
    text: '1000000000000',
    unit: '\\text{octets}',
    kind: 'data',
    base: 0,
  },
  {
    id: 'telephone',
    art: 'phone',
    name: 'Un téléphone de 128 Go',
    line: 'Sa mémoire, en octets.',
    text: '128000000000',
    unit: '\\text{octets}',
    kind: 'data',
    base: 0,
  },
  {
    id: 'annee',
    art: 'clock',
    name: 'Une année',
    line: '365 jours, en secondes.',
    text: '31536000',
    unit: '\\text{s}',
    kind: 'time',
    base: 0,
  },
  {
    id: 'flash',
    art: 'flash',
    name: 'L’éclair d’un flash',
    line: 'Environ un millième de seconde.',
    text: '0,001',
    unit: '\\text{s}',
    kind: 'time',
    base: 0,
  },
  {
    id: 'terre-masse',
    art: 'earth',
    name: 'La masse de la Terre',
    line: 'En kilogrammes.',
    text: '5970000000000000000000000',
    unit: '\\text{kg}',
    kind: 'mass',
    base: 0,
  },
  {
    id: 'moustique',
    art: 'mosquito',
    name: 'Un moustique',
    line: 'Sa masse : environ 2 mg.',
    text: '0,000002',
    unit: '\\text{kg}',
    kind: 'mass',
    base: 0,
  },
  {
    id: 'sable',
    art: 'sand',
    name: 'Un grain de sable',
    line: 'Un grain moyen, en mètres.',
    text: '0,0005',
    unit: '\\text{m}',
    kind: 'length',
    base: 0,
  },
  {
    id: 'cheveu',
    art: 'hair',
    name: 'Un cheveu',
    line: 'Son épaisseur, en mètres.',
    text: '0,00007',
    unit: '\\text{m}',
    kind: 'length',
    base: 0,
  },
  {
    id: 'globule',
    art: 'blood',
    name: 'Un globule rouge',
    line: 'Son diamètre, en mètres.',
    text: '0,000007',
    unit: '\\text{m}',
    kind: 'length',
    base: 0,
  },
  {
    id: 'virus',
    art: 'virus',
    name: 'Le virus de la grippe',
    line: 'Sa taille, en mètres.',
    text: '0,0000001',
    unit: '\\text{m}',
    kind: 'length',
    base: 0,
  },
  {
    id: 'atome',
    art: 'atom',
    name: 'Un atome',
    line: 'Sa taille, en mètres.',
    text: '0,0000000001',
    unit: '\\text{m}',
    kind: 'length',
    base: 0,
  },
];
const byId = (id) => SITUATIONS.find((s) => s.id === id);
/** His own number at first, and whenever what he types cannot be read. */
const OWN_FIRST = '2026';

// ───────────────────────── the atelier's state ─────────────────────────

const VIEWS = ['comma', 'calc', 'compare', 'problem', 'units'];
/**
 * The atelier as he left it, brought back inside its limits: the view, the situation and its number (in its own unit),
 * the comma (`point`, by default the number in full) and what it gives (`exp`, `sci`).
 */
export function atelierOf(state) {
  const view = VIEWS.includes(state?.view) ? state.view : 'comma';
  const sit = byId(state?.sit) ?? byId('terre-soleil');
  const ownText = typeof state?.own === 'string' ? state.own : OWN_FIRST;
  const ownNum = parsePlain(ownText);
  const num = sit.id === OWN ? (ownNum ?? parsePlain(OWN_FIRST)) : parsePlain(sit.text);
  const full = num.order + 1;
  let point = Number.isInteger(state?.point) ? state.point : full;
  if (cellsOf(num, point) > MAX_CELLS) point = full;
  return {
    view,
    sit,
    ownText,
    ownOk: Boolean(ownNum),
    num,
    point,
    exp: num.order + 1 - point,
    sci: point === 1,
  };
}
/** Where the comma can go: one jump to the left (−1) or to the right (+1), or null when the row is full. */
export function jumpTo(num, point, dir) {
  const next = point + dir;
  return cellsOf(num, next) > MAX_CELLS ? null : next;
}
/** The jumps since the number was written in full: « 8 sauts vers la gauche » is × 10⁸. */
export function jumpsOf(exp) {
  if (exp === 0) return { count: 0, dir: 'none', say: '0 saut : le nombre est écrit en entier.' };
  const count = Math.abs(exp);
  const s = count > 1 ? 's' : '';
  return exp > 0
    ? { count, dir: 'left', say: `${count} saut${s} vers la gauche` }
    : { count, dir: 'right', say: `${count} saut${s} vers la droite` };
}

/** Whole classes (by groups of three, from the units) and decimal classes, as a French place-value table names them. */
const WHOLE = [
  'unités',
  'mille',
  'millions',
  'milliards',
  'billions',
  'billiards',
  'trillions',
  'trilliards',
  'quadrillions',
];
const DECIMAL = [
  'millièmes',
  'millionièmes',
  'milliardièmes',
  'billionièmes',
  'billiardièmes',
  'trillionièmes',
  'trilliardièmes',
  'quadrillionièmes',
  'quadrilliardièmes',
];
const NEAR = { 2: 'centaines', 1: 'dizaines', 0: 'unités', '-1': 'dixièmes', '-2': 'centièmes', '-3': 'millièmes' };
/**
 * The boxes of the row: each digit with `k` its place (10^k: 0 the units, −1 the tenths…), `sig` whether it is one of
 * the number's own digits (else a zero the comma needs), `name` the place's name next to the comma, `group` the class it
 * belongs to. `classes`: the braces under the row — { name, from, to } as indices of boxes.
 */
export function rowOf(num, point) {
  const { int, dec } = splitOf(num.digits, point);
  const lead = point <= 0 ? -point : 0; // zeros before the digits, in the decimal part
  const cells = [...int, ...dec].map((d, i) => {
    const k = int.length - 1 - i;
    const sigIndex = point <= 0 ? i - 1 - lead : i;
    return {
      d,
      k,
      sig: sigIndex >= 0 && sigIndex < num.digits.length,
      name: NEAR[k] ?? null,
      group: k >= 0 ? WHOLE[Math.floor(k / 3)] : DECIMAL[Math.floor((-k - 1) / 3)],
    };
  });
  const classes = [];
  cells.forEach((c, i) => {
    const last = classes.at(-1);
    if (last && last.name === c.group && last.whole === c.k >= 0) last.to = i;
    else classes.push({ name: c.group, whole: c.k >= 0, from: i, to: i });
  });
  return { cells, int: int.length, classes };
}
/** The zeros written in the row — not the same count as the jumps: 384 000 has 3 zeros, but 5 jumps make 3,84. */
export const zerosOf = (num, point) => {
  const { int, dec } = splitOf(num.digits, point);
  return [...int, ...dec].filter((d) => d === '0').length;
};

// ───────────────────────── what a calculator shows ─────────────────────────

const plainOf = (num, sep = '') => {
  const { int, dec } = splitOf(num.digits, num.order + 1);
  const whole = sep ? int.replace(/\B(?=(\d{3})+$)/g, sep) : int;
  return dec ? `${whole},${dec}` : whole;
};
const mantText = (num) => (num.digits.length > 1 ? `${num.digits[0]},${num.digits.slice(1)}` : num.digits);
/**
 * The college calculator (ten digits on its screen): the number in full from 0,01 up to 9 999 999 999, otherwise
 * « 1,5×10⁸ » — { sci, text } or { sci, mant, exp }.
 */
export function collegeScreen(num) {
  if (num.order >= 10 || num.order <= -3) return { sci: true, mant: mantText(num), exp: num.order };
  return { sci: false, text: plainOf(num, NB) };
}
/**
 * The digits a screen must hold to write the number in full (`digits`, the comma not counted: it takes no case) and
 * where the comma stands (`comma`: after that many digits, or null for a whole number).
 */
export function screenCells(num) {
  const { int, dec } = splitOf(num.digits, num.order + 1);
  return { digits: int + dec, comma: dec ? int.length : null };
}
/** How he types the number on a calculator: « 1,5E8 ». */
export const entryOf = (num) => `${mantText(num)}E${num.order}`;
/** The phone's calculator: nine digits on its screen, otherwise « 1,5E8 ». */
export function phoneScreen(num) {
  if (cellsOf(num, num.order + 1) <= 9) return { sci: false, text: plainOf(num, NB) };
  return { sci: true, text: entryOf(num) };
}
/**
 * A calculator's display typed back (« 1.5E8 », « 2,5e-4 », « 3×10^-7 », « 6,02 x 10^23 », « 150000 ») → the number,
 * or null when it is not a positive number with an exponent between −30 and 30.
 */
export function parseCalc(text) {
  const t = String(text ?? '')
    .replace(/[\s\u00a0\u202f]/g, '')
    .replace(/,/g, '.')
    .replace(/−/g, '-')
    .replace(/(?:[×x*]10\^?|E)/i, 'e');
  const m = /^(\d+(?:\.\d*)?|\.\d+)(?:e([+-]?\d{1,2}))?$/i.exec(t);
  if (!m) return null;
  const num = fromValue(Number(`${m[1]}e${m[2] ?? 0}`));
  return num && Math.abs(num.order) <= 30 ? num : null;
}
/** The keys of the drawn calculator, and what each one writes. */
export const KEYS = [
  ['7', '8', '9', 'DEL'],
  ['4', '5', '6', 'AC'],
  ['1', '2', '3', '−'],
  ['0', ',', '×10ˣ', '='],
];
/** What a key does to what he has typed. */
export function pressKey(text, key) {
  if (key === 'AC') return '';
  if (key === 'DEL') return text.slice(0, -1);
  if (key === '=') return text;
  if (key === '×10ˣ') return /E/.test(text) || !text ? text : `${text}E`;
  if (key === '−') return text.endsWith('E') ? `${text}-` : text;
  return text.length >= 14 ? text : `${text}${key}`;
}

// ───────────────────────── comparing two numbers ─────────────────────────

/** The number of a situation in its kind's base unit (the Earth–Sun distance in metres). */
export const inBase = (sit, num) => shift(num, sit.base);
/** The numbers he can set beside a situation: the others of its kind (his own is compared with the counts). */
export const partnersOf = (sit) => SITUATIONS.filter((s) => s.id !== OWN && s.id !== sit.id && s.kind === sit.kind);
/** The partner as he chose it, or the first one. */
export const partnerOf = (sit, id) => {
  const list = partnersOf(sit);
  return list.find((s) => s.id === id) ?? list[0];
};
/**
 * Two numbers side by side: which one is larger and « combien de fois » — the quotient of the powers (the order of
 * magnitude), then of the first factors, then the whole quotient in scientific notation.
 */
export function compareOf(a, b) {
  const va = valueOf(a);
  const vb = valueOf(b);
  if (va === vb) {
    const one = { digits: '1', order: 0, exact: true };
    return {
      bigger: 'same',
      big: a,
      small: b,
      powers: 0,
      factor: one,
      ratio: one,
      tex: [`\\dfrac{${sciTex(a)}}{${sciTex(b)}}`, '= 1'],
    };
  }
  const [big, small] = va > vb ? [a, b] : [b, a];
  const factor = fromValue(valueOf({ ...big, order: 0 }) / valueOf({ ...small, order: 0 }));
  const ratio = roundSig(shift(factor, big.order - small.order), 3);
  const shown = roundSig(factor, 3);
  return {
    bigger: va > vb ? 'a' : 'b',
    big,
    small,
    powers: big.order - small.order,
    factor: shown,
    ratio,
    tex: [
      `\\dfrac{${sciTex(big)}}{${sciTex(small)}}`,
      `\\dfrac{${mantTex(big)}}{${mantTex(small)}} \\times 10^{${big.order} ${small.order < 0 ? '+' : '-'} ${Math.abs(small.order)}}`,
      `${shown.exact ? '=' : '\\approx'} ${writtenTex(shown.digits, shown.order + 1)} \\times 10^{${big.order - small.order}}`,
      `${ratio.exact ? '=' : '\\approx'} ${sciTex(ratio)}`,
    ],
  };
}
/** The wall's numbers of the same kind just below and just above this one (in the kind's base unit), or null. */
export function neighboursOf(sit, num) {
  const v = valueOf(inBase(sit, num));
  const others = SITUATIONS.filter((s) => s.id !== OWN && s.id !== sit.id && s.kind === sit.kind)
    .map((s) => ({ s, v: valueOf(inBase(s, parsePlain(s.text))) }))
    .sort((x, y) => x.v - y.v);
  return {
    below: others.filter((o) => o.v <= v).at(-1)?.s ?? null,
    above: others.find((o) => o.v > v)?.s ?? null,
  };
}
/** The strip of powers of ten: from 10⁻¹⁰ to 10²⁵. */
export const STRIP = [-10, 25];
/** Where a number stands on the strip, from 0 (left) to 1 (right). */
export const stripAt = (num) => {
  const x = (Math.log10(valueOf(num)) - STRIP[0]) / (STRIP[1] - STRIP[0]);
  return Math.max(0, Math.min(1, x));
};

// ───────────────────────── words ─────────────────────────

/** A plain number in French: comma, thin no-break spaces by groups of three, at most `k` significant digits. */
export function frWords(x, k = 3) {
  const num = roundSig(fromValue(x), k);
  return writtenText(num.digits, num.order + 1);
}
/** A count said in everyday words: « 32 000 », « 442 millions », « 4,42 milliards », or its scientific notation. */
export function countWords(x) {
  if (x >= 1e12) return `$${sciTex(roundSig(fromValue(x), 3))}$`;
  if (x >= 1e9) return `${frWords(x / 1e9)} milliard${x >= 2e9 ? 's' : ''}`;
  if (x >= 1e6) return `${frWords(x / 1e6)} million${x >= 2e6 ? 's' : ''}`;
  if (x >= 1e-3) return frWords(x >= 100 ? Math.round(x) : x);
  return `$${sciTex(roundSig(fromValue(x), 3))}$`;
}
/** A count followed by its noun: « 32 000 photos », « 442 millions de secondes ». */
function countOf(x, noun) {
  const w = countWords(x);
  return /(millions?|milliards?)$/.test(w) ? `${w} de ${noun}` : `${w} ${noun}`;
}
const YEAR = 31536000;
/** A duration in seconds, said the everyday way: « 8 min 20 s », « 3 h 5 min », « 12 jours », « 31,7 ans ». */
export function durationWords(s) {
  if (s < 60) return `${frWords(s, 2)} s`;
  if (s < 3600) {
    const t = Math.round(s);
    const sec = t % 60;
    return `${Math.floor(t / 60)} min${sec ? ` ${sec} s` : ''}`;
  }
  if (s < 86400) {
    const t = Math.round(s / 60);
    const min = t % 60;
    return `${Math.floor(t / 60)} h${min ? ` ${min} min` : ''}`;
  }
  if (s < YEAR) {
    const d = Math.round(s / 86400);
    return `${d} jour${d > 1 ? 's' : ''}`;
  }
  const y = s / YEAR;
  return `${frWords(y)} an${y >= 2 ? 's' : ''}`;
}

// ───────────────────────── problems ─────────────────────────

const opt = (text, tag = null) => ({ text, tag });
const ages = Array.from({ length: 100 }, (_, i) => opt(String(i + 1)));
const HAIRS = [
  opt('0,00005', '50 µm'),
  opt('0,00006', '60 µm'),
  opt('0,00007', '70 µm'),
  opt('0,00008', '80 µm'),
  opt('0,0001', '100 µm'),
];
/**
 * Real questions, each solved by a chain: the first datum, then « × » or « ÷ » each next one (`ops`). A datum: its
 * `unit` (TeX), `base` the power of ten to the unit of the computation (`to`), its `options` he steps through, `at` the
 * first one. `unit` of the problem: the result's. `say(result, tags, values)`: the answer in everyday words.
 */
export const PROBLEMS = [
  {
    id: 'lumiere',
    art: 'sun',
    name: 'La lumière du Soleil',
    ask: 'Combien de temps met la lumière pour arriver sur Terre ?',
    data: [
      {
        id: 'd',
        label: 'Elle part de',
        unit: '\\text{km}',
        options: [
          opt('384000', 'la Lune'),
          opt('55000000', 'Mars, au plus près'),
          opt('150000000', 'le Soleil'),
          opt('590000000', 'Jupiter, au plus près'),
        ],
        at: 2,
      },
      { id: 'v', label: 'La vitesse de la lumière', unit: '\\text{km/s}', options: [opt('300000')], at: 0 },
    ],
    ops: ['div'],
    unit: '\\text{s}',
    say: (r, tags) => `Depuis ${tags.d}, la lumière met ${durationWords(r)} pour arriver.`,
  },
  {
    id: 'secondes',
    art: 'clock',
    name: 'Les secondes de ta vie',
    ask: 'Combien de secondes as-tu vécu à 14 ans ?',
    data: [
      { id: 'age', label: 'Ton âge', unit: '\\text{ans}', options: ages, at: 13 },
      { id: 'an', label: 'Une année', unit: '\\text{s}', options: [opt('31536000', '365 jours')], at: 0 },
    ],
    ops: ['mul'],
    unit: '\\text{s}',
    say: (r, tags, v) => `À ${v.age} ans, tu as vécu environ ${countOf(r, 'secondes')}.`,
  },
  {
    id: 'cheveux',
    art: 'hair',
    name: 'Des cheveux côte à côte',
    ask: 'Combien de cheveux côte à côte dans 1 cm ?',
    data: [
      {
        id: 'l',
        label: 'La largeur à remplir',
        unit: '\\text{m}',
        options: [opt('0,001', '1 mm'), opt('0,01', '1 cm'), opt('0,1', '10 cm'), opt('1', '1 m')],
        at: 1,
      },
      { id: 'h', label: 'Un cheveu', unit: '\\text{m}', options: HAIRS, at: 2 },
    ],
    ops: ['div'],
    unit: '\\text{cheveux}',
    say: (r, tags) => `Environ ${countOf(r, 'cheveux')} côte à côte font ${tags.l}.`,
  },
  {
    id: 'photos',
    art: 'phone',
    name: 'Les photos du téléphone',
    ask: 'Combien de photos de 4 Mo dans un téléphone de 128 Go ?',
    data: [
      {
        id: 'go',
        label: 'La mémoire',
        unit: '\\text{Go}',
        base: 9,
        options: ['32', '64', '128', '256', '512'].map((t) => opt(t)),
        at: 2,
      },
      {
        id: 'mo',
        label: 'Une photo',
        unit: '\\text{Mo}',
        base: 6,
        options: ['1', '2', '3', '4', '5', '8', '12'].map((t) => opt(t)),
        at: 3,
      },
    ],
    to: '\\text{octets}',
    ops: ['div'],
    unit: '\\text{photos}',
    say: (r) => `Environ ${countOf(Math.floor(r), 'photos')}, si toute la mémoire était libre.`,
  },
  {
    id: 'main',
    art: 'people',
    name: 'La main dans la main',
    ask: 'Combien de fois le tour de la Terre, avec tous les habitants se tenant la main ?',
    data: [
      {
        id: 'n',
        label: 'Qui se tient la main',
        unit: '\\text{personnes}',
        options: [
          opt('900', 'les élèves d’un collège'),
          opt('68600000', 'les habitants de la France'),
          opt('8200000000', 'tous les humains'),
        ],
        at: 2,
      },
      { id: 'b', label: 'Bras écartés', unit: '\\text{m}', options: ['1,2', '1,5', '1,8'].map((t) => opt(t)), at: 1 },
      { id: 't', label: 'Le tour de la Terre', unit: '\\text{m}', options: [opt('40000000', '40 000 km')], at: 0 },
    ],
    ops: ['mul', 'div'],
    unit: '\\text{tours}',
    say: (r, tags) => `Avec ${tags.n}, la chaîne ferait environ ${countOf(r, 'fois')} le tour de la Terre.`,
  },
  {
    id: 'moustiques',
    art: 'mosquito',
    name: 'Des moustiques sur la balance',
    ask: 'Combien de moustiques pour la masse d’un téléphone ?',
    data: [
      {
        id: 'p',
        label: 'Le téléphone',
        unit: '\\text{kg}',
        options: [opt('0,15', '150 g'), opt('0,2', '200 g'), opt('0,25', '250 g')],
        at: 1,
      },
      { id: 'm', label: 'Un moustique', unit: '\\text{kg}', options: [opt('0,000002', '2 mg')], at: 0 },
    ],
    ops: ['div'],
    unit: '\\text{moustiques}',
    say: (r, tags) => `Il faut environ ${countOf(r, 'moustiques')} pour peser ${tags.p}.`,
  },
  {
    id: 'compter',
    art: 'count',
    name: 'Compter sans s’arrêter',
    ask: 'Combien de temps pour compter jusqu’à un milliard, un nombre par seconde ?',
    data: [
      {
        id: 'n',
        label: 'Compter jusqu’à',
        unit: '\\text{s}',
        options: [
          opt('1000000', 'un million'),
          opt('1000000000', 'un milliard'),
          opt('8200000000', 'le nombre d’humains'),
        ],
        at: 1,
      },
      { id: 'an', label: 'Une année', unit: '\\text{s}', options: [opt('31536000', '365 jours')], at: 0 },
    ],
    ops: ['div'],
    unit: '\\text{ans}',
    say: (r, tags) => `Pour compter jusqu’à ${tags.n} sans dormir, il faut ${durationWords(r * YEAR)}.`,
  },
  {
    id: 'virus',
    art: 'virus',
    name: 'Des virus sur un cheveu',
    ask: 'Combien de virus côte à côte sur l’épaisseur d’un cheveu ?',
    data: [
      { id: 'h', label: 'Un cheveu', unit: '\\text{m}', options: HAIRS, at: 2 },
      {
        id: 'v',
        label: 'Un virus',
        unit: '\\text{m}',
        options: [opt('0,00000003', '30 nm'), opt('0,0000001', 'la grippe, 100 nm'), opt('0,0000003', '300 nm')],
        at: 1,
      },
    ],
    ops: ['div'],
    unit: '\\text{virus}',
    say: (r) => `Environ ${countOf(r, 'virus')} tiennent sur l’épaisseur d’un cheveu.`,
  },
];
/** The problem as he set it: its data at the options he chose. */
export function problemOf(state) {
  const p = PROBLEMS.find((x) => x.id === state?.problem) ?? PROBLEMS[0];
  const chosen = state?.data?.[p.id] ?? {};
  const data = p.data.map((d) => {
    const at = Number.isInteger(chosen[d.id]) ? Math.max(0, Math.min(d.options.length - 1, chosen[d.id])) : d.at;
    const o = d.options[at];
    const plain = parsePlain(o.text);
    return { ...d, at, text: o.text, tag: o.tag, plain, num: shift(plain, d.base ?? 0) };
  });
  return { problem: p, data };
}
const sumTex = (m, n, sign) => `${m} ${(sign === '+') === n >= 0 ? '+' : '-'} ${Math.abs(n)}`;
/**
 * The problem solved step by step, ON SCREEN: the data in scientific notation, then for each « × » or « ÷ »: the first
 * factors together and the powers together, the exponents added or subtracted, the result put back in scientific
 * notation when its first factor is not between 1 and 10. Returns { steps: [{ say, tex }], result, words, formula }.
 */
export function solve({ problem, data }) {
  const steps = [];
  steps.push({
    say: 'Les données en notation scientifique',
    tex: data.map((d) => {
      const own = `${writtenTex(d.plain.digits, d.plain.order + 1)}\\ ${d.unit}`;
      return d.base
        ? `${own} = ${sciTex(d.num)}\\ ${problem.to}`
        : d.plain.digits.length === 1 && d.plain.order === 0
          ? own
          : `${own} = ${sciTex(d.num)}\\ ${d.unit}`;
    }),
  });
  let cur = data[0].num;
  let exact = true;
  problem.ops.forEach((op, i) => {
    const y = data[i + 1].num;
    const a = valueOf({ ...cur, order: 0 });
    const b = valueOf({ ...y, order: 0 });
    const raw = op === 'mul' ? a * b : a / b;
    const rawNum = roundSig(fromValue(raw), 4);
    exact = exact && rawNum.exact;
    const e = op === 'mul' ? cur.order + y.order : cur.order - y.order;
    const eq = rawNum.exact ? '=' : '\\approx';
    const sign = op === 'mul' ? '+' : '-';
    const head = op === 'mul' ? `(${sciTex(cur)}) \\times (${sciTex(y)})` : `\\dfrac{${sciTex(cur)}}{${sciTex(y)}}`;
    const apart =
      op === 'mul'
        ? `(${mantTex(cur)} \\times ${mantTex(y)}) \\times 10^{${sumTex(cur.order, y.order, '+')}}`
        : `\\dfrac{${mantTex(cur)}}{${mantTex(y)}} \\times 10^{${sumTex(cur.order, y.order, '-')}}`;
    steps.push({
      say: 'Les facteurs ensemble, les puissances ensemble',
      tex: [`${head} = ${apart}`],
    });
    steps.push({
      say: `Les exposants : ${cur.order} ${sign} ${y.order < 0 ? `(${y.order})` : y.order} = ${e}`.replace(/-/g, '−'),
      tex: [`${eq} ${writtenTex(rawNum.digits, rawNum.order + 1)} \\times 10^{${e}}`],
    });
    const next = shift(rawNum, e);
    if (rawNum.order !== 0)
      steps.push({
        say: 'Un seul chiffre, pas zéro, avant la virgule',
        tex: [`= ${sciTex(next)}`],
      });
    cur = next;
  });
  const result = roundSig(cur, 3);
  const tags = Object.fromEntries(data.map((d) => [d.id, d.tag ?? d.text]));
  const values = Object.fromEntries(data.map((d) => [d.id, d.text]));
  const words = problem.say(valueOf(cur), tags, values);
  const dataTex = data.map((d) => sciTex(d.num));
  const formula =
    problem.ops.length === 1
      ? problem.ops[0] === 'mul'
        ? `${dataTex[0]} \\times ${dataTex[1]}`
        : `\\dfrac{${dataTex[0]}}{${dataTex[1]}}`
      : `\\dfrac{${dataTex[0]} \\times ${dataTex[1]}}{${dataTex[2]}}`;
  return {
    steps,
    result,
    exact: exact && result.exact,
    words,
    formula: `${formula} ${exact && result.exact ? '=' : '\\approx'} ${sciTex(result)}\\ ${problem.unit}`,
  };
}

// ───────────────────────── units and prefixes ─────────────────────────

export const FAMILIES = {
  length: {
    name: 'Longueurs',
    units: [
      { id: 'km', tex: '\\text{km}', p: 3 },
      { id: 'm', tex: '\\text{m}', p: 0 },
      { id: 'cm', tex: '\\text{cm}', p: -2 },
      { id: 'mm', tex: '\\text{mm}', p: -3 },
      { id: 'um', tex: '\\mu\\text{m}', p: -6 },
      { id: 'nm', tex: '\\text{nm}', p: -9 },
    ],
  },
  data: {
    name: 'Mémoire',
    units: [
      { id: 'To', tex: '\\text{To}', p: 12 },
      { id: 'Go', tex: '\\text{Go}', p: 9 },
      { id: 'Mo', tex: '\\text{Mo}', p: 6 },
      { id: 'ko', tex: '\\text{ko}', p: 3 },
      { id: 'o', tex: '\\text{o}', p: 0 },
    ],
  },
};
/** The situations of a family (his own number counts as metres, or as octets). */
export const familyItems = (family) => SITUATIONS.filter((s) => s.id === OWN || s.kind === family);
/** The number in a unit of the family: same digits, the comma moved by the unit's power of ten. */
export const inUnit = (baseNum, unit) => shift(baseNum, -unit.p);
/** Can the row write the number in this unit? */
export const unitFits = (baseNum, unit) => {
  const n = inUnit(baseNum, unit);
  return cellsOf(n, n.order + 1) <= MAX_ROW;
};
/**
 * The units view as he left it: the family, the situation (one of the family; at first the Earth–Sun distance or the
 * disk), its number in base unit, the unit he reads it in (`to`) and the one he came from (`from`).
 */
export function unitsOf(state, at) {
  const family = state?.family === 'data' || (!state?.family && at.sit.kind === 'data') ? 'data' : 'length';
  const fam = FAMILIES[family];
  const sit =
    at.sit.id === OWN || at.sit.kind === family ? at.sit : byId(family === 'data' ? 'disque' : 'terre-soleil');
  const num = sit.id === OWN ? at.num : parsePlain(sit.text);
  const baseNum = inBase(sit, num);
  const native = fam.units.find((u) => u.p === sit.base) ?? fam.units.find((u) => u.p === 0);
  const pick = (id) => fam.units.find((u) => u.id === id && unitFits(baseNum, u));
  const to = pick(state?.unit) ?? native;
  const from = pick(state?.unitFrom) ?? to;
  return { family, fam, sit, baseNum, to, from, jumps: from.p - to.p };
}
