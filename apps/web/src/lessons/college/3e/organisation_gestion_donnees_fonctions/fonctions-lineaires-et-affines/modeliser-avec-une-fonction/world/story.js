/**
 * « En route pour la fête » — the STORY of `modeliser-avec-une-fonction` in its flat world `party-road` (kit2d):
 * everything the engine plays, nothing it draws. Design: docs/reports/DESIGN_2D_MODELISER_AVEC_UNE_FONCTION.md.
 * Saturday, Léa's birthday in her garden: Zéro runs her errands in the blue taxi, sets up the dance floor, sends her
 * guests home-to-party in the cheaper taxi, then watches the garden's candles at nightfall. The opening question —
 * which taxi is cheaper for Noé, 12 km away (the red one: 10 € against 12 €) — is proved at the end as a brevet copy.
 * FOUR places, each ONE unknown and ONE gesture (GAME_WORLD.md §0 A4):
 *   `taxi`    « Le taxi bleu »                 — the FORMULA of a tariff: f(x) = 2x + 5 built with COPIES of the plate's
 *                                                pieces laid end to end on a ruler of euros (the originals stay);
 *   `piste`   « La piste de danse »            — a quantity tied to another by a CONSTRAINT: a 10 m garland, L(x) = 5 − x,
 *                                                A(x) = x(5 − x), a stake pulled along the taut garland;
 *   `invites` « Quel taxi pour mes invités ? » — the COMPARISON: red 0,5x + 4 against green x, each guest dragged into a
 *                                                taxi, the « Même prix » sign planted on the avenue (8 km, 8 €);
 *   `bougies` « Les bougies du jardin »        — the TOOL: h(x) = 12 − 0,8x, a duration brought to the ruler of hours
 *                                                from the note, the graph or the calculation.
 * EVERY GRAPH IS ORTHONORMAL AND NEAR-SQUARE (owner, 2026-12-08; §0 A19): the numbers were chosen for it — the taxis
 * on 0–13 km by 0–13 €, the floor on 0–6 m by 0–7 m², the candle on 0–16 h by 0–13 cm; `story.test.js` checks them.
 * Every number is computed again by `story.test.js`. Rules: GAME_WORLD.md §0 (a wrong answer is told by HIS value,
 * never followed by the right one; no clock; choices dealt anew). French typography is set by `deep()` below.
 */
import { voiceOf } from './voice';

const BASE = '/courses/college/3e/organisation_gestion_donnees_fonctions';

/** French punctuation outside the formulas: a narrow no-break space before ? ! ;, a no-break space before : and in « ». PURE. */
const frPunct = (s) =>
  s
    .split(/(\$[^$]*\$)/)
    .map((part, i) =>
      i % 2
        ? part
        : part
            .replace(/ ([?!;])/g, ' $1')
            .replace(/ :/g, ' :')
            .replace(/(\d) (€|km|m²|cm|m|h)(?=[\s,.;:!?)»  ]|$)/g, '$1 $2')
            .replace(/« /g, '« ')
            .replace(/ »/g, ' »'),
    )
    .join('');
const deep = (v) =>
  typeof v === 'string'
    ? frPunct(v)
    : typeof v === 'function'
      ? (...a) => frPunct(v(...a))
      : Array.isArray(v)
        ? v.map(deep)
        : v && typeof v === 'object'
          ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, deep(x)]))
          : v;

const r = (text) => ({ text, right: true });
const w = (text, why, family) => ({ text, why, ...(family ? { family } : {}) });

// ── the models of the story (story.test.js computes every number again from these) ──
/** The blue taxi: 5 € once, then 2 € a km. */
export const BLEU = { a: 2, b: 5 };
/** The night tariff of the same taxi. */
export const NUIT = { a: 3, b: 7 };
/** The square's taxis: red 4 € then 0,50 € a km; green 1 € a km; yellow (the trap) 2 € then 0,50 € a km. */
export const ROUGE = { a: 0.5, b: 4 };
export const VERT = { a: 1, b: 0 };
export const JAUNE = { a: 0.5, b: 2 };
/** The garland: 10 m around the floor. */
export const GUIRLANDE = 10;
/** The candle: 12 cm, 0,8 cm lost an hour. */
export const BOUGIE = { h0: 12, loss: 0.8 };
export const at = (f, x) => f.a * x + f.b;
export const areaOf = (x, P = GUIRLANDE) => x * (P / 2 - x);
export const heightOf = (x) => Math.max(0, Math.round((BOUGIE.h0 - BOUGIE.loss * x) * 10) / 10);

