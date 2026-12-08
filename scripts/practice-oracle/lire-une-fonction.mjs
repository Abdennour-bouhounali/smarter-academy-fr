// Oracle of the bank « lire-une-fonction » (3e), a COMPILED bank: one function per family (helpers.mjs `oracleOf`).
// Every answer is RECOMPUTED from what is read in the sheet's text: the expression is parsed and evaluated, the table of
// values and the points of the curve are read cell by cell — an image is the cell under the number, the antecedents
// are all the numbers above a value.
import { R, q, exprs, table, points, oracleOf } from './helpers.mjs';

const set = (list) => ({ value: [...list].sort((a, b) => Number(a) - Number(b)).join(', ') });
/** the image of x in a table [xs, ys] */
const image = ([xs, ys], x) => {
  const k = xs.indexOf(String(x));
  if (k < 0) throw new Error(`no ${x} in the table`);
  return ys[k];
};
const antecedents = ([xs, ys], y) => xs.filter((_, k) => ys[k] === String(y));
const abs = (v) => (v.toString().startsWith('-') ? v.neg() : v);
/** the two moments a question in words compares, as [from, to] */
const span = (ask, n) => {
  if (/midi et quart/.test(ask)) return ['0', '15'];
  if (/première (?:heure|minute)/.test(ask)) return ['0', '1'];
  if (/sixième heure/.test(ask)) return ['5', '6'];
  if (/entre le mois/.test(ask)) return [n[0], n[1]];
  if (/premières minutes|ces \$\d+\$ minutes|en \$\d+\$ minutes/.test(ask)) return ['0', n[0]];
  throw new Error(`span: ${ask}`);
};

export const ORACLE = oracleOf('lire-une-fonction', {
  'Calculer pour remplir un tableau': ({ text, Q }) => Q.map(([x]) => R(exprs(text)[0].at(x))),
  'Lire une image dans un tableau': ({ text, Q }) => Q.map(([x]) => R(image(table(text), x))),
  'Lire une image sur une courbe': ({ text, Q }) => Q.map(([x]) => R(points(text).find(([a]) => a === x)[1])),
  // all the antecedents of a value, then how many another value has
  'Tous les antécédents dans un tableau': ({ text, Q }) => [set(antecedents(table(text), Q[0][0])), R(antecedents(table(text), Q[1][0]).length)],
  'Les antécédents dans une situation': ({ text, Q }) => [set(antecedents(table(text), Q[0][0])), R(antecedents(table(text), Q[1][0]).length)],
  // an image, an antecedent, then a variation between two moments said in words
  'Lire et interpréter dans la situation': ({ text, asks, Q }) => {
    const t = table(text);
    const at = /midi dix/.test(asks[0]) ? '10' : Q[0][0];
    const found = antecedents(t, Q[1][0]);
    if (found.length !== 1) throw new Error(`${found.length} antecedents of ${Q[1][0]}`);
    const [from, to] = span(asks[2], Q[2]);
    return [R(image(t, at)), R(found[0]), R(abs(q(image(t, to)).sub(image(t, from))))];
  },
  // an image by the expression, one read in the table, the antecedents read, the moment of the greatest value
  'Une fonction dans un problème': ({ text, Q }) => {
    const t = table(text);
    const f = exprs(text)[0];
    const top = Math.max(...t[1].map(Number));
    const where = t[0].filter((_, k) => Number(t[1][k]) === top);
    if (where.length !== 1) throw new Error('several maxima');
    return [R(f.at(Q[0][0])), R(image(t, Q[1][0])), set(antecedents(t, Q[2][0])), R(where[0])];
  },
});
