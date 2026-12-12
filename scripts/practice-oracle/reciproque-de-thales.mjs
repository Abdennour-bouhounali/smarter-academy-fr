// Oracle of the bank « reciproque-de-thales » (3e), a COMPILED bank: one function per family (helpers.mjs `oracleOf`).
// Every answer is RECOMPUTED from what the sheet's text says, never from its key: the lengths are read from the
// statement (« $OA = 7{,}8$ cm »), the orders from « dans l’ordre $X, O, Y$ », the codes from the words each question
// gives them, and the arithmetic is EXACT (helpers.mjs's rationals): two ratios are equal only when they are the same
// fraction, a product is a product of decimals with no float in between.
import { R, oracleOf, q } from './helpers.mjs';

const num = (s) => s.replace(/\\,/g, '').replace('{,}', '.');
/** Every length « $OX = n$ » of a text, by its letter. */
const lengths = (text) => {
  const out = {};
  for (const m of text.matchAll(/\$O([A-Z]) = ([\d{},\\]+)\$/g)) out[m[1]] = num(m[2]);
  return out;
};
/** Every order of three letters a text gives, in its order. */
const orders = (text) => [...text.matchAll(/\$([A-Z]), ([A-Z]), ([A-Z])\$/g)].map((m) => [m[1], m[2], m[3]]);
/** « Calcule $\dfrac{OX}{OY}$ » → [X, Y]; « Calcule $OX \times OY$ » → [X, Y]. */
const ratioAsked = (ask) => ask.match(/\\dfrac\{O([A-Z])\}\{O([A-Z])\}/)?.slice(1);
const productAsked = (ask) => ask.match(/O([A-Z]) \\times O([A-Z])/)?.slice(1);
const value = (Q) => R(Q.toString().includes('/') ? decimal(Q) : Q.toString());
/** An exact fraction as the decimal the student types (it must end). */
function decimal(Q) {
  let { n, d } = Q;
  for (let k = 0; k <= 6; k += 1) {
    if ((n * 10n ** BigInt(k)) % d === 0n) {
      const whole = (n * 10n ** BigInt(k)) / d;
      const s = whole.toString().padStart(k + 1, '0');
      return k ? `${s.slice(0, -k)}.${s.slice(-k)}` : s;
    }
  }
  throw new Error(`oracle: ${Q} is not a short decimal`);
}
const ratioOf = (L, [x, y]) => q(L[x]).div(q(L[y]));
const same = (a, b) => a.sub(b).isZero();
/** The code a question gives to a phrase: « $2$ pour « … » » or « $1$ si « … » ». */
const codeOf = (ask, phrase) => {
  const hit = [...ask.matchAll(/\$(\d)\$ (?:pour|si) «[\s  ]*([^»]*?)[\s  ]*»/g)].filter((m) => m[2].includes(phrase));
  if (hit.length !== 1) throw new Error(`oracle: ${hit.length} codes for « ${phrase} » in « ${ask} »`);
  return R(hit[0][1]);
};
/**
 * Two lines through O in the same order? Each order is read as WHERE O stands and which of the two other letters
 * comes first; the letters correspond by their place in the pair asked (« $E, O, F$ et $G, O, H$ »: E ↔ G, F ↔ H).
 */
const sameOrder = (o1, o2, [a, , b], [c, , d]) => {
  const shape = (o, front) => o.map((l) => (l === 'O' ? 'O' : l === front ? 'f' : 'r')).join('');
  if (!o1.includes(a) || !o1.includes(b) || !o2.includes(c) || !o2.includes(d)) throw new Error('oracle: letters');
  return shape(o1, a) === shape(o2, c);
};
/** The ratio questions of a sheet, then the code given as `codeFn(ratios)`. */
const ratiosThenCode = (asks, L, codeFn) => {
  const ratios = asks.slice(0, 2).map((a) => {
    const pair = ratioAsked(a);
    if (!pair) throw new Error(`oracle: no ratio in « ${a} »`);
    return ratioOf(L, pair);
  });
  return [...ratios.map(value), codeFn(ratios)];
};

