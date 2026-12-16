/**
 * BREVET BLANC n° 1, on the model of the ministry's reference paper n° 01: nine short questions on 6 points without a
 * calculator; then data, functions, geometry, 4 points each; 2 points for the writing. Written by us: no official question
 * is copied. Every point and every answer is checked by content.test.js.
 */
import { onFour } from './shape.js';

const r = String.raw;
export const EXAM = {
  number: 1,
  auto: [
    {
      points: 0.5,
      chapter: 'multiples-et-diviseurs',
      text: r`Calculer $A = \dfrac{5}{6} - \dfrac{3}{8}$. Donner le résultat sous forme de fraction irréductible.`,
      answer: { frac: [11, 24] },
      solution: r`$\dfrac{5}{6} - \dfrac{3}{8} = \dfrac{20}{24} - \dfrac{9}{24} = \dfrac{11}{24}$`,
      show: r`$\dfrac{11}{24}$`,
    },
    {
      points: 0.5,
      chapter: 'puissances-et-racines',
      text: r`Calculer $B = 2{,}4 \times 10^2 - 3 \times 10 + 1{,}5 \times 10^{-1}$.`,
      answer: { num: 210.15 },
      solution: r`$B = 240 - 30 + 0{,}15 = 210{,}15$`,
      show: r`$210{,}15$`,
    },
    {
      points: 1,
      chapter: 'developper-et-factoriser',
      text: r`Calculer $(4 + 3\sqrt{2})(4 - 3\sqrt{2})$.`,
      answer: { num: -2 },
      solution: r`On reconnaît $(a + b)(a - b) = a^2 - b^2$ : $4^2 - (3\sqrt{2})^2 = 16 - 9 \times 2 = -2$.`,
      show: '$-2$',
    },
    {
      points: 0.5,
      chapter: 'multiples-et-diviseurs',
      text: r`Classer par ordre croissant les nombres suivants : $1{,}6$ ; $\dfrac{3}{2}$ ; $1 + \dfrac{7}{100}$ ; $1{,}45$.`,
      answer: { order: [1.07, 1.45, 1.5, 1.6] },
      solution: r`$1 + \dfrac{7}{100} = 1{,}07$ et $\dfrac{3}{2} = 1{,}5$, donc $1 + \dfrac{7}{100} < 1{,}45 < \dfrac{3}{2} < 1{,}6$.`,
      show: r`$1 + \dfrac{7}{100} < 1{,}45 < \dfrac{3}{2} < 1{,}6$`,
    },
    {
      points: 0.5,
      chapter: 'resoudre-des-equations',
      text: r`Déterminer la solution de l’équation $4x - 3 = 29$.`,
      answer: { num: 8 },
      before: '$x =$',
      solution: r`$4x = 32$, donc $x = 8$.`,
      show: '$x = 8$',
    },
    {
      points: 0.5,
      chapter: 'developper-et-factoriser',
      text: r`Réduire l’expression $5x - 2 - 3(x + 4)$.`,
      answer: { expr: '2x-14' },
      solution: r`$5x - 2 - 3x - 12 = 2x - 14$. Le signe « moins » agit sur les deux termes de la parenthèse.`,
      show: '$2x - 14$',
    },
    {
      points: 1,
      chapter: 'rotations-et-homotheties',
      text: r`La figure est composée de 6 triangles rectangles isocèles superposables. Par la translation qui transforme le point $E$ en $F$, quel triangle est l’image du triangle $EAB$ ?`,
      figure: 'frieze',
      answer: { name: 'FBC' },
      solution: r`La translation avance d’un carré vers la droite : $E$ va en $F$, $A$ va en $B$ et $B$ va en $C$. L’image est le triangle $FBC$.`,
      show: '$FBC$',
    },
    {
      points: 1,
      chapter: 'thales-et-triangles-semblables',
      text: r`Dans le triangle $ABC$, le point $M$ appartient au segment $[AB]$, le point $N$ appartient au segment $[AC]$, et les droites $(MN)$ et $(BC)$ sont parallèles. Déterminer la longueur $BC$.`,
      figure: 'q7',
      answer: { num: 12 },
      before: '$BC =$',
      after: 'cm',
      solution: r`$AB = 3 \times AM$ : le grand triangle est 3 fois plus grand, donc $BC = 3 \times 4 = 12$ cm.`,
      show: '12 cm',
    },
    {
      points: 0.5,
      chapter: 'fonctions-lineaires-et-affines',
      text: 'Un objet coûte 40 euros. Quel sera son prix après une augmentation de 15 % ?',
      answer: { num: 46 },
      after: '€',
      solution: r`Augmenter de 15 %, c’est multiplier par $1{,}15$ : $40 \times 1{,}15 = 46$ €.`,
      show: '46 €',
    },
  ],
  exercises: [
    onFour(
      'Les tournées des livreurs',
      [
        'Une entreprise de livraison a deux agences. On compare les distances parcourues par leurs livreurs le même jour.',
        {
          box: 'Distances des 10 livreurs de l’agence A :',
          lines: ['32 km ; 35 km ; 38 km ; 40 km ; 41 km ;', '44 km ; 46 km ; 50 km ; 62 km ; 72 km'],
        },
        {
          box: 'Distances des livreurs de l’agence B :',
          lines: [
            'Effectif total : 20',
            'Moyenne : 49 km',
            'Étendue : 45 km',
            'Médiane : 52 km',
            'Les distances de l’agence B sont toutes différentes.',
          ],
        },
      ],
      [
        [
          'Comparer la distance moyenne de l’agence A et celle de l’agence B.',
          r`La somme des distances de l’agence A est 460 km, donc la moyenne est $460 \div 10 = 46$ km.`,
          '46 < 49 : en moyenne, les livreurs de l’agence B parcourent 3 km de plus.',
          { skills: 'Calculer, communiquer' },
        ],
        [
          'La plus petite distance de toute l’entreprise est 30 km. Quelle est la plus grande ? **Présenter la démarche avec un vocabulaire mathématique adapté et des phrases claires et précises.**',
          'Dans l’agence A, la plus petite distance est 32 km. La distance de 30 km vient donc de l’agence B.',
          r`L’étendue est la différence entre la plus grande et la plus petite valeur : la plus grande distance de l’agence B est $30 + 45 = 75$ km.`,
          '75 > 72 : la plus grande distance de l’entreprise est 75 km.',
          { skills: 'Chercher, communiquer' },
        ],
        [
          'Combien de livreurs de l’entreprise ont parcouru plus de 52 km ?',
          'Dans l’agence B, la médiane est 52 km et les distances sont toutes différentes : la moitié des livreurs, donc 10, ont parcouru plus de 52 km.',
          r`Dans l’agence A, il y en a 2 (62 km et 72 km). En tout : $10 + 2 = 12$ livreurs.`,
          { skills: 'Raisonner, communiquer' },
        ],
        [
          'Calculer la distance moyenne des 30 livreurs de l’entreprise.',
          r`$\dfrac{460 + 20 \times 49}{30} = \dfrac{1\,440}{30} = 48$ : la moyenne est 48 km.`,
          { skills: 'Calculer' },
        ],
      ],
      { chapter: 'statistiques-et-probabilites', domain: 'Organisation et gestion de données' },
    ),
    onFour(
      'Les tarifs de la piscine',
      [
        r`Les courbes $C_1$ et $C_2$ représentent deux fonctions. L’une d’elles est la fonction affine $g$ définie par $g(x) = 0{,}5x + 2$.`,
      ],
      [
        [
          r`Donner par lecture graphique les coordonnées du point $A$ (aucune justification n’est attendue).`,
          r`Le point $A$ a pour coordonnées $(6\,;\,6)$.`,
          { skills: 'Représenter' },
        ],
        [
          r`Laquelle des deux courbes représente la fonction $g$ ? **Détailler la justification.**`,
          r`La fonction $g$ est affine : elle est représentée par une droite. $C_2$ n’est pas une droite, donc $g$ est représentée par $C_1$. On vérifie que $g(0) = 2$ : $C_1$ coupe l’axe vertical à l’ordonnée 2.`,
          { skills: 'Représenter, communiquer' },
        ],
        [
          r`Déterminer graphiquement l’image de 4 par la fonction $g$, puis vérifier par un calcul.`,
          r`Sur $C_1$, le point d’abscisse 4 a pour ordonnée 4 : l’image de 4 est 4.`,
          r`$g(4) = 0{,}5 \times 4 + 2 = 4$.`,
          { chapter: 'la-notion-de-fonction', skills: 'Représenter, calculer' },
        ],
        [
          r`Déterminer l’antécédent de 7 par la fonction $g$.`,
          r`On résout $0{,}5x + 2 = 7$ : $0{,}5x = 5$, donc $x = 10$. L’antécédent de 7 est 10.`,
          { chapter: 'la-notion-de-fonction', skills: 'Calculer' },
        ],
        [
          'Les courbes $C_1$ et $C_2$ donnent le prix à payer avec deux de ces tarifs, en dizaines d’euros, en fonction du nombre de séances. Indiquer pour chaque courbe le tarif associé.',
          r`$C_1$ : tarif N, car 20 € font 2 dizaines et 5 € font $0{,}5$ dizaine. $C_2$ : tarif P, car le prix ne change plus après la sixième séance.`,
          {
            skills: 'Modéliser, représenter',
            lead: [
              'Une piscine propose trois tarifs :',
              '• Tarif M : on paie 8 € par séance.',
              '• Tarif N : on paie une carte à 20 €, puis 5 € par séance.',
              '• Tarif P : on paie 10 € par séance jusqu’à la sixième, puis les séances suivantes sont gratuites.',
            ],
          },
        ],
        [
          r`Sur le document annexe (à rendre avec la copie), construire la représentation graphique de la fonction $f : x \mapsto 0{,}8x$ (aucune justification n’est attendue).`,
          r`C’est la droite qui passe par l’origine et par le point $(10\,;\,8)$.`,
          { skills: 'Représenter' },
        ],
        [
          'À partir de combien de séances le tarif P est-il strictement moins cher que les deux autres ?',
          'Pour 8 séances, les tarifs N et P coûtent tous les deux 60 € et le tarif M coûte 64 €. Au-delà, M et N augmentent encore, mais P reste à 60 € : à partir de 9 séances.',
          { skills: 'Chercher, raisonner' },
        ],
      ],
      {
        chapter: 'fonctions-lineaires-et-affines',
        domain: 'Fonctions',
        annex: true,
        figure: {
          kind: 'graph',
          x: [0, 11],
          y: [0, 9],
          paths: [
            [
              'C₁',
              [
                [0, 2],
                [11, 7.5],
              ],
              [10.4, 8],
            ],
            [
              'C₂',
              [
                [0, 0],
                [6, 6],
                [11, 6],
              ],
              [10.5, 5.4],
            ],
          ],
          dots: [[6, 6, 'A']],
        },
      },
    ),
    onFour(
      'Une hauteur, deux triangles',
      [
        r`$ABC$ est un triangle rectangle en $A$ tel que $AB = 6$ cm et $AC = 8$ cm. Le point $H$ est le pied de la hauteur issue de $A$.`,
        r`Le point $K$ est le point de $[AB]$ tel que $(HK)$ est perpendiculaire à $(AB)$.`,
      ],
      [
        [
          r`Déterminer la longueur $BC$.`,
          r`Le triangle $ABC$ est rectangle en $A$. D’après le théorème de Pythagore, $BC^2 = AB^2 + AC^2$.`,
          r`$BC^2 = 36 + 64 = 100$, donc $BC = 10$ cm.`,
          { chapter: 'trigonometrie', skills: 'Raisonner, calculer' },
        ],
        [
          '**Énoncer la définition de deux triangles semblables.**',
          'Deux triangles sont semblables quand leurs angles sont deux à deux de même mesure.',
          { skills: 'Restituer des connaissances, communiquer' },
        ],
        [
          r`Montrer que les triangles $ABC$ et $HBA$ sont semblables. **Détailler la démarche.**`,
          r`$(AH)$ est une hauteur : $HBA$ est rectangle en $H$, comme $ABC$ en $A$. Ils ont aussi l’angle $\widehat{ABC}$ en commun. Leurs troisièmes angles sont donc égaux : les triangles sont semblables.`,
          { skills: 'Chercher, raisonner, communiquer' },
        ],
        [
          r`En déduire les longueurs $HB$ et $AH$.`,
          r`Le côté $[BA]$ de $HBA$ correspond au côté $[BC]$ de $ABC$ : le coefficient est $\dfrac{6}{10} = 0{,}6$.`,
          r`$HB = 0{,}6 \times 6 = 3{,}6$ cm et $AH = 0{,}6 \times 8 = 4{,}8$ cm.`,
          { skills: 'Raisonner, calculer' },
        ],
        [
          r`Calculer la longueur $HK$.`,
          r`$(HK)$ et $(AC)$ sont perpendiculaires à la même droite $(AB)$ : elles sont parallèles.`,
          r`D’après le théorème de Thalès, $\dfrac{BH}{BC} = \dfrac{HK}{AC}$, soit $\dfrac{3{,}6}{10} = \dfrac{HK}{8}$, donc $HK = 2{,}88$ cm.`,
          { skills: 'Chercher, raisonner, calculer' },
        ],
      ],
      { chapter: 'thales-et-triangles-semblables', domain: 'Espace et géométrie', figure: 'altitude' },
    ),
  ],
};
