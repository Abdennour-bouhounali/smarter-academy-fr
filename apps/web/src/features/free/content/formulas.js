/** THE FORMULAS to know on the day: no formula sheet comes with the paper. */
export const FORMULAS = [
  {
    title: 'Le triangle rectangle',
    chapter: 'trigonometrie',
    list: [
      ['Pythagore, si l’angle droit est en $A$', '$BC^2 = AB^2 + AC^2$'],
      ['Cosinus', '$\\cos(\\text{angle}) = \\dfrac{\\text{adjacent}}{\\text{hypoténuse}}$'],
      ['Sinus', '$\\sin(\\text{angle}) = \\dfrac{\\text{opposé}}{\\text{hypoténuse}}$'],
      ['Tangente', '$\\tan(\\text{angle}) = \\dfrac{\\text{opposé}}{\\text{adjacent}}$'],
    ],
  },
  {
    title: 'Thalès',
    chapter: 'thales-et-triangles-semblables',
    list: [
      ['Si $(MN) \\parallel (BC)$', '$\\dfrac{AM}{AB} = \\dfrac{AN}{AC} = \\dfrac{MN}{BC}$'],
      ['Agrandissement de rapport $k$', 'longueurs $\\times\\, k$, aires $\\times\\, k^2$, volumes $\\times\\, k^3$'],
    ],
  },
  {
    title: 'Le calcul littéral',
    chapter: 'developper-et-factoriser',
    list: [
      ['Développer', '$(a + b)(c + d) = ac + ad + bc + bd$'],
      ['Identité remarquable', '$a^2 - b^2 = (a - b)(a + b)$'],
      ['Produit nul', 'si $A \\times B = 0$, alors $A = 0$ ou $B = 0$'],
    ],
  },
  {
    title: 'Les puissances',
    chapter: 'puissances-et-racines',
    list: [
      ['Multiplier', '$a^n \\times a^m = a^{n + m}$'],
      ['Exposant négatif', '$a^{-n} = \\dfrac{1}{a^n}$'],
      ['Écriture scientifique', '$a \\times 10^n$, avec $1 \\leqslant a < 10$'],
    ],
  },
  {
    title: 'Les fonctions',
    chapter: 'fonctions-lineaires-et-affines',
    list: [
      ['Fonction linéaire', '$f(x) = ax$ : une droite qui passe par l’origine'],
      ['Fonction affine', '$f(x) = ax + b$ : une droite'],
      ['Augmenter de $t$ %', 'multiplier par $1 + \\dfrac{t}{100}$'],
      ['Diminuer de $t$ %', 'multiplier par $1 - \\dfrac{t}{100}$'],
    ],
  },
  {
    title: 'Les statistiques, les probabilités',
    chapter: 'statistiques-et-probabilites',
    list: [
      ['Moyenne', '$\\dfrac{\\text{somme des valeurs}}{\\text{effectif total}}$'],
      ['Étendue', 'la plus grande valeur $-$ la plus petite'],
      ['Probabilité, issues équiprobables', '$\\dfrac{\\text{issues favorables}}{\\text{issues possibles}}$'],
      ['Événement contraire', '$1 - p$'],
    ],
  },
  {
    title: 'Les volumes, les vitesses',
    chapter: 'grandeurs-et-volumes',
    list: [
      ['Prisme, cylindre', 'aire de la base $\\times$ hauteur'],
      ['Pyramide, cône', '$\\dfrac{1}{3} \\times$ aire de la base $\\times$ hauteur'],
      ['Boule', '$\\dfrac{4}{3} \\pi r^3$'],
      ['Vitesse moyenne', '$v = \\dfrac{d}{t}$'],
    ],
  },
];
