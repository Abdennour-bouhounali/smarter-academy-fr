// Oracle of the bank « frequence-et-probabilite » (3e), a COMPILED bank: one function per family (helpers.mjs
// `oracleOf`). Every answer is RECOMPUTED from the numbers and the words of the sheet's text, in exact rationals: a
// frequency in percent is a count over the number of trials, times 100 ; the expected count is the number of trials
// times the probability ; a gap is the difference of the greater and the smaller.
import { R, q, val, nums, oracleOf } from './helpers.mjs';

const percent = (part, whole) => q(part).mul(100).div(whole);
const gap = (a, b) => (val(q(a).sub(b)) < 0 ? q(b).sub(a) : q(a).sub(b));
const WORDS = { trois: 3, quatre: 4, cinq: 5, six: 6, huit: 8, dix: 10, douze: 12, vingt: 20 };
/** the number of sides written in words: « à six faces », « de cinq parts égales » */
const sides = (text) => {
  const m = /(trois|quatre|cinq|six|huit|dix|douze|vingt)\s+(?:faces|côtés|parts)/.exec(text);
  if (!m) throw new Error(`sides: ${text}`);
  return WORDS[m[1]];
};
/** the probability of the experiment of a text, exact: « n parts, dont k », or a fair coin */
const chance = (text, S) => (/pièce/.test(text) ? q(1).div(2) : q(S[1]).div(S[0]));

export const ORACLE = oracleOf('frequence-et-probabilite', {
  // the greatest number of the draw ; then how many numbers a formula with two given bounds can show
  'Les bornes de la formule': ({ text, Q }) => {
    const n = Math.max(...nums(text.split('Pour simuler')[0]).map(Number));
    return [R(n), R(Number(Q[1][1]) - Number(Q[1][0]) + 1)];
  },
  'Calculer une fréquence': ({ S: [n, k] }) => [R(percent(k, n)), R(q(100).sub(percent(k, n)))],
  // n things of which k : the bound, the threshold
  'La borne et le seuil': ({ S: [n, k] }) => [R(n), R(k)],
  'Là où la fréquence se pose': ({ S: [n, k, trials] }) => [R(percent(k, n)), R(q(trials).mul(k).div(n))],
  // N throws of a fair thing with as many sides as the words say ; then the gap of an observed count
  "L'effectif attendu": ({ text, S: [trials], Q }) => {
    const expected = q(trials).div(sides(text));
    return [R(expected), R(gap(Q[1].at(-1), expected))];
  },
  'Fréquence observée et probabilité': ({ text, S }) => {
    const [trials, seen] = S.slice(-2);
    const f = percent(seen, trials);
    return [R(f), R(gap(f, chance(text, S).mul(100)))];
  },
  // … on the n1 first trials, o1 times ; on N trials, O times. The probability is a/b, that is p %.
  "Peu d'essais, beaucoup d'essais": ({ S }) => {
    const [n1, o1, trials, seen, a, b] = S.slice(-7);
    return [R(percent(seen, trials)), R(gap(percent(o1, n1), q(a).mul(100).div(b)))];
  },
  // N throws, a number comes out so many times
  'Un dé à juger': ({ text, S }) => {
    const [trials, , seen] = S;
    return [R(q(trials).div(sides(text))), R(percent(seen, trials))];
  },
  // « p % announced » ; then N trials and the count observed
  'Un modèle annoncé': ({ text }) => {
    const p = /\$(\d+)\\,\\%\$/.exec(text)[1];
    const after = nums(text.split('%').at(-1));
    const [trials, seen] = [after[0], after.at(-1)];
    return [R(q(trials).mul(p).div(100)), R(percent(seen, trials))];
  },
  // N repetitions : a number between 1 and n, counted when it is ≤ k
  'Lire un programme de simulation': ({ S: [trials, , n, k] }) => [R(percent(k, n)), R(q(trials).mul(k).div(n))],
});
