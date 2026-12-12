/**
 * « Révision » of lesson `cosinus-sinus-tangente` — its OWN deck (features/revision/deck.js; REVISION_PAGE.md §4): four
 * stops, one per idea of the lesson, each in the same rhythm — the rule, a subject as on the brevet, a trap, « à toi ».
 * Hand-written: contexts and numbers of its own (a shelf's bracket, a tablet stand, a solar panel, a garage's ramp —
 * none is the world's, none the bank's, none a textbook's). Every number is re-computed by `deck.test.js` of this
 * folder.
 */
export const DECK = {
  stops: [
    {
      id: 'cotes',
      name: 'Les côtés',
      title: 'Hypoténuse, côté adjacent, côté opposé',
      cards: [
        {
          kind: 'rule',
          ask: 'Comment nommer les côtés d’un triangle rectangle pour un angle aigu ?',
          body: [
            'L’hypoténuse est en face de l’angle droit : c’est le plus long côté.',
            'Le côté adjacent touche l’angle regardé ; le côté opposé est en face de lui.',
          ],
          formula:
            '$[AC] : \\text{hypoténuse} \\quad [AB] : \\text{adjacent à } \\widehat{BAC} \\quad [BC] : \\text{opposé}$',
        },
        {
          kind: 'brevet',
          ask: [
            'L’équerre d’une étagère est un triangle $EFG$ rectangle en $F$ : $EF = 33$ cm le long du mur, $FG = 56$ cm sous la tablette.',
            '1) Nomme l’hypoténuse et calcule sa longueur.',
            '2) Pour l’angle $\\widehat{FEG}$, nomme le côté adjacent et le côté opposé.',
            '3) Même question pour l’angle $\\widehat{FGE}$.',
          ],
          lines: [
            '1) $[EG]$, en face de l’angle droit : $EG^2 = 33^2 + 56^2 = 4\\,225$, donc $EG = 65$ cm',
            '2) Pour $\\widehat{FEG}$ : adjacent $[EF]$, opposé $[FG]$',
            '3) Pour $\\widehat{FGE}$ : adjacent $[FG]$, opposé $[EF]$',
            'L’hypoténuse ne change pas ; l’adjacent et l’opposé échangent leurs rôles avec l’angle.',
          ],
        },
        {
          kind: 'trap',
          ask: '« Pour $\\widehat{FGE}$, le côté adjacent est $[EF]$, comme pour $\\widehat{FEG}$. »',
          why: [
            'Non : $[EF]$ ne touche pas le sommet $G$, il est en face de lui.',
            'Pour $\\widehat{FGE}$, le côté adjacent est $[FG]$.',
          ],
        },
        {
          kind: 'pick',
          ask: 'Le triangle $RST$ est rectangle en $S$. Le côté adjacent à l’angle $\\widehat{RTS}$ est…',
          options: ['$[ST]$', '$[RS]$', '$[RT]$'],
          correct: 0,
          wrong: {
            1: '$[RS]$ ne touche pas le sommet $T$ : c’est le côté opposé.',
            2: '$[RT]$ est en face de l’angle droit : c’est l’hypoténuse.',
          },
          ok: '$[ST]$ touche $T$ et n’est pas l’hypoténuse.',
        },
      ],
    },
    {
      id: 'rapports',
      name: 'Les quotients',
      title: 'Cosinus, sinus, tangente',
      cards: [
        {
          kind: 'rule',
          ask: 'Que sont le cosinus, le sinus et la tangente d’un angle aigu ?',
          body: [
            'Trois quotients de côtés du triangle rectangle, qui ne dépendent que de l’angle.',
            'Le cosinus et le sinus sont toujours entre 0 et 1.',
          ],
          formula:
            '$\\cos = \\dfrac{\\text{adj.}}{\\text{hyp.}} \\quad \\sin = \\dfrac{\\text{opp.}}{\\text{hyp.}} \\quad \\tan = \\dfrac{\\text{opp.}}{\\text{adj.}}$',
        },
        {
          kind: 'brevet',
          ask: [
            'Un support de tablette est un triangle $KLM$ rectangle en $L$ : $KL = 12$ cm sur la table, $LM = 5$ cm, $KM = 13$ cm.',
            '1) Pour l’angle $\\widehat{LKM}$, écris le cosinus, le sinus et la tangente.',
            '2) Donne leurs valeurs, arrondies au millième.',
            '3) Lequel peut dépasser 1 ?',
          ],
          lines: [
            '1) $\\cos \\widehat{LKM} = \\dfrac{KL}{KM}$, $\\sin \\widehat{LKM} = \\dfrac{LM}{KM}$, $\\tan \\widehat{LKM} = \\dfrac{LM}{KL}$',
            '2) $\\dfrac{12}{13} \\approx 0{,}923$ ; $\\dfrac{5}{13} \\approx 0{,}385$ ; $\\dfrac{5}{12} \\approx 0{,}417$',
            '3) Seule la tangente : ses deux côtés sont ceux de l’angle droit',
            'Le cosinus et le sinus ont l’hypoténuse en bas : ils restent plus petits que 1.',
          ],
        },
        {
          kind: 'trap',
          ask: '« $\\sin \\widehat{LKM} = \\dfrac{13}{5}$. »',
          why: [
            'Non : ce quotient vaut plus de 1, et un sinus ne dépasse jamais 1.',
            'L’hypoténuse va en bas : $\\sin \\widehat{LKM} = \\dfrac{5}{13}$.',
          ],
        },
        {
          kind: 'type',
          ask: [
            'Un triangle $ABC$ est rectangle en $B$ : $BC = 9$, $AB = 12$, $AC = 15$.',
            'Combien vaut $\\sin \\widehat{BAC}$ ?',
          ],
          before: '$\\sin \\widehat{BAC} =$',
          answer: 0.6,
          wrong: [
            { is: 0.8, why: 'Tu as pris le côté qui touche l’angle : c’est le cosinus.' },
            { is: 0.75, why: 'Tu as divisé par le côté adjacent : c’est la tangente.' },
            { is: 1.25, why: 'Plus grand que 1 : l’hypoténuse doit aller en bas.' },
          ],
          miss: 'Pas encore. Le sinus : le côté opposé sur l’hypoténuse.',
          ok: 'Opposé sur hypoténuse.',
          done: '$\\sin \\widehat{BAC} = \\dfrac{BC}{AC} = \\dfrac{9}{15} = 0{,}6$',
        },
      ],
    },
    {
      id: 'choisir',
      name: 'Le choix',
      title: 'Choisir le bon quotient',
      cards: [
        {
          kind: 'rule',
          ask: 'Comment choisir entre le cosinus, le sinus et la tangente ?',
          body: [
            'Je nomme, pour l’angle donné, le côté connu et le côté cherché.',
            'Le quotient qui contient ces deux côtés est le bon ; le troisième côté reste de côté.',
          ],
          formula: '$\\text{connu} + \\text{cherché} \\;\\longrightarrow\\; \\text{le quotient qui les contient}$',
        },
        {
          kind: 'brevet',
          ask: [
            'Un panneau solaire de 150 cm est posé sur un toit plat ; il fait un angle de 33° avec le toit.',
            '1) Pour l’angle de 33°, quel rôle ont le panneau et la hauteur de son bord haut ?',
            '2) Quel quotient les relie ? Écris l’égalité.',
            '3) Calcule cette hauteur, au dixième.',
          ],
          lines: [
            '1) Le panneau est l’hypoténuse ; la hauteur $h$ est le côté opposé',
            '2) Le sinus : $\\sin 33^\\circ = \\dfrac{h}{150}$',
            '3) $h = 150 \\times \\sin 33^\\circ \\approx 81{,}7$',
            'Le bord haut du panneau est à environ 81,7 cm du toit.',
          ],
        },
        {
          kind: 'trap',
          ask: '« On connaît l’hypoténuse, on cherche le côté opposé : $\\tan \\widehat{A} = \\dfrac{\\text{opposé}}{\\text{adjacent}}$. »',
          why: [
            'Non : la tangente contient le côté adjacent, ni connu ni cherché : deux inconnues.',
            'Hypoténuse et opposé : c’est le sinus.',
          ],
        },
        {
          kind: 'pick',
          ask: 'On connaît un angle aigu et son côté adjacent ; on cherche le côté opposé. On utilise…',
          options: ['la tangente', 'le sinus', 'le cosinus'],
          correct: 0,
          wrong: {
            1: 'Le sinus contient l’hypoténuse, ni connue ni cherchée.',
            2: 'Le cosinus contient l’hypoténuse, et pas le côté opposé.',
          },
          ok: 'Opposé et adjacent : la tangente.',
        },
      ],
    },
    {
      id: 'longueur',
      name: 'Le calcul',
      title: 'Calculer une longueur',
      cards: [
        {
          kind: 'rule',
          ask: 'Comment calculer une longueur avec le quotient choisi ?',
          body: [
            'J’écris l’égalité : si la longueur cherchée est en haut, je multiplie ; en bas, je divise.',
            'La calculatrice en degrés ; j’arrondis seulement à la fin.',
          ],
          formula: '$\\sin \\widehat{A} = \\dfrac{BC}{AC} \\;\\Rightarrow\\; AC = BC \\div \\sin \\widehat{A}$',
        },
        {
          kind: 'brevet',
          ask: [
            'La rampe d’un garage monte de 84 cm et fait un angle de 11° avec le sol.',
            '1) Quel quotient relie la hauteur, la rampe et l’angle ?',
            '2) Écris l’égalité, puis la longueur de la rampe.',
            '3) Calcule-la, au dixième.',
          ],
          lines: [
            '1) La hauteur est opposée à l’angle, la rampe est l’hypoténuse : le sinus',
            '2) $\\sin 11^\\circ = \\dfrac{84}{AC}$, donc $AC = 84 \\div \\sin 11^\\circ$',
            '3) $AC \\approx 440{,}2$',
            'La rampe mesure environ 440,2 cm.',
          ],
        },
        {
          kind: 'trap',
          ask: '« $AC = 84 \\times \\sin 11^\\circ \\approx 16{,}0$ cm. »',
          why: [
            'Non : $AC$ est en bas du quotient, il fallait diviser.',
            'Une rampe de 16 cm serait plus courte que sa hauteur de 84 cm : impossible pour une hypoténuse.',
          ],
        },
        {
          kind: 'type',
          ask: [
            'Le triangle $ABC$ est rectangle en $B$, $AB = 50$ cm et $\\widehat{BAC} = 38^\\circ$.',
            'Calcule $BC$, au dixième.',
          ],
          before: '$BC =$',
          answer: 39.1,
          wrong: [
            { is: 64, why: 'Tu as divisé : $BC$ est en haut de la tangente, on multiplie.' },
            { is: 30.8, why: 'Tu as pris le sinus : il contient l’hypoténuse, que l’on ne connaît pas.' },
            { is: 39.4, why: 'Tu as pris le cosinus : il ne contient pas $BC$.' },
          ],
          miss: 'Pas encore. Opposé et adjacent : la tangente, puis on multiplie.',
          ok: 'La tangente, et $BC$ en haut : on multiplie.',
          done: '$BC = 50 \\times \\tan 38^\\circ \\approx 39{,}1$ cm',
        },
      ],
    },
  ],
};
