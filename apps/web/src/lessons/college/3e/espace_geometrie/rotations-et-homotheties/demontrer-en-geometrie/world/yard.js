/**
 * Lesson 4 of « Rotations et homothéties » (3e) — « Rédiger une démonstration en géométrie », played in its own flat
 * world « Le jour du déménagement » (`moving-day`, kit2d; its story: `world/story.js`): a moving day — the DIY store,
 * the van's ramp, the attic room. This file is the lesson's YARD: what the platform reads of any lesson (its keys and
 * their rules, the warm-up questions, the written answers, the brevet challenge, the fiche). Every number the student
 * reads or must find is COMPUTED here from its data. No money.
 * Learning points: P1 the useful data and the property that leads to the conclusion (🗝 donnees-et-propriete); P2 a
 * proof written « on sait que, or, donc », a step feeding the next (🗝 on-sait-que-or-donc); P3 a length through a
 * chain of properties, found by going up from the question (🗝 remonter-la-question).
 */
import { written, brevet, fiche, numbersOf } from '../../../../../../common/gameworld/numberGallery';

const K = { donnees: 'donnees-et-propriete', rediger: 'on-sait-que-or-donc', remonter: 'remonter-la-question' };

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
/** Every sentence of a piece of content, typeset (functions and numbers are left as they are). */
const typeset = (v) =>
  typeof v === 'string'
    ? fr(v)
    : Array.isArray(v)
      ? v.map(typeset)
      : v && typeof v === 'object' && Object.getPrototypeOf(v) === Object.prototype
        ? Object.fromEntries(Object.entries(v).map(([k, w]) => [k, typeset(w)]))
        : v;
/** A product or a quotient freed from the float's dust. */
const r = (x) => Math.round(x * 1e6) / 1e6;
/** The claim of a written answer of whole numbers (`numbersOf`), a value that is not a whole number claims nothing. */
const wholes = (key, expected) => (values) =>
  numbersOf(key, expected)(values.map((v) => (typeof v === 'number' && Number.isInteger(v) ? v : null)));

// —— the measures of the story: DATA only ——
/** Window 1: the folding desk — its plateau turned by a quarter turn about the hinge H; the wardrobe at 63 cm. */
export const BUREAU = { plateau: 47, turn: 90, wardrobe: 63 };
/** Window 2: the van's ramp — the floor at TF, the foot at RF, the block at RD. */
export const RAMPE = { TF: 74, RF: 185, RD: 135 };
/** Window 3: the attic — the back wall ME, the floor AM, the hinge at AH, the hatch. */
export const TOIT = { ME: 220, AM: 275, AH: 95, hatch: 77 };

// —— the written answers ——
/** P1: the TV bracket's arm turned about its pivot. */
export const W0 = { arm: 43, turn: 75 };
/** P2: the block under the ramp of the morning. */
export const W1 = { ...RAMPE };
const w1 = r((W1.TF * W1.RD) / W1.RF);
/** P3: the room above the hatch's hinge, and the hatch. */
export const W2 = { ...TOIT };
const w2 = r((W2.ME * W2.AH) / W2.AM);

