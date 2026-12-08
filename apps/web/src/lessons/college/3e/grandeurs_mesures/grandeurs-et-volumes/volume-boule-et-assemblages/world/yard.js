/**
 * Lesson 1 of « Vitesses, débits et volumes » (3e) — « Volume d’une boule et de solides assemblés », played in « Le
 * monde réglable » (`tunable-world`) as the chapter's story, « Le centre aquatique » (`world/places.js`): the pool gets
 * its equipment ready — the ball tank, the float store, the buoy workshop, the quay of the markers. This file is the
 * lesson's YARD: what the platform reads of any lesson (its keys and their rules, the warm-up questions, the written
 * answers, the brevet challenge, the fiche). Every number the student reads or must find is COMPUTED here from the
 * solid it belongs to (lengths in decimetres at the pool: a volume in dm³ is read in litres). No money.
 * Learning points: P1 the volume of a ball (🗝 boule); P2 an exact value in π, then an approximate one (🗝 exacte);
 * P3 a solid taken apart into known solids (🗝 decomposer); P4 an assembly or a hollowed solid, by sums and
 * differences (🗝 assemblage).
 */
import { written, brevet, fiche, numbersOf } from '../../../../../../common/gameworld/numberGallery';

const K = { boule: 'boule', exacte: 'exacte', decomposer: 'decomposer', assemblage: 'assemblage' };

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
const d = (v) => String(v).replace('.', '{,}');
/** A value rounded to the unit, to the tenth. */
const unit = (v) => Math.round(v);
export const tenth = (v) => Math.round(v * 10) / 10;
/**
 * The claim of a written answer whose holes may hold a decimal: each value is read in the unit of its hole (`per`:
 * 10 for tenths, 1 for a whole number) — a value that is not a whole number of that unit claims nothing.
 */
const countedOf = (key, expected, per) => (values) => {
  const whole = (v, k) => {
    const n = typeof v === 'number' ? Math.round(v * per[k]) : null;
    return n !== null && Math.abs(v * per[k] - n) < 1e-9 ? n : null;
  };
  return numbersOf(key, expected.map(whole))(values.map(whole));
};

// —— the numbers in front of π: the volume of each round solid is k × π ——
export const kBall = (r) => (4 * r ** 3) / 3;
export const kHalf = (r) => (2 * r ** 3) / 3;
export const kCyl = (r, h) => r * r * h;
const kCone = (r, h) => (r * r * h) / 3;
const PI = Math.PI;

/** The code of a solid in a written answer. */
export const CODE = { boule: 1, demi: 2, cylindre: 3, cone: 4, pave: 5, pyramide: 6 };
const PICK =
  'Écris $1$ pour une boule, $2$ pour une demi-boule, $3$ pour un cylindre, $4$ pour un cône, $5$ pour un pavé droit, $6$ pour une pyramide.';

// —— the solids of the story: DATA only (decimetres) ——
/** The ball of the first lesson window. */
export const BALLON = { r: 2 };
/** The round buoy of the second lesson window. */
export const BOUEE = { r: 3 };
/** The marker of the third and fourth lesson windows: a cylinder under a half-ball of the same radius. */
export const BALISE = { r: 3, h: 4 };
const baliseK = kCyl(BALISE.r, BALISE.h) + kHalf(BALISE.r);

// —— the written answers ——
/** P1: a ball whose diameter is given (centimetres). */
export const W1 = { diam: 12 };
const w1 = [W1.diam / 2, kBall(W1.diam / 2)];
/** P2: a cylinder (centimetres): its exact volume, then the tenth. */
export const W2 = { r: 2, h: 6 };
const w2 = [kCyl(W2.r, W2.h), tenth(kCyl(W2.r, W2.h) * PI)];
/** P3: two everyday objects, each made of two known solids. */
export const W3 = ['cylindre', 'cone', 'cylindre', 'demi'];
/** P4: a marker — a cylinder under a cone of the same radius (decimetres). */
export const W4 = { r: 3, h: 6, cone: 4 };
const w4 = [kCyl(W4.r, W4.h), kCone(W4.r, W4.cone)];
const w4K = w4[0] + w4[1];

