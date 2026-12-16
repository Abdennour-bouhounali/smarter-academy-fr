/** BREVET BLANC n° 2, on the model of the ministry's reference paper n° 02: chance, geometry, letters and functions. */
import { onFour } from './shape.js';

const r = String.raw;
export const EXAM_2 = {
  number: 2,
  auto: [
    {
      points: 0.5,
      chapter: 'multiples-et-diviseurs',
      text: r`Calculer $A = 4{,}2 - 7{,}2 + 5 \times 3$.`,
      answer: { num: 12 },
      solution: r`La multiplication d’abord : $4{,}2 - 7{,}2 + 15 = -3 + 15 = 12$.`,
      show: '12',
    },
    {
      points: 0.5,
      chapter: 'puissances-et-racines',
      text: r`Écrire $B = 1\,000^2 \times 10^{-4}$ sous la forme d’une puissance de 10. Compléter l’exposant : $B = 10^{\,?}$`,
      answer: { num: 2 },
      solution: r`$1\,000^2 = (10^3)^2 = 10^6$, donc $B = 10^6 \times 10^{-4} = 10^{2}$. L’exposant est 2.`,
      show: '2',
    },
    {
      points: 0.5,
      chapter: 'puissances-et-racines',
      text: 'Un carré a une aire de 64 cm². Quel est son périmètre ?',
      answer: { num: 32 },
      after: 'cm',
      solution: r`Le côté mesure $\sqrt{64} = 8$ cm, donc le périmètre mesure $4 \times 8 = 32$ cm.`,
      show: '32 cm',
    },
    {
      points: 0.5,
      chapter: 'multiples-et-diviseurs',
      text: 'Donner un nombre entier à 4 chiffres divisible par 9 et se terminant par 5.',
      answer: { such: { digits: 4, by: 9, end: 5 } },
      solution: r`La somme des chiffres doit être un multiple de 9. Par exemple 1 215 : $1 + 2 + 1 + 5 = 9$.`,
      show: 'Par exemple 1 215',
    },
    {
      points: 1,
      chapter: 'developper-et-factoriser',
      text: r`Factoriser $4x^2 - 49$.`,
      answer: { factor: '(2x-7)(2x+7)' },
      solution: r`$4x^2 - 49 = (2x)^2 - 7^2 = (2x - 7)(2x + 7)$`,
      show: '$(2x - 7)(2x + 7)$',
    },
    {
      points: 0.5,
      chapter: 'resoudre-des-equations',
      text: r`Déterminer la solution de l’équation $5x - 4 = 3x + 8$.`,
      answer: { num: 6 },
      before: '$x =$',
      solution: r`$5x - 3x = 8 + 4$, donc $2x = 12$ et $x = 6$.`,
      show: '$x = 6$',
    },
    {
      points: 1,
      chapter: 'representer-l-espace',
      text: r`Un cylindre a un rayon de 4 cm et une hauteur de 10 cm. Le patron de ce cylindre contient un rectangle dont un côté mesure 10 cm. Quelle est la longueur exacte de l’autre côté ?`,
      answer: { pi: 8 },
      after: 'cm',
      solution: r`Ce côté fait le tour du disque de base : $2 \times \pi \times 4 = 8\pi$ cm.`,
      show: r`$8\pi$ cm`,
    },
    {
      points: 1,
      chapter: 'rotations-et-homotheties',
      text: r`$ABCDEF$ est un hexagone régulier de centre $O$. On tourne dans le sens de $A$ vers $B$. Quel triangle est l’image du triangle $OAB$ par la rotation de centre $O$ et d’angle 120° ?`,
      figure: 'hexagon',
      answer: { name: 'OCD' },
      solution: r`Les angles au centre mesurent $360 \div 6 = 60°$. Avec 120°, on avance de deux sommets : $A$ va en $C$ et $B$ va en $D$. L’image est $OCD$.`,
      show: '$OCD$',
    },
    {
      points: 0.5,
      chapter: 'programmer-avec-des-blocs',
      text: 'Par quelle valeur doit-on remplacer les pointillés pour que ce script trace un escalier de 105 pas de haut ?',
      figure: {
        kind: 'script',
        blocks: [
          ['event', 'quand le drapeau est cliqué'],
          ['pen', 'stylo en position d’écriture'],
          [
            'loop',
            'répéter ',
            '(….)',
            ' fois',
            [
              ['move', 'avancer de ', '(20)', ' pas'],
              ['move', 'tourner à gauche de ', '(90)', ' degrés'],
              ['move', 'avancer de ', '(15)', ' pas'],
              ['move', 'tourner à droite de ', '(90)', ' degrés'],
            ],
          ],
        ],
      },
      answer: { num: 7 },
      solution: r`Une marche monte de 15 pas, et $105 \div 15 = 7$ : il faut 7 répétitions.`,
      show: '7',
    },
  ],
  exercises: [
    onFour(
      'La tombola du collège',
      [
        'Pour la tombola du collège, on tire un billet au hasard dans une boîte, puis on le remet dans la boîte. Chaque billet a la même probabilité d’être tiré.',
        {
          box: 'La boîte contient 40 billets :',
          lines: ['4 billets gagnent un livre ;', '10 billets gagnent un stylo ;', 'les autres billets sont perdants.'],
        },
      ],
      [
        [
          'Calculer la probabilité de gagner un livre.',
          r`Il y a 40 issues équiprobables, dont 4 favorables : $\dfrac{4}{40} = \dfrac{1}{10}$.`,
          { skills: 'Modéliser, calculer' },
        ],
        [
          'On considère l’événement : « Le billet est perdant ». **Proposer deux méthodes pour calculer sa probabilité, dont l’une passera par l’événement contraire. Expliquer chaque méthode avec un vocabulaire mathématique précis.**',
          r`Première méthode, en comptant les issues favorables : il y a $40 - 4 - 10 = 26$ billets perdants, donc la probabilité est $\dfrac{26}{40} = \dfrac{13}{20}$.`,
          r`Deuxième méthode : l’événement contraire est « Le billet est gagnant », de probabilité $\dfrac{14}{40} = \dfrac{7}{20}$.`,
          r`La somme des probabilités de deux événements contraires est 1 : $1 - \dfrac{7}{20} = \dfrac{13}{20}$.`,
          { skills: 'Chercher, communiquer' },
        ],
        [
          r`On ajoute dans la boîte des billets « place de cinéma ». La probabilité d’en tirer un est maintenant $\dfrac{1}{5}$. Combien de billets a-t-on ajoutés ?`,
          r`Soit $n$ le nombre de billets ajoutés. La boîte contient $40 + n$ billets, donc $\dfrac{n}{40 + n} = \dfrac{1}{5}$.`,
          r`$5n = 40 + n$, donc $4n = 40$ et $n = 10$.`,
          r`On a ajouté 10 billets. Vérification : $\dfrac{10}{50} = \dfrac{1}{5}$.`,
          { chapter: 'resoudre-des-equations', skills: 'Raisonner, calculer' },
        ],
        [
          'Avant cet ajout, on avait fait 200 tirages et gagné 23 livres. Ce résultat est-il surprenant ?',
          r`La fréquence est $\dfrac{23}{200} = 0{,}115$. Elle est proche de la probabilité $0{,}1$ : ce résultat n’est pas surprenant.`,
          { skills: 'Raisonner' },
        ],
      ],
      { chapter: 'statistiques-et-probabilites', domain: 'Probabilités' },
    ),
    onFour(
      'Un point sur un cercle',
      [
        r`Un cercle de centre $O$ a pour diamètre $[AB]$, avec $AB = 10$ cm. Le point $C$ est sur ce cercle et l’angle $\widehat{AOC}$ mesure 80°.`,
      ],
      [
        [
          r`Quelle est la nature du triangle $AOC$ ?`,
          r`$[OA]$ et $[OC]$ sont deux rayons du cercle, donc $OA = OC$ : le triangle $AOC$ est isocèle en $O$.`,
          { skills: 'Raisonner' },
        ],
        [
          r`**Justifier que le triangle $ABC$ est rectangle en $C$. Présenter la démarche avec un vocabulaire mathématique adapté et des phrases claires et précises.**`,
          r`La somme des angles d’un triangle est 180° et les angles à la base d’un triangle isocèle sont égaux : $\widehat{OCA} = (180 - 80) \div 2 = 50°$.`,
          r`$A$, $O$ et $B$ sont alignés : $\widehat{COB} = 180 - 80 = 100°$. $COB$ est isocèle en $O$ : $\widehat{OCB} = (180 - 100) \div 2 = 40°$.`,
          r`$\widehat{ACB} = 50 + 40 = 90°$ : le triangle $ABC$ est rectangle en $C$.`,
          { chapter: 'thales-et-triangles-semblables', skills: 'Chercher, raisonner, communiquer' },
        ],
        [
          r`En déduire que la longueur $AC$, arrondie au dixième, est égale à 6,4 cm.`,
          r`Dans le triangle $ABC$ rectangle en $C$, $\cos(\widehat{BAC}) = \dfrac{AC}{AB}$, et $\widehat{BAC} = \widehat{OAC} = \widehat{OCA} = 50°$.`,
          r`$AC = 10 \times \cos(50°) \approx 6{,}4$ cm.`,
          { skills: 'Chercher, calculer' },
        ],
        [
          r`Calculer la longueur $BC$, arrondie au dixième.`,
          r`$\sin(\widehat{BAC}) = \dfrac{BC}{AB}$, donc $BC = 10 \times \sin(50°) \approx 7{,}7$ cm.`,
          { skills: 'Calculer' },
        ],
        [
          r`Déterminer l’aire du triangle $ABC$, arrondie au cm².`,
          r`$ABC$ est rectangle en $C$ : son aire est $\dfrac{AC \times BC}{2} \approx 25$ cm².`,
          { chapter: 'grandeurs-et-volumes', skills: 'Calculer' },
        ],
      ],
      { chapter: 'trigonometrie', domain: 'Espace et géométrie, grandeurs et mesures', figure: 'round' },
    ),
    onFour(
      'Un programme, une fonction',
      [
        'On considère le programme de calcul suivant.',
        {
          box: 'Programme de calcul',
          lines: [
            'Choisir un nombre.',
            'Soustraire 6 à ce nombre.',
            'Multiplier le résultat par le nombre de départ.',
            'Ajouter 8.',
          ],
        },
        r`On appelle $x$ le nombre choisi au départ.`,
      ],
      [
        [
          'Vérifier que si l’on choisit 5, ce programme donne 3.',
          r`$5 - 6 = -1$, puis $-1 \times 5 = -5$, puis $-5 + 8 = 3$.`,
          { skills: 'Calculer' },
        ],
        [
          r`Exprimer le résultat de ce programme en fonction de $x$.`,
          r`Le résultat est $x(x - 6) + 8$, c’est-à-dire $x^2 - 6x + 8$.`,
          { skills: 'Modéliser, calculer' },
        ],
        [
          r`Montrer que ce résultat peut s’écrire $(x - 2)(x - 4)$.`,
          r`$(x - 2)(x - 4) = x^2 - 4x - 2x + 8 = x^2 - 6x + 8$.`,
          { skills: 'Chercher, calculer' },
        ],
        [
          'Quels nombres doit-on choisir pour trouver 0 ?',
          r`On résout $(x - 2)(x - 4) = 0$. Un produit est nul si l’un de ses facteurs est nul.`,
          r`$x - 2 = 0$ ou $x - 4 = 0$ : il faut choisir 2 ou 4.`,
          { chapter: 'resoudre-des-equations', skills: 'Chercher' },
        ],
        [
          r`Donner une valeur de $x$ telle que le résultat soit un nombre négatif.`,
          r`Par exemple $x = 3$ : $(3 - 2)(3 - 4) = 1 \times (-1) = -1$.`,
          { skills: 'Chercher, calculer' },
        ],
        [
          r`**Donner la définition de l’image d’un nombre $a$ par la fonction $f$.**`,
          r`L’image de $a$ par $f$ est le nombre $f(a)$ : le résultat obtenu quand on remplace $x$ par $a$.`,
          {
            chapter: 'la-notion-de-fonction',
            skills: 'Restituer des connaissances, communiquer',
            lead: [
              r`On appelle $f$ la fonction définie par $f(x) = x^2 - 6x + 8$. Elle est représentée par la courbe.`,
            ],
          },
        ],
        [
          r`Déterminer graphiquement les antécédents de 3 par la fonction $f$.`,
          r`La courbe passe par deux points d’ordonnée 3 : leurs abscisses sont 1 et 5. Les antécédents de 3 sont 1 et 5.`,
          { chapter: 'la-notion-de-fonction', skills: 'Représenter' },
        ],
      ],
      {
        chapter: 'developper-et-factoriser',
        domain: 'Calcul littéral et fonctions',
        figure: {
          kind: 'graph',
          x: [-1, 7],
          y: [-2, 8],
          curve: [0, 1, 2, 3, 4, 5, 6].map((x) => [x, x * x - 6 * x + 8]),
        },
      },
    ),
  ],
};
