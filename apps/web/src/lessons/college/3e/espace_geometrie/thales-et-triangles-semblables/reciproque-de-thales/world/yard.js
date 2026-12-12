/**
 * Lesson 3 of « Thalès et triangles semblables » (3e) — « Prouver que deux droites sont parallèles », played in its
 * own flat world « La course de caisses à savon » (`soapbox-race`, kit2d; its story: `world/story.js`). This file is
 * the lesson's YARD: what the platform reads of any lesson (its keys and their rules, the warm-up questions, the
 * written answers, the brevet challenge, the fiche). Every number the student reads or must find is COMPUTED here from
 * its data — the story's own carts.
 * Learning points: P1 the points aligned in the same order (🗝 meme-ordre); P2 two ratios compared to prove a parallel
 * (🗝 rapports-egaux); P3 the proof that cites the converse (🗝 demonstration); P4 (beyond the 2020 programme) different
 * ratios, so not parallel — an ANSWER of 🗝 demonstration (`point: 'P4'`, world/evidence.js).
 */
import { written, brevet, fiche, numbersOf, fractionOf } from '../../../../../../common/gameworld/numberGallery';
import { CONTROLE_SET, GARAGE_SET, HOOK, K } from './story';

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
/** Every sentence of a piece of content, typeset (functions and numbers are left as they are). */
const typeset = (v) =>
  typeof v === 'string'
    ? fr(v)
    : Array.isArray(v)
      ? v.map(typeset)
      : v && typeof v === 'object' && Object.getPrototypeOf(v) === Object.prototype
        ? Object.fromEntries(Object.entries(v).map(([k, w]) => [k, typeset(w)]))
        : v;
/** A decimal in a formula. */
const t = (v) => String(v).replace('.', '{,}');
const gcd = (a, b) => (b ? gcd(b, a % b) : a);
/** a / b as an irreducible fraction of integers (a, b with at most one decimal). */
const irreducible = (a, b) => {
  const [p, q] = [Math.round(a * 10), Math.round(b * 10)];
  const g = gcd(p, q);
  return [p / g, q / g];
};

const B = CONTROLE_SET.banane;
const F = CONTROLE_SET.fusee;
const T = GARAGE_SET.team;
const bananeFr = irreducible(B.OM, B.OB);
const cometeFr = irreducible(HOOK.OM, HOOK.OB);

// —— the written answers ——
export const WRITTEN = typeset({
  ordre: {
    intro: 'Sans la caisse, comme sur ta copie : l’ordre se lit dans les mots.',
    prompt:
      'Figure sans respecter l’échelle : sur la droite rouge, $O$ est entre $M$ et $B$ ; sur la bleue, $N$ est entre $O$ et $C$. Écris $1$ si les points sont dans le même ordre, $2$ sinon.',
    template: ['code : ', { a: 2 }],
    help: 'Sur chaque droite, regarde si $O$ est entre les deux autres points.',
    bravo: 'Sur la rouge $M, O, B$, sur la bleue $O, N, C$ : pas le même ordre.',
    lineText: 'l’ordre des points',
    evidence: numbersOf(K.ordre, [2]),
  },
  rapports: {
    intro: 'Un rapport, en fraction irréductible.',
    prompt: `La Banane : $OM = ${B.OM}$ cm et $OB = ${B.OB}$ cm. Écris $\\dfrac{OM}{OB}$ en fraction irréductible.`,
    template: [`$\\dfrac{${B.OM}}{${B.OB}} = $ `, { a: bananeFr[0] }, ' / ', { a: bananeFr[1] }],
    help: 'Divise le numérateur et le dénominateur par leur plus grand diviseur commun.',
    bravo: `$\\dfrac{${B.OM}}{${B.OB}} = \\dfrac{${bananeFr[0]}}{${bananeFr[1]}}$, et $\\dfrac{${B.ON}}{${B.OC}}$ aussi.`,
    lineText: 'un rapport irréductible',
    evidence: fractionOf(K.rapports, bananeFr),
  },
  preuve: {
    intro: 'La propriété et la conclusion d’une fiche.',
    prompt: `La Fusée : même ordre, $\\dfrac{${t(F.OM)}}{${F.OB}} = \\dfrac{${t(F.ON)}}{${F.OC}} = 0{,}82$. Propriété : $1$ la réciproque du théorème de Thalès, $2$ le théorème de Thalès, $3$ le théorème de Pythagore. Conclusion : $1$ les essieux sont parallèles, $2$ ils ne le sont pas.`,
    template: ['propriété : ', { a: 1 }, ' ; conclusion : ', { a: 1 }],
    help: 'On part de rapports égaux pour arriver à des droites parallèles.',
    bravo: 'D’après la réciproque du théorème de Thalès, les essieux sont parallèles.',
    lineText: 'la propriété et la conclusion',
    evidence: numbersOf(K.preuve, [1, 1]),
  },
});