export const WRITTEN = typeset({
  boule: {
    intro: 'Sans le bassin, comme sur ta copie : une boule dont on donne le diamètre.',
    prompt: `Une boule a pour diamètre $${W1.diam}$ cm. Écris son rayon, puis son volume en valeur exacte.`,
    template: ['rayon : ', { a: w1[0] }, ' cm ; $V =$ ', { a: w1[1], w: 110 }, ' $\\pi$ cm³'],
    help: 'La formule demande le rayon : la moitié du diamètre. Calcule ensuite $\\dfrac{4}{3} \\times r^3$, et garde $\\pi$.',
    bravo: `Le rayon mesure $${w1[0]}$ cm, et $V = \\dfrac{4}{3} \\times \\pi \\times ${w1[0]}^3 = ${w1[1]}\\pi$ cm³.`,
    lineText: 'la boule et son rayon',
    evidence: numbersOf(K.boule, w1),
  },
  exacte: {
    intro: 'Un volume en valeur exacte, puis en valeur approchée. La calculatrice est permise.',
    prompt: `Un cylindre a pour rayon $${W2.r}$ cm et pour hauteur $${W2.h}$ cm. Donne son volume en valeur exacte, puis arrondi au dixième de cm³.`,
    template: ['$V =$ ', { a: w2[0] }, ' $\\pi$ cm³ ; $V \\approx$ ', { a: w2[1], w: 110 }, ' cm³'],
    help: 'Calcule $r^2 \\times h$ et garde $\\pi$ : c’est la valeur exacte. La touche $\\pi$ de la calculatrice donne ensuite la valeur approchée.',
    bravo: `$V = \\pi \\times ${W2.r}^2 \\times ${W2.h} = ${w2[0]}\\pi$ cm³ : c’est la valeur exacte. Puis $${w2[0]}\\pi \\approx ${d(w2[1])}$ cm³.`,
    lineText: 'la valeur exacte et son arrondi',
    evidence: countedOf(K.exacte, w2, [1, 10]),
  },
  decomposer: {
    intro: 'Deux objets de tous les jours : chacun est fait de solides connus.',
    prompt: `Un crayon neuf, bien taillé : un long corps dont les deux bouts sont des disques, terminé par une pointe. Une gélule : un tube dont les deux bouts sont des disques, fermé à chaque bout par un dôme. ${PICK}`,
    template: [
      'crayon — le corps : ',
      { a: CODE[W3[0]] },
      ' ; la pointe : ',
      { a: CODE[W3[1]] },
      ' ; gélule — le tube : ',
      { a: CODE[W3[2]] },
      ' ; chaque dôme : ',
      { a: CODE[W3[3]] },
    ],
    help: 'Pour chaque partie, cherche ses faces planes : deux disques face à face, un disque et une pointe, un disque sous un dôme.',
    bravo:
      'Le corps du crayon et le tube de la gélule sont des cylindres ; la pointe est un cône ; chaque dôme est une demi-boule.',
    lineText: 'les parties des deux objets',
    // two numbers, one per object: the codes of its two parts side by side (a claim holds three numbers at most)
    evidence: (values) =>
      numbersOf(K.decomposer, [10 * CODE[W3[0]] + CODE[W3[1]], 10 * CODE[W3[2]] + CODE[W3[3]]])([
        10 * values[0] + values[1],
        10 * values[2] + values[3],
      ]),
  },
  assemblage: {
    intro: 'Un assemblage : chaque volume, puis leur somme.',
    prompt: `Une balise est faite d’un cylindre de rayon $${W4.r}$ dm et de hauteur $${W4.h}$ dm, surmonté d’un cône de même rayon et de hauteur $${W4.cone}$ dm. Donne le volume exact de chaque partie, puis celui de la balise.`,
    template: [
      'cylindre : ',
      { a: w4[0] },
      ' $\\pi$ ; cône : ',
      { a: w4[1] },
      ' $\\pi$ ; balise : ',
      { a: w4K },
      ' $\\pi$ dm³',
    ],
    help: 'Les deux parties sont pleines : leurs volumes s’ajoutent. Garde $\\pi$ jusqu’à la somme.',
    bravo: `Cylindre : $\\pi \\times ${W4.r}^2 \\times ${W4.h} = ${w4[0]}\\pi$. Cône : $\\dfrac{1}{3} \\times \\pi \\times ${W4.r}^2 \\times ${W4.cone} = ${w4[1]}\\pi$. Balise : $${w4[0]}\\pi + ${w4[1]}\\pi = ${w4K}\\pi \\approx ${unit(w4K * PI)}$ L.`,
    lineText: 'la balise et ses deux parties',
    evidence: numbersOf(K.assemblage, [...w4, w4K]),
  },
});

