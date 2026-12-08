/**
 * THE QUICK QUESTIONS of lesson `pourcentage-d-evolution` — PURE. One generator per kind of bare calculation: a wave is
 * { type, key, q, o: [three answers], why, gates, good } (`vault/rules.js › makeWave`). The ladder of « Espace jeu »
 * (`world/practice.js`, generated) draws from them. A wrong answer's `why` says what is wrong with IT, never which
 * answer is right. Every number is counted in hundredths, so none is rounded.
 */
import { int } from '../../../../../../common/gameworld/kit/random';
import { makeWave as rawWave, isRight } from '../../../../../../common/gameworld/vault';

export { isRight };
/** A number of hundredths written as a decimal, in a formula. */
const dec = (c) => `$${String(c / 100).replace('.', '{,}')}$`;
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
/** A percentage that is neither a whole number of tens nor a single digit: 12, 35, 48… */
const plain = (rand) => {
  const t = int(rand, 11, 69);
  return t % 10 === 0 ? t + 1 : t;
};

export const GENERATORS = {
  /** The multiplier of an increase of t %. */
  coefficient(rand, { key }) {
    const small = int(rand, 0, 2) === 0;
    const t = small ? int(rand, 2, 9) : plain(rand);
    return makeWave(
      rand,
      { type: 'coefficient', key, t, q: `Augmenter de $${t}\\,\\%$, c’est multiplier par :` },
      dec(100 + t),
      small
        ? [
            [
              dec(100 + 10 * t),
              `$${t}\\,\\%$, ce sont des centièmes : ils s’écrivent au deuxième rang après la virgule.`,
            ],
            [dec(t), 'Ce nombre ne garde que la part ajoutée : la valeur de départ a disparu.'],
          ]
        : [
            [dec(t), 'Ce nombre ne garde que la part ajoutée : la valeur de départ a disparu.'],
            [dec(100 - t), 'Ce coefficient est plus petit que $1$ : il ferait diminuer.'],
          ],
    );
  },
  /** The multiplier of a decrease of t %. */
  reste(rand, { key }) {
    const t = plain(rand);
    if (t === 50) return null;
    return makeWave(
      rand,
      { type: 'reste', key, t, q: `Diminuer de $${t}\\,\\%$, c’est multiplier par :` },
      dec(100 - t),
      [
        [dec(t), 'Ce nombre est la part qui part : on multiplie par celle qui reste.'],
        [dec(100 + t), 'Ce coefficient est plus grand que $1$ : il ferait augmenter.'],
      ],
    );
  },
  /** One multiplication: what an evolution of t % makes of a round number. */
  resultat(rand, { key }) {
    const up = key !== 'baisse';
    const t = int(rand, 1, 9) * 10;
    const n = int(rand, 2, 9) * 10;
    if (t === 50 || (!up && t === 100)) return null;
    const part = (n * t) / 100;
    const [right, other] = up ? [n + part, n - part] : [n - part, n + part];
    return makeWave(
      rand,
      { type: 'resultat', key, t, n, up, q: `$${n}$ ${up ? 'augmenté' : 'diminué'} de $${t}\\,\\%$ :` },
      M(right),
      [
        [M(part), `Ce nombre est la part ${up ? 'ajoutée' : 'retirée'} : il manque la valeur de départ.`],
        [
          M(other),
          `Ce résultat est ${up ? 'plus petit' : 'plus grand'} que $${n}$ : la quantité ${up ? 'augmente' : 'diminue'}.`,
        ],
      ],
    );
  },
  /** The percentage read in a multiplier. */
  taux(rand, { key }) {
    const up = int(rand, 0, 1) === 1;
    const t = plain(rand);
    if (t === 50) return null;
    const c = up ? 100 + t : 100 - t;
    const said = (sign, v) => `$${sign}\\,${v}\\,\\%$`;
    return makeWave(
      rand,
      { type: 'taux', key, c, q: `Multiplier par ${dec(c)}, c’est une évolution de :` },
      said(up ? '+' : '-', t),
      up
        ? [
            [said('+', c), 'Tu as lu le coefficient entier : le pourcentage est seulement son écart avec $1$.'],
            [said('-', t), 'Un coefficient plus grand que $1$ fait augmenter.'],
          ]
        : [
            [said('-', c), 'Ce pourcentage est la part qui reste : la diminution est l’écart avec $1$.'],
            [said('+', t), 'Un coefficient plus petit que $1$ fait diminuer.'],
          ],
    );
  },
};
