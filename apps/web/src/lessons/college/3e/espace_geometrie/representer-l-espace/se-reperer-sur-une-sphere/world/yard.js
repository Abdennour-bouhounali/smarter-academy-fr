/**
 * Lesson 1 of « Représenter l’espace » (3e) — « Se repérer sur une sphère : latitude et longitude », played in its own
 * flat world « Le globe des correspondants » (`pen-pal-globe`, kit2d; its story: `world/story.js`): the week of the
 * pen pals — the CDI's globe muet, the médiathèque's brass meridian, the exhibition's inflatable globe. This file is
 * the lesson's YARD: what the platform reads of any lesson (its keys and their rules, the warm-up questions, the
 * written answers, the brevet challenge, the fiche). Every number the student reads or must find is COMPUTED here from
 * its data. No money.
 * Learning points: P1 a great circle of a sphere (🗝 grand); P2 a point located by its latitude and its longitude
 * (🗝 coord); P3 a point of given latitude and longitude placed (🗝 placer).
 */
import { written, brevet, fiche, numbersOf } from '../../../../../../common/gameworld/numberGallery';

const K = { grand: 'grand', coord: 'coord', placer: 'placer' };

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
/** A coordinate in a formula: « $21^\circ\,\text{S}$ ». */
const co = (v, l) => `$${v}^\\circ\\,\\text{${l}}$`;
/** The gap between two longitudes (+ E, − O), the short way round. */
const lonGap = (a, b) => {
  const d = Math.abs(a - b);
  return Math.min(d, 360 - d);
};

// —— the written answers ——
/** P1: a sphere's radius, and a circle whose centre is h cm above its centre. */
export const W1 = { R: 34, h: 16 };
const w1 = [W1.R, 2];
/** P2: a point 26° south of the equator, its meridian 132° east of Greenwich (codes N 1, S 2). */
export const W2 = { la: 26, ns: 'S', lo: 132, eo: 'E' };
const w2 = [W2.la, W2.ns === 'N' ? 1 : 2, W2.lo];
/** P3: two points of one parallel, one E, one O (codes: 1 the same parallel, 2 the same meridian). */
export const W3 = { la: 39, a: 104, b: -51 };
const w3 = [1, lonGap(W3.a, W3.b)];

export const WRITTEN = typeset({
  grand: {
    intro: 'Sans le globe, comme sur ta copie : un grand cercle, un petit cercle.',
    prompt: `Une sphère de centre $O$ a un rayon de $${W1.R}$ cm. Quel est le rayon d’un grand cercle de cette sphère ? On trace sur elle un cercle dont le centre est à $${W1.h}$ cm de $O$ : est-ce un grand cercle ? Écris $1$ pour oui, $2$ pour non.`,
    template: ['rayon : ', { a: w1[0] }, ' cm ; grand cercle : ', { a: w1[1] }],
    help: 'Un grand cercle a le même centre et le même rayon que la sphère.',
    bravo: `Un grand cercle a le rayon de la sphère : $${W1.R}$ cm. Le second cercle n’a pas pour centre $O$ : c’est un petit cercle.`,
    lineText: 'le rayon et le verdict',
    evidence: numbersOf(K.grand, w1),
  },
  coord: {
    intro: 'Un point décrit en mots : ses deux angles et sa lettre.',
    prompt: `Un point est à $${W2.la}^\\circ$ au sud de l’équateur, le long de son méridien ; ce méridien coupe l’équateur à $${W2.lo}^\\circ$ à l’est de Greenwich. Écris sa latitude en degrés, le code de sa lettre ($1$ pour N, $2$ pour S), puis sa longitude en degrés.`,
    template: ['latitude : ', { a: w2[0] }, '° ; lettre : ', { a: w2[1] }, ' ; longitude : ', { a: w2[2] }, '°'],
    help: 'La latitude se compte depuis l’équateur, le long du méridien ; la longitude, depuis Greenwich, le long de l’équateur.',
    bravo: `Latitude ${co(W2.la, W2.ns)}, longitude ${co(W2.lo, W2.eo)} : $(${W2.la}^\\circ\\,\\text{S} ; ${W2.lo}^\\circ\\,\\text{E})$.`,
    lineText: 'la latitude et la longitude',
    evidence: numbersOf(K.coord, w2),
  },
  placer: {
    intro: 'Deux points à placer : sur quoi sont-ils, et à quel écart ?',
    prompt: `Les points $P(${W3.la}^\\circ\\,\\text{N} ; ${W3.a}^\\circ\\,\\text{E})$ et $Q(${W3.la}^\\circ\\,\\text{N} ; ${-W3.b}^\\circ\\,\\text{O})$ sont-ils sur le même parallèle ($1$) ou le même méridien ($2$) ? Quel est leur écart de longitude, en passant par Greenwich ?`,
    template: ['code : ', { a: w3[0] }, ' ; écart : ', { a: w3[1] }, '°'],
    help: 'Même latitude : même parallèle. Une longitude E et une longitude O sont de part et d’autre de Greenwich.',
    bravo: `Même latitude : le même parallèle. Écart : $${W3.a} + ${-W3.b} = ${w3[1]}^\\circ$.`,
    lineText: 'le parallèle et l’écart',
    evidence: numbersOf(K.placer, w3),
  },
});

