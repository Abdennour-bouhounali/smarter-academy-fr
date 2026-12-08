// Oracle of the bank « histogramme » (3e), a COMPILED bank: one function per family (helpers.mjs `oracleOf`).
// Every answer is RECOMPUTED from the classes, the heights and the values read in the sheet's text: a value v belongs
// to the class [a ; b[ when a ≤ v < b ; the count of a group of classes is the sum of their heights ; a frequency in
// percent is that count over the total, times 100.
import { R, q, nums, stats, oracleOf } from './helpers.mjs';

/** the histogram of a sheet's table: `[{ lo, hi, n }]` — `n` is null for a hidden height */
const histo = (text) => {
  const m = /\\begin\{array\}\{[^}]*\}(.*?)\\end\{array\}/s.exec(text);
  const [classes, counts] = m[1]
    .split('\\\\')
    .map((row) => row.replace(/\\hline/g, '').trim())
    .filter(Boolean)
    .map((row) => row.split('&').slice(1));
  return classes.map((cell, k) => {
    const [lo, hi] = nums(cell);
    return { lo: Number(lo), hi: Number(hi), n: counts[k].includes('?') ? null : Number(nums(counts[k])[0]) };
  });
};
const total = (h) => h.reduce((s, c) => s + c.n, 0);
/** how many values of the histogram are in [from ; to[ — both must be bounds of classes */
const between = (h, from = -Infinity, to = Infinity) => {
  if (![from, to].every((b) => !Number.isFinite(b) || h.some((c) => c.lo === b || c.hi === b))) throw new Error('not a bound');
  return h.filter((c) => c.lo >= from && c.hi <= to).reduce((s, c) => s + c.n, 0);
};
const heightOf = (h, [lo, hi]) => h.find((c) => c.lo === Number(lo) && c.hi === Number(hi)).n;
/** how many values of a list are in [lo ; hi[ */
const inClass = (values, [lo, hi]) => values.filter((v) => Number(v) >= Number(lo) && Number(v) < Number(hi)).length;
/** « at least a », « less than b », or both, as the bounds of a group */
const group = (ask, n) => {
  const least = /au moins/.test(ask);
  const less = /moins de/.test(ask.replace(/au moins/g, ''));
  if (least && less) return [Number(n[0]), Number(n[1])];
  if (least) return [Number(n[0]), Infinity];
  if (less) return [-Infinity, Number(n[0])];
  throw new Error(`group: ${ask}`);
};
const percent = (part, whole) => q(part).mul(100).div(whole);

export const ORACLE = oracleOf('histogramme', {
  // classes of a given width from a given start : the left bound of the class of a value
  "La classe d'une valeur": ({ S: [width, start], Q }) =>
    Q.map(([v]) => R(Number(start) + Math.floor((Number(v) - Number(start)) / Number(width)) * Number(width))),
  'Lire les barres': ({ text, Q }) => [R(heightOf(histo(text), Q[0])), R(total(histo(text)))],
  'La plus haute barre': ({ text }) => {
    const h = histo(text);
    const top = Math.max(...h.map((c) => c.n));
    const where = h.filter((c) => c.n === top);
    if (where.length !== 1) throw new Error('several highest bars');
    return [R(top), R(where[0].lo)];
  },
  'Ranger des valeurs en classes': ({ text, Q }) => Q.map((c) => R(inClass(nums(text.split('On les regroupe')[0]), c))),
  'Les hauteurs des barres': ({ text, Q }) => Q.map((c) => R(inClass(nums(text.split('On trace')[0]), c))),
  'Au moins, moins de': ({ text, asks, Q }) => asks.map((ask, j) => R(between(histo(text), ...group(ask, Q[j])))),
  'Entre deux valeurs': ({ text, asks, Q }) => {
    const h = histo(text);
    const part = between(h, ...group(asks[1], Q[1]));
    return [R(total(h)), R(part), R(percent(part, total(h)))];
  },
  // three values are added to the series
  'De nouvelles valeurs': ({ text, Q }) => {
    const h = histo(text);
    const added = nums(text.split('On ajoute')[1]);
    return [R(heightOf(h, Q[0]) + inClass(added, Q[0])), R(heightOf(h, Q[1]) + inClass(added, Q[1])), R(total(h) + added.length)];
  },
  "La fréquence d'un groupe": ({ text, asks, Q }) => {
    const h = histo(text);
    const part = between(h, ...group(asks[1], Q[1]));
    return [R(total(h)), R(part), R(percent(part, total(h)))];
  },
  // one height is hidden ; the total is given
  'Une barre cachée': ({ text, asks, S, Q }) => {
    const all = Number(S.at(-1));
    const h = histo(text).map((c, _, list) => ({ ...c, n: c.n ?? all - list.reduce((s, x) => s + (x.n ?? 0), 0) }));
    const part = between(h, ...group(asks[1], Q[1]));
    return [R(heightOf(h, Q[0])), R(part), R(percent(part, all))];
  },
});

// a guard on the helper this file leans on: a mean of counts must stay exact
if (stats.mean(['1', '2']).toString() !== '3/2') throw new Error('histogramme: stats');
