/**
 * « Révision » of lesson `notation-scientifique-en-probleme` — its OWN deck (features/revision/deck.js;
 * REVISION_PAGE.md §4): three stops, one per idea of the lesson, each in the same rhythm — the rule, a subject as on the
 * brevet, a trap, « à toi ». Hand-written: contexts and numbers of its own (a song's file and a grain of salt, a hair
 * that grows, a train of dominoes — none is the world's, none the bank's, none a textbook's). Every number is
 * re-computed by `deck.test.js` of this folder.
 */
export const DECK = {
  stops: [
    {
      id: 'ecrire',
      name: 'Écrire',
      title: 'La notation scientifique',
      cards: [
        {
          kind: 'rule',
          ask: 'Comment écrire un nombre en notation scientifique ?',
          body: [
            'On l’écrit $a \\times 10^{n}$ : $a$ a un seul chiffre, non nul, avant la virgule, et $n$ est un entier.',
            'L’exposant compte les rangs dont la virgule a bougé : vers la gauche il est positif, vers la droite négatif.',
          ],
          formula: '$4\\,200\\,000 = 4{,}2 \\times 10^{6} \\qquad 0{,}000\\,3 = 3 \\times 10^{-4}$',
        },
        {
          kind: 'brevet',
          ask: [
            'Une chanson occupe $4\\,200\\,000$ octets sur un téléphone. Un grain de sel mesure $0{,}000\\,3$ m.',
            '1) Écris $4\\,200\\,000$ en notation scientifique.',
            '2) Écris $0{,}000\\,3$ en notation scientifique.',
            '3) Lequel de ces nombres a un exposant négatif ?',
          ],
          lines: [
            '1) La virgule recule de 6 rangs : $4\\,200\\,000 = 4{,}2 \\times 10^{6}$',
            '2) La virgule avance de 4 rangs : $0{,}000\\,3 = 3 \\times 10^{-4}$',
            '3) $0{,}000\\,3$ est plus petit que 1 : son exposant est négatif',
            'Chaque écriture a un seul chiffre non nul avant la virgule.',
          ],
        },
        {
          kind: 'trap',
          ask: '« $520\\,000 = 5{,}2 \\times 10^{4}$, car il y a quatre zéros. »',
          why: [
            'Non : $5{,}2 \\times 10^{4} = 52\\,000$, dix fois moins.',
            'On compte les rangs, pas les zéros : $520\\,000 = 5{,}2 \\times 10^{5}$.',
          ],
        },
        {
          kind: 'pick',
          ask: 'Laquelle de ces écritures est une notation scientifique ?',
          options: ['$0{,}7 \\times 10^{3}$', '$7 \\times 10^{2}$', '$70 \\times 10^{1}$', '$7 \\times 100$'],
          correct: 1,
          wrong: {
            0: 'Il y a un zéro avant la virgule.',
            2: '$70$ a deux chiffres avant la virgule.',
            3: '$100$ doit s’écrire comme une puissance de 10.',
          },
          ok: 'Un seul chiffre non nul devant, et une puissance de 10.',
        },
      ],
    },
    {
      id: 'calculer',
      name: 'Calculer',
      title: 'Produit et quotient',
      cards: [
        {
          kind: 'rule',
          ask: 'Comment calculer un produit ou un quotient en notation scientifique ?',
          body: [
            'Les nombres de devant ensemble, les puissances de 10 ensemble : on additionne les exposants d’un produit, on soustrait ceux d’un quotient.',
            'Puis on revient à un seul chiffre non nul avant la virgule.',
          ],
          formula: '$(a \\times 10^{m}) \\times (b \\times 10^{n}) = (a \\times b) \\times 10^{m + n}$',
        },
        {
          kind: 'brevet',
          ask: [
            'Un cheveu pousse de $3 \\times 10^{-4}$ m par jour.',
            '1) Écris le calcul de sa pousse en $5 \\times 10^{2}$ jours.',
            '2) Donne le résultat en notation scientifique.',
            '3) Convertis-le en centimètres.',
          ],
          lines: [
            '1) $(3 \\times 10^{-4}) \\times (5 \\times 10^{2})$',
            '2) $3 \\times 5 = 15$ et $-4 + 2 = -2$ : $15 \\times 10^{-2} = 1{,}5 \\times 10^{-1}$ m',
            '3) $1{,}5 \\times 10^{-1}$ m $= 0{,}15$ m $= 15$ cm',
            'Le cheveu pousse de 15 cm.',
          ],
        },
        {
          kind: 'trap',
          ask: '« $(4 \\times 10^{3}) \\times (2 \\times 10^{5}) = 8 \\times 10^{15}$. »',
          why: [
            'Non : on additionne les exposants, on ne les multiplie pas.',
            '$10^{3} \\times 10^{5} = 10^{8}$ : le produit vaut $8 \\times 10^{8}$.',
          ],
        },
        {
          kind: 'type',
          ask: [
            'Calcule $\\dfrac{1{,}2 \\times 10^{9}}{4 \\times 10^{3}}$ en notation scientifique.',
            'Quel est son exposant ?',
          ],
          before: 'exposant :',
          answer: 5,
          wrong: [
            { is: 6, why: 'Tu t’es arrêté à $0{,}3 \\times 10^{6}$ : il y a un zéro avant la virgule.' },
            { is: 12, why: 'Tu as additionné les exposants : un quotient les soustrait.' },
            { is: 7, why: 'Pour ramener $0{,}3$ à un seul chiffre non nul, la virgule avance : l’exposant baisse.' },
          ],
          miss: 'Pas encore. Divise les nombres de devant, soustrais les exposants, puis remets en forme.',
          ok: 'Un quotient : on soustrait les exposants, puis on remet en forme.',
          done: '$0{,}3 \\times 10^{6} = 3 \\times 10^{5}$',
        },
      ],
    },
    {
      id: 'ordre',
      name: 'L’ordre',
      title: 'L’ordre de grandeur',
      cards: [
        {
          kind: 'rule',
          ask: 'Combien de fois un petit objet tient-il dans un grand ?',
          body: [
            'On divise le grand par le petit, et on écrit le résultat en notation scientifique.',
            'Son ordre de grandeur est la puissance de 10 la plus proche : si le nombre de devant dépasse 6, c’est la suivante.',
          ],
          formula: '$\\dfrac{\\text{grand}}{\\text{petit}} = a \\times 10^{n}$',
        },
        {
          kind: 'brevet',
          ask: [
            'Un train de jouets mesure $270$ m posé à plat. Un domino mesure $3 \\times 10^{-2}$ m.',
            '1) Quelle opération donne le nombre de dominos, bout à bout, le long du train ?',
            '2) Calcule-le en notation scientifique.',
            '3) Donne son ordre de grandeur.',
          ],
          lines: [
            '1) On divise la longueur du train par celle d’un domino.',
            '2) $\\dfrac{270}{3 \\times 10^{-2}} = 90 \\times 10^{2} = 9 \\times 10^{3}$',
            '3) $9$ est proche de $10$ : l’ordre de grandeur est $10^{4}$',
            'Il faut environ dix mille dominos.',
          ],
        },
        {
          kind: 'trap',
          ask: '« Combien de fois $2 \\times 10^{-3}$ m tient-il dans $8$ m ? Je calcule $\\dfrac{2 \\times 10^{-3}}{8}$. »',
          why: [
            'Non : le petit est en haut, le résultat serait plus petit que 1.',
            'On divise le grand par le petit : $\\dfrac{8}{2 \\times 10^{-3}} = 4 \\times 10^{3}$.',
          ],
        },
        {
          kind: 'pick',
          ask: 'Quel est l’ordre de grandeur de $7{,}5 \\times 10^{4}$ ?',
          options: ['$10^{4}$', '$10^{5}$', '$10^{3}$', '$7{,}5$'],
          correct: 1,
          wrong: {
            0: '$7{,}5$ est plus près de 10 que de 1.',
            2: '$10^{3}$ est cent fois trop petit.',
            3: 'Un ordre de grandeur est une puissance de 10.',
          },
          ok: 'Le nombre de devant dépasse 6 : la puissance suivante est la plus proche.',
        },
      ],
    },
  ],
};
