/**
 * Lesson 3 of « Représenter l’espace » (3e) — « Couper un solide : les sections planes », played in its own flat
 * world « Le totem au trempé » (`dip-dye`, `world/story.js`): the art room's tray of paint, the ceramist's glaze, the
 * totem's points, the poster. This file is the lesson's YARD: what the platform reads of any lesson (its keys and their
 * rules, the warm-up questions, the written answers, the brevet challenge, the fiche). Every number the student reads
 * or must find is COMPUTED here from its data. No money.
 * Learning points: P1 the nature of a section of a pavé or a cylinder (🗝 nature); P2 the section of a sphere or a ball
 * (🗝 boule); P3 a pyramid's or a cone's section parallel to its base, a reduction (🗝 red); P4 a section drawn in
 * cavalier perspective (🗝 dessin).
 */
import { written, brevet, fiche, numbersOf } from '../../../../../../common/gameworld/numberGallery';

const K = { nature: 'nature', boule: 'boule', red: 'red', dessin: 'dessin' };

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
/** Every sentence of a piece of content, typeset (functions and numbers are left as they are). */
const typeset = (v) =>
  typeof v === 'string'
    ? fr(v)
    : Array.isArray(v)
      ? v.map(typeset)
      : v && typeof v === 'object' && Object.getPrototypeOf(v) === Object.prototype
        ? Object.fromEntries(Object.entries(v).map(([k, w]) => [k, typeset(w)]))
        : v;
/** A number in a formula, the decimal comma. */
const t = (v) => String(Math.round(v * 1e6) / 1e6).replace('.', '{,}');

// —— the measures of the story: DATA only ——
/** The pavé of the tray, flat: its face under the paint (cm). */
export const PAVE = { a: 11, b: 7, c: 5 };
/** The ball of the glaze: its radius, the depth dipped (cm). */
export const BALL = { R: 10, d: 4 };
const ballOH = BALL.R - BALL.d;
const ballR = Math.sqrt(BALL.R ** 2 - ballOH ** 2);
/** The pyramid point: its base, its height, the depth dipped (cm). */
export const POINT = { a: 8, h: 12, t: 6 };
const pointK = POINT.t / POINT.h;
const pointSide = POINT.a * pointK;
/** The poster: AM, AN (cm). */
export const POSTER = { am: 8, an: 6, ab: 14 };
const posterMN = Math.hypot(POSTER.am, POSTER.an);

// —— the written answers ——
/** P1: a pavé cut parallel to a face; a cylinder cut parallel to its axis through it (radius, length). */
export const W1 = { pave: [12, 9, 4], cyl: { r: 3, L: 14 } };
const w1 = [W1.pave[0], W1.pave[1], 2 * W1.cyl.r];
/** P2: a sphere, the distance of the plane to its centre. */
export const W2 = { R: 13, oh: 5 };
const w2 = [W2.R ** 2 - W2.oh ** 2, Math.sqrt(W2.R ** 2 - W2.oh ** 2)];
/** P3: a cone (radius, height) cut at a distance from its apex. */
export const W3 = { r: 8, h: 20, d: 5 };
const w3 = [W3.d / W3.h, (W3.r * W3.d) / W3.h];
/** P4: a receding edge drawn with the coefficient 0,5; a drawn length to say in true length. */
export const W4 = { edge: 12, drawn: 2.5 };
const w4 = [W4.edge * 0.5, W4.drawn / 0.5];

