/**
 * THE MODEL ANSWER OF EACH CHAPTER, in five pieces the pupil puts in order (WriteIt.jsx). `strips`: [the line written, what
 * it does]; `notYet[i]`: said when a piece is taken before the i-th. Same keys as tests.js.
 */
const r = String.raw;
const ANSWER = 'Il manque la phrase de réponse.';
export const MODELS = {
  'thales-et-triangles-semblables': {
    ask: r`On donne $AM = 2$ cm, $AB = 5$ cm, $BC = 8$ cm et $(MN) \parallel (BC)$. On cherche $MN$.`,
    figure: 'red',
    strips: [
      [r`$M$ est sur $[AB]$, $N$ est sur $[AC]$, et $(MN)$ est parallèle à $(BC)$.`, 'Je dis pourquoi j’ai le droit'],
      ['D’après le théorème de Thalès,', 'Je nomme le théorème'],
      [r`$\dfrac{AM}{AB} = \dfrac{AN}{AC} = \dfrac{MN}{BC}$`, 'J’écris l’égalité complète'],
      [r`$\dfrac{2}{5} = \dfrac{MN}{8}$, donc $MN = \dfrac{2 \times 8}{5}$`, 'Je remplace et je calcule'],
      [r`La longueur $MN$ est égale à $3{,}2$ cm.`, 'Je réponds, avec l’unité'],
    ],
    notYet: [
      'Dis d’abord ce que tu sais de la figure.',
      'Avant l’égalité, nomme le théorème que tu utilises.',
      'Écris l’égalité avec les lettres, avant les nombres.',
      'Remplace maintenant les lettres par les longueurs connues.',
      ANSWER,
    ],
  },
  pythagore: {
    ask: r`Le triangle $ABC$ est rectangle en $A$, $BC = 13$ cm et $AB = 5$ cm. On cherche $AC$.`,
    figure: {
      points: { A: [0, 0], B: [0, 5], C: [12, 0] },
      sides: [
        ['A', 'B', '5 cm'],
        ['A', 'C', '?'],
        ['B', 'C', '13 cm'],
      ],
      rights: [['A', 'B', 'C']],
    },
    strips: [
      [r`Le triangle $ABC$ est rectangle en $A$.`, 'Je dis pourquoi j’ai le droit'],
      [r`D’après le théorème de Pythagore, $BC^2 = AB^2 + AC^2$.`, 'Je nomme le théorème, avec les lettres'],
      [r`$13^2 = 5^2 + AC^2$, donc $AC^2 = 169 - 25 = 144$.`, 'Je remplace et j’isole le carré'],
      [r`$AC = \sqrt{144} = 12$`, 'Je prends la racine carrée'],
      [r`La longueur $AC$ est égale à 12 cm.`, 'Je réponds, avec l’unité'],
    ],
    notYet: [
      'Dis d’abord quel triangle est rectangle, et en quel point.',
      'Nomme le théorème et écris l’égalité avec les lettres.',
      'Remplace les lettres par les longueurs connues.',
      'Tu connais le carré de la longueur : trouve la longueur.',
      ANSWER,
    ],
  },
  trigonometrie: {
    ask: r`Le triangle $ABC$ est rectangle en $A$, $AB = 6$ cm et $\widehat{ABC} = 50°$. On cherche $AC$, arrondie au dixième.`,
    figure: {
      points: { A: [0, 0], B: [6, 0], C: [0, 7.15] },
      sides: [
        ['A', 'B', '6 cm'],
        ['A', 'C', '?'],
        ['B', 'C'],
      ],
      rights: [['A', 'B', 'C']],
      angle: ['B', 'A', 'C', '50°'],
    },
    strips: [
      [r`Le triangle $ABC$ est rectangle en $A$.`, 'Je dis pourquoi j’ai le droit'],
      [
        r`Pour l’angle $\widehat{ABC}$, on connaît le côté adjacent et on cherche le côté opposé.`,
        'Je nomme les côtés',
      ],
      [r`$\tan(\widehat{ABC}) = \dfrac{AC}{AB}$`, 'J’écris la formule avec les lettres'],
      [r`$\tan(50°) = \dfrac{AC}{6}$, donc $AC = 6 \times \tan(50°)$`, 'Je remplace et je calcule'],
      [r`La longueur $AC$ est environ égale à $7{,}2$ cm.`, 'Je réponds, avec l’arrondi et l’unité'],
    ],
    notYet: [
      'Dis d’abord quel triangle est rectangle, et en quel point.',
      'Avant la formule, dis quels côtés tu connais et lequel tu cherches.',
      'Écris la formule avec les lettres, avant les nombres.',
      'Remplace maintenant les lettres par les valeurs connues.',
      ANSWER,
    ],
  },
  'developper-et-factoriser': {
    ask: 'Prouver que la somme de trois nombres entiers qui se suivent est toujours un multiple de 3.',
    strips: [
      [r`Soit $n$ le premier entier. Les suivants sont $n + 1$ et $n + 2$.`, 'Je choisis une lettre'],
      [r`Leur somme est $n + (n + 1) + (n + 2)$.`, 'Je traduis l’énoncé'],
      [r`$n + (n + 1) + (n + 2) = 3n + 3$`, 'Je réduis'],
      [r`$3n + 3 = 3 \times (n + 1)$`, 'Je factorise par 3'],
      [r`$n + 1$ est un entier, donc la somme est un multiple de 3.`, 'Je conclus'],
    ],
    notYet: [
      'Trois exemples ne prouvent rien : commence par une lettre pour le premier nombre.',
      'Écris la somme des trois nombres avec ta lettre.',
      'Réduis l’expression avant de la factoriser.',
      'Pour montrer un multiple de 3, fais apparaître 3 × …',
      'Il manque la conclusion.',
    ],
  },
  'fonctions-lineaires-et-affines': {
    ask: r`La fonction $f$ est affine, $f(0) = 3$ et $f(2) = 11$. Déterminer l’expression de $f(x)$.`,
    strips: [
      [r`$f$ est affine, donc $f(x) = ax + b$.`, 'J’écris la forme de la fonction'],
      [r`$f(0) = 3$, donc $b = 3$.`, 'Je trouve l’ordonnée à l’origine'],
      [r`$f(2) = 11$, donc $2a + 3 = 11$.`, 'J’utilise la deuxième valeur'],
      [r`$2a = 8$, donc $a = 4$.`, 'Je résous'],
      [r`L’expression de $f$ est $f(x) = 4x + 3$.`, 'Je réponds'],
    ],
    notYet: [
      'Écris d’abord la forme générale d’une fonction affine.',
      'L’image de 0 te donne tout de suite un des deux nombres.',
      'Utilise maintenant l’autre valeur connue.',
      'Résous l’équation pour trouver le coefficient.',
      'Il manque l’expression de la fonction.',
    ],
  },
  'multiples-et-diviseurs': {
    ask: 'Un club a 48 ballons rouges et 36 ballons bleus. Il veut faire des lots tous identiques, sans reste. Quel est le plus grand nombre de lots possible ?',
    strips: [
      ['Le nombre de lots divise 48 et 36 : c’est un diviseur commun.', 'Je traduis la situation'],
      ['On veut le plus grand : c’est le PGCD de 48 et 36.', 'Je nomme ce que je cherche'],
      [r`Pour calculer ce PGCD, je décompose : $48 = 2^4 \times 3$ et $36 = 2^2 \times 3^2$.`, 'Je décompose'],
      [r`Le PGCD est $2^2 \times 3 = 12$.`, 'Je calcule'],
      ['On peut faire au plus 12 lots, de 4 ballons rouges et 3 ballons bleus.', 'Je réponds par une phrase'],
    ],
    notYet: [
      'Dis d’abord ce que le nombre de lots est pour 48 et pour 36.',
      'Parmi les diviseurs communs, lequel cherche-t-on ?',
      'Décompose les deux nombres en facteurs premiers.',
      'Prends les facteurs communs aux deux décompositions.',
      ANSWER,
    ],
  },
  'resoudre-des-equations': {
    ask: 'Un père a 41 ans et sa fille 13 ans. Dans combien d’années aura-t-il le double de l’âge de sa fille ?',
    strips: [
      [r`Soit $x$ le nombre d’années.`, 'Je choisis l’inconnue'],
      [r`Dans $x$ années, il aura $41 + x$ ans et elle aura $13 + x$ ans.`, 'J’exprime les deux âges'],
      [r`On veut $41 + x = 2(13 + x)$.`, 'J’écris l’équation'],
      [r`$41 + x = 26 + 2x$, donc $x = 15$.`, 'Je résous'],
      ['Dans 15 ans, il aura 56 ans : le double de 28 ans.', 'Je réponds et je vérifie'],
    ],
    notYet: [
      'Dis d’abord ce que représente la lettre.',
      'Avant l’équation, écris les deux âges avec ta lettre.',
      'Écris l’égalité que l’énoncé demande.',
      'Résous l’équation.',
      'Il manque la phrase de réponse, avec la vérification.',
    ],
  },
  'la-notion-de-fonction': {
    ask: r`On considère la fonction $f$ définie par $f(x) = 4x - 7$. Déterminer l’antécédent de 13 par $f$.`,
    strips: [
      [r`On cherche le nombre $x$ tel que $f(x) = 13$.`, 'Je traduis « antécédent »'],
      [r`On résout $4x - 7 = 13$.`, 'J’écris l’équation'],
      [r`$4x = 20$`, 'J’ajoute 7 des deux côtés'],
      [r`$x = 5$`, 'Je divise par 4'],
      [r`L’antécédent de 13 par $f$ est 5.`, 'Je réponds'],
    ],
    notYet: [
      'Dis d’abord ce que veut dire « antécédent de 13 ».',
      r`Remplace $f(x)$ par son expression.`,
      r`Isole d’abord $4x$.`,
      'Il reste une division à faire.',
      ANSWER,
    ],
  },
  'puissances-et-racines': {
    ask: r`Un grain de sable a une masse de $2 \times 10^{-3}$ g. Combien y a-t-il de grains dans un seau de 6 kg ?`,
    strips: [
      ['Le nombre de grains est la masse totale divisée par la masse d’un grain.', 'Je dis quel calcul je fais'],
      [
        r`Pour cette division, les deux masses doivent être en grammes : $6\text{ kg} = 6 \times 10^3$ g.`,
        'Je choisis une seule unité',
      ],
      [
        r`$\dfrac{6 \times 10^3}{2 \times 10^{-3}} = \dfrac{6}{2} \times 10^{3 - (-3)}$`,
        'Je sépare nombres et puissances',
      ],
      [r`$= 3 \times 10^6$`, 'Je calcule'],
      ['Il y a environ 3 millions de grains dans le seau.', 'Je réponds par une phrase'],
    ],
    notYet: [
      'Avant de calculer, dis quelle opération répond à la question.',
      'Les deux masses ne sont pas dans la même unité.',
      'Écris le quotient avec les puissances de 10.',
      'Termine le calcul.',
      ANSWER,
    ],
  },
  'statistiques-et-probabilites': {
    ask: 'Un sac contient 4 jetons rouges et 6 jetons jaunes. On tire un jeton au hasard. Quelle est la probabilité de tirer un jeton rouge ?',
    strips: [
      [r`Il y a $4 + 6 = 10$ jetons, donc 10 issues possibles.`, 'Je compte toutes les issues'],
      [
        'Chaque jeton a la même chance d’être tiré : ces 10 issues sont équiprobables.',
        'Je dis pourquoi j’ai le droit',
      ],
      ['Parmi ces 10 issues, 4 sont favorables : les jetons rouges.', 'Je compte les issues favorables'],
      [r`$p = \dfrac{4}{10} = \dfrac{2}{5}$`, 'J’écris le quotient et je simplifie'],
      [r`La probabilité de tirer un jeton rouge est $\dfrac{2}{5}$, soit 0,4.`, 'Je réponds par une phrase'],
    ],
    notYet: [
      'Compte d’abord tous les jetons.',
      'Dis maintenant pourquoi les issues ont la même probabilité.',
      'Compte maintenant les issues qui conviennent.',
      'Écris le quotient des deux nombres.',
      ANSWER,
    ],
  },
  'programmer-avec-des-blocs': {
    ask: 'Expliquer quelle figure trace ce script.',
    figure: {
      kind: 'script',
      blocks: [
        [
          'loop',
          'répéter ',
          '(5)',
          ' fois',
          [
            ['move', 'avancer de ', '(40)', ' pas'],
            ['move', 'tourner à droite de ', '(72)', ' degrés'],
          ],
        ],
      ],
    },
    strips: [
      ['La boucle est répétée 5 fois : le lutin trace 5 côtés.', 'Je lis la boucle'],
      ['Il avance toujours de 40 pas : les 5 côtés sont égaux.', 'Je lis les longueurs'],
      [r`Après chacun de ces côtés égaux, il tourne de 72°, et $5 \times 72 = 360$.`, 'Je calcule le tour complet'],
      [
        'Côtés égaux, virages égaux et un tour complet : il revient à son point de départ, la figure est fermée.',
        'Je dis ce que cela prouve',
      ],
      ['Le script trace un pentagone régulier de côté 40 pas.', 'Je nomme la figure'],
    ],
    notYet: [
      'Commence par la boucle : combien de côtés ?',
      'Regarde maintenant la longueur des côtés.',
      'Que font tous les virages ensemble ?',
      'Que prouvent ensemble les côtés égaux, les virages égaux et le tour complet ?',
      'Il manque le nom de la figure.',
    ],
  },
  'rotations-et-homotheties': {
    ask: 'Une homothétie de rapport 2,5 transforme un triangle d’aire 12 cm². Quelle est l’aire du triangle obtenu ?',
    strips: [
      [r`L’homothétie a pour rapport $k = 2{,}5$.`, 'Je relève le rapport'],
      [r`Les longueurs sont multipliées par $k$, donc les aires par $k^2$.`, 'Je cite la propriété'],
      [r`$k^2 = 2{,}5^2 = 6{,}25$`, 'Je calcule le coefficient des aires'],
      [r`$12 \times 6{,}25 = 75$`, 'Je multiplie l’aire'],
      ['L’aire du triangle obtenu est 75 cm².', 'Je réponds, avec l’unité'],
    ],
    notYet: [
      'Relève d’abord le rapport de l’homothétie.',
      'Avant de calculer, dis ce que deviennent les aires.',
      'Calcule d’abord le carré du rapport.',
      'Multiplie maintenant l’aire de départ.',
      ANSWER,
    ],
  },
  'grandeurs-et-volumes': {
    ask: 'Une voiture parcourt 195 km en 2 h 30 min. Quelle est sa vitesse moyenne ?',
    strips: [
      [r`La vitesse moyenne est $v = \dfrac{d}{t}$, avec $d$ en km et $t$ en heures.`, 'J’écris la formule'],
      [r`Ici, $t =$ 2 h 30 min $= 2{,}5$ h.`, 'Je convertis la durée'],
      [r`$v = \dfrac{195}{2{,}5}$`, 'Je remplace'],
      [r`$v = 78$`, 'Je calcule'],
      ['La vitesse moyenne de la voiture est 78 km/h.', 'Je réponds, avec l’unité'],
    ],
    notYet: [
      'Écris d’abord la formule avec les lettres.',
      'La durée est en heures et minutes : convertis-la.',
      'Remplace les lettres par les valeurs.',
      'Termine le calcul.',
      ANSWER,
    ],
  },
  'representer-l-espace': {
    ask: r`Une sphère de centre $O$ et de rayon 13 cm est coupée par un plan situé à 5 cm de $O$. Calculer le rayon de la section.`,
    figure: { kind: 'solid', shape: 'cutball', radius: '13 cm', height: '5 cm' },
    strips: [
      [r`La section est un cercle de centre $H$. Soit $M$ un point de ce cercle.`, 'Je nomme la section'],
      [
        r`$(OH)$ est perpendiculaire au plan : le triangle $OHM$ est rectangle en $H$.`,
        'Je trouve un triangle rectangle',
      ],
      [r`D’après le théorème de Pythagore, $OM^2 = OH^2 + HM^2$.`, 'Je nomme le théorème'],
      [r`$HM^2 = 13^2 - 5^2 = 144$, donc $HM = 12$.`, 'Je remplace et je calcule'],
      ['Le rayon de la section est 12 cm.', 'Je réponds, avec l’unité'],
    ],
    notYet: [
      'Dis d’abord quelle forme a la section d’une sphère.',
      'Cherche un triangle rectangle qui contient le rayon demandé.',
      'Nomme le théorème et écris l’égalité avec les lettres.',
      'Remplace maintenant les lettres par les longueurs.',
      ANSWER,
    ],
  },
};
