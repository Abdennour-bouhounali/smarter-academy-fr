/**
 * Lesson 3 of « Rotations et homothéties » (3e) — « Longueurs, aires et volumes après une homothétie », played in its
 * own flat world « La savonnerie » (`soap-workshop`, kit2d; its story: `world/story.js`): a morning at a soap workshop
 * — the labels, the moulds, the sign. This file is the lesson's YARD: what the platform reads of any lesson (its keys
 * and their rules, the warm-up questions, the written answers, the brevet challenge, the fiche). Every number the
 * student reads or must find is COMPUTED here from its data. No money.
 * Learning points: P1 the lengths × |k| (an ANSWER of 🗝 aires, `point: 'P1'`); P2 the areas × k² (🗝 aires); P3 the
 * volumes × |k|³ (🗝 volumes); P4 the nature of the image, angles and parallelism kept (🗝 nature).
 */
import { written, brevet, fiche, numbersOf } from '../../../../../../common/gameworld/numberGallery';

const K = { aires: 'aires', volumes: 'volumes', nature: 'nature' };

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
/** A product or a quotient freed from the float's dust. */
const r = (x) => Math.round(x * 1e6) / 1e6;
/**
 * The claim of a written answer whose holes may hold a decimal: each value is counted in the unit of its hole (`per`:
 * 10 for tenths, the default; 1000 for thousandths), a value that is not a whole number of that unit claims nothing.
 */
const unitsOf =
  (key, expected, per = expected.map(() => 10), point) =>
  (values) => {
    const count = (v, i) => {
      const n = typeof v === 'number' ? Math.round(v * per[i]) : null;
      if (n === null || Math.abs(v * per[i] - n) > 1e-9 || n < 0 || n >= 100000) return null;
      return n;
    };
    return numbersOf(key, expected.map(count), point ? { point } : {})(values.map(count));
  };
/** A decimal in a formula: « 1{,}5 », « -2{,}5 ». */
const d = (v) => String(v).replace('.', '{,}');

// —— the measures of the story: DATA only ——
/** Window 1: the small label (cm) and the big pots' label, twice as large. */
export const ETIQUETTE = { a: 4.4, b: 2.4, k: 2 };
/** Window 2: the brick soap (cm) and the big mould, twice as large. */
export const SAVON = { a: 7, b: 4.5, c: 2.5, k: 2 };
/** Window 3: the logo's rhombus and the ratio of the software. */
export const LOSANGE = { cote: 3.8, angle: 64, k: -2.4 };

// —— the written answers ——
/** P1: two lengths of a figure, ratio −2,5. */
export const W0 = { k: -2.5, a: 3.4, b: 1.8 };
const w0 = [r(-W0.k * W0.a), r(-W0.k * W0.b)];
/** P2: an area, ratio 3. */
export const W1 = { k: 3, A: 3.5 };
const w1 = [r(W1.k * W1.k), r(W1.k * W1.k * W1.A)];
/** P3: a volume, ratio 0,5. */
export const W2 = { k: 0.5, V: 24 };
const w2 = [r(W2.k ** 3), r(W2.k ** 3 * W2.V)];
/** P4: a rhombus, an angle and a side, ratio −2. */
export const W3 = { k: -2, angle: 37, cote: 4.5 };
const w3 = [W3.angle, r(-W3.k * W3.cote)];