export const WRITTEN = typeset({
  propriete: {
    intro: 'Sans le magasin, comme sur ta copie : la bonne propriété, ses données.',
    prompt: `Le bras d’un support de télévision mesure $${W0.arm}$ cm ; il tourne de $${W0.turn}^\\circ$ autour du pivot $O$ du mur. Quelle longueur mesure le bras tourné ? De quel angle a-t-il tourné ?`,
    template: ['bras tourné : ', { a: W0.arm }, ' cm ; angle : ', { a: W0.turn }, '°'],
    help: 'Une rotation conserve les longueurs : son centre, son angle et une longueur suffisent.',
    bravo: `Une rotation de centre $O$ et d’angle $${W0.turn}^\\circ$ conserve les longueurs : le bras mesure toujours $${W0.arm}$ cm.`,
    lineText: 'la longueur gardée et l’angle de la rotation',
    evidence: wholes(K.donnees, [W0.arm, W0.turn]),
  },
  fiche: {
    intro: 'Une fiche en deux étapes : la conclusion de la première sert à la seconde.',
    prompt: `Une rampe : $TF = ${W1.TF}$ cm, $RF = ${W1.RF}$ cm ; une cale $[CD]$ perpendiculaire au sol est posée à $RD = ${W1.RD}$ cm du pied, $R, D, F$ et $R, C, T$ alignés. Après avoir prouvé $(CD) \\parallel (TF)$, calcule $CD$.`,
    template: ['$CD =$ ', { a: w1 }, ' cm'],
    help: 'Étape 1 : deux perpendiculaires à une même droite sont parallèles. Étape 2 : Thalès.',
    bravo: `$\\dfrac{${W1.RD}}{${W1.RF}} = \\dfrac{CD}{${W1.TF}}$, donc $CD = ${W1.TF} \\times ${W1.RD} \\div ${W1.RF} = ${w1}$ cm.`,
    lineText: 'la hauteur de la cale',
    evidence: wholes(K.rediger, [w1]),
  },
  chaine: {
    intro: 'Remonter la question : quelle longueur comparer à quelle longueur ?',
    prompt: `Sous une pente droite : $AM = ${W2.AM}$ cm, $ME = ${W2.ME}$ cm, $(ME) \\perp (AM)$. Une trappe de $${W2.hatch}$ cm tourne autour de $H$, $AH = ${W2.AH}$ cm. Calcule la place $HK$ au-dessus de $H$, puis dis si la trappe touche : écris $1$ pour oui, $2$ pour non.`,
    template: ['$HK =$ ', { a: w2 }, ' cm ; touche : ', { a: 1 }],
    help: 'Debout, la trappe garde sa longueur (rotation) ; au-dessus de $H$ : deux perpendiculaires, puis Thalès.',
    bravo: `$HK = ${W2.ME} \\times ${W2.AH} \\div ${W2.AM} = ${w2}$ cm, moins que $${W2.hatch}$ cm : la trappe touche la pente.`,
    lineText: 'la place au-dessus de la charnière et le verdict',
    evidence: wholes(K.remonter, [w2, 1]),
  },
});

// —— the exam sheet: the wardrobe stood up ——
/** The wardrobe lying on its back: PT along the floor, TC its depth; the ceiling. */
export const ARMOIRE = { PT: 216, TC: 63, ceiling: 220 };
const PC = r(Math.sqrt(ARMOIRE.PT ** 2 + ARMOIRE.TC ** 2));
export const BREVET = typeset({
  title: 'L’armoire à redresser',
  statement: `L’armoire de Margaux, montée couchée sur le dos, est le rectangle $PTCQ$ : $P$ et $T$ au sol, $PT = ${ARMOIRE.PT}$ cm, $TC = ${ARMOIRE.TC}$ cm. Pour la redresser, on la fait tourner autour de $P$. Le plafond est à $${ARMOIRE.ceiling}$ cm.`,
  parts: [
    {
      key: K.donnees,
      q: 'Quelle propriété garantit que le coin $C$ reste à la distance $PC$ de $P$ ? Écris $1$ pour la rotation, $2$ pour l’homothétie, $3$ pour Thalès.',
      template: ['propriété : ', { a: 1 }],
      help: 'L’armoire tourne autour de $P$ : quelle transformation garde les longueurs ?',
      ok: 'Une rotation de centre $P$ conserve les longueurs : $PC$ reste la même pendant qu’elle tourne.',
      evidence: wholes(K.donnees, [1]),
    },
    {
      key: K.remonter,
      q: 'Calcule $PC$.',
      template: ['$PC =$ ', { a: PC }, ' cm'],
      help: 'Le triangle $PTC$ est rectangle en $T$ : Pythagore.',
      ok: `$PC^2 = ${ARMOIRE.PT}^2 + ${ARMOIRE.TC}^2$, donc $PC = ${PC}$ cm.`,
      evidence: wholes(K.remonter, [PC]),
    },
    {
      key: K.rediger,
      q: 'Quand $[PC]$ passe à la verticale, l’armoire touche-t-elle le plafond ? Écris $1$ pour oui, $2$ pour non.',
      template: ['touche : ', { a: 1 }],
      help: 'Compare $PC$ à la hauteur du plafond.',
      ok: `On sait que $PC = ${PC}$ cm ; or le plafond est à $${ARMOIRE.ceiling}$ cm ; donc le coin $C$ touche le plafond.`,
      evidence: wholes(K.rediger, [1]),
    },
  ],
});

