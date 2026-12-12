/**
 * « Révision » of lesson `programmer-des-blocs-personnalises` — its OWN deck (features/revision/deck.js;
 * REVISION_PAGE.md §4): three stops, one per idea of the lesson, each in the same rhythm — the rule, a subject as on the
 * brevet, a trap, « à toi ». Hand-written: contexts and numbers of its own (a handball court, a garden's border of
 * bricks, a playground's sun — none is the world's, none the bank's, none a textbook's). On the brevet the sprite of
 * Scratch moves in « pas »: so does this deck. Every number is re-computed by `deck.test.js` of this folder.
 */
export const DECK = {
  stops: [
    {
      id: 'decoupe',
      name: 'Les morceaux',
      title: 'Découper un programme en sous-problèmes',
      cards: [
        {
          kind: 'rule',
          ask: 'Comment découper un long programme ?',
          body: [
            'Je coupe là où un travail finit : chaque morceau, un sous-problème, fait UN seul travail.',
            'Le programme principal appelle les morceaux par leur nom ; un morceau qui revient s’écrit une fois.',
          ],
          formula: '$\\text{appels} \\geq \\text{morceaux différents}$',
        },
        {
          kind: 'brevet',
          ask: [
            'Pour dessiner un terrain de handball, un script appelle : contour ; zone ; ligne médiane ; zone ; point ; point.',
            '1) Combien d’appels le programme principal contient-il ?',
            '2) Combien de blocs personnalisés différents faut-il définir ?',
            '3) Combien de fois la définition du bloc « zone » sert-elle ?',
          ],
          lines: [
            '1) $6$ appels',
            '2) contour, zone, ligne médiane, point : $4$ blocs',
            '3) $2$ fois : elle est écrite une fois et appelée deux fois',
            'Le programme principal se lit comme la liste des travaux.',
          ],
        },
        {
          kind: 'trap',
          ask: '« Je coupe tous les $5$ blocs : mes morceaux ont la même taille, c’est bien découpé. »',
          why: [
            'Non : un morceau peut alors finir un travail et en commencer un autre.',
            'On coupe là où un travail finit, quelle que soit la taille du morceau.',
          ],
        },
        {
          kind: 'type',
          ask: [
            'Un script appelle : arbre ; chemin ; arbre ; banc ; arbre ; chemin ; arbre.',
            'Combien de morceaux différents a-t-on écrits ?',
          ],
          before: 'morceaux :',
          answer: 3,
          wrong: [
            { is: 7, why: 'Tu as compté chaque appel : un morceau qui revient ne s’écrit qu’une fois.' },
            { is: 4, why: 'Tu as compté les appels de « arbre » : il y a aussi d’autres morceaux.' },
            { is: 2, why: 'Tu as oublié un nom de la liste.' },
          ],
          miss: 'Pas encore. Compte les noms différents de la liste.',
          ok: 'Arbre, chemin, banc : trois morceaux, sept appels.',
          done: '$3$ morceaux différents pour $7$ appels',
        },
      ],
    },
    {
      id: 'bloc',
      name: 'Le bloc',
      title: 'Définir un bloc personnalisé, avec une entrée',
      cards: [
        {
          kind: 'rule',
          ask: 'Comment fabriquer un bloc personnalisé ?',
          body: [
            'Je mets ses blocs sous le chapeau « définir » : il est écrit une fois, puis appelé par son nom.',
            'Le nombre qui change d’un appel à l’autre devient une entrée : chaque appel choisit sa valeur.',
          ],
          formula: '$\\text{triangle}(40) : 3 \\times 40 = 120 \\text{ pas}$',
        },
        {
          kind: 'brevet',
          ask: [
            'Le bloc « brique (long) » : stylo en position d’écriture ; répéter 2 fois [avancer de long ; tourner de 90° ; avancer de 15 ; tourner de 90°] ; relever le stylo.',
            '1) Combien de pas le lutin parcourt-il pour l’appel brique (45) ?',
            '2) Et pour brique (70) ?',
            '3) Quel appel donne un tour de $250$ pas ?',
          ],
          lines: [
            '1) $2 \\times (45 + 15) = 120$ pas',
            '2) $2 \\times (70 + 15) = 170$ pas',
            '3) $250 \\div 2 - 15 = 110$ : brique (110)',
            'Un seul bloc, et chaque appel choisit la longueur de sa brique.',
          ],
        },
        {
          kind: 'trap',
          ask: '« Mon bloc « brique » finit sans relever le stylo : ce n’est pas grave. »',
          why: [
            'Si : le trajet jusqu’à la brique suivante sera dessiné.',
            'Un bloc se termine comme il a commencé : le stylo relevé.',
          ],
        },
        {
          kind: 'type',
          ask: [
            'Le bloc « carré (côté) » peint les quatre côtés d’un carré.',
            'Combien de pas pour l’appel carré (35) ?',
          ],
          before: 'pas :',
          answer: 140,
          wrong: [
            { is: 70, why: 'Tu as compté deux côtés : le carré en a quatre.' },
            { is: 1225, why: 'Tu as calculé l’aire : le lutin parcourt le tour du carré.' },
            { is: 39, why: 'Tu as ajouté le nombre de côtés à la longueur d’un côté.' },
          ],
          miss: 'Pas encore. L’appel donne le côté : combien de côtés le lutin parcourt-il ?',
          ok: 'Quatre côtés de 35 pas.',
          done: '$4 \\times 35 = 140$ pas',
        },
      ],
    },
    {
      id: 'boucle',
      name: 'La boucle',
      title: 'Répéter un motif : frise et rosace',
      cards: [
        {
          kind: 'rule',
          ask: 'Comment répéter un motif ?',
          body: [
            'La boucle « répéter n fois » contient le motif ET le déplacement vers le suivant.',
            'Frise : n fois l’avancée égale la longueur. Rosace : n fois l’angle égale un tour.',
          ],
          formula: '$n \\times a = L \\qquad n \\times \\alpha = 360^\\circ$',
        },
        {
          kind: 'brevet',
          ask: [
            'Un soleil de cour de récréation : répéter n fois [rayon ; tourner de 22,5°].',
            '1) Combien de rayons pour un tour complet ?',
            '2) Une frise de briques avance de $60$ pas à chaque motif : combien de motifs sur $420$ pas ?',
            '3) Où faut-il placer « avancer de 60 » ?',
          ],
          lines: [
            '1) $360 \\div 22{,}5 = 16$ rayons',
            '2) $420 \\div 60 = 7$ motifs',
            '3) Dans la boucle, après le motif',
            'Le soleil a 16 rayons ; la frise compte 7 briques.',
          ],
        },
        {
          kind: 'trap',
          ask: '« J’ai mis « avancer de 60 » juste après la boucle : le lutin dessinera la frise. »',
          why: [
            'Non : tous les motifs sont dessinés au même endroit, puis le lutin avance une seule fois.',
            'L’avancée doit être dans la boucle, avec le motif.',
          ],
        },
        {
          kind: 'pick',
          ask: 'Pour une rosace de $9$ motifs, le lutin tourne après chaque motif de…',
          options: ['$40^\\circ$', '$9^\\circ$', '$140^\\circ$', '$3\\,240^\\circ$'],
          correct: 0,
          wrong: {
            1: 'Le nombre de motifs n’est pas l’angle de la rotation.',
            2: 'C’est l’angle d’un coin de la figure, pas la rotation du lutin.',
            3: 'Tu as multiplié : neuf rotations égales font un seul tour.',
          },
          ok: 'Neuf rotations égales font $360^\\circ$ : $360 \\div 9 = 40$.',
        },
      ],
    },
  ],
};
