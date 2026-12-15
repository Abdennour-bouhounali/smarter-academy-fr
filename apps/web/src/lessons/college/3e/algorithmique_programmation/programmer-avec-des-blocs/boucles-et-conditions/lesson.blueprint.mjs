/**
 * THE SPEC of lesson `boucles-et-conditions` — its rules written ONCE.
 * `npm run lesson:build -- boucles-et-conditions` compiles it into the knowledge sheets, the revision page, the exercise
 * bank (with `bank.blueprint.mjs`) and the GLUE of the flat lesson (`flat` part → index, routes, pack, config,
 * world/index.js, world/evidence.js, world/practice.js — scripts/lib/lessonGlue.mjs). Written by hand beside it:
 * `world/yard.js`, `world/story.js` (its own flat world « Le club de tennis », `tennis-club` — the court n° 4, the
 * covered hall, the tournament board, M. Benali's workshop), `world/waves.js` (the quick questions). Own numbers; no
 * money, no bet. Design: docs/reports/DESIGN_2D_BOUCLES_ET_CONDITIONS.md.
 * The keys follow the STORY: 🗝 repeter-jusqu-a (P1), 🗝 boucles-et-si (P2), 🗝 simuler-et-compter (P3),
 * 🗝 tester-et-corriger (P4).
 */
