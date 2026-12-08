/**
 * THE QUICK QUESTIONS of lesson `modeliser-avec-une-fonction` — PURE. One generator per kind of bare calculation: a
 * wave is { type, key, q, o: [three answers], why, gates, good } (`vault/rules.js › makeWave`). The ladder of « Espace
 * jeu » (`world/practice.js`, generated) draws from them. A wrong answer's `why` says what is wrong with IT, never
 * which answer is right.
 */
import { int } from '../../../../../../common/gameworld/kit/random';
import { makeWave as rawWave, isRight } from '../../../../../../common/gameworld/vault';

export { isRight };
const M = (s) => `$${s}$`;
/** French typography outside the formulas: U+00A0 before « : », U+202F before « ; ? ! ». */
const fr = (s) =>
  s
    .split(/(\$[^$]*\$)/)
    .map((p, i) => (i % 2 ? p : p.replace(/ :/g, ' :').replace(/ ([;?!])/g, ' $1')))
    .join('');
const makeWave = (rand, base, right, slips) =>
  rawWave(
    rand,
    { ...base, q: fr(base.q) },
    fr(right),
    slips.map(([t, why]) => [fr(t), fr(why)]),
  );

export const GENERATORS = {
  /** A tariff in words → its formula. */
  formule(rand, { key }) {
    const a = int(rand, 2, 9);
    const b = int(rand, 3, 20);
    if (a === b) return null;
    return makeWave(
      rand,
      { type: 'formule', key, a, b, q: `$${b}$ € au départ, puis $${a}$ € par km. Le prix pour $x$ km :` },
      M(`${a}x + ${b}`),
      [
        [M(`${b}x + ${a}`), 'Ce qui est payé une seule fois ne multiplie pas $x$.'],
        [M(`${a + b}x`), 'Le montant de départ ne dépend pas de la distance : il ne multiplie pas $x$.'],
      ],
    );
  },
  /** The value of a·x + b at a number. */
  image(rand, { key }) {
    const a = int(rand, 2, 6);
    const b = int(rand, 2, 12);
    const x = int(rand, 3, 12);
    return makeWave(rand, { type: 'image', key, a, b, q: `$f(x) = ${a}x + ${b}$ : $f(${x})$` }, M(a * x + b), [
      [M(a * (x + b)), `Dans $${a}x + ${b}$, on multiplie $x$ d’abord, puis on ajoute.`],
      [M(a + x + b), `$${a}x$ veut dire $${a} \\times x$.`],
    ]);
  },
  /** Where two tariffs cost the same: a1·x + b = a2·x. */
  meme(rand, { key }) {
    const a1 = int(rand, 2, 5);
    const d = int(rand, 2, 4);
    const s = int(rand, 3, 12);
    const b = d * s;
    return makeWave(
      rand,
      { type: 'meme', key, a: a1, b, q: `Même prix : ${M(`${a1}x + ${b} = ${a1 + d}x`)}` },
      M(`x = ${s}`),
      [
        [M(`x = ${b}`), `Il reste à diviser les deux membres par $${d}$.`],
        [M(`x = ${s + 1}`), 'Teste cette valeur dans les deux membres : ils ne sont pas égaux.'],
      ],
    );
  },
  /** The x that gives a value: a·x + b = c. */
  antecedent(rand, { key }) {
    const a = int(rand, 2, 9);
    const b = int(rand, 5, 40);
    const x = int(rand, 3, 15);
    const c = a * x + b;
    return makeWave(rand, { type: 'antecedent', key, a, b, q: M(`${a}x + ${b} = ${c}`) }, M(`x = ${x}`), [
      [M(`x = ${c - b}`), `Il reste à diviser les deux membres par $${a}$.`],
      [M(`x = ${x + 2}`), 'Teste cette valeur dans l’équation : les deux membres ne sont pas égaux.'],
    ]);
  },
};
