/**
 * THE QUICK QUESTIONS of lesson `antecedent-par-le-calcul` — PURE. One generator per kind of bare calculation: a wave
 * is { type, key, q, o: [three answers], why, gates, good } (`vault/rules.js › makeWave`). The ladder of « Espace jeu »
 * (`world/practice.js`, generated) draws from them. A wrong answer's `why` says what is wrong with IT, never which
 * answer is right.
 */
import { int, pick } from '../../../../../../common/gameworld/kit/random';
import { makeWave as rawWave, isRight } from '../../../../../../common/gameworld/vault';
import { frTex } from '../../../../../../common/gameworld/numberGallery/rules';

export { isRight };
const M = (s) => `$${s}$`;
const r2 = (v) => Math.round(v * 100) / 100;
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
  /** One step to undo: x + b = c, or ax = c. */
  defaire(rand, { key }) {
    if (rand() < 0.5) {
      const b = int(rand, 3, 19);
      const c = b + int(rand, 2, 30);
      return makeWave(rand, { type: 'defaire', key, a: b, b: c, q: M(`x + ${b} = ${c}`) }, M(`x = ${c - b}`), [
        [M(`x = ${c + b}`), `Avec $${c + b}$ : $${c + b} + ${b} = ${c + 2 * b}$, pas $${c}$.`],
        [M(`x = ${c}`), `Avec $${c}$ : $${c} + ${b} = ${c + b}$, pas $${c}$.`],
      ]);
    }
    const a = int(rand, 2, 9);
    const k = int(rand, 2, 12);
    const c = a * k;
    return makeWave(rand, { type: 'defaire', key, a, b: c, q: M(`${a}x = ${c}`) }, M(`x = ${k}`), [
      [M(`x = ${c - a}`), `Avec $${c - a}$ : $${a} \\times ${c - a} = ${a * (c - a)}$, pas $${c}$.`],
      [M(`x = ${c * a}`), `Avec $${c * a}$ : $${a} \\times ${c * a} = ${a * a * c}$, pas $${c}$.`],
    ]);
  },
  /** The antecedent of c by x ↦ ax + b (small numbers). */
  affine(rand, { key }) {
    const a = int(rand, 2, 6);
    const b = int(rand, 1, 12);
    const k = int(rand, 2, 10);
    const c = a * k + b;
    const early = r2(c / a - b); // divided first, then took b off
    if (!Number.isInteger(r2(early * 100)) || early === k) return null;
    return makeWave(
      rand,
      { type: 'affine', key, a, b: c, q: M(`f(x) = ${a}x + ${b} \\quad f(x) = ${c}`) },
      M(`x = ${k}`),
      [
        [
          M(`x = ${frTex(early)}`),
          `Avec $${frTex(early)}$ : $${a} \\times ${frTex(early)} + ${b} = ${frTex(r2(a * early + b))}$, pas $${c}$.`,
        ],
        [M(`x = ${c - b}`), `Avec $${c - b}$ : $${a} \\times ${c - b} + ${b} = ${a * (c - b) + b}$, pas $${c}$.`],
      ],
    );
  },
  /** The two antecedents of 0 by (x − r)(x + s). */
  zeros(rand, { key }) {
    const r = int(rand, 1, 9);
    const s = int(rand, 1, 9);
    if (r === s) return null;
    return makeWave(
      rand,
      { type: 'zeros', key, a: r, b: s, q: M(`(x - ${r})(x + ${s}) = 0`) },
      M(`x = ${r} \\text{ ou } x = ${-s}`),
      [
        [
          M(`x = ${-r} \\text{ ou } x = ${s}`),
          `Avec $x = ${-r}$ : $x - ${r} = ${-2 * r}$ et $x + ${s} = ${s - r}$ ; leur produit vaut $${-2 * r * (s - r)}$.`,
        ],
        [M(`x = ${r} \\text{ seulement}`), 'Il y a deux facteurs : chacun peut valoir $0$.'],
      ],
    );
  },
  /** « g(n) = v : n est-il l’antécédent de m ? » — the image given, compared with the target. */
  verif(rand, { key }) {
    const n = int(rand, 2, 9);
    const v = int(rand, 11, 40);
    const m = pick(rand, [v, v, v - 1, v + 1, v + 2]);
    const q = `$g(${n}) = ${v}$ : $${n}$ est-il l’antécédent de $${m}$ ?`;
    const base = { type: 'verif', key, a: n, b: m, q };
    return m === v
      ? makeWave(rand, base, 'oui', [
          ['non', `$g(${n})$ et $${m}$ sont le même nombre.`],
          [`non, l’antécédent est $${m}$`, `$${m}$ est ce qui *sort* de $g$ : c’est une image.`],
        ])
      : makeWave(rand, base, 'non', [
          ['oui', `$g(${n})$ vaut $${v}$, et on cherche $${m}$.`],
          ['oui, à peu près', `Un antécédent de $${m}$ a pour image $${m}$ exactement, pas $${v}$.`],
        ]);
  },
};
