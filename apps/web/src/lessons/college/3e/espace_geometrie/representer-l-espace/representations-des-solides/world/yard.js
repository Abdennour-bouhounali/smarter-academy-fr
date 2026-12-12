/**
 * Lesson 2 of « Représenter l’espace » (3e) — « Patrons, perspective et vues d’un solide », played in its own flat
 * world « La maquette du parc » (`park-model`, kit2d; its story: `world/story.js`): the town's new park, its model at
 * 1/50 and its poster. This file is the lesson's YARD: what the platform reads of any lesson (its keys and their
 * rules, the warm-up questions, the written answers, the brevet challenge, the fiche). Every number the student reads
 * or must find is COMPUTED here from its data. No money.
 * Learning points: P1 the views of a solid (🗝 vues); P2 a cavalier drawing and its net (🗝 patron); P3 a solid drawn in
 * cavalier perspective (🗝 cavaliere).
 */
import { written, brevet, fiche, numbersOf } from '../../../../../../common/gameworld/numberGallery';

const K = { vues: 'vues', patron: 'patron', cavaliere: 'cavaliere' };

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
const typeset = (v) =>
  typeof v === 'string'
    ? fr(v)
    : Array.isArray(v)
      ? v.map(typeset)
      : v && typeof v === 'object' && Object.getPrototypeOf(v) === Object.prototype
        ? Object.fromEntries(Object.entries(v).map(([k, w]) => [k, typeset(w)]))
        : v;

// —— the written answers ——
/** P1: a front view of three columns, a top view of two full rows of three: the fewest and the most cubes. */
export const W1 = { face: [3, 2, 1] };
const w1 = [W1.face.reduce((s, h) => s + h + 1, 0), W1.face.reduce((s, h) => s + 2 * h, 0)];
/** P2: a right prism whose base is a hexagon: the faces of its net, its rectangles. */
export const W2 = { n: 6 };
const w2 = [W2.n + 2, W2.n];
/** P3: a box 18 cm wide, 14 cm deep, drawn in cavalier (45°, 0,5): its front edge, its receding edge. */
export const W3 = { w: 18, d: 14 };
const w3 = [W3.w, W3.d / 2];

export const WRITTEN = typeset({
  vues: {
    intro: 'Sans les blocs, comme sur ta copie : deux vues, des cubes à compter.',
    prompt: `La vue de face d’un empilement montre des colonnes de $${W1.face.join('$, $')}$ carrés ; sa vue de dessus, deux rangées pleines de $3$ cases. Combien de cubes au moins ? Au plus ?`,
    template: ['au moins : ', { a: w1[0] }, ' cubes ; au plus : ', { a: w1[1] }, ' cubes'],
    help: 'Dans chaque file de deux cases, une colonne a la hauteur vue de face ; l’autre en a au moins une, au plus autant.',
    bravo: `Au moins $${W1.face.map((h) => `${h} + 1`).join(' + ')} = ${w1[0]}$ ; au plus $${W1.face.map((h) => `2 \\times ${h}`).join(' + ')} = ${w1[1]}$.`,
    lineText: 'le moins et le plus de cubes',
    evidence: numbersOf(K.vues, w1),
  },
  patron: {
    intro: 'Un patron à compter, comme sur ta copie.',
    prompt:
      'Un prisme droit a pour base un hexagone. Combien de faces a son patron ? Combien d’entre elles sont des rectangles ?',
    template: ['faces : ', { a: w2[0] }, ' ; rectangles : ', { a: w2[1] }],
    help: 'Deux bases, puis une face rectangulaire par côté de la base.',
    bravo: `$2 + ${W2.n} = ${w2[0]}$ faces, dont $${w2[1]}$ rectangles.`,
    lineText: 'les faces du patron',
    evidence: numbersOf(K.patron, w2),
  },
  cavaliere: {
    intro: 'Un dessin en perspective cavalière, sans la règle.',
    prompt: `On dessine en perspective cavalière ($45^\\circ$, coefficient $0{,}5$) un pavé de $${W3.w}$ cm de large et de $${W3.d}$ cm de profondeur, la face de devant en vraie grandeur. Quelle longueur pour son arête horizontale de devant ? pour ses fuyantes ?`,
    template: ['devant : ', { a: w3[0] }, ' cm ; fuyantes : ', { a: w3[1] }, ' cm'],
    help: 'La face de devant garde ses longueurs ; une fuyante est la profondeur multipliée par $0{,}5$.',
    bravo: `Devant : $${W3.w}$ cm. Fuyantes : $${W3.d} \\times 0{,}5 = ${w3[1]}$ cm.`,
    lineText: 'les longueurs du dessin',
    evidence: numbersOf(K.cavaliere, w3),
  },
});

