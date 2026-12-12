/**
 * « Révision » of lesson `triangles-semblables` — its OWN deck (features/revision/deck.js; REVISION_PAGE.md §4): three
 * stops — one per key of the lesson (`world/keys.js › K`), then their use to calculate a length —, each in the same rhythm — the rule, a subject as on the
 * brevet, a trap, « à toi ». Hand-written: contexts and numbers of its own (a print shop's logo, a carpenter's roof
 * truss — neither is the world's giant game, none a textbook's). Every number is re-computed by `deck.test.js`.
 */
export const DECK = {
  stops: [
    {
      id: 'cotes-proportionnels',
      name: 'Côtés',
      title: 'Des triangles semblables : leurs côtés',
      cards: [
        {
          kind: 'rule',
          ask: 'Quand deux triangles sont-ils semblables par leurs côtés ?',
          body: [
            'On range les côtés de chaque triangle du plus petit au plus grand.',
            'Si les trois quotients des côtés de même rang sont égaux, les triangles sont semblables ; ce quotient est le coefficient $k$.',
          ],
          formula: '$\\dfrac{10}{4} = \\dfrac{15}{6} = \\dfrac{17{,}5}{7} = 2{,}5$',
        },
        {
          kind: 'brevet',
          ask: [
            'Un imprimeur agrandit un logo triangulaire de côtés 7 cm, 4 cm et 9 cm. Le logo agrandi mesure 24,5 cm, 31,5 cm et 14 cm.',
            '1) Range les côtés de chaque triangle.',
            '2) Calcule les quotients des côtés de même rang.',
            '3) Les deux logos sont-ils semblables ? Justifie.',
          ],
          lines: [
            '1) 4 cm ; 7 cm ; 9 cm et 14 cm ; 24,5 cm ; 31,5 cm.',
            '2) $\\dfrac{14}{4} = 3{,}5$ ; $\\dfrac{24{,}5}{7} = 3{,}5$ ; $\\dfrac{31{,}5}{9} = 3{,}5$',
            '3) Les trois quotients sont égaux.',
            'Les deux logos sont semblables : un agrandissement de coefficient 3,5.',
          ],
        },
        {
          kind: 'trap',
          ask: '« Les triangles de côtés 5 ; 6 ; 8 et 7 ; 8 ; 10 sont semblables : on a ajouté 2 cm à chaque côté. »',
          why: [
            'Non : ajouter la même longueur ne garde pas la forme.',
            '$\\dfrac{7}{5} = 1{,}4$ mais $\\dfrac{10}{8} = 1{,}25$ : les quotients ne sont pas égaux.',
          ],
        },
        {
          kind: 'type',
          ask: [
            'Un triangle de côtés 6 cm, 10 cm et 12 cm est semblable à un triangle dont le plus petit côté mesure 9 cm.',
            'Combien mesure le plus grand côté de ce triangle ?',
          ],
          before: 'Le plus grand côté mesure',
          answer: 18,
          wrong: [
            { is: 15, why: '15 cm est homologue du côté de 10 cm, le côté moyen.' },
            { is: 21, why: 'Tu as ajouté 9 au plus grand côté : on multiplie par le coefficient.' },
            { is: 8, why: 'Le coefficient est retourné : le triangle cherché est plus grand.' },
          ],
          miss: 'Pas encore. Calcule d’abord le coefficient avec les deux plus petits côtés.',
          ok: '$k = 9 \\div 6 = 1{,}5$ et $12 \\times 1{,}5 = 18$.',
          done: '$12 \\times 1{,}5 = 18$',
        },
      ],
    },
    {
      id: 'angles-egaux',
      name: 'Angles',
      title: 'Des triangles semblables : leurs angles',
      cards: [
        {
          kind: 'rule',
          ask: 'Quand deux triangles sont-ils semblables par leurs angles ?',
          body: [
            'Si deux angles d’un triangle sont égaux à deux angles d’un autre, les triangles sont semblables.',
            'Le troisième angle est égal aussi : la somme des angles d’un triangle vaut $180^\\circ$.',
          ],
          formula: '$180^\\circ - 52^\\circ - 73^\\circ = 55^\\circ$',
        },
        {
          kind: 'brevet',
          ask: [
            'Un menuisier taille deux fermes de toit triangulaires $ABC$ et $EFG$. $\\widehat{A} = 38^\\circ$, $\\widehat{B} = 64^\\circ$, $\\widehat{E} = 78^\\circ$ et $\\widehat{F} = 38^\\circ$.',
            '1) Calcule $\\widehat{C}$.',
            '2) Les deux fermes sont-elles semblables ? Justifie.',
            '3) Quel sommet de $EFG$ est homologue de $C$ ?',
          ],
          lines: [
            '1) $\\widehat{C} = 180^\\circ - 38^\\circ - 64^\\circ = 78^\\circ$',
            '2) $\\widehat{A} = \\widehat{F}$ et $\\widehat{C} = \\widehat{E}$ : deux angles égaux.',
            '3) $\\widehat{C} = \\widehat{E}$ : le sommet homologue de $C$ est $E$.',
            'Les deux fermes sont semblables.',
          ],
        },
        {
          kind: 'trap',
          ask: '« Deux triangles ont chacun un angle de $50^\\circ$ : ils sont semblables. »',
          why: [
            'Non : un seul angle égal ne suffit pas.',
            'Des angles de $50^\\circ$ et $60^\\circ$, puis de $50^\\circ$ et $90^\\circ$ : leurs troisièmes angles diffèrent.',
          ],
        },
        {
          kind: 'pick',
          ask: 'Un triangle a des angles de $35^\\circ$ et $95^\\circ$. Quel triangle lui est semblable ?',
          options: [
            'Un triangle d’angles $50^\\circ$ et $95^\\circ$',
            'Un triangle d’angles $35^\\circ$ et $85^\\circ$',
            'Un triangle d’angles $70^\\circ$ et $190^\\circ$',
          ],
          correct: 0,
          wrong: {
            1: 'Son troisième angle mesure $60^\\circ$ : il n’a qu’un angle commun avec le premier.',
            2: 'Les angles ont été doublés : ils dépassent $180^\\circ$, ce n’est pas un triangle.',
          },
          ok: 'Le troisième angle du premier est $180^\\circ - 35^\\circ - 95^\\circ = 50^\\circ$.',
        },
      ],
    },
    {
      id: 'calculer-une-longueur',
      name: 'Longueurs',
      title: 'Des triangles semblables : calculer une longueur',
      cards: [
        {
          kind: 'rule',
          ask: 'Deux triangles sont semblables : comment calculer une longueur ?',
          body: [
            'Les angles égaux donnent les sommets homologues, puis les côtés homologues, en face d’eux.',
            'Deux côtés homologues connus donnent le coefficient $k$ ; chaque côté vaut $k$ fois son homologue.',
          ],
          formula: '$\\dfrac{ST}{PQ} = \\dfrac{TU}{QR} = \\dfrac{SU}{PR} = k$',
        },
        {
          kind: 'brevet',
          ask: [
            'Deux équerres de bois $PQR$ et $STU$ sont dessinées sans respecter l’échelle. $\\widehat{P} = \\widehat{S}$ et $\\widehat{Q} = \\widehat{T}$. $PQ = 5$ cm, $QR = 8$ cm, $PR = 6$ cm et $ST = 11$ cm.',
            '1) Quel côté de $STU$ est homologue de $[QR]$ ?',
            '2) Calcule le coefficient $k$ qui transforme $PQR$ en $STU$.',
            '3) Calcule $TU$ et $SU$.',
          ],
          lines: [
            '1) $Q$ et $T$ sont homologues, $R$ et $U$ aussi : $[TU]$ est homologue de $[QR]$.',
            '2) $k = \\dfrac{ST}{PQ} = \\dfrac{11}{5} = 2{,}2$',
            '3) $TU = 2{,}2 \\times 8 = 17{,}6$ cm et $SU = 2{,}2 \\times 6 = 13{,}2$ cm.',
            'Chaque côté de $STU$ vaut 2,2 fois son homologue.',
          ],
        },
        {
          kind: 'trap',
          ask: '« De $PQ = 5$ cm à $ST = 11$ cm, on a ajouté 6 cm : alors $TU = 8 + 6 = 14$ cm. »',
          why: [
            'Non : des triangles semblables ont des côtés multipliés par le même $k$.',
            'Ajouter la même longueur à chaque côté change la forme.',
          ],
        },
        {
          kind: 'type',
          ask: [
            'Deux triangles semblables : le petit a des côtés de 5 cm, 9 cm et 12 cm ; dans le grand, le côté homologue de celui de 5 cm mesure 9 cm.',
            'Combien mesure le côté homologue de celui de 12 cm ?',
          ],
          before: 'Ce côté mesure',
          answer: 21.6,
          wrong: [
            { is: 16.2, why: '16,2 cm est homologue du côté de 9 cm, le côté moyen.' },
            { is: 16, why: 'Tu as ajouté 4 cm : on multiplie par le coefficient.' },
          ],
          miss: 'Pas encore. Calcule d’abord le coefficient avec les deux côtés homologues connus.',
          ok: '$k = 9 \\div 5 = 1{,}8$ et $12 \\times 1{,}8 = 21{,}6$.',
          done: '$12 \\times 1{,}8 = 21{,}6$',
        },
      ],
    },
  ],
};
