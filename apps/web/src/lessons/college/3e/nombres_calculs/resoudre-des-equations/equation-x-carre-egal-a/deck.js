/**
 * « Révision » of lesson `equation-x-carre-egal-a` — its OWN deck (features/revision/deck.js; REVISION_PAGE.md §4):
 * three stops, one per idea of the lesson, each in the same rhythm — the rule, a subject as on the brevet, a trap,
 * « à toi ». Hand-written: contexts and numbers of its own (a gutter's profile, a square tablecloth, paving slabs and
 * a border — none is the world's, none the bank's, none a textbook's). Every number is re-computed by `deck.test.js`
 * of this folder.
 */
export const DECK = {
  stops: [
    {
      id: 'combien',
      name: 'Combien ?',
      title: 'Le nombre de solutions de $x^2 = a$',
      cards: [
        {
          kind: 'rule',
          ask: 'Combien de solutions a l’équation $x^2 = a$ ?',
          body: [
            'Un carré n’est jamais négatif.',
            'Le signe de $a$ décide : positif, deux solutions opposées ; nul, une seule ; négatif, aucune.',
          ],
          formula: '$a > 0 : 2 \\text{ solutions} \\quad a = 0 : 1 \\quad a < 0 : 0$',
        },
        {
          kind: 'brevet',
          ask: [
            'Dans un repère, la courbe d’équation $y = x^2$ donne le profil d’une gouttière, en mètres.',
            '1) En quelles abscisses la gouttière est-elle à la hauteur $0{,}16$ ?',
            '2) Et à la hauteur $0$ ?',
            '3) Et à la hauteur $-0{,}5$ ?',
          ],
          lines: [
            '1) $x^2 = 0{,}16$ et $0{,}16 > 0$ : $x = 0{,}4$ ou $x = -0{,}4$',
            '2) $x^2 = 0$ : une seule abscisse, $x = 0$',
            '3) $x^2 = -0{,}5$ : un carré n’est jamais négatif, aucune abscisse',
            'La gouttière est deux fois à 0,16 m, une fois au fond, jamais sous le fond.',
          ],
        },
        {
          kind: 'trap',
          ask: '« $x^2 = -9$, donc $x = -3$. »',
          why: ['Non : $(-3)^2 = 9$, pas $-9$.', 'Un carré n’est jamais négatif : $x^2 = -9$ n’a aucune solution.'],
        },
        {
          kind: 'pick',
          ask: 'Laquelle de ces équations a exactement une solution ?',
          options: ['$x^2 = 1$', '$x^2 = 0$', '$x^2 = -1$', '$x^2 = 0{,}5$'],
          correct: 1,
          wrong: {
            0: '$1$ est positif : deux solutions opposées.',
            2: '$-1$ est négatif : aucune solution.',
            3: '$0{,}5$ est positif : deux solutions opposées.',
          },
          ok: 'Seul $0$ est son propre opposé : une seule solution.',
        },
      ],
    },
    {
      id: 'racines',
      name: 'Les racines',
      title: 'Les deux solutions : $\\sqrt{a}$ et $-\\sqrt{a}$',
      cards: [
        {
          kind: 'rule',
          ask: 'Quelles sont les solutions de $x^2 = a$ quand $a$ est positif ?',
          body: [
            '$\\sqrt{a}$ est le nombre positif dont le carré vaut $a$ ; son opposé a le même carré.',
            '$\\sqrt{a}$ est une valeur exacte : un nombre décimal ne l’approche souvent que de près.',
          ],
          formula: '$x^2 = a \\; (a > 0) : \\; x = \\sqrt{a} \\text{ ou } x = -\\sqrt{a}$',
        },
        {
          kind: 'brevet',
          ask: [
            'Une nappe carrée a une aire de $2{,}89$ m². On appelle $x$ son côté, en mètres.',
            '1) Écris l’équation que vérifie $x$.',
            '2) Résous-la.',
            '3) Quel est le côté de la nappe ?',
          ],
          lines: [
            '1) $x^2 = 2{,}89$',
            '2) $2{,}89 > 0$ : $x = \\sqrt{2{,}89} = 1{,}7$ ou $x = -1{,}7$',
            '3) Une longueur est positive : on garde $1{,}7$',
            'La nappe mesure 1,7 m de côté.',
          ],
        },
        {
          kind: 'trap',
          ask: '« $x^2 = 11$, donc $x = 3{,}32$. »',
          why: [
            'Non : $3{,}32^2 = 11{,}0224$, ce n’est pas 11 ; et $-\\sqrt{11}$ est oubliée.',
            'Les solutions exactes sont $\\sqrt{11}$ et $-\\sqrt{11}$ ; 3,32 n’en est qu’une valeur approchée.',
          ],
        },
        {
          kind: 'type',
          ask: ['Un carré a une aire de $4{,}41$ m².', 'Quelle est la longueur de son côté, en mètres ?'],
          before: 'côté :',
          answer: 2.1,
          wrong: [
            { is: 2.205, why: 'Tu as pris la moitié de l’aire : un côté au carré doit redonner l’aire.' },
            { is: -2.1, why: 'Une longueur est positive : garde la solution positive.' },
            { is: 21, why: 'Regarde la virgule : le carré de ton nombre dépasse de loin 4,41.' },
          ],
          miss: 'Pas encore. Cherche le nombre positif dont le carré vaut 4,41.',
          ok: 'Une longueur est positive : on garde la racine carrée.',
          done: '$x^2 = 4{,}41$, donc $x = \\sqrt{4{,}41} = 2{,}1$',
        },
      ],
    },
    {
      id: 'ramener',
      name: 'Se ramener',
      title: 'Se ramener à $x^2 = a$',
      cards: [
        {
          kind: 'rule',
          ask: 'Comment résoudre $kx^2 + b = c$ ?',
          body: [
            'On isole $x^2$ : on retire $b$ des deux côtés, puis on divise par $k$.',
            'On regarde le signe du nombre obtenu, puis on résout $x^2 = a$.',
          ],
          formula: '$kx^2 + b = c \\;\\Rightarrow\\; x^2 = \\dfrac{c - b}{k}$',
        },
        {
          kind: 'brevet',
          ask: [
            'Sept dalles carrées identiques et une bordure de 13 m² couvrent une cour de 41 m².',
            '1) On appelle $x$ le côté d’une dalle : justifie que $7x^2 + 13 = 41$.',
            '2) Ramène l’équation à la forme $x^2 = a$.',
            '3) Résous-la et conclus.',
          ],
          lines: [
            '1) Les dalles couvrent $7x^2$ m², la bordure 13 m² : $7x^2 + 13 = 41$',
            '2) $7x^2 = 28$, donc $x^2 = 4$',
            '3) $4 > 0$ : $x = 2$ ou $x = -2$',
            'Une longueur est positive : une dalle mesure 2 m de côté.',
          ],
        },
        {
          kind: 'trap',
          ask: '« $2x^2 + 6 = 38$, donc $x^2 + 6 = 19$. »',
          why: [
            'Non : en divisant par 2, il faut diviser les deux termes, 6 compris.',
            'Plus sûr : on retire 6 d’abord. $2x^2 = 32$, donc $x^2 = 16$.',
          ],
        },
        {
          kind: 'type',
          ask: ['Résous $4x^2 - 1 = 0$.', 'Donne sa solution positive.'],
          before: '$x =$',
          answer: 0.5,
          wrong: [
            { is: 0.25, why: 'Tu t’es arrêté à $x^2$ : il reste à chercher le nombre dont le carré vaut 0,25.' },
            { is: 0.125, why: 'Tu as pris la moitié de 0,25 : un carré n’est pas un double.' },
            { is: 2, why: 'Le carré de 2 vaut 4 : tu as divisé 4 par 1, pas 1 par 4.' },
          ],
          miss: 'Pas encore. Ajoute 1, divise par 4, puis cherche la racine carrée.',
          ok: 'Isoler $x^2$, regarder son signe, puis résoudre.',
          done: '$4x^2 = 1$, donc $x^2 = 0{,}25$ et $x = 0{,}5$ ou $x = -0{,}5$',
        },
      ],
    },
  ],
};
