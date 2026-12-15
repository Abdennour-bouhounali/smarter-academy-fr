/**
 * « Le jour du déménagement » — the STORY of `demontrer-en-geometrie` in its flat world `moving-day` (kit2d): everything
 * the engine plays, nothing it draws. Design: docs/reports/DESIGN_2D_DEMONTRER_EN_GEOMETRIE.md.
 * A Saturday: Margaux (14) moves with her mother Élise to an old town house, her new room under the roof; her cousin
 * Lucien drives the rented van; Anaïs sells at the DIY store; Rémi, a classmate, helps — his mistakes are discussed.
 * Zéro is with them, on foot. Élise's rule of the day: « on ne porte rien et on ne coupe rien au hasard : on prouve
 * d'abord ». One key a place (`yard.js › K`):
 *   1 « Le magasin »   (P1) the DIY store: measures lit on the furniture, a property card dropped on the question's
 *                       arrow, the card plays HIS measures — which property, fed by which data;
 *   2 « La rampe »     (P2) the street: Lucien's fiche « On sait que · Or · Donc », strips in slots, a step's
 *                       « Donc » carried down into the next one, the block's height typed and sawn;
 *   3 « Sous le toit » (P3) the attic's section: the question split into the lengths it needs, the hatch turned about
 *                       its hinge (a rotation), the pole carried under the slope (two perpendiculars, then Thalès).
 * The opening question — the wardrobe assembled lying down, can it be stood up under a 220 cm ceiling? — is proved at
 * the end as a brevet copy (PC = 225 cm). Every number is computed again by `story.test.js` with its own oracle. Rules:
 * a wrong answer is told by HIS value, never followed by the right one; no clock; choices dealt anew. French
 * typography is set by `deep()` below.
 */
import { voiceOf } from './voice';

/** The three keys, their ids and their order (the yard's, `yard.js`: the save, the sheets, the coach read them). */
export const K = { donnees: 'donnees-et-propriete', rediger: 'on-sait-que-or-donc', remonter: 'remonter-la-question' };

