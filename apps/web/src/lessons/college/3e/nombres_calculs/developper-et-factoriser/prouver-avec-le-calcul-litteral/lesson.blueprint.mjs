/**
 * THE SPEC of lesson `prouver-avec-le-calcul-litteral` — its rules written ONCE. `npm run lesson:build --
 * prouver-avec-le-calcul-litteral --only knowledge,bank` compiles it into `world/knowledge.js` (+ its test) and, with
 * `bank.blueprint.mjs`, the exercise bank (scripts/lib/lessonBuild.mjs — the shape of a spec is at its head).
 * `revision.js` of this lesson was written by hand before the compiler existed: it is not generated (no `revision`
 * part here). The key ids are the yard's (`world/yard.js`), in its order; no program and no number of the yard.
 */
export default {
  id: 'prouver-avec-le-calcul-litteral',
  concept: {
    title: 'Prouver avec des lettres',
    subtitle: 'une lettre parle pour tous les nombres',
    text: 'Essayer un programme de calcul sur quelques nombres donne une idée. Pour être sûr du résultat pour TOUS les nombres, on remplace le nombre choisi par une lettre et on calcule avec elle.',
  },
  recall: {
    title: 'Développer et réduire',
    subtitle: '$5(x + 2) = 5x + 10$',
    formula: '(x + 4)^2 = x^2 + 8x + 16',
    text: 'Développer, puis regrouper les termes qui se ressemblent : c’est la forme réduite.',
  },
  keys: [
    {
      id: 'machine',
      point: 'P1',
      kind: 'method',
      type: 'methodes',
      link: 'D’abord',
      card: { title: 'Un programme est une expression', subtitle: 'chaque étape agit sur tout le résultat' },
      sheet: {
        title: 'Un programme de calcul est une expression',
        summary:
          'On appelle le nombre choisi par une lettre et on écrit chaque étape ; chaque étape agit sur TOUT le résultat précédent : il faut des parenthèses.',
        rule: '\\text{ajouter } 7 \\text{, puis multiplier par } 3 :\\ {{3(x + 7)}}',
        hook: 'Chaque étape agit sur tout le résultat d’avant',
        example: '5(2x - 3) = 10x - 15',
        trap: 'Oublier les parenthèses : seule une partie du résultat serait multipliée',
        exam: 'J’écris le résultat de chaque étape sur sa ligne, avec des parenthèses, puis je développe et je réduis',
        chip: '{{(}}x + 7{{)}} \\times 3',
      },
      mistake: {
        title: 'Les parenthèses oubliées',
        subtitle: 'ajouter 7, puis multiplier par 3',
        wrongText: 'Choisir un nombre, ajouter 7, multiplier par 3 : on écrit $x + 7 \\times 3$.',
        why: 'Sans parenthèses, seul le 7 est multiplié. Avec 1, on trouverait $1 + 21 = 22$, alors que le programme donne $8 \\times 3 = 24$.',
        rightText: 'On écrit $3(x + 7)$, soit $3x + 21$.',
      },
      example: {
        title: 'Trois étapes',
        subtitle: 'multiplier par 2, retirer 3, multiplier par 5',
        formula: '5(2x - 3) = 10x - 15',
        text: 'On écrit une étape après l’autre : $2x$, puis $2x - 3$, puis 5 fois tout ce résultat.',
      },
      quiz: [
        {
          q: 'Choisir un nombre, lui ajouter 6, puis multiplier par 4 :',
          options: ['$4(x + 6)$', '$x + 6 \\times 4$', '$4x + 6$'],
          why: 'L’addition se fait d’abord : c’est tout son résultat, $x + 6$, qui est multiplié par 4.',
        },
        {
          q: 'Choisir un nombre, le multiplier par 7, puis retirer 2 :',
          options: ['$7x - 2$', '$7(x - 2)$', '$x - 14$'],
          why: 'La multiplication se fait d’abord : seul le nombre de départ est multiplié par 7.',
        },
      ],
    },
    {
      id: 'preuve',
      point: 'P2',
      kind: 'method',
      type: 'methodes',
      link: 'Toujours égaux ?',
      card: { title: 'Prouver une égalité', subtitle: 'la même forme réduite' },
      sheet: {
        title: 'Prouver que deux programmes sont toujours égaux',
        summary:
          'Des essais ne prouvent pas. On écrit les deux programmes avec une lettre, on développe et on réduit : la même forme réduite prouve l’égalité pour tous les nombres.',
        rule: '\\text{même forme réduite} \\Rightarrow {{\\text{toujours égaux}}}',
        hook: 'Une lettre parle pour tous les nombres',
        example: 'x(x + 10) = x^2 + 10x \\quad (x + 5)^2 - 25 = x^2 + 10x',
        trap: 'Conclure après quelques essais réussis',
        exam: 'Je nomme le nombre choisi par une lettre, je réduis chaque programme, puis je conclus par une phrase',
        chip: '\\text{pour } {{\\text{tout}}} \\text{ nombre}',
      },
      mistake: {
        title: 'Des essais pris pour une preuve',
        subtitle: '« ça marche pour 0, 1 et 2 »',
        wrongText: 'Avec 0, 1 et 2, les deux programmes donnent le même résultat : ils sont donc toujours égaux.',
        why: 'Trois essais ne disent rien des autres nombres, et il y en a une infinité.',
        rightText:
          'On écrit les deux programmes avec $x$ : la même forme réduite prouve l’égalité pour tous les nombres.',
      },
      example: {
        title: 'Deux programmes, une forme',
        subtitle: '$x(x + 10)$ et $(x + 5)^2 - 25$',
        formula: '(x + 5)^2 - 25 = x^2 + 10x + 25 - 25 = x^2 + 10x',
        text: 'Et $x(x + 10) = x^2 + 10x$ : la même forme réduite. Les deux programmes donnent toujours le même résultat.',
      },
      quiz: [
        {
          q: 'Deux programmes donnent le même résultat pour 1, 2 et 10. On peut dire :',
          options: ['rien de sûr pour les autres nombres', 'ils sont toujours égaux', 'ils ne sont jamais égaux'],
          why: 'Trois essais réussis ne disent rien des autres nombres : seule une preuve avec une lettre conclut.',
        },
        {
          q: 'Les programmes $4(x + 3)$ et $4x + 12$ sont :',
          options: ['toujours égaux', 'égaux seulement pour $x = 0$', 'jamais égaux'],
          why: 'En développant, $4(x + 3) = 4x + 12$ : la même forme réduite, donc le même résultat pour tout nombre.',
        },
      ],
    },
    {
      id: 'contre-exemple',
      point: 'P3',
      kind: 'method',
      type: 'methodes',
      link: 'Et sinon ?',
      card: { title: 'Le contre-exemple', subtitle: 'un seul nombre suffit à réfuter' },
      sheet: {
        title: 'Réfuter par un contre-exemple',
        summary:
          'Pour montrer qu’une affirmation « pour tout nombre » ne tient pas, un seul nombre qui ne marche pas suffit : c’est un contre-exemple.',
        rule: '{{1}} \\text{ contre-exemple} \\Rightarrow \\text{l’affirmation ne tient pas}',
        hook: 'Un seul suffit à réfuter, mille ne prouvent rien',
        example: 'x = 1 :\\ (1 + 3)^2 = 16 \\quad 1^2 + 9 = 10',
        trap: 'Chercher beaucoup d’exemples qui marchent au lieu d’un seul qui ne marche pas',
        exam: 'Je donne le nombre choisi, les deux résultats, et j’écris « c’est un contre-exemple »',
        chip: '{{1}} \\text{ suffit}',
      },
      mistake: {
        title: 'Des exemples qui marchent',
        subtitle: 'essayer 1, 2 et 5, puis conclure',
        wrongText:
          'On affirme que $3x$ est toujours plus grand que $x$. Avec 1, 2 et 5, cela marche : l’affirmation est donc sûre.',
        why: 'Des exemples qui marchent ne prouvent rien. Il faut aussi regarder du côté de 0 et des nombres négatifs.',
        rightText: 'Pour $x = -1$, $3x$ vaut $-3$, qui est plus petit que $-1$ : un contre-exemple.',
      },
      example: {
        title: 'Une affirmation réfutée',
        subtitle: '$(x + 3)^2$ et $x^2 + 9$',
        text: 'On affirme que $(x + 3)^2$ et $x^2 + 9$ sont toujours égaux. Pour $x = 1$, la première expression vaut 16 et la seconde vaut 10.',
        note: 'Un seul nombre qui ne marche pas : l’affirmation est réfutée.',
      },
      quiz: [
        {
          q: 'On affirme que $3x$ et $x + 6$ sont toujours égaux. Un contre-exemple est :',
          options: ['$x = 1$', '$x = 3$', 'il n’y en a pas'],
          why: 'Pour $x = 1$, on trouve 3 d’un côté et 7 de l’autre. Pour $x = 3$, les deux résultats valent 9.',
        },
        {
          q: 'Pour réfuter une affirmation « pour tout nombre », il faut :',
          options: ['un seul contre-exemple', 'au moins trois contre-exemples', 'une preuve avec une lettre'],
          why: 'Un seul nombre qui ne marche pas suffit : l’affirmation ne tient plus pour tous les nombres.',
        },
      ],
    },
    {
      id: 'entiers',
      point: 'P4',
      kind: 'method',
      type: 'regles',
      link: 'Avec des entiers',
      card: { title: 'Les entiers écrits avec une lettre', subtitle: '$n$, $n + 1$, $n + 2$' },
      sheet: {
        title: 'Les entiers écrits avec une lettre',
        summary:
          'Si une lettre désigne un entier, l’entier qui suit s’obtient en ajoutant 1 ; un nombre pair est le double d’un entier, un nombre impair est un nombre pair augmenté de 1.',
        rule: 'n,\\ n + 1,\\ n + 2 \\quad \\text{pair} : {{2n}} \\quad \\text{impair} : {{2n + 1}}',
        hook: 'Le suivant : on ajoute 1',
        example: 'n + (n + 1) + (n + 2) = 3n + 3 = 3(n + 1)',
        trap: 'Écrire le double à la place de l’entier suivant',
        exam: 'J’écris les entiers avec une lettre, je réduis leur somme, puis je la factorise pour lire le multiple',
        chip: 'n {{+ 1}}',
      },
      mistake: {
        title: 'Le double pris pour le suivant',
        subtitle: '$n$, $2n$, $3n$ ?',
        wrongText: 'Trois entiers qui se suivent s’écrivent $n$, $2n$ et $3n$.',
        why: '$2n$ est le double de $n$, pas l’entier qui le suit : après 8 vient 9, pas 16.',
        rightText: 'Ils s’écrivent $n$, $n + 1$ et $n + 2$.',
      },
      example: {
        title: 'Trois entiers qui se suivent',
        subtitle: 'toujours un multiple de 3',
        formula: 'n + (n + 1) + (n + 2) = 3n + 3 = 3(n + 1)',
        text: 'Le résultat est 3 fois un entier : c’est un multiple de 3. Par exemple $7 + 8 + 9 = 24$ et $24 = 3 \\times 8$.',
      },
      quiz: [
        {
          q: 'L’entier qui suit $n + 4$ est :',
          options: ['$n + 5$', '$2n + 4$', '$n + 41$'],
          why: 'Pour passer à l’entier suivant, on ajoute 1 : $n + 4 + 1 = n + 5$.',
        },
        {
          q: 'La somme $n + (n + 1)$ de deux entiers qui se suivent est :',
          options: ['$2n + 1$, un nombre impair', '$2n$, un nombre pair', '$n^2 + 1$'],
          why: '$n + n + 1 = 2n + 1$ : un nombre pair augmenté de 1, donc un nombre impair.',
        },
      ],
    },
  ],
  takeaway: {
    subtitle: 'prouver ou réfuter',
    text: 'Pour PROUVER pour tous les nombres : une lettre, on développe, on réduit. Pour RÉFUTER : un seul contre-exemple.',
    note: 'Des exemples qui marchent, même nombreux, ne sont jamais une preuve.',
  },
};
