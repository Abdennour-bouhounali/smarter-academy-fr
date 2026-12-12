/**
 * « Révision » of lesson `reciproque-de-thales` — its OWN deck (features/revision/deck.js; REVISION_PAGE.md §4): three
 * stops, one per idea of the lesson, each in the same rhythm — the rule, a subject as on the brevet, a trap, « à
 * toi ». Hand-written: contexts and numbers of its own (a garden gate with crossed bars, a scissor lift, a lamp with
 * crossed arms — none is the world's carts, none the bank's, none a textbook's). Every number is re-computed by
 * `deck.test.js` of this folder.
 */
export const DECK = {
  stops: [
    {
      id: 'ordre',
      name: 'L’ordre',
      title: 'Les points alignés dans le même ordre',
      cards: [
        {
          kind: 'rule',
          ask: 'Que vérifie-t-on avant de comparer deux rapports ?',
          body: [
            'Que $M, O, B$ sont alignés, que $N, O, C$ sont alignés, et dans le même ordre.',
            '$O$ est entre $M$ et $B$ ET entre $N$ et $C$, ou entre aucun des deux.',
          ],
          formula: '$M, O, B \\quad \\text{et} \\quad N, O, C$',
        },
        {
          kind: 'brevet',
          ask: [
            'Un portail : ses barres $[AE]$ et $[BF]$ se croisent en $O$. Les points sont alignés dans l’ordre $A, O, E$ et $O, F, B$. $OA = 31{,}5$ cm, $OE = 84$ cm, $OF = 13{,}5$ cm, $OB = 36$ cm.',
            '1) Où est $O$ sur chaque barre ?',
            '2) Calcule $\\dfrac{OA}{OE}$ et $\\dfrac{OF}{OB}$.',
            '3) Peut-on utiliser la réciproque du théorème de Thalès ?',
          ],
          lines: [
            '1) $O$ entre $A$ et $E$ ; $O$ n’est pas entre $F$ et $B$',
            '2) $\\dfrac{31{,}5}{84} = 0{,}375$ et $\\dfrac{13{,}5}{36} = 0{,}375$',
            '3) Non : pas le même ordre',
            'Les rapports sont égaux, mais sans le même ordre la réciproque ne s’applique pas.',
          ],
        },
        {
          kind: 'trap',
          ask: '« Sur la figure, $O$ a l’air d’être entre $N$ et $C$ : c’est le même ordre. »',
          why: [
            'Non : une figure dessinée sans respecter l’échelle ne prouve rien.',
            'L’ordre se lit dans l’énoncé : « $N, O, C$ dans cet ordre ».',
          ],
        },
        {
          kind: 'pick',
          ask: '$R, O, T$ sont alignés dans cet ordre. Pour le même ordre, sur l’autre droite :',
          options: ['$S, O, U$', '$O, S, U$', '$S, U, O$'],
          correct: 0,
          wrong: {
            1: 'Ici $O$ est au bout de la droite, pas entre $S$ et $U$.',
            2: 'Ici $U$ est au milieu, pas $O$.',
          },
          ok: '$O$ au milieu sur les deux droites : le même ordre.',
        },
      ],
    },
    {
      id: 'rapports',
      name: 'Les rapports',
      title: 'Comparer exactement les deux rapports',
      cards: [
        {
          kind: 'rule',
          ask: 'Les points sont dans le même ordre : quand les droites sont-elles parallèles ?',
          body: [
            'Quand $\\dfrac{OM}{OB} = \\dfrac{ON}{OC}$ exactement : chaque rapport sur sa droite.',
            'On compare des quotients exacts, des fractions, ou les produits en croix.',
          ],
          formula: '$\\dfrac{OM}{OB} = \\dfrac{ON}{OC} \\iff OM \\times OC = OB \\times ON$',
        },
        {
          kind: 'brevet',
          ask: [
            'Une table élévatrice : ses bras $[MB]$ et $[NC]$ se croisent en $O$, $M, O, B$ et $N, O, C$ alignés dans cet ordre. $OM = 13{,}2$ cm, $OB = 55$ cm, $ON = 20{,}4$ cm, $OC = 85$ cm.',
            '1) Calcule $\\dfrac{OM}{OB}$.',
            '2) Calcule $\\dfrac{ON}{OC}$.',
            '3) Le plateau $(MN)$ est-il parallèle au sol $(BC)$ ?',
          ],
          lines: [
            '1) $\\dfrac{13{,}2}{55} = 0{,}24$',
            '2) $\\dfrac{20{,}4}{85} = 0{,}24$',
            '3) Même ordre, rapports égaux : oui',
            'D’après la réciproque du théorème de Thalès, le plateau est parallèle au sol.',
          ],
        },
        {
          kind: 'trap',
          ask: '« $\\dfrac{13{,}9}{41} \\approx 0{,}34$ et $\\dfrac{16{,}3}{48} \\approx 0{,}34$ : les droites sont parallèles. »',
          why: [
            'Non : deux arrondis égaux ne prouvent pas que les rapports sont égaux.',
            'Les produits en croix : $13{,}9 \\times 48 = 667{,}2$ et $41 \\times 16{,}3 = 668{,}3$, différents.',
          ],
        },
        {
          kind: 'type',
          ask: [
            'Même ordre : $OM = 7{,}2$ cm, $OB = 20$ cm et $ON = 15{,}3$ cm.',
            'Quelle longueur $OC$, en cm, rend $(MN)$ et $(BC)$ parallèles ?',
          ],
          before: '$OC =$',
          unit: 'cm',
          answer: 42.5,
          wrong: [
            { is: 5.508, why: 'Tu as retourné un rapport : $OC$ doit être plus long que $ON$, comme $OB$ que $OM$.' },
            { is: 28.1, why: 'Tu as ajouté la même différence : c’est le rapport qu’il faut garder, pas l’écart.' },
          ],
          miss: 'Pas encore. Il faut $\\dfrac{ON}{OC} = \\dfrac{OM}{OB}$.',
          ok: 'Le même rapport sur les deux droites : les droites sont parallèles.',
          done: '$\\dfrac{7{,}2}{20} = 0{,}36$ et $OC = 15{,}3 \\div 0{,}36 = 42{,}5$ cm',
        },
      ],
    },
    {
      id: 'preuve',
      name: 'La preuve',
      title: 'Rédiger avec la réciproque du théorème de Thalès',
      cards: [
        {
          kind: 'rule',
          ask: 'Comment rédige-t-on la preuve d’un parallélisme ?',
          body: [
            'On sait que : les points alignés dans le même ordre, et les deux rapports égaux.',
            'Or, d’après la réciproque du théorème de Thalès ; donc les droites sont parallèles.',
          ],
          formula: '$\\text{On sait que… Or… Donc } (MN) \\parallel (BC)$',
        },
        {
          kind: 'brevet',
          ask: [
            'Une lampe : ses bras $[AD]$ et $[BE]$ se croisent en $O$, $A, O, D$ et $B, O, E$ alignés dans cet ordre. $OA = 15{,}4$ cm, $OD = 27{,}5$ cm, $OB = 26{,}6$ cm, $OE = 47{,}5$ cm.',
            '1) Calcule $\\dfrac{OA}{OD}$ et $\\dfrac{OB}{OE}$.',
            '2) Quelle propriété faut-il citer ?',
            '3) Démontre que $(AB) \\parallel (DE)$.',
          ],
          lines: [
            '1) $\\dfrac{15{,}4}{27{,}5} = 0{,}56$ et $\\dfrac{26{,}6}{47{,}5} = 0{,}56$',
            '2) La réciproque du théorème de Thalès',
            '3) On sait que l’ordre est le même et que les rapports sont égaux.',
            'Or, d’après la réciproque du théorème de Thalès, $(AB) \\parallel (DE)$.',
          ],
        },
        {
          kind: 'trap',
          ask: '« $(MN) \\parallel (BC)$, donc d’après le théorème de Thalès les rapports sont égaux. »',
          why: [
            'Non : c’est le théorème dans l’autre sens, il part de ce qu’on veut prouver.',
            'Pour prouver un parallélisme, on part des rapports et on cite la réciproque.',
          ],
        },
        {
          kind: 'pick',
          ask: 'Dans une démonstration, après « On sait que… », on écrit…',
          options: [
            'Or, d’après la réciproque du théorème de Thalès',
            'Donc les rapports sont égaux',
            'Or, d’après le théorème de Pythagore',
          ],
          correct: 0,
          wrong: {
            1: 'Les rapports égaux sont une donnée : la conclusion est le parallélisme.',
            2: 'Il n’y a pas de triangle rectangle : ce théorème ne parle pas de parallèles.',
          },
          ok: 'On cite la propriété, puis on conclut : donc les droites sont parallèles.',
        },
      ],
    },
  ],
};