// —— the exam sheet: the great buoy of the pool ——
export const GRANDE = { r: 3, h: 5 };
const grande = [kCyl(GRANDE.r, GRANDE.h), kHalf(GRANDE.r)];
const grandeK = grande[0] + grande[1];
export const BREVET = typeset({
  title: 'La grande bouée du bassin',
  statement: `Au milieu du grand bassin flotte une bouée de signalisation. Elle est faite d’une partie basse, dont les deux bouts sont des disques de rayon $${GRANDE.r}$ dm, haute de $${GRANDE.h}$ dm, et d’un dôme de même rayon posé dessus. Les longueurs sont en décimètres : les volumes sont en dm³, c’est-à-dire en litres.`,
  parts: [
    {
      key: K.decomposer,
      q: `De quels solides la bouée est-elle faite ? ${PICK}`,
      template: ['la partie basse : ', { a: CODE.cylindre }, ' ; le dôme : ', { a: CODE.demi }],
      help: 'Cherche les faces planes de chaque partie : deux disques face à face en bas, un seul disque sous le dôme.',
      ok: 'Deux disques face à face : un cylindre. Un dôme posé sur un disque : une demi-boule.',
      evidence: numbersOf(K.decomposer, [CODE.cylindre, CODE.demi]),
    },
    {
      key: K.boule,
      q: `Donne le volume exact d’une boule entière de rayon $${GRANDE.r}$ dm, puis celui du dôme.`,
      template: ['boule : ', { a: kBall(GRANDE.r) }, ' $\\pi$ dm³ ; dôme : ', { a: grande[1] }, ' $\\pi$ dm³'],
      help: 'Le volume d’une boule : $\\dfrac{4}{3} \\times \\pi \\times r^3$. Le dôme en est la moitié.',
      ok: `Boule : $\\dfrac{4}{3} \\times \\pi \\times ${GRANDE.r}^3 = ${kBall(GRANDE.r)}\\pi$ dm³. Le dôme en est la moitié : $${grande[1]}\\pi$ dm³.`,
      evidence: numbersOf(K.boule, [kBall(GRANDE.r), grande[1]]),
    },
    {
      key: K.assemblage,
      q: 'Donne le volume exact de la partie basse, puis celui de la bouée entière.',
      template: ['partie basse : ', { a: grande[0] }, ' $\\pi$ dm³ ; bouée : ', { a: grandeK }, ' $\\pi$ dm³'],
      help: 'Le volume d’un cylindre : $\\pi \\times r^2 \\times h$. Les deux parties sont pleines : leurs volumes s’ajoutent.',
      ok: `Partie basse : $\\pi \\times ${GRANDE.r}^2 \\times ${GRANDE.h} = ${grande[0]}\\pi$ dm³. Bouée : $${grande[0]}\\pi + ${grande[1]}\\pi = ${grandeK}\\pi$ dm³.`,
      evidence: numbersOf(K.assemblage, [grande[0], grandeK]),
    },
    {
      key: K.exacte,
      q: 'Donne le volume de la bouée arrondi au litre, puis celui de la partie basse arrondi au litre.',
      template: [
        'au litre : ',
        { a: unit(grandeK * PI), w: 110 },
        ' L ; la partie basse : ',
        { a: unit(grande[0] * PI), w: 110 },
        ' L',
      ],
      help: 'Pars de la valeur exacte et utilise la touche $\\pi$. Regarde chaque fois le chiffre qui suit celui que tu gardes.',
      ok: `$${grandeK}\\pi = ${d(Math.floor(grandeK * PI * 1000) / 1000)}\\ldots$ : au litre, $${unit(grandeK * PI)}$ L. La partie basse : $${grande[0]}\\pi = ${d(Math.floor(grande[0] * PI * 1000) / 1000)}\\ldots$, soit $${unit(grande[0] * PI)}$ L.`,
      evidence: countedOf(K.exacte, [unit(grandeK * PI), unit(grande[0] * PI)], [1, 1]),
    },
  ],
});

