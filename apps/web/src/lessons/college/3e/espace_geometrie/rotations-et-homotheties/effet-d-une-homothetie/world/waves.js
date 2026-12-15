/**
 * THE QUICK QUESTIONS of lesson `effet-d-une-homothetie` — PURE. One generator per kind of bare question: a wave is
 * { type, key, q, o: [three answers], why, gates, good } (`vault/rules.js › makeWave`). The ladder of « Espace jeu »
 * (`world/practice.js`) draws from them. A wrong answer's `why` says what is wrong with IT, never which answer is
 * right. A generator that deals numbers whose three answers would not differ returns null (dealt again).
 * Every ratio is a whole number or a half (k² and |k|³ stay short decimals); every measure a whole number.
 */
import { int } from '../../../../../../common/gameworld/kit/random';
import { makeWave as rawWave, isRight } from '../../../../../../common/gameworld/vault';

export { isRight };
const NB = ' ';
/** A number of halves (or of hundredths, `per`) written in a formula: 5 → « 2{,}5 », -4 → « -2 ». */
const dec = (v) => {
  const r = Math.round(v * 1000) / 1000;
  const s = String(Math.abs(r)).replace('.', '{,}');
  return r < 0 ? `-${s}` : s;
};
const M = (s) => `$${s}$`;
const unit = (u) => (s) => `${M(s)}${NB}${u}`;
const cm = unit('cm');
const cm2 = unit('cm²');
const cm3 = unit('cm³');
/** French typography outside the formulas: U+00A0 before « : » and inside « », U+202F before « ; ? ! ». */
const fr = (s) =>
  s
    .split(/(\$[^$]*\$)/)
    .map((p, i) =>
      i % 2
        ? p
        : p
            .replace(/ :/g, ' :')
            .replace(/ ([;?!])/g, ' $1')
            .replace(/« /g, '« ')
            .replace(/ »/g, ' »'),
    )
    .join('');
const makeWave = (rand, base, right, slips) =>
  new Set([right, ...slips.map((s) => s[0])]).size < 3
    ? null
    : rawWave(
        rand,
        { ...base, q: fr(base.q) },
        fr(right),
        slips.map(([t, why]) => [fr(t), fr(why)]),
      );

/** A ratio dealt: a whole number or a half, sometimes negative. */
const ratioOf = (rand, signed) => {
  const halves = int(rand, 3, 8); // 1,5 … 4
  return (signed && rand() < 0.4 ? -1 : 1) * (halves / 2);
};

export const GENERATORS = {
  /** A ratio and a length: the image's length (× |k|). */
  longueur(rand, { key }) {
    const k = ratioOf(rand, true);
    const a = int(rand, 2, 14);
    const right = Math.abs(k) * a;
    return makeWave(
      rand,
      { type: 'longueur', key, k, a, q: `Rapport $${dec(k)}$ : un côté de $${a}$ cm devient :` },
      cm(dec(right)),
      [
        [cm(dec(k * k * a)), 'Ce côté a été multiplié par $k^2$ : une longueur est multipliée par $|k|$.'],
        [
          k < 0 ? cm(dec(k * a)) : cm(dec(a + k)),
          k < 0 ? 'Une longueur n’est jamais négative.' : 'Le rapport a été ajouté : une homothétie multiplie.',
        ],
      ],
    );
  },
  /** A ratio and an area: the image's area (× k²). */
  aire(rand, { key }) {
    const k = ratioOf(rand, true);
    const A = int(rand, 2, 12);
    return makeWave(
      rand,
      { type: 'aire', key, k, A, q: `Rapport $${dec(k)}$ : une aire de $${A}$ cm² devient :` },
      cm2(dec(k * k * A)),
      [
        [cm2(dec(Math.abs(k) * A)), 'L’aire a été multipliée par $|k|$, comme une longueur.'],
        [cm2(dec(2 * Math.abs(k) * A)), 'L’aire a été multipliée par $2k$ : il faut $k \\times k$.'],
      ],
    );
  },
  /** A ratio and a volume: the image's volume (× |k|³). */
  volume(rand, { key }) {
    const k = ratioOf(rand, false);
    const V = int(rand, 2, 10);
    return makeWave(
      rand,
      { type: 'volume', key, k, V, q: `Rapport $${dec(k)}$ : un volume de $${V}$ cm³ devient :` },
      cm3(dec(k * k * k * V)),
      [
        [cm3(dec(k * k * V)), 'Ce volume a été multiplié par $k^2$ : un solide grandit dans trois sens.'],
        [cm3(dec(3 * k * V)), 'Ce volume a été multiplié par $3k$ : il faut $k \\times k \\times k$.'],
      ],
    );
  },
  /** A figure, a ratio and an angle: what the angle becomes (kept). */
  garde(rand, { key }) {
    const k = ratioOf(rand, true);
    const a = 5 * int(rand, 6, 24);
    const shapes = ['un losange', 'un parallélogramme', 'un triangle isocèle', 'un trapèze'];
    const s = shapes[int(rand, 0, shapes.length - 1)];
    return makeWave(
      rand,
      { type: 'garde', key, k, a, q: `Rapport $${dec(k)}$ : dans ${s}, un angle de $${a}^\\circ$ devient :` },
      M(`${a}^\\circ`),
      [
        [
          M(`${dec(Math.abs(k) * a)}^\\circ`),
          'L’angle a été multiplié par le rapport : une homothétie garde les angles.',
        ],
        [M(`${180 - a}^\\circ`), 'C’est le supplément de l’angle : l’image a les mêmes angles, à la même place.'],
      ],
    );
  },
};
