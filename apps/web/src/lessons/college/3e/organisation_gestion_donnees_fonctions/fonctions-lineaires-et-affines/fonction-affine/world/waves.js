/**
 * THE QUICK QUESTIONS of lesson `fonction-affine` — PURE. One generator per kind of bare calculation: a wave is
 * { type, key, q, o: [three answers], why, gates, good } (`vault/rules.js › makeWave`). The ladder of « Espace jeu »
 * (`world/practice.js`, generated) draws from them. A wrong answer's `why` says what is wrong with IT, never which
 * answer is right.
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
  rawWave(
    rand,
    { ...base, q: fr(base.q) },
    fr(right),
    slips.map(([t, why]) => [fr(t), fr(why)]),
  );

export const GENERATORS = {
  /** The image of a number by x ↦ ax + b. */
  image(rand, { key }) {
    const a = int(rand, 2, 9);
    const b = int(rand, 2, 12);
    const x = int(rand, 2, 8);
    if (a === b) return null;
    return makeWave(rand, { type: 'image', key, a, b, x, q: `$f(x) = ${a}x + ${b}$ : $f(${x})$` }, M(a * x + b), [
      [M((a + b) * x), 'Tu as ajouté avant de multiplier : la multiplication se fait d’abord.'],
      [M(a * x), `Tu t’es arrêté après la multiplication : il reste $${b}$ à ajouter.`],
    ]);
  },
  /** A situation in words: what repeats multiplies x, what is already there is added. */
  reconnaitre(rand, { key }) {
    const a = int(rand, 2, 9);
    const b = int(rand, 10, 60);
    return makeWave(
      rand,
      {
        type: 'reconnaitre',
        key,
        a,
        b,
        q: `Une cuve contient $${b}$ L. On y ajoute $${a}$ L chaque minute. Volume au bout de $x$ minutes :`,
      },
      M(`${a}x + ${b}`),
      [
        [M(`${b}x + ${a}`), `Les $${b}$ L sont là dès le départ : ils ne reviennent pas chaque minute.`],
        [M(`${a + b}x`), `Les $${b}$ L ne multiplient pas $x$ : ils sont versés une seule fois.`],
      ],
    );
  },
  /** The point of abscissa x on the line of x ↦ ax + b. */
  point(rand, { key }) {
    const a = int(rand, 2, 6);
    const b = int(rand, 1, 9);
    const x = int(rand, 2, 7);
    if (a * x + b === x) return null;
    return makeWave(
      rand,
      { type: 'point', key, a, b, x, q: `Droite de $f(x) = ${a}x + ${b}$ : son point d’abscisse $${x}$` },
      M(`(${x}\\,;${a * x + b})`),
      [
        [M(`(${a * x + b}\\,;${x})`), 'L’abscisse s’écrit en premier : c’est le nombre de départ.'],
        [M(`(${x}\\,;${a * x})`), `L’ordonnée est l’image de l’abscisse : il manque le $${b}$ à ajouter.`],
      ],
    );
  },
  /** The signs of a and b from how the line looks. */
  signes(rand, { key }) {
    const up = int(rand, 0, 1) === 1;
    const over = int(rand, 0, 1) === 1;
    const said = (u, o) => `$a ${u ? '>' : '<'} 0$ et $b ${o ? '>' : '<'} 0$`;
    return makeWave(
      rand,
      {
        type: 'signes',
        key,
        up,
        over,
        q: `Une droite ${up ? 'monte' : 'descend'} et coupe l’axe des ordonnées ${over ? 'au-dessus de' : 'sous'} l’origine :`,
      },
      said(up, over),
      [
        [said(!up, over), 'Le signe de $a$ dit le sens : positif quand la droite monte, négatif quand elle descend.'],
        [said(up, !over), 'Le signe de $b$ dit le départ : positif au-dessus de l’origine, négatif en dessous.'],
      ],
    );
  },
  /** The coefficient a from two numbers and their images. */
  coefficient(rand, { key }) {
    const a = int(rand, 2, 7);
    const b = int(rand, 1, 9);
    const x1 = int(rand, 1, 3);
    const gap = int(rand, 2, 4);
    const x2 = x1 + gap;
    const [y1, y2] = [a * x1 + b, a * x2 + b];
    return makeWave(
      rand,
      {
        type: 'coefficient',
        key,
        a,
        b,
        x1,
        x2,
        q: `$f$ est affine, $f(${x1}) = ${y1}$ et $f(${x2}) = ${y2}$. Son coefficient $a$ :`,
      },
      M(a),
      [
        [M(y2 - y1), 'Tu as la différence des images : il reste à la diviser par la différence des nombres.'],
        [
          M((y2 - y1) * gap),
          'Tu as multiplié les deux différences : celle des images se divise par celle des nombres.',
        ],
      ],
    );
  },
};
