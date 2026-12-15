// Oracle of the bank « boucles-et-conditions » (3e), a COMPILED bank: one function per family (helpers.mjs `oracleOf`).
// Every answer is RECOMPUTED from what the sheet's text says, never from its key: the programme is read from the
// statement (its start, its condition, its step, its « si »), then RUN here by hand, turn by turn — a « répéter
// jusqu'à » tests its condition before each turn; a « si » inside the loop is tested at every turn. Probabilities and
// expected counts are worked in EXACT rationals (helpers.mjs `q`).
import { R, oracleOf, q } from './helpers.mjs';

/** The answer the student types: an exact rational written as a decimal. */
const out = (Q) => {
  const [n, d] = String(Q).split('/');
  if (!d) return R(n);
  const v = Number(n) / Number(d);
  const r = Math.round(v * 1e6) / 1e6;
  if (Math.abs(r - v) > 1e-12) throw new Error(`oracle: ${Q} is not a short decimal`);
  return R(String(r));
};
/** A number read in a piece of LaTeX text: « $-1$ », « $12$ ». */
const num = (s) => Number(String(s).replace(/\\,/g, '').replace('−', '-').replace('{,}', '.'));
const grab = (text, re, what) => {
  const m = String(text).match(re);
  if (!m) throw new Error(`oracle: no ${what} in « ${text} »`);
  return m.slice(1).map(num);
};
/** « répéter jusqu'à test » from `a`, by `d`: the turns and the value at the end (null: it never stops). */
const until = (a, d, test) => {
  let v = a;
  let turns = 0;
  while (!test(v)) {
    v += d;
    turns += 1;
    if (turns > 10000) return { turns: null, end: null, values: null };
  }
  return { turns, end: v };
};
/** The probability of « nombre aléatoire entre 1 et m ⊙ k », counted on 1 … m. */
const chance = (m, op, k) => {
  let n = 0;
  for (let v = 1; v <= m; v += 1) if (op === '=' ? v === k : v <= k) n += 1;
  return q(n).div(m);
};
const MET = /mettre \$n\$ à \$(-?\d+)\$/;
const ADD = /ajouter \$(-?\d+)\$ à \$n\$/;

