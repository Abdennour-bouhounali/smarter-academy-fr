/**
 * « Révision » of lesson `resoudre-un-triangle-rectangle` — its OWN deck (features/revision/deck.js; REVISION_PAGE.md
 * §4): three stops, one per idea of the lesson, each in the same rhythm — the rule, a subject as on the brevet, a trap,
 * « à toi ». Hand-written: contexts and numbers of its own (a ladder against a wall, an access ramp, a ridge tent —
 * none is the world's, none the bank's, none a textbook's). Every number is re-computed by `deck.test.js` of this
 * folder.
 */
export const DECK = {
  stops: [
    {
      id: 'outil',
      name: 'Le bon outil',
      title: 'Choisir entre Pythagore, le cosinus, le sinus et la tangente',
      cards: [
        {
          kind: 'rule',
          ask: 'Dans un triangle rectangle, quel outil choisir ?',
          body: [
            'Je liste ce que je connais et ce que je cherche.',
            'Trois longueurs en jeu, aucun angle : le théorème de Pythagore. Un angle en jeu : le quotient qui tient cet angle et les deux côtés en jeu.',
          ],
          formula: '$\\text{trois longueurs} \\to \\text{Pythagore} \\qquad \\text{un angle} \\to \\cos, \\sin, \\tan$',
        },
        {
          kind: 'brevet',
          ask: [
            'Une échelle $[AC]$ de $4$ m est appuyée contre un mur vertical ; son pied $A$ est à $1{,}2$ m du pied $B$ du mur.',
            '1) Quel outil donne la hauteur $BC$ atteinte ? Justifie.',
            '2) Calcule $BC$ au dixième de mètre.',
            '3) Quel outil donne l’angle $\\widehat{BAC}$ de l’échelle avec le sol ?',
          ],
          lines: [
            '1) Deux longueurs connues, la troisième cherchée : le théorème de Pythagore',
            '2) $BC^2 = 4^2 - 1{,}2^2 = 14{,}56$, donc $BC \\approx 3{,}8$ m',
            '3) Un angle cherché, l’adjacent $1{,}2$ et l’hypoténuse $4$ connus : le cosinus',
            'L’échelle atteint environ 3,8 m de haut ; son angle se calcule avec $\\cos \\widehat{BAC} = \\dfrac{1{,}2}{4}$.',
          ],
        },
        {
          kind: 'trap',
          ask: '« Les angles aigus mesurent $35^\\circ$ et $55^\\circ$ : avec la tangente, je trouve les côtés. »',
          why: [
            'Non : aucune longueur n’est connue, et chaque quotient tient au moins une longueur.',
            'Mêmes angles, plusieurs tailles possibles : il faut au moins une longueur.',
          ],
        },
        {
          kind: 'pick',
          ask: '$ABC$ est rectangle en $B$. On connaît $AC$ et $\\widehat{A}$, on cherche $AB$. Quel outil ?',
          options: [
            'le théorème de Pythagore',
            'le cosinus de $\\widehat{A}$',
            'le sinus de $\\widehat{A}$',
            'la tangente de $\\widehat{A}$',
          ],
          correct: 1,
          wrong: {
            0: 'Pythagore ne tient aucun angle, et une seule longueur est connue.',
            2: 'Le sinus de $\\widehat{A}$ tient le côté opposé $[BC]$, pas $[AB]$.',
            3: 'La tangente ne tient pas l’hypoténuse $[AC]$.',
          },
          ok: '$[AB]$ est adjacent à $\\widehat{A}$ et $[AC]$ est l’hypoténuse : le cosinus.',
        },
      ],
    },
    {
      id: 'resoudre',
      name: 'Tout le triangle',
      title: 'Résoudre un triangle rectangle à partir de deux données',
      cards: [
        {
          kind: 'rule',
          ask: 'Comment calculer toutes les mesures d’un triangle rectangle ?',
          body: [
            'Il faut deux données, dont au moins une longueur ; je calcule une mesure à la fois.',
            'Je repars des données de l’énoncé quand c’est possible ; l’autre angle aigu vaut $90^\\circ$ moins le premier.',
          ],
          formula: '$\\widehat{A} + \\widehat{C} = 90^\\circ$',
        },
        {
          kind: 'brevet',
          ask: [
            'Une rampe d’accès $[AC]$ de $6{,}5$ m fait un angle $\\widehat{BAC} = 4^\\circ$ avec le sol horizontal ; $ABC$ est rectangle en $B$.',
            '1) Calcule la hauteur $BC$ au cm près.',
            '2) Calcule la longueur au sol $AB$ au cm près, à partir des données de l’énoncé.',
            '3) Donne la mesure de l’angle $\\widehat{ACB}$.',
          ],
          lines: [
            '1) $BC = 6{,}5 \\times \\sin 4^\\circ \\approx 0{,}45$ m',
            '2) $AB = 6{,}5 \\times \\cos 4^\\circ \\approx 6{,}48$ m',
            '3) $\\widehat{ACB} = 90^\\circ - 4^\\circ = 86^\\circ$',
            'La rampe monte d’environ 0,45 m sur 6,48 m au sol.',
          ],
        },
        {
          kind: 'trap',
          ask: '« $\\widehat{A} = 34^\\circ$, donc $\\widehat{C} = 180^\\circ - 34^\\circ = 146^\\circ$. »',
          why: [
            'Non : l’angle droit est oublié. Les trois angles font $180^\\circ$, dont $90^\\circ$ pour l’angle droit.',
            'Les deux angles aigus font $90^\\circ$ à eux deux : $\\widehat{C} = 90^\\circ - 34^\\circ$.',
          ],
        },
        {
          kind: 'type',
          ask: [
            'Un triangle rectangle a un angle aigu de $34^\\circ$.',
            'Combien mesure son autre angle aigu, en degrés ?',
          ],
          before: 'l’autre angle :',
          answer: 56,
          wrong: [
            { is: 146, why: 'Tu as complété à 180° : l’angle droit est oublié.' },
            { is: 34, why: 'Les deux angles aigus ne sont égaux que s’ils font 45° chacun.' },
            { is: 124, why: 'Tu as ajouté 90° : les deux angles aigus font 90° à eux deux.' },
          ],
          miss: 'Pas encore. Les deux angles aigus font 90° à eux deux.',
          ok: 'L’autre angle aigu : 90° moins le premier.',
          done: '$90^\\circ - 34^\\circ = 56^\\circ$',
        },
      ],
    },
    {
      id: 'accoles',
      name: 'Deux triangles',
      title: 'Deux triangles rectangles accolés',
      cards: [
        {
          kind: 'rule',
          ask: 'Deux triangles rectangles ont un côté commun : par où commencer ?',
          body: [
            'Je cherche le triangle où deux données sont connues, et j’y calcule le côté commun.',
            'Ce côté devient une donnée de l’autre triangle, où je calcule la mesure cherchée.',
          ],
          formula: '$ASH \\to SH \\to SHB$',
        },
        {
          kind: 'brevet',
          ask: [
            'La section d’une tente est un triangle $ASB$ ; le mât $[SH]$ est vertical, $H$ sur le sol $[AB]$. On sait que $AS = 1{,}9$ m, $\\widehat{SAH} = 52^\\circ$ et $HB = 1{,}1$ m.',
            '1) Dans $ASH$ rectangle en $H$, calcule $SH$ au cm près.',
            '2) Explique pourquoi $SH$ sert dans le triangle $SHB$.',
            '3) Calcule l’angle $\\widehat{SBH}$ au degré près.',
          ],
          lines: [
            '1) $SH = 1{,}9 \\times \\sin 52^\\circ \\approx 1{,}50$ m',
            '2) $[SH]$ est un côté commun aux deux triangles : trouvé dans $ASH$, il est une donnée de $SHB$',
            '3) $\\tan \\widehat{SBH} = \\dfrac{SH}{HB} \\approx \\dfrac{1{,}50}{1{,}1}$, donc $\\widehat{SBH} \\approx 54^\\circ$',
            'Le pan $[SB]$ de la tente fait environ 54° avec le sol.',
          ],
        },
        {
          kind: 'trap',
          ask: '« Dans $SHB$ : $\\cos \\widehat{SBH} = \\dfrac{1{,}1}{1{,}9}$. »',
          why: [
            'Non : $1{,}9$ m est $AS$, un côté du triangle $ASH$, pas de $SHB$.',
            'Dans $SHB$, on connaît $HB$ et le côté commun $SH$ : c’est la tangente.',
          ],
        },
        {
          kind: 'type',
          ask: [
            '$ASH$ et $SHB$ sont rectangles en $H$ : $AS = 26$, $\\widehat{SAH} = 30^\\circ$, donc $SH = 13$ ; et $SB = 17$.',
            'Combien mesure l’angle $\\widehat{SBH}$, au degré près ?',
          ],
          before: '$\\widehat{SBH} \\approx$',
          answer: 50,
          wrong: [
            { is: 30, why: 'Tu as repris l’angle du triangle $ASH$ : il n’est pas dans $SHB$.' },
            { is: 40, why: 'Tu as pris le cosinus : $[SH]$ est opposé à l’angle en $B$, c’est le sinus.' },
            { is: 0.76, why: 'C’est le sinus de l’angle, pas l’angle : la touche arcsin remonte à l’angle.' },
          ],
          miss: 'Pas encore. Dans $SHB$, le côté commun $SH$ est opposé à l’angle en $B$.',
          ok: 'Le côté commun, trouvé dans un triangle, sert dans l’autre.',
          done: '$\\sin \\widehat{SBH} = \\dfrac{13}{17}$, donc $\\widehat{SBH} \\approx 50^\\circ$',
        },
      ],
    },
  ],
};
