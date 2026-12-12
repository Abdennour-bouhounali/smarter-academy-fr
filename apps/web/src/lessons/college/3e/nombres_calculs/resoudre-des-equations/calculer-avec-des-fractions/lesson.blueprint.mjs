/**
 * THE SPEC of lesson `calculer-avec-des-fractions` — its rules written ONCE. `npm run lesson:build --
 * calculer-avec-des-fractions` compiles it into the knowledge sheets, the revision page, the exercise bank (with
 * `bank.blueprint.mjs`) and the GLUE of the flat lesson (`flat` part — scripts/lib/lessonGlue.mjs). Written by hand
 * beside it: `world/yard.js` (the game, on the island), `world/waves.js` (the questions of the runs).
 */
export default {
  id: 'calculer-avec-des-fractions',
  concept: {
    title: 'Des problèmes avec des fractions',
    subtitle: 'choisir l’opération, puis calculer',
    text: 'Un énoncé avec des fractions ne dit pas quelle opération faire : il faut la lire dans ses mots. « En tout », « il reste », « les deux tiers de », « combien de fois » : chacun appelle une opération.',
  },
  recall: {
    title: 'Les quatre opérations',
    subtitle: '$\\dfrac{a}{b} \\times \\dfrac{c}{d} = \\dfrac{ac}{bd}$',
    formula: '\\dfrac{1}{2} + \\dfrac{1}{3} = \\dfrac{3}{6} + \\dfrac{2}{6} = \\dfrac{5}{6}',
    text: 'Pour ajouter ou soustraire, on met au même dénominateur. Pour multiplier, on multiplie les numérateurs entre eux et les dénominateurs entre eux. Diviser, c’est multiplier par l’inverse.',
    rule: {
      tag: 'Calculer avec des fractions',
      lines: [
        'Somme, différence : le même dénominateur d’abord.',
        'Produit : $\\dfrac{a}{b} \\times \\dfrac{c}{d} = \\dfrac{a \\times c}{b \\times d}$.',
        'Quotient : $\\dfrac{a}{b} \\div \\dfrac{c}{d} = \\dfrac{a}{b} \\times \\dfrac{d}{c}$.',
      ],
    },
    example: '$\\dfrac{3}{4} \\times \\dfrac{2}{9} = \\dfrac{6}{36} = \\dfrac{1}{6}$.',
    task: {
      ask: 'Calcule $\\dfrac{5}{6} - \\dfrac{1}{4}$.',
      solution: ['$\\dfrac{10}{12} - \\dfrac{3}{12} = \\dfrac{7}{12}$'],
    },
  },
  keys: [
    {
      id: 'operation',
      point: 'P1',
      kind: 'method',
      type: 'methodes',
      link: 'D’abord',
      card: { title: 'Quelle opération ?', subtitle: 'les mots de l’énoncé' },
      sheet: {
        title: 'Choisir l’opération qui traduit l’énoncé',
        summary:
          '« En tout » appelle une somme, « il reste » une différence, « la fraction DE » un produit, « combien de fois dans » un quotient.',
        rule: '\\dfrac{a}{b} \\text{ de } q = {{\\dfrac{a}{b} \\times q}}',
        hook: '« De » se lit « fois »',
        example: '\\dfrac{3}{5} \\times \\dfrac{2}{3} = \\dfrac{2}{5}',
        trap: 'Ajouter deux fractions parce qu’elles sont dans le même énoncé',
        exam: 'Je souligne les mots qui disent l’opération, puis j’écris le calcul avant de le faire',
        chip: '\\text{de} \\to {{\\times}}',
      },
      mistake: {
        title: 'Une somme à la place d’un produit',
        subtitle: 'les $\\frac{3}{5}$ de $\\frac{2}{3}$ de litre',
        wrongText:
          'Les $\\frac{3}{5}$ d’une bouteille de $\\frac{2}{3}$ de litre : on calcule $\\frac{3}{5} + \\frac{2}{3}$.',
        why: 'On prend une PARTIE de la bouteille : le résultat est plus petit que $\\frac{2}{3}$ de litre. Une somme donnerait plus d’un litre.',
        rightText: 'On calcule $\\frac{3}{5} \\times \\frac{2}{3} = \\frac{2}{5}$ de litre.',
      },
      example: {
        title: 'Quatre énoncés, quatre opérations',
        subtitle: 'en tout · il reste · de · combien de fois',
        text: '$\\frac{1}{2}$ L puis $\\frac{1}{3}$ L, en tout : une somme. $\\frac{3}{4}$ h prévues, $\\frac{1}{4}$ h faite, il reste : une différence. Les $\\frac{2}{3}$ de $\\frac{3}{4}$ kg : un produit. Des verres de $\\frac{1}{8}$ L dans $\\frac{3}{4}$ L : un quotient.',
      },
      quiz: [
        {
          q: 'Les $\\frac{3}{4}$ d’un ruban de $\\frac{2}{5}$ de mètre se calculent par :',
          options: [
            '$\\frac{3}{4} \\times \\frac{2}{5}$',
            '$\\frac{3}{4} + \\frac{2}{5}$',
            '$\\frac{3}{4} - \\frac{2}{5}$',
          ],
          why: '« Les trois quarts DE » : on multiplie.',
        },
        {
          q: 'Combien de parts de $\\frac{1}{6}$ de tarte dans $\\frac{2}{3}$ de tarte ? On calcule :',
          options: [
            '$\\frac{2}{3} \\div \\frac{1}{6}$',
            '$\\frac{2}{3} \\times \\frac{1}{6}$',
            '$\\frac{2}{3} - \\frac{1}{6}$',
          ],
          why: '« Combien de fois $\\frac{1}{6}$ dans $\\frac{2}{3}$ » : un quotient, qui vaut 4.',
        },
      ],
    },
    {
      id: 'reste',
      point: 'P2',
      kind: 'method',
      type: 'methodes',
      link: 'Puis du reste',
      card: { title: 'Une fraction de ce qui reste', subtitle: 'le tout a changé' },
      sheet: {
        title: 'Une fraction d’une quantité, puis une fraction du reste',
        summary:
          'Après avoir pris une fraction, ce qui reste est $1$ moins cette fraction. Une fraction « de ce qui reste » se calcule en la multipliant par ce reste, pas en l’ajoutant.',
        rule: '\\text{reste} = 1 - \\dfrac{a}{b} \\quad \\dfrac{c}{d} \\text{ du reste} = {{\\dfrac{c}{d} \\times \\left(1 - \\dfrac{a}{b}\\right)}}',
        hook: 'Le reste devient le nouveau tout',
        example:
          '\\dfrac{1}{5} \\text{ puis } \\dfrac{1}{2} \\text{ du reste} : \\dfrac{1}{2} \\times \\dfrac{4}{5} = \\dfrac{2}{5}',
        trap: 'Ajouter les deux fractions de l’énoncé comme si elles portaient sur le même tout',
        exam: 'J’écris ce qui reste après chaque étape, en fraction du tout de départ',
        chip: '\\dfrac{c}{d} {{\\times}} \\text{reste}',
      },
      mistake: {
        title: 'Deux fractions ajoutées',
        subtitle: '$\\frac{1}{5}$, puis $\\frac{1}{2}$ du reste',
        wrongText:
          'On dépense $\\frac{1}{5}$ puis $\\frac{1}{2}$ du reste : en tout $\\frac{1}{5} + \\frac{1}{2} = \\frac{7}{10}$.',
        why: 'La seconde fraction porte sur ce qui RESTE, les $\\frac{4}{5}$ : sa part du tout est $\\frac{1}{2} \\times \\frac{4}{5} = \\frac{2}{5}$.',
        rightText: 'En tout : $\\frac{1}{5} + \\frac{2}{5} = \\frac{3}{5}$. Il reste $\\frac{2}{5}$.',
      },
      example: {
        title: 'Un réservoir',
        subtitle: '60 L : $\\frac{1}{5}$, puis $\\frac{1}{2}$ du reste',
        formula: '\\dfrac{1}{2} \\times \\dfrac{4}{5} = \\dfrac{2}{5}',
        text: 'On utilise $\\frac{1}{5}$ du réservoir : 12 L. Il reste $\\frac{4}{5}$, soit 48 L. Puis la moitié du reste : 24 L, c’est-à-dire $\\frac{2}{5}$ du réservoir.',
      },
      quiz: [
        {
          q: 'On a mangé $\\frac{3}{8}$ d’une pizza. Il en reste :',
          options: ['$\\frac{5}{8}$', '$\\frac{3}{8}$', '$\\frac{8}{5}$'],
          why: '$1 - \\frac{3}{8} = \\frac{8}{8} - \\frac{3}{8} = \\frac{5}{8}$.',
        },
        {
          q: 'On prend $\\frac{1}{4}$ d’un sac, puis $\\frac{1}{3}$ de ce qui reste. La seconde part vaut, en fraction du sac :',
          options: ['$\\frac{1}{4}$', '$\\frac{1}{3}$', '$\\frac{7}{12}$'],
          why: 'Il reste $\\frac{3}{4}$ ; $\\frac{1}{3} \\times \\frac{3}{4} = \\frac{1}{4}$.',
        },
      ],
    },
    {
      id: 'priorites',
      point: 'P3',
      kind: 'method',
      type: 'methodes',
      link: 'Pour calculer',
      card: { title: 'Les priorités, puis simplifier', subtitle: '$\\times$ et $\\div$ avant $+$ et $-$' },
      sheet: {
        title: 'Mener un calcul et donner le résultat irréductible',
        summary:
          'On calcule d’abord les parenthèses, puis les multiplications et les divisions, puis les additions et les soustractions. Le résultat se donne sous forme irréductible.',
        rule: '\\dfrac{1}{4} + \\dfrac{3}{4} \\times \\dfrac{1}{6} = \\dfrac{1}{4} + {{\\dfrac{1}{8}}} = \\dfrac{3}{8}',
        hook: 'Le produit d’abord, même s’il est écrit après',
        example:
          '\\left(\\dfrac{5}{6} - \\dfrac{1}{3}\\right) \\times \\dfrac{4}{5} = \\dfrac{1}{2} \\times \\dfrac{4}{5} = \\dfrac{2}{5}',
        trap: 'Calculer de gauche à droite sans regarder les priorités',
        exam: 'Je souligne l’opération prioritaire à chaque ligne, et je simplifie à la fin',
        chip: '{{\\times}} \\text{ et } {{\\div}} \\text{ d’abord}',
      },
      mistake: {
        title: 'De gauche à droite',
        subtitle: '$\\frac{1}{4} + \\frac{3}{4} \\times \\frac{1}{6}$',
        wrongText:
          '$\\frac{1}{4} + \\frac{3}{4} \\times \\frac{1}{6}$ : on calcule $\\frac{1}{4} + \\frac{3}{4} = 1$, puis $1 \\times \\frac{1}{6} = \\frac{1}{6}$.',
        why: 'La multiplication est prioritaire : $\\frac{3}{4} \\times \\frac{1}{6} = \\frac{1}{8}$ se calcule en premier.',
        rightText: '$\\frac{1}{4} + \\frac{1}{8} = \\frac{3}{8}$.',
      },
      example: {
        title: 'Avec un nombre négatif',
        subtitle: '$-\\frac{1}{2} + \\frac{2}{3} \\div \\frac{4}{9}$',
        formula: '\\dfrac{2}{3} \\div \\dfrac{4}{9} = \\dfrac{2}{3} \\times \\dfrac{9}{4} = \\dfrac{3}{2}',
        text: 'La division d’abord : $\\frac{3}{2}$. Puis $-\\frac{1}{2} + \\frac{3}{2} = \\frac{2}{2} = 1$.',
      },
      quiz: [
        {
          q: '$\\frac{1}{2} + \\frac{1}{2} \\times \\frac{1}{5}$ vaut :',
          options: ['$\\frac{3}{5}$', '$\\frac{1}{5}$', '$\\frac{2}{7}$'],
          why: 'Le produit d’abord : $\\frac{1}{10}$. Puis $\\frac{5}{10} + \\frac{1}{10} = \\frac{6}{10} = \\frac{3}{5}$.',
        },
        {
          q: 'La forme irréductible de $\\frac{18}{24}$ est :',
          options: ['$\\frac{3}{4}$', '$\\frac{9}{12}$', '$\\frac{6}{8}$'],
          why: 'On divise par 6, le plus grand diviseur commun de 18 et de 24.',
        },
      ],
    },
  ],
  takeaway: {
    subtitle: 'lire, écrire, calculer',
    text: 'Je lis l’opération dans les mots de l’énoncé, j’écris le calcul, je respecte les priorités, et je donne un résultat irréductible.',
    note: 'Une fraction « du reste » se multiplie par ce reste.',
  },
  revision: {
    examples: [
      {
        tag: 'Choisir l’opération',
        lines: [
          'Un coureur fait $\\dfrac{2}{5}$ du parcours le matin et $\\dfrac{1}{4}$ l’après-midi. Quelle fraction a-t-il faite ?',
          '« En tout » : une somme. $\\dfrac{2}{5} + \\dfrac{1}{4} = \\dfrac{8}{20} + \\dfrac{5}{20} = \\dfrac{13}{20}$.',
        ],
      },
      {
        tag: 'Une fraction du reste',
        lines: [
          'Une cagnotte de 96 € : on dépense $\\dfrac{3}{8}$, puis $\\dfrac{2}{3}$ de ce qui reste.',
          'Il reste $\\dfrac{5}{8}$ ; seconde dépense : $\\dfrac{2}{3} \\times \\dfrac{5}{8} = \\dfrac{5}{12}$ de la cagnotte, soit 40 €.',
          'Il reste alors $1 - \\dfrac{3}{8} - \\dfrac{5}{12} = \\dfrac{5}{24}$ de la cagnotte : 20 €.',
        ],
      },
      {
        tag: 'Une situation',
        lines: [
          'Une recette demande $\\dfrac{3}{4}$ L de lait. On n’a qu’un verre doseur de $\\dfrac{1}{8}$ L.',
          '« Combien de fois » : $\\dfrac{3}{4} \\div \\dfrac{1}{8} = \\dfrac{3}{4} \\times 8 = 6$.',
          'Il faut remplir le verre 6 fois.',
        ],
      },
    ],
    exercises: [
      {
        title: 'Une fraction d’une quantité',
        level: 1,
        ask: 'Calcule les $\\dfrac{3}{5}$ de 45 €.',
        solution: ['$45 \\div 5 = 9$, puis $3 \\times 9 = 27$ €.'],
      },
      {
        title: 'Ce qui reste',
        level: 1,
        ask: 'On a bu $\\dfrac{5}{9}$ d’une bouteille. Quelle fraction reste-t-il ?',
        solution: ['$1 - \\dfrac{5}{9} = \\dfrac{4}{9}$'],
      },
      {
        title: 'Un produit',
        level: 2,
        ask: 'Calcule les $\\dfrac{2}{3}$ de $\\dfrac{9}{10}$.',
        solution: ['$\\dfrac{2}{3} \\times \\dfrac{9}{10} = \\dfrac{18}{30} = \\dfrac{3}{5}$'],
      },
      {
        title: 'Puis du reste',
        level: 3,
        ask: 'On utilise $\\dfrac{1}{3}$ d’un rouleau, puis $\\dfrac{3}{4}$ de ce qui reste. Quelle fraction du rouleau reste-t-il ?',
        solution: [
          'Il reste $\\dfrac{2}{3}$.',
          'Seconde part : $\\dfrac{3}{4} \\times \\dfrac{2}{3} = \\dfrac{1}{2}$.',
          'Il reste $1 - \\dfrac{1}{3} - \\dfrac{1}{2} = \\dfrac{1}{6}$.',
        ],
      },
      {
        title: 'Les priorités',
        level: 4,
        ask: 'Calcule $A = \\dfrac{7}{6} - \\dfrac{2}{3} \\times \\dfrac{5}{4}$.',
        solution: [
          '$\\dfrac{2}{3} \\times \\dfrac{5}{4} = \\dfrac{10}{12} = \\dfrac{5}{6}$',
          '$A = \\dfrac{7}{6} - \\dfrac{5}{6} = \\dfrac{2}{6} = \\dfrac{1}{3}$',
        ],
      },
      {
        title: 'Type brevet',
        level: 5,
        ask: 'Un héritage est partagé entre trois personnes. La première reçoit $\\dfrac{2}{5}$, la deuxième $\\dfrac{1}{3}$ de ce qui reste, la troisième le reste : 3 000 €. Quel est le montant de l’héritage ?',
        solution: [
          'Après la première : il reste $\\dfrac{3}{5}$.',
          'La deuxième reçoit $\\dfrac{1}{3} \\times \\dfrac{3}{5} = \\dfrac{1}{5}$.',
          'La troisième : $1 - \\dfrac{2}{5} - \\dfrac{1}{5} = \\dfrac{2}{5}$ de l’héritage, soit 3 000 €.',
          '$3\\,000 \\div \\dfrac{2}{5} = 3\\,000 \\times \\dfrac{5}{2} = 7\\,500$ €.',
        ],
      },
    ],
    brevet:
      'chaque étape d’un calcul s’écrit sur sa ligne, et le résultat final est une fraction irréductible ou un nombre décimal exact.',
    next: 'Mettre un problème en équation : c’est la leçon suivante.',
  },
  flat: {
    // « Une journée sur l’île » on kit2d since 2026-12-11 (its story: world/story.js — the bakery's bread board, the
    // boat's car deck, the causeway's tide gauge; docs/reports/DESIGN_2D_CALCULER_AVEC_DES_FRACTIONS.md)
    world: 'island-day',
    worldName: 'Une journée sur l’île',
    emoji: '🏝️',
    minutes: 55,
    description:
      'Choisir l’opération sur les fractions qui traduit un énoncé ; calculer une fraction d’une quantité puis une fraction de ce qui reste ; mener un calcul en respectant les priorités et donner le résultat sous forme irréductible.',
    exclude: [
      'La technique des quatre opérations sur les fractions (leçons de 4e)',
      'Rendre une fraction irréductible par le PGCD (unité 1)',
    ],
    modules: {
      warm: { desc: 'Six questions éclair : simplifier, multiplier, ajouter des fractions.' },
      operation: {
        slug: 'quelle-operation',
        title: 'La planche à pain',
        desc: 'Quatre commandes de pain, quatre outils : les mots de la commande disent l’opération.',
        action: 'Je choisis l’opération',
      },
      reste: {
        slug: 'le-lingot',
        title: 'Le pont-garage',
        desc: 'Le pont du bateau chargé à la main : une fraction du pont, puis une fraction de ce qui reste.',
        action: 'Je charge le pont',
        minutes: 15,
      },
      priorites: {
        slug: 'les-priorites',
        title: 'La chaussée',
        desc: 'La marée sur l’échelle : un calcul mené dans l’ordre des priorités, jusqu’au résultat irréductible.',
        action: 'Je mène le calcul',
      },
      fiche: { desc: 'Les mots qui disent l’opération, le reste, les priorités, les pièges.' },
      problem: {
        desc: 'La batterie du téléphone de Chloé, comme au brevet : une fraction, puis une fraction du reste.',
      },
    },
    practice: {
      nodes: [
        {
          key: 'operation',
          levels: [
            [1, 'operation'],
            [1.1, 'operation', 'quantite'],
          ],
          names: ['Course : quelle opération ?', 'Course : une fraction de…'],
          edge: 'Lire',
        },
        {
          key: 'reste',
          levels: [
            [1, 'reste'],
            [1.15, 'reste', 'duReste'],
          ],
          names: ['Course : ce qui reste', 'Course : puis du reste'],
          edge: 'Le reste',
        },
        { key: 'priorites', levels: [[1.1, 'priorite']], names: ['Course : les priorités'], edge: 'Calculer' },
      ],
      summary: {
        levels: [
          [1.15, ['operation', { key: 'operation' }], ['reste', { key: 'reste' }], ['priorite', { key: 'priorites' }]],
          [1.3, ['quantite', { key: 'operation' }], ['duReste', { key: 'reste' }], ['priorite', { key: 'priorites' }]],
        ],
        names: ['Course : toute l’enquête', 'Course : au rythme du brevet'],
        title: 'Défi du brevet',
        text: 'Les trois clés mêlées, plus vite : la révision avant le brevet.',
        edge: 'Le phare',
      },
      notes: {
        operation: 'Les mots de l’énoncé disent l’opération : « de » se lit « fois ».',
        reste: 'Une fraction du reste se multiplie par ce reste.',
        priorites: 'Parenthèses, puis $\\times$ et $\\div$, puis $+$ et $-$ ; résultat irréductible.',
      },
    },
  },
};
