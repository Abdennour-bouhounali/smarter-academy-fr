/**
 * « Révision » of lesson `probabilite-une-epreuve` — its OWN deck (features/revision/deck.js; REVISION_PAGE.md §4): three
 * stops, one per idea of the lesson, each in the same rhythm — the rule, a subject as on the brevet, a trap, « à toi ».
 * Hand-written: contexts and numbers of its own (a die of coloured dots, a box of numbered cards, a club's draw for a
 * captain — none is the world's, none a textbook's). Every number is re-computed by `deck.test.js` of this folder.
 */
export const DECK = {
  stops: [
    {
      id: 'issues',
      name: 'Les issues',
      title: 'Des issues équiprobables',
      cards: [
        {
          kind: 'rule',
          ask: 'Quand des issues sont-elles équiprobables ?',
          body: [
            'Une issue est un résultat possible de l’expérience.',
            'Des issues sont équiprobables quand elles ont toutes autant de chances : les faces d’un dé équilibré, des boules indiscernables au toucher.',
          ],
          formula: '$\\text{dé équilibré à } 12 \\text{ faces} : 12 \\text{ issues équiprobables}$',
        },
        {
          kind: 'brevet',
          ask: [
            'Un dé équilibré à 12 faces porte des pastilles : 6 rouges, 4 vertes et 2 jaunes. On lance le dé et on note la couleur obtenue.',
            '1) Combien d’issues cette expérience a-t-elle ?',
            '2) Ces issues sont-elles équiprobables ? Justifie.',
            '3) Si on note la face obtenue, combien d’issues équiprobables y a-t-il ?',
          ],
          lines: [
            '1) Rouge, vert, jaune : 3 issues.',
            '2) Non : le rouge est sur 6 faces, le jaune sur 2 seulement.',
            '3) Le dé est équilibré : 12 issues équiprobables.',
            'Les couleurs ne sont pas équiprobables ; les faces le sont.',
          ],
        },
        {
          kind: 'trap',
          ask: '« Trois couleurs : chacune a une chance sur trois. »',
          why: [
            'Non : le rouge est sur 6 faces des 12, le jaune sur 2 seulement.',
            'Chaque couleur a autant de chances que de faces : $\\dfrac{6}{12}$, $\\dfrac{4}{12}$ et $\\dfrac{2}{12}$.',
          ],
        },
        {
          kind: 'type',
          ask: [
            'Une urne contient 5 boules bleues, 5 boules blanches et 5 boules noires, indiscernables au toucher.',
            'On tire une boule et on note sa couleur. Combien d’issues a cette expérience ?',
          ],
          before: 'L’expérience a',
          unit: 'issues',
          answer: 3,
          wrong: [
            { is: 15, why: 'Tu as compté les boules. Ici, on note la couleur : une issue est une couleur.' },
            { is: 5, why: 'Tu as compté les boules d’une seule couleur.' },
          ],
          miss: 'Pas encore. Une issue est un résultat qu’on note : ici, une couleur.',
          ok: 'Chaque couleur est sur autant de boules : ces issues sont même équiprobables.',
          done: 'bleu, blanc, noir',
        },
      ],
    },
    {
      id: 'compter',
      name: 'Compter',
      title: 'Favorables sur possibles',
      cards: [
        {
          kind: 'rule',
          ask: 'Comment calcule-t-on une probabilité en comptant ?',
          body: [
            'On vérifie d’abord que les issues sont équiprobables.',
            'La probabilité d’un événement est le nombre d’issues favorables divisé par le nombre d’issues possibles : un nombre entre 0 et 1.',
          ],
          formula: '$p(A) = \\dfrac{\\text{issues favorables}}{\\text{issues possibles}}$',
        },
        {
          kind: 'brevet',
          ask: [
            'Une boîte contient 24 cartes au dos identique, numérotées de 1 à 24. Inès en tire une au hasard.',
            '1) Pourquoi les issues sont-elles équiprobables ?',
            '2) Calcule la probabilité de tirer un multiple de 5.',
            '3) Calcule la probabilité de tirer un nombre pair.',
          ],
          lines: [
            '1) Les cartes ont le même dos : chacune a autant de chances.',
            '2) 5, 10, 15 et 20 : $p = \\dfrac{4}{24} = \\dfrac{1}{6}$',
            '3) 12 nombres pairs : $p = \\dfrac{12}{24} = \\dfrac{1}{2}$',
            'On divise toujours par les 24 cartes de la boîte.',
          ],
        },
        {
          kind: 'trap',
          ask: '« 4 multiples de 5 et 20 autres cartes : la probabilité est $\\dfrac{4}{20}$. »',
          why: [
            'Non : 20 compte les autres cartes, pas toutes les cartes.',
            'Les issues possibles sont les 24 cartes : $p = \\dfrac{4}{24}$.',
          ],
        },
        {
          kind: 'pick',
          ask: 'Un sac contient 7 jetons verts et 9 jetons gris, indiscernables au toucher. Quelle est la probabilité de tirer un jeton vert ?',
          options: ['$\\dfrac{7}{16}$', '$\\dfrac{7}{9}$', '$\\dfrac{9}{16}$', '$\\dfrac{1}{7}$'],
          correct: 0,
          wrong: {
            1: 'Ton dénominateur compte les jetons gris : il doit compter tous les jetons du sac.',
            2: 'Ta fraction compte les jetons gris, pas les verts.',
            3: 'Les 7 jetons verts sont favorables, pas un seul.',
          },
          miss: 'Pas encore. Compte les jetons verts, puis tous les jetons.',
          ok: '7 jetons verts sur 16 jetons.',
        },
      ],
    },
    {
      id: 'contraire',
      name: 'Le contraire',
      title: 'L’événement contraire',
      cards: [
        {
          kind: 'rule',
          ask: 'Comment calcule-t-on la probabilité de l’événement contraire ?',
          body: [
            'L’événement contraire de $A$, noté « non $A$ », se réalise quand $A$ ne se réalise pas.',
            'À eux deux, ils prennent toutes les issues : leurs probabilités ont pour somme 1.',
          ],
          formula: '$p(\\text{non } A) = 1 - p(A)$',
        },
        {
          kind: 'brevet',
          ask: [
            'Un club de 30 élèves tire au sort son capitaine. 8 élèves sont en quatrième, les autres en troisième.',
            '1) Quelle est la probabilité que le capitaine soit en quatrième ?',
            '2) Nomme l’événement contraire.',
            '3) Calcule sa probabilité.',
          ],
          lines: [
            '1) $p(\\text{quatrième}) = \\dfrac{8}{30}$',
            '2) Le contraire : « le capitaine est en troisième ».',
            '3) $1 - \\dfrac{8}{30} = \\dfrac{22}{30} = \\dfrac{11}{15}$',
            'Le dénominateur reste 30 : seules les issues favorables changent.',
          ],
        },
        {
          kind: 'trap',
          ask: '« $p(\\text{quatrième}) = \\dfrac{8}{30}$, donc $p(\\text{troisième}) = \\dfrac{8}{22}$. »',
          why: [
            'Non : le dénominateur ne change pas, ce sont toujours les 30 élèves.',
            '$p(\\text{troisième}) = 1 - \\dfrac{8}{30} = \\dfrac{22}{30}$',
          ],
        },
        {
          kind: 'type',
          ask: [
            'Douze cartons sont numérotés de 1 à 12. On en tire un au hasard : la probabilité d’obtenir moins de 4 est $\\dfrac{3}{12}$.',
            'La probabilité d’obtenir au moins 4 est une fraction sur 12. Quel est son numérateur ?',
          ],
          before: 'Le numérateur est',
          answer: 9,
          wrong: [
            { is: 3, why: 'Tu as gardé le numérateur de l’événement « moins de 4 » lui-même.' },
            { is: 8, why: 'Tu as oublié le carton 4 : « au moins 4 » le contient.' },
          ],
          miss: 'Pas encore. Retire $\\dfrac{3}{12}$ à $\\dfrac{12}{12}$.',
          ok: 'Un événement et son contraire font 1.',
          done: '$1 - \\dfrac{3}{12} = \\dfrac{9}{12}$',
        },
      ],
    },
  ],
};