// —— the warm-up road ——
export const SKILLS = typeset({
  rotation: {
    name: 'Ce que conserve une rotation',
    recall: 'Une rotation conserve les longueurs, les angles et les aires.',
    ex: "Si $A'$ est l’image de $A$ par la rotation de centre $O$, alors $OA' = OA$.",
    more: [
      {
        q: 'Une rotation conserve…',
        o: ['les angles', 'la direction des droites', 'la position des points'],
        a: 0,
        why: 'Une figure tournée garde ses angles.',
      },
    ],
  },
  perp: {
    name: 'Droites parallèles et perpendiculaires',
    recall: 'Deux droites perpendiculaires à une même droite sont parallèles.',
    ex: 'Les deux tablettes, chacune à angle droit avec le montant, sont parallèles.',
    more: [
      {
        q: 'Deux droites parallèles ; une troisième est perpendiculaire à la première. Elle est…',
        o: ['perpendiculaire à la seconde', 'parallèle à la seconde', 'confondue avec la seconde'],
        a: 0,
        why: 'Elle coupe la seconde à angle droit, comme la première.',
      },
    ],
  },
  pythagore: {
    name: 'Le théorème de Pythagore',
    recall: 'Dans un triangle rectangle, le carré de l’hypoténuse est la somme des carrés des deux autres côtés.',
    ex: 'Côtés de l’angle droit $3$ et $4$ : hypoténuse $5$.',
    more: [
      {
        q: '$6^2 + 8^2$ vaut…',
        o: ['$100$', '$28$', '$196$'],
        a: 0,
        why: '$36 + 64 = 100$.',
      },
    ],
  },
});
const QUESTIONS = [
  {
    skill: 'rotation',
    q: 'Une rotation conserve…',
    o: ['les longueurs', 'les directions', 'les positions'],
    a: 0,
    why: 'Le plateau tourné garde sa longueur.',
  },
  {
    skill: 'rotation',
    q: "Une rotation de centre $O$ envoie $A$ sur $A'$ ; $OA = 5$ cm. $OA'$ mesure…",
    o: ['$5$ cm', '$10$ cm', '$2{,}5$ cm'],
    a: 0,
    why: "Une rotation conserve les longueurs : $OA' = OA$.",
  },
  {
    skill: 'perp',
    q: 'Deux droites perpendiculaires à une même droite sont…',
    o: ['parallèles', 'perpendiculaires', 'sécantes'],
    a: 0,
    why: 'Chacune fait un angle droit avec la troisième.',
  },
  {
    skill: 'perp',
    q: 'Pour prouver que deux tablettes sont parallèles, il suffit de…',
    o: [
      'deux angles droits sur le même montant',
      'deux tablettes de même longueur',
      'deux tablettes qui ont l’air parallèles',
    ],
    a: 0,
    why: 'Deux perpendiculaires à une même droite sont parallèles.',
  },
  {
    skill: 'pythagore',
    q: 'Un triangle rectangle de côtés $3$ et $4$ autour de l’angle droit : son hypoténuse mesure…',
    o: ['$5$', '$7$', '$12$'],
    a: 0,
    why: '$9 + 16 = 25$, et $5^2 = 25$.',
  },
  {
    skill: 'pythagore',
    q: '$5^2 + 12^2$ vaut…',
    o: ['$169$', '$17$', '$289$'],
    a: 0,
    why: '$25 + 144 = 169$.',
  },
];
const NO = [
  [null, 'Une figure tournée change de direction.', 'Une figure tournée change de place.'],
  [
    null,
    'La longueur a été doublée : une rotation la garde.',
    'La longueur a été divisée par $2$ : une rotation la garde.',
  ],
  [null, 'Chacune est perpendiculaire à la troisième, pas à l’autre.', 'Elles ne se coupent pas.'],
  [null, 'Deux tablettes de même longueur peuvent pencher.', 'Ce qui a l’air vrai n’est pas une donnée.'],
  [null, 'Les deux côtés ont été ajoutés.', 'Les deux côtés ont été multipliés.'],
  [null, 'Les nombres ont été ajoutés avant d’être élevés au carré.', 'C’est $(5 + 12)^2$.'],
];
export const QUIZ = typeset(QUESTIONS.map((q, k) => ({ ...q, no: NO[k] })));

