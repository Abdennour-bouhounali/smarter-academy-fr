/**
 * KIT2D GESTURES — geom/parse.js: WHAT HE TYPED, READ (GESTURE_LIBRARY_DESIGN.md §5.4 « parse.typed »). PURE: no DOM, no
 * clock, no chance.
 *
 *   typed(s, kind = 'number', { min, max, digits }) → { ok: true, v, … } | { ok: false, rule }
 *
 *   'number'    a decimal number, French comma or point, spaces between thousands, « − » or « - » (wraps num.typed)
 *   'whole'     a natural whole number (0, 1, 2 …), no sign
 *   'signed'    a whole number with a sign allowed (« −3 », « -3 », « +3 »)
 *   'fraction'  « 3/4 », « −1/2 », « 1 1/2 » (a whole and a fraction), a whole number (« 2 » = 2/1)
 *               → { v, frac: reduced { n, d }, written: { n, d } as he wrote it (a world may ask for irreducible) }
 *   'sci'       « 3,2 × 10^-4 », « 3,2e-4 », « 3,2·10⁻⁴ », « 3,2 x 10^(−4) », « 10^5 »
 *               → { v, mantissa: '3,2', exp: −4, normal: 1 ≤ |mantissa| < 10, text: the exact decimal '0,00032' }
 *               (the value is computed from STRINGS: 3,2 × 10^-4 is 0.00032 exactly as JS writes it)
 *   'angle'     a measure in degrees, « 45° », « 45 », « 22,5 ° »
 *   'pair'      two numbers « (2 ; 3) », « 2;3 », « (−1,5 ; 2) » → { v: [a, b] } (the separator is « ; »: the comma is
 *               the decimal mark)
 *   min / max bound the value (each number of a pair), `digits` the decimals allowed (kinds number and angle).
 *
 * A refusal gives the RULE of the field, never the expected value (founder: a wrong answer never reveals the right one):
 * the rule names the kind and the bounds the world chose, nothing else — no example number.
 * Choices (spec silent): 'number' accepts a negative (num.typed does), 'whole' does not; 'sci' does not judge whether
 * the writing is « scientific » (it returns `normal`, the world judges).
 */
import { digitsOf, fracOf, frac as makeFrac, shiftComma } from './exact';
import { fr, typed as numTyped } from '../../num';

const SPACES = /[\s  ]/g;
const minusOf = (s) => String(s ?? '').replace(/[−–]/g, '-');
const SUP = {
  '⁻': '-',
  '⁺': '+',
  '⁰': '0',
  '¹': '1',
  '²': '2',
  '³': '3',
  '⁴': '4',
  '⁵': '5',
  '⁶': '6',
  '⁷': '7',
  '⁸': '8',
  '⁹': '9',
};

const bounds = ({ min, max }) => {
  const f = (x) => fr(x, 6);
  if (min !== undefined && max !== undefined) return ` de ${f(min)} à ${f(max)}`;
  if (min !== undefined) return ` supérieur ou égal à ${f(min)}`;
  if (max !== undefined) return ` inférieur ou égal à ${f(max)}`;
  return '';
};
const digitsRule = ({ digits }) =>
  digits === undefined
    ? ''
    : digits === 0
      ? ', sans virgule'
      : `, avec au plus ${digits} chiffre${digits > 1 ? 's' : ''} après la virgule`;

const RULES = {
  number: (o) => `Il faut un nombre${bounds(o)}${digitsRule(o)}.`,
  whole: (o) => `Il faut un nombre entier${bounds(o)}.`,
  signed: (o) => `Il faut un nombre entier, avec « − » devant s’il est négatif${bounds(o).replace(/^ /, ', ')}.`,
  fraction: (o) =>
    `Il faut une fraction : le numérateur, « / », puis le dénominateur (un entier qui n’est pas zéro)${bounds(o).replace(/^ /, ', ')}.`,
  sci: () => 'Il faut une écriture « nombre × 10^exposant », avec un exposant entier.',
  angle: (o) => `Il faut une mesure en degrés${bounds(o)}${digitsRule(o)}.`,
  pair: (o) => `Il faut deux nombres entre parenthèses, séparés par « ; »${bounds(o).replace(/^ /, ', chacun ')}.`,
};

/** The rule of a field of this kind (what a world may show beside it before he types). */
export const ruleOf = (kind = 'number', o = {}) => {
  if (!RULES[kind]) throw new Error(`typed: genre inconnu (${kind})`);
  return RULES[kind](o);
};

const inBounds = (v, { min, max }) => (min === undefined || v >= min) && (max === undefined || v <= max);
const decimalsTyped = (s) => {
  const d = digitsOf(s);
  return d ? d.digits.length - d.point : 0;
};

/** A plain decimal (French comma) with its bounds and decimals checked; null if refused. */
function decimal(s, o) {
  const v = numTyped(s);
  if (v === null || !Number.isFinite(v) || !inBounds(v, o)) return null;
  if (o.digits !== undefined && decimalsTyped(String(s).replace(SPACES, '')) > o.digits) return null;
  return v + 0;
}