export const WRITTEN = typeset({
  longueurs: {
    intro: 'Sans la savonnerie, comme sur ta copie : des longueurs après une homothétie.',
    prompt: `Une homothétie de rapport $${d(W0.k)}$ transforme une figure dont deux côtés mesurent $${d(W0.a)}$ cm et $${d(W0.b)}$ cm. Calcule les longueurs des côtés images.`,
    template: ['premier côté : ', { a: w0[0] }, ' cm ; second côté : ', { a: w0[1] }, ' cm'],
    help: 'Chaque longueur est multipliée par le rapport sans son signe.',
    bravo: `$${d(-W0.k)} \\times ${d(W0.a)} = ${d(w0[0])}$ cm et $${d(-W0.k)} \\times ${d(W0.b)} = ${d(w0[1])}$ cm.`,
    lineText: 'les deux longueurs de l’image',
    evidence: unitsOf(K.aires, w0, [10, 10], 'P1'),
  },
  aires: {
    intro: 'Une aire après une homothétie : par quel nombre est-elle multipliée ?',
    prompt: `Une homothétie de rapport $${W1.k}$ transforme un triangle d’aire $${d(W1.A)}$ cm². Par quel nombre l’aire est-elle multipliée ? Calcule l’aire de l’image.`,
    template: ['multipliée par ', { a: w1[0] }, ' ; aire : ', { a: w1[1] }, ' cm²'],
    help: 'La figure grandit dans les deux sens : l’aire est multipliée par $k \\times k$.',
    bravo: `$${W1.k}^2 = ${w1[0]}$ et $${w1[0]} \\times ${d(W1.A)} = ${d(w1[1])}$ cm².`,
    lineText: 'le carré du rapport et l’aire',
    evidence: unitsOf(K.aires, w1),
  },
  volumes: {
    intro: 'Un volume après une homothétie : trois sens à la fois.',
    prompt: `Une homothétie de rapport $${d(W2.k)}$ réduit une boîte de $${W2.V}$ cm³. Par quel nombre le volume est-il multiplié ? Calcule le volume de la réduction.`,
    template: ['multiplié par ', { a: w2[0] }, ' ; volume : ', { a: w2[1] }, ' cm³'],
    help: 'Longueur, largeur et hauteur sont toutes multipliées par le rapport : le volume par son cube.',
    bravo: `$${d(W2.k)}^3 = ${d(w2[0])}$ et $${d(w2[0])} \\times ${W2.V} = ${w2[1]}$ cm³.`,
    lineText: 'le cube du rapport et le volume',
    evidence: unitsOf(K.volumes, w2, [1000, 10]),
  },
  nature: {
    intro: 'La nature de l’image : ce que l’homothétie garde.',
    prompt: `Un losange a un angle de $${W3.angle}^\\circ$ et un côté de $${d(W3.cote)}$ cm. Une homothétie de rapport $${W3.k}$ le transforme en un losange. Donne l’angle qui correspond et le côté de l’image.`,
    template: ['angle : ', { a: w3[0] }, '° ; côté : ', { a: w3[1] }, ' cm'],
    help: 'Une homothétie conserve les angles ; elle multiplie les longueurs par $|k|$.',
    bravo: `L’angle reste $${W3.angle}^\\circ$, et le côté mesure $${-W3.k} \\times ${d(W3.cote)} = ${w3[1]}$ cm.`,
    lineText: 'l’angle et le côté de l’image',
    evidence: unitsOf(K.nature, w3, [1, 10]),
  },
});

// —— the exam sheet: a box of tea and its sample ——
/** The box (cm) and the ratio of its sample. */
export const BOITE = { a: 12, b: 8, c: 5, k: 0.5 };
const Vb = r(BOITE.a * BOITE.b * BOITE.c);
const aS = r(BOITE.k * BOITE.a);
const lid = r(BOITE.a * BOITE.b);
const lidS = r(BOITE.k * BOITE.k * lid);
const VS = r(BOITE.k ** 3 * Vb);
export const BREVET = typeset({
  title: 'La boîte et son échantillon',
  statement: `Une boîte de thé a la forme d’un pavé droit de $${BOITE.a}$ cm sur $${BOITE.b}$ cm sur $${BOITE.c}$ cm ; son couvercle est un rectangle de $${BOITE.a}$ cm sur $${BOITE.b}$ cm. La boîte d’échantillon est sa réduction par une homothétie de rapport $${d(BOITE.k)}$.`,
  parts: [
    {
      key: K.volumes,
      q: 'Calcule le volume de la grande boîte.',
      template: ['volume : ', { a: Vb }, ' cm³'],
      help: 'Le volume d’un pavé droit est le produit de ses trois dimensions.',
      ok: `$${BOITE.a} \\times ${BOITE.b} \\times ${BOITE.c} = ${Vb}$ cm³.`,
      evidence: unitsOf(K.volumes, [Vb], [1]),
    },
    {
      key: K.aires,
      q: `Combien mesure la longueur de l’échantillon ? Quelle est l’aire de son couvercle ?`,
      template: ['longueur : ', { a: aS }, ' cm ; couvercle : ', { a: lidS }, ' cm²'],
      help: 'Une longueur est multipliée par le rapport, une aire par son carré.',
      ok: `$${d(BOITE.k)} \\times ${BOITE.a} = ${aS}$ cm, et $${d(r(BOITE.k * BOITE.k))} \\times ${lid} = ${lidS}$ cm².`,
      evidence: unitsOf(K.aires, [aS, lidS], [1, 1]),
    },
    {
      key: K.volumes,
      q: 'Calcule le volume de la boîte d’échantillon.',
      template: ['volume : ', { a: VS }, ' cm³'],
      help: 'Un volume est multiplié par le cube du rapport.',
      ok: `$${d(BOITE.k)}^3 = ${d(r(BOITE.k ** 3))}$ et $${d(r(BOITE.k ** 3))} \\times ${Vb} = ${VS}$ cm³.`,
      evidence: unitsOf(K.volumes, [VS], [1]),
    },
    {
      key: K.nature,
      q: 'Le couvercle de l’échantillon est-il encore un rectangle ? Écris $1$ pour oui, $2$ pour non.',
      template: ['rectangle : ', { a: 1 }],
      help: 'Une homothétie conserve les angles : les angles droits restent droits.',
      ok: 'Oui : une homothétie conserve les angles, le couvercle de l’échantillon a quatre angles droits.',
      evidence: unitsOf(K.nature, [1], [1]),
    },
  ],
});