// —— the exam sheet: a sailing boat around the world ——
/** The boat's points: A and B on the equator, C up B's meridian, D on C's parallel (+ N / E, − S / O). */
export const VOILE = { A: [0, -30], B: [0, 15], C: [36, 15], D: [36, -75] };
const gapAB = lonGap(VOILE.A[1], VOILE.B[1]);
const gapCD = lonGap(VOILE.C[1], VOILE.D[1]);
const toPole = 90 - VOILE.C[0];
export const BREVET = typeset({
  title: 'Le voilier du tour du monde',
  statement: `Un voilier fait le tour du monde. On assimile la Terre à une sphère de centre $O$. Il part du point $A$ de l’équateur, de longitude $${-VOILE.A[1]}^\\circ$ O, et suit l’équateur jusqu’au point $B$, de longitude $${VOILE.B[1]}^\\circ$ E. Puis il remonte le méridien de $B$ jusqu’au point $C$, situé à $${VOILE.C[0]}^\\circ$ au nord de l’équateur. Enfin, il suit le parallèle de $C$ jusqu’au point $D$, de longitude $${-VOILE.D[1]}^\\circ$ O.`,
  parts: [
    {
      key: K.grand,
      q: 'L’équateur est-il un grand cercle de la Terre ? Écris $1$ pour oui, $2$ pour non. De combien de degrés de longitude le voilier tourne-t-il de $A$ à $B$ ?',
      template: ['grand cercle : ', { a: 1 }, ' ; écart : ', { a: gapAB }, '°'],
      help: 'Un grand cercle a le centre de la sphère. $A$ est à l’ouest de Greenwich, $B$ à l’est.',
      ok: `L’équateur a pour centre $O$ : c’est un grand cercle. Écart : $${-VOILE.A[1]} + ${VOILE.B[1]} = ${gapAB}^\\circ$.`,
      evidence: numbersOf(K.grand, [1, gapAB]),
    },
    {
      key: K.coord,
      q: 'Donne la latitude de $C$ en degrés, le code de sa lettre ($1$ pour N, $2$ pour S), puis sa longitude en degrés.',
      template: [
        'latitude : ',
        { a: VOILE.C[0] },
        '° ; lettre : ',
        { a: 1 },
        ' ; longitude : ',
        { a: VOILE.C[1] },
        '°',
      ],
      help: '$C$ est sur le méridien de $B$, au nord de l’équateur.',
      ok: `$C(${VOILE.C[0]}^\\circ\\,\\text{N} ; ${VOILE.C[1]}^\\circ\\,\\text{E})$ : la latitude depuis l’équateur, la longitude celle de $B$.`,
      evidence: numbersOf(K.coord, [VOILE.C[0], 1, VOILE.C[1]]),
    },
    {
      key: K.placer,
      q: '$C$ et $D$ sont-ils sur le même parallèle ($1$) ou le même méridien ($2$) ? Quel est leur écart de longitude ?',
      template: ['code : ', { a: 1 }, ' ; écart : ', { a: gapCD }, '°'],
      help: 'Le voilier suit le parallèle de $C$. $C$ est à l’est de Greenwich, $D$ à l’ouest.',
      ok: `Même latitude : le même parallèle, $${VOILE.C[0]}^\\circ$ N. Écart : $${VOILE.C[1]} + ${-VOILE.D[1]} = ${gapCD}^\\circ$.`,
      evidence: numbersOf(K.placer, [1, gapCD]),
    },
    {
      key: K.coord,
      q: 'Le long de son méridien, de combien de degrés $C$ est-il du pôle Nord ?',
      template: ['angle : ', { a: toPole }, '°'],
      help: 'Du pôle Nord à l’équateur, il y a $90^\\circ$.',
      ok: `$90 - ${VOILE.C[0]} = ${toPole}$ : $C$ est à $${toPole}^\\circ$ du pôle Nord.`,
      evidence: numbersOf(K.coord, [toPole]),
    },
  ],
});

