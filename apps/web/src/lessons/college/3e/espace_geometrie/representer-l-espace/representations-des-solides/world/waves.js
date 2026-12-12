/**
 * THE QUICK QUESTIONS of lesson `representations-des-solides` — PURE. One generator per kind of bare question: a wave
 * is { type, key, q, o: [three answers], why, gates, good } (`vault/rules.js › makeWave`). The ladder of « Espace jeu »
 * (`world/practice.js`, generated) draws from them. A wrong answer's `why` says what is wrong with IT, never which
 * answer is right. A generator that deals answers that would not differ returns null (dealt again).
 *   vue      the view of a simple solid from one side (a disc, a rectangle, a triangle, a square…)
 *   blocs    the squares of a front view, or the cases of a top view, of two rows of cubes
 *   faces    the faces of the net of a prism or of a pyramid
 *   secteur  the angle of the sector of a cone's net
 *   fuyante  a receding edge in cavalier perspective (45°, 0,5)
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
const dec = (v) => String(Math.round(v * 100) / 100).replace('.', '{,}');

/** A simple solid seen from one side: [the question, the view, two views that do not fit and why]. */
export const VIEWS = [
  [
    'Un cylindre posé debout, vu de dessus :',
    'un disque',
    ['un rectangle', 'Un rectangle, c’est sa vue de face.'],
    ['un triangle', 'Un cylindre n’a pas de pointe.'],
  ],
  [
    'Un cylindre posé debout, vu de face :',
    'un rectangle',
    ['un disque', 'Un disque, c’est sa vue de dessus.'],
    ['un triangle', 'Un cylindre n’a pas de pointe.'],
  ],
  [
    'Un cône posé sur sa base, vu de face :',
    'un triangle',
    ['un disque', 'Un disque, c’est sa vue de dessus.'],
    ['un rectangle', 'Le cône se resserre jusqu’à sa pointe.'],
  ],
  [
    'Une pyramide à base carrée, vue de dessus :',
    'un carré et ses deux diagonales',
    ['un triangle', 'Un triangle, c’est sa vue de face.'],
    ['un disque', 'Sa base n’est pas ronde.'],
  ],
  [
    'Une boule, vue de n’importe quel côté :',
    'un disque',
    ['un carré', 'Une boule n’a ni côté ni coin.'],
    ['un demi-disque', 'On voit toute la boule, pas sa moitié.'],
  ],
  [
    'Un cube, vu de face :',
    'un carré',
    ['un rectangle allongé', 'Les arêtes d’un cube ont toutes la même longueur.'],
    ['un hexagone', 'Un hexagone se voit seulement en regardant le cube par un coin.'],
  ],
  [
    'Un cône coupé par un plan qui contient son axe, vue en coupe :',
    'un triangle',
    ['un disque', 'Un disque viendrait d’une coupe parallèle à la base.'],
    ['un rectangle', 'Le cône se resserre jusqu’à sa pointe.'],
  ],
  [
    'Un cylindre coupé parallèlement à sa base, vue en coupe :',
    'un disque',
    ['un rectangle', 'Un rectangle viendrait d’une coupe qui contient l’axe.'],
    ['un triangle', 'Un cylindre n’a pas de pointe.'],
  ],
];