export const WRITTEN = typeset({
  nature: {
    intro: 'Sans le bac, comme sur ta copie : un pavé, puis un cylindre.',
    prompt: `Un pavé de $${W1.pave[0]}$ cm × $${W1.pave[1]}$ cm × $${W1.pave[2]}$ cm est coupé parallèlement à sa face de $${W1.pave[0]}$ cm × $${W1.pave[1]}$ cm. Un cylindre de rayon $${W1.cyl.r}$ cm et de longueur $${W1.cyl.L}$ cm est coupé par un plan qui contient son axe : la largeur de la section ?`,
    template: ['rectangle de ', { a: w1[0] }, ' cm sur ', { a: w1[1] }, ' cm ; largeur ', { a: w1[2] }, ' cm'],
    help: 'Parallèle à une face, la section est cette face. Un plan qui contient l’axe coupe le cylindre selon un rectangle large d’un diamètre.',
    bravo: `La section du pavé est sa face : $${w1[0]}$ cm sur $${w1[1]}$ cm. Celle du cylindre est un rectangle de $${W1.cyl.L}$ cm sur $2 \\times ${W1.cyl.r} = ${w1[2]}$ cm.`,
    lineText: 'les deux sections',
    evidence: numbersOf(K.nature, w1),
  },
  boule: {
    intro: 'Une sphère coupée : Pythagore dans OHM.',
    prompt: `Une sphère de rayon $${W2.R}$ cm est coupée par un plan situé à $${W2.oh}$ cm de son centre. Calcule $r^2$, puis le rayon $r$ du cercle.`,
    template: ['$r^2 =$ ', { a: w2[0] }, ' ; $r =$ ', { a: w2[1] }, ' cm'],
    help: 'OHM est rectangle en H, et OM est un rayon de la sphère : $r^2 = R^2 - OH^2$.',
    bravo: `$r^2 = ${W2.R}^2 - ${W2.oh}^2 = ${w2[0]}$, donc $r = ${w2[1]}$ cm.`,
    lineText: 'le rayon du cercle',
    evidence: numbersOf(K.boule, w2),
  },
  red: {
    intro: 'Un cône coupé parallèlement à sa base.',
    prompt: `Un cône de rayon $${W3.r}$ cm et de hauteur $${W3.h}$ cm est coupé parallèlement à sa base, à $${W3.d}$ cm du sommet. Calcule le coefficient $k$, puis le rayon de la section.`,
    template: ['$k =$ ', { a: w3[0] }, ' ; rayon : ', { a: w3[1] }, ' cm'],
    help: 'Le coefficient est la distance au sommet divisée par la hauteur ; le rayon de la base est multiplié par $k$.',
    bravo: `$k = \\dfrac{${W3.d}}{${W3.h}} = ${t(w3[0])}$ et $${W3.r} \\times ${t(w3[0])} = ${t(w3[1])}$ cm.`,
    lineText: 'la section réduite',
    evidence: numbersOf(K.red, w3),
  },
  dessin: {
    intro: 'Un dessin en perspective cavalière, coefficient $0{,}5$.',
    prompt: `Une arête fuyante mesure $${W4.edge}$ cm en vrai : sa longueur dessinée ? Un point est dessiné à $${t(W4.drawn)}$ cm de A sur cette arête : sa distance vraie à A ?`,
    template: ['dessinée : ', { a: w4[0] }, ' cm ; vraie : ', { a: w4[1] }, ' cm'],
    help: 'Sur une fuyante, la longueur dessinée est la moitié de la longueur vraie.',
    bravo: `$${W4.edge} \\times 0{,}5 = ${t(w4[0])}$ cm dessinés ; $${t(W4.drawn)} \\div 0{,}5 = ${t(w4[1])}$ cm en vrai.`,
    lineText: 'les deux longueurs',
    evidence: numbersOf(K.dessin, w4),
  },
});