/** French punctuation outside the formulas (narrow no-break space before ? ! ;, no-break space in « », before :). PURE. */
const frPunct = (s) =>
  s
    .split(/(\$[^$]*\$)/)
    .map((part, i) =>
      i % 2
        ? part
        : part
            .replace(/(\d) (?=\d{3}(?!\d))/g, '$1\u202f')
            .replace(/ ([?!;])/g, '\u202f$1')
            .replace(/ :/g, '\u00a0:')
            .replace(/« /g, '«\u00a0')
            .replace(/ »/g, '\u00a0»'),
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
/** HIS number as a sentence writes it (a comma, a minus sign « − »). */
const his = (v) => {
  const t = Math.round(v * 1000) / 1000;
  const [i, d] = String(Math.abs(t)).split('.');
  return `${t < 0 ? '−' : ''}${i}${d ? `,${d}` : ''}`;
};

// ── the property cards of Margaux's binder (place 1, again in places 2–3): a sentence and its sockets ──
// a socket is a KIND of measure the card needs; « Essayer » fills it from the labels he lit (`field.js › playCard`)
export const CARDS = {
  rot: {
    name: 'rotation',
    text: 'Une rotation conserve les longueurs et les angles.',
    needs: ['centre', 'angle', 'longueur'],
  },
  homo: {
    name: 'homothétie',
    text: 'Une homothétie de rapport $k$ multiplie les longueurs par $k$.',
    needs: ['centre', 'rapport', 'longueur'],
  },
  perp: {
    name: 'perpendiculaires',
    text: 'Deux droites perpendiculaires à une même droite sont parallèles.',
    needs: ['droit', 'droit'],
  },
  thales: {
    name: 'Thalès',
    text: 'Thalès : deux droites parallèles, des points alignés, des longueurs proportionnelles.',
    needs: ['paralleles', 'alignes'],
  },
  semblables: {
    name: 'semblables',
    text: 'Deux triangles qui ont deux angles égaux sont semblables.',
    needs: ['angle', 'angle'],
  },
  somme: {
    name: 'somme des angles',
    text: 'La somme des angles d’un triangle vaut $180^\\circ$.',
    needs: ['angle', 'angle'],
  },
};
/** A socket's words on the card. */
export const SOCKETS = {
  centre: 'un centre ⊙',
  angle: 'un angle ↻',
  longueur: 'une longueur',
  droit: 'un angle droit ⊾',
  paralleles: 'deux parallèles ∥',
  alignes: 'des points alignés',
  rapport: 'un rapport $k$',
};

// ── the numbers of the story, re-computed by `story.test.js` ──
// the opening question: the wardrobe 216 × 63 cm lying on its back, the ceiling at 220 cm (written in `hook`)
// place 1: the desk, the wall shelves, the shoe cabinet, the four displays of PRÉVOIR
export const MAGASIN_SET = {
  desk: { plateau: 47, hinge: 74, width: 83, weight: 13, wardrobe: 63, turn: 90 },
  shelves: { tablet: 59, gap: 31, thick: 2.2 },
  shoe: { tablet: 59, tilt: 1.5 },
  coin: { big: [37, 73], small: [37, 70] },
  tv: { arm: 43, turn: 75 },
  gigognes: { k: 0.85, big: 62, small: 52.7 },
  echelle: { top: 57, bottom: 72, height: 172, o: 76 },
};
// place 2: the van's floor, the ramp's foot, the block's cross; the copy's longer ramp
export const RAMPE_SET = { TF: 74, RF: 185, RD: 135, CD: 54, mirror: 41 };
/** The strips of Lucien's fiche: a datum of THIS van, a rule true for every figure, or what a line proves. */
export const STRIPS = {
  sait1: { role: 'data', text: '$(CD) \\perp (RF)$ et $(TF) \\perp (RF)$' },
  perp: { role: 'prop', text: 'deux droites perpendiculaires à une même droite sont parallèles' },
  par: { role: 'conc', text: '$(CD) \\parallel (TF)$' },
  rf: { role: 'data', text: '$RF = 185$ cm' },
  rot: { role: 'prop', text: 'une rotation conserve les longueurs' },
  al: { role: 'data', text: '$R, D, F$ alignés ; $R, C, T$ alignés' },
  thales: { role: 'prop', text: 'le théorème de Thalès' },
  recip: { role: 'prop', text: 'la réciproque du théorème de Thalès' },
  hom: { role: 'prop', text: 'une homothétie multiplie les longueurs par $k$' },
  quot: { role: 'conc', text: '$\\dfrac{RD}{RF} = \\dfrac{RC}{RT} = \\dfrac{CD}{TF}$' },
};
// place 3: the attic's section (cm), the hatch, the knee wall, the predictions, the broken roof, Rémi's slip
export const COMBLES_SET = {
  ME: 220,
  AM: 275,
  AH: 95,
  hatch: 77,
  other: 172,
  wall: 155,
  plateau: 47,
  hinge: 74,
  predict: [
    { at: 115, hatch: 88 },
    { at: 77.5, hatch: 67 },
    { at: 135, hatch: 101 },
  ],
  reverse: 96.25,
  bend: { x: 145, y: 130.5 },
  remi: 118.75,
};

const STORY0 = {
  title: 'Le jour du déménagement',
  subtitle: 'Prouver avant de porter',
  lead: '📦 Le déménagement',
  // Margaux's binder: the property cards the three places use (`field.js › playCard`)
  cards: CARDS,
  sockets: SOCKETS,
  hello:
    'Samedi, Margaux déménage. Élise, sa mère, a une règle : on ne porte rien et on ne coupe rien au hasard, on prouve d’abord. On y va !',
  // ── l’accroche: ONE real problem, answered by instinct, proved at the end ──
  hook: {
    ask: 'L’armoire de Margaux a été montée couchée : 216 cm de haut, 63 cm de profondeur. Le plafond est à 220 cm. Pourra-t-on la redresser ?',
    answers: [
      ['non', 'Non : en se redressant, elle touchera le plafond.'],
      ['oui', 'Oui : 216 cm, c’est moins que 220 cm.'],
      ['lent', 'Oui, si on la redresse lentement.'],
    ],
    after: 'Réponse notée. On la prouvera ensemble ce soir. En route pour le magasin !',
    right: 'non',
    key: K.remonter,
    proved: '$PC = 225$ cm, plus que $220$ cm',
    closeSay: 'Dernière étape : l’armoire du début, comme au brevet. Tu as toutes les cartes.',
    problem: {
      ask: 'L’armoire de Margaux, couchée sur le dos, est le rectangle $PTCQ$ (figure sans respecter l’échelle) : $P$ et $T$ au sol, $PT = 216$ cm, $TC = 63$ cm. Pour la redresser, on la fait tourner autour de $P$. Le plafond est à $220$ cm. 1) Pourquoi le coin $C$ reste-t-il à la distance $PC$ de $P$ ? 2) Calcule $PC$. 3) L’armoire touchera-t-elle le plafond ?',
      lines: [
        '$C$ reste à la distance $PC$ de $P$ car une [[rotation|homothétie]] de centre $P$ conserve les longueurs.',
        'Le triangle $PTC$ est rectangle en $T$ : $PC^2 = 216^2 + 63^2$, donc $PC =$ [[225]] cm.',
        'Quand $[PC]$ passe à la verticale, l’armoire [[touche|ne touche pas]] le plafond.',
      ],
    },
  },
  // ── the check-up: what the lesson stands on, the easy questions first; never evidence ──
  check: {
    title: 'Le check-up',
    intro: 'Un check-up avant le camion : rotation, homothétie, Pythagore, Thalès.',
    topics: {
      rotation: { name: 'La rotation' },
      droites: { name: 'Droites parallèles et perpendiculaires' },
      pythagore: { name: 'Le théorème de Pythagore' },
      homothetie: { name: 'L’homothétie' },
      thales: { name: 'Le théorème de Thalès' },
    },
    questions: [
      {
        topic: 'rotation',
        q: "Une rotation de centre $O$ envoie $A$ sur $A'$. Que sait-on ?",
        right: "$OA' = OA$",
        wrong: [
          ["$OA' = 2 \\times OA$", 'Cela, c’est une homothétie de rapport $2$.'],
          ["$AA' = OA$", 'Seulement pour un angle de $60^\\circ$.'],
        ],
      },
      {
        topic: 'droites',
        q: 'Deux droites perpendiculaires à une même droite sont…',
        right: 'parallèles',
        wrong: [
          ['perpendiculaires entre elles', 'Chacune fait un angle droit avec la troisième, pas avec l’autre.'],
          [
            'sécantes',
            'Deux droites qui se coupent ne peuvent pas être toutes deux perpendiculaires à la même droite.',
          ],
        ],
      },
      {
        topic: 'pythagore',
        q: 'Un rectangle de $3{,}3$ m sur $5{,}6$ m : sa diagonale mesure…',
        right: '$6{,}5$ m',
        wrong: [
          ['$8{,}9$ m', '$8{,}9$, c’est $3{,}3 + 5{,}6$ : on a ajouté les côtés.'],
          ['$2{,}3$ m', '$2{,}3$, c’est $5{,}6 - 3{,}3$ : on a soustrait.'],
        ],
      },
      {
        topic: 'homothetie',
        q: 'Une homothétie de rapport $2{,}5$ : un segment de $3{,}8$ cm devient…',
        right: '$9{,}5$ cm',
        wrong: [
          ['$6{,}3$ cm', '$6{,}3$, c’est $3{,}8 + 2{,}5$ : on a ajouté le rapport.'],
          ['$1{,}52$ cm', '$1{,}52$, c’est $3{,}8 \\div 2{,}5$ : un rapport plus grand que $1$ agrandit.'],
        ],
      },
      {
        topic: 'thales',
        q: '$M \\in [AB]$, $N \\in [AC]$, $(MN) \\parallel (BC)$ ; $AM = 4{,}6$, $AB = 13{,}8$, $BC = 11{,}7$. Combien mesure $MN$ ?',
        right: '$3{,}9$',
        wrong: [
          ['$7{,}8$', '$7{,}8$, c’est $11{,}7 \\times 9{,}2 \\div 13{,}8$ : $9{,}2$, c’est $MB$, pas $AM$.'],
          ['$35{,}1$', '$35{,}1$, c’est $11{,}7 \\times 13{,}8 \\div 4{,}6$ : le quotient est retourné.'],
        ],
      },
    ],
  },
  // ── the places, in order; `key`: the window each one opens; `module`: the pack's module it completes ──
  places: [
    {
      id: 'magasin',
      name: 'Le magasin',
      icon: '🛠️',
      key: K.donnees,
      module: 1,
      set: {
        ...MAGASIN_SET,
        dire1: [
          r('ce que Margaux veut savoir, puis les mesures qui servent'),
          w('toutes les mesures de l’étiquette', 'Le bureau avait six mesures ; trois suffisaient.'),
          w(
            'le dessin, pour voir ce qui a l’air vrai',
            'Les tablettes avaient l’air parallèles avant les équerres : seules les équerres l’ont prouvé.',
            'apparence',
          ),
        ],
        dire2: [
          r('chacune de ses cases trouve sa mesure sur le meuble'),
          w(
            'elle parle de la même chose que la question',
            'La carte homothétie parlait de longueurs, comme Margaux : il lui manquait un rapport.',
          ),
          w('on a allumé beaucoup de mesures', 'Sur le bureau, des mesures allumées n’ont servi à rien.'),
        ],
        trapList: [
          r('Ce n’est pas prouvé : aucune mesure ne le dit'),
          w(
            'C’est prouvé : ça se voit',
            'Aucune équerre n’est posée sur ce meuble : le dessin seul ne prouve rien.',
            'apparence',
          ),
          w(
            'C’est prouvé : elles ont la même longueur',
            'Deux tablettes de même longueur peuvent pencher.',
            'apparence',
          ),
        ],
        remiList: [
          r('Sa carte a besoin de ce que Margaux veut prouver'),
          w('Il a allumé les mauvaises mesures', 'Les deux angles droits sont bien les mesures utiles.'),
          w(
            'Rien : les tablettes sont parallèles',
            'Sa carte commence par « si deux droites sont parallèles » : c’est la question.',
            'circulaire',
          ),
        ],
        copy: {
          ask: 'Tablettes $[AB]$, $[CD]$, montant $[BD]$ (hors échelle) : $\\widehat{ABD} = \\widehat{CDB} = 90^\\circ$, $AB = 59$ cm, $BD = 31$ cm. 1) Quelles mesures servent à prouver que les tablettes sont parallèles ? 2) Quelle propriété ? 3) Conclus.',
          lines: [
            'Les mesures qui servent : [[2]] angles droits ; la longueur $AB$ [[ne sert pas|sert]].',
            'La propriété : deux droites [[perpendiculaires|parallèles]] à une même droite sont parallèles.',
            'Donc les tablettes $(AB)$ et $(CD)$ sont [[parallèles|perpendiculaires]].',
          ],
        },
      },
    },
    {
      id: 'rampe',
      name: 'La rampe',
      icon: '🚚',
      key: K.rediger,
      module: 2,
      set: {
        ...RAMPE_SET,
        strips: STRIPS,
        dire1: [
          r('une règle vraie pour toutes les figures'),
          w('une mesure de la figure', '$74$ cm est la hauteur de ce camion : elle va après « On sait que ».', 'role'),
          w(
            'ce qu’on veut prouver',
            '$(CD) \\parallel (TF)$ est ce que la ligne 1 prouve : il vient après « Donc ».',
            'role',
          ),
        ],
        dire2: [
          r('ce qu’elle prouve sert à la ligne 2'),
          w('parce qu’elle est plus courte', 'La longueur d’une ligne ne dit rien de son ordre.'),
          w(
            'on peut les écrire dans n’importe quel ordre',
            'Sans la ligne 1, Thalès n’a pas ses deux droites parallèles.',
            'saut',
          ),
        ],
        // Rémi's fiches: three lines each; `breaks`: where Lucien stops reading ('aucune' when it convinces him)
        fiches: [
          {
            title: 'Le miroir pivotant',
            lines: [
              "On sait que $B'$ est l’image de $B$ par la rotation de centre $O$, et $OB = 41$ cm.",
              'Or une rotation conserve les longueurs.',
              "Donc $OB' = 41$ cm.",
            ],
            breaks: 'aucune',
          },
          {
            title: 'La rampe du voisin',
            lines: [
              'On sait que $(MN) \\perp (AB)$ et $(PQ) \\perp (AB)$.',
              'Or, d’après le théorème de Thalès…',
              'Donc $\\dfrac{AM}{AP} = \\dfrac{MN}{PQ}$.',
            ],
            breaks: 'or',
          },
          {
            title: 'L’étagère du salon',
            lines: [
              'On sait que $(EF) \\parallel (GH)$.',
              'Or deux droites perpendiculaires à une même droite sont parallèles.',
              'Donc $(EF) \\parallel (GH)$.',
            ],
            breaks: 'sait',
          },
          {
            title: 'Le cadre du lit',
            lines: [
              'On sait que $(AB) \\perp (BC)$ et $(DC) \\perp (BC)$.',
              'Or deux droites perpendiculaires à une même droite sont parallèles.',
              'Donc $(AB) \\parallel (DC)$.',
            ],
            breaks: 'aucune',
          },
        ],
        breakList: [
          ['aucune', 'Elle convainc Lucien'],
          ['sait', 'Elle casse à « On sait que »'],
          ['or', 'Elle casse à « Or »'],
        ],
        breakWhy: {
          aucune: 'Lis chaque « Or » : a-t-il, dans « On sait que », tout ce qu’il lui faut ?',
          sait: 'Ce « On sait que » est une mesure du meuble, ou ce qu’on veut prouver ?',
          or: 'Cette règle trouve-t-elle tout ce qu’il lui faut dans « On sait que » ?',
        },
        trapList: [
          r('Pas convaincante : une rotation ne relie pas ces angles droits au parallèle'),
          w('Convaincante : les trois phrases sont vraies', 'Une rotation ne dit rien de deux angles droits.', 'lien'),
          w(
            'Convaincante : la conclusion est juste',
            'Une conclusion juste ne suffit pas : il faut la règle qui y mène.',
            'lien',
          ),
        ],
        remiList: [
          r('Il a échangé la règle et les mesures'),
          w('Il s’est trompé de propriété', 'Sa propriété est la bonne : c’est sa place qui ne va pas.', 'role'),
          w(
            'Rien : les trois lignes sont vraies',
            'Après « On sait que », Lucien attend ce qu’on a mesuré sur ce camion.',
            'role',
          ),
        ],
        copy: {
          ask: 'Une rampe plus longue (hors échelle) : $TF = 69$ cm, $RF = 230$ cm, $RD = 130$ cm ; $R, D, F$ et $R, C, T$ alignés ; $(CD) \\perp (RF)$ et $(TF) \\perp (RF)$. 1) Démontre que $(CD) \\parallel (TF)$. 2) Calcule $CD$.',
          lines: [
            'Or deux droites [[perpendiculaires|parallèles]] à une même droite sont parallèles.',
            'Donc $(CD)$ et $(TF)$ sont [[parallèles|perpendiculaires]].',
            'D’après [[le théorème de Thalès|sa réciproque]], $\\dfrac{130}{230} = \\dfrac{CD}{69}$ donc $CD =$ [[39]] cm.',
          ],
        },
      },
    },
    {
      id: 'combles',
      name: 'Sous le toit',
      icon: '🏠',
      key: K.remonter,
      module: 3,
      set: {
        ...COMBLES_SET,
        pickList: [
          { id: 'debout', text: 'la trappe debout', right: true },
          { id: 'place', text: 'la place au-dessus de $H$', right: true },
          { id: 'pente', text: 'la pente $[AE]$' },
          { id: 'sol', text: 'le sol $[AM]$' },
        ],
        hatchCards: [
          r('rotation'),
          w('homothétie', 'Une homothétie change les longueurs, sauf de rapport $1$ : elle ne garde pas $77$ cm.'),
          w('perpendiculaires', 'Cette carte prouve un parallélisme, pas une longueur.'),
        ],
        parCards: [
          r('perpendiculaires'),
          w('Thalès', 'Thalès demande déjà deux droites parallèles : c’est ce qu’on cherche ici.', 'circulaire'),
          w('rotation', 'Une rotation garde des longueurs : elle ne dit rien de deux droites parallèles.'),
        ],
        hkCards: [
          r('Thalès'),
          r('homothétie de centre $A$'),
          w('rotation', 'La perche n’a pas tourné : elle a glissé sous la pente.'),
        ],
        compareList: [
          r('touche la pente'),
          w('ne touche pas la pente', 'Debout, la trappe mesure $77$ cm ; au-dessus de $H$, il n’y a que $76$ cm.'),
        ],
        dire1: [
          r('chercher les deux longueurs à comparer'),
          w(
            'calculer tout ce qu’on peut avec les mesures',
            'La longueur de la pente se calcule, et elle ne servait à rien.',
          ),
          w('regarder le dessin', 'Au-dessus de $H$, $1$ cm d’écart, c’est $2$ pixels.', 'apparence'),
        ],
        dire2: [
          r('Thalès a besoin des deux parallèles qu’elle prouve'),
          w('pour avoir plus d’étapes', 'Une étape de trop ne prouve rien de plus.'),
          w(
            'elles donnent toutes deux la même chose',
            'L’une prouve un parallélisme, l’autre une égalité de quotients.',
            'saut',
          ),
        ],
        trapList: [
          r('Rémi n’a pas le droit : $A$, $B$ et $E$ ne sont pas alignés'),
          w(
            'Rémi a raison : c’est le même calcul',
            'La pente plie en $B$ : la perche ne lira pas $76$ cm ici.',
            'alignement',
          ),
          w(
            'Rémi a raison : la pente monte toujours',
            'Elle monte, mais pas en ligne droite : Thalès n’a pas ses points alignés.',
            'alignement',
          ),
        ],
        remiList: [
          r('Il a renversé un des deux quotients'),
          w('Il a pris la mauvaise propriété', 'Thalès est la bonne carte ici.'),
          w(
            'Rien : $118{,}75$ cm, c’est la place',
            'Au-dessus de $H$, la pente n’est même pas à $118{,}75$ cm : le plafond plat est à $220$ cm.',
            'inverse',
          ),
        ],
        copy: {
          ask: 'Sous un toit (hors échelle) : $(ME) \\perp (AM)$, $ME = 230$ cm, $AM = 290$ cm, $AH = 87$ cm. La trappe $[HT]$, de $66$\u00a0cm, tourne autour de $H$ ; ouverte, elle est verticale, sous $K \\in [AE]$. 1) Justifie que $(HK) \\parallel (ME)$. 2) Calcule $HK$. 3) La trappe ouverte touchera-t-elle la pente ?',
          lines: [
            '$(HK)$ et $(ME)$ sont perpendiculaires à [[(AM)|(AE)|(HT)]] : elles sont parallèles.',
            'D’après le théorème de Thalès, $HK =$ [[69]] cm.',
            'Une [[rotation|homothétie]] garde $66$ cm et $66 < 69$ : la trappe [[ne touche pas|touche]] la pente.',
          ],
        },
      },
    },
  ],
  // ── the windows: what he has just lived, stated (A7), in the order of the keys ──
  windows: {
    [K.donnees]: {
      icon: '🔎',
      title: 'Des données à la propriété',
      idea: 'Une propriété a des hypothèses et une conclusion. On l’utilise quand chacune de ses hypothèses est une donnée de la figure, ou a déjà été prouvée ; sa conclusion doit être ce qu’on cherche. Une donnée qu’aucune hypothèse n’utilise est inutile.',
      formula:
        "H,\\ 90^\\circ,\\ 47 \\text{ cm} \\quad\\to\\quad \\text{rotation} \\quad\\to\\quad HB' = 47 \\text{ cm}",
      method: [
        'Je lis ce qu’on cherche.',
        'Je cherche une propriété dont la conclusion lui ressemble.',
        'Je vérifie chacune de ses hypothèses dans les données.',
      ],
      trap: 'Ce qui a l’air vrai sur la figure n’est pas une donnée. Une propriété qui suppose ce qu’on cherche ne prouve rien.',
      exam: {
        ask: 'Deux tablettes $[AB]$ et $[CD]$ sur un montant $[BD]$ : $\\widehat{ABD} = 90^\\circ$, $\\widehat{CDB} = 90^\\circ$, $AB = 59$ cm. Sont-elles parallèles ?',
        answer: [
          'Données utiles : les deux angles droits ; $AB = 59$ cm ne sert pas.',
          'Deux droites perpendiculaires à une même droite sont parallèles : $(AB) \\parallel (CD)$.',
        ],
      },
      short: 'la bonne carte',
      lab: { kind: 'etabli', first: 0 },
    },
    [K.rediger]: {
      icon: '✍️',
      title: 'Rédiger une démonstration',
      idea: 'Une démonstration est une suite d’étapes. Chaque étape : On sait que (les données utiles) ; Or (une propriété vraie pour toutes les figures) ; Donc (sa conclusion). La conclusion d’une étape peut devenir une donnée de l’étape suivante : on enchaîne.',
      formula: '(CD) \\perp (RF),\\ (TF) \\perp (RF) \\ \\to\\ \\text{Or …} \\ \\to\\ (CD) \\parallel (TF)',
      method: [
        'J’écris les données utiles après « On sait que ».',
        'J’écris la propriété après « Or ».',
        'J’écris la conclusion après « Donc » ; si elle sert, je la reprends à l’étape suivante.',
      ],
      trap: 'Une mesure après « Or », ou la question après « On sait que », et l’étape ne prouve plus rien. Des phrases vraies ne font pas une démonstration si « Or » ne les relie pas.',
      exam: {
        ask: 'Une rampe : $TF = 74$ cm, $RF = 185$ cm, une cale $[CD]$ perpendiculaire au sol à $RD = 135$ cm du pied. Calcule $CD$.',
        answer: [
          'On sait que $(CD) \\perp (RF)$ et $(TF) \\perp (RF)$ ; or deux perpendiculaires à une même droite sont parallèles ; donc $(CD) \\parallel (TF)$.',
          'D’après Thalès, $\\dfrac{135}{185} = \\dfrac{CD}{74}$, donc $CD = 54$ cm.',
        ],
      },
      short: 'on sait que, or, donc',
      lab: { kind: 'rampe', first: 135 },
    },
    [K.remonter]: {
      icon: '🧭',
      title: 'Remonter la question',
      idea: 'Pour calculer une grandeur, on part de la question : quelle propriété la donne ? De quoi a-t-elle besoin ? Chaque besoin devient une nouvelle question, jusqu’à n’avoir que des données. Puis on rédige les étapes dans l’ordre, des données vers la réponse.',
      formula:
        '? \\quad\\leftarrow\\quad HK \\quad\\leftarrow\\quad \\text{Thalès} \\quad\\leftarrow\\quad (HK) \\parallel (ME) \\quad\\leftarrow\\quad \\text{deux angles droits}',
      method: [
        'J’écris ce qu’on cherche.',
        'Je remonte : la propriété, puis ses hypothèses, puis les leurs.',
        'Je redescends en rédigeant une étape par propriété.',
      ],
      trap: 'Avant d’utiliser une configuration, je vérifie ses hypothèses : sur le toit brisé, les points n’étaient pas alignés.',
      exam: {
        ask: 'Sous une pente droite, $AM = 275$ cm, $ME = 220$ cm, $(ME) \\perp (AM)$. Une trappe de $77$ cm tourne autour de $H$, avec $AH = 95$ cm. Touchera-t-elle la pente ?',
        answer: [
          'Debout, elle mesure $77$ cm (rotation) ; $(HK) \\parallel (ME)$ (deux perpendiculaires).',
          'Thalès : $HK = 220 \\times 95 \\div 275 = 76$ cm, moins que $77$ : elle touche.',
        ],
      },
      short: 'partir de la question',
      lab: { kind: 'toit', first: 95 },
    },
  },
  // ── the mistake families (A8) ──
  families: {
    apparence: { name: 'Ce qui a l’air vrai pris pour une donnée' },
    circulaire: { name: 'Une propriété qui suppose ce qu’on veut prouver' },
    role: { name: 'Une mesure et une règle échangées' },
    saut: { name: 'Une propriété utilisée avant d’avoir ses hypothèses' },
    lien: { name: 'Des phrases vraies qu’aucune règle ne relie' },
    alignement: { name: 'Thalès sur des points non alignés' },
    inverse: { name: 'Un quotient retourné' },
  },
  // ── the last round: on the road, the sort, the opening problem written ──
  rush: {
    title: 'La dernière épreuve',
    intro: 'Cinq questions sur la route, quatre fiches à trier, puis l’armoire du début.',
    questions: [
      {
        key: K.donnees,
        q: "$A'$ est l’image de $A$ par une rotation de centre $O$ ; $OA = 8{,}7$ cm. $OA'$ mesure…",
        right: '8,7 cm',
        wrong: [
          ['17,4 cm', '$17{,}4$, c’est $2 \\times 8{,}7$ : une rotation garde les longueurs.'],
          ['4,35 cm', '$4{,}35$, c’est la moitié : une rotation garde les longueurs.'],
        ],
      },
      {
        key: K.rediger,
        q: 'Dans une étape, après « Or », on écrit…',
        right: 'une propriété',
        wrong: [
          ['une donnée de la figure', 'Une donnée de la figure va après « On sait que ».'],
          ['la conclusion', 'La conclusion vient après « Donc ».'],
        ],
      },
      {
        key: K.donnees,
        q: "Une homothétie de centre $O$ envoie $A$ sur $A'$, sur la même demi-droite ; $OA = 6{,}8$ cm, $OA' = 8{,}5$ cm. Son rapport est…",
        right: '1,25',
        wrong: [
          ['1,7', '$1{,}7$, c’est $8{,}5 - 6{,}8$ : un rapport se calcule par un quotient.'],
          ['0,8', '$0{,}8$, c’est $6{,}8 \\div 8{,}5$ : l’image est au numérateur.'],
        ],
      },
      {
        key: K.rediger,
        q: 'La conclusion d’une étape peut servir…',
        right: 'de donnée à l’étape suivante',
        wrong: [
          [
            'de propriété à l’étape suivante',
            'Une propriété est vraie pour toutes les figures : une conclusion parle de celle-ci.',
          ],
          ['à rien', 'La conclusion de la ligne 1 a donné ses parallèles à Thalès.'],
        ],
      },
      {
        key: K.donnees,
        q: 'Une rotation conserve…',
        right: 'les longueurs, les angles et les aires',
        wrong: [
          ['les longueurs seulement', 'Le plateau tourné gardait aussi ses angles droits.'],
          ['la direction des droites', 'Le plateau tourné n’a plus la même direction.'],
        ],
      },
    ],
    // four fiches: convincing or not — each choice a reason (never a bare verdict)
    sort: [
      {
        key: K.rediger,
        text: '📋 On sait que $(d_1) \\perp (\\Delta)$ et $(d_2) \\perp (\\Delta)$ ; or deux perpendiculaires à une même droite sont parallèles ; donc $(d_1) \\parallel (d_2)$.',
        choices: [
          r('convaincante'),
          w('pas convaincante', 'Chaque « Or » trouve ses deux angles droits dans « On sait que ».', 'lien'),
        ],
      },
      {
        key: K.donnees,
        text: '📋 On sait que $(AB)$ et $(CD)$ ont l’air parallèles ; or, d’après Thalès…',
        choices: [
          r('pas convaincante'),
          w('convaincante', 'Avoir l’air parallèles n’est pas une donnée.', 'apparence'),
        ],
      },
      {
        key: K.rediger,
        text: "📋 On sait que $A'$ est l’image de $A$ par la rotation de centre $O$ ; or une rotation conserve les longueurs ; donc $OA' = OA$.",
        choices: [
          r('convaincante'),
          w('pas convaincante', 'La donnée, la règle et la conclusion sont chacune à leur place.', 'lien'),
        ],
      },
      {
        key: K.rediger,
        text: '📋 On sait qu’une homothétie de rapport $3$ multiplie les longueurs par $3$ ; or $OA = 2$ cm ; donc…',
        choices: [
          r('pas convaincante'),
          w(
            'convaincante',
            'La règle est après « On sait que », la mesure après « Or » : elles sont échangées.',
            'role',
          ),
        ],
      },
    ],
  },
  // ── the places' fixed sentences (each one is a line of the voice; a function is built on HIS numbers: text only) ──
  talk: {
    magasin: {
      hello: 'Le magasin, rayon chambre : Margaux choisit, Anaïs la vendeuse montre.',
      goalDesk: 'Le bureau rabattable',
      goalShelves: 'L’étagère murale',
      desk: 'Le plateau du bureau tourne autour de sa charnière. Tire le plateau.',
      deskHow: 'Tire le bout du plateau.',
      deskPlayQ: 'Abaisse le plateau du bureau.',
      deskAsk: 'Margaux : « Dans ma chambre, l’armoire sera à 63 cm du mur. Ouvert, le plateau la touchera-t-il ? »',
      cardQ: 'Allume les mesures qui servent, pose une carte sur la flèche, puis Essayer.',
      cardHow: 'Touche une mesure pour l’allumer ; tire une carte jusqu’à la flèche.',
      tryBtn: 'Essayer ▸',
      deskCardQ: 'Ouvert, le plateau avance de combien ? Touchera-t-il l’armoire ?',
      shelvesCardQ: 'Les deux tablettes seront-elles parallèles ?',
      coinCardQ: 'Les deux étagères d’angle ont-elles la même forme ?',
      tvCardQ: 'Tourné, l’écran reste-t-il à 43 cm du pivot ?',
      gigCardQ: 'Quelle longueur pour la petite table ?',
      echCardQ: 'Que dit le croisement des sangles ?',
      echFew: 'Ta carte marche, mais sans les longueurs des tablettes elle ne dit rien des sangles.',
      noCard: 'Pose d’abord une carte sur la flèche.',
      stallCentre: 'Pour cette carte, il faut un centre : aucune mesure allumée n’en donne un.',
      stallAngle: 'Pour cette carte, il faut un angle : aucune mesure allumée n’en donne un.',
      stallAngleOne: 'Pour cette carte, il faut deux angles : tu en as allumé un.',
      stallLongueur: 'Pour cette carte, il faut une longueur : aucune mesure allumée n’en donne une.',
      stallDroit: 'Pour cette carte, il faut un angle droit : aucune mesure allumée n’en donne un.',
      stallDroitOne: 'Il faut deux angles droits sur la même droite : tu en as allumé un.',
      stallParalleles: 'Pour cette carte, il faut deux droites parallèles : aucune mesure allumée ne le dit.',
      stallAsked: 'Ta carte demande deux droites parallèles : c’est justement ce que Margaux veut savoir.',
      stallAlignes: 'Pour cette carte, il faut des points alignés : aucune mesure allumée ne le dit.',
      stallRapport: 'Il faut un rapport : aucune mesure allumée n’en donne un.',
      other: 'Ta carte marche, mais elle ne prouve pas ce que Margaux veut savoir.',
      desk74: 'Ta carte a fait tourner les 74 cm sous la charnière : ce n’est pas le plateau.',
      desk83: 'Ta carte a fait tourner les 83 cm : c’est la largeur du bureau, pas le plateau.',
      deskOk: 'Prouvé : ouvert, le plateau avance de 47 cm, et l’armoire est à 63 cm. Il ne la touchera pas.',
      unused: (list) => `${list} : n’a pas servi.`,
      shelves: 'Margaux : « Les deux tablettes seront-elles parallèles ? Je veux y poser mes livres debout. »',
      shelvesOk: 'Prouvé : les deux tablettes sont parallèles. Les livres tiendront debout.',
      anais1: 'Anaïs : « Une carte ne marche que si chacune de ses cases a sa mesure. »',
      anais2: 'Anaïs : « Sur chaque meuble, il y avait des mesures qui ne servaient à rien. »',
      dire1Q: 'Avant de choisir une carte, on regarde d’abord…',
      named1: 'Oui : d’abord ce qu’on veut savoir, puis les mesures qui servent.',
      dire2Q: 'Une carte marche quand…',
      named2: 'Oui : chaque case a trouvé sa mesure.',
      predict: 'Anaïs montre d’autres meubles. Pour chacun : la carte, ses mesures, puis Essayer.',
      predNext: 'Un autre meuble arrive.',
      predOk: 'Bien vu : ta carte prouve ce que Margaux voulait savoir.',
      coinAsk: 'Margaux : « Ces deux étagères d’angle ont-elles la même forme ? »',
      coinOk: 'Prouvé : les troisièmes angles sont 70° et 73°, les deux étagères ont la même forme.',
      coinSomme: 'Ta carte donne les troisièmes angles, pas la même forme.',
      coinFew: 'Avec ces angles-là, ta carte ne trouve pas deux paires d’angles égaux.',
      tvAsk: 'Margaux : « Tourné, l’écran reste-t-il à 43 cm du pivot ? »',
      tvOk: 'Prouvé : tourné de 75°, le bras mesure toujours 43 cm.',
      gigAsk: 'Margaux : « Quelle longueur pour le plateau de la petite table ? »',
      gigOk: 'Prouvé : la petite table mesure 0,85 fois 62, soit 52,7 cm.',
      echAsk: 'Margaux : « Que disent les sangles croisées de l’étagère échelle ? »',
      echOk: 'Prouvé : les sangles se coupent en O, et OA sur OC égale 57 sur 72.',
      reverse: 'Sur l’étagère de bains, un seul angle droit est marqué.',
      reverseQ: 'Pour que cette carte marche, où faut-il poser l’équerre ?',
      reverseHow: 'Touche un coin du meuble.',
      revFloor: 'Cet angle droit n’est pas sur la même droite que l’autre.',
      revFront: 'Là, l’équerre mesure le bout de la tablette, pas son appui.',
      revOk: 'Deux angles droits sur le même montant : la carte marche.',
      trap: 'Rémi, venu aider : « Le meuble à chaussures ? Ses tablettes sont parallèles, ça se voit. »',
      trapQ: 'Les tablettes du meuble à chaussures sont-elles parallèles ?',
      level: 'Une bulle de niveau n’est pas au milieu : l’air vrai ne prouve rien.',
      remi: 'La carte de Rémi commence par « si deux droites sont parallèles ».',
      remiCardQ: 'Si deux droites sont parallèles, une perpendiculaire à l’une l’est à l’autre.',
      remiQ: 'Qu’a fait Rémi ?',
      remiOk: 'Oui : sa carte commence par ce que Margaux veut savoir.',
      copy: 'Pour finir au magasin : l’étagère murale, comme au brevet.',
    },
    rampe: {
      hello: 'La rue de l’ancien appartement : une planche sert de rampe au camion.',
      goalCale: 'La cale',
      goalHeight: 'La hauteur de la cale',
      sag: 'Lucien pousse le diable chargé de livres sur la rampe : au milieu, la planche plie. Il redescend.',
      cale: 'Lucien : « Il faut une cale, là, sur la croix. »',
      caleQ: 'Pose la cale sur la croix de craie.',
      caleHow: 'Tire la cale le long du trottoir.',
      caleDone: 'La cale tient debout. L’équerre de Lucien marque un angle droit à son pied.',
      row1: 'Lucien : « Prouve-moi d’abord que la cale sera parallèle au camion. »',
      row1Q: 'Ligne 1 : glisse chaque bande à sa place.',
      rowHow: 'Tire une bande jusqu’à une case de la fiche.',
      propInSait: 'Cette phrase est vraie pour toutes les droites du monde : ce n’est pas une mesure de ce camion.',
      concInSait: 'Lucien ne le sait pas encore : c’est ce que la fiche doit lui prouver.',
      dataInOr: 'Cette phrase n’est vraie que pour ce camion : après « Or », Lucien attend une règle.',
      dataInDonc: 'Cette phrase, Lucien l’a mesurée : la ligne doit prouver autre chose.',
      propInDonc: 'Une règle vraie partout n’est pas ce que la ligne prouve.',
      rfInSait: 'Cette longueur est bien une mesure du camion, mais elle ne dit rien d’un angle droit.',
      rotInOr: 'Une rotation ne dit rien de deux angles droits : elle ne relie pas ces mesures au parallèle.',
      notHere: 'Cette bande ne va pas dans cette ligne.',
      row1Done: 'Lucien : « D’accord pour le parallèle. »',
      row2: 'Lucien : « Maintenant, combien je scie ? »',
      row2Q: 'Ligne 2 : descends ce que la ligne 1 a prouvé, puis complète.',
      saut: 'Thalès a besoin de deux droites parallèles : ta ligne « On sait que » ne les donne pas.',
      recipInOr: 'La réciproque prouve un parallèle : ici, Lucien cherche une longueur.',
      homInOr: 'Ta carte demande un centre et un rapport : la fiche ne les donne pas.',
      row2Done: 'Ligne 2 : les quotients égaux de Thalès.',
      heightQ: 'Ligne 3 : combien mesure la cale ?',
      heightSmall: 'tape le nombre, en cm',
      sawGo: 'Scier ▸',
      low: (v, gap) => `Ta cale de ${his(v)} cm laisse ${his(gap)} cm sous la rampe.`,
      high: (v, d) => `Ta cale de ${his(v)} cm ne passe pas : elle bute ${his(d)} cm trop haut.`,
      over: (v) => `${his(v)} cm : plus haut que le plancher du camion.`,
      sawOk: 'La cale tient sous la rampe, la planche est droite : le diable monte.',
      dire1Q: 'Dans une ligne de la fiche, après « Or », on écrit…',
      named1: 'Oui : après « Or », une règle vraie partout.',
      dire2Q: 'Pourquoi la ligne 1 avant la ligne 2 ?',
      named2: 'Oui : on enchaîne, ce qu’une ligne prouve sert à la suivante.',
      predict: 'Rémi a écrit des fiches pour les autres charges. Lucien les lit une par une.',
      predQ: 'Lucien sera-t-il convaincu ? Où la fiche casse-t-elle ?',
      predNext: 'Une autre fiche arrive.',
      predOk: 'Bien vu : Lucien lit la fiche jusqu’où tu l’avais dit.',
      reverse: 'La fiche de la vaisselle n’a pas de ligne « On sait que ».',
      reverseQ: 'Touche, sur la paroi du camion, les angles droits qu’il faut.',
      reverseHow: 'Touche une marque d’angle droit.',
      revOther: 'Cet angle droit n’est pas sur la même droite que l’autre.',
      revOk: 'Deux angles droits sur le même montant : la fiche tient.',
      trap: 'Rémi : « Ma fiche pour la rampe : trois phrases vraies. »',
      trapQ: 'Lucien sera-t-il convaincu ?',
      trapOk: 'Exact : trois phrases vraies ne font pas une preuve.',
      remi: 'Rémi a écrit une autre fiche pour la rampe.',
      remiQ: 'Qu’a fait Rémi ?',
      remiOk: 'Oui : la règle va après « Or », les mesures après « On sait que ».',
      copy: 'Pour finir dans la rue : une fiche, comme au brevet.',
    },
    combles: {
      hello: 'Voici la nouvelle chambre de Margaux, sous le toit, vue en coupe : le sol, la pente, le plafond plat.',
      goalHatch: 'La trappe',
      goalDesk: 'Le bureau contre le muret',
      plan: 'Élise déroule le plan du menuisier : une trappe s’ouvrira vers le haut, autour de sa charnière $H$.',
      ask: 'Margaux : « Le menuisier perce le plancher lundi. Ouverte, la trappe touchera-t-elle la pente ? »',
      near: 'Margaux : « À 1 cm près, le dessin ne tranche pas. »',
      askCardQ: 'Ouverte, la trappe touchera-t-elle la pente ?',
      askOpenQ: 'Quelle longueur comparer à quelle longueur ?',
      splitQ: 'Touche le « ? » de la question.',
      splitHow: 'Le « ? » est sur la coupe, au-dessus de la trappe.',
      pickQ: 'Touche sur la coupe les deux longueurs à comparer.',
      pickHow: 'Touche une longueur en pointillés.',
      pickSlope: 'La longueur de la pente ne dit pas à quelle hauteur elle passe au-dessus de $H$.',
      pickFloor: '275 cm est au sol : la trappe, elle, monte.',
      pickOk: 'Deux longueurs à comparer : la trappe debout, et la place au-dessus de $H$.',
      turnQ: 'Redresse la trappe autour de sa charnière.',
      turnHow: 'Tire le bout de la trappe.',
      hatchCardQ: 'Quelle carte garantit que la trappe mesure toujours 77 cm debout ?',
      hatchStep: 'La trappe tourne de 90° autour de $H$ : une rotation garde ses 77 cm.',
      poleQ: 'Porte la perche de $M$ jusqu’à $H$.',
      poleHow: 'Tire la perche le long du sol.',
      poleDone: 'La perche se tasse sous la pente, au-dessus de $H$. Sa hauteur : un point d’interrogation.',
      parQ: 'Pourquoi la perche est-elle parallèle au mur du fond $(ME)$ ? Quelle carte ?',
      parStep: 'Deux droites perpendiculaires au sol : la perche est parallèle à $(ME)$.',
      hkQ: 'Quelle carte donne la hauteur $HK$ de la perche ?',
      hkStep: 'Avec les droites parallèles et les points alignés : $\\dfrac{AH}{AM} = \\dfrac{HK}{ME}$.',
      typeQ: 'Combien mesure $HK$ ?',
      typeSmall: 'tape le nombre, en cm',
      poleHigh: (v) => `Ta perche de ${his(v)} cm passerait au-dessus de la pente.`,
      poleLow: (v, d) => `Ta perche de ${his(v)} cm s’arrête ${his(d)} cm sous la pente.`,
      poleOk: 'La perche touche la pente : 76 cm au-dessus de $H$.',
      compareQ: 'La trappe debout, 77 cm ; la place au-dessus de $H$, 76 cm. La trappe…',
      openQ: 'Lucien, en bas, pousse la trappe.',
      openBtn: 'Ouvrir ▸',
      knock: 'Toc : la trappe bute contre la pente, juste avant d’être droite.',
      elise: 'Élise : « Le menuisier mettra la charnière de l’autre côté. »',
      other:
        'De l’autre côté, à 172 cm de $A$, il y a 137,6 cm au-dessus de la charnière : la trappe s’ouvre sans rien toucher.',
      desk: 'Le bureau du magasin est vissé sur le muret, à 155 cm de $A$. Sa charnière est à 74 cm du sol.',
      deskAsk: 'Margaux : « Le 74 cm de l’étiquette ! Fermé, le plateau tiendra-t-il sous la pente ? »',
      roomQ: 'Quelle place y a-t-il sous la pente, au-dessus du muret ?',
      roomSmall: 'tape le nombre, en cm',
      roomHigh: (v) => `Ta perche de ${his(v)} cm passerait au-dessus de la pente, contre le muret.`,
      roomLow: (v, d) => `Ta perche de ${his(v)} cm s’arrête ${his(d)} cm sous la pente.`,
      roomOk: 'La perche contre le muret touche la pente : 124 cm.',
      topQ: 'Fermé, à quelle hauteur monte le bout du plateau ?',
      topSmall: 'tape le nombre, en cm',
      topNo: (v) => `Le plateau fermé ne monte pas à ${his(v)} cm : regarde la charnière et le plateau.`,
      topOk: '121 cm, moins que 124 cm : le plateau tient, avec 3 cm de marge.',
      dire1Q: 'Pour savoir si la trappe touche, on a commencé par…',
      named1: 'Oui : d’abord les deux longueurs à comparer.',
      dire2Q: 'Pour la place au-dessus de $H$, pourquoi la carte perpendiculaires avant Thalès ?',
      named2: 'Oui : Thalès avait besoin de ces deux parallèles.',
      predict: 'Le menuisier propose d’autres trappes sous la même pente. Annonce la place avant d’ouvrir.',
      estimateQ: 'À vue d’œil, cette trappe…',
      estimate: [
        ['touche', 'touchera la pente'],
        ['passe', 'passera'],
      ],
      predictQ: (c) =>
        `Charnière à ${his(c.at)} cm de $A$, trappe de ${his(c.hatch)} cm : quelle place au-dessus de la charnière ?`,
      predictSmall: 'tape le nombre, en cm',
      predNo: (v) =>
        `Ta perche de ${his(v)} cm ne touche pas la pente juste au-dessus de la charnière. Une autre trappe arrive.`,
      predFree: 'Bien vu : la place est plus grande que la trappe, elle s’ouvre sans toucher.',
      predKnock: 'Bien vu : la place est plus petite que la trappe, elle bute contre la pente.',
      reverse: 'Élise : « Pour la trappe de 77 cm, jusqu’où faut-il reculer la charnière depuis $A$ ? »',
      reverseQ: 'À quelle distance de $A$, au moins, mettre la charnière ?',
      reverseSmall: 'tape le nombre, en cm',
      revLow: (v) => `Charnière à ${his(v)} cm de $A$ : la trappe bute encore contre la pente.`,
      revHigh: (v) => `Charnière à ${his(v)} cm de $A$ : ça marche, mais on peut reculer moins.`,
      revOk: 'À 96,25 cm, il y a juste 77 cm au-dessus : la trappe frôle la pente.',
      trap: 'Nils, le petit frère de Rémi, a la chambre voisine, sous un toit brisé : la pente plie en $B$.',
      trapRemi:
        'Rémi : « Même calcul : au-dessus de la charnière à 95 cm, il y a 76 cm ; la trappe de 77 cm touchera. »',
      trapQ: 'Rémi a-t-il raison ?',
      trapPole: 'La perche, portée en $H$, lit 85,5 cm : la trappe s’ouvre sans toucher.',
      remi: 'Rémi avait écrit $HK \\div 95 = 275 \\div 220$, donc $HK = 118{,}75$ cm.',
      remiQ: 'Qu’a fait Rémi ?',
      remiOk: 'Oui : petit sur grand des deux côtés, $\\dfrac{HK}{220} = \\dfrac{95}{275}$.',
      copy: 'Pour finir sous le toit : la trappe de Nils, comme au brevet.',
    },
  },
};

export const STORY = deep(STORY0);
STORY.voice = voiceOf(STORY);
