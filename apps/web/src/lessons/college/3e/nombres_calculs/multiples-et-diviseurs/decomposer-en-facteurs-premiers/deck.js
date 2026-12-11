/**
 * « Révision » of lesson `decomposer-en-facteurs-premiers` — its OWN deck (features/revision/deck.js; REVISION_PAGE.md
 * §4): four stops, one per key of the lesson (`world/keys.js › K`), each in the same rhythm — the rule, a subject as on
 * the brevet, a trap, « à toi ». Hand-written: contexts and numbers of its own (a library's shelves, a theatre's seats,
 * a teacher's copies, a spreadsheet's remainders — none is the world's honey, none a textbook's). Every number is
 * re-computed by `deck.test.js` of this folder.
 */
export const DECK = {
  stops: [
    {
      id: 'plus-petit-premier',
      name: 'Décomposer',
      title: 'Décomposer en facteurs premiers',
      cards: [
        {
          kind: 'rule',
          ask: 'Comment décompose-t-on un nombre en produit de facteurs premiers ?',
          body: [
            'On divise par le plus petit nombre premier qui le divise : 2, puis 3, 5, 7… et on reprend le même tant qu’il divise.',
            'On recommence avec le quotient jusqu’au quotient 1 : les diviseurs utilisés sont les facteurs premiers.',
          ],
          formula: '$90 = 2 \\times 3 \\times 3 \\times 5$',
        },
        {
          kind: 'brevet',
          ask: [
            'Une bibliothèque veut ranger 252 livres sur des étagères, le même nombre de livres sur chaque étagère.',
            '1) Décompose 252 en produit de facteurs premiers.',
            '2) Peut-elle utiliser 7 étagères ? Justifie.',
            '3) Combien de livres y aura-t-il alors sur chaque étagère ?',
          ],
          lines: [
            '1) $252 = 2 \\times 2 \\times 3 \\times 3 \\times 7$',
            '2) 7 est un facteur premier de 252 : le partage en 7 tombe juste.',
            '3) $252 \\div 7 = 36$',
            'Elle peut ranger 36 livres sur chacune des 7 étagères.',
          ],
        },
        {
          kind: 'trap',
          ask: '« $84 = 4 \\times 21$ : 84 est décomposé en facteurs premiers. »',
          why: [
            'Non : 4 et 21 ne sont pas premiers, le produit n’est pas fini.',
            '$84 = 2 \\times 2 \\times 3 \\times 7$ : là, chaque facteur est premier.',
          ],
        },
        {
          kind: 'type',
          ask: [
            'On décompose 75 en essayant 2, 3, 5, 7… dans l’ordre.',
            'Quel est le premier nombre premier qui divise 75 ?',
          ],
          before: 'Le premier est',
          answer: 3,
          wrong: [
            { is: 5, why: '5 divise 75, mais un nombre premier plus petit le divise avant lui.' },
            { is: 2, why: '75 est impair : 2 ne le divise pas.' },
            { is: 15, why: '15 divise 75, mais il n’est pas premier.' },
          ],
          miss: 'Pas encore. Essaie 2, puis le nombre premier suivant, et regarde si la division tombe juste.',
          ok: 'La somme des chiffres de 75 est 12 : la division par 3 tombe juste.',
          done: '$75 = 3 \\times 5 \\times 5$',
        },
      ],
    },
    {
      id: 'puissances',
      name: 'Puissances',
      title: 'Écrire avec des puissances',
      cards: [
        {
          kind: 'rule',
          ask: 'Comment écrit-on une décomposition avec des puissances ?',
          body: [
            'On regroupe les facteurs premiers égaux : chacun s’écrit une seule fois, avec un exposant.',
            'L’exposant compte combien de fois le facteur revient ; un facteur seul n’a pas d’exposant écrit.',
          ],
          formula: '$2 \\times 2 \\times 2 \\times 5 \\times 5 = 2^3 \\times 5^2$',
        },
        {
          kind: 'brevet',
          ask: [
            'Un théâtre compte 600 sièges ; le théâtre voisin en compte $2^4 \\times 3 \\times 5$.',
            '1) Décompose 600 en produit de facteurs premiers.',
            '2) Écris cette décomposition avec des puissances.',
            '3) Quel théâtre a le plus de sièges ? Justifie.',
          ],
          lines: [
            '1) $600 = 2 \\times 2 \\times 2 \\times 3 \\times 5 \\times 5$',
            '2) $600 = 2^3 \\times 3 \\times 5^2$',
            '3) $2^4 \\times 3 \\times 5 = 16 \\times 15 = 240$',
            'Le théâtre de 600 sièges est le plus grand.',
          ],
        },
        {
          kind: 'trap',
          ask: '« $2^4 = 8$, car 2 fois 4 font 8. »',
          why: [
            'Non : l’exposant compte les facteurs, il ne multiplie pas le nombre.',
            '$2^4 = 2 \\times 2 \\times 2 \\times 2 = 16$',
          ],
        },
        {
          kind: 'type',
          ask: ['Un nombre s’écrit $2^3 \\times 3^2$.', 'Combien vaut-il ?'],
          before: 'Il vaut',
          answer: 72,
          wrong: [
            {
              is: 36,
              why: 'Tu as lu $2^3$ comme $2 \\times 3$ et $3^2$ comme $3 \\times 2$. Un exposant compte les facteurs.',
            },
            { is: 17, why: 'Tu as additionné $2^3$ et $3^2$. Une décomposition est un produit.' },
          ],
          miss: 'Pas encore. Écris chaque puissance comme un produit, puis multiplie tout.',
          ok: 'Huit fois neuf : chaque puissance d’abord, puis le produit.',
          done: '$2^3 \\times 3^2 = 8 \\times 9 = 72$',
        },
      ],
    },
    {
      id: 'arret',
      name: 'S’arrêter',
      title: 'Savoir quand un nombre est premier',
      cards: [
        {
          kind: 'rule',
          ask: 'Jusqu’où essayer les divisions pour savoir si un nombre est premier ?',
          body: [
            'On essaie 2, 3, 5, 7… tant que le carré du diviseur ne dépasse pas le nombre.',
            'Si aucune de ces divisions ne tombe juste, le nombre est premier.',
          ],
          formula: '$11 \\times 11 = 121 > 113$',
        },
        {
          kind: 'brevet',
          ask: [
            'Un professeur veut ranger 157 copies en paquets égaux, d’au moins deux copies, avec plus d’un paquet.',
            '1) Jusqu’à quel nombre premier faut-il essayer pour 157 ? Justifie.',
            '2) 157 est-il premier ?',
            '3) Le professeur peut-il faire ses paquets ?',
          ],
          lines: [
            '1) $11 \\times 11 = 121 < 157$ et $13 \\times 13 = 169 > 157$ : on essaie jusqu’à 11.',
            '2) 2, 3, 5, 7 et 11 ne divisent pas 157 : 157 est premier.',
            '3) Seuls 1 et 157 divisent 157.',
            'Il ne peut pas faire plusieurs paquets égaux d’au moins deux copies.',
          ],
        },
        {
          kind: 'trap',
          ask: '« J’ai essayé 2, 3, 5 et 7 : 187 est premier. »',
          why: [
            'Non : $11 \\times 11 = 121$ ne dépasse pas 187, il fallait encore essayer 11.',
            '$187 = 11 \\times 17$ : 187 n’est pas premier.',
          ],
        },
        {
          kind: 'pick',
          ask: 'Pour savoir si 211 est premier, quel est le dernier nombre premier à essayer ?',
          options: ['13', '11', '17', '211'],
          correct: 0,
          wrong: {
            1: 'Le carré du nombre premier qui suit 11 ne dépasse pas 211 : il reste à l’essayer.',
            2: '$17 \\times 17 = 289$ dépasse 211 : on s’arrête avant.',
            3: 'On s’arrête bien avant : dès que le carré du diviseur dépasse 211.',
          },
          ok: '$13 \\times 13 = 169$ ne dépasse pas 211, et $17 \\times 17 = 289$ le dépasse.',
        },
      ],
    },
    {
      id: 'tableur',
      name: 'Tableur',
      title: 'Les grands nombres avec un tableur',
      cards: [
        {
          kind: 'rule',
          ask: 'Comment un tableur aide-t-il à décomposer un grand nombre ?',
          body: [
            'Il calcule le reste de la division du nombre par chaque nombre premier.',
            'La première ligne où le reste est 0 donne un diviseur : on divise, puis on recommence avec le quotient.',
          ],
          formula: '$1\\,001 = 7 \\times 143$',
        },
        {
          kind: 'brevet',
          ask: [
            'Un tableur donne les restes de la division de 1 001 par 2, 3, 5 et 7 : 1 ; 2 ; 1 ; 0.',
            '1) Quel est le plus petit diviseur premier de 1 001 ? Écris la division.',
            '2) Le tableur recommence avec 143 : ses restes par 7 et 11 sont 3 et 0. Continue.',
            '3) Écris la décomposition de 1 001.',
          ],
          lines: [
            '1) Le premier reste nul est celui de 7 : $1\\,001 = 7 \\times 143$.',
            '2) $143 = 11 \\times 13$, et 13 est premier.',
            '3) $1\\,001 = 7 \\times 11 \\times 13$',
            'La décomposition est finie : ses trois facteurs sont premiers.',
          ],
        },
        {
          kind: 'trap',
          ask: '« Le reste de 1 001 par 7 est 0 : le quotient est 0. »',
          why: [
            'Non : le reste et le quotient sont deux nombres différents.',
            'Un reste 0 dit que 7 divise 1 001 ; le quotient est 143.',
          ],
        },
        {
          kind: 'type',
          ask: [
            'Un tableur donne les restes de 391 par 2, 3, 5, 7, 11, 13 et 17 : 1 ; 1 ; 1 ; 6 ; 6 ; 1 ; 0.',
            'Quel est le plus petit diviseur premier de 391 ?',
          ],
          before: 'Le plus petit est',
          answer: 17,
          wrong: [
            { is: 0, why: 'Tu as donné le reste. Le diviseur est le nombre de la ligne où ce reste apparaît.' },
            { is: 23, why: 'Tu as donné le quotient. Le diviseur est celui de la ligne du premier reste nul.' },
            { is: 2, why: 'À la ligne du 2, le reste est 1 : 2 ne divise pas 391.' },
          ],
          miss: 'Pas encore. Cherche la première ligne dont le reste est 0.',
          ok: 'Le premier reste nul est à la ligne du diviseur.',
          done: '$391 = 17 \\times 23$',
        },
      ],
    },
  ],
};