function fraction(s) {
  const w = writtenFraction(s);
  // past the safe integers a fraction is no longer what he typed: refused, never thrown (frac would throw)
  return w && Number.isSafeInteger(w.n) && Number.isSafeInteger(w.d) ? w : null;
}

function writtenFraction(s) {
  const t = minusOf(s).trim();
  let m = /^([-+]?)(\d+)\s+(\d+)\s*\/\s*(\d+)$/.exec(t);
  if (m) {
    const [w, n, d] = [Number(m[2]), Number(m[3]), Number(m[4])];
    if (!d) return null;
    const sg = m[1] === '-' ? -1 : 1;
    return { n: sg * (w * d + n), d };
  }
  m = /^([-+]?)\s*(\d+)\s*\/\s*([-+]?)\s*(\d+)$/.exec(t);
  if (m) {
    const d = Number(m[4]);
    if (!d) return null;
    const sg = (m[1] === '-' ? -1 : 1) * (m[3] === '-' ? -1 : 1);
    return { n: sg * Number(m[2]), d };
  }
  m = /^([-+]?)\s*(\d+)$/.exec(t);
  if (m) return { n: (m[1] === '-' ? -1 : 1) * Number(m[2]), d: 1 };
  return null;
}

function sci(s) {
  let t = minusOf(s).replace(SPACES, '');
  t = t.replace(/[⁻⁺⁰¹²³⁴⁵⁶⁷⁸⁹]+/g, (x) => `^${[...x].map((c) => SUP[c]).join('')}`);
  const num = '([-+]?\\d+(?:[.,]\\d+)?)';
  const exp = '\\^\\(?([-+]?\\d+)\\)?'; // the « ^ » is required (a superscript became one): « 3,2×104 » is no power
  let m = new RegExp(`^${num}[×xX*·]10${exp}$`).exec(t);
  if (!m) m = new RegExp(`^${num}[eE]([-+]?\\d+)$`).exec(t);
  if (!m) {
    const p = new RegExp(`^([-+]?)10\\^\\(?([-+]?\\d+)\\)?$`).exec(t);
    if (p) m = [t, `${p[1]}1`, p[2]];
  }
  if (!m) return null;
  const mant = m[1].replace('+', '');
  const e = Number(m[2]);
  // past the floats (and before building a string of 10^e digits): refused
  if (!Number.isSafeInteger(e) || Math.abs(e) > 300) return null;
  const text = shiftComma(mant, e);
  const mv = Math.abs(Number(mant.replace(',', '.')));
  const v = Number(text.replace(',', '.')) + 0;
  if (!Number.isFinite(v) || (v === 0 && /[1-9]/.test(mant))) return null;
  return {
    v,
    mantissa: shiftComma(mant, 0),
    exp: e,
    normal: mv >= 1 && mv < 10,
    text,
  };
}

/** What he typed, read as `kind`. */
export function typed(s, kind = 'number', o = {}) {
  const no = () => ({ ok: false, rule: ruleOf(kind, o) });
  const raw = String(s ?? '');
  if (!raw.trim()) return no();
  switch (kind) {
    case 'number': {
      const v = decimal(raw, o);
      return v === null ? no() : { ok: true, v };
    }
    case 'whole': {
      const t = raw.replace(SPACES, '');
      if (!/^\d+$/.test(t)) return no();
      const v = Number(t);
      return Number.isSafeInteger(v) && inBounds(v, o) ? { ok: true, v } : no();
    }
    case 'signed': {
      const t = minusOf(raw).replace(SPACES, '');
      if (!/^[-+]?\d+$/.test(t)) return no();
      const v = Number(t) + 0;
      return Number.isSafeInteger(v) && inBounds(v, o) ? { ok: true, v } : no();
    }
    case 'fraction': {
      const w = fraction(raw);
      if (!w) return no();
      const v = w.n / w.d + 0;
      if (!inBounds(v, o)) return no();
      return { ok: true, v, frac: makeFrac(w.n, w.d), written: { n: w.n + 0, d: w.d } };
    }
    case 'sci': {
      const r = sci(raw);
      if (!r || !inBounds(r.v, o)) return no();
      return { ok: true, ...r };
    }
    case 'angle': {
      const t = raw.replace(SPACES, '').replace(/°$/, '');
      const v = decimal(t, o);
      return v === null ? no() : { ok: true, v };
    }
    case 'pair': {
      let t = minusOf(raw).replace(SPACES, '');
      const m = /^\((.*)\)$/.exec(t);
      if (m) t = m[1];
      const parts = t.split(';');
      if (parts.length !== 2) return no();
      const [a, b] = parts.map((x) => decimal(x, o));
      return a === null || b === null ? no() : { ok: true, v: [a, b] };
    }
    default:
      throw new Error(`typed: genre inconnu (${kind})`);
  }
}

/** The exact fraction of a typed decimal (« 0,35 » → 7/20), or null. */
export function fracTyped(s) {
  try {
    return fracOf(String(s ?? '').trim());
  } catch {
    return null;
  }
}