// —— the exam sheet: the totem's opening ——
/** The totem's foot: a pavé AB × AD × AE, M and N; its ball; its top pyramid (cm). */
export const FOOT = { ab: 18, am: 9, an: 12 };
export const GLOBE = { R: 20, oh: 12 };
export const TOP = { a: 15, h: 25, t: 10 };
const footMN = Math.hypot(FOOT.am, FOOT.an);
const globeR = Math.sqrt(GLOBE.R ** 2 - GLOBE.oh ** 2);
const topK = TOP.t / TOP.h;
const topSide = TOP.a * topK;
export const BREVET = typeset({
  title: 'L’inauguration du totem',
  statement: `Le totem du hall est inauguré. Son pied est un pavé ABCDEFGH avec $AB = ${FOOT.ab}$ cm, coupé par le plan passant par M sur [AD] ($AM = ${FOOT.am}$ cm) et N sur [AE] ($AN = ${FOOT.an}$ cm), parallèle à (AB). Sa boule a un rayon de $${GLOBE.R}$ cm. Sa pointe est une pyramide de base carrée de $${TOP.a}$ cm et de hauteur $${TOP.h}$ cm.`,
  parts: [
    {
      key: K.nature,
      q: 'La section du pied est un rectangle : donne la longueur de son côté parallèle à (AB).',
      template: ['côté : ', { a: FOOT.ab }, ' cm'],
      help: 'Le plan est parallèle à l’arête [AB] : un côté de la section a sa longueur.',
      ok: `Le plan est parallèle à [AB] : un côté mesure $${FOOT.ab}$ cm.`,
      evidence: numbersOf(K.nature, [FOOT.ab]),
    },
    {
      key: K.dessin,
      q: 'Calcule MN, l’autre côté de la section.',
      template: ['MN : ', { a: footMN }, ' cm'],
      help: 'AMN est rectangle en A.',
      ok: `$MN^2 = ${FOOT.am}^2 + ${FOOT.an}^2 = ${footMN ** 2}$, $MN = ${footMN}$ cm.`,
      evidence: numbersOf(K.dessin, [footMN]),
    },
    {
      key: K.boule,
      q: `On coupe la boule par un plan à $${GLOBE.oh}$ cm de son centre. Rayon du cercle de section ?`,
      template: ['rayon : ', { a: globeR }, ' cm'],
      help: 'OHM est rectangle en H : $r^2 = R^2 - OH^2$.',
      ok: `$r^2 = ${GLOBE.R}^2 - ${GLOBE.oh}^2 = ${globeR ** 2}$, $r = ${globeR}$ cm.`,
      evidence: numbersOf(K.boule, [globeR]),
    },
    {
      key: K.red,
      q: `On trempe la pointe sur $${TOP.t}$ cm, parallèlement à la base. Coefficient de réduction, puis côté de la trace ?`,
      template: ['$k =$ ', { a: topK }, ' ; côté : ', { a: topSide }, ' cm'],
      help: 'Le coefficient : la distance au sommet divisée par la hauteur.',
      ok: `$k = \\dfrac{${TOP.t}}{${TOP.h}} = ${t(topK)}$ et $${TOP.a} \\times ${t(topK)} = ${topSide}$ cm.`,
      evidence: numbersOf(K.red, [topK, topSide]),
    },
  ],
});

