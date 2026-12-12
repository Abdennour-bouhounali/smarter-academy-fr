/**
 * « La chocolaterie » — the STORY of `volume-boule-et-assemblages` in its flat world `chocolate-workshop` (kit2d):
 * everything the engine plays, nothing it draws. Design: docs/reports/DESIGN_2D_VOLUME_BOULE_ET_ASSEMBLAGES.md.
 * Inès, a pupil of 3e, does her week of « stage d’observation » in Mme Roux's chocolate workshop; Zéro comes with her.
 * Every piece of the spring window is MOULDED, so Mme Roux needs its volume (1 cm³ is 1 mL of melted chocolate). One key
 * a place (`yard.js › K`):
 *   1 « Les moules »      (P1, boule) a cone and a half-ball of radius r fill a cylinder of radius r and height r: the
 *                          half-ball is 2/3 of it, a ball 4/3 — V = 4/3 × π × r³;
 *   2 « La tempéreuse »   (P2, exacte) a tube graduated in cm³, a clip and a loupe: the label is the exact value kπ
 *                          rounded at the END; eight truffles rounded first make 112, the batch is 36π ≈ 113;
 *   3 « La guitare »      (P3, decomposer) the wire cuts at the joints, each part drops into its mould on the shelf;
 *   4 « La vitrine »      (P4, assemblage) pieces stacked (+) or carved (−), the copper pot pours HIS total.
 * The opening question — a ball of 9 cm melted into truffles of 3 cm — is proved at the end as a brevet copy
 * (121,5π ÷ 4,5π = 27). Every number is computed again by `story.test.js` with its own oracle. Rules: a wrong answer is
 * told by HIS value, never followed by the right one; no clock; choices dealt anew. French typography: `deep()` below.
 */
import { voiceOf } from './voice';

/** The four keys, their ids and their order (the yard's, `yard.js`: the save, the sheets, the coach read them). */
export const K = { boule: 'boule', exacte: 'exacte', decomposer: 'decomposer', assemblage: 'assemblage' };

/** French punctuation outside the formulas (narrow no-break space before ? ! ;, no-break space in « », before :). PURE. */
const frPunct = (s) =>
  s
    .split(/(\$[^$]*\$)/)
    .map((part, i) =>
      i % 2
        ? part
        : part
            .replace(/ ([?!;])/g, ' $1')
            .replace(/ :/g, ' :')
            .replace(/« /g, '« ')
            .replace(/ »/g, ' »'),
    )
    .join('');
const deep = (v) =>
  typeof v === 'string'
    ? frPunct(v)
    : typeof v === 'function'
      ? (...a) => deep(v(...a))
      : Array.isArray(v)
        ? v.map(deep)
        : v && typeof v === 'object'
          ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, deep(x)]))
          : v;

const r = (text) => ({ text, right: true });
const w = (text, why, family) => ({ text, why, ...(family ? { family } : {}) });
/** HIS number as a sentence writes it back (a comma, spaces of thousands). */
const his = (v) => {
  const t = Math.round(v * 10000) / 10000;
  const [i, d] = String(Math.abs(t)).split('.');
  return `${t < 0 ? '−' : ''}${i.replace(/\B(?=(\d{3})+(?!\d))/g, ' ')}${d ? `,${d}` : ''}`;
};
/** A number in KaTeX (`4{,}5`, `1\,543{,}5`). */
const tx = (v) => his(v).replace('−', '-').replace(',', '{,}').replace(/ /g, '\\,');

// ── the numbers of the story, re-computed by `story.test.js` ──
// the opening: a ball of 9 cm of diameter melted into truffles of 3 cm of diameter
export const HOOK = { big: 9, small: 3 };
// place 1: the moulds' radius (r = h = 4 cm), the balls dealt to predict (radius), the reverse, the dome, Théo, the copy
export const MOULES_SET = {
  r: 4,
  cases: [
    { r: 10.5, what: 'La sphère de la vitrine, de rayon 10,5 cm' },
    { r: 13.5, what: 'Une boule de diamètre 27 cm', diam: 27 },
    { r: 4.5, what: 'Une boule de diamètre 9 cm', diam: 9 },
  ],
  reverse: { k: 4.5, d: 3 },
  dome: 1.5,
  theo: { r: 1.5, wrong: 3 },
  copy: { d: 15 },
};
// place 2: the cone (r 4, h 4,5) and the cylinder (r 5, h 2) of the labels, the truffles, the predictions, the screen
export const TEMPERAGE_SET = {
  cone: { r: 4, h: 4.5 },
  cyl: { r: 5, h: 2 },
  truffle: 1.5,
  batch: 8,
  ines: 14,
  cases: [
    { k: 4.5, d: 1, what: 'Une truffe' },
    { k: 49, d: 0, what: 'Une tablette ronde, un cylindre de rayon 3,5 cm et de hauteur 4 cm' },
    { k: 10, d: 1, what: 'Un petit cône' },
  ],
  screen: 32,
  pave: [5, 4, 3],
  theo: { k: 50, wrong: 157 },
  copy: { n: 6 },
};
// place 3: the pieces (stacks of segments, bottom first, in cm)
const cyl = (rr, h) => ({ kind: 'cyl', r: rr, h });
const cone = (rr, h) => ({ kind: 'cone', r: rr, h });
const dome = (rr) => ({ kind: 'dome', r: rr });
const pave = (wd, d, h) => ({ kind: 'pave', w: wd, d, h });
const pyr = (wd, d, h) => ({ kind: 'pyr', w: wd, d, h });
export const PIECES = {
  tour: [cyl(2, 10), cone(2, 3)],
  bouchee: [cyl(1.5, 2), dome(1.5)],
  maisonnette: [pave(6, 4, 3), pyr(6, 4, 3)],
  donjon: [pave(6, 6, 2), cyl(2, 10), cone(2, 3)],
  pot: [{ ...cyl(4, 6), hole: { kind: 'coneDown', r: 4, h: 6, from: 0 } }],
  pion: [cyl(2, 6), cone(2, 3), { kind: 'ball', r: 1.5 }],
  sablier: [cone(2, 3), { kind: 'coneDown', r: 2, h: 3 }],
  lanterne: [pave(3, 3, 5), pyr(3, 3, 4)],
  dragee: [{ kind: 'domeDown', r: 1.5 }, cyl(1.5, 2), dome(1.5)],
  gobelet: [{ kind: 'frustum', r: 1.5, r2: 2.5, h: 4 }],
};
export const GUITARE_SET = {
  goal1: ['tour', 'bouchee', 'maisonnette'],
  goal2: ['donjon', 'pot'],
  cases: ['pion', 'sablier', 'lanterne'],
};
// place 4: the window's pieces, carved blocks, the predictions, the new tower, the box, Théo's cup, the copy
export const VITRINE_SET = {
  tour: { cyl: [2, 10], cone: [2, 3] },
  bouchee: { cyl: [1.5, 2], dome: 1.5 },
  pot: { cyl: [4, 6], cone: [4, 6] },
  bloc: { pave: [8, 8, 3], domes: 4, r: 1.5 },
  cases: ['pion', 'lanterne', 'dragee'],
  newTower: { k: 56, r: 2, cone: 3, h: 13 },
  coffret: { box: [9, 6, 3], n: 6, r: 1.5 },
  coupelle: { cyl: [5, 3], cone: [5, 3], wrong: 100 },
  copy: { out: [5, 8], hole: [4, 7] },
};

