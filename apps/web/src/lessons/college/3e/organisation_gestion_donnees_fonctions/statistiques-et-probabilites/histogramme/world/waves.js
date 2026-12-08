/**
 * THE QUICK QUESTIONS of lesson `histogramme` — PURE. One generator per kind of bare calculation: a wave is
 * { type, key, q, o: [three answers], why, gates, good } (`vault/rules.js › makeWave`). The ladder of « Espace jeu »
 * (`world/practice.js`, generated) draws from them. A wrong answer's `why` says what is wrong with IT, never which
 * answer is right. A generator that deals numbers whose three answers would not differ returns null (dealt again).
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
  new Set([right, ...slips.map((s) => s[0])]).size < 3
    ? null
    : rawWave(
        rand,
        { ...base, q: fr(base.q) },
        fr(right),
        slips.map(([t, why]) => [fr(t), fr(why)]),
      );
const list = (s) => s.map((v) => `$${v}$`).join(' ; ');
const sum = (s) => s.reduce((t, v) => t + v, 0);
const cls = (a, b) => `$[${a}\\,;${b}[$`;
const STEPS = [2, 5, 10];
const TOTALS = [10, 20, 25, 50];
const bars = (rand) => [int(rand, 1, 9), int(rand, 1, 9), int(rand, 1, 9), int(rand, 1, 9)];

export const GENERATORS = {
  /** The class of a value — one time in three the value is a bound. */
  classe(rand, { key }) {
    const step = STEPS[int(rand, 0, 2)];
    const k = int(rand, 1, 3);
    const bound = int(rand, 0, 2) === 0;
    const a = k * step;
    const v = a + (bound ? 0 : int(rand, 1, step - 1));
    return makeWave(
      rand,
      {
        type: 'classe',
        key,
        step,
        v,
        q: `Des classes d’amplitude $${step}$ à partir de $0$. La classe de la valeur $${v}$ :`,
      },
      cls(a, a + step),
      [
        [
          cls(a - step, a),
          bound
            ? 'Cette classe s’arrête juste avant sa borne de droite : elle ne la contient pas.'
            : 'Cette classe s’arrête avant la valeur donnée.',
        ],
        [cls(a + step, a + 2 * step), 'Cette classe commence après la valeur donnée.'],
      ],
    );
  },
  /** The total count: the sum of the heights. */
  total(rand, { key }) {
    const counts = bars(rand);
    return makeWave(
      rand,
      { type: 'total', key, counts, q: `Les barres ont pour hauteurs ${list(counts)}. L’effectif total :` },
      M(sum(counts)),
      [
        [M(Math.max(...counts)), 'Ce nombre est la hauteur de la plus haute barre : il ne compte qu’une classe.'],
        [M(counts.length), 'Ce nombre est le nombre de barres : chaque barre compte les valeurs de sa classe.'],
      ],
    );
  },
  /** The count of the class [10 ; 20[ in a list that holds both of its bounds. */
  compter(rand, { key }) {
    const pick = () => {
      const v = int(rand, 1, 29);
      return v === 10 || v === 20 ? v + 3 : v;
    };
    const values = [pick(), 20, pick(), 10, pick()];
    const have = values.filter((v) => v >= 10 && v < 20).length;
    return makeWave(
      rand,
      { type: 'compter', key, values, q: `Dans ${list(values)}, l’effectif de la classe ${cls(10, 20)} :` },
      M(have),
      [
        [M(have + 1), 'Ce nombre compte aussi la borne de droite : elle n’est pas dans la classe.'],
        [M(have - 1), 'Il manque une valeur : la borne de gauche est dans la classe.'],
      ],
    );
  },
  /** The count of a group: « at least » or « less than » a bound. */
  groupe(rand, { key }) {
    const counts = bars(rand);
    const i = int(rand, 1, 2);
    const cut = 10 * i;
    const least = int(rand, 0, 1) === 0;
    const low = sum(counts.slice(0, i));
    const high = sum(counts.slice(i));
    const base = { type: 'groupe', key, counts, cut, least };
    const said = `Des classes d’amplitude $10$ à partir de $0$, des barres de hauteurs ${list(counts)}.`;
    return least
      ? makeWave(rand, { ...base, q: `${said} Les valeurs d’au moins $${cut}$ :` }, M(high), [
          [M(high - counts[i]), `Il manque la classe qui commence à $${cut}$ : elle fait partie du groupe.`],
          [M(low), `Ce nombre compte les valeurs de moins de $${cut}$.`],
        ])
      : makeWave(rand, { ...base, q: `${said} Les valeurs de moins de $${cut}$ :` }, M(low), [
          [M(low + counts[i]), `Ce nombre compte aussi la classe qui commence à $${cut}$.`],
          [M(high), `Ce nombre compte les valeurs d’au moins $${cut}$.`],
        ]);
  },
  /** The frequency of a group, in percent. */
  frequence(rand, { key }) {
    const total = TOTALS[int(rand, 0, 3)];
    const have = int(rand, 1, total - 1);
    const p = (100 * have) / total;
    return makeWave(
      rand,
      { type: 'frequence', key, have, total, q: `$${have}$ valeurs sur $${total}$. La fréquence de ce groupe :` },
      M(`${p}\\,\\%`),
      [
        [M(`${have}\\,\\%`), 'Ce nombre est l’effectif du groupe : la fréquence le compare au total.'],
        [M(`${total - have}\\,\\%`), 'Tu as retiré l’effectif au total : la fréquence est un quotient.'],
      ],
    );
  },
};