const open = BUREAU.plateau;
const cd = r((RAMPE.TF * RAMPE.RD) / RAMPE.RF);
const hk = r((TOIT.ME * TOIT.AH) / TOIT.AM);
export const YARD = typeset({
  title: 'Rédiger une démonstration en géométrie',
  tagline: 'les données utiles, on sait que, or, donc, et la question remontée',
  world: 'Le jour du déménagement',
  hello:
    'Un samedi de déménagement : choisir la bonne propriété au magasin, écrire la fiche qui prouve la hauteur d’une cale, enchaîner une rotation et Thalès sous le toit.',
  method:
    'La méthode : on part de ce qu’on cherche, on choisit la propriété dont chaque hypothèse est une donnée, on écrit chaque étape « on sait que, or, donc », et la conclusion d’une étape sert à la suivante.',
  goals: [
    'repérer les données utiles et choisir la propriété qui mène à la conclusion',
    'rédiger une démonstration en étapes « on sait que, or, donc »',
    'calculer une longueur en enchaînant plusieurs propriétés',
  ],
  steps: [
    {
      id: 'warm',
      name: 'L’échauffement',
      icon: '⚡',
      module: 0,
      text: 'Six questions rapides : une rotation, des perpendiculaires, Pythagore.',
      bravo: 'Tout est prêt. Le camion attend.',
      quiz: { items: QUIZ, skills: SKILLS },
    },
    {
      id: 'k1',
      name: 'Le magasin',
      icon: '🗝',
      module: 1,
      key: { id: K.donnees, name: 'la clé des données', rule: 'données → propriété\n→ conclusion' },
      lesson: {
        blocks: [
          [
            'Propriété',
            'Une propriété s’utilise quand chacune de ses *hypothèses* est une donnée de la figure ; sa *conclusion* doit être ce qu’on cherche.',
          ],
          ['Remarque', 'Ce qui a l’air vrai sur la figure n’est pas une donnée.'],
        ],
        example: `Le bureau : la charnière $H$, le quart de tour, le plateau de $${open}$ cm ; une rotation garde $${open}$ cm, moins que $${BUREAU.wardrobe}$ cm.`,
      },
      bravo: 'La bonne carte, et seulement ses données.',
    },
    {
      id: 'k2',
      name: 'La rampe',
      icon: '🗝',
      module: 2,
      key: { id: K.rediger, name: 'la clé de la fiche', rule: 'on sait que · or · donc' },
      lesson: {
        blocks: [
          [
            'Méthode',
            'Une étape : *on sait que* (les données) ; *or* (une propriété) ; *donc* (sa conclusion). La conclusion peut servir à l’étape suivante.',
          ],
        ],
        example: `La cale : $(CD) \\parallel (TF)$ d’abord, puis Thalès : $CD = ${RAMPE.TF} \\times ${RAMPE.RD} \\div ${RAMPE.RF} = ${cd}$ cm.`,
      },
      bravo: 'Chaque chose à sa place, et les étapes dans l’ordre.',
    },
    {
      id: 'k3',
      name: 'Sous le toit',
      icon: '🗝',
      module: 3,
      key: { id: K.remonter, name: 'la clé de la question', rule: 'question ← propriété\n← données' },
      lesson: {
        blocks: [
          [
            'Méthode',
            'On part de la *question* : quelle propriété la donne, de quoi a-t-elle besoin ; puis on rédige dans l’ordre, des données vers la réponse.',
          ],
          ['Remarque', 'Avant Thalès, on vérifie que les points sont alignés.'],
        ],
        example: `La trappe : $${TOIT.hatch}$ cm debout (rotation), $HK = ${hk}$ cm au-dessus de $H$ (Thalès) : elle touche.`,
      },
      bravo: 'Remonter, puis redescendre en rédigeant.',
    },
    {
      id: 'carnet',
      name: 'Le carnet',
      icon: '✍️',
      text: 'Trois réponses à écrire, comme sur ta copie.',
      bravo: 'La bonne propriété, une fiche en deux étapes, une chaîne remontée.',
      rounds: [() => written(WRITTEN.propriete), () => written(WRITTEN.fiche), () => written(WRITTEN.chaine)],
    },
    {
      id: 'brevet',
      name: 'Le défi brevet',
      icon: '🎓',
      module: 5,
      text: 'Un problème comme sur le sujet : trois questions qui s’enchaînent.',
      bravo: 'Une propriété, un calcul, une conclusion : toute la leçon.',
      rounds: [() => brevet(BREVET)],
    },
    {
      id: 'fiche',
      name: 'La fiche',
      icon: '📄',
      module: 4,
      text: 'Ta page de révision : les données, la fiche, la question remontée.',
      bravo: 'La fiche reste ouverte depuis la carte.',
      rounds: [
        () =>
          fiche(
            typeset({
              rules: [
                {
                  rule: 'chaque hypothèse de la propriété est une donnée',
                  name: 'les données et la propriété',
                  ex: `$H$, $${BUREAU.turn}^\\circ$, $${open}$ cm : une rotation`,
                },
                {
                  rule: 'on sait que · or · donc',
                  name: 'une étape de démonstration',
                  ex: '$(CD) \\perp (RF)$ et $(TF) \\perp (RF)$, donc $(CD) \\parallel (TF)$',
                },
                {
                  rule: 'question ← propriété ← données',
                  name: 'remonter la question',
                  ex: `$HK = ${hk}$ cm, puis $${TOIT.hatch}$ cm contre $${hk}$ cm`,
                },
              ],
              example: [
                `l’armoire couchée : $PT = ${ARMOIRE.PT}$ cm, $TC = ${ARMOIRE.TC}$ cm`,
                `une rotation autour de $P$ garde $PC = ${PC}$ cm`,
                `plus que $${ARMOIRE.ceiling}$ cm : elle touche le plafond`,
              ],
              traps: [
                'Prendre ce qui a l’air vrai pour une donnée.',
                'Utiliser une propriété qui suppose ce qu’on veut prouver.',
                'Mettre une mesure après « or », ou la règle après « on sait que ».',
                'Utiliser Thalès sur des points qui ne sont pas alignés.',
              ],
              words: [
                ['donnée', 'une mesure ou une marque donnée sur la figure'],
                ['hypothèse', 'ce dont une propriété a besoin pour s’appliquer'],
                ['conclusion', 'ce que la propriété prouve'],
              ],
            }),
          ),
      ],
    },
  ],
});
