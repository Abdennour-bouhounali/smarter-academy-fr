// Oracle of the bank « sections-planes » (3e), a COMPILED bank: one function per family (helpers.mjs `oracleOf`). Every
// answer is RECOMPUTED from what the sheet's text says, never from its key: the measures are read by the words beside
// them (« de rayon $13$ cm », « à $5$ cm de O », « $AM = 9$ cm »), the nature of a section by the words of the plane
// (« parallèle à sa face », « perpendiculaire à son axe », « contient son axe ») against the codes the question gives,
// and the geometry is this file's own: Pythagoras by integer search, a reduction by an exact fraction.
import { R, oracleOf } from './helpers.mjs';

const GAP = '[\\s\\u00a0\\u202f]*';
const NUM = '\\$(\\d+(?:\\{,\\}\\d+)?)\\$';
const num = (s) => Number(s.replace('{,}', '.'));
/** The number written right after `before` (a regular expression's source), in a formula. */
const after = (text, before) => {
  const m = text.match(new RegExp(`${before}${GAP}${NUM}`));
  if (!m) throw new Error(`oracle: nothing after « ${before} » in « ${text} »`);
  return num(m[1]);
};
/** A number freed from a float's dust, as the student types it (a decimal point). */
const N = (v) => R(String(Math.round(v * 1e6) / 1e6));
/** The whole number whose square is `v`, found by counting (never Math.sqrt). */
const sqrtWhole = (v) => {
  for (let i = 0; i * i <= v; i += 1) if (i * i === v) return i;
  throw new Error(`oracle: ${v} is no perfect square`);
};
/** The code a question gives to a shape: « $1$ pour « un rectangle » ». */
const codeOf = (ask, shape) => {
  const m = [...ask.matchAll(/\$(\d)\$ pour «[\s  ]*([^»]+?)[\s  ]*»/g)].find((x) => x[2] === shape);
  if (!m) throw new Error(`oracle: no code for « ${shape} » in « ${ask} »`);
  return R(m[1]);
};
/** Its reduction: a fraction d / h of whole or decimal numbers, applied exactly (tenths are enough). */
const times = (a, d, h) => Math.round(((a * d * 1000) / h) * 1000) / 1e6;

export const ORACLE = oracleOf('sections-planes', {
  'La nature d’une section': ({ text, asks }) => {
    if (/pavé droit/.test(text)) {
      // « mesure $a$ cm × $b$ cm × $c$ cm » ; « parallèle à sa face de $a$ cm × $b$ cm » : the face
      const face = text.match(new RegExp(`face de${GAP}${NUM}${GAP}cm${GAP}×${GAP}${NUM}`));
      if (!face) throw new Error(`oracle: no face in « ${text} »`);
      return [codeOf(asks[0], 'un rectangle'), N(num(face[1]) * num(face[2]))];
    }
    const r = after(text, 'de rayon');
    const L = after(text, 'longueur');
    if (/perpendiculaire à son axe/.test(text)) return [codeOf(asks[0], 'un disque'), N(2 * r)];
    if (/contient son axe/.test(text)) return [codeOf(asks[0], 'un rectangle'), N(L * 2 * r)];
    throw new Error(`oracle: which plane in « ${text} »?`);
  },
  'Le rayon du cercle de section': ({ text }) => {
    const Rr = after(text, 'de rayon');
    const oh = after(text, 'situé à');
    const sq = Rr * Rr - oh * oh;
    return [N(sq), N(sqrtWhole(sq))];
  },
  'Une pyramide coupée': ({ text }) => {
    const a = after(text, 'base carrée de');
    const h = after(text, 'hauteur');
    const d = after(text, 'base, à');
    return [N(times(1, d, h)), N(times(a, d, h))];
  },
  'Un cône coupé': ({ text }) => {
    const r = after(text, 'rayon de base');
    const h = after(text, 'hauteur');
    const d = after(text, 'base, à');
    return [N(times(1, d, h)), N(times(r, d, h))];
  },
  'Une profondeur, pas une distance au centre': ({ text }) => {
    const Rr = after(text, 'de rayon');
    const p = after(text, 'situé à');
    const oh = Rr - p;
    return [N(oh), N(sqrtWhole(Rr * Rr - oh * oh))];
  },
  'L’aire d’une section réduite': ({ text }) => {
    const a = after(text, 'base carrée de');
    const h = after(text, 'hauteur');
    const d = after(text, 'base, à');
    const side = times(a, d, h);
    return [N(side), N(side * side)];
  },
  'La section d’un pavé dans l’espace': ({ text }) => {
    const eq = (name) => {
      const m = text.match(new RegExp(`\\$${name} = (\\d+)\\$`));
      if (!m) throw new Error(`oracle: no ${name} in « ${text} »`);
      return Number(m[1]);
    };
    const [ab, am, an] = ['AB', 'AM', 'AN'].map(eq);
    const mn = sqrtWhole(am * am + an * an);
    return [N(mn), N(ab * mn)];
  },
  'Sur une arête fuyante': ({ text, asks }) => {
    const k = after(text, 'coefficient de réduction de');
    const edge = after(text, 'mesure');
    const drawn = after(asks[1], 'est à');
    return [N(edge * k), N(drawn / k)];
  },
  'Deux profondeurs pour un même cercle': ({ text }) => {
    const Rr = after(text, 'de rayon');
    const r = after(text, 'disque de rayon');
    const oh = sqrtWhole(Rr * Rr - r * r);
    return [N(oh), N(Rr - oh), N(Rr + oh)];
  },
  'Retrouver le plan de coupe': ({ text }) => {
    const a = after(text, 'base carrée de');
    const h = after(text, 'hauteur');
    const s = after(text, 'carré de');
    return [N(s / a), N(times(h, s, a)), N(s * s)];
  },
});