// —— the warm-up road ——
const PUISS4 = { title: 'Puissances (4e)', path: '/courses/college/4e/nombres_calculs/puissances-4e' };
const ESPACE4 = {
  title: 'Représentation de l’espace (4e)',
  path: '/courses/college/4e/espace_geometrie/representations-espace-4e',
};
export const SKILLS = typeset({
  cube: {
    name: 'Calculer le cube d’un nombre',
    recall: 'Le cube d’un nombre est ce nombre multiplié trois fois par lui-même : $a^3 = a \\times a \\times a$.',
    ex: '$4^3 = 4 \\times 4 \\times 4 = 64$.',
    lesson: PUISS4,
    more: [
      { q: '$2^3$ est égal à', o: ['$8$', '$6$', '$9$'], a: 0, why: '$2 \\times 2 \\times 2 = 8$.' },
      { q: '$10^3$ est égal à', o: ['$1\\,000$', '$30$', '$100$'], a: 0, why: '$10 \\times 10 \\times 10 = 1\\,000$.' },
    ],
  },
  droit: {
    name: 'Calculer le volume d’un pavé droit, d’un cylindre',
    recall:
      'Le volume d’un pavé droit ou d’un cylindre est l’aire de sa base multipliée par sa hauteur. Pour un cylindre : $\\pi \\times r^2 \\times h$.',
    ex: 'Un cylindre de rayon $2$ cm et de hauteur $5$ cm : $\\pi \\times 2^2 \\times 5 = 20\\pi$ cm³.',
    more: [
      {
        q: 'Un pavé droit mesure $5$ cm, $2$ cm et $3$ cm. Son volume est',
        o: ['$30$ cm³', '$10$ cm³', '$13$ cm³'],
        a: 0,
        why: '$5 \\times 2 \\times 3 = 30$.',
      },
      {
        q: 'Un cylindre a pour rayon $1$ cm et pour hauteur $7$ cm. Son volume exact est',
        o: ['$7\\pi$ cm³', '$14\\pi$ cm³', '$49\\pi$ cm³'],
        a: 0,
        why: '$\\pi \\times 1^2 \\times 7 = 7\\pi$.',
      },
    ],
  },
  tiers: {
    name: 'Calculer le volume d’une pyramide, d’un cône',
    recall:
      'Une pyramide ou un cône occupe le tiers du pavé ou du cylindre de même base et de même hauteur : $\\dfrac{1}{3} \\times$ aire de la base $\\times$ hauteur.',
    ex: 'Un cône de rayon $3$ cm et de hauteur $4$ cm : $\\dfrac{1}{3} \\times \\pi \\times 3^2 \\times 4 = 12\\pi$ cm³.',
    lesson: ESPACE4,
    more: [
      {
        q: 'Une pyramide a une base d’aire $30$ cm² et une hauteur de $5$ cm. Son volume est',
        o: ['$50$ cm³', '$150$ cm³', '$35$ cm³'],
        a: 0,
        why: '$\\dfrac{1}{3} \\times 30 \\times 5 = 50$.',
      },
      {
        q: 'Un cône a une base d’aire $9\\pi$ cm² et une hauteur de $2$ cm. Son volume exact est',
        o: ['$6\\pi$ cm³', '$18\\pi$ cm³', '$11\\pi$ cm³'],
        a: 0,
        why: '$\\dfrac{1}{3} \\times 9\\pi \\times 2 = 6\\pi$.',
      },
    ],
  },
});
const QUESTIONS = [
  { skill: 'cube', q: '$3^3$ est égal à…', o: ['$27$', '$9$', '$6$'], a: 0, why: '$3 \\times 3 \\times 3 = 27$.' },
  { skill: 'cube', q: '$5^3$ est égal à…', o: ['$125$', '$15$', '$25$'], a: 0, why: '$5 \\times 5 \\times 5 = 125$.' },
  {
    skill: 'droit',
    q: 'Un pavé droit mesure $4$ cm, $3$ cm et $2$ cm. Son volume est…',
    o: ['$24$ cm³', '$9$ cm³', '$12$ cm³'],
    a: 0,
    why: '$4 \\times 3 \\times 2 = 24$.',
  },
  {
    skill: 'droit',
    q: 'Un cylindre a pour rayon $3$ cm et pour hauteur $2$ cm. Son volume exact est…',
    o: ['$18\\pi$ cm³', '$6\\pi$ cm³', '$12\\pi$ cm³'],
    a: 0,
    why: '$\\pi \\times 3^2 \\times 2 = 18\\pi$.',
  },
  {
    skill: 'tiers',
    q: 'Un cône a la même base et la même hauteur qu’un cylindre de volume $60$ cm³. Le volume du cône est…',
    o: ['$20$ cm³', '$30$ cm³', '$180$ cm³'],
    a: 0,
    why: 'Le cône occupe le tiers du cylindre : $60 \\div 3 = 20$.',
  },
  {
    skill: 'tiers',
    q: 'Une pyramide a une base carrée de côté $3$ cm et une hauteur de $4$ cm. Son volume est…',
    o: ['$12$ cm³', '$36$ cm³', '$4$ cm³'],
    a: 0,
    why: '$\\dfrac{1}{3} \\times 3 \\times 3 \\times 4 = 12$.',
  },
];
const NO = [
  [
    null,
    'Ce nombre est le carré de $3$, pas son cube.',
    'Le nombre a été multiplié par $3$, pas trois fois par lui-même.',
  ],
  [
    null,
    'Le nombre a été multiplié par $3$, pas trois fois par lui-même.',
    'Ce nombre est le carré de $5$, pas son cube.',
  ],
  [null, 'Les trois longueurs ont été ajoutées : un volume les multiplie.', 'Il manque une des trois longueurs.'],
  [null, 'Le rayon n’a pas été élevé au carré.', 'Le rayon a été doublé, pas élevé au carré.'],
  [null, 'Le cône n’est pas la moitié du cylindre.', 'Un cône tient dans le cylindre : son volume est plus petit.'],
  [
    null,
    'Ce nombre est le volume du pavé droit de même base : il manque le tiers.',
    'L’aire de la base a été oubliée.',
  ],
];
export const QUIZ = typeset(QUESTIONS.map((q, k) => ({ ...q, no: NO[k] })));