export default {
  id: 'boucles-et-conditions',
  concept: {
    title: 'Boucles « jusqu’à » et conditions',
    subtitle: 'une boucle qui s’arrête seule, des « si » dans des boucles, une simulation, un programme testé',
    text: 'La boucle « répéter jusqu’à » teste sa condition avant chaque tour et s’arrête dès qu’elle est vraie. Un « si » placé dans une boucle est testé à chaque tour, et une boucle peut en contenir une autre. Un nombre aléatoire et un compteur simulent une expérience ; un programme se teste sur un cas dont on connaît le résultat, et se corrige une instruction à la fois.',
  },
  recall: {
    title: 'Une condition, « si … alors … sinon »',
    subtitle: 'une comparaison vraie ou fausse décide du bloc exécuté',
    text: 'Une condition compare deux valeurs : elle est vraie ou fausse. « si condition alors … sinon … » exécute la première bouche quand la condition est vraie, la seconde quand elle est fausse.',
    rule: {
      tag: 'À savoir',
      lines: [
        'Avec $n = 12$, la condition $n > 10$ est vraie, la condition $n > 12$ est fausse.',
        'Avec $n = 12$, « si $n > 15$ alors dire grand sinon dire petit » dit « petit ».',
      ],
    },
    example: 'mettre $n$ à $5$ ; répéter $3$ fois [ajouter $6$ à $n$] : $n$ vaut $5 + 3 \\times 6 = 23$.',
    task: {
      ask: 'mettre $n$ à $9$ ; si $n < 9$ alors ajouter $4$ à $n$ sinon ajouter $1$ à $n$. Que vaut $n$ ?',
      solution: ['$9 < 9$ est une condition fausse : c’est « sinon » qui s’exécute.', '$n$ vaut $9 + 1 = 10$.'],
    },
  },
  keys: [
    {
      id: 'repeter-jusqu-a',
      point: 'P1',
      kind: 'method',
      type: 'methodes',
      link: 'D’abord',
      card: { title: 'La boucle « jusqu’à »', subtitle: 'elle s’arrête toute seule' },
      sheet: {
        title: 'Une boucle « répéter jusqu’à » qui s’arrête quand une condition est remplie',
        summary:
          'La boucle « répéter jusqu’à condition » teste la condition AVANT chaque tour : fausse, elle fait un tour ; vraie, elle s’arrête. Pour savoir combien de tours elle fait, on écrit la suite des valeurs de la variable et on repère la première qui rend la condition vraie. Une condition vraie dès le départ ne fait aucun tour ; une condition « = » sur une valeur que la variable saute n’est jamais vraie.',
        rule: '{{3}}, 9, 15, 21 \\text{ : la boucle s’arrête à } 27 > {{24}}',
        hook: 'Testée avant chaque tour, elle s’arrête dès que sa condition est vraie',
        example: '\\text{jusqu’à } n > 24 \\text{ depuis } 3 \\text{ par } +6 : 4 \\text{ tours}',
        trap: 'Écrire la condition pour continuer au lieu de celle pour s’arrêter ; un « = » sur une valeur jamais atteinte',
        exam: 'J’écris les valeurs de la variable, je repère la première qui rend la condition vraie, je compte les tours d’avant',
        chip: '\\text{jusqu’à } n > {{24}}',
      },
      mistake: {
        title: 'La condition pour continuer',
        subtitle: 'une boucle qui ne tourne jamais',
        wrongText: 'Pour tourner tant que n < 24, j’écris : répéter jusqu’à n < 24.',
        why: 'Au départ n vaut 3 : 3 < 24 est vraie, la boucle s’arrête avant son premier tour.',
        rightText: 'La condition dit quand s’arrêter : répéter jusqu’à n > 24 (ou n ≥ 24 selon le besoin).',
      },
      example: {
        title: 'La citerne qui se remplit',
        subtitle: 'une boucle qui s’arrête seule',
        formula: '3, 9, 15, 21, 27',
        text: 'mettre n à 3 ; répéter jusqu’à n > 24 [ajouter 6 à n]. Après 21, n vaut 27 : la condition devient vraie, la boucle a fait 4 tours.',
      },
      quiz: [
        {
          q: 'La boucle « répéter jusqu’à » teste sa condition…',
          options: ['avant chaque tour', 'après chaque tour', 'une seule fois, au début'],
          why: 'Comme dans Scratch : une condition vraie dès le départ ne fait faire aucun tour.',
        },
        {
          q: 'mettre $n$ à $0$ ; répéter jusqu’à $n = 9$ [ajouter $2$ à $n$]. La boucle…',
          options: ['ne s’arrête jamais', 'fait $4$ tours', 'fait $5$ tours'],
          why: '$n$ prend les valeurs $0, 2, 4, 6, 8, 10, \\ldots$ : jamais $9$.',
        },
      ],
    },
    {
      id: 'boucles-et-si',
      point: 'P2',
      kind: 'method',
      type: 'methodes',
      link: 'Ensuite',
      card: { title: 'Boucles et « si » ensemble', subtitle: 'chacun à sa place' },
      sheet: {
        title: 'Combiner les boucles « répéter … fois », « répéter jusqu’à » et des « si »',
        summary:
          'Un « si » placé dans une boucle est testé à chaque tour ; placé après la boucle, il n’est testé qu’une fois. Une boucle peut en contenir une autre : la boucle intérieure fait tous ses tours à chaque tour de l’extérieure. Pour vérifier un programme, on suit une variable sur quelques tours.',
        rule: '\\text{répéter } {{3}} \\text{ fois [ } \\ldots {{4}} \\text{ tours} \\ldots \\text{ ]} : 3 \\times 4 = 12',
        hook: 'Dans la boucle, le « si » est testé à chaque tour',
        example: '0 \\to 15 \\to 30 \\to 40 \\to \\text{Jeu}',
        trap: 'Placer le « si » après la boucle ; inverser les blocs de « si » et de « sinon »',
        exam: 'Je suis la variable tour par tour, en disant à chaque tour si la condition est vraie',
        chip: '\\text{si } \\ldots \\text{ dans la boucle}',
      },
      mistake: {
        title: 'Le « si » après la boucle',
        subtitle: 'testé une seule fois',
        wrongText: 'répéter 8 fois [ajouter 3 à n] ; si n > 10 alors mettre n à 0.',
        why: 'Le « si » est après la boucle : il n’est testé qu’une fois, quand les huit tours sont faits.',
        rightText: 'répéter 8 fois [ajouter 3 à n ; si n > 10 alors mettre n à 0] : testé à chaque tour.',
      },
      example: {
        title: 'Le compteur de l’ascenseur',
        subtitle: 'une boucle dans une boucle',
        formula: '2 \\times 6 = 12',
        text: 'répéter 2 fois [répéter 6 fois [monter d’un étage] ; redescendre] : la boucle intérieure fait ses 6 tours à chacun des 2 tours de l’extérieure, 12 étages montés.',
      },
      quiz: [
        {
          q: 'Un « si » placé à l’intérieur d’une boucle de $7$ tours est testé…',
          options: ['$7$ fois', '$1$ fois', '$0$ fois'],
          why: 'Tout ce qui est dans la bouche de la boucle est exécuté à chaque tour.',
        },
        {
          q: 'répéter $4$ fois [répéter $5$ fois [lancer]] : combien de lancers ?',
          options: ['$20$', '$9$', '$5$'],
          why: 'La boucle intérieure fait ses $5$ tours à chacun des $4$ tours : $4 \\times 5 = 20$.',
        },
      ],
    },
    {
      id: 'simuler-et-compter',
      point: 'P3',
      kind: 'method',
      type: 'methodes',
      link: 'Puis',
      card: { title: 'Simuler et compter', subtitle: 'un hasard, un compteur' },
      sheet: {
        title: 'Programmer la simulation d’une expérience aléatoire qui compte ses issues',
        summary:
          'Un nombre aléatoire choisit l’issue : « nombre aléatoire entre 1 et 6 ≤ 2 » est vraie avec la probabilité $\\dfrac{2}{6}$. Un compteur se met à 0 AVANT la boucle et augmente de 1 dans le « si » de l’issue comptée. La fréquence est compteur ÷ nombre de tours ; sur beaucoup de tours, elle se rapproche de la probabilité.',
        rule: '\\dfrac{\\text{compteur}}{N} \\approx {{p}}',
        hook: 'À 0 avant la boucle, +1 dans le « si »',
        example: 'N = 600,\\ p = \\dfrac{1}{3} : \\text{environ } 200',
        trap: 'Remettre le compteur à 0 dans la boucle ; ne jamais le remettre à 0 entre deux essais',
        exam: 'J’écris la condition qui a la bonne probabilité, je place le compteur, je calcule N × p',
        chip: '\\text{fréquence} \\to p',
      },
      mistake: {
        title: 'Le compteur remis à 0 au tour',
        subtitle: 'il ne compte plus rien',
        wrongText: 'répéter 300 fois [mettre six à 0 ; si nombre aléatoire entre 1 et 6 = 6 alors ajouter 1 à six].',
        why: 'À chaque tour le compteur repart de 0 : à la fin il vaut 0 ou 1.',
        rightText: 'mettre six à 0 ; répéter 300 fois [si nombre aléatoire entre 1 et 6 = 6 alors ajouter 1 à six].',
      },
      example: {
        title: 'Le dé simulé',
        subtitle: 'six cents lancers',
        formula: '600 \\times \\dfrac{1}{6} = 100',
        text: 'mettre six à 0 ; répéter 600 fois [si nombre aléatoire entre 1 et 6 = 6 alors ajouter 1 à six]. On attend environ 100 six ; chaque essai en donne un nombre proche, jamais toujours le même.',
      },
      quiz: [
        {
          q: '« nombre aléatoire entre $1$ et $10$ $\\leq 3$ » est vraie avec la probabilité…',
          options: ['$0{,}3$', '$0{,}4$', '$3$'],
          why: 'Trois nombres sur dix conviennent : $1$, $2$ et $3$.',
        },
        {
          q: 'Avec beaucoup de tours, la fréquence simulée…',
          options: ['se rapproche de la probabilité', 'est toujours égale à la probabilité', 's’en éloigne'],
          why: 'Chaque essai donne une autre fréquence, de plus en plus proche de la probabilité quand le nombre de tours grandit.',
        },
      ],
    },
    {
      id: 'tester-et-corriger',
      point: 'P4',
      kind: 'method',
      type: 'methodes',
      link: 'Enfin',
      card: { title: 'Tester et corriger', subtitle: 'une instruction à la fois' },
      sheet: {
        title: 'Tester un programme et corriger l’instruction qui donne un mauvais résultat',
        summary:
          'On teste un programme sur un cas dont on connaît déjà le résultat. S’il se trompe, on le déroule pas à pas : la trace écrit, à chaque tour, les variables et la condition. La première ligne qui s’écarte montre l’instruction fautive : on change cette seule instruction, puis on reteste.',
        rule: 'c = 0 \\quad c < 0 \\text{ : fausse} \\quad \\text{un tour de trop}',
        hook: 'Un cas connu, la trace, une instruction changée',
        example: '\\text{jusqu’à } c < 0 \\to \\text{jusqu’à } c = 0',
        trap: 'Changer plusieurs blocs à la fois : l’erreur peut se cacher au lieu d’être corrigée',
        exam: 'Je déroule le programme sur un petit cas, j’écris la trace, je nomme l’instruction fautive et je la corrige',
        chip: '\\text{trace} \\to \\text{instruction fautive}',
      },
      mistake: {
        title: 'Deux blocs changés d’un coup',
        subtitle: 'le résultat semble juste',
        wrongText: 'Le compte à rebours fait un tour de trop : je change le départ ET la condition.',
        why: 'Deux changements peuvent se compenser ou se cumuler : on ne sait plus lequel était fautif.',
        rightText: 'Je change une seule instruction, celle de la première ligne fausse de la trace, puis je reteste.',
      },
      example: {
        title: 'Le compte à rebours',
        subtitle: 'un tour de trop',
        formula: '12 \\text{ boîtes}, 13 \\text{ tours}',
        text: 'mettre c à 12 ; répéter jusqu’à c < 0 [ouvrir une boîte ; ajouter −1 à c]. La trace montre « c = 0, c < 0 fausse » : un treizième tour. Avec « jusqu’à c = 0 », 12 tours.',
      },
      quiz: [
        {
          q: 'Pour trouver l’instruction fautive, on teste le programme…',
          options: ['sur un cas dont on connaît le résultat', 'sur le cas le plus grand possible', 'plus vite'],
          why: 'Sans résultat connu, on ne peut pas voir quelle ligne de la trace s’écarte.',
        },
        {
          q: 'La trace montre l’instruction fautive : on change…',
          options: ['cette seule instruction, puis on reteste', 'tous les blocs suspects', 'le nombre de tours'],
          why: 'Changer plusieurs blocs à la fois peut cacher l’erreur au lieu de la corriger.',
        },
      ],
    },
  ],
  takeaway: {
    subtitle: 'arrêter, imbriquer, compter, corriger',
    text: 'Une boucle « répéter jusqu’à » teste sa condition avant chaque tour et s’arrête quand elle devient vraie. Un « si » dans une boucle est testé à chaque tour ; une boucle dans une boucle fait tous ses tours à chaque tour. Pour simuler, un nombre aléatoire choisit l’issue et un compteur, mis à 0 avant la boucle, la compte. Un programme se teste sur un cas connu et se corrige une instruction à la fois.',
    note: 'Les blocs sont ceux de Scratch en français ; une machine ou un lutin, les règles sont les mêmes.',
  },
  revision: {
    examples: [
      {
        tag: 'Une boucle « jusqu’à »',
        lines: [
          'mettre $n$ à $4$ ; répéter jusqu’à $n > 30$ [ajouter $9$ à $n$].',
          '$n$ prend les valeurs $4$, $13$, $22$, $31$.',
          '$31 > 30$ est vraie : la boucle s’arrête après $3$ tours.',
        ],
      },
      {
        tag: 'Un « si » dans une boucle',
        lines: [
          'mettre $n$ à $0$ ; répéter $5$ fois [ajouter $4$ à $n$ ; si $n > 9$ alors mettre $n$ à $0$].',
          '$n$ vaut $4$, $8$, $12 \\to 0$, $4$, $8$.',
          'À la fin, $n$ vaut $8$.',
        ],
      },
      {
        tag: 'Une simulation',
        lines: [
          'mettre $pile$ à $0$ ; répéter $400$ fois [si nombre aléatoire entre $1$ et $2$ $= 1$ alors ajouter $1$ à $pile$].',
          'La probabilité est $\\dfrac{1}{2}$ : on attend environ $400 \\times 0{,}5 = 200$.',
        ],
      },
      {
        tag: 'Un programme corrigé',
        lines: [
          'Une boîte de $18$ biscuits ; mettre $b$ à $18$ ; répéter jusqu’à $b < 0$ [prendre un biscuit ; ajouter $-1$ à $b$].',
          'La trace : $b = 0$, $b < 0$ fausse : un dix-neuvième tour, boîte vide.',
          'On change une instruction : répéter jusqu’à $b = 0$, et la boucle fait $18$ tours.',
        ],
      },
    ],
    exercises: [
      {
        title: 'Les valeurs de la variable',
        level: 1,
        ask: 'mettre $n$ à $6$ ; répéter jusqu’à $n > 20$ [ajouter $5$ à $n$]. Écris les valeurs de $n$. Combien de tours ?',
        solution: ['$6$, $11$, $16$, $21$.', '$21 > 20$ : la boucle s’arrête après $3$ tours.'],
      },
      {
        title: 'Une condition déjà vraie',
        level: 1,
        ask: 'mettre $n$ à $50$ ; répéter jusqu’à $n > 40$ [ajouter $3$ à $n$]. Combien de tours ?',
        solution: ['La condition est testée avant le premier tour : $50 > 40$ est vraie.', 'Aucun tour.'],
      },
      {
        title: 'Deux boucles',
        level: 2,
        ask: 'répéter $3$ fois [répéter $8$ fois [ajouter $1$ à $n$]] avec $n$ qui part de $0$. Que vaut $n$ ?',
        solution: ['La boucle intérieure ajoute $8$ à chacun des $3$ tours.', '$n = 3 \\times 8 = 24$.'],
      },
      {
        title: 'Un « si » dans la boucle',
        level: 3,
        ask: 'mettre $s$ à $0$ ; répéter $4$ fois [si $s < 12$ alors ajouter $5$ à $s$ sinon ajouter $1$ à $s$]. Que vaut $s$ ?',
        solution: ['$0 \\to 5 \\to 10 \\to 15$ ; $15 < 12$ est fausse : $16$.', '$s$ vaut $16$.'],
      },
      {
        title: 'La simulation',
        level: 4,
        ask: 'Une simulation répète $900$ fois [si nombre aléatoire entre $1$ et $9$ $\\leq 2$ alors ajouter $1$ à $c$]. Où place-t-on « mettre $c$ à $0$ » ? Combien de fois $c$ augmente-t-il, environ ?',
        solution: ['Avant la boucle.', 'Probabilité $\\dfrac{2}{9}$ : environ $900 \\times \\dfrac{2}{9} = 200$.'],
      },
      {
        title: 'Le programme qui se trompe',
        level: 5,
        ask: 'Un programme doit remplir $20$ verres : mettre $v$ à $0$ ; répéter jusqu’à $v > 20$ [remplir un verre ; ajouter $1$ à $v$]. Teste-le, trouve l’instruction fautive et corrige-la.',
        solution: [
          '$v$ vaut $0, 1, \\ldots, 20$ : $20 > 20$ est fausse, un vingt et unième verre est rempli.',
          'L’instruction fautive : la condition. Avec « jusqu’à $v = 20$ », $20$ verres.',
        ],
      },
    ],
    brevet:
      'on écrit les valeurs d’une variable tour par tour pour justifier le nombre de tours d’une boucle, on dit si un « si » est dans la boucle ou après, on place un compteur dans une simulation et on calcule le nombre attendu, et on corrige l’instruction qui donne le mauvais résultat.',
    next: 'La leçon suivante : « Faire interagir des lutins ».',
  },
  flat: {
    // its own flat world « Le club de tennis » on kit2d (world/story.js — the court n° 4, the covered hall, the
    // tournament board, the repair workshop), its blocks drawn with kit2d/gestures/code/
    world: 'tennis-club',
    worldName: 'Le club de tennis',
    emoji: '🎾',
    minutes: 50,
    description:
      'Au club de tennis, programmer la machine lance-balles et le tableau des scores : une boucle qui s’arrête toute seule, des boucles et des « si » ensemble, une simulation qui compte, et un programme qu’on teste pour le corriger.',
    exclude: [
      'Les scripts en parallèle et les messages (leçon suivante)',
      'Les blocs personnalisés (leçon précédente)',
    ],
    modules: {
      warm: {
        desc: 'Ce qu’il faut avant la leçon : une variable, une comparaison vraie ou fausse, « si … alors … sinon », une fréquence.',
      },
      'repeter-jusqu-a': {
        slug: 'le-court-n-4',
        title: 'Le court n° 4',
        desc: 'La machine lance jusqu’à ce que… : écrire la condition qui l’arrête au bon moment.',
        action: 'J’écris la condition',
        minutes: 13,
      },
      'boucles-et-si': {
        slug: 'la-halle-couverte',
        title: 'La halle couverte',
        desc: 'Une machine qui balaie le court et un tableau qui compte les points : des boucles et des « si », chacun à sa place.',
        action: 'Je place le si',
        minutes: 13,
      },
      'simuler-et-compter': {
        slug: 'le-tableau-du-tournoi',
        title: 'Le tableau du tournoi',
        desc: 'Simuler mille balles de l’adversaire et compter ses revers.',
        action: 'Je pose le compteur',
        minutes: 12,
      },
      'tester-et-corriger': {
        slug: 'l-atelier-du-reparateur',
        title: 'L’atelier du réparateur',
        desc: 'Le programme se trompe : le dérouler pas à pas et changer la bonne instruction.',
        action: 'Je trouve le bloc fautif',
        minutes: 12,
      },
      fiche: {
        desc: 'La boucle « jusqu’à », le « si » dans la boucle, le compteur d’une simulation, la trace d’un programme : un exemple, les pièges, les mots.',
      },
      problem: {
        desc: 'La machine et son panier de balles, comme au brevet : une condition jamais vraie, puis corrigée.',
      },
    },
    practice: {
      nodes: [
        {
          key: 'repeter-jusqu-a',
          levels: [
            [1, 'tours'],
            [1.1, 'tours', 'finale'],
          ],
          names: ['Course : les tours', 'Course : la valeur finale'],
          edge: 'La boucle',
        },
        {
          key: 'boucles-et-si',
          levels: [
            [1.1, 'si'],
            [1.15, 'si', 'imbrique'],
          ],
          names: ['Course : le si', 'Course : deux boucles'],
          edge: 'Le si',
        },
        {
          key: 'simuler-et-compter',
          levels: [
            [1.1, 'proba'],
            [1.15, 'proba', 'attendu'],
          ],
          names: ['Course : la condition', 'Course : le compteur'],
          edge: 'La simulation',
        },
        {
          key: 'tester-et-corriger',
          levels: [[1.15, 'decompte']],
          names: ['Course : la trace'],
          edge: 'La trace',
        },
      ],
      summary: {
        levels: [
          [
            1.15,
            ['tours', { key: 'repeter-jusqu-a' }],
            ['si', { key: 'boucles-et-si' }],
            ['proba', { key: 'simuler-et-compter' }],
            ['decompte', { key: 'tester-et-corriger' }],
          ],
          [
            1.3,
            ['finale', { key: 'repeter-jusqu-a' }],
            ['imbrique', { key: 'boucles-et-si' }],
            ['attendu', { key: 'simuler-et-compter' }],
            ['decompte', { key: 'tester-et-corriger' }],
          ],
        ],
        names: ['Course : tout le club', 'Course : au rythme du brevet'],
        title: 'Défi du brevet',
        text: 'Les quatre clés mêlées, plus vite : la révision avant le brevet.',
        edge: 'Le club',
      },
      notes: {
        'repeter-jusqu-a':
          'La boucle « jusqu’à » teste sa condition avant chaque tour et s’arrête dès qu’elle est vraie.',
        'boucles-et-si':
          'Un « si » dans une boucle est testé à chaque tour ; une boucle intérieure fait tous ses tours à chaque tour.',
        'simuler-et-compter':
          'Un compteur se met à 0 avant la boucle et augmente dans le « si » ; la fréquence se rapproche de la probabilité.',
        'tester-et-corriger':
          'On teste sur un cas connu, on suit la trace, on change une seule instruction, puis on reteste.',
      },
    },
  },
};
