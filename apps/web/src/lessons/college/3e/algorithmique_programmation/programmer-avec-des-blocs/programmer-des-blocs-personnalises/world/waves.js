/**
 * THE QUICK QUESTIONS of lesson `programmer-des-blocs-personnalises` — PURE. One generator per kind of bare question: a
 * wave is { type, key, q, o: [three answers], why, gates, good } (`vault/rules.js › makeWave`). The ladder of « Espace
 * jeu » (`world/practice.js`, generated) draws from them. A wrong answer's `why` says what is wrong with IT, never which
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
            .replace(/ :/g, '\u00a0:')
            .replace(/ ([;?!])/g, '\u202f$1')
            .replace(/« /g, '«\u00a0')
            .replace(/ »/g, '\u00a0»'),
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
/** A decimal in a formula: `0{,}85`. */
const t = (v) => String(Math.round(v * 1e6) / 1e6).replace('.', '{,}');

/** The names of the pieces a main programme calls. */
const NAMES = ['bordure', 'coin', 'flèche', 'cercle', 'ligne', 'trajet'];

export const GENERATORS = {
  /** A main programme by names: how many different pieces are written. */
  morceaux(rand, { key }) {
    const kinds = int(rand, 2, 4);
    const start = int(rand, 0, NAMES.length - kinds);
    const names = NAMES.slice(start, start + kinds);
    // the main programme: every name once, then one to three of them again
    const calls = [...names];
    const more = int(rand, 1, 3);
    for (let i = 0; i < more; i += 1) calls.push(names[int(rand, 0, names.length - 1)]);
    const n = calls.length;
    return makeWave(
      rand,
      {
        type: 'morceaux',
        key,
        kinds,
        n,
        q: `Le programme principal appelle : ${calls.join(' ; ')}. Combien de morceaux différents ?`,
      },
      M(kinds),
      [
        [M(n), 'Chaque appel a été compté : un morceau qui revient ne s’écrit qu’une fois.'],
        [M(n - kinds), 'Seuls les appels répétés ont été comptés.'],
      ],
    );
  },
  /** A custom block of n blocks called k times: the blocks written. */
  appel(rand, { key }) {
    const n = int(rand, 4, 9);
    const k = int(rand, 3, 8);
    return makeWave(
      rand,
      {
        type: 'appel',
        key,
        n,
        k,
        q: `Un bloc personnalisé de ${n} blocs est appelé ${k} fois. Combien de blocs écrit-on en tout, définition comprise ?`,
      },
      M(n + k),
      [
        [M(n * k), 'Ce serait en recopiant la définition à chaque appel.'],
        [M(k), 'La définition s’écrit aussi, une fois.'],
      ],
    );
  },
  /** The block « carré (côté) » called with a value: the line it paints. */
  entree(rand, { key }) {
    const s = int(rand, 3, 29) / 10;
    return makeWave(
      rand,
      {
        type: 'entree',
        key,
        s,
        q: `Le bloc « carré (côté) » : combien de mètres de ligne peint l’appel carré (${String(s).replace('.', ',')}) ?`,
      },
      `${M(t(4 * s))} m`,
      [
        [`${M(t(2 * s))} m`, 'Deux côtés seulement ont été comptés.'],
        [`${M(t(s * s))} m`, 'C’est l’aire du carré, pas la ligne peinte.'],
      ],
    );
  },
  /** A frieze of teeth and gaps: the turns of the loop. */
  frise(rand, { key }) {
    const c = int(rand, 3, 6) / 10;
    const g = int(rand, 1, 4) / 10;
    const n = int(rand, 4, 12);
    const L = Math.round(n * (c + g) * 100) / 100;
    const noGap = Math.round((L / c) * 100) / 100;
    return makeWave(
      rand,
      {
        type: 'frise',
        key,
        c,
        g,
        n,
        q: `Un passage de ${String(L).replace('.', ',')} m reçoit des dents de ${String(c).replace('.', ',')} m espacées de ${String(g).replace('.', ',')} m. Combien de tours de boucle ?`,
      },
      M(n),
      [
        [M(t(noGap)), 'L’espace entre deux dents a été oublié.'],
        [M(n + 1), 'Le dernier motif dépasserait le bord.'],
      ],
    );
  },
  /** A rosace of n motifs: the turn after each motif. */
  rosace(rand, { key }) {
    const n = [3, 4, 5, 6, 8, 9, 10, 12][int(rand, 0, 7)];
    const right = 360 / n;
    return makeWave(
      rand,
      {
        type: 'rosace',
        key,
        n,
        q: `Une rosace de ${n} motifs fait un tour complet. Après chaque motif, le robot tourne de…`,
      },
      M(`${right}^\\circ`),
      [
        [M(`${180 - right}^\\circ`), 'C’est l’angle d’un coin de la figure, pas la rotation du robot.'],
        [M(`${String(360 * n).replace(/\B(?=(\d{3})+$)/g, '\\,')}^\\circ`), 'Les deux nombres ont été multipliés.'],
      ],
    );
  },
};
