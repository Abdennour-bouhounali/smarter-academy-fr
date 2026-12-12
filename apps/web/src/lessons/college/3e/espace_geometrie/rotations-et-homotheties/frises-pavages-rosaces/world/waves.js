/**
 * THE QUICK QUESTIONS of lesson `frises-pavages-rosaces` — PURE. One generator per kind of bare question: a wave is
 * { type, key, q, o: [three answers], why, gates, good } (`vault/rules.js › makeWave`). The ladder of « Espace jeu »
 * (`world/practice.js`, generated) draws from them. A wrong answer's `why` says what is wrong with IT, never which
 * answer is right. A generator that deals numbers whose three answers would not differ returns null (dealt again).
 */
import { int } from '../../../../../../common/gameworld/kit/random';
import { makeWave as rawWave, isRight } from '../../../../../../common/gameworld/vault';

export { isRight };
const NB = ' ';
const M = (s) => `$${s}$`;
/** French typography outside the formulas: U+00A0 before « : » and inside « », U+202F before « ; ? ! ». */
const fr = (s) =>
  s
    .split(/(\$[^$]*\$)/)
    .map((p, i) =>
      i % 2
        ? p
        : p
            .replace(/ :/g, ' :')
            .replace(/ ([;?!])/g, ' $1')
            .replace(/« /g, '« ')
            .replace(/ »/g, ' »'),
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
/** A number in a formula: « 22{,}5 ». */
const n = (v) => String(Math.round(v * 1000) / 1000).replace('.', '{,}');
const deg = (v) => M(`${n(v)}^\\circ`);
/** The numbers of motifs whose angle is a whole number of degrees. */
const DIVISORS = [3, 4, 5, 6, 8, 9, 10, 12, 15, 18, 20, 24, 30, 36];
const pick = (rand, list) => list[int(rand, 0, list.length - 1)];

/** How a tracing moves → the transformation; the two names a student mixes it with. */
const MOVES = [
  {
    move: 'le motif $1$ glissé, dans le même sens',
    right: 'une translation',
    slips: [
      ['une symétrie axiale', 'Une symétrie axiale retourne le motif : ici, il garde son sens.'],
      ['une rotation', 'Une rotation fait tourner le motif : ici, il garde son sens.'],
    ],
  },
  {
    move: 'le motif $1$ retourné autour d’une droite, comme dans un miroir',
    right: 'une symétrie axiale',
    slips: [
      ['une translation', 'Une translation fait glisser le motif sans le retourner.'],
      ['une homothétie', 'Une homothétie change la taille ; ici, le motif est seulement retourné.'],
    ],
  },
  {
    move: 'le motif $1$ après un demi-tour autour d’un point',
    right: 'une symétrie centrale',
    slips: [
      ['une symétrie axiale', 'Une symétrie axiale retourne autour d’une droite, pas autour d’un point.'],
      ['une translation', 'Une translation ne fait pas tourner le motif.'],
    ],
  },
  {
    move: 'le motif $1$ tourné d’un quart de tour autour d’un point',
    right: 'une rotation',
    slips: [
      ['une symétrie centrale', 'Une symétrie centrale fait un demi-tour, pas un quart de tour.'],
      ['une translation', 'Une translation ne fait pas tourner le motif.'],
    ],
  },
  {
    move: 'le motif $1$ deux fois plus grand, depuis un point',
    right: 'une homothétie',
    slips: [
      ['une translation', 'Une translation garde la taille du motif.'],
      ['une rotation', 'Une rotation garde la taille du motif.'],
    ],
  },
];

export const GENERATORS = {
  /** Which transformation: the tracing's move, named. */
  quelle(rand, { key }) {
    const c = pick(rand, MOVES);
    return makeWave(
      rand,
      { type: 'quelle', key, move: c.right, q: `Le motif $2$ est ${c.move}. Quelle transformation ?` },
      c.right,
      c.slips,
    );
  },
  /** A frieze: F1 onto F(k+1) is a translation of k tiles. */
  frise(rand, { key }) {
    const t = 5 * int(rand, 2, 6);
    const k = int(rand, 2, 5);
    return makeWave(
      rand,
      {
        type: 'frise',
        key,
        t,
        k,
        q: `Une frise de carreaux de ${M(t)}${NB}cm : la translation qui envoie $F_1$ sur $F_{${k + 1}}$ mesure`,
      },
      `${M(k * t)}${NB}cm`,
      [
        [`${M((k + 1) * t)}${NB}cm`, `De $F_1$ à $F_{${k + 1}}$, il y a ${M(k)} carreaux à franchir, pas ${M(k + 1)}.`],
        [`${M(t)}${NB}cm`, 'C’est le pas d’un seul carreau.'],
      ],
    );
  },
  /** The angle of a rosace: 360 ÷ n. */
  angle(rand, { key }) {
    const k = pick(rand, DIVISORS);
    return makeWave(
      rand,
      { type: 'angle', key, k, q: `Une rosace a ${M(k)} motifs identiques autour de son centre. Son angle :` },
      deg(360 / k),
      [
        [deg(k), 'C’est le nombre de motifs, pas l’angle.'],
        [deg(180 / k), 'C’est la moitié de l’écart : les motifs font un tour complet.'],
      ],
    );
  },
  /** The axes of a rosace: n if the motif is symmetric, none if not. */
  axes(rand, { key }) {
    const k = pick(rand, [3, 4, 5, 6, 8, 10, 12]);
    const sym = int(rand, 0, 1) === 1;
    const q = `Une rosace a ${M(k)} motifs identiques ${sym ? 'et symétriques' : 'non symétriques, comme les bras d’un moulin'}. Ses axes de symétrie :`;
    return sym
      ? makeWave(rand, { type: 'axes', key, k, sym, q }, `${M(k)} axes`, [
          ['aucun', 'Plié sur l’axe d’un motif symétrique, le dessin retombe sur lui-même.'],
          [`${M(k / 2)} axes`, 'Il y a un axe par motif, pas un pour deux.'],
        ])
      : makeWave(rand, { type: 'axes', key, k, sym, q }, 'aucun', [
          [`${M(k)} axes`, 'Plié sur un bras, le moulin met la lame de l’autre côté.'],
          ['$1$ axe', 'Aucun pliage ne fait retomber des bras non symétriques.'],
        ]);
  },
  /** A stamp turned by α: does the rosace close, with how many motifs? */
  ferme(rand, { key }) {
    const closes = int(rand, 0, 1) === 1;
    const a = closes ? 360 / pick(rand, DIVISORS) : pick(rand, [25, 35, 50, 55, 65, 70, 75, 80, 100, 110]);
    const q = `Un tampon tourné de ${deg(a)} à chaque fois autour du même centre :`;
    if (closes)
      return makeWave(rand, { type: 'ferme', key, a, q }, `la rosace se ferme avec ${M(360 / a)} motifs`, [
        [`la rosace se ferme avec ${M(a)} motifs`, 'C’est l’angle, pas le nombre de motifs.'],
        ['la rosace ne se ferme pas', `${M(n(360 / a))} pas de ${deg(a)} font un tour complet.`],
      ]);
    const lo = Math.floor(360 / a);
    return makeWave(rand, { type: 'ferme', key, a, q }, 'la rosace ne se ferme pas', [
      [`la rosace se ferme avec ${M(lo)} motifs`, `${M(lo)} pas de ${deg(a)} n’arrivent pas au tour complet.`],
      [`la rosace se ferme avec ${M(lo + 1)} motifs`, `${M(lo + 1)} pas de ${deg(a)} dépassent le tour complet.`],
    ]);
  },
  /** Two rotations of the same centre chain: the angle of k steps sends motif 1 onto motif k + 1. */
  chaine(rand, { key }) {
    const k = pick(rand, [6, 8, 9, 10, 12]);
    const steps = int(rand, 2, k - 2);
    const a = (360 / k) * steps;
    return makeWave(
      rand,
      {
        type: 'chaine',
        key,
        k,
        steps,
        q: `Une rosace a ${M(k)} pétales numérotés dans le sens inverse des aiguilles d’une montre. La rotation de ${deg(a)} envoie le pétale $1$ sur le pétale`,
      },
      M(steps + 1),
      [
        [M(steps), `Le pétale ${M(steps)} est à ${M(steps - 1)} pas du pétale $1$.`],
        [M(steps + 2), `Le pétale ${M(steps + 2)} est à ${M(steps + 1)} pas du pétale $1$.`],
      ],
    );
  },
};
