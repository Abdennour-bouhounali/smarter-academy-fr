/**
 * « Révision » of lesson `fraction-irreductible` — its OWN deck (features/revision/deck.js; REVISION_PAGE.md §4): four
 * stops, one per key of the lesson (`world/keys.js › K`), each in the same rhythm — the rule, a subject as on the brevet,
 * a trap, « à toi ». Hand-written: contexts and numbers of its own (a cinema's seats, a hiking trail, a school canteen, a
 * garden — none is the world's mural, none a textbook's). Every number is re-computed by `deck.test.js` of this folder.
 */
export const DECK = {
  stops: [
    {
      id: 'simplifier-facteurs',
      name: 'Simplifier',
      title: 'Simplifier avec les facteurs premiers',
      cards: [
        {
          kind: 'rule',
          ask: 'Comment simplifie-t-on une fraction avec les facteurs premiers ?',
          body: [
            'On décompose le numérateur et le dénominateur en produits de facteurs premiers.',
            'On barre chaque facteur premier commun, une fois en haut et une fois en bas, autant de fois qu’il est dans les deux.',
          ],
          formula: '$\\dfrac{78}{102} = \\dfrac{2 \\times 3 \\times 13}{2 \\times 3 \\times 17} = \\dfrac{13}{17}$',
        },
        {
          kind: 'brevet',
          ask: [
            'Un cinéma compte 182 places ; pour un film, 130 places sont occupées.',
            '1) Décompose 130 et 182 en produits de facteurs premiers.',
            '2) Simplifie la fraction des places occupées.',
            '3) Plus des deux tiers des places sont-ils occupés ? Justifie.',
          ],
          lines: [
            '1) $130 = 2 \\times 5 \\times 13$ et $182 = 2 \\times 7 \\times 13$',
            '2) On barre 2 et 13 : $\\dfrac{130}{182} = \\dfrac{5}{7}$.',
            '3) $\\dfrac{5}{7} = \\dfrac{15}{21}$ et $\\dfrac{2}{3} = \\dfrac{14}{21}$',
            'Oui : plus des deux tiers des places sont occupés.',
          ],
        },
        {
          kind: 'trap',
          ask: '« $\\dfrac{7 + 9}{7 + 5} = \\dfrac{9}{5}$, car je barre les 7. »',
          why: [
            'Non : ici, 7 est un terme d’une somme. On barre seulement un facteur d’un produit.',
            '$\\dfrac{7 + 9}{7 + 5} = \\dfrac{16}{12} = \\dfrac{4}{3}$',
          ],
        },
        {
          kind: 'type',
          ask: [
            '$52 = 2 \\times 2 \\times 13$ et $91 = 7 \\times 13$. On simplifie $\\dfrac{52}{91}$.',
            'Quel est le nouveau numérateur ?',
          ],
          before: 'Le numérateur est',
          answer: 4,
          wrong: [
            { is: 2, why: 'Tu as barré un 2 en haut, mais 91 n’a pas de facteur 2.' },
            { is: 13, why: '13 est le facteur commun : il est barré, ce n’est pas ce qui reste.' },
            { is: 39, why: 'Tu as retiré 13. Barrer un facteur, c’est diviser, pas soustraire.' },
          ],
          miss: 'Pas encore. Barre le facteur qui est dans les deux produits, puis multiplie ce qui reste en haut.',
          ok: 'Le seul facteur commun est 13 : il reste deux facteurs 2 en haut.',
          done: '$\\dfrac{52}{91} = \\dfrac{4}{7}$',
        },
      ],
    },
    {
      id: 'irreductible',
      name: 'Irréductible',
      title: 'La fraction irréductible',
      cards: [
        {
          kind: 'rule',
          ask: 'Quand une fraction est-elle irréductible ?',
          body: [
            'Quand son numérateur et son dénominateur n’ont aucun facteur premier commun : leur PGCD est 1.',
            'Les deux nombres n’ont pas besoin d’être premiers : 28 et 45 ne le sont pas.',
          ],
          formula: '$\\text{PGCD}(28 ; 45) = 1$',
        },
        {
          kind: 'brevet',
          ask: [
            'Un sentier mesure 54 km. Un groupe de marcheurs en a parcouru 35 km.',
            '1) Décompose 35 et 54 en produits de facteurs premiers.',
            '2) La fraction parcourue est-elle irréductible ? Justifie.',
            '3) Après 4 km de plus, la nouvelle fraction est-elle irréductible ?',
          ],
          lines: [
            '1) $35 = 5 \\times 7$ et $54 = 2 \\times 3 \\times 3 \\times 3$',
            '2) Aucun facteur premier commun : $\\dfrac{35}{54}$ est irréductible.',
            '3) $\\dfrac{39}{54} = \\dfrac{13}{18}$ : 3 est un facteur commun.',
            'Après 39 km, la fraction parcourue n’est plus irréductible.',
          ],
        },
        {
          kind: 'trap',
          ask: '« 8 et 15 ne sont pas premiers, donc $\\dfrac{8}{15}$ se simplifie. »',
          why: [
            'Non : on ne demande pas des nombres premiers, mais aucun facteur commun.',
            '$8 = 2 \\times 2 \\times 2$ et $15 = 3 \\times 5$ : la fraction est irréductible.',
          ],
        },
        {
          kind: 'pick',
          ask: 'Quelle fraction est irréductible ?',
          options: ['$\\dfrac{16}{27}$', '$\\dfrac{12}{33}$', '$\\dfrac{35}{63}$', '$\\dfrac{34}{119}$'],
          correct: 0,
          wrong: {
            1: '12 et 33 se divisent tous les deux par 3.',
            2: '35 et 63 se divisent tous les deux par 7.',
            3: '34 et 119 se divisent tous les deux par 17.',
          },
          ok: '16 n’a que des facteurs 2, 27 n’a que des facteurs 3 : aucun facteur commun.',
        },
      ],
    },
    {
      id: 'diviser-par-le-pgcd',
      name: 'Par le PGCD',
      title: 'Diviser par le PGCD',
      cards: [
        {
          kind: 'rule',
          ask: 'Comment rendre une fraction irréductible en une seule étape ?',
          body: [
            'On calcule le PGCD du numérateur et du dénominateur.',
            'On divise les deux par ce PGCD : il ne reste aucun facteur commun.',
          ],
          formula: '$\\dfrac{64}{112} = \\dfrac{64 \\div 16}{112 \\div 16} = \\dfrac{4}{7}$',
        },
        {
          kind: 'brevet',
          ask: [
            'Un collège compte 333 élèves ; 259 mangent à la cantine.',
            '1) Calcule le PGCD de 333 et 259 avec l’algorithme d’Euclide.',
            '2) Donne la fraction des élèves qui mangent à la cantine, sous forme irréductible.',
            '3) Est-ce plus des trois quarts des élèves ? Justifie.',
          ],
          lines: [
            '1) $333 = 1 \\times 259 + 74$ ; $259 = 3 \\times 74 + 37$ ; $74 = 2 \\times 37 + 0$ : le PGCD est 37.',
            '2) $\\dfrac{259}{333} = \\dfrac{259 \\div 37}{333 \\div 37} = \\dfrac{7}{9}$',
            '3) $\\dfrac{7}{9} = \\dfrac{28}{36}$ et $\\dfrac{3}{4} = \\dfrac{27}{36}$',
            'Oui : plus des trois quarts des élèves mangent à la cantine.',
          ],
        },
        {
          kind: 'trap',
          ask: '« $\\dfrac{84}{140} = \\dfrac{21}{35}$, j’ai divisé par 4 : c’est fini. »',
          why: [
            'Non : 4 est un diviseur commun, mais pas le plus grand. 21 et 35 se divisent encore par 7.',
            'Le PGCD de 84 et 140 est 28 : $\\dfrac{84}{140} = \\dfrac{3}{5}$.',
          ],
        },
        {
          kind: 'type',
          ask: [
            'On veut rendre $\\dfrac{54}{126}$ irréductible en une seule étape.',
            'Par quel nombre divise-t-on 54 et 126 ?',
          ],
          before: 'On divise par',
          answer: 18,
          wrong: [
            { is: 2, why: 'Après 2, il reste 27 sur 63 : deux nombres qui se divisent encore.' },
            { is: 6, why: 'Après 6, il reste 9 sur 21 : deux nombres qui se divisent encore par 3.' },
            { is: 9, why: 'Après 9, il reste 6 sur 14 : deux nombres pairs.' },
          ],
          miss: 'Pas encore. Cherche le plus grand nombre qui divise 54 et 126.',
          ok: 'C’est leur PGCD : après cette division, il ne reste aucun facteur commun.',
          done: '$\\dfrac{54}{126} = \\dfrac{3}{7}$',
        },
      ],
    },
    {
      id: 'resultat-irreductible',
      name: 'Résultat',
      title: 'Le résultat d’un calcul',
      cards: [
        {
          kind: 'rule',
          ask: 'Sous quelle forme donne-t-on le résultat d’un calcul de fractions ?',
          body: [
            'Sous forme irréductible : une fois le calcul fini, on cherche un facteur commun et on simplifie.',
            'Dans un produit, on peut barrer les facteurs communs avant de multiplier.',
          ],
          formula: '$\\dfrac{1}{10} + \\dfrac{1}{15} = \\dfrac{5}{30} = \\dfrac{1}{6}$',
        },
        {
          kind: 'brevet',
          ask: [
            'Dans un jardin de 360 m², $\\dfrac{2}{9}$ du terrain porte des fleurs et $\\dfrac{5}{18}$ des légumes.',
            '1) Quelle fraction du terrain est cultivée ? Donne-la sous forme irréductible.',
            '2) Calcule l’aire cultivée.',
            '3) Les $\\dfrac{3}{5}$ des légumes sont des tomates. Quelle fraction du terrain occupent-elles ?',
          ],
          lines: [
            '1) $\\dfrac{4}{18} + \\dfrac{5}{18} = \\dfrac{9}{18} = \\dfrac{1}{2}$',
            '2) $360 \\div 2 = 180$',
            '3) $\\dfrac{3}{5} \\times \\dfrac{5}{18} = \\dfrac{3}{18} = \\dfrac{1}{6}$',
            'L’aire cultivée est 180 m², et les tomates occupent un sixième du terrain.',
          ],
        },
        {
          kind: 'trap',
          ask: '« $\\dfrac{2}{5} + \\dfrac{1}{10} = \\dfrac{3}{15}$ »',
          why: [
            'Non : on n’ajoute pas les dénominateurs. On écrit d’abord les deux fractions en dixièmes.',
            '$\\dfrac{4}{10} + \\dfrac{1}{10} = \\dfrac{5}{10} = \\dfrac{1}{2}$',
          ],
        },
        {
          kind: 'type',
          ask: [
            'On calcule $\\dfrac{7}{12} - \\dfrac{1}{4}$ et on donne le résultat sous forme irréductible.',
            'Quel est son dénominateur ?',
          ],
          before: 'Le dénominateur est',
          answer: 3,
          wrong: [
            { is: 12, why: 'Le calcul en douzièmes est bon, mais le résultat se simplifie encore.' },
            { is: 6, why: 'Tu as simplifié par 2 : les deux nombres sont encore pairs.' },
            { is: 8, why: 'Tu as soustrait les dénominateurs. On garde le dénominateur commun.' },
          ],
          miss: 'Pas encore. Écris les deux fractions en douzièmes, soustrais, puis simplifie.',
          ok: 'Quatre douzièmes : on divise le haut et le bas par 4.',
          done: '$\\dfrac{7}{12} - \\dfrac{3}{12} = \\dfrac{4}{12} = \\dfrac{1}{3}$',
        },
      ],
    },
  ],
};