// —— the exam sheet: La Comète, the opening question ——
export const BREVET = typeset({
  title: 'La Comète du Grand Prix',
  statement: `Les planches $[MB]$ et $[NC]$ de la Comète se croisent au boulon $O$. $OM = ${HOOK.OM}$ cm, $OB = ${HOOK.OB}$ cm, $ON = ${HOOK.ON}$ cm, $OC = ${HOOK.OC}$ cm ; $O$ est entre $M$ et $B$, et entre $N$ et $C$.`,
  parts: [
    {
      key: K.ordre,
      q: 'Les points sont-ils dans le même ordre ? Écris $1$ pour oui, $2$ pour non.',
      template: ['réponse : ', { a: 1 }],
      help: '$O$ est entre les deux autres points sur chacune des deux droites.',
      ok: '$M, O, B$ et $N, O, C$ : le même ordre.',
      evidence: numbersOf(K.ordre, [1]),
    },
    {
      key: K.rapports,
      q: 'Écris $\\dfrac{OM}{OB}$ en fraction irréductible.',
      template: [`$\\dfrac{${HOOK.OM}}{${HOOK.OB}} = $ `, { a: cometeFr[0] }, ' / ', { a: cometeFr[1] }],
      help: 'Divise par le plus grand diviseur commun.',
      ok: `$\\dfrac{${HOOK.OM}}{${HOOK.OB}} = \\dfrac{${cometeFr[0]}}{${cometeFr[1]}} = \\dfrac{${HOOK.ON}}{${HOOK.OC}}$.`,
      evidence: fractionOf(K.rapports, cometeFr),
    },
    {
      key: K.preuve,
      q: 'Propriété : $1$ la réciproque du théorème de Thalès, $2$ le théorème de Thalès. Conclusion : $1$ parallèles, $2$ pas parallèles.',
      template: ['propriété : ', { a: 1 }, ' ; conclusion : ', { a: 1 }],
      help: 'Des rapports égaux et le même ordre : on arrive aux droites parallèles.',
      ok: 'D’après la réciproque du théorème de Thalès, $(MN) \\parallel (BC)$ : la Comète roulera tout droit.',
      evidence: numbersOf(K.preuve, [1, 1]),
    },
    {
      key: K.preuve,
      q: `Hors programme en 2020 : le Hérisson a, dans le même ordre, $\\dfrac{${t(CONTROLE_SET.herisson.OM)}}{${CONTROLE_SET.herisson.OB}} = 0{,}58$ et $\\dfrac{${t(CONTROLE_SET.herisson.ON)}}{${CONTROLE_SET.herisson.OC}} \\approx 0{,}5697$. Propriété : $1$ la réciproque, $2$ le théorème de Thalès, $3$ la contraposée du théorème de Thalès. Conclusion : $1$ parallèles, $2$ pas parallèles.`,
      template: ['propriété : ', { a: 3 }, ' ; conclusion : ', { a: 2 }],
      help: 'Des rapports différents : la contraposée conclut que les droites ne sont pas parallèles.',
      ok: 'D’après la contraposée du théorème de Thalès, les essieux du Hérisson ne sont pas parallèles.',
      evidence: numbersOf(K.preuve, [3, 2], { point: 'P4' }),
    },
  ],
});

