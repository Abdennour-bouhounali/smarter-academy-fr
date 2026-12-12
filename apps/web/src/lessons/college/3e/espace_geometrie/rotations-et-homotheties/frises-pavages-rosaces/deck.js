/**
 * « Révision » of lesson `frises-pavages-rosaces` — its OWN deck (features/revision/deck.js; REVISION_PAGE.md §4):
 * three stops, one per idea of the lesson, each in the same rhythm — the rule, a subject as on the brevet, a trap,
 * « à toi ». Hand-written: contexts and numbers of its own (a wallpaper, a hubcap, a propeller, a drawing software —
 * none is the world's, none the bank's, none a textbook's). Every number is re-computed by `deck.test.js` of this folder.
 */
export const DECK = {
  stops: [
    {
      id: 'reconnaitre',
      name: 'Transformations',
      title: 'Reconnaître une transformation',
      cards: [
        {
          kind: 'rule',
          ask: 'Comment reconnaître la transformation qui amène un motif sur un autre ?',
          body: [
            'Je regarde comment un calque posé sur le premier motif doit bouger pour couvrir le second.',
            'Glisser : translation. Retourner : symétrie axiale. Demi-tour : symétrie centrale. Tourner : rotation. Agrandir : homothétie.',
          ],
          formula: '$\\text{glisser} \\cdot \\text{retourner} \\cdot \\text{tourner} \\cdot \\text{agrandir}$',
        },
        {
          kind: 'brevet',
          ask: [
            'Sur un papier peint, le motif $M_1$ est répété vers la droite tous les $35$ cm, dans le même sens : $M_2$, $M_3$, $M_4$… Sous cette bande, chaque motif est retourné comme dans un miroir posé sur la ligne entre les deux bandes.',
            '1) Quelle transformation envoie $M_1$ sur $M_2$ ?',
            '2) Quelle transformation envoie $M_1$ sur $M_4$ ?',
            '3) Quelle transformation envoie $M_1$ sur le motif juste en dessous de lui ?',
          ],
          lines: [
            '1) Même sens, décalé : la translation de $35$ cm vers la droite',
            '2) trois pas : $3 \\times 35 = 105$, la translation de $105$ cm vers la droite',
            '3) retourné : la symétrie d’axe la ligne entre les deux bandes',
            'Le papier peint répète son motif en glissant et en le retournant : c’est un pavage.',
          ],
        },
        {
          kind: 'trap',
          ask: '« Deux motifs voisins, l’un à côté de l’autre : c’est forcément une translation. »',
          why: [
            'Non : un motif retourné peut aussi être juste à côté.',
            'Regarde de quel côté il pointe : même sens, il a glissé ; sens inversé, il a été retourné.',
          ],
        },
        {
          kind: 'pick',
          ask: 'Un motif et son image après un demi-tour autour d’un point. La transformation :',
          options: ['une symétrie centrale', 'une symétrie axiale', 'une translation', 'une homothétie'],
          correct: 0,
          wrong: {
            1: 'Une symétrie axiale retourne autour d’une droite, pas autour d’un point.',
            2: 'Une translation fait glisser sans tourner.',
            3: 'Une homothétie change la taille ; un demi-tour la garde.',
          },
          ok: 'Un demi-tour autour d’un point : une symétrie centrale, la rotation de $180^\\circ$.',
        },
      ],
    },
    {
      id: 'rosace',
      name: 'Une rosace',
      title: 'Décrire une rosace',
      cards: [
        {
          kind: 'rule',
          ask: 'Comment décrire une rosace ?',
          body: [
            'Une rosace de $n$ motifs identiques autour de $O$ : un motif et ses images par les rotations de centre $O$ et d’angle $360^\\circ \\div n$.',
            'Motif symétrique : $n$ axes de symétrie. Motif non symétrique : aucun.',
          ],
          formula: '$\\alpha = 360^\\circ \\div n$',
        },
        {
          kind: 'brevet',
          ask: [
            'Un enjoliveur de roue a $30$ branches identiques et symétriques, régulièrement réparties autour de son centre $O$.',
            '1) Quel est le plus petit angle dont il retombe sur lui-même en tournant autour de $O$ ?',
            '2) Combien a-t-il d’axes de symétrie ?',
            '3) Tourné de $132^\\circ$ autour de $O$, retombe-t-il sur lui-même ?',
          ],
          lines: [
            '1) $360 \\div 30 = 12$ : $12^\\circ$',
            '2) les branches sont symétriques : $30$ axes',
            '3) $132 \\div 12 = 11$ : onze pas, il retombe sur lui-même',
            'L’enjoliveur est une rosace d’angle $12^\\circ$ avec $30$ axes de symétrie.',
          ],
        },
        {
          kind: 'trap',
          ask: '« Une hélice à $3$ pales retombe sur elle-même tous les $120^\\circ$ : elle a donc $3$ axes de symétrie. »',
          why: [
            'Non : ses pales ne sont pas symétriques.',
            'Pliée sur une pale, l’hélice ne retombe pas sur elle-même : aucun axe.',
          ],
        },
        {
          kind: 'type',
          ask: ['Une rosace a $40$ motifs identiques autour de son centre.', 'Quel est son angle ?'],
          before: 'angle en degrés :',
          answer: 9,
          wrong: [
            { is: 40, why: 'C’est le nombre de motifs, pas l’angle.' },
            { is: 4.5, why: 'C’est la moitié de l’écart entre deux motifs voisins.' },
          ],
          miss: 'Pas encore. Les motifs font un tour complet.',
          ok: 'Les quarante écarts font un tour complet.',
          done: '$360 \\div 40 = 9$ : $9^\\circ$',
        },
      ],
    },
    {
      id: 'construire',
      name: 'Construire',
      title: 'Construire par rotations',
      cards: [
        {
          kind: 'rule',
          ask: 'Comment construire une rosace de $n$ motifs ?',
          body: [
            'Je place le centre $O$, puis je tourne le motif de $360^\\circ \\div n$ autour de $O$, $n - 1$ fois.',
            'Elle ne se ferme que si $n \\times \\alpha = 360^\\circ$. Deux rotations de même centre : les angles s’ajoutent.',
          ],
          formula: '$n \\times \\alpha = 360^\\circ$',
        },
        {
          kind: 'brevet',
          ask: [
            'Sur un logiciel de géométrie, Inès trace un triangle $T_1$, puis le fait tourner autour d’un point $O$ de $30^\\circ$, encore et encore, dans le même sens.',
            '1) Combien de triangles quand la figure se ferme ?',
            '2) Combien de rotations a-t-elle faites ?',
            '3) Quel est l’angle de la rotation de centre $O$ qui envoie $T_1$ sur $T_6$ ?',
          ],
          lines: [
            '1) $360 \\div 30 = 12$ : $12$ triangles',
            '2) le premier est tracé : $12 - 1 = 11$ rotations',
            '3) cinq pas : $5 \\times 30 = 150$ : $150^\\circ$',
            'La figure d’Inès est une rosace de $12$ triangles d’angle $30^\\circ$.',
          ],
        },
        {
          kind: 'trap',
          ask: '« Pour une rosace de $8$ motifs, je tourne le motif de $8^\\circ$ à chaque fois. »',
          why: [
            'Non : huit pas de $8^\\circ$ ne font que $64^\\circ$.',
            'L’angle partage le tour complet : $360 \\div 8 = 45^\\circ$.',
          ],
        },
        {
          kind: 'type',
          ask: [
            'Une rosace a $18$ pétales numérotés dans le sens inverse des aiguilles d’une montre.',
            'La rotation de centre $O$ et d’angle $100^\\circ$ envoie le pétale $1$ sur le pétale numéro…',
          ],
          before: 'pétale numéro :',
          answer: 6,
          wrong: [
            { is: 5, why: 'Le pétale $5$ est à quatre pas du pétale $1$.' },
            { is: 7, why: 'Le pétale $7$ est à six pas du pétale $1$.' },
          ],
          miss: 'Pas encore. Compte les pas de $20^\\circ$ depuis le pétale $1$.',
          ok: 'Les angles s’ajoutent : cinq pas de $20^\\circ$.',
          done: '$100 \\div 20 = 5$ pas : le pétale $6$',
        },
      ],
    },
  ],
};
