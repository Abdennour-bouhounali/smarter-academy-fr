/** THALÈS: six corrected exercises and « which theorem? ». The words of its page: pages.js; its test: tests.js. */
export const THALES = {
  exercises: [
    {
      level: 'Pour commencer',
      text: '$(MN)$ et $(BC)$ sont parallèles. $AM = 4$ cm, $AB = 10$ cm et $AN = 6$ cm. Calculer $AC$.',
      figure: 't1',
      answer: {
        num: 15,
      },
      after: 'cm',
      lines: [
        '$M$ est sur $[AB]$, $N$ est sur $[AC]$ et $(MN) \\parallel (BC)$.',
        'D’après le théorème de Thalès, $\\dfrac{AM}{AB} = \\dfrac{AN}{AC}$, soit $\\dfrac{4}{10} = \\dfrac{6}{AC}$.',
        '$AC = \\dfrac{10 \\times 6}{4} = 15$ cm.',
      ],
    },
    {
      level: 'Pour commencer',
      text: '$(MN)$ et $(BC)$ sont parallèles. $AM = 3$ cm, $AB = 7{,}5$ cm et $MN = 2$ cm. Calculer $BC$.',
      figure: 't2',
      answer: {
        num: 5,
      },
      after: 'cm',
      lines: [
        '$M$ est sur $[AB]$, $N$ est sur $[AC]$ et $(MN) \\parallel (BC)$.',
        'D’après le théorème de Thalès, $\\dfrac{AM}{AB} = \\dfrac{MN}{BC}$, soit $\\dfrac{3}{7{,}5} = \\dfrac{2}{BC}$.',
        '$BC = \\dfrac{7{,}5 \\times 2}{3} = 5$ cm.',
      ],
    },
    {
      level: 'La figure en papillon',
      text: 'Les droites $(AC)$ et $(BD)$ se coupent en $O$. $(AB)$ et $(CD)$ sont parallèles. $OA = 6$ cm, $OC = 9$ cm et $AB = 4$ cm. Calculer $CD$.',
      figure: 't3',
      answer: {
        num: 6,
      },
      after: 'cm',
      lines: [
        '$A$, $O$, $C$ sont alignés, $B$, $O$, $D$ aussi, et $(AB) \\parallel (CD)$.',
        'D’après le théorème de Thalès, $\\dfrac{OA}{OC} = \\dfrac{AB}{CD}$, soit $\\dfrac{6}{9} = \\dfrac{4}{CD}$.',
        '$CD = \\dfrac{9 \\times 4}{6} = 6$ cm.',
      ],
    },
    {
      level: 'La réciproque',
      text: '$M$ est sur $[AB]$ et $N$ est sur $[AC]$. $AM = 4$, $AB = 6$, $AN = 6$ et $AC = 9$. Les droites $(MN)$ et $(BC)$ sont-elles parallèles ?',
      figure: 't4',
      answer: {
        pick: ['Oui', 'Non'],
        ok: 0,
      },
      lines: [
        '$\\dfrac{AM}{AB} = \\dfrac{4}{6} = \\dfrac{2}{3}$ et $\\dfrac{AN}{AC} = \\dfrac{6}{9} = \\dfrac{2}{3}$ : les rapports sont égaux.',
        'Les points $A$, $M$, $B$ et $A$, $N$, $C$ sont alignés dans le même ordre.',
        'D’après la réciproque du théorème de Thalès, $(MN)$ et $(BC)$ sont parallèles.',
      ],
    },
    {
      level: 'Un problème',
      text: 'Un bâton de 1,5 m, planté droit, a une ombre de 2 m. Au même moment, l’ombre d’un arbre mesure 12 m. Quelle est la hauteur de l’arbre ?',
      figure: 't5',
      answer: {
        num: 9,
      },
      after: 'm',
      lines: [
        'L’arbre et le bâton sont perpendiculaires au sol : ils sont parallèles.',
        'D’après le théorème de Thalès, $\\dfrac{2}{12} = \\dfrac{1{,}5}{\\text{hauteur}}$.',
        'Hauteur $= \\dfrac{12 \\times 1{,}5}{2} = 9$ m.',
      ],
    },
    {
      level: 'Comme au brevet',
      text: 'La façade d’une tente est un triangle $SAB$ avec $SA = SB = 2{,}5$ m et $AB = 3$ m. Une barre $[MN]$, parallèle au sol, est fixée à 1 m du sommet : $SM = 1$ m. Calculer la longueur de la barre.',
      figure: 't6',
      answer: {
        num: 1.2,
      },
      after: 'm',
      lines: [
        '$M$ est sur $[SA]$, $N$ est sur $[SB]$ et $(MN) \\parallel (AB)$.',
        'D’après le théorème de Thalès, $\\dfrac{SM}{SA} = \\dfrac{MN}{AB}$, soit $\\dfrac{1}{2{,}5} = \\dfrac{MN}{3}$.',
        '$MN = \\dfrac{1 \\times 3}{2{,}5} = 1{,}2$ m.',
      ],
    },
  ],
  sort: [
    {
      figure: 's1',
      right: 0,
      text: 'On connaît deux côtés d’un triangle rectangle. On cherche le troisième.',
      why: 'Un triangle rectangle et trois côtés : c’est Pythagore.',
    },
    {
      figure: 's2',
      right: 1,
      text: 'Deux droites sont parallèles. On cherche une longueur.',
      why: 'Deux droites parallèles et deux triangles emboîtés : c’est Thalès.',
    },
    {
      figure: 's3',
      right: 2,
      text: 'Un triangle rectangle, un angle et un côté. On cherche un autre côté.',
      why: 'Un angle entre en jeu dans un triangle rectangle : c’est la trigonométrie.',
    },
    {
      figure: 's4',
      right: 1,
      text: 'Deux droites se croisent entre deux parallèles. On cherche une longueur.',
      why: 'La figure en papillon, avec deux parallèles : c’est Thalès.',
    },
    {
      figure: 's5',
      right: 0,
      text: 'On connaît les trois côtés. Le triangle est-il rectangle ?',
      why: 'On compare les carrés des côtés : c’est la réciproque de Pythagore.',
    },
  ],
};