// —— the warm-up road ——
export const SKILLS = typeset({
  ordre: {
    name: 'L’ordre de trois points alignés',
    recall:
      'Trois points alignés se lisent dans l’ordre où ils sont sur la droite : celui du milieu est entre les deux autres.',
    ex: '$O$ entre $M$ et $B$ : l’ordre est $M, O, B$.',
    more: [
      {
        q: '$B$ est entre $O$ et $M$ : l’ordre est',
        o: ['$O, B, M$', '$B, O, M$', '$O, M, B$'],
        a: 0,
        why: '$B$ au milieu.',
      },
      { q: 'Dans $N, O, C$, le point du milieu est', o: ['$O$', '$N$', '$C$'], a: 0, why: 'Il est écrit au milieu.' },
    ],
  },
  quotients: {
    name: 'Comparer deux quotients',
    recall: 'Deux quotients $\\dfrac{a}{b}$ et $\\dfrac{c}{d}$ sont égaux quand $a \\times d = b \\times c$.',
    ex: '$\\dfrac{3}{5}$ et $\\dfrac{4{,}8}{8}$ : $3 \\times 8 = 24$ et $5 \\times 4{,}8 = 24$.',
    more: [
      {
        q: '$\\dfrac{9}{12}$ et $\\dfrac{6}{8}$ sont',
        o: ['égaux', 'différents', 'impossibles à comparer'],
        a: 0,
        why: '$9 \\times 8 = 72$ et $12 \\times 6 = 72$.',
      },
      { q: '$13 \\div 20 =$', o: ['$0{,}65$', '$1{,}54$', '$7$'], a: 0, why: '$13 \\div 20 = 0{,}65$.' },
    ],
  },
  papillon: {
    name: 'Le théorème de Thalès dans le papillon',
    recall:
      'Si $(MN) \\parallel (BC)$, avec $M, O, B$ et $N, O, C$ alignés, alors $\\dfrac{OM}{OB} = \\dfrac{ON}{OC} = \\dfrac{MN}{BC}$.',
    ex: 'Chaque rapport reste sur sa droite.',
    lesson: { path: '/courses/college/3e/espace_geometrie/thales-configuration-papillon' },
    more: [
      {
        q: 'Le théorème de Thalès part de…',
        o: ['deux droites parallèles', 'deux rapports égaux', 'un triangle rectangle'],
        a: 0,
        why: 'Il suppose les droites parallèles.',
      },
      {
        q: 'Le rapport de $[ON]$ va avec',
        o: ['$[OC]$', '$[OB]$', '$[MB]$'],
        a: 0,
        why: '$N$ et $C$ sont sur la même droite.',
      },
    ],
  },
});
const QUESTIONS = [
  {
    skill: 'ordre',
    q: '$O$ est entre $M$ et $B$. L’ordre est…',
    o: ['$M, O, B$', '$O, M, B$', '$M, B, O$'],
    a: 0,
    why: '$O$ au milieu.',
  },
  {
    skill: 'ordre',
    q: '$M$ est entre $O$ et $B$. L’ordre est…',
    o: ['$O, M, B$', '$M, O, B$', '$O, B, M$'],
    a: 0,
    why: '$M$ au milieu.',
  },
  {
    skill: 'quotients',
    q: '$\\dfrac{17}{20}$ et $\\dfrac{45{,}9}{54}$ sont…',
    o: ['égaux', 'différents', 'impossibles à comparer'],
    a: 0,
    why: '$17 \\times 54 = 918$ et $20 \\times 45{,}9 = 918$.',
  },
  {
    skill: 'quotients',
    q: '$19 \\div 25 =$',
    o: ['$0{,}76$', '$1{,}32$', '$6$'],
    a: 0,
    why: '$19 \\div 25 = 0{,}76$.',
  },
  {
    skill: 'papillon',
    q: 'Si $(MN) \\parallel (BC)$ dans le papillon…',
    o: ['$\\dfrac{OM}{OB} = \\dfrac{ON}{OC}$', '$\\dfrac{OM}{OC} = \\dfrac{ON}{OB}$', '$OM + OB = ON + OC$'],
    a: 0,
    why: 'Chaque rapport sur sa droite.',
  },
  {
    skill: 'papillon',
    q: 'Le théorème de Thalès sert quand on sait que…',
    o: ['les droites sont parallèles', 'les rapports sont égaux', 'le triangle est rectangle'],
    a: 0,
    why: 'Il part de droites parallèles.',
  },
];
const NO = [
  [null, 'Ici $M$ serait entre $O$ et $B$.', 'Ici $B$ serait au milieu.'],
  [null, 'Ici $O$ serait au milieu.', 'Ici $B$ serait au milieu.'],
  [null, '$17 \\times 54$ et $20 \\times 45{,}9$ sont égaux.', 'On compare toujours avec les produits en croix.'],
  [null, 'Le quotient est retourné.', '$25 - 19$ : on a soustrait.'],
  [null, 'Chaque rapport reste sur sa droite.', 'Le théorème parle de quotients.'],
  [null, 'Partir de rapports égaux, c’est l’autre sens.', 'C’est le théorème de Pythagore.'],
];
export const QUIZ = typeset(QUESTIONS.map((q, k) => ({ ...q, no: NO[k] })));