export const ORACLE = oracleOf('reciproque-de-thales', {
  // the rank of O on the line asked, then « same order » for the two triples the question names
  'L’ordre des points': ({ text, asks }) => {
    const [o1, o2] = orders(text);
    const line = asks[0].match(/droite \$\(([A-Z])([A-Z])\)\$/).slice(1);
    const asked = line.every((l) => o2.includes(l)) ? o2 : o1;
    const [t1, t2] = orders(asks[1]);
    return [R(String(asked.indexOf('O') + 1)), R(sameOrder(o1, o2, t1, t2) ? '1' : '2')];
  },
  'Un rapport de longueurs': ({ text, asks }) => {
    const L = lengths(text);
    return asks.map((a) => value(ratioOf(L, ratioAsked(a))));
  },
  'Comparer deux rapports': ({ text, asks }) =>
    ratiosThenCode(asks, lengths(text), ([a, b]) => R(same(a, b) ? '1' : '2')),
  // a × d and b × c, then « equal ratios » from the two products
  'Les produits en croix': ({ text, asks }) => {
    const L = lengths(text);
    const [p1, p2] = asks.slice(0, 2).map((a) => {
      const [x, y] = productAsked(a);
      return q(L[x]).mul(q(L[y]));
    });
    return [value(p1), value(p2), R(same(p1, p2) ? '1' : '2')];
  },
  'Conclure avec la réciproque': ({ text, asks }) => {
    const L = lengths(text);
    const [o1, o2] = orders(text);
    const order = sameOrder(o1, o2, ['R', 'O', 'S'], ['T', 'O', 'U']);
    return ratiosThenCode(asks, L, ([a, b]) =>
      codeOf(asks[2], order && same(a, b) ? 'prouve que les droites sont parallèles' : 'ne permet pas de conclure'),
    );
  },
  // « démontrer » a parallelism: the reciprocal and OM/OB; « on sait que » it: the theorem and ON = OC × OM / OB
  'Quelle propriété citer': ({ text, asks }) => {
    const L = lengths(text);
    if (/démontrer que/.test(text)) {
      return [codeOf(asks[0], 'la réciproque du théorème de Thalès'), value(ratioOf(L, ['M', 'B']))];
    }
    if (!/on sait que/.test(text)) throw new Error(`oracle: nothing to prove nor known in « ${text} »`);
    const thales = [...asks[0].matchAll(/\$(\d)\$ pour «[\s  ]*le théorème de Thalès[\s  ]*»/g)];
    if (thales.length !== 1) throw new Error('oracle: no code for the theorem');
    return [R(thales[0][1]), value(q(L.C).mul(q(L.M)).div(q(L.B)))];
  },
  // the ratio of the full line, then OC with ON / OC equal to it
  'La longueur qui rend parallèles': ({ text }) => {
    const L = lengths(text);
    const k = ratioOf(L, ['M', 'B']);
    return [value(k), value(q(L.N).div(k))];
  },
  'Des quotients arrondis': ({ text, asks }) => {
    const L = lengths(text);
    const [p1, p2] = asks.slice(0, 2).map((a) => {
      const [x, y] = productAsked(a);
      return q(L[x]).mul(q(L[y]));
    });
    return [value(p1), value(p2), R(same(p1, p2) ? '1' : '2')];
  },
  'Un exercice de brevet': ({ text, asks }) => {
    const L = lengths(text);
    const [o1, o2] = orders(text);
    const order = sameOrder(o1, o2, ['A', 'O', 'B'], ['C', 'O', 'D']);
    return ratiosThenCode(asks, L, ([a, b]) =>
      codeOf(asks[2], order && same(a, b) ? 'les droites sont parallèles' : 'ne permet pas de conclure'),
    );
  },
  'La contraposée, hors programme': ({ text, asks }) => {
    const L = lengths(text);
    const [o1, o2] = orders(text);
    if (!sameOrder(o1, o2, ['M', 'O', 'B'], ['N', 'O', 'C'])) throw new Error('oracle: not the same order');
    return ratiosThenCode(asks, L, ([a, b]) => codeOf(asks[2], same(a, b) ? 'réciproque' : 'contraposée'));
  },
});