export const GENERATORS = {
  /** The view of a simple solid. */
  vue(rand, { key }) {
    const s = int(rand, 0, VIEWS.length - 1);
    const [q, right, ...slips] = VIEWS[s];
    return makeWave(rand, { type: 'vue', key, s, q }, right, slips);
  },
  /** Two rows of three columns: the squares of the front view, or the cases of the top view. */
  blocs(rand, { key }) {
    const front = [int(rand, 1, 3), int(rand, 0, 3), int(rand, 1, 3)];
    const back = [int(rand, 1, 3), int(rand, 0, 2), int(rand, 0, 3)];
    const face = front.map((h, i) => Math.max(h, back[i]));
    const top = [...front, ...back].filter((h) => h > 0).length;
    const all = [...front, ...back].reduce((a, h) => a + h, 0);
    const side = int(rand, 0, 1);
    const ask = `Devant : des colonnes de $${front.join('$, $')}$ cubes ; au fond : $${back.join('$, $')}$. ${side ? 'Les carrés de la vue de face :' : 'Les carrés de la vue de dessus :'}`;
    const right = side ? face.reduce((a, h) => a + h, 0) : top;
    const slips = side
      ? [
          [`$${all}$`, 'Ce sont tous les cubes : de face, ceux du fond se cachent derrière.'],
          [`$${top}$`, 'Ce sont les cases vues de dessus : de face, on voit les hauteurs.'],
          [`$${face.length}$`, 'Ce sont les files : chacune montre sa plus haute colonne.'],
        ]
      : [
          [`$${all}$`, 'Ce sont tous les cubes : de dessus, une colonne se voit comme un seul carré.'],
          [`$${top + 1}$`, 'Une case vide ne donne aucun carré.'],
          [`$${face.reduce((a, h) => a + h, 0)}$`, 'Ce sont les carrés de la vue de face.'],
        ];
    const usable = slips.filter(([t]) => t !== `$${right}$`).slice(0, 2);
    return makeWave(rand, { type: 'blocs', key, front, back, side, q: ask }, `$${right}$`, usable);
  },
  /** The faces of the net of a prism (n + 2) or of a pyramid (n + 1). */
  faces(rand, { key }) {
    const n = int(rand, 3, 8);
    const prism = int(rand, 0, 1) === 1;
    const name = {
      3: 'triangulaire',
      4: 'carrée',
      5: 'pentagonale',
      6: 'hexagonale',
      7: 'heptagonale',
      8: 'octogonale',
    }[n];
    const solid = prism ? `Un prisme droit à base ${name}` : `Une pyramide à base ${name}`;
    const right = prism ? n + 2 : n + 1;
    return makeWave(rand, { type: 'faces', key, n, prism, q: `${solid} : les faces de son patron :` }, `$${right}$`, [
      [
        `$${n}$`,
        prism
          ? 'Tu as compté les rectangles seulement : il y a aussi deux bases.'
          : 'Tu as compté les triangles seulement : il y a aussi la base.',
      ],
      [`$${prism ? n + 1 : n + 2}$`, prism ? 'Un prisme a deux bases, pas une.' : 'Une pyramide a une seule base.'],
    ]);
  },
  /** The sector of a cone's net: r / g of a whole turn. */
  secteur(rand, { key }) {
    const g = int(rand, 3, 9);
    const r = int(rand, 1, g - 1);
    const a = (r / g) * 360;
    if (!Number.isInteger(a)) return null;
    return makeWave(
      rand,
      {
        type: 'secteur',
        key,
        r,
        g,
        q: `Un cône de rayon $${r}$ cm et de génératrice $${g}$ cm : l’angle de son secteur :`,
      },
      `$${a}^\\circ$`,
      [
        [`$${360 - a}^\\circ$`, 'C’est la part du disque qu’on découpe et qu’on retire.'],
        [`$${dec(a / 2)}^\\circ$`, 'C’est la fraction d’un demi-tour : l’arc doit faire tout le tour de la base.'],
      ],
    );
  },
  /** A receding edge: the depth times 0,5. */
  fuyante(rand, { key }) {
    const d = int(rand, 3, 19);
    const right = d * 0.5;
    return makeWave(
      rand,
      {
        type: 'fuyante',
        key,
        d,
        q: `En perspective cavalière ($45^\\circ$, $0{,}5$), une profondeur de $${d}$ cm se dessine :`,
      },
      `$${dec(right)}$ cm en biais`,
      [
        [`$${d}$ cm en biais`, 'C’est la vraie longueur : la fuyante est réduite.'],
        [`$${dec(right)}$ cm à la verticale`, 'Une fuyante verticale se confondrait avec une hauteur.'],
      ],
    );
  },
};