// —— the warm-up road ——
export const SKILLS = typeset({
  cercle: {
    name: 'Le cercle et son rayon',
    recall:
      'Tous les points d’un cercle sont à la même distance de son centre : le rayon. Le diamètre est le double du rayon.',
    ex: 'Un cercle de rayon $6$ cm a un diamètre de $12$ cm.',
    more: [
      {
        q: 'Un cercle a un diamètre de $18$ cm. Son rayon :',
        o: ['$9$ cm', '$36$ cm', '$18$ cm'],
        a: 0,
        why: '$18 \\div 2 = 9$.',
      },
      {
        q: 'Une sphère de centre $O$ : ses points sont…',
        o: ['à la même distance de $O$', 'sur un seul cercle', 'à l’intérieur'],
        a: 0,
        why: 'C’est la définition de la sphère.',
      },
    ],
  },
  angle: {
    name: 'Les angles',
    recall: 'Un angle droit mesure $90^\\circ$, un angle plat $180^\\circ$, un tour complet $360^\\circ$.',
    ex: 'Un quart de tour : $90^\\circ$ ; un demi-tour : $180^\\circ$.',
    more: [
      {
        q: 'Un demi-tour mesure',
        o: ['$180^\\circ$', '$90^\\circ$', '$360^\\circ$'],
        a: 0,
        why: 'Un tour : $360^\\circ$.',
      },
      { q: '$90 - 35 =$', o: ['$55$', '$65$', '$125$'], a: 0, why: '$90 - 35 = 55$.' },
    ],
  },
  repere: {
    name: 'Se repérer avec des coordonnées',
    recall:
      'Un point se repère par ses coordonnées, écrites dans un ordre fixé : l’abscisse, puis l’ordonnée, puis la cote dans un pavé.',
    ex: 'Le point $(3 ; -2)$ : abscisse $3$, ordonnée $-2$.',
    more: [
      {
        q: 'Le point $(-1 ; 4)$ a pour ordonnée',
        o: ['$4$', '$-1$', '$3$'],
        a: 0,
        why: 'L’ordonnée s’écrit en second.',
      },
      {
        q: 'Échanger les deux coordonnées d’un point, c’est…',
        o: ['désigner un autre point', 'garder le même point', 'changer de signe'],
        a: 0,
        why: '$(2 ; 5)$ et $(5 ; 2)$ sont deux points différents.',
      },
    ],
  },
});
const QUESTIONS = [
  {
    skill: 'cercle',
    q: 'Un cercle a un rayon de $7$ cm. Son diamètre :',
    o: ['$14$ cm', '$3{,}5$ cm', '$21$ cm'],
    a: 0,
    why: '$2 \\times 7 = 14$.',
  },
  {
    skill: 'cercle',
    q: 'Une boule a un rayon de $5$ cm. Un point de sa surface est à quelle distance du centre ?',
    o: ['$5$ cm', '$10$ cm', '$2{,}5$ cm'],
    a: 0,
    why: 'Tous les points de la sphère sont à la distance du rayon.',
  },
  {
    skill: 'angle',
    q: 'Un angle droit mesure',
    o: ['$90^\\circ$', '$180^\\circ$', '$45^\\circ$'],
    a: 0,
    why: 'Un quart de tour.',
  },
  { skill: 'angle', q: '$180 - 166 =$', o: ['$14$', '$24$', '$346$'], a: 0, why: '$180 - 166 = 14$.' },
  {
    skill: 'repere',
    q: 'Dans le plan, le point d’abscisse $-4$ et d’ordonnée $3$ s’écrit',
    o: ['$(-4 ; 3)$', '$(3 ; -4)$', '$(4 ; 3)$'],
    a: 0,
    why: 'L’abscisse d’abord.',
  },
  {
    skill: 'repere',
    q: 'Dans un pavé droit, un point se repère par',
    o: ['trois nombres', 'deux nombres', 'un nombre'],
    a: 0,
    why: 'Abscisse, ordonnée, cote.',
  },
];
const NO = [
  [null, 'Le rayon a été divisé : le diamètre est le double du rayon.', 'Trois rayons, c’est trop.'],
  [null, 'C’est le diamètre.', 'C’est la moitié du rayon.'],
  [null, 'C’est un angle plat.', 'C’est la moitié d’un angle droit.'],
  [null, 'Pose la soustraction : $166 + 24 = 190$.', 'Les deux nombres ont été ajoutés.'],
  [null, 'L’abscisse s’écrit en premier.', 'Le signe de l’abscisse compte.'],
  [null, 'Deux nombres repèrent un point du plan.', 'Un seul nombre repère un point d’une droite.'],
];
export const QUIZ = typeset(QUESTIONS.map((q, k) => ({ ...q, no: NO[k] })));

