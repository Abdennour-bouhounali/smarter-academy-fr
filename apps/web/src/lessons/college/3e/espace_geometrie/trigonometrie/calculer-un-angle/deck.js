/**
 * « Révision » of lesson `calculer-un-angle` — its OWN deck (features/revision/deck.js; REVISION_PAGE.md §4): three
 * stops, one per idea of the lesson, each in the same rhythm — the rule, a subject as on the brevet, a trap, « à toi ».
 * Hand-written: contexts and numbers of its own (an architect's desk, a solar panel on its stand, a water rocket's
 * launch rail — none is the world's, none the bank's, none a textbook's). Every number is re-computed by
 * `deck.test.js` of this folder.
 */
export const DECK = {
  stops: [
    {
      id: 'mesure',
      name: 'Remonter',
      title: 'Remonter du quotient à l’angle',
      cards: [
        {
          kind: 'rule',
          ask: 'Comment trouver un angle aigu dont on connaît le sinus ?',
          body: [
            'À chaque sinus, cosinus ou tangente correspond un seul angle aigu.',
            'La touche $\\sin^{-1}$ (arcsin) remonte du quotient à l’angle ; de même $\\cos^{-1}$ et $\\tan^{-1}$.',
          ],
          formula: '$\\sin \\alpha = 0{,}5 \\;\\Rightarrow\\; \\alpha = \\sin^{-1}(0{,}5) = 30^\\circ$',
        },
        {
          kind: 'brevet',
          ask: [
            'Le plateau d’un pupitre d’architecte mesure 75 cm ; son bord arrière est relevé de 24 cm. On note $\\alpha$ l’angle du plateau avec l’horizontale.',
            '1) Quel quotient de $\\alpha$ ces deux longueurs donnent-elles ?',
            '2) Calcule $\\alpha$, arrondi au degré.',
            '3) Le fabricant conseille un angle compris entre $16^\\circ$ et $21^\\circ$. Est-ce respecté ?',
          ],
          lines: [
            '1) Le relevé est opposé à $\\alpha$, le plateau est l’hypoténuse : $\\sin \\alpha = \\dfrac{24}{75} = 0{,}32$',
            '2) $\\alpha = \\sin^{-1}(0{,}32) \\approx 19^\\circ$',
            '3) $16 < 19 < 21$',
            'Le plateau fait environ 19° avec l’horizontale : le conseil est respecté.',
          ],
        },
        {
          kind: 'trap',
          ask: '« $\\cos \\alpha = 0{,}6$, donc $\\alpha = \\cos(0{,}6) \\approx 0{,}9999$. »',
          why: [
            'Non : la touche $\\cos$ part d’un angle ; ici, $0{,}6$ est un quotient.',
            'La touche arc remonte : $\\alpha = \\cos^{-1}(0{,}6) \\approx 53{,}1^\\circ$.',
          ],
        },
        {
          kind: 'type',
          ask: ['L’angle aigu $\\alpha$ vérifie $\\tan \\alpha = 1{,}5$.', 'Combien mesure $\\alpha$, au degré près ?'],
          before: '$\\alpha \\approx$',
          answer: 56,
          wrong: [
            { is: 135, why: 'Un angle n’est pas proportionnel à sa tangente : un angle aigu reste sous 90°.' },
            { is: 34, why: 'Tu es remonté depuis le quotient renversé : c’est l’autre angle aigu.' },
            { is: 0.03, why: 'C’est la tangente d’un angle de 1,5° : la touche directe part d’un angle.' },
          ],
          miss: 'Pas encore. Tape 1,5, puis la touche qui remonte du quotient à l’angle.',
          ok: 'La touche arc remonte du quotient à l’angle.',
          done: '$\\alpha = \\tan^{-1}(1{,}5) \\approx 56^\\circ$',
        },
      ],
    },
    {
      id: 'ligne',
      name: 'Le bon quotient',
      title: 'Choisir le quotient selon l’angle cherché',
      cards: [
        {
          kind: 'rule',
          ask: 'Deux côtés sont connus : quel quotient écrire ?',
          body: [
            'Pour l’angle cherché, je nomme chaque côté connu : opposé, adjacent ou hypoténuse.',
            'Adjacent et hypoténuse : le cosinus ; opposé et hypoténuse : le sinus ; opposé et adjacent : la tangente.',
          ],
          formula:
            '$\\cos = \\dfrac{\\text{adj.}}{\\text{hyp.}} \\quad \\sin = \\dfrac{\\text{opp.}}{\\text{hyp.}} \\quad \\tan = \\dfrac{\\text{opp.}}{\\text{adj.}}$',
        },
        {
          kind: 'brevet',
          ask: [
            'Un panneau solaire $[AC]$ est posé au sol en $A$ et appuyé sur un support vertical $[BC]$ : $AB = 1{,}2$ m, $BC = 0{,}5$ m, et le triangle $ABC$ est rectangle en $B$.',
            '1) Pour l’angle $\\widehat{BAC}$, quel est le rôle de $[AB]$ et de $[BC]$ ?',
            '2) Calcule $\\widehat{BAC}$, arrondi au degré.',
            '3) Déduis-en l’angle $\\widehat{ACB}$.',
          ],
          lines: [
            '1) $[BC]$ est opposé à $\\widehat{BAC}$, $[AB]$ lui est adjacent',
            '2) $\\tan \\widehat{BAC} = \\dfrac{0{,}5}{1{,}2}$, donc $\\widehat{BAC} \\approx 23^\\circ$',
            '3) $\\widehat{ACB} \\approx 90^\\circ - 23^\\circ = 67^\\circ$',
            'Le panneau fait environ 23° avec le sol.',
          ],
        },
        {
          kind: 'trap',
          ask: '« Pour l’angle $\\widehat{ACB}$, le côté $[BC]$ est opposé. »',
          why: [
            'Non : $[BC]$ touche le sommet $C$ ; pour $\\widehat{ACB}$, il est adjacent.',
            'Le rôle d’un côté dépend de l’angle cherché : opposé en $A$, adjacent en $C$.',
          ],
        },
        {
          kind: 'pick',
          ask: 'Le triangle $DEF$ est rectangle en $E$ ; on connaît $DF$ et $EF$. Quel quotient donne $\\widehat{EDF}$ ?',
          options: [
            '$\\sin \\widehat{EDF} = \\dfrac{EF}{DF}$',
            '$\\cos \\widehat{EDF} = \\dfrac{EF}{DF}$',
            '$\\tan \\widehat{EDF} = \\dfrac{EF}{DE}$',
            '$\\cos \\widehat{EDF} = \\dfrac{DE}{DF}$',
          ],
          correct: 0,
          wrong: {
            1: '$[EF]$ ne touche pas $D$ : il est opposé, pas adjacent.',
            2: 'La longueur $DE$ n’est pas connue.',
            3: 'La longueur $DE$ n’est pas connue.',
          },
          ok: '$[EF]$ est opposé à $\\widehat{EDF}$, $[DF]$ est l’hypoténuse : le sinus.',
        },
      ],
    },
    {
      id: 'arrondir',
      name: 'Arrondir',
      title: 'Arrondir la mesure d’un angle',
      cards: [
        {
          kind: 'rule',
          ask: 'Comment arrondir la mesure affichée par la calculatrice ?',
          body: [
            'Au degré, je regarde le chiffre des dixièmes ; au dixième, celui des centièmes.',
            'De 0 à 4 je garde, de 5 à 9 je monte ; je n’arrondis qu’à la fin, et j’écris $\\approx$.',
          ],
          formula: '$32{,}797\\ldots \\approx 33^\\circ \\quad 32{,}797\\ldots \\approx 32{,}8^\\circ$',
        },
        {
          kind: 'brevet',
          ask: [
            'Le rail de lancement d’une fusée à eau mesure 2,4 m ; son extrémité est à 1,3 m au-dessus du sol. On note $\\alpha$ l’angle du rail avec le sol.',
            '1) Écris $\\sin \\alpha$.',
            '2) Donne $\\alpha$ arrondi au dixième de degré.',
            '3) Donne $\\alpha$ arrondi au degré.',
          ],
          lines: [
            '1) $\\sin \\alpha = \\dfrac{1{,}3}{2{,}4}$',
            '2) La calculatrice affiche $32{,}797168\\ldots$ : le chiffre des centièmes est 9, $\\alpha \\approx 32{,}8^\\circ$',
            '3) Le chiffre des dixièmes est 7 : $\\alpha \\approx 33^\\circ$',
            'Le rail fait environ 33° avec le sol.',
          ],
        },
        {
          kind: 'trap',
          ask: '« La calculatrice affiche $52{,}96\\ldots$ ; au degré, l’angle mesure $52^\\circ$. »',
          why: [
            'Non : couper n’est pas arrondir.',
            'Le chiffre des dixièmes est 9 : on monte, l’angle mesure environ $53^\\circ$.',
          ],
        },
        {
          kind: 'type',
          ask: ['La calculatrice affiche $64{,}358\\ldots$', 'Arrondis cette mesure au dixième de degré.'],
          before: 'angle :',
          answer: 64.4,
          wrong: [
            { is: 64.3, why: 'Tu as coupé : le chiffre des centièmes, 5, fait monter le dixième.' },
            { is: 64, why: 'C’est l’arrondi au degré : il faut un chiffre après la virgule.' },
            { is: 64.36, why: 'C’est l’arrondi au centième : garde un seul chiffre après la virgule.' },
          ],
          miss: 'Pas encore. Regarde le chiffre des centièmes.',
          ok: 'Le chiffre juste après celui que l’on garde décide.',
          done: '$64{,}358\\ldots \\approx 64{,}4^\\circ$',
        },
      ],
    },
  ],
};