// —— the warm-up road ——
export const SKILLS = typeset({
  solides: {
    name: 'Les faces d’un solide',
    recall:
      'Un pavé droit a six faces rectangulaires, deux à deux égales et parallèles. Un cylindre a deux bases : des disques.',
    ex: 'Un pavé de $4$ cm × $3$ cm × $2$ cm a deux faces de $4$ cm × $3$ cm.',
    more: [
      {
        q: 'Un cube a',
        o: ['$6$ faces carrées', '$4$ faces carrées', '$8$ faces carrées'],
        a: 0,
        why: 'Dessus, dessous et quatre côtés.',
      },
      {
        q: 'Les bases d’un cylindre sont',
        o: ['des disques', 'des rectangles', 'des triangles'],
        a: 0,
        why: 'Un cylindre est « rond » en haut et en bas.',
      },
    ],
  },
  pythagore: {
    name: 'Le théorème de Pythagore',
    recall: 'Dans un triangle rectangle, le carré de l’hypoténuse est la somme des carrés des deux autres côtés.',
    ex: '$5^2 + 12^2 = 169 = 13^2$.',
    more: [
      {
        q: 'Côtés de l’angle droit $6$ et $8$ : l’hypoténuse',
        o: ['$10$', '$14$', '$100$'],
        a: 0,
        why: '$36 + 64 = 100$, et $\\sqrt{100} = 10$.',
      },
      {
        q: 'Hypoténuse $13$, un côté $5$ : l’autre',
        o: ['$12$', '$8$', '$144$'],
        a: 0,
        why: '$169 - 25 = 144$, et $\\sqrt{144} = 12$.',
      },
    ],
  },
  reduction: {
    name: 'Réduire une figure',
    recall: 'Réduire avec le coefficient $k$ (entre $0$ et $1$), c’est multiplier chaque longueur par $k$.',
    ex: 'Un carré de $20$ cm réduit avec $k = 0{,}3$ : $20 \\times 0{,}3 = 6$ cm.',
    more: [
      {
        q: '$12$ réduit avec $k = \\dfrac{1}{4}$',
        o: ['$3$', '$8$', '$48$'],
        a: 0,
        why: '$12 \\times \\dfrac{1}{4} = 3$.',
      },
      {
        q: 'Une réduction rend les longueurs',
        o: ['plus petites', 'plus grandes', 'égales'],
        a: 0,
        why: '$k$ est plus petit que $1$.',
      },
    ],
  },
});
const QUESTIONS = [
  {
    skill: 'solides',
    q: 'Un pavé droit a…',
    o: ['$6$ faces', '$4$ faces', '$8$ faces'],
    a: 0,
    why: 'Six faces rectangulaires.',
  },
  {
    skill: 'solides',
    q: 'Deux faces opposées d’un pavé sont…',
    o: ['parallèles', 'perpendiculaires', 'sécantes'],
    a: 0,
    why: 'Elles ne se coupent jamais.',
  },
  {
    skill: 'pythagore',
    q: 'Hypoténuse si les côtés de l’angle droit mesurent $9$ et $12$ :',
    o: ['$15$', '$21$', '$225$'],
    a: 0,
    why: '$81 + 144 = 225$, et $\\sqrt{225} = 15$.',
  },
  { skill: 'pythagore', q: '$\\sqrt{64} =$ …', o: ['$8$', '$32$', '$16$'], a: 0, why: '$8 \\times 8 = 64$.' },
  {
    skill: 'reduction',
    q: '$15$ réduit avec $k = 0{,}4$ :',
    o: ['$6$', '$14{,}6$', '$37{,}5$'],
    a: 0,
    why: '$15 \\times 0{,}4 = 6$.',
  },
  {
    skill: 'reduction',
    q: 'Le coefficient qui réduit $10$ en $4$ :',
    o: ['$0{,}4$', '$6$', '$2{,}5$'],
    a: 0,
    why: '$4 \\div 10 = 0{,}4$.',
  },
];
const NO = [
  [null, 'Un pavé a aussi un dessus et un dessous.', 'Huit, ce sont ses sommets.'],
  [
    null,
    'Deux faces voisines sont perpendiculaires, pas deux faces opposées.',
    'Deux faces opposées ne se coupent pas.',
  ],
  [null, 'On a additionné les côtés, pas leurs carrés.', '$225$ est le carré de l’hypoténuse.'],
  [null, 'C’est la moitié de $64$, pas sa racine.', '$16 \\times 16$ ne vaut pas $64$.'],
  [null, 'On a soustrait $0{,}4$ au lieu de multiplier.', 'Une réduction rend plus petit.'],
  [null, 'C’est la différence, pas le quotient.', 'Ce nombre agrandit au lieu de réduire.'],
];
export const QUIZ = typeset(QUESTIONS.map((q, k) => ({ ...q, no: NO[k] })));

