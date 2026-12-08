// Oracle of the bank « etendue-d-une-serie » (3e), a COMPILED bank: one function per family (helpers.mjs `oracleOf`).
// Every answer is RECOMPUTED from the series read in the sheet's text, in exact rationals (helpers.mjs `stats`): the
// range is the greatest value less the smallest, the mean is the sum over the count, the median is the middle value of
// the RANGED series (or the half-sum of the two middle ones).
import { R, q, val, nums, table, stats, oracleOf } from './helpers.mjs';

const greatest = (xs) => stats.sorted(xs).at(-1);
const smallest = (xs) => stats.sorted(xs)[0];
/** the two series of « Pour A : … Pour B : … » */
const twoSeries = (text) => text.split(/Pour\s[^:]*:/).slice(1).map(nums);

export const ORACLE = oracleOf('etendue-d-une-serie', {
  "L'étendue d'une série": ({ S }) => [R(greatest(S)), R(stats.range(S))],
  "La moyenne d'une série": ({ S }) => [R(stats.sum(S)), R(stats.mean(S))],
  'La médiane, un effectif impair': ({ S }) => [R(stats.median(S)), R(stats.range(S))],
  'Une moyenne et une étendue': ({ S }) => [R(stats.mean(S)), R(stats.range(S))],
  'La médiane, un effectif pair': ({ S }) => [R(stats.median(S)), R(stats.mean(S))],
  // smallest value and range given ; then a value is added
  "L'étendue et ses bornes": ({ S: [min, range], Q }) => {
    const max = q(min).add(range);
    return [R(max), R(stats.range([min, max.toString(), Q[1][0]]))];
  },
  // values and their counts
  'Une série dans un tableau': ({ text }) => {
    const [values, counts] = table(text);
    const all = stats.expand(values, counts);
    return [R(all.length), R(stats.range(all)), R(stats.mean(all))];
  },
  // « the mean of n values is m ; here are n − 1 of them »
  'La valeur manquante': ({ S: [n, mean, k, ...known] }) => {
    if (known.length !== Number(k) || Number(k) !== Number(n) - 1) throw new Error('La valeur manquante: counts');
    const total = q(mean).mul(n);
    return [R(total), R(total.sub(stats.sum(known)))];
  },
  'Comparer deux séries': ({ text }) => {
    const [a, b] = twoSeries(text);
    const [ra, rb] = [stats.range(a), stats.range(b)];
    return [R(stats.mean(a)), R(ra), R(rb), R(val(ra) <= val(rb) ? ra : rb)];
  },
  "L'étude d'une série": ({ S, Q }) => [R(stats.range(S)), R(stats.median(S)), R(stats.mean(S)), R(stats.median([...S, Q[3][0]]))],
});

// the helpers above are kept honest: a series must have a greatest and a smallest value
if (val(greatest(['1', '2'])) < val(smallest(['1', '2']))) throw new Error('etendue-d-une-serie: order');