// —— the warm-up road ——
export const SKILLS = typeset({
  carre: {
    name: 'Calculer le carré et le cube d’un nombre',
    recall: 'Le carré de $a$ est $a \\times a$ ; son cube est $a \\times a \\times a$.',
    ex: '$1{,}2^2 = 1{,}44$ et $2^3 = 8$.',
    more: [
      {
        q: '$0{,}3^2$ vaut',
        o: ['$0{,}09$', '$0{,}6$', '$0{,}9$'],
        a: 0,
        why: '$0{,}3 \\times 0{,}3 = 0{,}09$.',
      },
      {
        q: '$3^3$ vaut',
        o: ['$27$', '$9$', '$6$'],
        a: 0,
        why: '$3 \\times 3 \\times 3 = 27$.',
      },
    ],
  },
  aire: {
    name: 'Calculer l’aire d’un rectangle ou d’un triangle',
    recall: 'Rectangle : longueur fois largeur. Triangle : base fois hauteur, divisé par $2$.',
    ex: 'Un rectangle de $5$ cm sur $1{,}2$ cm a une aire de $6$ cm².',
    more: [
      {
        q: 'Aire d’un triangle de base $6$ cm et de hauteur $2{,}5$ cm :',
        o: ['$7{,}5$ cm²', '$15$ cm²', '$8{,}5$ cm²'],
        a: 0,
        why: '$6 \\times 2{,}5 \\div 2 = 7{,}5$.',
      },
      {
        q: 'Aire d’un carré de $1{,}5$ cm de côté :',
        o: ['$2{,}25$ cm²', '$3$ cm²', '$6$ cm²'],
        a: 0,
        why: '$1{,}5 \\times 1{,}5 = 2{,}25$.',
      },
    ],
  },
  volume: {
    name: 'Calculer le volume d’un pavé droit',
    recall: 'Volume d’un pavé droit : longueur fois largeur fois hauteur.',
    ex: 'Un pavé de $4$ cm sur $3$ cm sur $2$ cm a un volume de $24$ cm³.',
    more: [
      {
        q: 'Volume d’un cube de $2$ cm d’arête :',
        o: ['$8$ cm³', '$6$ cm³', '$4$ cm³'],
        a: 0,
        why: '$2 \\times 2 \\times 2 = 8$.',
      },
      {
        q: 'Volume d’un pavé de $10$ cm sur $3$ cm sur $1{,}5$ cm :',
        o: ['$45$ cm³', '$14{,}5$ cm³', '$30$ cm³'],
        a: 0,
        why: '$10 \\times 3 \\times 1{,}5 = 45$.',
      },
    ],
  },
});
const QUESTIONS = [
  {
    skill: 'carre',
    q: '$2{,}5^2$ vaut…',
    o: ['$6{,}25$', '$5$', '$4{,}25$'],
    a: 0,
    why: '$2{,}5 \\times 2{,}5 = 6{,}25$.',
  },
  {
    skill: 'carre',
    q: '$0{,}5^3$ vaut…',
    o: ['$0{,}125$', '$1{,}5$', '$0{,}25$'],
    a: 0,
    why: '$0{,}5 \\times 0{,}5 \\times 0{,}5 = 0{,}125$.',
  },
  {
    skill: 'aire',
    q: 'Aire d’un rectangle de $7$ cm sur $1{,}5$ cm :',
    o: ['$10{,}5$ cm²', '$17$ cm²', '$8{,}5$ cm²'],
    a: 0,
    why: '$7 \\times 1{,}5 = 10{,}5$.',
  },
  {
    skill: 'aire',
    q: 'Aire d’un triangle de base $5$ cm et de hauteur $3$ cm :',
    o: ['$7{,}5$ cm²', '$15$ cm²', '$8$ cm²'],
    a: 0,
    why: '$5 \\times 3 \\div 2 = 7{,}5$.',
  },
  {
    skill: 'volume',
    q: 'Volume d’un pavé de $5$ cm sur $4$ cm sur $1{,}5$ cm :',
    o: ['$30$ cm³', '$10{,}5$ cm³', '$21$ cm³'],
    a: 0,
    why: '$5 \\times 4 \\times 1{,}5 = 30$.',
  },
  {
    skill: 'volume',
    q: 'Volume d’un cube de $3$ cm d’arête :',
    o: ['$27$ cm³', '$9$ cm³', '$18$ cm³'],
    a: 0,
    why: '$3 \\times 3 \\times 3 = 27$.',
  },
];
const NO = [
  [
    null,
    'Le nombre a été multiplié par $2$ au lieu d’être multiplié par lui-même.',
    'Les chiffres ont été élevés au carré un par un.',
  ],
  [
    null,
    'Le nombre a été multiplié par $3$ au lieu d’être multiplié trois fois par lui-même.',
    'C’est le carré, pas le cube.',
  ],
  [null, 'Les deux longueurs ont été ajoutées.', 'C’est le demi-périmètre plus $1$ : une aire est un produit.'],
  [null, 'La division par $2$ a été oubliée.', 'Les deux longueurs ont été ajoutées.'],
  [null, 'Les trois dimensions ont été ajoutées.', 'Une dimension a été oubliée dans le produit.'],
  [null, 'C’est l’aire d’une face, pas le volume.', 'L’arête a été multipliée par $6$.'],
];
export const QUIZ = typeset(QUESTIONS.map((q, k) => ({ ...q, no: NO[k] })));