// —— the exam sheet: the camping tent ——
/** A tent: a right prism, its base an isosceles triangle (base, sides, height), its length (dm). */
export const TENTE = { b: 16, s: 17, h: 15, L: 24 };
const fuy = TENTE.L / 2;
export const BREVET = typeset({
  title: 'La tente du club de randonnée',
  statement: `La tente du club est un prisme droit de longueur $${TENTE.L}$ dm. Sa base est un triangle isocèle de base $${TENTE.b}$ dm, de côtés $${TENTE.s}$ dm et de hauteur $${TENTE.h}$ dm, posé sur le sol par sa base.`,
  parts: [
    {
      key: K.vues,
      q: 'On regarde la tente par son entrée, le triangle de face. Quelles sont la largeur et la hauteur de cette vue de face ?',
      template: ['largeur : ', { a: TENTE.b }, ' dm ; hauteur : ', { a: TENTE.h }, ' dm'],
      help: 'De face, on voit le triangle de l’entrée en vraie grandeur.',
      ok: `Un triangle de $${TENTE.b}$ dm de base et de $${TENTE.h}$ dm de haut.`,
      evidence: numbersOf(K.vues, [TENTE.b, TENTE.h]),
    },
    {
      key: K.patron,
      q: 'Combien de faces a le patron de la tente, toile du sol comprise ? Combien sont des rectangles ?',
      template: ['faces : ', { a: 5 }, ' ; rectangles : ', { a: 3 }],
      help: 'Deux triangles, puis un rectangle par côté du triangle.',
      ok: '$2$ triangles et $3$ rectangles : $5$ faces.',
      evidence: numbersOf(K.patron, [5, 3]),
    },
    {
      key: K.patron,
      q: 'Un des pans de toile se recolle à un côté de $17$ dm du triangle. Quelles sont ses dimensions ?',
      template: ['', { a: TENTE.L }, ' dm sur ', { a: TENTE.s }, ' dm'],
      help: 'Une arête recollée garde sa longueur ; l’autre côté est la longueur de la tente.',
      ok: `Un rectangle de $${TENTE.L}$ dm sur $${TENTE.s}$ dm.`,
      evidence: numbersOf(K.patron, [TENTE.L, TENTE.s]),
    },
    {
      key: K.cavaliere,
      q: 'Sur l’affiche du club, la tente est dessinée en perspective cavalière ($45^\\circ$, $0{,}5$), le triangle devant, en vraie grandeur à l’échelle $1$ cm pour $1$ dm. Quelle longueur, en cm, pour ses fuyantes ?',
      template: ['fuyantes : ', { a: fuy }, ' cm'],
      help: 'La longueur de la tente part vers le fond : multiplie-la par $0{,}5$.',
      ok: `$${TENTE.L} \\times 0{,}5 = ${fuy}$ cm.`,
      evidence: numbersOf(K.cavaliere, [fuy]),
    },
  ],
});

