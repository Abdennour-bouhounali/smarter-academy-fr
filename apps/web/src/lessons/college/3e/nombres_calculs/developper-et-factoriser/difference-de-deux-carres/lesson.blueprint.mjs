/**
 * THE SPEC of lesson `difference-de-deux-carres` — its rules written ONCE. `npm run lesson:build -- difference-de-deux-carres
 * --only knowledge,bank` compiles it into `world/knowledge.js` (+ its test) and, with `bank.blueprint.mjs`, the exercise
 * bank (scripts/lib/lessonBuild.mjs — the shape of a spec is at its head). `revision.js` of this lesson was written by
 * hand before the compiler existed: it is not generated (no `revision` part here).
 */
export default {
  id: 'difference-de-deux-carres',
  concept: {
    title: 'Une expression, deux formes',
    subtitle: 'un produit ou une différence de deux carrés',
    text: 'Une dalle carrée de côté $a$ dont on retire un coin carré de côté $b$ se recolle en un rectangle de côtés $a + b$ et $a - b$. La même aire s’écrit donc $a^2 - b^2$ ou $(a + b)(a - b)$.',
  },
  recall: {
    title: 'La double distributivité',
    subtitle: 'quatre produits',
    formula: '(a + b)(c + d) = ac + ad + bc + bd',
    text: 'Chaque terme de la première parenthèse multiplie chaque terme de la seconde.',
  },
  keys: [
    {
      id: 'somme-difference',
      point: 'P1',
      kind: 'relationship',
      type: 'regles',
      link: 'La règle',
      card: { title: 'Somme × différence', subtitle: '$(a + b)(a - b) = a^2 - b^2$' },
      sheet: {
        title: 'Le produit d’une somme par une différence',
        summary:
          'Le produit de la somme de deux nombres par leur différence est la différence de leurs carrés : les produits croisés s’annulent.',
        rule: '(a + b)(a - b) = {{a^2 - b^2}}',
        hook: 'Les deux produits croisés s’annulent',
        example: '(x + 5)(x - 5) = x^2 - 25',
        trap: 'Écrire un + entre les deux carrés, ou garder un terme du milieu',
        exam: 'Je repère les deux mêmes termes dans les parenthèses, l’une avec +, l’autre avec −, puis j’écris les deux carrés',
        chip: 'a^2 {{-}} b^2',
      },
      mistake: {
        title: 'Un + à la place du −',
        of: '(x + 5)(x - 5)',
        wrong: 'x^2 + 25',
        right: 'x^2 - 25',
        why: 'Le dernier produit est $5 \\times (-5) = -25$ ; les produits croisés $-5x$ et $+5x$ s’annulent.',
      },
      example: {
        title: 'Développer d’un coup',
        subtitle: '$(3x + 2)(3x - 2)$',
        formula: '(3x + 2)(3x - 2) = (3x)^2 - 2^2 = 9x^2 - 4',
        text: 'Le carré de $3x$ est $9x^2$ : le 3 est au carré lui aussi. Calcul malin : $21 \\times 19 = 399$, car c’est $20^2 - 1^2$.',
      },
      quiz: [
        {
          q: '$(x + 7)(x - 7)$ est égal à :',
          options: ['$x^2 - 49$', '$x^2 + 49$', '$x^2 - 14x - 49$'],
          why: 'Les produits croisés s’annulent : il reste $x^2$ et $-49$.',
        },
        {
          q: '$(2x + 3)(2x - 3)$ est égal à :',
          options: ['$4x^2 - 9$', '$2x^2 - 9$', '$4x^2 - 6$'],
          why: 'Le carré de $2x$ est $4x^2$, le carré de 3 est 9.',
        },
      ],
    },
    {
      id: 'factoriser',
      points: ['P2', 'P3'],
      kind: 'method',
      type: 'methodes',
      link: 'Dans l’autre sens',
      card: { title: 'Factoriser $a^2 - b^2$', subtitle: 'reconnaître deux carrés séparés par un −' },
      sheet: {
        title: 'Factoriser une différence de deux carrés',
        summary:
          'Une différence de deux carrés se factorise en un produit : la somme des deux nombres multipliée par leur différence.',
        rule: 'a^2 - b^2 = {{(a + b)(a - b)}}',
        hook: 'Deux carrés, un − entre eux : un produit',
        example: '4x^2 - 49 = (2x + 7)(2x - 7)',
        trap: 'Factoriser ainsi une somme de deux carrés, ou oublier que le coefficient est au carré lui aussi',
        exam: 'J’écris chaque terme comme un carré, puis les deux parenthèses, et je contrôle en développant',
        chip: '(a {{+}} b)(a {{-}} b)',
      },
      mistake: {
        title: 'Une somme de deux carrés',
        subtitle: '$x^2 + 9 = (x + 3)(x - 3)$ ?',
        wrongText: '$x^2 + 9 = (x + 3)(x - 3)$.',
        why: '$(x + 3)(x - 3) = x^2 - 9$ : la règle demande une DIFFÉRENCE. Une somme de deux carrés ne se factorise pas ainsi.',
        rightText: '$x^2 - 9 = (x + 3)(x - 3)$.',
      },
      example: {
        title: 'Chaque terme écrit comme un carré',
        subtitle: '$4x^2 - 49$',
        formula: '4x^2 - 49 = (2x)^2 - 7^2 = (2x + 7)(2x - 7)',
        text: 'On cherche de quoi chaque terme est le carré : $4x^2$ est le carré de $2x$, 49 celui de 7.',
      },
      quiz: [
        {
          q: '$x^2 - 36$ se factorise en :',
          options: ['$(x + 6)(x - 6)$', '$(x - 6)(x - 6)$', '$(x + 18)(x - 18)$'],
          why: '36 est le carré de 6 : une somme et une différence de $x$ et 6.',
        },
        {
          q: '$9x^2 - 16$ se factorise en :',
          options: ['$(3x + 4)(3x - 4)$', '$(9x + 4)(9x - 4)$', '$(3x + 8)(3x - 8)$'],
          why: '$9x^2$ est le carré de $3x$, 16 est le carré de 4.',
        },
      ],
    },
    {
      id: 'carres',
      point: 'P4',
      kind: 'relationship',
      type: 'regles',
      link: 'Deux carrés de plus',
      card: { title: 'Le carré d’une somme', subtitle: 'deux carrés et un double produit' },
      sheet: {
        title: 'Le carré d’une somme, d’une différence',
        summary:
          'Le carré d’une somme est la somme des deux carrés augmentée du double produit ; pour une différence, le double produit est retiré.',
        rule: '(a + b)^2 = a^2 {{+ 2ab}} + b^2 \\quad (a - b)^2 = a^2 {{- 2ab}} + b^2',
        hook: 'Deux carrés et un double produit',
        example: '(x + 3)^2 = x^2 + 6x + 9 \\quad (x - 5)^2 = x^2 - 10x + 25',
        trap: 'Oublier le double produit et n’écrire que les deux carrés',
        exam: 'J’écris le premier carré, le double produit avec son signe, puis le second carré, toujours avec +',
        chip: '{{2ab}}',
      },
      mistake: {
        title: 'Le double produit oublié',
        of: '(x + 3)^2',
        wrong: 'x^2 + 9',
        right: 'x^2 + 6x + 9',
        why: '$(x + 3)^2 = (x + 3)(x + 3)$ : il y a quatre produits, dont deux fois $3x$.',
      },
      example: {
        title: 'Le carré d’une différence',
        subtitle: '$(x - 5)^2$',
        formula: '(x - 5)^2 = x^2 - 10x + 25',
        text: 'Le double produit est $2 \\times x \\times 5$, précédé du signe − ; le dernier terme est un carré, toujours positif.',
      },
      quiz: [
        {
          q: '$(x + 4)^2$ est égal à :',
          options: ['$x^2 + 8x + 16$', '$x^2 + 16$', '$x^2 + 4x + 16$'],
          why: 'Le double produit est $2 \\times x \\times 4 = 8x$.',
        },
        {
          q: '$(x - 6)^2$ est égal à :',
          options: ['$x^2 - 12x + 36$', '$x^2 - 36$', '$x^2 - 12x - 36$'],
          why: 'Le double produit est retiré, et le carré de 6 est ajouté.',
        },
      ],
    },
  ],
  takeaway: {
    subtitle: 'la même égalité, lue dans les deux sens',
    text: 'De gauche à droite, on développe : $(a + b)(a - b)$ devient $a^2 - b^2$. De droite à gauche, on factorise : $a^2 - b^2$ devient $(a + b)(a - b)$.',
    note: 'Le carré d’une somme n’est pas la somme des carrés : il porte un double produit.',
  },
};
