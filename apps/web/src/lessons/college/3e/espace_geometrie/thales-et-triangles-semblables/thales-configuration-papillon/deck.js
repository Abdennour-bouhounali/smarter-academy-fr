/**
 * « Révision » of lesson `thales-configuration-papillon` — its OWN deck (features/revision/deck.js; REVISION_PAGE.md §4):
 * three stops — the two keys of the lesson (`world/keys.js › K`) and, between them, the story's third window
 * `partenaire` (P2, the old oak) — each in the same rhythm — the rule, a subject as on the
 * brevet, a trap, « à toi ». Hand-written: contexts and numbers of its own (a footbridge's cables, a campsite's paths,
 * a roof's beams, an orchard's rows — none is the world's park, none a textbook's). Every number is re-computed by `deck.test.js`.
 */
export const DECK = {
  stops: [
    {
      id: 'papillon',
      name: 'Papillon',
      title: 'Le théorème de Thalès dans le papillon',
      cards: [
        {
          kind: 'rule',
          ask: 'Que dit le théorème de Thalès quand les deux triangles sont opposés par le sommet ?',
          body: [
            'Les droites $(AE)$ et $(BF)$ se coupent en $O$, et $(AB) \\parallel (EF)$.',
            'Alors les trois rapports sont égaux : chaque longueur va avec celle de la même droite, de l’autre côté de $O$.',
          ],
          formula: '$\\dfrac{OA}{OE} = \\dfrac{OB}{OF} = \\dfrac{AB}{EF}$',
        },
        {
          kind: 'brevet',
          ask: [
            'Sous une passerelle, deux câbles $[AE]$ et $[BF]$ se croisent en $O$ ; les poutres $(AB)$ et $(EF)$ sont parallèles. $OA = 33$ cm, $OE = 88$ cm, $OB = 21$ cm, $OF = 56$ cm, $AB = 18$ cm.',
            '1) Justifie que l’on peut utiliser le théorème de Thalès.',
            '2) Écris l’égalité des trois rapports.',
            '3) Calcule $EF$.',
          ],
          lines: [
            '1) $A$, $O$, $E$ sont alignés, $B$, $O$, $F$ aussi, et $(AB) \\parallel (EF)$.',
            '2) $\\dfrac{OA}{OE} = \\dfrac{OB}{OF} = \\dfrac{AB}{EF}$',
            '3) $\\dfrac{33}{88} = \\dfrac{18}{EF}$, donc $EF = \\dfrac{18 \\times 88}{33} = 48$',
            'La poutre $[EF]$ mesure 48 cm.',
          ],
        },
        {
          kind: 'trap',
          ask: '« Dans le papillon, $\\dfrac{OA}{OF} = \\dfrac{OB}{OE}$ : on prend la longueur d’en face. »',
          why: [
            'Non : $OF$ est sur l’autre droite.',
            'Un demi-tour de centre $O$ pose $A$ sur la droite $(OE)$ : $OA$ va avec $OE$.',
          ],
        },
        {
          kind: 'type',
          ask: [
            'Dans un camping, deux allées se croisent en $O$ ; les chemins $[AB]$ et $[EF]$ sont parallèles.',
            '$OA = 33$ m, $OE = 55$ m, $AB = 21$ m. Combien mesure $EF$ ?',
          ],
          before: '$EF =$',
          answer: 35,
          wrong: [
            { is: 12.6, why: 'Le produit en croix est retourné : le grand chemin serait plus court que le petit.' },
            { is: 43, why: 'Tu as ajouté l’écart entre $OE$ et $OA$ : on multiplie, on n’ajoute pas.' },
          ],
          miss: 'Pas encore. Écris $\\dfrac{OA}{OE} = \\dfrac{AB}{EF}$, puis le produit en croix.',
          ok: '$EF = \\dfrac{21 \\times 55}{33} = 35$',
          done: '$\\dfrac{21 \\times 55}{33}$',
        },
      ],
    },
    {
      id: 'partenaire',
      name: 'Partenaires',
      title: 'Chaque longueur et sa partenaire',
      cards: [
        {
          kind: 'rule',
          ask: 'Dans le papillon, avec quelle longueur va chaque longueur ?',
          body: [
            'Une longueur qui part de $O$ va avec celle de la même droite, de l’autre côté de $O$ : $OA$ avec $OE$.',
            'Un côté du petit triangle va avec le côté parallèle du grand : $AB$ avec $EF$.',
          ],
          formula: '$\\dfrac{OA}{OE} = \\dfrac{OB}{OF} = \\dfrac{AB}{EF}$',
        },
        {
          kind: 'brevet',
          ask: [
            'Sous un toit, deux poutres $[AE]$ et $[BF]$ se croisent en $O$, et $(AB) \\parallel (EF)$. $OA = 27$ cm, $OB = 24$ cm, $OF = 64$ cm.',
            '1) Avec quelle longueur va $OA$ ? Justifie.',
            '2) Écris l’égalité utile.',
            '3) Calcule $OE$.',
          ],
          lines: [
            '1) $OA$ va avec $OE$ : même droite $(AE)$, de l’autre côté de $O$.',
            '2) $\\dfrac{OA}{OE} = \\dfrac{OB}{OF}$',
            '3) $\\dfrac{27}{OE} = \\dfrac{24}{64}$, donc $OE = \\dfrac{27 \\times 64}{24} = 72$',
            'Le morceau $[OE]$ mesure 72 cm.',
          ],
        },
        {
          kind: 'trap',
          ask: '« $\\dfrac{OA}{OE} = \\dfrac{AB}{OF}$ : $AB$ va avec $OF$, la longueur en face. »',
          why: [
            'Non : $AB$ est un côté du petit triangle, il ne part pas de $O$.',
            'Sa partenaire est le côté qui lui est parallèle : $AB$ va avec $EF$.',
          ],
        },
        {
          kind: 'pick',
          ask: 'Les droites $(AE)$ et $(BF)$ se coupent en $O$, et $(AB) \\parallel (EF)$. Quelle égalité est juste ?',
          options: [
            '$\\dfrac{OA}{OF} = \\dfrac{AB}{EF}$',
            '$\\dfrac{OB}{OF} = \\dfrac{AB}{EF}$',
            '$\\dfrac{OA}{OE} = \\dfrac{OB}{EF}$',
            '$\\dfrac{OB}{OF} = \\dfrac{AB}{OE}$',
          ],
          correct: 1,
          wrong: {
            0: '$OA$ est sur la droite $(AE)$ : sa partenaire est $OE$, pas $OF$.',
            2: '$OB$ part de $O$ : sa partenaire part aussi de $O$, sur la droite $(BF)$.',
            3: '$AB$ est un côté : sa partenaire est le côté parallèle du grand triangle.',
          },
          ok: '$OB$ va avec $OF$ sur la droite $(BF)$, et $AB$ avec son parallèle $EF$.',
        },
      ],
    },
    {
      id: 'calcul-depuis-le-sommet',
      name: 'Calcul',
      title: 'Calculer une longueur dans le papillon',
      cards: [
        {
          kind: 'rule',
          ask: 'Comment calcule-t-on une longueur quand on connaît toute une droite ?',
          body: [
            'Chaque longueur d’un rapport part du sommet $O$ : on coupe d’abord ce qui traverse $O$.',
            'Puis on écrit deux rapports égaux et on fait le produit en croix.',
          ],
          formula: '$OE = AE - OA$',
        },
        {
          kind: 'brevet',
          ask: [
            'Dans un verger, les rangées $(AE)$ et $(BF)$ se croisent en $O$, et $(AB) \\parallel (EF)$. On a mesuré toute la rangée : $AE = 91$ m. On sait aussi $OA = 35$ m et $AB = 25$ m.',
            '1) Calcule $OE$.',
            '2) Écris l’égalité de Thalès utile.',
            '3) Calcule $EF$.',
          ],
          lines: [
            '1) $O$ est sur $[AE]$, donc $OE = 91 - 35 = 56$',
            '2) $\\dfrac{OA}{OE} = \\dfrac{AB}{EF}$',
            '3) $EF = \\dfrac{25 \\times 56}{35} = 40$',
            'Le chemin $[EF]$ mesure 40 m.',
          ],
        },
        {
          kind: 'trap',
          ask: '« $EF = \\dfrac{25 \\times 91}{35} = 65$ : on a mis toute la rangée $AE$. »',
          why: [
            'Non : $AE$ traverse le sommet $O$.',
            'Dans un rapport, chaque longueur part de $O$ : on coupe d’abord $OE = AE - OA$.',
          ],
        },
        {
          kind: 'type',
          ask: [
            'Deux allées se croisent en $O$, $(AB) \\parallel (EF)$. $BF = 112$ m, $OB = 32$ m, $AB = 28$ m.',
            'Combien mesure $EF$ ?',
          ],
          before: '$EF =$',
          answer: 70,
          wrong: [
            { is: 98, why: 'Tu as mis $BF$, qui traverse le sommet : on coupe d’abord $OF = BF - OB$.' },
            { is: 11.2, why: 'Le produit en croix est retourné : $[EF]$ est du côté du grand triangle.' },
            { is: 76, why: 'Tu as ajouté l’écart entre $OF$ et $OB$ : on multiplie.' },
          ],
          miss: 'Pas encore. Calcule d’abord $OF$, puis le produit en croix.',
          ok: '$OF = 112 - 32 = 80$',
          done: '$\\dfrac{28 \\times 80}{32}$',
        },
      ],
    },
  ],
};