export const YARD = typeset({
  title: 'Couper un solide : les sections planes',
  tagline: 'la figure qu’un plan découpe dans un solide',
  world: 'Le totem au trempé',
  hello:
    'Le hall du collège reçoit un totem de solides. La classe de 3e les peint au trempé : le trou que chaque solide fait dans la peinture est sa section.',
  method:
    'La méthode : je regarde à quoi le plan est parallèle. Pavé et cylindre : une face, un rectangle ou un disque. Boule : un cercle de centre H, $r^2 = R^2 - OH^2$. Pyramide et cône : la base réduite de coefficient $k$. Sur un dessin, les fuyantes sont réduites et les côtés cachés en pointillés.',
  goals: [
    'trouver la nature de la section d’un pavé ou d’un cylindre',
    'calculer le rayon de la section d’une boule',
    'calculer une section de pyramide ou de cône, une réduction',
    'dessiner une section en perspective cavalière',
  ],
  steps: [
    {
      id: 'warm',
      name: 'L’échauffement',
      icon: '⚡',
      module: 0,
      text: 'Six questions rapides : les faces des solides, Pythagore, les réductions.',
      bravo: 'Tout est prêt. Le bac de peinture t’attend.',
      quiz: { items: QUIZ, skills: SKILLS },
    },
    {
      id: 'k1',
      name: 'Le bac de peinture',
      icon: '🗝',
      module: 1,
      key: {
        id: K.nature,
        name: 'la clé de la nature',
        rule: 'parallèle à une face : la face\nparallèle à une arête : un côté de cette longueur',
      },
      lesson: {
        blocks: [
          ['Définition', 'La *section* d’un solide par un plan est la figure que le plan découpe dans le solide.'],
          [
            'Propriété',
            'Pavé droit coupé parallèlement à une *face* : un rectangle égal à cette face ; parallèlement à une *arête* : un rectangle dont un côté a la longueur de l’arête.',
          ],
          [
            'Propriété',
            'Cylindre coupé perpendiculairement à son axe : un *disque* égal à la base ; parallèlement à son axe : un *rectangle*.',
          ],
        ],
        example: `Le pavé de $${PAVE.a}$ cm × $${PAVE.b}$ cm × $${PAVE.c}$ cm trempé à plat : un rectangle de $${PAVE.a}$ cm sur $${PAVE.b}$ cm, à toute profondeur.`,
      },
      bravo: 'À quoi le plan est-il parallèle ? La réponse donne la nature de la section.',
    },
    {
      id: 'k2',
      name: 'L’émaillage',
      icon: '🗝',
      module: 2,
      key: {
        id: K.boule,
        name: 'la clé de la boule',
        rule: 'un cercle de centre H\nr² = R² − OH²',
      },
      lesson: {
        blocks: [
          [
            'Propriété',
            'La section d’une sphère par un plan est un *cercle* (d’une boule, un disque), de centre H, le pied de la perpendiculaire au plan passant par O.',
          ],
          ['Méthode', 'OHM est rectangle en H et $OM = R$ : $r^2 = R^2 - OH^2$.'],
          ['Remarque', 'Si le plan passe par O, c’est un *grand cercle*, de rayon $R$.'],
        ],
        example: `La boule de $${BALL.R}$ cm trempée de $${BALL.d}$ cm : $OH = ${ballOH}$, $r^2 = ${BALL.R}^2 - ${ballOH}^2 = ${ballR ** 2}$, $r = ${ballR}$ cm.`,
      },
      bravo: 'OH d’abord, jamais la profondeur, puis Pythagore.',
    },
    {
      id: 'k3',
      name: 'Les pointes',
      icon: '🗝',
      module: 3,
      key: {
        id: K.red,
        name: 'la clé de la réduction',
        rule: 'parallèle à la base : la base réduite\nk = SH’ / SH',
      },
      lesson: {
        blocks: [
          ['Propriété', 'Coupée parallèlement à sa base, une pyramide (un cône) donne une *réduction* de la base.'],
          [
            'Méthode',
            'Le coefficient : $k = \\dfrac{SH’}{SH}$, la distance au sommet divisée par la hauteur. Les longueurs sont multipliées par $k$.',
          ],
          ['Remarque', 'Les aires sont multipliées par $k^2$ : à mi-hauteur, le quart de la base.'],
        ],
        example: `La pointe de $${POINT.a}$ cm et $${POINT.h}$ cm trempée de $${POINT.t}$ cm : $k = ${t(pointK)}$, côté $${POINT.a} \\times ${t(pointK)} = ${pointSide}$ cm.`,
      },
      bravo: 'Depuis le sommet : la distance divisée par la hauteur, puis on multiplie.',
    },
    {
      id: 'k4',
      name: 'L’affiche du totem',
      icon: '🗝',
      module: 4,
      key: {
        id: K.dessin,
        name: 'la clé du dessin',
        rule: 'fuyante : la moitié de la longueur vraie\ncôté caché : en pointillés',
      },
      lesson: {
        blocks: [
          [
            'Méthode',
            'Je place les sommets de la section sur les arêtes : sur une *fuyante*, la longueur dessinée est la moitié de la vraie.',
          ],
          [
            'Méthode',
            'Les côtés parallèles à l’arête coupée se dessinent parallèles à elle ; un côté posé sur une face *cachée* se dessine en pointillés.',
          ],
          ['Remarque', 'Les longueurs vraies se calculent sur une face dessinée en vraie grandeur.'],
        ],
        example: `$AM = ${POSTER.am}$, $AN = ${POSTER.an}$ : $MN = ${posterMN}$ cm, la section est un rectangle de $${POSTER.ab}$ cm sur $${posterMN}$ cm.`,
      },
      bravo: 'Les sommets sur les arêtes, les fuyantes à moitié, les côtés cachés en pointillés.',
    },
    {
      id: 'carnet',
      name: 'Le carnet',
      icon: '✍️',
      text: 'Quatre réponses à écrire, comme sur ta copie.',
      bravo: 'Au bac de peinture ou sur ta copie : la même section.',
      rounds: [
        () => written(WRITTEN.nature),
        () => written(WRITTEN.boule),
        () => written(WRITTEN.red),
        () => written(WRITTEN.dessin),
      ],
    },
    {
      id: 'brevet',
      name: 'Le défi brevet',
      icon: '🎓',
      module: 6,
      text: 'Un problème comme sur le sujet : quatre questions qui s’enchaînent.',
      bravo: 'Un pavé, une boule et une pyramide coupés : toute la leçon.',
      rounds: [() => brevet(BREVET)],
    },
    {
      id: 'fiche',
      name: 'La fiche',
      icon: '📄',
      module: 5,
      text: 'Ta page de révision : les sections du pavé, du cylindre, de la boule, de la pyramide et du cône.',
      bravo: 'La fiche reste ouverte depuis la carte.',
      rounds: [
        () =>
          fiche(
            typeset({
              rules: [
                {
                  rule: 'parallèle à une face : la face ; à une arête : un côté de cette longueur',
                  name: 'pavé et cylindre',
                  ex: `$${PAVE.a}$ cm × $${PAVE.b}$ cm`,
                },
                { rule: 'un cercle de centre H : r² = R² − OH²', name: 'la boule', ex: `$r = ${ballR}$ cm` },
                {
                  rule: 'parallèle à la base : une réduction, k = SH’ / SH',
                  name: 'pyramide et cône',
                  ex: `$${POINT.a} \\times ${t(pointK)} = ${pointSide}$ cm`,
                },
                {
                  rule: 'fuyante à moitié, côtés cachés en pointillés',
                  name: 'le dessin',
                  ex: `$MN = ${posterMN}$ cm`,
                },
              ],
              example: [
                `la pointe : base $${TOP.a}$ cm, hauteur $${TOP.h}$ cm, trempée de $${TOP.t}$ cm`,
                `$k = \\dfrac{${TOP.t}}{${TOP.h}} = ${t(topK)}$`,
                `la trace : un carré de $${TOP.a} \\times ${t(topK)} = ${topSide}$ cm`,
              ],
              traps: [
                'Prendre la face voisine pour la section d’un pavé penché.',
                'Prendre la profondeur pour OH.',
                'Soustraire au lieu de multiplier par $k$.',
                'Poser une longueur vraie sur une fuyante.',
              ],
              words: [
                ['section', 'la figure qu’un plan découpe dans un solide'],
                ['grand cercle', 'la section d’une sphère par un plan passant par son centre'],
                ['fuyante', 'une arête dessinée en biais, réduite, en perspective cavalière'],
              ],
            }),
          ),
      ],
    },
  ],
});