const big = r(ETIQUETTE.a * ETIQUETTE.b * ETIQUETTE.k * ETIQUETTE.k);
const small = r(ETIQUETTE.a * ETIQUETTE.b);
const brick = r(SAVON.a * SAVON.b * SAVON.c);
const mould = r(brick * SAVON.k ** 3);
export const YARD = typeset({
  title: 'Longueurs, aires et volumes après une homothétie',
  tagline: 'les longueurs fois |k|, les aires fois k², les volumes fois |k|³',
  world: 'La savonnerie',
  hello:
    'Une matinée à la savonnerie de Mme Perrin : agrandir une étiquette et compter le papier, agrandir un moule et compter la pâte, agrandir l’enseigne sans la déformer.',
  method:
    'La méthode : par une homothétie de rapport $k$, une longueur est multipliée par $|k|$, une aire par $k^2$, un volume par $|k|^3$ ; les angles, le parallélisme et la nature de la figure sont conservés.',
  goals: [
    'calculer les longueurs et l’aire de l’image d’une figure',
    'calculer le volume d’un solide agrandi ou réduit',
    'justifier la nature de l’image par la conservation des angles et du parallélisme',
  ],
  steps: [
    {
      id: 'warm',
      name: 'L’échauffement',
      icon: '⚡',
      module: 0,
      text: 'Six questions rapides : un carré et un cube, une aire, un volume.',
      bravo: 'Tout est prêt. La savonnerie ouvre ses portes.',
      quiz: { items: QUIZ, skills: SKILLS },
    },
    {
      id: 'k1',
      name: 'L’étiquette',
      icon: '🗝',
      module: 1,
      key: { id: K.aires, name: 'la clé des aires', rule: "ℓ' = |k| × ℓ\nA' = k² × A" },
      lesson: {
        blocks: [
          ['Propriété', 'Par une homothétie de rapport $k$, toutes les *longueurs* sont multipliées par $|k|$.'],
          [
            'Propriété',
            'L’*aire* de l’image est l’aire de départ multipliée par $k^2$ : la figure grandit dans les deux sens.',
          ],
        ],
        example: `L’étiquette des grands pots, rapport $${ETIQUETTE.k}$ : $${ETIQUETTE.k}^2 \\times ${d(small)} = ${d(big)}$ cm², quatre petites étiquettes.`,
      },
      bravo: 'Les longueurs fois $|k|$, les aires fois $k^2$.',
    },
    {
      id: 'k2',
      name: 'Les moules',
      icon: '🗝',
      module: 2,
      key: { id: K.volumes, name: 'la clé des volumes', rule: "V' = |k|³ × V" },
      lesson: {
        blocks: [
          [
            'Propriété',
            'Par une homothétie de rapport $k$, le *volume* d’un solide est multiplié par $|k|^3$ : il grandit dans les trois sens.',
          ],
        ],
        example: `Le grand moule, rapport $${SAVON.k}$ : $${SAVON.k}^3 \\times ${d(brick)} = ${mould}$ cm³, huit savons.`,
      },
      bravo: 'Les volumes fois $|k|^3$.',
    },
    {
      id: 'k3',
      name: 'L’enseigne',
      icon: '🗝',
      module: 3,
      key: { id: K.nature, name: 'la clé de la nature', rule: 'angles, parallélisme\net nature conservés' },
      lesson: {
        blocks: [
          [
            'Propriété',
            'Une homothétie *conserve* les angles et le parallélisme : l’image d’un losange est un losange, celle d’un rectangle un rectangle.',
          ],
          [
            'Remarque',
            'Une figure étirée dans un seul sens n’est pas l’image par une homothétie : ses angles changent.',
          ],
        ],
        example: `Le logo, rapport $${d(LOSANGE.k)}$ : l’image est un losange de côté $${d(r(-LOSANGE.k * LOSANGE.cote))}$ cm, ses angles mesurent encore $${LOSANGE.angle}^\\circ$.`,
      },
      bravo: 'Agrandir sans déformer : les angles et la nature restent.',
    },
    {
      id: 'carnet',
      name: 'Le carnet',
      icon: '✍️',
      text: 'Quatre réponses à écrire, comme sur ta copie.',
      bravo: 'À la savonnerie ou sur ta copie : des longueurs, une aire, un volume, une nature.',
      rounds: [
        () => written(WRITTEN.longueurs),
        () => written(WRITTEN.aires),
        () => written(WRITTEN.volumes),
        () => written(WRITTEN.nature),
      ],
    },
    {
      id: 'brevet',
      name: 'Le défi brevet',
      icon: '🎓',
      module: 5,
      text: 'Un problème comme sur le sujet : quatre questions qui s’enchaînent.',
      bravo: 'Un volume, une longueur et une aire, un volume réduit, une nature : toute la leçon.',
      rounds: [() => brevet(BREVET)],
    },
    {
      id: 'fiche',
      name: 'La fiche',
      icon: '📄',
      module: 4,
      text: 'Ta page de révision : les aires, les volumes, ce que l’homothétie garde.',
      bravo: 'La fiche reste ouverte depuis la carte.',
      rounds: [
        () =>
          fiche(
            typeset({
              rules: [
                {
                  rule: "$\\ell' = |k| \\times \\ell$ et $\\mathcal{A}' = k^2 \\times \\mathcal{A}$",
                  name: 'les longueurs et les aires',
                  ex: `$${ETIQUETTE.k}^2 \\times ${d(small)} = ${d(big)}$ cm²`,
                },
                {
                  rule: "$V' = |k|^3 \\times V$",
                  name: 'les volumes',
                  ex: `$${SAVON.k}^3 \\times ${d(brick)} = ${mould}$ cm³`,
                },
                {
                  rule: 'angles, parallélisme et nature conservés',
                  name: 'la nature de l’image',
                  ex: `un losange d’angle $${LOSANGE.angle}^\\circ$ reste un losange d’angle $${LOSANGE.angle}^\\circ$`,
                },
              ],
              example: [
                `une boîte de $${BOITE.a}$ cm sur $${BOITE.b}$ cm sur $${BOITE.c}$ cm : $${Vb}$ cm³`,
                `son échantillon, rapport $${d(BOITE.k)}$ : un couvercle de $${lidS}$ cm²`,
                `et un volume de $${d(r(BOITE.k ** 3))} \\times ${Vb} = ${VS}$ cm³`,
              ],
              traps: [
                'Multiplier une aire par $k$ au lieu de $k^2$.',
                'Multiplier un volume par $k^2$ au lieu de $|k|^3$.',
                'Multiplier un angle par le rapport.',
                'Écrire une longueur négative quand le rapport est négatif.',
              ],
              words: [
                ['rapport', 'le nombre $k$ de l’homothétie ; les longueurs sont multipliées par $|k|$'],
                ['aire', 'multipliée par $k^2$ : la figure grandit dans les deux sens'],
                ['nature', 'le nom de la figure : losange, rectangle, triangle isocèle… conservé par une homothétie'],
              ],
            }),
          ),
      ],
    },
  ],
});
