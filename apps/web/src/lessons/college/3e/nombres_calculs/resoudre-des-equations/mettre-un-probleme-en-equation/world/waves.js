/**
 * THE QUESTIONS OF THE RUNS of lesson `mettre-un-probleme-en-equation` — PURE. One generator per kind of bare question
 * (owner: a game against the clock asks ONE bare calculation at a time, taken from the lesson's own computations):
 * a wave is { type, key, q, o: [three answers], why, gates, good } (`vault/rules.js › makeWave`). The yard's runs
 * (`world/yard.js`) and the ladder of « Espace jeu » (`world/practice.js`, generated) draw from the same generators.
 */
import { int, pick } from '../../../../../../common/gameworld/kit/random';
import { makeWave, isRight, V } from '../../../../../../common/gameworld/vault';

export { isRight };
const n = (v) => String(v).replace('-', '−');
const M = (s) => `$${s}$`;

export const GENERATORS = {
  /** A phrase to write with x: where do the brackets go? */
  traduire(rand, { key }) {
    const k = int(rand, 2, 6),
      b = int(rand, 2, 9);
    const NAME = { 2: 'Le double', 3: 'Le triple', 4: 'Le quadruple', 5: 'Cinq fois', 6: 'Six fois' };
    const sum = rand() < 0.5;
    const q = sum
      ? `${NAME[k]} ${k < 5 ? 'de ' : ''}la somme de $x$ et de ${b}.`
      : `${NAME[k]} ${k < 5 ? 'de ' : ''}$x$, augmenté de ${b}.`;
    const whole = M(`${k}(x + ${b})`),
      first = M(`${k}x + ${b}`);
    return makeWave(rand, { type: 'traduire', key, a: k, b, q }, sum ? whole : first, [
      [
        sum ? first : whole,
        sum
          ? 'Toute la somme est multipliée : il faut des parenthèses.'
          : 'Seul le nombre est multiplié : pas de parenthèses.',
      ],
      [M(`x + ${k * b}`), `C’est $x$ qui est multiplié par ${k}.`],
    ]);
  },
  /** ax + b = d: one unknown, two steps. */
  resoudre(rand, { key }) {
    const a = int(rand, 2, 7),
      s = int(rand, -4, 9),
      b = pick(rand, [-9, -7, -5, -4, -3, 2, 3, 4, 5, 6, 8]);
    const d = a * s + b;
    return makeWave(
      rand,
      { type: 'resoudre', key, a, b, q: `Solution de ${M(`${V.lin(a, b)} = ${d}`)}.` },
      M(`x = ${s}`),
      [
        [M(`x = ${d - b}`), `Il reste à diviser les deux membres par ${a}.`],
        [M(`x = ${s + (b > 0 ? 2 : -2)}`), 'Teste cette valeur dans l’équation : les deux membres ne sont pas égaux.'],
      ],
    );
  },
  /** ax + b = cx + d: the unknown on both sides. */
  deuxCotes(rand, { key }) {
    const c = int(rand, 1, 4),
      a = c + int(rand, 2, 5),
      s = int(rand, -3, 8),
      b = int(rand, 1, 9);
    const d = (a - c) * s + b;
    if (s === 0) return null;
    return makeWave(
      rand,
      { type: 'deuxCotes', key, a, b, q: `Solution de ${M(`${V.lin(a, b)} = ${V.lin(c, d)}`)}.` },
      M(`x = ${s}`),
      [
        [M(`x = ${-s}`), 'Regarde le signe : teste la valeur dans les deux membres.'],
        [M(`x = ${d - b}`), `Il reste à diviser les deux membres par ${a - c}.`],
      ],
    );
  },
  /** Is this value the solution? One test in each member. */
  verifier(rand, { key }) {
    const a = int(rand, 2, 6),
      c = int(rand, 1, a - 1),
      s = int(rand, 1, 7),
      b = int(rand, -8, 8);
    const d = (a - c) * s + b;
    const v = rand() < 0.5 ? s : s + pick(rand, [-1, 1]);
    const [L, R] = [a * v + b, c * v + d];
    const tell = `Calcule chaque membre pour ${M(`x = ${v}`)} : ${n(L)} à gauche, ${n(R)} à droite.`;
    return makeWave(
      rand,
      {
        type: 'verifier',
        key,
        a,
        b,
        q: `${M(`x = ${v}`)} est-il solution de ${M(`${V.lin(a, b)} = ${V.lin(c, d)}`)} ?`,
      },
      L === R ? `oui : ${n(L)} des deux côtés` : `non : ${n(L)} et ${n(R)}`,
      [
        [L === R ? `non : ${n(L)} et ${n(R + a)}` : `oui : ${n(L)} des deux côtés`, tell],
        ['on ne peut pas savoir', 'On peut toujours savoir : on remplace $x$ dans les deux membres.'],
      ],
    );
  },
};