export const YARD = typeset({
  title: 'Se repérer sur une sphère',
  tagline: 'grands cercles, latitude et longitude',
  world: 'Le globe des correspondants',
  hello:
    'Cette semaine, la classe écrit à des correspondants très loin. Vendredi, la médiathèque ouvre leur expo autour d’un grand globe : tout doit être placé juste.',
  method:
    'La méthode : un grand cercle a le centre et le rayon de la sphère ; un point se repère par sa latitude, depuis l’équateur, N ou S, et sa longitude, depuis Greenwich, E ou O ; pour le placer, je croise le parallèle de sa latitude et le méridien de sa longitude.',
  goals: [
    'reconnaître un grand cercle d’une sphère',
    'repérer un point d’une sphère par sa latitude et sa longitude',
    'placer un point de latitude et de longitude données',
  ],
  steps: [
    {
      id: 'warm',
      name: 'L’échauffement',
      icon: '⚡',
      module: 0,
      text: 'Six questions rapides : un cercle et son rayon, les angles, des coordonnées.',
      bravo: 'Tout est prêt. Le globe muet du CDI attend.',
      quiz: { items: QUIZ, skills: SKILLS },
    },
    {
      id: 'k1',
      name: 'Le fil tendu',
      icon: '🗝',
      module: 1,
      key: {
        id: K.grand,
        name: 'la clé du grand cercle',
        rule: 'un grand cercle a le centre\net le rayon de la sphère',
      },
      lesson: {
        blocks: [
          [
            'Définition',
            'Un *grand cercle* d’une sphère de centre $O$ et de rayon $R$ est un cercle tracé sur elle, de centre $O$ et de rayon $R$.',
          ],
          [
            'Exemples',
            'L’équateur est un grand cercle. Deux méridiens opposés forment un grand cercle qui passe par les pôles. Les autres parallèles sont des *petits cercles*.',
          ],
          [
            'Propriété',
            'Le plus court chemin entre deux points d’une sphère suit l’arc du grand cercle qui passe par ces deux points.',
          ],
        ],
        example:
          'Sur un globe de rayon $20$ cm, le parallèle $60^\\circ$ N a un rayon de $10$ cm : c’est un petit cercle.',
      },
      bravo: 'Un grand cercle a le centre et le rayon de la sphère.',
    },
    {
      id: 'k2',
      name: 'Le méridien de laiton',
      icon: '🗝',
      module: 2,
      key: {
        id: K.coord,
        name: 'la clé des coordonnées',
        rule: 'la latitude depuis l’équateur, N ou S\nla longitude depuis Greenwich, E ou O',
      },
      lesson: {
        blocks: [
          [
            'Définition',
            'La *latitude* d’un point est l’angle, de $0^\\circ$ à $90^\\circ$, qui le sépare de l’équateur le long de son méridien : N au nord, S au sud.',
          ],
          [
            'Définition',
            'La *longitude* d’un point est l’angle, de $0^\\circ$ à $180^\\circ$, qui sépare son méridien du méridien de Greenwich : E à l’est, O à l’ouest.',
          ],
          [
            'Notation',
            'On écrit (latitude ; longitude), par exemple $(5^\\circ\\,\\text{N} ; 52^\\circ\\,\\text{O})$.',
          ],
        ],
        example:
          'Cayenne : $5^\\circ$ au nord de l’équateur, son méridien à $52^\\circ$ à l’ouest de Greenwich : $(5^\\circ\\,\\text{N} ; 52^\\circ\\,\\text{O})$.',
      },
      bravo: 'Deux angles, deux lettres, la latitude d’abord.',
    },
    {
      id: 'k3',
      name: 'L’expo',
      icon: '🗝',
      module: 3,
      key: {
        id: K.placer,
        name: 'la clé du croisement',
        rule: 'le parallèle de la latitude\net le méridien de la longitude se croisent',
      },
      lesson: {
        blocks: [
          [
            'Méthode',
            'Pour placer un point de coordonnées données, je repère le *parallèle* de sa latitude, puis le *méridien* de sa longitude : le point est à leur croisement.',
          ],
          [
            'Propriété',
            'Deux points de même latitude sont sur le même parallèle ; deux points de même longitude, sur le même méridien.',
          ],
          [
            'Remarque',
            'Les longitudes E et O se rejoignent au méridien $180^\\circ$ : $166^\\circ$ E et $166^\\circ$ O ne sont qu’à $28^\\circ$ l’un de l’autre.',
          ],
        ],
        example:
          'Nouméa $(22^\\circ\\,\\text{S} ; 166^\\circ\\,\\text{E})$ : le parallèle $22^\\circ$ S croise le méridien $166^\\circ$ E.',
      },
      bravo: 'Un parallèle et un méridien se croisent en un seul point.',
    },
    {
      id: 'carnet',
      name: 'Le carnet',
      icon: '✍️',
      text: 'Trois réponses à écrire, comme sur ta copie.',
      bravo: 'Sur le globe ou sur ta copie : un grand cercle, deux coordonnées, un croisement.',
      rounds: [() => written(WRITTEN.grand), () => written(WRITTEN.coord), () => written(WRITTEN.placer)],
    },
    {
      id: 'brevet',
      name: 'Le défi brevet',
      icon: '🎓',
      module: 5,
      text: 'Un problème comme sur le sujet : quatre questions qui s’enchaînent.',
      bravo: 'Un grand cercle, des coordonnées lues, un parallèle suivi : toute la leçon.',
      rounds: [() => brevet(BREVET)],
    },
    {
      id: 'fiche',
      name: 'La fiche',
      icon: '📄',
      module: 4,
      text: 'Ta page de révision : les grands cercles, la latitude et la longitude, le croisement.',
      bravo: 'La fiche reste ouverte depuis la carte.',
      rounds: [
        () =>
          fiche(
            typeset({
              rules: [
                {
                  rule: 'un grand cercle a le centre et le rayon de la sphère',
                  name: 'le grand cercle',
                  ex: 'l’équateur, les méridiens',
                },
                {
                  rule: 'la latitude depuis l’équateur, la longitude depuis Greenwich',
                  name: 'les coordonnées',
                  ex: '$(5^\\circ\\,\\text{N} ; 52^\\circ\\,\\text{O})$',
                },
                {
                  rule: 'le parallèle et le méridien se croisent au point',
                  name: 'le croisement',
                  ex: '$22^\\circ$ S et $166^\\circ$ E : Nouméa',
                },
              ],
              example: [
                `le voilier : $A$ à $${-VOILE.A[1]}^\\circ$ O, $B$ à $${VOILE.B[1]}^\\circ$ E sur l’équateur`,
                `écart : $${-VOILE.A[1]} + ${VOILE.B[1]} = ${gapAB}^\\circ$`,
                `$C(${VOILE.C[0]}^\\circ\\,\\text{N} ; ${VOILE.C[1]}^\\circ\\,\\text{E})$`,
              ],
              traps: [
                'Prendre un parallèle pour un grand cercle.',
                'Échanger la latitude et la longitude.',
                'Oublier N ou S, E ou O.',
                'Retrancher une longitude E et une longitude O.',
              ],
              words: [
                ['grand cercle', 'un cercle de la sphère qui a son centre et son rayon'],
                ['latitude', 'l’angle depuis l’équateur, N ou S'],
                ['longitude', 'l’angle depuis le méridien de Greenwich, E ou O'],
              ],
            }),
          ),
      ],
    },
  ],
});