const STORY0 = {
  title: 'En route pour la fête',
  subtitle: 'L’anniversaire de Léa',
  lead: '🎈 Samedi',
  hello:
    'Samedi, c’est l’anniversaire de Léa ! Je l’aide à tout préparer : les courses en taxi, la piste de danse, les invités, les bougies du jardin.',
  // ── l’accroche: ONE real problem, answered by instinct, proved at the end ──
  hook: {
    ask: 'Noé, le cousin de Léa, habite à 12 km. Le taxi rouge demande 4 € de prise en charge, puis 0,50 € par kilomètre. Le taxi vert demande 1 € par kilomètre, sans prise en charge. Quel taxi lui coûte le moins cher ?',
    answers: [
      ['rouge', 'Le taxi rouge'],
      ['vert', 'Le taxi vert'],
      ['meme', 'Le même prix'],
      ['unsure', 'Je ne sais pas encore'],
    ],
    after: 'Réponse notée. On la vérifiera ensemble à la fin. En route !',
    right: 'rouge',
    key: 'comparer',
    closeSay: 'Dernière étape : le taxi de Noé, comme au brevet. Tu as maintenant tout pour le prouver.',
    problem: {
      ask: 'Noé habite à 12 km. Pour $x$ km, le taxi rouge demande $f(x) = 0{,}5x + 4$ euros et le taxi vert $g(x) = x$ euros. 1) Calcule le prix de chaque taxi pour Noé. 2) Quel taxi lui coûte le moins cher ? 3) Pour quelle distance les deux prix sont-ils égaux ?',
      lines: [
        '$f(12) = 0{,}5 \\times 12 + 4 =$ [[10]] € et $g(12) =$ [[12]] €.',
        'Le taxi [[rouge|vert]] est le moins cher pour Noé.',
        '$0{,}5x + 4 = x$ donne $0{,}5x = 4$, donc $x =$ [[8]] km.',
      ],
    },
  },
  // ── the check-up: what the lesson stands on, the easy questions first; never evidence ──
  check: {
    title: 'Le check-up',
    intro:
      'Avant de partir, on vérifie ce que tu sais déjà : une image, un tableau, une équation, une droite. On commence doucement.',
    topics: {
      image: { name: 'L’image d’un nombre', path: `${BASE}/notion-de-fonction` },
      lire: { name: 'Lire un tableau de valeurs', path: `${BASE}/lire-une-fonction` },
      antecedent: { name: 'Trouver un antécédent par le calcul', path: `${BASE}/antecedent-par-le-calcul` },
      affine: { name: 'La fonction affine et sa droite', path: `${BASE}/fonction-affine` },
    },
    questions: [
      {
        topic: 'image',
        q: 'Avec $g(x) = 3x$, l’image de 6 est :',
        right: '18',
        wrong: [
          ['9', '9, c’est $3 + 6$ : $3x$ veut dire $3 \\times x$.'],
          ['36', '36, c’est $6 \\times 6$ : ici, on multiplie 6 par 3.'],
        ],
      },
      {
        topic: 'image',
        q: 'Avec $f(x) = 2x + 5$, l’image de 4 est :',
        right: '13',
        wrong: [
          ['18', '18, c’est $2 \\times (4 + 5)$ : on multiplie d’abord 4 par 2, puis on ajoute 5.'],
          ['11', '11, c’est $2 + 4 + 5$ : $2x$ veut dire $2 \\times x$.'],
        ],
      },
      {
        topic: 'lire',
        q: 'Un tableau donne pour $x$ : 1 ; 2 ; 3 et pour $f(x)$ : 7 ; 9 ; 11. L’image de 3 est :',
        right: '11',
        wrong: [
          ['3', '3 est le nombre de départ ; son image est écrite en dessous.'],
          ['9', '9 est écrit sous 2 : c’est l’image de 2.'],
        ],
      },
      {
        topic: 'lire',
        q: 'Un tableau donne pour $x$ : 1 ; 2 ; 3 et pour $f(x)$ : 7 ; 9 ; 11. L’antécédent de 9 est :',
        right: '2',
        wrong: [
          ['9', '9 est l’image ; son antécédent est écrit au-dessus.'],
          ['11', '11 est une autre image, celle de 3.'],
        ],
      },
      {
        topic: 'antecedent',
        q: 'La solution de $2x + 5 = 21$ est :',
        right: '$x = 8$',
        wrong: [
          ['$x = 13$', '13, c’est $(21 + 5) \\div 2$ : on retire 5, on ne l’ajoute pas.'],
          ['$x = 16$', '16, c’est $21 - 5$ : il reste à diviser par 2.'],
        ],
      },
      {
        topic: 'antecedent',
        q: 'L’antécédent de 24 par $g(x) = 3x$ est :',
        right: '8',
        wrong: [
          ['72', '72, c’est $24 \\times 3$ : l’image de 24, pas son antécédent.'],
          ['21', '21, c’est $24 - 3$ : $3x$ est un produit, on divise.'],
        ],
      },
      {
        topic: 'affine',
        q: 'La droite de $f(x) = x + 4$ coupe l’axe vertical à la hauteur :',
        right: '4',
        wrong: [
          ['1', '1 est le nombre qui multiplie $x$ : il donne la pente de la droite.'],
          ['0', 'Passer par 0, c’est pour une fonction linéaire ; ici $f(0)$ n’est pas nul.'],
        ],
      },
      {
        topic: 'affine',
        q: 'La droite de $f(x) = x + 2$ passe par le point :',
        right: '$(3\\,;5)$',
        wrong: [
          ['$(3\\,;6)$', '6, c’est $3 \\times 2$ : ici, on ajoute 2 à $x$.'],
          ['$(5\\,;3)$', 'Ce point a pour abscisse 5 : son ordonnée serait $5 + 2$.'],
        ],
      },
    ],
  },
  // ── the places, in order; `key`: the window each one opens; `module`: the pack's module(s) it completes ──
  places: [
    {
      id: 'taxi',
      name: 'Le taxi bleu',
      icon: '🚕',
      key: 'formule',
      set: {
        tariff: BLEU,
        errands: [
          {
            km: 2,
            say: 'Léa, au téléphone : « D’abord la boulangerie, à 2 km. »',
            thanks: 'Le chauffeur : « 9 €, le compte est bon. La boulangerie ! »',
          },
          {
            km: 4,
            say: 'Léa, au téléphone : « Ensuite le fleuriste, à 4 km. »',
            thanks: 'Le chauffeur : « 13 €, c’est ça. Le fleuriste ! »',
          },
        ],
        predict: [9, 7, 8, 10],
        budget: 15,
        night: NUIT,
        why: [
          r('5 € une seule fois en montant, puis 2 € à chaque kilomètre'),
          w(
            '5 € et 2 € à chaque kilomètre',
            'À 7 € le kilomètre, 4 km coûteraient 28 € : or ton ticket de 4 km n’a qu’une seule pièce de 5 €.',
            'allx',
          ),
          w(
            '5 € à chaque kilomètre, puis 2 € une seule fois',
            'À 5 € le kilomètre, 4 km coûteraient déjà 20 € : regarde les pièces de ton ticket.',
            'swap',
          ),
        ],
        trap: [
          r('$g(x) = 35$'),
          w(
            '$g(x) = 35x$',
            'Avec $35x$, 2 km coûteraient 70 € : or le forfait ne change pas avec la distance.',
            'const',
          ),
          w(
            '$g(x) = 2x + 35$',
            'Avec $2x + 35$, le prix monterait à chaque kilomètre : un forfait ne dépend pas de $x$.',
            'const',
          ),
        ],
        jade: [
          r('Elle a multiplié la prise en charge par $x$, comme si on la payait à chaque kilomètre'),
          w(
            'Elle a oublié le prix du kilomètre',
            'Le prix du kilomètre est bien dans son $7x$ : c’est autre chose qui n’aurait pas dû être multiplié.',
          ),
          w(
            'Elle a écrit le prix de 7 km',
            'Le prix de 7 km est un nombre ; $7x$ est une formule, pour tous les trajets.',
          ),
        ],
        copy: {
          ask: 'Un taxi demande 5 € de prise en charge, puis 2 € par kilomètre. On note $f(x)$ le prix, en euros, d’un trajet de $x$ km. 1) Exprime $f(x)$. 2) Calcule le prix d’un trajet de 8 km.',
          lines: ['$f(x) =$ [[2]] $x +$ [[5]].', '$f(8) = 2 \\times 8 + 5 =$ [[21]] €.'],
        },
      },
    },
    {
      id: 'piste',
      name: 'La piste de danse',
      icon: '💡',
      key: 'grandeur',
      module: 1,
      set: {
        garland: GUIRLANDE,
        wishes: [
          {
            kind: 'width',
            x: 1,
            say: 'Léa : « Une piste de 1 m de large, pour commencer. »',
            thanks: 'Léa : « 1 m sur 4 m : une allée pour danser en file ! »',
          },
          {
            kind: 'atLeast',
            area: 6,
            say: 'Malik : « Moi, je veux au moins 6 m² pour danser ! »',
            thanks: 'Malik : « Là, ça me va ! »',
          },
          {
            kind: 'max',
            say: 'Chloé : « Et la plus grande piste possible, c’est laquelle ? »',
            thanks: 'Chloé : « Un carré ! On ne peut pas faire mieux. »',
          },
        ],
        predict: [4, 1.5, 3.5, 0.5],
        reverse: 4,
        launch: { garland: 20, x: 3 },
        length: [
          r('$5 - x$ : une largeur et une longueur font la moitié de la guirlande'),
          w(
            '$10 - x$',
            'Avec $10 - x$, une piste de 1 m de large aurait 9 m de long : son tour ferait 20 m, deux guirlandes.',
            'half',
          ),
          w('Toujours 4 m', 'Tire le piquet : quand la largeur change, la longueur change aussi.', 'fixed'),
        ],
        area: [
          r('$x \\times (5 - x)$ : la largeur fois la longueur'),
          w(
            '$2x + 2(5 - x)$',
            'Ce calcul fait toujours 10 : c’est le tour de la piste, la guirlande, pas son aire.',
            'perim',
          ),
          w('$5x$', '$5x$ garderait une longueur de 5 m : or la longueur raccourcit quand la largeur grandit.', 'line'),
        ],
        trap: [
          r('Non : à 3 m de large la piste fait 6 m², à 4 m elle n’en fait plus que 4'),
          w(
            'Oui : quand la largeur augmente, l’aire augmente toujours',
            'Regarde les points du graphique : après le milieu, ils redescendent.',
            'line',
          ),
          w(
            'Oui : l’aire est $5x$, elle grandit avec $x$',
            '$5x$ garderait une longueur de 5 m : or la guirlande raccourcit la longueur quand la largeur grandit.',
            'line',
          ),
        ],
        tom: [
          r('La guirlande fait le tour : il y a DEUX largeurs et DEUX longueurs'),
          w(
            'Il s’est trompé de signe : c’est $10 + x$',
            'Plus la piste est large, plus elle est courte : la longueur ne peut pas grandir avec $x$.',
          ),
          w('Il aurait dû écrire $x - 10$', '$x - 10$ serait négatif : une longueur ne l’est jamais.'),
        ],
        copy: {
          ask: 'Un rectangle a pour périmètre 10 m. On note $x$ sa largeur, en mètres. 1) Exprime sa longueur $L(x)$. 2) Exprime son aire $A(x)$, puis calcule $A(2)$.',
          lines: [
            'Une largeur et une longueur font la moitié du périmètre : $L(x) =$ [[5]] $- x$.',
            '$A(x) = x(5 - x)$, donc $A(2) = 2 \\times$ [[3]] $=$ [[6]] m².',
          ],
        },
      },
    },
    {
      id: 'invites',
      name: 'Quel taxi pour mes invités ?',
      icon: '🧑‍🤝‍🧑',
      key: 'comparer',
      module: 2,
      set: {
        red: ROUGE,
        green: VERT,
        yellow: JAUNE,
        guests: [
          { name: 'Chloé', km: 2, shirt: '#19a3a8', hair: '#2b2118' },
          { name: 'Malik', km: 6, shirt: '#8e6bd8', hair: '#1c1c1c' },
          { name: 'Inès', km: 10, shirt: '#ff8fab', hair: '#4a2f22' },
          { name: 'Sam', km: 12, shirt: '#f2b84b', hair: '#a5562a' },
        ],
        budget: 7,
        launch: { f: { a: 2, b: 6 }, g: { a: 3, b: 0 } },
        why: [
          r('La distance : pour les petits trajets le vert, pour les longs le rouge'),
          w(
            'Le vert, toujours : il n’a pas de prise en charge',
            'Inès habite à 10 km : le vert lui affichait 10 €, le rouge 9 €.',
            'nofee',
          ),
          w(
            'Le rouge, toujours : son kilomètre coûte moins cher',
            'Chloé habite à 2 km : le rouge lui affichait 5 €, le vert 2 €.',
            'slope',
          ),
        ],
        trap: [
          r('Jamais : le jaune coûte toujours 2 € de moins'),
          w('À 4 km', 'À 4 km : 4 € en jaune, 6 € en rouge. Ce n’est pas le même prix.', 'meet'),
          w('À 8 km', 'À 8 km : 6 € en jaune, 8 € en rouge. Ce n’est pas le même prix.', 'meet'),
        ],
        malik: [
          r('Celui d’Inès, 10 km : 9 € en rouge, 10 € en vert'),
          w(
            'Celui de Chloé, 2 km : 5 € en rouge, 2 € en vert',
            'Pour Chloé, le vert est bien le moins cher : ce trajet donne raison à Malik.',
          ),
          w(
            'Celui de Malik, 6 km : 7 € en rouge, 6 € en vert',
            'Pour 6 km, le vert est encore le moins cher : ce trajet donne raison à Malik.',
          ),
        ],
        copy: {
          ask: 'Pour $x$ km, le taxi rouge demande $f(x) = 0{,}5x + 4$ euros et le taxi vert $g(x) = x$ euros. 1) Résous $f(x) = g(x)$. 2) Pour 4 km, quel taxi est le moins cher ?',
          lines: [
            '$0{,}5x + 4 = x$ donne $0{,}5x =$ [[4]], donc $x =$ [[8]].',
            '$f(4) =$ [[6]] € et $g(4) =$ [[4]] € : le taxi [[vert|rouge]] est le moins cher.',
          ],
        },
      },
    },
    {
      id: 'bougies',
      name: 'Les bougies du jardin',
      icon: '🕯️',
      key: 'choisir',
      module: 3,
      set: {
        candle: BOUGIE,
        lit: 18,
        note: [0, 1, 2, 3],
        asks: [10.4, 4, 6.4],
        predict: 8,
        reverse: 8,
        launch: 2.4,
        why: [
          r('6,4 n’est pas dans la note et tombe entre deux lignes du graphique : seul le calcul est exact'),
          w(
            'Le graphique est toujours exact',
            'Entre deux lignes du quadrillage, on ne lit qu’une valeur approchée.',
            'exact',
          ),
          w(
            'Sans la note, on ne peut pas savoir',
            'La formule $12 - 0{,}8x$ donne toutes les hauteurs, même celles que la note n’a pas.',
            'table',
          ),
        ],
        trap: [
          r('0 cm : elle s’est éteinte bien avant'),
          w(
            '$-4$ cm',
            'Une bougie ne mesure jamais $-4$ cm : la formule ne vaut que tant que la bougie brûle.',
            'domain',
          ),
          w(
            '4 cm',
            '4 cm, c’est la hauteur au bout de 10 h ; à 20 h, la bougie a fini de brûler depuis longtemps.',
            'domain',
          ),
        ],
        sam: [
          r('Il a oublié les 12 cm du départ : c’est ce que la bougie a PERDU qu’il faut diviser par 0,8'),
          w(
            'Il devait multiplier : $4 \\times 0{,}8$',
            '$4 \\times 0{,}8 = 3{,}2$ : ce serait ce que la bougie perd en 4 h, pas une durée.',
          ),
          w('Il n’a fait aucune erreur', 'Au bout de 5 h, la bougie mesure encore 8 cm : regarde le graphique.'),
        ],
        copy: {
          ask: 'Une bougie mesure $h(x) = 12 - 0{,}8x$ centimètres au bout de $x$ heures. 1) Calcule sa hauteur au bout de 5 h. 2) Au bout de combien d’heures est-elle entièrement consumée ?',
          lines: [
            '$h(5) = 12 - 0{,}8 \\times 5 =$ [[8]] cm.',
            '$12 - 0{,}8x = 0$ donne $0{,}8x =$ [[12]], donc $x =$ [[15]] heures.',
          ],
        },
      },
    },
  ],
  // ── the windows: what he has just lived, stated; a window never uses a later place's word ──
  windows: {
    formule: {
      icon: '🚕',
      title: 'Modéliser par une formule',
      idea: 'Ce qu’on paie une seule fois est le nombre seul ; ce qu’on paie à chaque unité multiplie $x$. La fonction $f$ modélise le tarif : sa formule remplace toutes les phrases.',
      formula: 'f(x) = a \\times x + b',
      method: [
        'On repère ce qui est fixe : payé une seule fois, quel que soit $x$.',
        'On repère ce qui se répète à chaque unité : ce nombre multiplie $x$.',
        'On dit ce que désigne $x$, puis on écrit la formule.',
      ],
      trap: 'La prise en charge ne se multiplie pas par $x$ : $5 + 2x$ n’est pas $7x$. Et un forfait ne dépend pas de $x$ : $g(x) = 35$.',
      exam: {
        ask: 'Une patinoire demande 6 € pour les patins, puis 4 € par heure. On note $p(x)$ le prix pour $x$ heures. Exprime $p(x)$, puis calcule le prix de 3 heures.',
        answer: ['$p(x) = 4x + 6$.', '$p(3) = 4 \\times 3 + 6 = 18$ : trois heures coûtent 18 €.'],
      },
      short: 'Fixe : le nombre seul ; à chaque unité : devant $x$',
      lab: { kind: 'tarif', a: 2, b: 5 },
    },
    grandeur: {
      icon: '💡',
      title: 'Une grandeur en fonction d’une autre',
      idea: 'On choisit une grandeur comme $x$ ; une contrainte, ici la longueur de la guirlande, permet d’écrire les autres grandeurs avec $x$.',
      formula: 'L(x) = 5 - x \\qquad A(x) = x(5 - x)',
      method: [
        'On écrit la contrainte : deux largeurs et deux longueurs font 10 m.',
        'On exprime le second côté avec $x$ : $L(x) = 5 - x$.',
        'On écrit la grandeur demandée : $A(x) = x(5 - x)$.',
      ],
      trap: 'Plus large n’est pas toujours plus grand : l’aire monte, puis redescend. Et la longueur n’est pas $10 - x$ : la guirlande fait le tour.',
      exam: {
        ask: 'Un rectangle a pour périmètre 20 cm. On note $x$ sa largeur, en centimètres. Exprime sa longueur, puis son aire, et calcule l’aire pour $x = 3$.',
        answer: ['La longueur est $10 - x$.', 'L’aire est $x(10 - x)$ ; pour $x = 3$ : $3 \\times 7 = 21$ cm².'],
      },
      short: 'Une contrainte relie les grandeurs',
      lab: { kind: 'cote' },
    },
    comparer: {
      icon: '⚖️',
      title: 'Comparer deux situations',
      idea: 'Sur un graphique, la droite la plus basse est le tarif le moins cher ; les droites se croisent là où les deux prix sont égaux.',
      formula: 'f(x) = g(x)',
      method: [
        'On écrit une formule par situation : $f(x)$ et $g(x)$.',
        'On résout l’équation $f(x) = g(x)$ : c’est la distance du même prix.',
        'On regarde de chaque côté de cette solution lequel est le moins cher.',
      ],
      trap: '« Pas de prise en charge » ne veut pas dire « toujours moins cher ». Et deux droites parallèles ne se croisent jamais.',
      exam: {
        ask: 'Deux loueurs de vélos : $f(x) = 2x + 6$ et $g(x) = 3x$ euros pour $x$ heures. Pour quelle durée paie-t-on le même prix ?',
        answer: ['$2x + 6 = 3x$ donne $x = 6$.', 'Pour 6 heures, les deux loueurs demandent 18 €.'],
      },
      short: 'La droite la plus basse ; même prix : $f(x) = g(x)$',
      lab: { kind: 'deux', a: 0.5, b: 4 },
    },
    choisir: {
      icon: '🧰',
      title: 'Choisir son outil',
      idea: 'Le tableau répond quand la valeur y est ; le graphique donne l’allure et les points sur un coin du quadrillage ; le calcul donne une valeur exacte partout.',
      formula: '12 - 0{,}8x = 6{,}4 \\;\\Rightarrow\\; 0{,}8x = 5{,}6 \\;\\Rightarrow\\; x = 7',
      method: [
        'On cherche d’abord la valeur dans le tableau.',
        'Sinon, on regarde le graphique : le point est-il sur un coin du quadrillage ?',
        'Sinon, on écrit l’équation et on la résout.',
      ],
      trap: 'Entre deux lignes, le graphique ne donne qu’une valeur approchée. Et une formule ne vaut que là où la situation existe : la bougie s’arrête à 0 cm.',
      exam: {
        ask: 'Une cuve contient $v(x) = 60 - 4x$ litres au bout de $x$ minutes. Au bout de combien de minutes reste-t-il 14 litres ?',
        answer: ['$60 - 4x = 14$ donne $4x = 46$.', 'Donc $x = 11{,}5$ : au bout de 11 minutes et demie.'],
      },
      short: 'Tableau, graphique ou calcul : le plus sûr, le plus rapide',
      lab: { kind: 'outil' },
    },
  },
  // ── the mistake families (A8) ──
  families: {
    allx: { name: 'La prise en charge multipliée par x' },
    swap: { name: 'Les deux nombres du tarif échangés' },
    const: { name: 'Un forfait écrit avec x' },
    half: { name: 'La longueur prise pour « guirlande moins largeur »' },
    fixed: { name: 'Une longueur crue fixe' },
    perim: { name: 'Le tour pris pour l’aire' },
    line: { name: 'L’aire crue toujours croissante' },
    nofee: { name: '« Pas de prise en charge », donc toujours moins cher' },
    slope: { name: 'Seul le prix du kilomètre regardé' },
    meet: { name: 'Deux tarifs qui se croiseraient toujours' },
    exact: { name: 'Une lecture entre deux lignes prise pour exacte' },
    table: { name: 'Rien sans le tableau' },
    nosub: { name: 'Le départ oublié' },
    domain: { name: 'La formule utilisée là où la situation s’est arrêtée' },
  },
  // ── the last round: on the road, the sort, the opening problem written ──
  rush: {
    title: 'La dernière épreuve',
    intro: 'Cinq questions sur la route, puis le tri des outils, puis le taxi de Noé.',
    questions: [
      {
        key: 'formule',
        q: 'Un vélo se loue 3 € au départ, puis 4 € par heure. Le prix pour $x$ heures :',
        right: '$4x + 3$',
        wrong: [
          ['$3x + 4$', '$3x + 4$ ferait payer 3 € par heure et 4 € au départ : les deux nombres sont échangés.'],
          ['$7x$', '$7x$ ferait payer les 3 € du départ à chaque heure.'],
        ],
      },
      {
        key: 'grandeur',
        q: 'Un rectangle a un périmètre de 10 m et une largeur de 2 m. Son aire :',
        right: '6 m²',
        wrong: [
          ['16 m²', '16, c’est $2 \\times 8$ : la longueur n’est pas $10 - 2$, le périmètre fait le tour.'],
          ['10 m²', '10 m, c’est le périmètre : l’aire se calcule largeur fois longueur.'],
        ],
      },
      {
        key: 'comparer',
        q: '$4x = 2x + 10$ pour :',
        right: '$x = 5$',
        wrong: [
          ['$x = 10$', '10, c’est $2x$ : il reste à diviser par 2.'],
          ['$x = 2{,}5$', '2,5, c’est $10 \\div 4$ : il faut d’abord retirer $2x$ de chaque côté.'],
        ],
      },
      {
        key: 'choisir',
        q: 'Une bougie mesure $h(x) = 12 - 0{,}8x$ cm au bout de $x$ heures. $h(10) = {?}$',
        right: '4',
        wrong: [
          ['8', '8, c’est $0{,}8 \\times 10$ : ce que la bougie a perdu, pas ce qu’il reste.'],
          ['2', '2, c’est $12 - 10$ : elle perd 0,8 cm par heure, pas 1 cm.'],
        ],
      },
      {
        key: 'comparer',
        q: 'Sur un graphique, le tarif le moins cher pour une distance est donné par :',
        right: 'la droite la plus basse à cette distance',
        wrong: [
          ['la droite la plus haute à cette distance', 'Plus haut sur le graphique, c’est un prix plus grand.'],
          [
            'la droite qui part de 0',
            'Partir de 0, c’est ne pas avoir de prise en charge : cela ne dit rien des longs trajets.',
          ],
        ],
      },
    ],
    sort: [
      {
        key: 'choisir',
        text: '🕯️ Léa : « Quand restera-t-il 9,6 cm ? » Sa note donne : 0 h → 12 cm ; 1 h → 11,2 cm ; 2 h → 10,4 cm ; 3 h → 9,6 cm.',
        choices: [
          r('Le tableau : la valeur y est'),
          w(
            'Le graphique',
            '9,6 tombe entre deux lignes du quadrillage : on ne lirait qu’une valeur approchée.',
            'exact',
          ),
          w('Aucun outil ne peut le dire', 'La note de Léa contient déjà cette hauteur.', 'table'),
        ],
      },
      {
        key: 'choisir',
        text: '🕯️ « Quand la bougie sera-t-elle finie ? » Sur le graphique, la droite touche l’axe des heures sur un coin du quadrillage.',
        choices: [
          r('Le graphique : le point est sur un coin du quadrillage'),
          w('Le tableau', 'La note s’arrête à 3 h : la bougie brûle encore.', 'table'),
          w('Impossible à savoir', 'La droite descend jusqu’à l’axe : son point d’arrivée se lit.'),
        ],
      },
      {
        key: 'choisir',
        text: '🕯️ « Quand restera-t-il 5,2 cm ? » Ce n’est pas dans la note, et le point tombe entre deux lignes.',
        choices: [
          r('Le calcul : $12 - 0{,}8x = 5{,}2$'),
          w('Le graphique', 'Entre deux lignes, le graphique ne donne qu’une valeur approchée.', 'exact'),
          w('Le tableau', 'La note ne contient pas 5,2 cm.', 'table'),
        ],
      },
    ],
  },
  // ── the places' fixed sentences (each string is a line of the voice; a function is built on HIS numbers) ──
  talk: {
    taxi: {
      hello:
        'Le taxi bleu ! Léa m’envoie faire deux courses en ville. La plaque du taxi annonce : 5 € de prise en charge, puis 2 € par kilomètre.',
      goalA: 'La boulangerie, à 2 km',
      goalB: 'Le fleuriste, à 4 km',
      buildQ: (km) => `Le taxi a roulé ${km} km. Compose le ticket du trajet sur la règle des euros.`,
      buildHow:
        'Attrape une pièce de la plaque : tu en emportes une copie. Lâche-la sur la règle. Un clic sur une pièce posée la retire.',
      feeTwice: 'La prise en charge se paie une seule fois, en montant : cette copie revient sur la plaque.',
      railFull: 'La règle est pleine : retire une pièce d’un clic.',
      pieceMiss: 'Lâche la pièce sur la règle des euros.',
      empty: 'La règle est vide : pose les pièces du trajet.',
      noFee: (t) => `Ton ticket fait ${t} € : il ne compte que des kilomètres. Que paie-t-on dès qu’on monte ?`,
      kmWrong: (n, km) =>
        `Tu as posé ${n} pièce${n > 1 ? 's' : ''} « kilomètre » ; le compteur du taxi affiche ${km} km.`,
      dire: 'Regarde ton carnet : 4 km ont coûté 13 €, et pas 8 €.',
      direQ: 'Pourquoi 4 km coûtent-ils 13 € et pas 8 € ?',
      named: 'Oui ! On note $x$ le nombre de kilomètres et $f(x)$ le prix, en euros.',
      formulaQ: 'Écris le prix du taxi bleu pour $x$ kilomètres.',
      formulaSmall: 'deux nombres : celui qui multiplie $x$, puis celui qu’on ajoute',
      fSwap: (a, b) => `$${a}x + ${b}$ ferait payer ${a} € à chaque kilomètre et ${b} € en montant : relis la plaque.`,
      fAllx: (a) =>
        `Avec $${a}x$, monter dans le taxi sans rouler coûterait 0 € : or le compteur affiche déjà 5 € au départ.`,
      fOther: (a, b) =>
        `Avec $${a}x + ${b}$, 2 km coûteraient ${2 * a + b} € : ton ticket de la boulangerie dit autre chose.`,
      formulaOk: 'C’est la formule du taxi bleu : $f(x) = 2x + 5$.',
      estimate: 'À l’œil : un trajet de 9 km coûte-t-il plus ou moins de 20 € ?',
      estimateChoices: [
        ['moins', 'Moins de 20 €'],
        ['plus', 'Plus de 20 €'],
      ],
      estimated: 'Noté. Prépare ta monnaie avant de rouler.',
      predictQ: (km) => `Prépare ta monnaie : $f(${km}) = {?}$`,
      predOk: 'Pile le prix du compteur ! Ta formule avait raison avant même de rouler.',
      predMiss: (v, km, km2) =>
        `Tu avais préparé ${v} €. Regarde le ticket que le compteur imprime pour ${km} km. Nouveau trajet : ${km2} km.`,
      reverse: 'Dans l’autre sens : il me reste 15 € en poche. Jusqu’où le taxi bleu peut-il m’emmener ?',
      reverseQ: 'Avec 15 €, le taxi bleu m’emmène à…',
      revOver: (v, t) => `${v} km : le ticket monte à ${t} €, plus que mes 15 €.`,
      revUnder: (v, t) => `${v} km : le ticket ne fait que ${t} €. Il me reste de quoi aller plus loin.`,
      revFar: (v) => `${v} km : bien trop loin, le ticket déborderait de la règle.`,
      revOk: 'Oui : 5 € pour monter, il reste 10 € pour les kilomètres, à 2 € chacun.',
      trap: 'Une affiche sur la vitre : « Forfait aéroport : 35 €, quelle que soit la distance ».',
      trapQ: 'Quelle formule donne le prix $g(x)$ du forfait aéroport pour $x$ km ?',
      trapOk: 'Bien vu : un forfait ne dépend pas de $x$. Sa formule est un nombre seul.',
      jade: 'Jade a noté le tarif du taxi bleu dans son carnet : $f(x) = 7x$.',
      jadeQ: 'Quelle erreur Jade a-t-elle faite ?',
      jadeOk: 'Oui. Avec $7x$, la boulangerie à 2 km aurait coûté 14 € : ton ticket dit 9 €.',
      night: 'La nuit, le chauffeur change de tarif : 7 € de prise en charge, puis 3 € par kilomètre.',
      nightQ: 'Écris le tarif de nuit $n(x)$ pour $x$ kilomètres.',
      nightOk: 'Tarif de nuit noté : $n(x) = 3x + 7$.',
      copy: 'Maintenant, écris-le comme au brevet.',
    },
    piste: {
      hello:
        'Le jardin de Léa ! Elle veut une piste de danse rectangulaire, entourée par sa guirlande de 10 m : une ampoule par mètre.',
      goal1: 'Léa : 1 m de large',
      goal2: 'Malik : au moins 6 m²',
      goal3: 'Chloé : la plus grande piste',
      howto: 'Tire le piquet jaune : la guirlande reste tendue. ← → pour un demi-mètre.',
      notWidth: (x) => `Léa : « Là, la piste fait ${x} m de large. »`,
      tooSmall: (a) => `Malik : « ${a} m² : trop petit pour moi ! »`,
      notMax: (a) => `Chloé : « ${a} m² : on peut faire plus grand. »`,
      between: 'Chloé : « 6 m²… Et entre 2 m et 3 m de large ? »',
      lenQ: 'Quand la piste fait $x$ mètres de large, quelle est sa longueur ?',
      dire: 'Tu as tiré le piquet : quand la largeur grandit, la longueur raccourcit.',
      lenOk: 'Oui : deux largeurs et deux longueurs font 10 m, donc une largeur et une longueur font 5 m.',
      areaQ: 'Et l’aire de la piste, en fonction de $x$ ?',
      areaOk: 'Oui : $A(x) = x(5 - x)$. Cette formule-là n’est pas celle d’un tarif.',
      estimate: 'À l’œil : une piste de 4 m de large est-elle plus grande qu’une piste de 3 m ?',
      estimateChoices: [
        ['plus', 'Plus grande'],
        ['moins', 'Plus petite'],
        ['pareil', 'Pareille'],
      ],
      estimated: 'Noté. Calcule avant de tirer le piquet.',
      predictQ: (x) => `Calcule $A(${x})$ : l’aire d’une piste de ${x.replace('{,}', ',')} m de large.`,
      predOk: 'Le piquet confirme ton calcul.',
      predMiss: (v, x, x2) =>
        `Tu avais prévu ${v} m². Regarde la piste que le piquet dessine à ${x} m. Nouvelle largeur : ${x2} m.`,
      reverse: 'Dans l’autre sens : Léa veut une piste d’exactement 4 m². Place le piquet.',
      reverseQ: 'Trouve une largeur qui donne exactement 4 m².',
      revNot: (a) => `Cette piste fait ${a} m² : Léa en veut exactement 4.`,
      revOne: 'Oui, 4 m². Mais une autre largeur donne aussi 4 m² : trouve-la.',
      revOk: 'Deux largeurs pour la même aire : 1 m et 4 m. Avec un tarif, cela n’arrive jamais.',
      trap: 'Malik : « Plus large, c’est forcément plus grand ! Prends 4 m plutôt que 3 m. »',
      trapQ: 'Malik a-t-il raison ?',
      trapOk: 'Bien vu : l’aire monte, puis redescend. Sa courbe n’est pas une droite.',
      tom: 'Tom a écrit sur son plan : « longueur $= 10 - x$ ».',
      tomQ: 'Qu’est-ce que Tom a oublié ?',
      tomOk: 'Oui : la moitié de la guirlande pour une largeur et une longueur. $L(x) = 5 - x$.',
      launch: 'Une autre fête, sans graphique : une guirlande de 20 m autour d’une piste de 3 m de large.',
      launchQ: 'Guirlande de 20 m, largeur 3 m : quelle est l’aire de la piste ?',
      launchHalf: (v) =>
        `${v} m² : c’est avec une longueur de 17 m. Or la guirlande fait le tour : deux largeurs, deux longueurs.`,
      launchPerim: 'C’est le tour de la piste, ou une partie du tour : l’aire est la largeur fois la longueur.',
      launchOther: (v) => `${v} m² : cherche d’abord la longueur, avec la moitié de la guirlande.`,
      launchOk: 'Oui : la longueur est $10 - 3 = 7$ m, et l’aire $3 \\times 7 = 21$ m².',
      copy: 'La piste est posée : écris-le, comme au brevet.',
    },
    invites: {
      hello:
        'La place de la ville ! Les invités de Léa arrivent. Deux taxis attendent : le rouge demande 4 € de prise en charge, puis 0,50 € par kilomètre ; le vert, 1 € par kilomètre, sans prise en charge.',
      vivreQ: 'Léa, au téléphone : « Mets chacun dans le taxi le moins cher pour lui ! »',
      howto: 'Attrape un invité et lâche-le sur un taxi.',
      goal: (name, km) => `${name}, à ${km} km`,
      thanks: (name, km, p) => `${name} : « ${p} € pour ${km} km, merci ! »`,
      dear: (name, p, other) => `${name} : « ${p} € ? L’autre taxi affiche ${other} €. Je redescends ! »`,
      guestMiss: 'Lâche l’invité sur le taxi rouge ou sur le taxi vert.',
      allDone: 'Tout le monde est parti au meilleur prix. Regarde le graphique : chaque taxi a sa droite.',
      direQ: 'Qu’est-ce qui décide du taxi le moins cher ?',
      direOk: 'Oui : tout dépend de $x$. Sur le graphique, la droite la plus basse est le taxi le moins cher.',
      sign: 'Il existe une distance où les deux taxis coûtent le même prix. Plante le panneau « Même prix » sur l’avenue.',
      signQ: 'Où les deux taxis coûtent-ils le même prix ?',
      signHow: 'Tire le panneau jaune le long de l’avenue, puis lâche-le. ← → pour un kilomètre.',
      signMiss: (x, pr, pg) =>
        `À ${x} km : ${pr} € en rouge, ${pg} € en vert. Ce n’est pas le même prix : déplace le panneau.`,
      signOk: 'Même prix ! Avant le panneau, le vert est le moins cher ; après, c’est le rouge.',
      eqQ: 'Retrouve-le par le calcul : $0{,}5x + 4 = x$',
      eqSmall: 'on retire $0{,}5x$ de chaque côté, puis on cherche $x$',
      eqHalf: (v) => `$0{,}5x = ${v}$ ? À droite, il reste $x - 0{,}5x$ ; à gauche, le nombre seul.`,
      eqX: (v) => `$x = ${v}$ ? Vérifie : la moitié de ${v} doit faire le nombre que tu as écrit avant.`,
      eqOk: 'Le calcul retrouve le panneau.',
      reverse: 'Dans l’autre sens : Léa donne 7 € à Tom pour son taxi. Lequel l’emmène le plus loin ?',
      reverseQ: 'Avec 7 €, jusqu’où va chaque taxi ?',
      revMiss: (a, pa, b, pb) =>
        `Rouge : ${a} km coûtent ${pa} €. Vert : ${b} km coûtent ${pb} €. Tom a 7 € pour son trajet.`,
      revOk: 'Avec 7 €, le vert emmène Tom plus loin que le rouge : un kilomètre de plus.',
      trap: 'Un taxi jaune arrive : 2 € de prise en charge, puis 0,50 € par kilomètre.',
      trapQ: 'Pour quelle distance le jaune et le rouge coûtent-ils le même prix ?',
      trapOk: 'Bien vu : même prix du kilomètre, donc deux droites parallèles. Elles ne se croisent jamais.',
      malik: 'Malik : « Le vert est toujours le moins cher : il n’a pas de prise en charge ! »',
      malikQ: 'Quel trajet prouve que Malik se trompe ?',
      malikOk: 'Oui : un seul trajet suffit à prouver qu’une phrase avec « toujours » est fausse.',
      launch:
        'Dans une autre ville, sans graphique : un taxi demande $f(x) = 2x + 6$ euros, l’autre $g(x) = 3x$ euros.',
      launchQ: 'Pour quelle distance paie-t-on le même prix ?',
      launchMiss: (v, pf, pg) => `Pour ${v} km : ${pf} € avec $f$, ${pg} € avec $g$. Ce n’est pas le même prix.`,
      launchOk: 'Oui : $2x + 6 = 3x$ pour $x = 6$. Les deux taxis demandent alors 18 €.',
      copy: 'Les invités sont en route : écris-le, comme au brevet.',
    },
    bougies: {
      hello:
        'La nuit tombe sur le jardin. Léa allume ses bougies à 18 h : elles mesurent 12 cm et perdent 0,8 cm par heure.',
      howto:
        'Trois outils : la note de Léa, le graphique, le téléphone. Amène une durée sur la règle des heures, puis laisse brûler.',
      goal: (h) => `Il reste ${h} cm`,
      askQ: (h) => `Léa : « Au bout de combien d’heures restera-t-il ${h} cm ? »`,
      ask1: 'Léa : « Je veux savoir quand changer les bougies. Au bout de combien d’heures restera-t-il 10,4 cm ? »',
      ask2: 'Léa : « Et 4 cm ? »',
      ask3: 'Léa : « Et 6,4 cm ? »',
      noFlag:
        'Amène d’abord une durée sur la règle des heures : une ligne de la note, le point du graphique ou ton calcul.',
      approx: (x) =>
        `Léa : « Environ ${x} h ? Sur le graphique, ce point tombe entre deux lignes. Je veux l’heure exacte. »`,
      miss: (x, h, target) => `Au bout de ${x} h, il reste ${h} cm : ce ne sont pas les ${target} cm de Léa.`,
      out: (x) => `${x} h : la règle des heures s’arrête à 15 h.`,
      thanks: 'Léa : « Merci, je note l’heure ! »',
      dire: 'Pour 6,4 cm, il a fallu sortir le téléphone.',
      direQ: 'Pourquoi le calcul, pour 6,4 cm ?',
      named:
        'Oui : le tableau quand la valeur y est, le graphique pour un point sur un coin du quadrillage, le calcul pour une valeur exacte partout.',
      estimate: 'À l’œil : pour qu’il reste 8 cm, faut-il plus ou moins de 6 h ?',
      estimateChoices: [
        ['moins', 'Moins de 6 h'],
        ['plus', 'Plus de 6 h'],
      ],
      estimated: 'Noté. Vérifie avec l’outil de ton choix.',
      predictQ: 'Avec l’outil de ton choix : quand restera-t-il 8 cm ?',
      predOk: 'Le point est pile sur un coin du quadrillage : ici, le graphique suffit.',
      reverse: 'Dans l’autre sens : au bout de 8 h, combien mesurera la bougie ?',
      reverseQ: 'Hauteur de la bougie au bout de 8 h :',
      revLost: '6,4 cm, c’est ce que la bougie a PERDU en 8 h. Elle mesurait 12 cm au départ.',
      revOne: '4, c’est $12 - 8$ : comme si elle perdait 1 cm par heure. Relis l’étiquette des bougies.',
      revOther: (v) => `${v} cm : compare avec le graphique, à 8 h la droite n’est pas à cette hauteur.`,
      revOk: 'Oui : $12 - 0{,}8 \\times 8 = 5{,}6$ cm.',
      trap: 'Léa : « Et au bout de 20 h ? » La formule donne $12 - 0{,}8 \\times 20 = -4$.',
      trapQ: 'Combien mesure la bougie au bout de 20 h ?',
      trapOk: 'Bien vu : la formule ne vaut que tant que la bougie brûle, de 0 à 15 h.',
      sam: 'Sam a cherché quand il restera 4 cm. Il écrit : « $4 \\div 0{,}8 = 5$ h ».',
      samQ: 'Quelle erreur Sam a-t-il faite ?',
      samOk: 'Oui : $12 - 4 = 8$ cm perdus, et $8 \\div 0{,}8 = 10$ h.',
      launch:
        'Dernière question de Léa, sans la note ni le graphique : au bout de combien d’heures restera-t-il 2,4 cm ?',
      launchQ: 'Il restera 2,4 cm au bout de…',
      launchMiss: (v, h) => `Au bout de ${v} h, il resterait ${h} cm : pas 2,4.`,
      launchOut: (v) => `${v} h : la bougie est éteinte depuis longtemps.`,
      launchOk: 'Oui : la bougie a perdu 9,6 cm, et $9{,}6 \\div 0{,}8 = 12$ h.',
      copy: 'Les bougies sont choisies : écris-le, comme au brevet.',
    },
  },
};

export const STORY = deep(STORY0);
STORY.voice = voiceOf(STORY);