// —— the warm-up road ——
export const SKILLS = typeset({
  solides: {
    name: 'Faces, arêtes et sommets',
    recall:
      'Une face est plane ; une arête est le segment où deux faces se rejoignent ; un sommet, le point où plusieurs arêtes se rejoignent.',
    ex: 'Un pavé droit a $6$ faces, $12$ arêtes et $8$ sommets.',
    more: [
      { q: 'Un cube a combien de sommets ?', o: ['$8$', '$6$', '$12$'], a: 0, why: '$4$ en haut, $4$ en bas.' },
      {
        q: 'Une pyramide à base triangulaire a combien de faces ?',
        o: ['$4$', '$3$', '$5$'],
        a: 0,
        why: 'La base et trois triangles.',
      },
    ],
  },
  patrons: {
    name: 'Patron d’un pavé, d’une pyramide',
    recall: 'Un patron se plie pour former le solide : il a une face pour chaque face du solide.',
    ex: 'Le patron d’un cube a $6$ carrés.',
    more: [
      {
        q: 'Le patron d’un pavé droit a combien de faces ?',
        o: ['$6$', '$4$', '$8$'],
        a: 0,
        why: 'Une par face du pavé.',
      },
      {
        q: 'Le patron d’une pyramide à base carrée a…',
        o: ['un carré et $4$ triangles', '$5$ carrés', '$4$ triangles seulement'],
        a: 0,
        why: 'La base est un carré, les faces latérales des triangles.',
      },
    ],
  },
  echelle: {
    name: 'Échelle d’une maquette',
    recall: 'À l’échelle $\\dfrac{1}{50}$, une longueur réelle est divisée par $50$ sur la maquette.',
    ex: '$4$ m, c’est $400$ cm : $400 \\div 50 = 8$ cm sur la maquette.',
    more: [
      {
        q: 'À l’échelle $\\dfrac{1}{50}$, $2$ m deviennent…',
        o: ['$4$ cm', '$100$ cm', '$0{,}4$ cm'],
        a: 0,
        why: '$200 \\div 50 = 4$.',
      },
      {
        q: 'À l’échelle $\\dfrac{1}{50}$, $5$ cm sur la maquette sont en vrai…',
        o: ['$2{,}5$ m', '$10$ cm', '$250$ m'],
        a: 0,
        why: '$5 \\times 50 = 250$ cm.',
      },
    ],
  },
});
const QUESTIONS = [
  {
    skill: 'solides',
    q: 'Un cube a…',
    o: ['$12$ arêtes', '$6$ arêtes', '$8$ arêtes'],
    a: 0,
    why: '$4$ en haut, $4$ en bas, $4$ verticales.',
  },
  {
    skill: 'solides',
    q: 'Un prisme droit à base triangulaire a…',
    o: ['$5$ faces', '$3$ faces', '$6$ faces'],
    a: 0,
    why: '$2$ triangles et $3$ rectangles.',
  },
  {
    skill: 'patrons',
    q: 'Le patron d’un cube compte…',
    o: ['$6$ carrés', '$4$ carrés', '$8$ carrés'],
    a: 0,
    why: 'Un carré par face.',
  },
  {
    skill: 'patrons',
    q: 'Une pyramide à base carrée a…',
    o: ['$5$ faces', '$4$ faces', '$6$ faces'],
    a: 0,
    why: 'Le carré et quatre triangles.',
  },
  {
    skill: 'echelle',
    q: 'À l’échelle $\\dfrac{1}{50}$, un mur de $3$ m mesure sur la maquette…',
    o: ['$6$ cm', '$150$ cm', '$0{,}6$ cm'],
    a: 0,
    why: '$300 \\div 50 = 6$.',
  },
  {
    skill: 'echelle',
    q: 'Sur une maquette au $\\dfrac{1}{50}$, un banc mesure $3$ cm. En vrai, il mesure…',
    o: ['$1{,}5$ m', '$15$ cm', '$6$ cm'],
    a: 0,
    why: '$3 \\times 50 = 150$ cm.',
  },
];
const NO = [
  [null, '$6$, ce sont ses faces.', '$8$, ce sont ses sommets.'],
  [
    null,
    '$3$, ce sont ses rectangles : il y a aussi deux triangles.',
    'Un prisme à base triangulaire n’a pas six faces.',
  ],
  [null, 'Il manquerait le dessus et le dessous.', 'Un cube a six faces, pas huit.'],
  [null, 'Tu as oublié la base.', 'C’est un cube qui en a six.'],
  [null, 'On a multiplié au lieu de diviser.', '$3$ m, c’est $300$ cm, pas $30$.'],
  [null, '$15$ cm, c’est diviser par $10$ au lieu de multiplier par $50$.', 'On a multiplié par $2$ seulement.'],
];
export const QUIZ = typeset(QUESTIONS.map((q, k) => ({ ...q, no: NO[k] })));