const STORY0 = {
  title: 'La chocolaterie',
  // the pieces the places cut, stack and pour (segments bottom first, in cm)
  pieces: PIECES,
  subtitle: 'Une semaine de stage chez une chocolatière',
  lead: '🍫 La chocolaterie',
  hello:
    'Inès fait son stage de 3e chez Mme Roux, chocolatière, et Zéro l’accompagne. La vitrine de printemps se prépare : tout se moule !',
  // ── l’accroche: ONE real problem, answered by instinct, proved at the end ──
  hook: {
    ask: `Dans la vitrine, une grande boule en chocolat de ${HOOK.big} cm de diamètre. Mme Roux la fait fondre pour mouler des truffes en boule de ${HOOK.small} cm de diamètre. Combien de truffes obtient-elle ?`,
    answers: [
      ['trois', '3 truffes'],
      ['neuf', '9 truffes'],
      ['vingt-sept', '27 truffes'],
    ],
    after: 'Réponse notée. On la prouvera ensemble à la fin du stage. En route pour l’atelier !',
    right: 'vingt-sept',
    key: K.boule,
    proved: 'Le rayon est divisé par $3$ : le volume est divisé par $3^3 = 27$.',
    closeSay: 'Dernière étape : la grande boule et les truffes, comme au brevet. Tu as tout pour conclure.',
    problem: {
      ask: 'Une grande boule en chocolat de 9 cm de diamètre est fondue pour mouler des truffes en boule de 3 cm de diamètre. 1) Calcule le volume exact de la grande boule. 2) Calcule le volume exact d’une truffe. 3) Combien de truffes Mme Roux obtient-elle ?',
      lines: [
        'Grande boule : $r =$ [[4,5]] cm, $V = \\frac{4}{3} \\times \\pi \\times 4{,}5^3 =$ [[121,5]] $\\pi$ cm³',
        'Une truffe : $r = 1{,}5$ cm, $V =$ [[4,5]] $\\pi$ cm³',
        '$121{,}5\\pi \\div 4{,}5\\pi$ : Mme Roux obtient [[27 truffes|9 truffes|3 truffes]].',
      ],
    },
  },
  // ── the check-up: what the lesson stands on, the easy questions first; never evidence. None of its lessons is built
  //    yet: their names alone ──
  check: {
    title: 'Le check-up',
    intro: 'Avant l’atelier, un check-up : des cubes, et les volumes déjà connus.',
    topics: {
      cube: { name: 'Écrire un produit répété avec une puissance' },
      pave: { name: 'Volume du cube, du pavé et du prisme droit' },
      cylindre: { name: 'Aire du disque et volume du cylindre' },
      cone: { name: 'Volume d’une pyramide et d’un cône' },
    },
    questions: [
      {
        topic: 'cube',
        q: '$2^3$ vaut…',
        right: '$8$',
        wrong: [
          ['$6$', '$6$, c’est $2 \\times 3$.'],
          ['$9$', '$9$, c’est $3^2$.'],
        ],
      },
      {
        topic: 'cube',
        q: '$4^3$ vaut…',
        right: '$64$',
        wrong: [
          ['$12$', '$12$, c’est $4 \\times 3$.'],
          ['$16$', '$16$, c’est $4^2$ : il manque un facteur 4.'],
        ],
      },
      {
        topic: 'pave',
        q: 'Un pavé droit de 5 cm, 4 cm et 2 cm a pour volume…',
        right: '$40$ cm³',
        wrong: [
          ['$11$ cm³', '$11$, c’est $5 + 4 + 2$ : un volume multiplie les longueurs.'],
          ['$20$ cm³', '$20$, c’est $5 \\times 4$ : il manque la hauteur.'],
        ],
      },
      {
        topic: 'cylindre',
        q: 'Un cylindre de rayon 2 cm et de hauteur 5 cm a pour volume exact…',
        right: '$20\\pi$ cm³',
        wrong: [
          ['$10\\pi$ cm³', 'Le rayon n’a pas été élevé au carré.'],
          ['$40\\pi$ cm³', '$40\\pi$, c’est avec le diamètre, pas le rayon.'],
        ],
      },
      {
        topic: 'cone',
        q: 'Un cône a la même base et la même hauteur qu’un cylindre de $45\\pi$ cm³. Son volume est…',
        right: '$15\\pi$ cm³',
        wrong: [
          ['$22{,}5\\pi$ cm³', 'Le cône n’est pas la moitié du cylindre.'],
          ['$135\\pi$ cm³', 'Le cône tient dans le cylindre : son volume est plus petit.'],
        ],
      },
    ],
  },
  // ── the places, in order; `key`: the window each one opens; `module`: the pack's module it completes ──
  places: [
    {
      id: 'moules',
      name: 'Les moules',
      icon: '🫙',
      key: K.boule,
      module: 1,
      set: {
        ...MOULES_SET,
        dire1: [
          r('Avec le cône, qui en prend un tiers, il le remplit juste'),
          w(
            'Parce qu’il a la même hauteur que le cylindre',
            'Le cône a aussi cette hauteur, et il n’en remplit qu’un tiers.',
          ),
          w(
            'Parce qu’une boule est ronde',
            'Le cône est rond aussi : c’est le versement qui a montré la part du dôme.',
          ),
        ],
        dire2: [
          r('Il est multiplié par 8, car $2^3 = 8$'),
          w('Il est multiplié par 2', 'Deux truffes fondues ne remplissent pas la grande boule.', 'carre'),
          w('Il est multiplié par 4', 'Quatre truffes fondues n’en remplissent que la moitié.', 'carre'),
        ],
        theoList: [
          r('Il a mis le rayon au carré au lieu du cube'),
          w('Il a pris le diamètre', 'Le diamètre vaut 3 cm : Théo a bien écrit 1,5.', 'diametre'),
          w('Il a oublié $\\frac{4}{3}$', '$\\frac{4}{3}$ est bien dans sa ligne.', 'carre'),
        ],
        copy: {
          ask: 'Pour la vitrine, Mme Roux moule une boule de chocolat de 15 cm de diamètre. 1) Donne son rayon. 2) Calcule son volume exact. 3) Elle la coupe en deux dômes égaux : quel est le volume exact d’un dôme ?',
          lines: [
            'Le rayon mesure [[7,5]] cm.',
            '$V = \\frac{4}{3} \\times \\pi \\times 7{,}5^3$, soit $V =$ [[562,5]] $\\pi$ cm³.',
            'Un dôme est [[la moitié|le tiers|le double]] de la boule : [[281,25]] $\\pi$ cm³.',
          ],
        },
      },
    },
    {
      id: 'temperage',
      name: 'La tempéreuse',
      icon: '🌡️',
      key: K.exacte,
      module: 2,
      set: {
        ...TEMPERAGE_SET,
        dire1: [
          r('Chaque arrondi fait une petite erreur, et les erreurs s’ajoutent'),
          w(
            'Parce que la calculatrice n’a pas de touche $\\pi$',
            'Elle en a une : c’est elle qui donne la valeur approchée.',
            'pi-arrondi',
          ),
          w('Pour que le nombre soit plus grand', '$36\\pi$ et $113{,}1$ désignent presque le même volume.'),
        ],
        dire2: [
          r('$36\\pi$ cm³'),
          w(
            '$113{,}1$ cm³',
            '$113{,}1$ s’arrête au dixième : la calculatrice affiche $113{,}097\\ldots$',
            'arrondi-tot',
          ),
          w('Les deux', 'Ces deux nombres ne sont pas égaux : l’un est un arrondi.', 'arrondi-tot'),
        ],
        theoList: [
          r('Il a remplacé $\\pi$ par $3{,}14$ trop tôt : au dixième, c’est la touche $\\pi$ qu’il faut'),
          w('Il fallait multiplier par 3', 'Avec 3, l’écart au niveau est encore plus grand.', 'pi-arrondi'),
          w('C’est juste', 'Sous la loupe, son repère est sous le niveau.', 'pi-arrondi'),
        ],
        copy: {
          ask: 'Mme Roux moule une boîte de 6 truffes de rayon 1,5 cm. 1) Donne le volume exact d’une truffe, puis des six. 2) Donne le volume des six truffes arrondi au cm³. 3) Inès arrondit d’abord chaque truffe à 14 cm³. Trouve-t-elle le même résultat ?',
          lines: [
            'Une truffe : $V = \\frac{4}{3} \\times \\pi \\times 1{,}5^3 =$ [[4,5]] $\\pi$ cm³.',
            'Six truffes : $6 \\times 4{,}5\\pi =$ [[27]] $\\pi$ cm³, soit environ [[85]] cm³.',
            'Inès trouve $6 \\times 14 =$ [[84]] cm³ : ce [[n’est pas le même|est le même]] résultat, car elle a arrondi trop tôt.',
          ],
        },
      },
    },
    {
      id: 'guitare',
      name: 'La guitare',
      icon: '🔪',
      key: K.decomposer,
      module: 3,
      set: {
        ...GUITARE_SET,
        dire1: [
          r('Deux disques de même rayon, face à face, et un côté droit'),
          w('Un disque et une pointe', 'Ce sont les faces d’un cône.', 'faces'),
          w('Un disque sous un dôme', 'C’est une demi-boule.', 'faces'),
        ],
        dire2: [
          r('À une jonction, là où la forme du côté change'),
          w(
            'Toujours au milieu de la hauteur',
            'Au milieu de la tour, le fil coupe le cylindre : la pointe reste collée à un morceau de cylindre.',
            'faces',
          ),
          w('Le plus bas possible', 'Le morceau du haut garde alors deux solides collés.', 'faces'),
        ],
        theoList: [
          r('Le chapeau n’est qu’une moitié de boule : il est posé sur un disque'),
          w('Ce n’est pas un cylindre, c’est un pavé', 'Ses faces du haut et du bas sont des disques.', 'faces'),
          w('Il manque une troisième pièce', 'La bouchée n’a qu’une jonction.', 'demi'),
        ],
        copy: {
          ask: 'La pièce centrale de la vitrine est le donjon : un socle à six faces rectangulaires, une tour dont les deux bouts sont des disques de rayon 2 cm, et un toit pointu posé sur le disque du haut. 1) En combien de solides se décompose-t-il ? 2) Nomme chaque solide. 3) Quel est le rayon du toit ? Justifie.',
          lines: [
            'Le donjon se décompose en [[3]] solides.',
            'Le socle est un [[pavé droit|cylindre|cône]], la tour un [[cylindre|cône|pavé droit]].',
            'Le toit est [[un cône|une pyramide|une demi-boule]] de rayon [[2]] cm, car il est posé sur le disque du haut de la tour.',
          ],
        },
      },
    },
    {
      id: 'vitrine',
      name: 'La vitrine',
      icon: '🪟',
      key: K.assemblage,
      module: 4,
      set: {
        ...VITRINE_SET,
        dire1: [
          r('Le creux n’est pas en chocolat : on l’enlève du cylindre'),
          w(
            'Parce que le cône est plus petit que le cylindre',
            'Le cône de la tour est aussi plus petit, et on l’a ajouté.',
            'creux-ajoute',
          ),
          w(
            'On retranche toujours le deuxième volume',
            'Dans la bouchée, le dôme est le deuxième, et il s’ajoute.',
            'creux-ajoute',
          ),
        ],
        dire2: [
          r('Non : 192 n’est pas un nombre de $\\pi$ ; on garde $192 - 9\\pi$, puis on calcule'),
          w('Oui, car $192 - 9 = 183$', '$9\\pi$, c’est neuf fois $\\pi$ : bien plus que 9.', 'pi-partout'),
          w(
            'Oui, on met $\\pi$ partout',
            'Le pavé n’a pas de disque : $8 \\times 8 \\times 3$ n’a pas de $\\pi$.',
            'pi-partout',
          ),
        ],
        theoList: [
          r('Il a ajouté le creux au lieu de le retrancher'),
          w('Il a oublié le tiers du cône', '$25\\pi$ est bien le tiers de $75\\pi$.', 'creux-ajoute'),
          w('Rien', 'Le moule de la coupelle déborde avec $100\\pi$.', 'creux-ajoute'),
        ],
        copy: {
          ask: 'Pour la fin du stage, Mme Roux offre à Inès un pot à crayons en chocolat : un cylindre de rayon 5 cm et de hauteur 8 cm, creusé d’un cylindre de rayon 4 cm et de hauteur 7 cm. 1) Justifie le calcul. 2) Calcule le volume exact de chocolat. 3) Arrondis-le au cm³.',
          lines: [
            'Le creux n’est pas en chocolat : on [[retranche|ajoute]] son volume.',
            'Cylindre : [[200]] $\\pi$ cm³ ; creux : [[112]] $\\pi$ cm³.',
            'Chocolat : [[88]] $\\pi$ cm³, soit environ [[276]] cm³.',
          ],
        },
      },
    },
  ],
  // ── the windows: what he has just lived, stated (A7), in the order of the keys ──
  windows: {
    [K.boule]: {
      icon: '🍫',
      title: 'Le volume d’une boule',
      idea: 'Un cône et un dôme de rayon $r$ remplissent juste le cylindre de rayon $r$ et de hauteur $r$ : le dôme en prend les deux tiers, une boule les quatre tiers.',
      formula: 'V = \\dfrac{4}{3} \\times \\pi \\times r^3',
      method: [
        'Je cherche le rayon : la moitié du diamètre.',
        'Je calcule $\\frac{4}{3} \\times r^3$ et je garde $\\pi$.',
        'Un dôme est une demi-boule : la moitié du volume.',
      ],
      trap: 'Prendre le diamètre pour le rayon : avec 3 au lieu de 1,5, le volume est huit fois trop grand.',
      exam: {
        ask: 'Calculer le volume exact d’une truffe de 3 cm de diamètre.',
        answer: ['Le rayon mesure 1,5 cm.', '$V = \\frac{4}{3} \\times \\pi \\times 1{,}5^3 = 4{,}5\\pi$ cm³.'],
      },
      short: '$\\frac{4}{3} \\times \\pi \\times r^3$',
      lab: { kind: 'boule', first: 1.5 },
    },
    [K.exacte]: {
      icon: '🌡️',
      title: 'Valeur exacte, valeur approchée',
      idea: 'La valeur exacte d’un volume rond garde $\\pi$. La valeur approchée vient à la fin, avec la touche $\\pi$, et s’écrit avec $\\approx$.',
      formula: '36\\pi \\approx 113{,}1 \\text{ cm}^3',
      method: [
        'Je calcule tout le reste et je l’écris devant $\\pi$.',
        'J’ajoute ou je multiplie les valeurs exactes.',
        'J’arrondis une seule fois, à la fin.',
      ],
      trap: 'Arrondir chaque truffe d’abord : $8 \\times 14 = 112$, alors que $36\\pi \\approx 113{,}1$.',
      exam: {
        ask: 'Donner le volume de huit truffes de $4{,}5\\pi$ cm³, exact puis au cm³.',
        answer: ['$8 \\times 4{,}5\\pi = 36\\pi$ cm³.', '$36\\pi \\approx 113$ cm³.'],
      },
      short: 'garder $\\pi$, arrondir à la fin',
      lab: { kind: 'exacte', first: 24 },
    },
    [K.decomposer]: {
      icon: '🔪',
      title: 'Décomposer en solides connus',
      idea: 'Une pièce se coupe aux jonctions, là où la forme du côté change. Chaque morceau est un solide connu : cylindre, cône, boule, demi-boule, pavé droit, pyramide.',
      formula: '\\text{bouchée} = \\text{cylindre} + \\text{demi-boule}',
      method: [
        'Je cherche les jonctions de la pièce.',
        'Je nomme chaque morceau par ses faces.',
        'Un creux est aussi un solide connu, retiré.',
      ],
      trap: 'Le gobelet a deux disques de rayons différents : ce n’est pas un cylindre.',
      exam: {
        ask: 'Une bouchée : un cylindre surmonté d’un chapeau de même rayon. Nommer ses solides.',
        answer: ['Deux disques face à face : un cylindre.', 'Un dôme posé sur un disque : une demi-boule.'],
      },
      short: 'couper aux jonctions',
      lab: { kind: 'decomposer', first: 'tour' },
    },
    [K.assemblage]: {
      icon: '🪟',
      title: 'Assembler, évider',
      idea: 'Le volume d’un assemblage de parties pleines est la somme de leurs volumes. Un creux, lui, se retranche du solide plein.',
      formula: '96\\pi - 32\\pi = 64\\pi',
      method: [
        'Je calcule chaque volume en valeur exacte.',
        'Plein sur plein : j’ajoute. Un creux : je retranche.',
        'J’arrondis une seule fois, à la fin.',
      ],
      trap: 'L’air autour des truffes d’un coffret est aussi une différence : la boîte, moins les truffes.',
      exam: {
        ask: 'Un cylindre de $96\\pi$ cm³ est creusé d’un cône de $32\\pi$ cm³. Volume de chocolat ?',
        answer: ['Le creux se retranche : $96\\pi - 32\\pi = 64\\pi$ cm³.', '$64\\pi \\approx 201$ cm³.'],
      },
      short: 'plein : $+$ ; creux : $-$',
      lab: { kind: 'assemblage', first: 'tour' },
    },
  },
  // ── the mistake families (A8) ──
  families: {
    diametre: { name: 'Le diamètre pris pour le rayon' },
    carre: { name: 'Le rayon au carré au lieu du cube' },
    demi: { name: 'Une demi-boule prise pour une boule, ou l’inverse' },
    'arrondi-tot': { name: 'Arrondir avant la fin du calcul' },
    'pi-arrondi': { name: '$\\pi$ remplacé trop tôt par $3{,}14$ ou par 3' },
    'pi-partout': { name: 'Un $\\pi$ écrit dans un volume sans disque' },
    faces: { name: 'Un solide nommé d’après de mauvaises faces' },
    'creux-ajoute': { name: 'Le volume d’un creux ajouté' },
    air: { name: 'Ajouter ce qui est dans une boîte au lieu de le retrancher' },
  },
  // ── the last round: on the road, the sort, the opening problem written ──
  rush: {
    title: 'La dernière épreuve',
    intro: 'Cinq questions sur la route, quatre pièces à trier, puis la grande boule.',
    questions: [
      {
        key: K.boule,
        q: 'Une truffe de rayon 1,5 cm a pour volume exact…',
        right: '$4{,}5\\pi$ cm³',
        wrong: [
          ['$3\\pi$ cm³', 'Le rayon a été mis au carré, pas au cube.'],
          ['$3{,}375\\pi$ cm³', 'C’est $1{,}5^3$ : il manque $\\frac{4}{3}$.'],
        ],
      },
      {
        key: K.boule,
        q: 'Un dôme de rayon 1,5 cm a pour volume exact…',
        right: '$2{,}25\\pi$ cm³',
        wrong: [
          ['$4{,}5\\pi$ cm³', 'C’est la boule entière : un dôme en est la moitié.'],
          ['$1{,}125\\pi$ cm³', 'C’est le quart de la boule, pas la moitié.'],
        ],
      },
      {
        key: K.exacte,
        q: '$50\\pi$ cm³ arrondi au cm³ donne…',
        right: '$157$ cm³',
        wrong: [
          ['$150$ cm³', '$\\pi$ a été remplacé par 3.'],
          ['$158$ cm³', '$50\\pi = 157{,}07\\ldots$ : le chiffre des dixièmes est 0.'],
        ],
      },
      {
        key: K.assemblage,
        q: 'Un cylindre de $96\\pi$ cm³ creusé d’un cône de $32\\pi$ cm³ contient…',
        right: '$64\\pi$ cm³',
        wrong: [
          ['$128\\pi$ cm³', 'Le creux a été ajouté au lieu d’être retranché.'],
          ['$3\\pi$ cm³', 'C’est un quotient : un creux se retranche.'],
        ],
      },
      {
        key: K.boule,
        q: 'Une boule de diamètre 9 cm a pour volume exact…',
        right: '$121{,}5\\pi$ cm³',
        wrong: [
          ['$27\\pi$ cm³', 'Le rayon a été mis au carré, pas au cube.'],
          ['$91{,}125\\pi$ cm³', 'C’est $4{,}5^3$ : il manque $\\frac{4}{3}$.'],
        ],
      },
    ],
    // four pieces, two trays: add or take away — each choice a reason (never a bare verdict)
    sort: [
      {
        key: K.assemblage,
        text: '🍫 La tour : un cône posé sur un cylindre',
        choices: [r('on ajoute'), w('on retranche', 'Le cône est en chocolat, posé dessus.', 'creux-ajoute')],
      },
      {
        key: K.assemblage,
        text: '🍫 Le pot à pralines : un cylindre creusé d’un cône',
        choices: [r('on retranche'), w('on ajoute', 'Le creux n’est pas en chocolat.', 'creux-ajoute')],
      },
      {
        key: K.assemblage,
        text: '🍫 L’air du coffret, autour des six truffes',
        choices: [r('on retranche'), w('on ajoute', 'L’air, c’est la boîte sans les truffes.', 'air')],
      },
      {
        key: K.assemblage,
        text: '🍫 La bouchée : un dôme posé sur un cylindre',
        choices: [r('on ajoute'), w('on retranche', 'Le dôme est en chocolat, posé dessus.', 'creux-ajoute')],
      },
    ],
  },
  // ── the places' fixed sentences (each one is a line of the voice; a function is built on HIS numbers: text only) ──
  talk: {
    moules: {
      hello: 'Voici la salle des moules. Chaque pièce de la vitrine se moule : combien de chocolat prend-elle ?',
      table:
        'Trois moules de rayon $r$, hauts de $r$ : cône, dôme, cylindre. Le cylindre contient $\\pi r^2 \\times r = \\pi r^3$.',
      goalCone: 'Le dôme et le cône',
      goalBall: 'Deux dômes, une boule',
      roux: 'Mme Roux : « Je voudrais savoir quelle part du cylindre prend le dôme, sans pichet gradué. »',
      ladle: 'Elle remplit le cône et le dôme à ras bord.',
      pourQ: 'Verse le cône dans le cylindre : glisse son moule au-dessus.',
      pourHow: 'Glisse le moule, ou clique dessus.',
      coneIn: 'Le cône s’arrête au tiers de la hauteur : un cône, c’est le tiers de son cylindre.',
      domeFirst: 'Le dôme s’arrête aux deux tiers. Verse le cône par-dessus.',
      pourDomeQ: 'Verse maintenant le dôme par-dessus.',
      pourConeQ: 'Verse maintenant le cône par-dessus.',
      full: 'Plop ! Le cône et le dôme remplissent juste le cylindre.',
      fracQ: 'Quelle fraction du cylindre le dôme remplit-il ?',
      fracSmall: 'tape une fraction : le numérateur en haut, le dénominateur en bas',
      fracHalf: 'À la moitié, le niveau serait sous celui que le dôme a rempli.',
      fracThird: '$\\frac{1}{3}$, c’est ce que le cône a rempli : le dôme est monté au-dessus.',
      fracOther: (a, b, up) =>
        `À $\\frac{${a}}{${b}}$ du cylindre, ton niveau serait ${up ? 'au-dessus' : 'au-dessous'} de celui du dôme.`,
      domeOk: 'Le dôme remplit les deux tiers du cylindre.',
      empty: 'Mme Roux vide le cylindre dans la casserole. Le deuxième cylindre descend de l’étagère.',
      malo: 'Malo apporte un deuxième dôme, plein : « Les truffes sont moulées en deux moitiés que l’on soude. »',
      joinQ: 'Pose un dôme sur l’autre pour faire une boule.',
      joinHow: 'Glisse un dôme sur l’autre, ou clique dessus.',
      joined: 'Les deux moitiés sont soudées : une boule ! Et une boule, quelle part du cylindre ?',
      ballQ: 'Verse la boule dans le premier cylindre.',
      ballIn:
        'Le premier cylindre est plein à ras bord, et le reste coule dans le deuxième, jusqu’à son premier tiers.',
      ballFracQ: 'Quelle fraction d’un cylindre la boule remplit-elle ?',
      ball23: 'Avec $\\frac{2}{3}$, le premier cylindre ne serait pas plein : il déborde.',
      ballOne: 'Le deuxième cylindre a reçu du chocolat : la boule en contient plus qu’un.',
      ballOk: 'Un cylindre entier et un tiers d’un autre : quatre tiers.',
      formula: 'Le volume d’une boule de rayon $r$ : $V = \\frac{4}{3} \\times \\pi \\times r^3$.',
      dire1Q: 'Pourquoi le dôme prend-il les deux tiers du cylindre ?',
      named1: 'Oui : avec le cône, qui en prend un tiers, il le remplit juste.',
      eight: 'Huit truffes de rayon 1,5 cm, fondues, remplissent le moule d’une boule de rayon 3 cm.',
      dire2Q: 'Le rayon a doublé : que devient le volume ?',
      named2: 'Regarde : les huit truffes fondues remplissent juste la grande boule. $2^3 = 8$.',
      predict: 'La vitrine attend de grandes boules. Annonce leur volume AVANT que le chocolat coule.',
      estimateQ: 'La sphère de la vitrine a un rayon de 10,5 cm. À vue d’œil, son volume…',
      estimate: [
        ['plus', 'plus de $1\\,000\\pi$ cm³'],
        ['moins', 'moins de $1\\,000\\pi$ cm³'],
      ],
      predictQ: (what) => `${what}. Son volume s’écrit $\\ldots \\times \\pi$ cm³ : quel nombre devant $\\pi$ ?`,
      predictSmall: 'tape le nombre devant π',
      predNo: (v) =>
        `Tu as annoncé $${tx(v)}\\pi$ : regarde ta colonne à côté de la coulée, puis une autre boule arrive.`,
      predDiam:
        '27 cm est le diamètre : la boule que tu as calculée est huit fois plus grosse. Une autre boule arrive.',
      predOk: 'Ta colonne et la coulée s’arrêtent au même niveau : bien vu !',
      reverse: 'Une truffe contient $4{,}5\\pi$ cm³.',
      reverseQ: 'Quel est son diamètre ?',
      reverseSmall: 'tape le diamètre, en cm',
      reverseOver: (d) => `Un moule de ${his(d)} cm de diamètre déborde : il est trop petit.`,
      reverseUnder: (d) => `Un moule de ${his(d)} cm de diamètre reste en partie vide : il est trop grand.`,
      reverseOk: '$r^3 = 3{,}375$, donc $r = 1{,}5$ cm : le moule de 3 cm de diamètre est plein à ras bord.',
      dome: 'Le chapeau d’une bouchée est un dôme de rayon 1,5 cm.',
      domeQ: 'Son volume s’écrit $\\ldots \\times \\pi$ cm³ : quel nombre devant $\\pi$ ?',
      domeSmall: 'tape le nombre devant π',
      domeTwo: '$4{,}5\\pi$ remplirait deux dômes : le moule du chapeau déborde d’autant qu’il contient.',
      domeNo: (v, over) => `Avec $${tx(v)}\\pi$, le moule du chapeau ${over ? 'déborde' : 'n’est pas plein'}.`,
      domeHalf: 'Un dôme est la moitié d’une boule : $2{,}25\\pi$ cm³.',
      theo: 'Théo écrit : « $V = \\frac{4}{3} \\times \\pi \\times 1{,}5^2 = 3\\pi$ ».',
      theoQ: 'Qu’a-t-il fait ?',
      theoOk: 'Oui : le rayon au carré, au lieu du cube.',
      theoFixQ: 'Corrige Théo : le volume de la truffe, quel nombre devant $\\pi$ ?',
      theoFixSmall: 'tape le nombre devant π',
      theoFixNo: (v) => `Avec $${tx(v)}\\pi$, le moule de la truffe ${v > 4.5 ? 'déborde' : 'n’est pas plein'}.`,
      theoFixOk: '$\\frac{4}{3} \\times \\pi \\times 1{,}5^3 = 4{,}5\\pi$ : le moule est plein à ras bord.',
      copy: 'Dernière étape des moules : la grande boule de la vitrine, comme au brevet.',
    },
    temperage: {
      hello: 'Voici la tempéreuse : un grand tube gradué en cm³, son robinet, et une loupe.',
      goalLabel: 'L’étiquette au cm³ près',
      goalBatch: 'La fournée de huit truffes',
      roux: 'Mme Roux : « La machine ne connaît pas $\\pi$. Sur l’étiquette, il me faut un nombre de cm³. »',
      coneMould: 'Le moule du cône : rayon 4 cm, hauteur 4,5 cm.',
      exactQ: 'Sa valeur exacte s’écrit $\\ldots \\times \\pi$ cm³ : quel nombre devant $\\pi$ ?',
      exactSmall: 'tape le nombre devant π',
      exactCone72: '$72\\pi$ : tu as oublié le tiers du cône. Le chocolat du moule ne correspond pas.',
      exactNo: (v) => `L’étiquette $${tx(v)}\\pi$ ne correspond pas au chocolat du moule.`,
      melted: 'Le moule fond dans le tube : le chocolat s’arrête entre deux graduations.',
      unitQ: 'Glisse le repère à la graduation la plus proche du niveau : au cm³ près.',
      unitHow: 'Glisse le repère le long du tube, ou tape sa graduation.',
      clipField: 'repère',
      clipNo: (v, up) =>
        `Ton repère à ${his(v)} est à plus d’une demi-graduation du niveau, ${up ? 'au-dessus' : 'au-dessous'}.`,
      unitOk: 'Le repère est à la graduation la plus proche : au cm³ près.',
      loupe: 'Pose la loupe sur le tube. Un clic dessus la fait passer à × 100 : les dixièmes.',
      loupeHow: 'Glisse la loupe sur le tube, ou clique dessus.',
      tenthQ: 'Sous la loupe × 100, glisse le repère au dixième le plus proche.',
      tenthNo: (v, up) =>
        `Ton repère à ${his(v)} est ${up ? 'au-dessus' : 'au-dessous'} du niveau, à plus d’un demi-dixième.`,
      tenthOk: 'Au dixième près : le repère touche presque le niveau.',
      cylMould: 'Le moule suivant : un cylindre de rayon 5 cm et de hauteur 2 cm.',
      ines: 'Inès a écrit dans le carnet : « une truffe $\\approx 14$ cm³, huit truffes $\\approx 8 \\times 14 = 112$ cm³ ».',
      roux2: 'Mme Roux : « Vérifie avant que je lance la fournée. »',
      dropQ: 'Verse les huit truffes dans le tube, une par une.',
      dropHow: 'Glisse une truffe sur le tube, ou clique dessus.',
      gap: 'Sous la loupe : le chocolat dépasse le trait d’Inès. Huit arrondis, huit petites pertes.',
      batchQ: 'La fournée : sa valeur exacte, quel nombre devant $\\pi$ ?',
      batchNo: (v) => `L’étiquette $${tx(v)}\\pi$ ne correspond pas aux huit truffes du tube.`,
      batchUnitQ: 'Et sur l’étiquette, arrondi à la fin, au cm³ ?',
      batchUnitSmall: 'tape le nombre de cm³',
      batch112: '112, c’est huit truffes déjà arrondies : le niveau est au-dessus.',
      batch1128: 'Arrondies au dixième, les huit truffes perdent encore un peu : ton repère est sous le niveau.',
      batchUnitNo: (v, up) => `${his(v)} cm³ : ton repère serait ${up ? 'au-dessus' : 'au-dessous'} du niveau.`,
      batchOk: '$36\\pi \\approx 113$ cm³ : l’arrondi est fait une seule fois, à la fin.',
      dire1Q: 'Pourquoi garder $\\pi$ jusqu’au bout ?',
      named1: 'Oui : arrondir à la fin, une seule fois.',
      dire2Q: '$36\\pi$ cm³ et $113{,}1$ cm³ : lequel est la valeur exacte ?',
      named2: 'Oui : $36\\pi$ est exact, $113{,}1$ en est une valeur approchée.',
      predict:
        'D’autres moules arrivent. Pose le repère où tu crois que le niveau s’arrêtera, puis annonce l’étiquette.',
      guessQ: (what) => `${what}. Glisse le repère là où tu crois que le chocolat s’arrêtera.`,
      predictQ: (k, d) => `$${tx(k)}\\pi$ cm³ ${d ? 'au dixième' : 'au cm³'} : quel nombre sur l’étiquette ?`,
      predictSmall: 'tape le nombre de cm³',
      predNo: (v) => `Ton étiquette dit ${his(v)} : regarde la loupe, puis un autre moule arrive.`,
      predOk: 'Ton étiquette tombe juste : bien vu !',
      reverse: 'L’écran de la machine affiche $100{,}530\\ldots$ cm³.',
      reverseQ: 'Quel est le volume exact ? Le nombre devant $\\pi$.',
      reverseSmall: 'tape le nombre devant π',
      reverseNo: (v) => `Ton trait $${tx(v)}\\pi$ ne tombe pas sur le niveau.`,
      reverseOk: '$32\\pi = 100{,}530\\ldots$ : ton trait tombe sur le niveau.',
      pave: 'Un moule de carrés de chocolat : un pavé de 5 cm sur 4 cm sur 3 cm.',
      paveQ: 'Sa valeur exacte, en cm³ ?',
      paveSmall: 'tape le nombre de cm³',
      pavePi:
        'Un pavé n’a pas de disque : son volume n’a pas de $\\pi$. Ton trait est bien plus haut que son chocolat.',
      paveNo: (v) => `Avec ${his(v)} cm³, le tube ne s’arrête pas au niveau du moule.`,
      paveOk: 'Le pavé : $5 \\times 4 \\times 3 = 60$ cm³, sans $\\pi$.',
      theo: 'Théo écrit : « $50\\pi \\approx 50 \\times 3{,}14 = 157{,}0$ ».',
      theoQ: 'Qu’en dis-tu ?',
      theoOk: 'Oui : avec $3{,}14$, son repère tombe sous le niveau.',
      theoFixQ: '$50\\pi$ au dixième, avec la touche $\\pi$ ?',
      theoFixNo: (v, up) => `${his(v)} : sous la loupe, ton repère est ${up ? 'au-dessus' : 'au-dessous'} du niveau.`,
      copy: 'Dernière étape de la tempéreuse : une boîte de six truffes, comme au brevet.',
    },
    guitare: {
      hello: 'Voici la guitare du chocolatier : un fil tendu sur un cadre, et l’étagère des moules.',
      goalCut: 'Couper à la jonction',
      goalThree: 'Trois pièces, et un creux',
      malo: 'Malo : « Mme Roux veut refaire ces pièces : il faut savoir quels moules utiliser. »',
      piece: (name) => `Sur le plateau : ${name}.`,
      wireQ: 'Glisse le fil le long de la pièce, puis coupe.',
      wireHow: 'Glisse le fil, ou clique à la hauteur voulue, puis « Couper ».',
      cutBtn: 'Couper',
      inside: 'Ce morceau garde deux formes collées : un côté droit, puis une pointe. Il ne tient dans aucun moule.',
      insideAny: 'Le fil est passé au milieu d’un solide : le morceau du haut garde deux formes collées.',
      rejoin: 'Les deux morceaux se recollent. Cherche où la forme du côté change.',
      sortQ: 'Range chaque morceau dans son moule de l’étagère.',
      sortHow: 'Glisse un morceau sur un moule, ou clique dessus.',
      coneInCyl: 'Le cône laisse du vide : sa base est un disque, mais son côté finit en pointe.',
      misfit: (name) => `Ce morceau ne remplit pas le moule ${name} : ses faces ne sont pas les mêmes.`,
      fits: (name) => `Il tombe à ras bord : c’est un ${name}.`,
      again: 'Il reste un morceau de deux solides : coupe encore.',
      next: 'Toutes les parties sont dans leur moule. Pièce suivante !',
      pot: 'Le pot à pralines : un cylindre creusé d’un cône, dessiné en pointillés.',
      liftQ: 'Le fil ne coupe pas un creux. Sors la partie en pointillés et range-la.',
      liftHow: 'Glisse le creux hors du pot, ou clique dessus.',
      potOk: 'Le pot, c’est un cylindre, moins un cône.',
      dire1Q: 'Comment reconnaît-on un cylindre ?',
      named1: 'Oui : deux disques de même rayon, face à face.',
      dire2Q: 'Où passe le fil pour bien couper ?',
      named2: 'Oui : à une jonction, là où la forme change.',
      predict: 'Avant de couper, nomme les parties : pose un moule de l’étagère sur chaque partie de la pièce.',
      predictQ: (name) => `${name} : pose un moule sur chaque partie.`,
      predictHow: 'Glisse un moule de l’étagère sur une partie, ou clique sur le moule puis sur la partie.',
      predictGo: 'Couper',
      predOk: 'Tes moules sont les bons : chaque partie tombe à ras bord.',
      predNo: (n) => `${n} de tes moules ne vont pas : regarde où tombent les parties, puis une autre pièce arrive.`,
      predMissing: 'Pose un moule sur chaque partie avant de couper.',
      reverse: 'Mme Roux a démoulé un cylindre de rayon 1,5 cm et deux demi-boules de même rayon.',
      reverseQ: 'Assemble la pièce : pose une demi-boule en haut, l’autre en bas.',
      reverseHow: 'Glisse une demi-boule contre un disque du cylindre, ou clique dessus.',
      reverseOk: 'C’est la dragée : une demi-boule, un cylindre, une demi-boule.',
      trap: 'Le gobelet : deux disques, un côté droit penché.',
      trapQ: 'Range le gobelet dans son moule.',
      trapHow: 'Glisse le gobelet sur un moule, ou clique dessus.',
      trapCyl: 'Ses deux disques n’ont pas le même rayon : ce n’est pas un cylindre. Il laisse du vide tout autour.',
      trapOther: 'Le gobelet ne tient pas dans ce moule non plus.',
      trapOk: 'Mme Roux : « Celui-là, c’est un grand cône dont on a coupé la pointe. »',
      theo: 'Théo écrit : « La bouchée : un cylindre et une boule. »',
      theoQ: 'Qu’a-t-il confondu ?',
      theoOk: 'Oui : le chapeau est une demi-boule.',
      theoDropQ: 'Range le chapeau de la bouchée dans son moule.',
      copy: 'Dernière étape de la guitare : le donjon, comme au brevet.',
    },
    vitrine: {
      hello: 'Voici la boutique et sa vitrine vide. Pour chaque pièce, Mme Roux a fait un moule sur mesure.',
      goalStack: 'Empiler',
      goalCarve: 'Creuser',
      roux: 'Mme Roux : « Pour chaque pièce de la vitrine, il me faut son volume total. »',
      tour: 'La tour : un cylindre de $40\\pi$ cm³ et un cône de $4\\pi$ cm³.',
      stackQ: 'Pose le cône sur le cylindre.',
      stackHow: 'Glisse le cône sur le disque du haut, ou clique dessus.',
      totalQ: 'Le volume de la pièce, quel nombre devant $\\pi$ ?',
      totalSmall: 'tape le nombre devant π',
      pours: 'La casserole verse ton volume dans le moule de la pièce.',
      tour40: 'Le chocolat s’arrête à la jonction : la pointe est vide.',
      tour36: 'Le cylindre lui-même n’est pas plein.',
      pourNo: (v, over) =>
        over ? `Avec $${tx(v)}\\pi$, le moule déborde.` : `Avec $${tx(v)}\\pi$, le moule n’est pas plein.`,
      flush: 'À ras bord jusqu’à la pointe !',
      bouchee: 'La bouchée : un cylindre de $4{,}5\\pi$ cm³ et un dôme de $2{,}25\\pi$ cm³.',
      stackDomeQ: 'Pose le dôme sur le cylindre.',
      pot: 'Le pot à pralines : un cylindre plein de $96\\pi$ cm³.',
      pressQ: 'Enfonce l’emporte-pièce en cône dans le haut du pot, puis presse.',
      pressHow: 'Glisse le cône sur le pot, puis « Presser », ou clique dessus.',
      pressBtn: 'Presser',
      pressed: 'Le chocolat du cône est chassé : un creux de $32\\pi$ cm³.',
      pot128: 'Le moule déborde : le creux a été compté comme du chocolat en plus.',
      pot96: 'Le moule déborde : $96\\pi$, c’est le cylindre plein, comme si rien n’était creusé.',
      potOk: 'Le pot est plein à ras bord, son creux vide.',
      bloc: 'Le bloc à truffes : un pavé de 8 cm sur 8 cm sur 3 cm, soit 192 cm³.',
      punchQ: 'Creuse quatre logements avec l’emporte-pièce en dôme de rayon 1,5 cm.',
      punchHow: 'Glisse le dôme sur le bloc, ou clique dessus.',
      punched: 'Quatre dômes de $2{,}25\\pi$ : on retranche $9\\pi$.',
      blocPiQ: 'Combien de $\\pi$ retranche-t-on des 192 cm³ ?',
      blocPiNo: (v) => `Quatre dômes de $2{,}25\\pi$ ne font pas $${tx(v)}\\pi$.`,
      blocQ: '$192 - 9\\pi$, arrondi au dixième de cm³ ?',
      blocSmall: 'tape le nombre de cm³',
      bloc183: '$192 - 9 = 183$ : mais $9\\pi$ est bien plus que 9.',
      bloc192: '192 cm³, c’est le bloc avant d’être creusé.',
      blocNo: (v, over) => `Avec ${his(v)} cm³, le moule du bloc ${over ? 'déborde' : 'n’est pas plein'}.`,
      blocOk: '$192 - 9\\pi \\approx 163{,}7$ cm³ : on arrondit à la fin.',
      dire1Q: 'Pourquoi retrancher le cône du pot à pralines ?',
      named1: 'Oui : un creux se retranche.',
      dire2Q: 'Le bloc à truffes : peut-on écrire $192 - 9\\pi = 183\\pi$ ?',
      named2: 'Oui : on garde $192 - 9\\pi$, puis on calcule.',
      predict: 'D’autres pièces. Annonce leur volume AVANT que la casserole verse.',
      estimateQ: 'Le pion contient-il plus ou moins que la tour ?',
      estimate: [
        ['plus', 'plus que la tour'],
        ['moins', 'moins que la tour'],
      ],
      sideBySide: 'Les deux moules se remplissent côte à côte, avec des casseroles égales.',
      predictQ: (name, pi) =>
        pi ? `${name} : son volume, quel nombre devant $\\pi$ ?` : `${name} : son volume, en cm³ ?`,
      predictSmall: (pi) => (pi ? 'tape le nombre devant π' : 'tape le nombre de cm³'),
      predNo: (v) => `Avec ${his(v)}, le moule n’est pas à ras bord : regarde, puis une autre pièce arrive.`,
      predOk: 'À ras bord : bien vu !',
      reverse: 'Une nouvelle tour contient $56\\pi$ cm³. Son cône a un rayon de 2 cm et une hauteur de 3 cm.',
      reverseQ: 'Étire son cylindre jusqu’à la bonne hauteur.',
      reverseHow: 'Glisse le haut du cylindre, ou tape sa hauteur.',
      reverseField: 'hauteur',
      reverseOver: (h) => `Avec un cylindre de ${his(h)} cm, la tour n’est pas pleine.`,
      reverseUnder: (h) => `Avec un cylindre de ${his(h)} cm, la tour déborde.`,
      reverseOk: '$56\\pi - 4\\pi = 52\\pi = \\pi \\times 2^2 \\times 13$ : 13 cm.',
      coffret: 'Le coffret : une boîte de 9 cm sur 6 cm sur 3 cm et six truffes de rayon 1,5 cm.',
      coffretQ: 'Quel volume d’air reste autour des truffes, au dixième de cm³ ?',
      coffretSmall: 'tape le nombre de cm³',
      coffretAdd:
        '$162 + 27\\pi$ est plus que la boîte elle-même : l’air est ce qui reste quand on enlève les truffes.',
      coffret162: '162 cm³, c’est toute la boîte : les truffes prennent de la place.',
      coffretTruffles: 'C’est le volume des six truffes, pas celui de l’air.',
      coffretNo: (v) => `${his(v)} cm³ d’air : ce n’est pas ce qui reste autour des truffes.`,
      coffretOk: '$162 - 27\\pi \\approx 77{,}2$ cm³ : rien n’est creusé, et pourtant c’est une différence.',
      theo: 'La coupelle : un cylindre de $75\\pi$ cm³, creusé d’un cône de $25\\pi$ cm³. Théo écrit « $75\\pi + 25\\pi = 100\\pi$ ».',
      theoQ: 'Qu’a-t-il fait ?',
      theoOk: 'Oui : le creux se retranche.',
      theoFixQ: 'Corrige Théo : la coupelle, quel nombre devant $\\pi$ ?',
      copy: 'Dernière étape de la vitrine : le pot à crayons d’Inès, comme au brevet.',
    },
  },
};

export const STORY = deep(STORY0);
STORY.voice = voiceOf(STORY);