export const ORACLE = oracleOf('boucles-et-conditions', {
  // mettre n à a ; répéter jusqu'à n > L [ajouter d à n]: the turns, n at the end
  'Une boucle « répéter jusqu’à »': ({ text }) => {
    const [a] = grab(text, MET, 'start');
    const [L] = grab(text, /jusqu’à \$n > (-?\d+)\$/, 'limit');
    const [d] = grab(text, ADD, 'step');
    const r = until(a, d, (v) => v > L);
    return [R(r.turns), R(r.end)];
  },
  // mettre n à n0 ; répéter a fois [répéter b fois [ajouter c à n]]: a × b runs, n0 + a·b·c
  'Une boucle dans une boucle': ({ text }) => {
    const [n0] = grab(text, MET, 'start');
    const [a, b] = grab(text, /répéter \$(\d+)\$ fois \[répéter \$(\d+)\$ fois/, 'loops');
    const [c] = grab(text, ADD, 'step');
    let n = n0;
    let runs = 0;
    for (let i = 0; i < a; i += 1)
      for (let j = 0; j < b; j += 1) {
        n += c;
        runs += 1;
      }
    return [R(runs), R(n)];
  },
  // répéter jusqu'à n = L: the turns; then « n > L »: the turns
  'Une condition « égal à »': ({ text }) => {
    const [a] = grab(text, MET, 'start');
    const [L] = grab(text, /jusqu’à \$n = (-?\d+)\$/, 'target');
    const [d] = grab(text, ADD, 'step');
    const eq = until(a, d, (v) => v === L);
    const gt = until(a, d, (v) => v > L);
    if (eq.turns === null) throw new Error('oracle: « = » never reached');
    return [R(eq.turns), R(gt.turns)];
  },
  // répéter k fois [si s < T alors ajouter A sinon ajouter B]: s at the end, the turns through « sinon »
  'Un « si … sinon » dans une boucle': ({ text }) => {
    const [k] = grab(text, /répéter \$(\d+)\$ fois \[si/, 'turns');
    const [T, A, B] = grab(
      text,
      /si \$s < (-?\d+)\$ alors ajouter \$(-?\d+)\$ à \$s\$ sinon ajouter \$(-?\d+)\$ à \$s\$/,
      'rule',
    );
    let s = 0;
    let other = 0;
    for (let i = 0; i < k; i += 1) {
      if (s < T) s += A;
      else {
        s += B;
        other += 1;
      }
    }
    return [R(s), R(other)];
  },
  // a whole number between 1 and m, counted when ≤ k, N times: k / m, then N × k / m
  'La probabilité d’une condition': ({ text }) => {
    const [m] = grab(text, /entre \$1\$ et \$(\d+)\$/, 'm');
    const [k] = grab(text, /\\leqslant (\d+)\$/, 'k');
    const [N] = grab(text, /répète cela \$(\d+(?:\\,\d{3})?)\$ fois/, 'N').map((v) => v);
    const p = chance(m, '≤', k);
    return [out(p), out(p.mul(N))];
  },
  // mettre x à 0 ; répéter N fois [ajouter d à x ; si x > T alors mettre x à 0]: the resets, x at the end
  'Un « si » qui remet à zéro': ({ text }) => {
    const [N] = grab(text, /répéter \$(\d+)\$ fois/, 'turns');
    const [d] = grab(text, /ajouter \$(\d+)\$ à \$x\$/, 'step');
    const [T] = grab(text, /si \$x > (\d+)\$/, 'threshold');
    let x = 0;
    let resets = 0;
    for (let i = 0; i < N; i += 1) {
      x += d;
      if (x > T) {
        x = 0;
        resets += 1;
      }
    }
    return [R(resets), R(x)];
  },
  // c counts « = 1 » among 1 … m, N times: N / m; reset inside: at most 1; two runs unreset: 2 N / m
  'Le compteur d’une simulation': ({ text }) => {
    const [N] = grab(text, /répéter \$(\d+(?:\\,\d{3})?)\$ fois/, 'N');
    const [m] = grab(text, /entre \$1\$ et \$(\d+)\$ \$= 1\$/, 'm');
    const p = chance(m, '=', 1);
    return [out(p.mul(N)), R(1), out(p.mul(N).mul(2))];
  },
  // mettre c à b ; répéter jusqu'à c < 0 [en prendre un ; ajouter −1]: the turns, the empty ones, then « c = 0 »
  'Un compte à rebours à tester': ({ text }) => {
    const [b] = grab(text, /mettre \$c\$ à \$(\d+)\$/, 'start');
    const lt = until(b, -1, (v) => v < 0);
    const eq = until(b, -1, (v) => v === 0);
    return [R(lt.turns), R(lt.turns - b), R(eq.turns)];
  },
  // répéter jusqu'à n = L by d never stops: the last value under L; « n > L »: the turns
  'Une valeur sautée': ({ text }) => {
    const [a] = grab(text, MET, 'start');
    const [L] = grab(text, /jusqu’à \$n = (\d+)\$/, 'target');
    const [d] = grab(text, ADD, 'step');
    if (until(a, d, (v) => v === L).turns !== null) throw new Error('oracle: the value is not skipped');
    let v = a;
    while (v + d <= L) v += d;
    return [R(v), R(until(a, d, (x) => x > L).turns)];
  },
  // N turns, c counted: the frequency c / N, the probability, the expected N × p
  'Fréquence et probabilité d’une simulation': ({ text }) => {
    const [N] = grab(text, /répète \$(\d+(?:\\,\d{3})?)\$ fois/, 'N');
    const [m] = grab(text, /entre \$1\$ et \$(\d+)\$/, 'm');
    const op = /\$= 1\$/.test(text) ? '=' : '≤';
    const [k] = op === '=' ? [1] : grab(text, /\\leqslant (\d+)\$/, 'k');
    const [c] = grab(text, /\$c\$ vaut \$(\d+)\$/, 'count');
    const p = chance(m, op, k);
    return [out(q(c).div(N)), out(p), out(p.mul(N))];
  },
});
