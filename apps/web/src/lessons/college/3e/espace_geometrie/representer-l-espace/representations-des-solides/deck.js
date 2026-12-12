/**
 * « Révision » of lesson `representations-des-solides` — its OWN deck (features/revision/deck.js; REVISION_PAGE.md §4):
 * three stops, one per idea of the lesson, each in the same rhythm — the rule, a subject as on the brevet, a trap, « à
 * toi ». Hand-written: contexts and numbers of its own (straw bales at a teaching farm, a cardboard display stand, a
 * board-game box, a cone of paper — none is the world's, none the bank's, none a textbook's). Every number is
 * re-computed by `deck.test.js` of this folder.
 */
export const DECK = {
  stops: [
    {
      id: 'vues',
      name: 'Les vues',
      title: 'Ce qu’on voit d’un solide, depuis un côté',
      cards: [
        {
          kind: 'rule',
          ask: 'Que montre la vue de face, la vue de dessus d’un tas de cubes ?',
          body: [
            'De face : la plus haute colonne de chaque file. De dessus : les cases où il y a au moins un cube.',
            'Deux vues ne suffisent pas toujours : des cubes peuvent être cachés.',
          ],
          formula: '$\\text{face} \\cdot \\text{dessus} \\cdot \\text{gauche} \\cdot \\text{coupe}$',
        },
        {
          kind: 'brevet',
          ask: [
            'À la ferme pédagogique, des bottes de paille cubiques sont empilées. Vue de face : des colonnes de $5$, $4$ et $1$ bottes. Vue de dessus : deux rangées pleines de $3$ cases.',
            '1) Combien de bottes au moins ?',
            '2) Combien de bottes au plus ?',
            '3) Les deux vues suffisent-elles à connaître le tas ?',
          ],
          lines: [
            '1) Au moins $(5 + 1) + (4 + 1) + (1 + 1) = 13$ bottes',
            '2) Au plus $2 \\times 5 + 2 \\times 4 + 2 \\times 1 = 20$ bottes',
            '3) Non : de $13$ à $20$ bottes, plusieurs tas',
            'Le tas compte entre 13 et 20 bottes : les deux vues ne suffisent pas.',
          ],
        },
        {
          kind: 'trap',
          ask: '« De dessus, je vois $6$ cases : le tas a $6$ bottes. »',
          why: [
            'Non : de dessus, une colonne de $5$ bottes se voit comme un seul carré.',
            'La vue de dessus ne montre aucune hauteur : il y a au moins $13$ bottes.',
          ],
        },
        {
          kind: 'type',
          ask: [
            'Vue de face : des colonnes de $3$ et $2$ cubes. Vue de dessus : deux rangées pleines de $2$ cases.',
            'Combien de cubes au plus ?',
          ],
          before: 'au plus :',
          answer: 10,
          wrong: [
            { is: 5, why: 'Tu as compté la vue de face seulement : la rangée du fond peut être aussi haute.' },
            { is: 4, why: 'Tu as compté les cases du dessus : chacune peut porter une colonne.' },
            { is: 7, why: 'C’est le moins : chaque file a une seule colonne haute, les autres d’un cube.' },
          ],
          miss: 'Pas encore. Chaque colonne peut être aussi haute que sa file vue de face.',
          ok: 'Chaque colonne aussi haute que sa file : le plus de cubes.',
          done: '$2 \\times 3 + 2 \\times 2 = 10$ cubes au plus',
        },
      ],
    },
    {
      id: 'patron',
      name: 'Le patron',
      title: 'Un carton plat qui se plie en solide',
      cards: [
        {
          kind: 'rule',
          ask: 'Quand un carton découpé est-il un patron d’un solide ?',
          body: [
            'Plié, il donne le solide sans que deux faces se recouvrent.',
            'Deux arêtes recollées ont la même longueur. La face d’un cône se déroule en secteur de disque.',
          ],
          formula: '$\\text{arêtes recollées : même longueur}$',
        },
        {
          kind: 'brevet',
          ask: [
            'Un présentoir en carton est un prisme droit de $18$ cm de long. Sa base est un triangle rectangle de côtés $15$ cm, $20$ cm et $25$ cm.',
            '1) Combien de faces a son patron ?',
            '2) Quelles sont les dimensions de ses rectangles ?',
            '3) Calcule l’aire du patron.',
          ],
          lines: [
            '1) $2$ triangles et $3$ rectangles : $5$ faces',
            '2) $18 \\times 15$, $18 \\times 20$ et $18 \\times 25$ (en cm)',
            '3) $18 \\times (15 + 20 + 25) + 2 \\times \\dfrac{15 \\times 20}{2} = 1\\,080 + 300 = 1\\,380$ cm²',
            'Le patron a une aire de 1\u202f380 cm².',
          ],
        },
        {
          kind: 'trap',
          ask: '« Mon carton a six carrés : c’est forcément un patron du cube. »',
          why: [
            'Non : six carrés peuvent se recouvrir une fois pliés, et laisser une face vide.',
            'Un patron se plie sans recouvrement : il faut plier en pensée pour le savoir.',
          ],
        },
        {
          kind: 'type',
          ask: [
            'Un cône de papier a un rayon de $3$ cm et une génératrice de $12$ cm.',
            'Quel est l’angle du secteur de son patron, en degrés ?',
          ],
          before: 'angle :',
          answer: 90,
          wrong: [
            { is: 36, why: 'Tu as multiplié le rayon et la génératrice : le secteur est une part de $360^\\circ$.' },
            { is: 45, why: 'Tu as pris la part d’un demi-tour : l’arc fait tout le tour de la base.' },
            { is: 270, why: 'C’est la part du disque qu’on retire, pas celle qu’on garde.' },
          ],
          miss: 'Pas encore. L’arc du secteur fait le tour de la base : la part $\\dfrac{r}{g}$ d’un tour.',
          ok: 'La part $\\dfrac{3}{12}$ d’un tour complet.',
          done: '$\\dfrac{3}{12} \\times 360 = 90^\\circ$',
        },
      ],
    },
    {
      id: 'cavaliere',
      name: 'La perspective',
      title: 'Dessiner un solide en perspective cavalière',
      cards: [
        {
          kind: 'rule',
          ask: 'Comment dessine-t-on un pavé en perspective cavalière ?',
          body: [
            'La face de devant en vraie grandeur ; les fuyantes à $45^\\circ$, multipliées par $0{,}5$.',
            'Les arêtes parallèles restent parallèles ; les arêtes cachées sont en pointillés.',
          ],
          formula: '$\\text{fuyante} = 0{,}5 \\times \\text{profondeur}$',
        },
        {
          kind: 'brevet',
          ask: [
            'Une boîte de jeu de société est un pavé de $32$ cm de large, $8$ cm de haut et $20$ cm de profondeur. On la dessine au $\\dfrac{1}{4}$, en perspective cavalière ($45^\\circ$, $0{,}5$).',
            '1) Quelles sont les dimensions de la face de devant sur le dessin ?',
            '2) Quelle longueur pour les fuyantes ?',
            '3) Combien d’arêtes sont en pointillés ?',
          ],
          lines: [
            '1) $32 \\div 4 = 8$ cm et $8 \\div 4 = 2$ cm',
            '2) $20 \\div 4 \\times 0{,}5 = 2{,}5$ cm',
            '3) $3$ arêtes cachées, en pointillés',
            'La face de devant mesure 8 cm sur 2 cm, les fuyantes 2,5 cm.',
          ],
        },
        {
          kind: 'trap',
          ask: '« Sur le dessin, la face de dessus du pavé a quatre angles droits. »',
          why: [
            'Non : ses fuyantes partent à $45^\\circ$ ; ses angles mesurent $45^\\circ$ et $135^\\circ$.',
            'Seule la face de devant garde ses angles et ses longueurs.',
          ],
        },
        {
          kind: 'pick',
          ask: 'Sur un dessin en perspective cavalière ($0{,}5$), une fuyante mesure $6$ cm. La vraie profondeur est…',
          options: ['$12$ cm', '$3$ cm', '$6$ cm'],
          correct: 0,
          wrong: {
            1: 'Tu as encore pris la moitié : le dessin est déjà réduit.',
            2: 'C’est la longueur dessinée, réduite de moitié.',
          },
          miss: 'Pas encore. Le dessin a pris la moitié de la profondeur.',
          ok: '$6 \\div 0{,}5 = 12$ cm de profondeur.',
        },
      ],
    },
  ],
};
