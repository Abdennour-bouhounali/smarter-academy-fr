/**
 * « Révision » of lesson `se-reperer-sur-une-sphere` — its OWN deck (features/revision/deck.js; REVISION_PAGE.md §4):
 * three stops, one per idea of the lesson, each in the same rhythm — the rule, a subject as on the brevet, a trap, « à
 * toi ». Hand-written: contexts and numbers of its own (a beach ball, a weather balloon, a lighthouse, a cargo ship, an
 * island — none is the world's, none the bank's, none a textbook's, coordinates of no real place). Every number is
 * re-computed by `deck.test.js` of this folder.
 */
export const DECK = {
  stops: [
    {
      id: 'grand',
      name: 'Grands cercles',
      title: 'Un grand cercle a le centre et le rayon de la sphère',
      cards: [
        {
          kind: 'rule',
          ask: 'Quand un cercle tracé sur une sphère est-il un grand cercle ?',
          body: [
            'Quand il a le même centre que la sphère : il a alors aussi son rayon.',
            'L’équateur et les méridiens en sont ; les autres parallèles sont des petits cercles.',
          ],
          formula: '$\\text{grand cercle : centre } O,\\ \\text{rayon } R$',
        },
        {
          kind: 'brevet',
          ask: [
            'Un ballon de plage de centre $O$ a un rayon de $23$ cm. On trace sur lui l’équateur, un méridien et un cercle dont le centre est à $12$ cm de $O$.',
            '1) Quels cercles tracés sont des grands cercles ?',
            '2) Quel est le rayon de ces grands cercles ?',
            '3) Une fourmi va d’un point à un autre du ballon : quel chemin est le plus court ?',
          ],
          lines: [
            '1) L’équateur et le méridien : leur centre est $O$',
            '2) $23$ cm, le rayon du ballon',
            '3) L’arc du grand cercle qui passe par les deux points',
            'Le troisième cercle, dont le centre n’est pas O, est un petit cercle.',
          ],
        },
        {
          kind: 'trap',
          ask: '« Le parallèle $70^\\circ$ N fait le tour de la Terre : c’est un grand cercle. »',
          why: [
            'Non : son centre est sur l’axe des pôles, loin au-dessus du centre de la Terre.',
            'Faire le tour ne suffit pas : seul un cercle de centre $O$ est un grand cercle.',
          ],
        },
        {
          kind: 'type',
          ask: [
            'Un ballon-sonde est une sphère de $3{,}4$ m de diamètre.',
            'Quel est le rayon d’un de ses grands cercles, en m ?',
          ],
          before: 'rayon :',
          answer: 1.7,
          wrong: [
            { is: 3.4, why: 'Tu as pris le diamètre : le rayon en est la moitié.' },
            { is: 6.8, why: 'Tu as doublé : le rayon est la moitié du diamètre.' },
          ],
          miss: 'Pas encore. Un grand cercle a le rayon de la sphère.',
          ok: 'Le rayon d’un grand cercle est celui de la sphère.',
          done: '$3{,}4 \\div 2 = 1{,}7$ m',
        },
      ],
    },
    {
      id: 'coord',
      name: 'Les coordonnées',
      title: 'La latitude, puis la longitude',
      cards: [
        {
          kind: 'rule',
          ask: 'Comment repère-t-on un point de la Terre ?',
          body: [
            'Sa latitude : de $0^\\circ$ à $90^\\circ$ depuis l’équateur, N ou S.',
            'Sa longitude : de $0^\\circ$ à $180^\\circ$ depuis le méridien de Greenwich, E ou O.',
          ],
          formula: '$(\\text{latitude} ; \\text{longitude})$',
        },
        {
          kind: 'brevet',
          ask: [
            'Un phare est $38^\\circ$ au sud de l’équateur, le long de son méridien ; ce méridien coupe l’équateur $143^\\circ$ à l’ouest de Greenwich.',
            '1) Quelle est la latitude du phare ?',
            '2) Quelle est sa longitude ?',
            '3) Écris ses coordonnées géographiques.',
          ],
          lines: [
            '1) $38^\\circ$ S',
            '2) $143^\\circ$ O',
            '3) $(38^\\circ\\,\\text{S} ; 143^\\circ\\,\\text{O})$',
            'Le phare est dans l’hémisphère sud, à l’ouest de Greenwich.',
          ],
        },
        {
          kind: 'trap',
          ask: '« Le phare est à $(143^\\circ\\,\\text{O} ; 38^\\circ\\,\\text{S})$. »',
          why: [
            'Non : la latitude s’écrit en premier.',
            'Une latitude ne dépasse pas $90^\\circ$ : $143^\\circ$ ne peut être qu’une longitude.',
          ],
        },
        {
          kind: 'type',
          ask: [
            'Un point est à $(57^\\circ\\,\\text{N} ; 8^\\circ\\,\\text{E})$.',
            'De combien de degrés est-il du pôle Nord, le long de son méridien ?',
          ],
          before: 'angle :',
          answer: 33,
          wrong: [
            { is: 57, why: 'Ce sont les degrés depuis l’équateur, pas depuis le pôle.' },
            { is: 147, why: 'Tu as ajouté : du pôle à l’équateur, il n’y a que $90^\\circ$.' },
            { is: 49, why: 'Tu as utilisé la longitude : elle ne dit rien de la distance au pôle.' },
          ],
          miss: 'Pas encore. Du pôle Nord à l’équateur, combien de degrés ?',
          ok: 'Du pôle à l’équateur, $90^\\circ$ ; le point en a déjà parcouru sa latitude.',
          done: '$90 - 57 = 33^\\circ$',
        },
      ],
    },
    {
      id: 'placer',
      name: 'Le croisement',
      title: 'Placer un point : un parallèle et un méridien',
      cards: [
        {
          kind: 'rule',
          ask: 'Comment place-t-on un point de coordonnées données ?',
          body: [
            'On prend le parallèle de sa latitude et le méridien de sa longitude.',
            'Le point est à leur croisement. Les longitudes E et O se rejoignent à $180^\\circ$.',
          ],
          formula: '$M = \\text{parallèle} \\cap \\text{méridien}$',
        },
        {
          kind: 'brevet',
          ask: [
            'Un cargo part du point $P(24^\\circ\\,\\text{N} ; 67^\\circ\\,\\text{E})$ et suit le parallèle de $P$ vers l’ouest jusqu’au point $Q$, de longitude $29^\\circ$ O.',
            '1) Sur quel parallèle est $Q$ ?',
            '2) Écris les coordonnées de $Q$.',
            '3) De combien de degrés de longitude le cargo a-t-il tourné ?',
          ],
          lines: [
            '1) Le parallèle $24^\\circ$ N, celui de $P$',
            '2) $Q(24^\\circ\\,\\text{N} ; 29^\\circ\\,\\text{O})$',
            '3) $67 + 29 = 96^\\circ$, en passant par Greenwich',
            'Le cargo a tourné de 96 degrés de longitude.',
          ],
        },
        {
          kind: 'trap',
          ask: '« Une île à $172^\\circ$ E, une autre à $175^\\circ$ O : $175 - 172 = 3^\\circ$ de longitude les séparent. »',
          why: [
            'Non : l’une est E, l’autre O, on ne retranche pas.',
            'Par le méridien $180^\\circ$ : $(180 - 172) + (180 - 175) = 13^\\circ$.',
          ],
        },
        {
          kind: 'pick',
          ask: 'Pour placer le point $(46^\\circ\\,\\text{S} ; 118^\\circ\\,\\text{E})$, on croise…',
          options: [
            'le parallèle $46^\\circ$ S et le méridien $118^\\circ$ E',
            'le parallèle $46^\\circ$ N et le méridien $118^\\circ$ E',
            'le parallèle $118^\\circ$ E et le méridien $46^\\circ$ S',
            'le parallèle $46^\\circ$ S et le méridien $118^\\circ$ O',
          ],
          correct: 0,
          wrong: {
            1: 'Ce parallèle est au nord de l’équateur : la lettre ne colle pas.',
            2: 'Un parallèle ne dépasse pas $90^\\circ$ : les deux nombres sont échangés.',
            3: 'Ce méridien est à l’ouest de Greenwich : la lettre ne colle pas.',
          },
          ok: 'La latitude donne le parallèle, la longitude le méridien, chacun avec sa lettre.',
        },
      ],
    },
  ],
};