export const YARD = typeset({
  title: 'Prouver que deux droites sont parallèles',
  tagline: 'le même ordre, des rapports égaux, la preuve écrite',
  world: 'La course de caisses à savon',
  hello:
    'Au Grand Prix des Tilleuls, une caisse sans direction doit rouler tout droit : ses deux essieux doivent être parallèles. Chaque caisse passe le contrôle.',
  method:
    'La méthode : je vérifie que les points sont alignés dans le même ordre ; je compare exactement les deux rapports ; égaux, j’écris « on sait que… or, d’après la réciproque du théorème de Thalès… donc les droites sont parallèles ».',
  goals: [
    'vérifier que les points sont alignés dans le même ordre',
    'comparer deux rapports pour démontrer un parallélisme',
    'rédiger une démonstration qui cite la réciproque du théorème de Thalès',
  ],
  steps: [
    {
      id: 'warm',
      name: 'L’échauffement',
      icon: '⚡',
      module: 0,
      text: 'Six questions rapides : l’ordre de trois points, deux quotients, le papillon.',
      bravo: 'Tout est prêt. Le garage t’attend.',
      quiz: { items: QUIZ, skills: SKILLS },
    },
    {
      id: 'k1',
      name: 'Le garage',
      icon: '🗝',
      module: 1,
      key: { id: K.ordre, name: 'la clé de l’ordre', rule: 'M, O, B et N, O, C :\ndans le même ordre' },
      lesson: {
        blocks: [
          [
            'Définition',
            'Les points $M, O, B$ et $N, O, C$ sont *alignés dans le même ordre* quand $O$ est entre $M$ et $B$ ET entre $N$ et $C$ (ou entre aucun des deux).',
          ],
          ['Méthode', 'L’ordre se lit dans l’énoncé, jamais sur une figure qui ne respecte pas l’échelle.'],
        ],
        example: `La Boulonnée : $O$ entre $M$ et $B$ ($${T.OM}$ et $${T.OB}$ cm), entre $N$ et $C$ ($${T.ON}$ et $${T.OC}$ cm).`,
      },
      bravo: 'Le même ordre sur les deux droites, avant tout calcul.',
    },
    {
      id: 'k2',
      name: 'Le contrôle technique',
      icon: '🗝',
      module: 2,
      key: { id: K.rapports, name: 'la clé des rapports', rule: 'OM/OB et ON/OC :\nexactement égaux' },
      lesson: {
        blocks: [
          [
            'Propriété',
            'Les points sont dans le même ordre. Si $\\dfrac{OM}{OB} = \\dfrac{ON}{OC}$, alors $(MN)$ et $(BC)$ sont parallèles.',
          ],
          ['Méthode', 'On compare exactement : fractions irréductibles, quotients exacts, ou produits en croix.'],
        ],
        example: `$\\dfrac{${B.OM}}{${B.OB}} = \\dfrac{${bananeFr[0]}}{${bananeFr[1]}}$ et $\\dfrac{${B.ON}}{${B.OC}} = \\dfrac{${bananeFr[0]}}{${bananeFr[1]}}$.`,
      },
      bravo: 'Deux rapports exactement égaux, jamais des arrondis.',
    },
    {
      id: 'k3',
      name: 'La ligne de départ',
      icon: '🗝',
      module: 3,
      key: { id: K.preuve, name: 'la clé de la preuve', rule: 'on sait que… or la réciproque…\ndonc (MN) // (BC)' },
      lesson: {
        blocks: [
          [
            'Théorème',
            'La réciproque du théorème de Thalès : même ordre et $\\dfrac{OM}{OB} = \\dfrac{ON}{OC}$, alors $(MN) \\parallel (BC)$.',
          ],
          [
            'Hors programme',
            'La contraposée : même ordre et rapports différents, alors les droites ne sont pas parallèles.',
          ],
        ],
        example: `On sait que $\\dfrac{${T.OM}}{${T.OB}} = \\dfrac{${T.ON}}{${T.OC}} = 0{,}625$, même ordre. Or, d’après la réciproque du théorème de Thalès… Donc $(MN) \\parallel (BC)$.`,
      },
      bravo: 'Une preuve en trois temps : on sait que, or, donc.',
    },
    {
      id: 'carnet',
      name: 'Le carnet',
      icon: '✍️',
      text: 'Trois réponses à écrire, comme sur ta copie.',
      bravo: 'L’ordre, le rapport, la preuve : toute la fiche.',
      rounds: [() => written(WRITTEN.ordre), () => written(WRITTEN.rapports), () => written(WRITTEN.preuve)],
    },
    {
      id: 'brevet',
      name: 'Le défi brevet',
      icon: '🎓',
      module: 5,
      text: 'La Comète, comme au brevet : quatre questions qui s’enchaînent.',
      bravo: 'L’ordre vérifié, le rapport calculé, la preuve citée : toute la leçon.',
      rounds: [() => brevet(BREVET)],
    },
    {
      id: 'fiche',
      name: 'La fiche',
      icon: '📄',
      module: 4,
      text: 'Ta page de révision : l’ordre, les rapports, la preuve.',
      bravo: 'La fiche reste ouverte depuis la carte.',
      rounds: [
        () =>
          fiche(
            typeset({
              rules: [
                { rule: 'les points alignés dans le même ordre', name: 'l’ordre', ex: '$M, O, B$ et $N, O, C$' },
                {
                  rule: 'deux rapports exactement égaux',
                  name: 'les rapports',
                  ex: `$\\dfrac{${B.OM}}{${B.OB}} = \\dfrac{${B.ON}}{${B.OC}}$`,
                },
                { rule: 'on sait que, or, donc', name: 'la preuve', ex: '$(MN) \\parallel (BC)$' },
              ],
              example: [
                `la Comète : $\\dfrac{${HOOK.OM}}{${HOOK.OB}} = 0{,}6875$ et $\\dfrac{${HOOK.ON}}{${HOOK.OC}} = 0{,}6875$`,
                'même ordre : $M, O, B$ et $N, O, C$',
                'd’après la réciproque du théorème de Thalès, $(MN) \\parallel (BC)$',
              ],
              traps: [
                'Une roue du mauvais côté de $O$ : pas le même ordre.',
                'Comparer des différences au lieu des rapports.',
                'Comparer des quotients arrondis.',
                'Citer le théorème de Thalès pour prouver un parallélisme.',
              ],
              words: [
                ['réciproque', 'la propriété qui part de rapports égaux et arrive aux droites parallèles'],
                ['même ordre', '$O$ entre les deux points sur chaque droite, ou sur aucune'],
                ['contraposée', 'hors programme : des rapports différents, donc pas parallèles'],
              ],
            }),
          ),
      ],
    },
  ],
});
