/**
 * « Révision » of lesson `prouver-avec-le-calcul-litteral` — its OWN deck (features/revision/deck.js; REVISION_PAGE.md
 * §4): four stops, one per idea of the lesson, each in the same rhythm — the rule, a subject as on the brevet, a trap,
 * « à toi ». Hand-written: contexts and numbers of its own (none is the world's, none a textbook's). Every number is
 * re-computed by `deck.test.js` of this folder.
 */
export const DECK = {
  stops: [
    {
      id: 'programme',
      name: 'Traduire',
      title: 'Traduire un programme de calcul',
      cards: [
        {
          kind: 'rule',
          ask: 'Comment écrire un programme de calcul avec une lettre ?',
          body: [
            'On note $x$ le nombre choisi.',
            'Chaque étape s’applique à tout le résultat précédent : on le met entre parenthèses quand on le multiplie.',
          ],
          formula: '$x \\to x - 2 \\to 3(x - 2)$',
        },
        {
          kind: 'brevet',
          ask: [
            'Programme : choisir un nombre ; lui ajouter 6 ; multiplier le résultat par 2 ; retirer 12.',
            '1) Quel résultat obtient-on en choisissant 5 ?',
            '2) On note $x$ le nombre choisi : écris le résultat en fonction de $x$.',
            '3) Réduis cette expression.',
          ],
          lines: [
            '1) $(5 + 6) \\times 2 - 12 = 22 - 12 = 10$',
            '2) $2(x + 6) - 12$',
            '3) $2(x + 6) - 12 = 2x + 12 - 12 = 2x$',
            'Le résultat est toujours le double du nombre choisi.',
          ],
        },
        {
          kind: 'trap',
          ask: '« Ajouter 4, puis multiplier le résultat par 3 » s’écrit $3x + 4$.',
          why: [
            'Non : le 4 est ajouté avant, il est multiplié lui aussi : $3(x + 4)$.',
            'La preuve avec $x = 1$ : le programme donne $15$, alors que $3 \\times 1 + 4 = 7$.',
          ],
        },
        {
          kind: 'type',
          ask: [
            'Programme : choisir un nombre ; lui retirer 3 ; multiplier le résultat par 5.',
            'Quel résultat avec 7 ?',
          ],
          before: 'Avec 7 :',
          answer: 20,
          wrong: [
            { is: 32, why: 'Tu as multiplié 7 par 5 avant de retirer 3. Le programme retire d’abord.' },
            { is: 35, why: 'Tu as multiplié 7 par 5 sans retirer 3.' },
            { is: 4, why: 'Tu as retiré 3, mais tu n’as pas multiplié le résultat ensuite.' },
          ],
          miss: 'Pas encore. Retire 3, puis multiplie tout le résultat par 5.',
          ok: 'Chaque étape agit sur le résultat de la précédente.',
          done: '$(7 - 3) \\times 5 = 20$',
        },
      ],
    },
    {
      id: 'preuve',
      name: 'Prouver',
      title: 'Prouver que deux programmes sont égaux',
      cards: [
        {
          kind: 'rule',
          ask: 'Comment prouver que deux programmes donnent toujours le même résultat ?',
          body: [
            'Des essais ne suffisent pas : on ne peut pas essayer tous les nombres.',
            'On écrit les deux résultats avec $x$, on développe et on réduit : on doit trouver la même expression.',
          ],
          formula: '$(x + 1)(x + 4) = x^2 + 5x + 4$',
        },
        {
          kind: 'brevet',
          ask: [
            'Programme A : choisir un nombre ; lui ajouter 3 ; élever le résultat au carré. Programme B : choisir un nombre ; l’élever au carré ; ajouter 6 fois le nombre choisi ; ajouter 9.',
            '1) Vérifie que les deux programmes donnent le même résultat en choisissant 2.',
            '2) Écris les deux résultats en fonction de $x$.',
            '3) Prouve que les deux programmes donnent toujours le même résultat.',
          ],
          lines: [
            '1) A : $(2 + 3)^2 = 25$ ; B : $2^2 + 6 \\times 2 + 9 = 25$.',
            '2) A : $(x + 3)^2$ ; B : $x^2 + 6x + 9$.',
            '3) $(x + 3)^2 = (x + 3)(x + 3) = x^2 + 3x + 3x + 9 = x^2 + 6x + 9$.',
            'Les deux expressions sont égales : les programmes donnent toujours le même résultat.',
          ],
        },
        {
          kind: 'trap',
          ask: '« Avec 1 et avec 2, mes deux programmes donnent le même résultat : c’est prouvé. »',
          why: [
            'Non : deux essais ne sont pas tous les nombres.',
            'Par exemple, $x^2$ et $3x - 2$ donnent le même résultat avec 1 et avec 2, mais pas avec 0.',
          ],
        },
        {
          kind: 'type',
          ask: ['Développe et réduis $(x + 2)(x + 7)$.', 'Combien de $x$ obtiens-tu ?'],
          before: 'Nombre de $x$ :',
          answer: 9,
          wrong: [
            { is: 14, why: '14, c’est le nombre seul : le produit de 2 par 7.' },
            { is: 2, why: 'Il manque le produit de $x$ par 7 : compte les deux produits en $x$.' },
            { is: 7, why: 'Il manque le produit de 2 par $x$ : compte les deux produits en $x$.' },
          ],
          miss: 'Pas encore. Ajoute les deux produits en $x$.',
          ok: 'Les deux termes en $x$ se regroupent.',
          done: '$(x + 2)(x + 7) = x^2 + 9x + 14$',
        },
      ],
    },
    {
      id: 'contre-exemple',
      name: 'Réfuter',
      title: 'Réfuter avec un contre-exemple',
      cards: [
        {
          kind: 'rule',
          ask: 'Comment montrer qu’une affirmation « pour tout nombre » n’est pas vraie ?',
          body: [
            'Il suffit d’UN nombre qui la contredit : un contre-exemple.',
            'Des exemples qui marchent ne prouvent rien.',
          ],
          formula: '$x = 3 : \\quad 3^2 = 9 \\quad \\text{mais} \\quad 2 \\times 3 = 6$',
        },
        {
          kind: 'brevet',
          ask: [
            'Sam affirme : « Pour tout nombre $x$, $x^2 + 4$ et $4x$ sont égaux. »',
            '1) Calcule les deux expressions pour $x = 2$.',
            '2) Calcule-les pour $x = 1$.',
            '3) Sam a-t-il raison ?',
          ],
          lines: [
            '1) $2^2 + 4 = 8$ et $4 \\times 2 = 8$.',
            '2) $1^2 + 4 = 5$ et $4 \\times 1 = 4$.',
            '3) Les résultats diffèrent pour $x = 1$ : c’est un contre-exemple.',
            'Sam se trompe : son affirmation n’est pas vraie pour tout nombre.',
          ],
        },
        {
          kind: 'trap',
          ask: '« J’ai trouvé un nombre où ça marche : l’affirmation est prouvée. »',
          why: [
            'Non : un exemple montre seulement que ça marche pour CE nombre.',
            'Avec $x = 2$, $x^2 + 4$ et $4x$ donnent 8 tous les deux, et pourtant ils diffèrent avec 1.',
          ],
        },
        {
          kind: 'pick',
          ask: 'Quel nombre est un contre-exemple à « pour tout nombre $x$, $x^2 = 3x$ » ?',
          options: ['$x = 0$', '$x = 3$', '$x = 1$', 'aucun'],
          correct: 2,
          wrong: {
            0: 'Avec 0, les deux expressions donnent 0.',
            1: 'Avec 3, les deux expressions donnent 9.',
            3: 'Un nombre qui donne deux résultats différents existe : cherche-le.',
          },
          ok: 'Avec 1 : $1^2 = 1$, mais $3 \\times 1 = 3$.',
        },
      ],
    },
    {
      id: 'entiers',
      name: 'Les entiers',
      title: 'Prouver une propriété des entiers',
      cards: [
        {
          kind: 'rule',
          ask: 'Comment prouver une propriété de tous les entiers ?',
          body: [
            'On écrit les entiers avec UNE lettre : deux entiers consécutifs sont $n$ et $n + 1$.',
            'On réduit, puis on écrit le résultat sous une forme qui montre la propriété.',
          ],
          formula: '$n + (n + 1) = 2n + 1$',
        },
        {
          kind: 'brevet',
          ask: [
            'On s’intéresse à la somme de quatre entiers consécutifs.',
            '1) Calcule $5 + 6 + 7 + 8$.',
            '2) On note $n$ le plus petit : écris la somme en fonction de $n$ et réduis-la.',
            '3) Montre que cette somme est toujours un nombre pair.',
          ],
          lines: [
            '1) $5 + 6 + 7 + 8 = 26$',
            '2) $n + (n + 1) + (n + 2) + (n + 3) = 4n + 6$',
            '3) $4n + 6 = 2(2n + 3)$ : c’est le double d’un entier.',
            'La somme de quatre entiers consécutifs est toujours paire.',
          ],
        },
        {
          kind: 'trap',
          ask: '« Trois entiers consécutifs s’écrivent $n$, $m$ et $p$. »',
          why: [
            'Non : trois lettres différentes ne disent pas que les entiers se suivent.',
            'On écrit $n$, $n + 1$ et $n + 2$.',
          ],
        },
        {
          kind: 'type',
          ask: ['Trois entiers consécutifs ont pour somme 72.', 'Quel est l’entier du milieu ?'],
          before: 'L’entier du milieu :',
          answer: 24,
          wrong: [
            { is: 23, why: 'Avec 23 au milieu, la somme vaut 69.' },
            { is: 25, why: 'Avec 25 au milieu, la somme vaut 75.' },
            { is: 36, why: '36 est la moitié de 72 : ici, il y a trois entiers.' },
          ],
          miss: 'Pas encore. La somme vaut trois fois l’entier du milieu.',
          ok: 'La somme de trois entiers consécutifs vaut trois fois celui du milieu.',
          done: '$23 + 24 + 25 = 72 = 3 \\times 24$',
        },
      ],
    },
  ],
};
