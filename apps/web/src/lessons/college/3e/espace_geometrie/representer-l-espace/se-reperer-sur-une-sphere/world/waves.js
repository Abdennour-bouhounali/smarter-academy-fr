/**
 * THE QUICK QUESTIONS of lesson `se-reperer-sur-une-sphere` — PURE. One generator per kind of bare question: a wave is
 * { type, key, q, o: [three answers], why, gates, good } (`vault/rules.js › makeWave`). The ladder of « Espace jeu »
 * (`world/practice.js`, generated) draws from them. A wrong answer's `why` says what is wrong with IT, never which
 * answer is right. A generator that deals answers that would not differ returns null (dealt again).
 */
import { int } from '../../../../../../common/gameworld/kit/random';
import { makeWave as rawWave, isRight } from '../../../../../../common/gameworld/vault';

export { isRight };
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
/** A coordinate in a formula: « $21^\circ\,\text{S}$ ». */
const co = (v, l) => `$${v}^\\circ\\,\\text{${l}}$`;
const pairOf = (la, ns, lo, eo) => `$(${la}^\\circ\\,\\text{${ns}} ; ${lo}^\\circ\\,\\text{${eo}})$`;
const OTHER = { N: 'S', S: 'N', E: 'O', O: 'E' };

/** Circles drawn on a sphere: [the circle, great?, the reason a wrong verdict is wrong]. */
const CIRCLES = [
  ['l’équateur de la Terre', true],
  ['un méridien prolongé par le méridien opposé', true],
  ['un cercle de centre $O$, le centre de la sphère', true],
  ['le cercle polaire arctique', false],
  ['le parallèle $30^\\circ$ S', false],
  ['un cercle dont le centre est sur l’axe, à mi-hauteur', false],
];

export const GENERATORS = {
  /** A circle on a sphere: great or small. */
  cercle(rand, { key }) {
    const s = int(rand, 0, CIRCLES.length - 1);
    const [what, great] = CIRCLES[s];
    const grand = 'un grand cercle';
    const petit = 'un petit cercle';
    return makeWave(
      rand,
      { type: 'cercle', key, s, q: `Sur une sphère de centre $O$, ${what} est :` },
      great ? grand : petit,
      [
        [
          great ? petit : grand,
          great
            ? 'Ce cercle a le centre de la sphère : il est aussi grand qu’elle.'
            : 'Son centre n’est pas $O$ : il est plus petit que la sphère.',
        ],
        ['un demi-cercle', 'Il fait le tour complet de la sphère.'],
      ],
    );
  },
  /** Two routes between two points of a sphere: the shortest. */
  chemin(rand, { key }) {
    const c = int(rand, 3, 7) * 10;
    return makeWave(
      rand,
      {
        type: 'chemin',
        key,
        c,
        q: `Deux villes sont sur le parallèle $${c}^\\circ$ N. Le plus court chemin entre elles suit :`,
      },
      'un arc de grand cercle',
      [
        ['le parallèle', `Le parallèle $${c}^\\circ$ N est un petit cercle : il fait un détour.`],
        ['l’équateur', 'L’équateur ne passe pas par ces deux villes.'],
      ],
    );
  },
  /** A point described: its coordinates, the two numbers in their order. */
  lire(rand, { key }) {
    const la = int(rand, 11, 79);
    const lo = int(rand, 91, 170);
    const ns = rand() < 0.5 ? 'N' : 'S';
    const eo = rand() < 0.5 ? 'E' : 'O';
    return makeWave(
      rand,
      {
        type: 'lire',
        key,
        la,
        lo,
        q: `Un point est à $${la}^\\circ$ au ${ns === 'N' ? 'nord' : 'sud'} de l’équateur ; son méridien est à $${lo}^\\circ$ à l’${eo === 'E' ? 'est' : 'ouest'} de Greenwich. Ses coordonnées :`,
      },
      pairOf(la, ns, lo, eo),
      [
        [pairOf(lo, ns, la, eo), 'Une latitude ne dépasse pas $90^\\circ$ : les deux nombres sont échangés.'],
        [
          `$(${90 - la}^\\circ\\,\\text{${ns}} ; ${lo}^\\circ\\,\\text{${eo}})$`,
          'Cette latitude est comptée depuis le pôle, pas depuis l’équateur.',
        ],
      ],
    );
  },
  /** A point described: the letters of its coordinates. */
  lettre(rand, { key }) {
    const la = int(rand, 11, 79);
    const lo = int(rand, 11, 170);
    const ns = rand() < 0.5 ? 'N' : 'S';
    const eo = rand() < 0.5 ? 'E' : 'O';
    return makeWave(
      rand,
      {
        type: 'lettre',
        key,
        la,
        lo,
        q: `Un point est au ${ns === 'N' ? 'nord' : 'sud'} de l’équateur, à l’${eo === 'E' ? 'est' : 'ouest'} de Greenwich, à $${la}^\\circ$ et $${lo}^\\circ$. Ses coordonnées :`,
      },
      pairOf(la, ns, lo, eo),
      [
        [pairOf(la, OTHER[ns], lo, eo), `${OTHER[ns]} : ce point serait de l’autre côté de l’équateur.`],
        [pairOf(la, ns, lo, OTHER[eo]), `${OTHER[eo]} : ce point serait de l’autre côté de Greenwich.`],
      ],
    );
  },
  /** A point to place: the parallel and the meridian that cross there. */
  croiser(rand, { key }) {
    const la = int(rand, 11, 79);
    const lo = int(rand, 11, 170);
    const ns = rand() < 0.5 ? 'N' : 'S';
    const eo = rand() < 0.5 ? 'E' : 'O';
    return makeWave(
      rand,
      { type: 'croiser', key, la, lo, q: `Pour placer le point ${pairOf(la, ns, lo, eo)}, on croise :` },
      `le parallèle ${co(la, ns)} et le méridien ${co(lo, eo)}`,
      [
        [
          `le méridien ${co(la, ns === 'N' ? 'E' : 'O')} et l’équateur`,
          'L’équateur est le parallèle $0^\\circ$ : ce n’est pas la latitude demandée.',
        ],
        [
          `le parallèle ${co(la, OTHER[ns])} et le méridien ${co(lo, eo)}`,
          'Ce parallèle est de l’autre côté de l’équateur.',
        ],
      ],
    );
  },
};