export const YARD = typeset({
  title: 'Patrons, perspective et vues d’un solide',
  tagline: 'les vues, le patron, la perspective cavalière',
  world: 'La maquette du parc',
  hello:
    'La ville construit un petit parc à côté du collège. L’architecte demande à la classe une maquette au $\\dfrac{1}{50}$ et une affiche en perspective : les vues, les patrons, le dessin.',
  method:
    'La méthode : une vue montre ce qu’on voit d’un côté, et deux vues ne suffisent pas toujours ; un patron se plie sans recouvrement, ses arêtes recollées de même longueur ; en perspective cavalière, la face de devant en vraie grandeur, les fuyantes à $45^\\circ$ et réduites, les cachées en pointillés.',
  goals: [
    'associer un solide à ses vues de face, de dessus et en coupe',
    'associer la perspective cavalière d’un solide et son patron',
    'représenter un solide en perspective cavalière',
  ],
  steps: [
    {
      id: 'warm',
      name: 'L’échauffement',
      icon: '⚡',
      module: 0,
      text: 'Six questions rapides : les faces et les arêtes, les patrons, l’échelle.',
      bravo: 'Tout est prêt. Le chantier du parc commence.',
      quiz: { items: QUIZ, skills: SKILLS },
    },
    {
      id: 'k1',
      name: 'Les blocs du parc',
      icon: '🗝',
      module: 1,
      key: {
        id: K.vues,
        name: 'la clé des vues',
        rule: 'de face, de dessus, de gauche, en coupe :\nce que voit chaque côté',
      },
      lesson: {
        blocks: [
          [
            'Définition',
            'Une *vue* est le dessin à plat de ce qu’on voit d’un solide depuis un côté : de face, de dessus, de gauche.',
          ],
          ['Définition', 'Une *vue en coupe* montre la face obtenue en coupant le solide.'],
          ['Remarque', 'Deux vues ne suffisent pas toujours à connaître le solide : des blocs peuvent être cachés.'],
        ],
        example: 'Le muret : de face $2$, $3$, $1$ ; de dessus $5$ cases ; entre $8$ et $11$ blocs.',
      },
      bravo: 'Une vue : ce que voit un côté, dessiné à plat.',
    },
    {
      id: 'k2',
      name: 'La table de découpe',
      icon: '🗝',
      module: 2,
      key: {
        id: K.patron,
        name: 'la clé du patron',
        rule: 'plié sans recouvrement :\narêtes recollées de même longueur',
      },
      lesson: {
        blocks: [
          [
            'Définition',
            'Un *patron* est une surface plane d’un seul morceau qui, pliée, donne le solide sans que deux faces se recouvrent.',
          ],
          ['Propriété', 'Deux arêtes qui se recollent ont la même longueur. Un solide a souvent plusieurs patrons.'],
          ['Remarque', 'La face d’un cylindre se déroule en rectangle, celle d’un cône en secteur de disque.'],
        ],
        example: 'Le tipi : $\\dfrac{2}{5} \\times 360 = 144^\\circ$.',
      },
      bravo: 'Un patron se plie sans recouvrement.',
    },
    {
      id: 'k3',
      name: 'L’affiche de la mairie',
      icon: '🗝',
      module: 3,
      key: {
        id: K.cavaliere,
        name: 'la clé de la perspective',
        rule: 'devant en vraie grandeur,\nfuyantes à 45° et à moitié',
      },
      lesson: {
        blocks: [
          ['Méthode', 'La face de devant est dessinée en *vraie grandeur*.'],
          ['Méthode', 'Les *fuyantes* partent à $45^\\circ$ et sont multipliées par $0{,}5$.'],
          ['Remarque', 'Les arêtes *cachées* sont en pointillés.'],
        ],
        example: 'L’estrade : $4 \\times 0{,}5 = 2$ cm.',
      },
      bravo: 'Devant en vrai, le fond en biais et à moitié.',
    },
    {
      id: 'carnet',
      name: 'Le carnet',
      icon: '✍️',
      text: 'Trois réponses à écrire, comme sur ta copie.',
      bravo: 'Les vues, le patron, le dessin : toute la maquette.',
      rounds: [() => written(WRITTEN.vues), () => written(WRITTEN.patron), () => written(WRITTEN.cavaliere)],
    },
    {
      id: 'brevet',
      name: 'Le défi brevet',
      icon: '🎓',
      module: 5,
      text: 'Un problème comme sur le sujet : quatre questions qui s’enchaînent.',
      bravo: 'Une vue, un patron, une perspective : toute la leçon.',
      rounds: [() => brevet(BREVET)],
    },
    {
      id: 'fiche',
      name: 'La fiche',
      icon: '📄',
      module: 4,
      text: 'Ta page de révision : les vues, le patron, la perspective cavalière.',
      bravo: 'La fiche reste ouverte depuis la carte.',
      rounds: [
        () =>
          fiche(
            typeset({
              rules: [
                {
                  rule: 'une vue : ce qu’on voit d’un côté, dessiné à plat',
                  name: 'les vues',
                  ex: 'de face : la plus haute colonne de chaque file',
                },
                {
                  rule: 'un patron se plie sans recouvrement',
                  name: 'le patron',
                  ex: 'arêtes recollées : même longueur',
                },
                {
                  rule: 'fuyantes à $45^\\circ$, multipliées par $0{,}5$',
                  name: 'la perspective',
                  ex: '$4 \\times 0{,}5 = 2$ cm',
                },
              ],
              example: [
                'la cabane : de face un pentagone, de dessus un rectangle',
                'un prisme droit à base pentagonale : $7$ faces',
                'ses fuyantes : $8 \\times 0{,}5 = 4$ cm',
              ],
              traps: [
                'Lire des hauteurs sur une vue de dessus.',
                'Croire que deux vues fixent toujours le solide.',
                'Coller deux arêtes de longueurs différentes.',
                'Garder la vraie longueur des fuyantes.',
              ],
              words: [
                ['vue en coupe', 'la face obtenue en coupant le solide'],
                ['patron', 'la surface plane qui, pliée, donne le solide'],
                ['fuyante', 'une arête qui part vers le fond, en biais et réduite'],
              ],
            }),
          ),
      ],
    },
  ],
});