const ballonK = kBall(BALLON.r);
export const YARD = typeset({
  title: 'Volume d’une boule et de solides assemblés',
  tagline: 'la boule, puis les solides que l’on assemble',
  world: 'Le centre aquatique',
  hello:
    'Le centre aquatique prépare son matériel : des ballons, des flotteurs, des bouées, des balises. Pour savoir combien d’eau chacun déplace, il faut son volume.',
  method:
    'La méthode : le volume d’une boule de rayon r est quatre tiers de π fois r au cube ; je garde π pour la valeur exacte et j’arrondis à la fin ; je décompose un solide en solides connus ; j’ajoute les volumes des parties pleines et je retranche celui d’un creux.',
  goals: [
    'calculer le volume d’une boule de rayon donné',
    'donner un volume en valeur exacte avec π, puis en valeur approchée',
    'décomposer un solide en solides connus',
    'calculer le volume d’un assemblage ou d’un solide évidé',
  ],
  steps: [
    {
      id: 'warm',
      name: 'L’échauffement',
      icon: '⚡',
      module: 0,
      text: 'Six questions rapides : le cube d’un nombre, le volume d’un pavé et d’un cylindre, celui d’un cône.',
      bravo: 'Tout est prêt. Le bac à ballons t’attend.',
      quiz: { items: QUIZ, skills: SKILLS },
    },
    {
      id: 'k1',
      name: 'Le bac à ballons',
      icon: '🗝',
      module: 1,
      key: {
        id: K.boule,
        name: 'la clé de la boule',
        rule: 'volume d’une boule de rayon r :\nquatre tiers de π fois r au cube',
      },
      lesson: {
        blocks: [
          ['Propriété', 'Le volume d’une *boule* de rayon $r$ est $V = \\dfrac{4}{3} \\times \\pi \\times r^3$.'],
          [
            'Remarque',
            'Le rayon est élevé *au cube* : un volume se mesure avec trois longueurs multipliées entre elles. Un rayon en centimètres donne un volume en cm³ ; en décimètres, des dm³, c’est-à-dire des litres.',
          ],
          [
            'Méthode',
            'Si l’énoncé donne le *diamètre*, je commence par le diviser par $2$ : la formule demande le rayon.',
          ],
        ],
        example: `Un ballon de rayon $${BALLON.r}$ dm : $V = \\dfrac{4}{3} \\times \\pi \\times ${BALLON.r}^3 = \\dfrac{${ballonK * 3}\\pi}{3} \\approx ${d(tenth(ballonK * PI))}$ L.`,
      },
      bravo: 'Le volume d’une boule : quatre tiers de π fois le rayon au cube.',
    },
    {
      id: 'k2',
      name: 'La réserve des flotteurs',
      icon: '🗝',
      module: 2,
      key: {
        id: K.exacte,
        name: 'la clé de la valeur exacte',
        rule: 'valeur exacte : je garde π\nvaleur approchée : ≈, arrondie à la fin',
      },
      lesson: {
        blocks: [
          [
            'Vocabulaire',
            'La *valeur exacte* d’un volume rond garde le nombre $\\pi$ : je calcule tout le reste et j’écris le résultat devant $\\pi$.',
          ],
          [
            'Vocabulaire',
            'La *valeur approchée* s’obtient à la fin, avec la touche $\\pi$ de la calculatrice. Elle s’écrit avec le signe $\\approx$.',
          ],
          [
            'Méthode',
            'Pour arrondir, je regarde le chiffre qui suit celui que je garde : à partir de $5$, j’arrondis au-dessus.',
          ],
        ],
        example: `Une bouée ronde de rayon $${BOUEE.r}$ dm : $V = \\dfrac{4}{3} \\times \\pi \\times ${BOUEE.r}^3 = ${kBall(BOUEE.r)}\\pi$ L, la valeur exacte ; puis $V \\approx ${d(tenth(kBall(BOUEE.r) * PI))}$ L, au dixième.`,
      },
      bravo: 'Je garde π jusqu’au bout : la valeur exacte d’abord, la valeur approchée à la fin.',
    },
    {
      id: 'k3',
      name: 'L’atelier des bouées',
      icon: '🗝',
      module: 3,
      key: {
        id: K.decomposer,
        name: 'la clé des solides connus',
        rule: 'un solide compliqué :\ndes solides connus, pleins ou en creux',
      },
      lesson: {
        blocks: [
          [
            'Méthode',
            'Pour étudier un solide compliqué, je le *décompose* en solides connus : pavé droit, prisme, cylindre, pyramide, cône, boule, demi-boule.',
          ],
          [
            'Méthode',
            'Je regarde les faces planes de chaque partie : deux disques face à face, c’est un cylindre ; un disque et une pointe, un cône ; un disque sous un dôme, une demi-boule.',
          ],
          ['Remarque', 'Une partie peut être un *creux* : un solide connu retiré d’un autre.'],
        ],
        example: `Une balise : en bas, un cylindre de rayon $${BALISE.r}$ dm et de hauteur $${BALISE.h}$ dm ; en haut, une demi-boule de même rayon.`,
      },
      bravo: 'Je nomme chaque partie du solide avant de calculer.',
    },
    {
      id: 'k4',
      name: 'Le quai des balises',
      icon: '🗝',
      module: 4,
      key: {
        id: K.assemblage,
        name: 'la clé des volumes assemblés',
        rule: 'parties pleines : j’ajoute les volumes\nun creux : je retranche le sien',
      },
      lesson: {
        blocks: [
          ['Propriété', 'Le volume d’un *assemblage* de parties pleines est la somme des volumes de ses parties.'],
          ['Propriété', 'Le volume d’un solide *évidé* est le volume du solide plein, moins le volume du creux.'],
          [
            'Méthode',
            'Je calcule chaque volume en valeur exacte, j’ajoute ou je retranche, et j’arrondis une seule fois, à la fin. Une demi-boule : la moitié de la boule, $\\dfrac{2}{3} \\times \\pi \\times r^3$.',
          ],
        ],
        example: `La balise : $\\pi \\times ${BALISE.r}^2 \\times ${BALISE.h} + \\dfrac{2}{3} \\times \\pi \\times ${BALISE.r}^3 = ${kCyl(BALISE.r, BALISE.h)}\\pi + ${kHalf(BALISE.r)}\\pi = ${baliseK}\\pi \\approx ${d(tenth(baliseK * PI))}$ L.`,
      },
      bravo: 'Plein sur plein, j’ajoute ; un creux, je retranche.',
    },
    {
      id: 'carnet',
      name: 'Le carnet',
      icon: '✍️',
      text: 'Quatre réponses à écrire, comme sur ta copie.',
      bravo:
        'Au bassin ou sur ta copie : la formule de la boule, π gardé, des parties nommées, une somme ou une différence.',
      rounds: [
        () => written(WRITTEN.boule),
        () => written(WRITTEN.exacte),
        () => written(WRITTEN.decomposer),
        () => written(WRITTEN.assemblage),
      ],
    },
    {
      id: 'brevet',
      name: 'Le défi brevet',
      icon: '🎓',
      module: 6,
      text: 'Un problème comme sur le sujet : quatre questions qui s’enchaînent.',
      bravo: 'Une bouée nommée, sa demi-boule calculée, ses volumes ajoutés, le résultat arrondi : toute la leçon.',
      rounds: [() => brevet(BREVET)],
    },
    {
      id: 'fiche',
      name: 'La fiche',
      icon: '📄',
      module: 5,
      text: 'Ta page de révision : la boule, la valeur exacte, les solides décomposés, assemblés ou évidés.',
      bravo: 'La fiche reste ouverte depuis la carte.',
      rounds: [
        () =>
          fiche(
            typeset({
              rules: [
                {
                  rule: 'volume d’une boule de rayon r : quatre tiers de π fois r au cube',
                  name: 'la boule',
                  ex: `$\\dfrac{4}{3} \\times \\pi \\times ${BOUEE.r}^3 = ${kBall(BOUEE.r)}\\pi$`,
                },
                {
                  rule: 'valeur exacte : avec π ; valeur approchée : ≈, arrondie à la fin',
                  name: 'exacte, approchée',
                  ex: `$${kBall(BOUEE.r)}\\pi \\approx ${d(tenth(kBall(BOUEE.r) * PI))}$`,
                },
                {
                  rule: 'un solide compliqué : des solides connus, pleins ou en creux',
                  name: 'décomposer',
                  ex: 'une balise : un cylindre et une demi-boule',
                },
                {
                  rule: 'parties pleines : j’ajoute ; un creux : je retranche',
                  name: 'assembler, évider',
                  ex: `$${kCyl(BALISE.r, BALISE.h)}\\pi + ${kHalf(BALISE.r)}\\pi = ${baliseK}\\pi$`,
                },
              ],
              example: [
                `la grande bouée : un cylindre ($r = ${GRANDE.r}$ dm, $h = ${GRANDE.h}$ dm) sous une demi-boule`,
                `cylindre : $${grande[0]}\\pi$ dm³ ; demi-boule : $${grande[1]}\\pi$ dm³`,
                `bouée : $${grandeK}\\pi \\approx ${unit(grandeK * PI)}$ L`,
              ],
              traps: [
                'Calculer avec le diamètre : la formule demande le rayon.',
                'Élever le rayon au carré : un volume demande le cube.',
                'Couper un affichage au lieu de l’arrondir.',
                'Ajouter le volume d’un creux au lieu de le retrancher.',
              ],
              words: [
                ['boule', 'le solide rond de tous les côtés ; sa surface est la sphère'],
                ['valeur exacte', 'le volume écrit avec π, sans arrondi'],
                ['solide évidé', 'un solide dont on a retiré une partie : un creux'],
              ],
            }),
          ),
      ],
    },
  ],
});
