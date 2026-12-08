/**
 * THE QUICK QUESTIONS of lesson `notion-de-fonction` — PURE. One generator per kind of bare question: a wave is
 * { type, key, q, o: [three answers], why, gates, good } (`vault/rules.js › makeWave`). The ladder of « Espace jeu »
 * (`world/practice.js`, generated) draws from them. Small numbers, small functions; a slip's sentence never names the
 * right answer.
 */
import { int, pick } from '../../../../../../common/gameworld/kit/random';
import { makeWave, isRight } from '../../../../../../common/gameworld/vault';

export { isRight };
const M = (s) => `$${s}$`;
const NAMES = ['f', 'g', 'h', 'k', 'p', 't'];

export const GENERATORS = {
  /** The image of a small number by x ↦ ax + b. */
  image(rand, { key }) {
    const f = pick(rand, NAMES);
    const a = int(rand, 2, 9);
    const b = int(rand, 1, 9);
    const n = int(rand, 2, 9);
    const right = a * n + b;
    const glued = a * 10 + n + b;
    const order = a * (n + b);
    return makeWave(
      rand,
      { type: 'image', key, a, b, n, q: M(`${f}(x) = ${a}x + ${b} \\qquad ${f}(${n}) = \\;?`) },
      M(String(right)),
      [
        [M(String(glued)), `$${a}x$ est un produit : le $${a}$ et le $${n}$ ne se collent pas.`],
        [M(String(order)), 'Tu as ajouté avant de multiplier : la multiplication d’abord.'],
      ],
    );
  },
  /** A « programme de calcul » that ADDS first, then multiplies. */
  programme(rand, { key }) {
    const b = int(rand, 1, 6);
    const a = int(rand, 2, 5);
    const n = int(rand, 1, 8);
    const right = (n + b) * a;
    const priority = n + b * a;
    const both = n + b + a;
    return makeWave(
      rand,
      {
        type: 'programme',
        key,
        a,
        b,
        n,
        q: M(`${n} \\;\\xrightarrow{\\;+\\,${b}\\;}\\; \\square \\;\\xrightarrow{\\;\\times\\,${a}\\;}\\; ?`),
      },
      M(String(right)),
      [
        [M(String(priority)), 'Le programme ajoute d’abord : fais ses étapes dans l’ordre.'],
        [M(String(both)), 'La deuxième étape multiplie : relis sa flèche.'],
      ],
    );
  },
  /** A function receives n and gives m: how is it written? */
  notation(rand, { key }) {
    const f = pick(rand, NAMES);
    const n = int(rand, 1, 9);
    const m = int(rand, 10, 40);
    return makeWave(
      rand,
      { type: 'notation', key, a: n, b: m, q: M(`${n} \\;\\to\\; \\boxed{\\;${f}\\;} \\;\\to\\; ${m}`) },
      M(`${f}(${n}) = ${m}`),
      [
        [M(`${f}(${m}) = ${n}`), 'Entre les parenthèses, on écrit le nombre qui entre.'],
        [M(`${f} = ${m}`), `$${f}$ seul, c’est la fonction : le nombre qui entre s’écrit entre parenthèses.`],
      ],
    );
  },
  /** g(n) = m: the image of n, or an antecedent of m. */
  mots(rand, { key }) {
    const f = pick(rand, NAMES);
    const n = int(rand, 1, 12);
    const m = int(rand, 13, 60);
    const askImage = rand() < 0.5;
    if (askImage)
      return makeWave(
        rand,
        { type: 'mots', key, a: n, b: m, image: true, q: M(`${f}(${n}) = ${m} \\qquad \\text{l’image de } ${n}`) },
        M(String(m)),
        [
          [M(String(n)), 'Ce nombre entre dans la fonction : l’image, c’est ce qui sort.'],
          [M(`${f}(${m})`), `Cette écriture désigne l’image d’un autre nombre : relis ce qui est entre parenthèses.`],
        ],
      );
    return makeWave(
      rand,
      { type: 'mots', key, a: n, b: m, image: false, q: M(`${f}(${n}) = ${m} \\qquad \\text{un antécédent de } ${m}`) },
      M(String(n)),
      [
        [M(String(m)), 'Ce nombre sort de la fonction : un antécédent, c’est ce qui entre.'],
        [M(`${f}(${n})`), `Cette écriture désigne le nombre qui sort de la fonction : un antécédent entre.`],
      ],
    );
  },
};
