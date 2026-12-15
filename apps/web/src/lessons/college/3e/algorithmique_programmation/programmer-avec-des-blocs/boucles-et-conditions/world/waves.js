/**
 * THE QUICK QUESTIONS of lesson `boucles-et-conditions` — PURE. One generator per kind of bare question: a wave is
 * { type, key, q, o: [three answers], why, gates, good } (`vault/rules.js › makeWave`). The ladder of « Espace jeu »
 * (`world/practice.js`, generated) draws from them. A wrong answer's `why` says what is wrong with IT, never which
 * answer is right. A generator that deals numbers whose three answers would not differ returns null (dealt again).
 */
import { int } from '../../../../../../common/gameworld/kit/random';
import { makeWave as rawWave, isRight } from '../../../../../../common/gameworld/vault';

export { isRight };
const M = (s) => `$${s}$`;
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
/** A whole number in a formula, its thousands apart: `1\,015`. */
const grouped = (v) => String(v).replace(/\B(?=(\d{3})+$)/g, '\\,');
/** A number in a sentence: the minus sign of the platform. */
const n = (v) => String(v).replace('-', '−');
/** A count-up « mettre v à a ; répéter jusqu'à v > L [ajouter d à v] »: its turns and its last value. PURE. */
export function countUp(a, d, L) {
  let v = a;
  let turns = 0;
  while (!(v > L)) {
    v += d;
    turns += 1;
  }
  return { turns, last: v };
}

export const GENERATORS = {
  /** « répéter jusqu'à v > L »: how many turns. */
  tours(rand, { key }) {
    const a = int(rand, 0, 20);
    const d = int(rand, 2, 9);
    const L = a + d * int(rand, 3, 9) + int(rand, 0, d - 1);
    const { turns } = countUp(a, d, L);
    return makeWave(
      rand,
      {
        type: 'tours',
        key,
        a,
        d,
        L,
        q: `mettre v à ${a} ; répéter jusqu’à v > ${L} [ajouter ${d} à v]. Combien de tours fait la boucle ?`,
      },
      M(turns),
      [
        [M(turns + 1), 'Le test qui arrête la boucle a été compté comme un tour.'],
        [M(turns - 1), 'Le premier tour, fait avec la valeur de départ, a été oublié.'],
      ],
    );
  },
  /** The same loop: the value of v at the end. */
  finale(rand, { key }) {
    const a = int(rand, 0, 20);
    const d = int(rand, 2, 9);
    const L = a + d * int(rand, 3, 9) + int(rand, 0, d - 1);
    const { last } = countUp(a, d, L);
    return makeWave(
      rand,
      {
        type: 'finale',
        key,
        a,
        d,
        L,
        q: `mettre v à ${a} ; répéter jusqu’à v > ${L} [ajouter ${d} à v]. Combien vaut v à la fin ?`,
      },
      M(last),
      [
        [M(last - d), 'C’est la dernière valeur qui fait encore un tour : la boucle ajoute encore une fois.'],
        [M(L), 'La boucle ne s’arrête pas sur le nombre de la condition : v le dépasse par sauts.'],
      ],
    );
  },
  /** A « si » inside a loop: x after n turns. */
  si(rand, { key }) {
    const d = int(rand, 2, 5);
    const top = d * int(rand, 2, 4) + int(rand, 0, d - 1);
    const turns = int(rand, 5, 9);
    let x = 0;
    for (let i = 0; i < turns; i += 1) {
      x += d;
      if (x > top) x = 0;
    }
    return makeWave(
      rand,
      {
        type: 'si',
        key,
        d,
        top,
        turns,
        q: `mettre x à 0 ; répéter ${turns} fois [ajouter ${d} à x ; si x > ${top} alors mettre x à 0]. Combien vaut x à la fin ?`,
      },
      M(x),
      [
        [M(turns * d), 'Le « si » a été oublié : il est testé à chaque tour.'],
        [M(x + d), 'Un tour de trop a été compté.'],
      ],
    );
  },
  /** A loop inside a loop: the balls thrown. */
  imbrique(rand, { key }) {
    const a = int(rand, 3, 9);
    const b = int(rand, 3, 9);
    return makeWave(
      rand,
      {
        type: 'imbrique',
        key,
        a,
        b,
        q: `répéter ${a} fois [répéter ${b} fois [lancer une balle]]. Combien de balles partent ?`,
      },
      M(a * b),
      [
        [
          M(a + b),
          'Les deux nombres de tours ont été ajoutés : la boucle intérieure fait tous ses tours à chaque tour.',
        ],
        [M(b), 'Seule la boucle intérieure a été comptée.'],
      ],
    );
  },
  /** « nombre aléatoire entre 1 et m ≤ k »: its probability. */
  proba(rand, { key }) {
    const m = int(rand, 4, 10);
    const k = int(rand, 2, m - 1);
    return makeWave(
      rand,
      {
        type: 'proba',
        key,
        m,
        k,
        q: `Quelle est la probabilité que « nombre aléatoire entre 1 et ${m} ≤ ${k} » soit vraie ?`,
      },
      M(`\\dfrac{${k}}{${m}}`),
      [
        [M(`\\dfrac{${k - 1}}{${m}}`), `Le nombre ${k} a été oublié : « ≤ » le compte aussi.`],
        [M(`\\dfrac{1}{${m}}`), 'Une seule issue a été comptée.'],
      ],
    );
  },
  /** N balls, a probability k / m: the counter about. */
  attendu(rand, { key }) {
    const m = int(rand, 3, 8);
    const k = int(rand, 1, m - 1);
    const N = m * int(rand, 4, 30);
    return makeWave(
      rand,
      {
        type: 'attendu',
        key,
        m,
        k,
        N,
        q: `répéter ${N} fois [si nombre aléatoire entre 1 et ${m} ≤ ${k} alors ajouter 1 à c]. Vers quelle valeur c tend-il, à peu près ?`,
      },
      M(grouped((N * k) / m)),
      [
        [M(grouped(N / m)), 'Une seule issue a été comptée.'],
        [M(grouped(N * k)), 'Le nombre de tours n’a pas été multiplié par la probabilité.'],
      ],
    );
  },
  /** A count-down to « b < 0 »: the launches, the empty one included. */
  decompte(rand, { key }) {
    const d = int(rand, 2, 4);
    const s = d * int(rand, 5, 15);
    const launches = s / d + 1;
    return makeWave(
      rand,
      {
        type: 'decompte',
        key,
        d,
        s,
        q: `mettre b à ${s} ; répéter jusqu’à b < 0 [lancer une balle ; ajouter ${n(-d)} à b]. Combien de fois la machine lance-t-elle ?`,
      },
      M(launches),
      [
        [M(launches - 1), 'Le tour où b vaut 0 a été oublié : 0 n’est pas inférieur à 0, la machine lance encore.'],
        [M(s), `b baisse de ${d} à chaque tour, pas de 1.`],
      ],
    );
  },
};
