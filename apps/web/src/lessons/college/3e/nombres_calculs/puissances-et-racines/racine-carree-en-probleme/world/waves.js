/**
 * THE QUICK QUESTIONS of lesson `racine-carree-en-probleme` — PURE. One generator per kind of bare question: a wave is
 * { type, key, q, o: [three answers], why, gates, good } (`vault/rules.js › makeWave`). The lanterns of the climb
 * (`world/yard.js › volley`) and the ladder of « Espace jeu » (`world/practice.js`, generated) draw from the same.
 */
import { int, pick } from '../../../../../../common/gameworld/kit/random';
import { makeWave, isRight } from '../../../../../../common/gameworld/vault';
import { frTex } from '../../../../../../common/gameworld/grandZoom/rules';

export { isRight };
const M = (s) => `$${s}$`;
const r = (v, p) => Math.round(v * 10 ** p) / 10 ** p;

export const GENERATORS = {
  /** The root of a perfect square. */
  carre(rand, { key }) {
    const n = int(rand, 4, 12);
    return makeWave(rand, { type: 'carre', key, a: n * n, b: n, q: M(`\\sqrt{${n * n}}`) }, M(String(n)), [
      [M(frTex((n * n) / 2)), 'La racine carrée n’est pas la moitié : c’est le nombre dont le carré est celui-là.'],
      [M(String(n + 1)), `Calcule le carré de ta réponse : il doit donner $${n * n}$.`],
    ]);
  },
  /** Between which two whole numbers does a root lie? */
  encadrer(rand, { key }) {
    const n = int(rand, 3, 10);
    const a = n * n + int(rand, 2, 2 * n - 1);
    return makeWave(
      rand,
      { type: 'encadrer', key, a, b: n, q: M(`\\sqrt{${a}} \\text{ est entre}`) },
      M(`${n} \\text{ et } ${n + 1}`),
      [
        [M(`${n - 1} \\text{ et } ${n}`), `Cherche les deux carrés parfaits qui entourent $${a}$.`],
        [
          M(`${Math.floor(a / 2)} \\text{ et } ${Math.floor(a / 2) + 1}`),
          'La racine carrée n’est pas la moitié du nombre.',
        ],
      ],
    );
  },
  /** The square of a hypotenuse → its exact length. */
  hypo(rand, { key }) {
    const a = int(rand, 2, 7);
    const b = int(rand, 1, 6);
    const s = a * a + b * b;
    if (a === b || Number.isInteger(Math.sqrt(s)) || s === a + b) return null;
    return makeWave(rand, { type: 'hypo', key, a, b, q: M(`x^{2} = ${a}^{2} + ${b}^{2}`) }, M(`x = \\sqrt{${s}}`), [
      [M(`x = ${a + b}`), 'On ajoute les carrés des longueurs, pas les longueurs.'],
      [M(`x = ${s}`), 'Ce nombre est le carré de la longueur : il reste à prendre sa racine carrée.'],
    ]);
  },
  /** A calculator's display, rounded to the tenth. */
  arrondir(rand, { key }) {
    const n = pick(rand, [7, 11, 13, 19, 22, 27, 31, 38, 43, 46, 53, 58, 67, 71, 77, 86, 93]);
    const root = r(Math.sqrt(n), 3); // what the calculator shows
    const d2 = Math.floor(root * 100 + 1e-9) % 10;
    if (d2 === 0 || d2 === 5) return null;
    const lo = Math.floor(root * 10 + 1e-9) / 10;
    const near = r(root, 1);
    const far = near === r(lo, 1) ? r(lo + 0.1, 1) : r(lo, 1);
    const shown = frTex(root);
    return makeWave(
      rand,
      { type: 'arrondir', key, a: n, b: Math.round(near * 10), q: M(`${shown} \\text{ au dixième}`) },
      M(frTex(near)),
      [
        [M(frTex(far)), 'Regarde le chiffre des centièmes : à partir de 5, on arrondit au-dessus.'],
        [M(frTex(Math.floor(root * 100 + 1e-9) / 100)), 'Au dixième près : un seul chiffre après la virgule.'],
      ],
    );
  },
};
