/**
 * A TEST ON 20 FOR EACH CHAPTER, one hour, in the shape of the ministry's reference papers: six short questions without a
 * calculator (6 points), two exercises (6 points each) with a definition to state and a question marked on its French, and 2
 * points for the writing. Checked by content.test.js. The key is the chapter of the programme, plus « pythagore »: a chapter
 * of 4e that the brevet asks every year.
 */
import { onSix, shorts } from './shape.js';

const r = String.raw;
const script = (...blocks) => ({ kind: 'script', blocks: [['event', 'quand le drapeau est cliqué'], ...blocks] });

export const TESTS = {
  'multiples-et-diviseurs': {
    auto: shorts([
      [
        r`Calculer $\dfrac{7}{12} - \dfrac{1}{4}$. Donner une fraction irréductible.`,
        r`$\dfrac{7}{12} - \dfrac{3}{12} = \dfrac{4}{12} = \dfrac{1}{3}$`,
      ],
      [r`Calculer $2{,}8 - 5{,}8 + 4 \times 6$.`, r`$2{,}8 - 5{,}8 + 24 = -3 + 24 = 21$`],
      [
        r`Classer par ordre croissant : $\dfrac{1}{3}$ ; $0{,}3$ ; $0{,}35$ ; $\dfrac{3}{100}$.`,
        r`$\dfrac{3}{100} < 0{,}3 < \dfrac{1}{3} < 0{,}35$`,
      ],
      [
        'Donner un nombre entier à 4 chiffres divisible par 9 et se terminant par 1.',
        r`Par exemple 1 251 : $1 + 2 + 5 + 1 = 9$.`,
      ],
      ['Décomposer 90 en produit de facteurs premiers.', r`$90 = 2 \times 3^2 \times 5$`],
      [
        r`Rendre irréductible la fraction $\dfrac{45}{75}$.`,
        r`$\dfrac{45}{75} = \dfrac{3 \times 15}{5 \times 15} = \dfrac{3}{5}$`,
      ],
    ]),
    exercises: [
      onSix(
        'Des bouquets identiques',
        'Un fleuriste a 84 roses et 60 tulipes. Il veut faire des bouquets tous identiques, en utilisant toutes les fleurs.',
        [
          [
            '**Énoncer la définition d’un nombre premier.**',
            'Un nombre premier est un nombre entier qui a exactement deux diviseurs : 1 et lui-même.',
          ],
          [
            'Décomposer 84 et 60 en produits de facteurs premiers.',
            r`$84 = 2^2 \times 3 \times 7$ et $60 = 2^2 \times 3 \times 5$.`,
          ],
          [
            'Le fleuriste peut-il faire 8 bouquets ? **Détailler la justification.**',
            r`$84 \div 8 = 10{,}5$ : 8 ne divise pas 84. Il ne peut pas partager les roses en 8 bouquets identiques.`,
          ],
          [
            'Quel est le plus grand nombre de bouquets possible ?',
            r`C’est le plus grand diviseur commun de 84 et 60 : $2^2 \times 3 = 12$ bouquets.`,
          ],
          ['Donner alors la composition d’un bouquet.', r`$84 \div 12 = 7$ roses et $60 \div 12 = 5$ tulipes.`],
          [
            r`En déduire la fraction irréductible égale à $\dfrac{60}{84}$.`,
            r`$\dfrac{60}{84} = \dfrac{12 \times 5}{12 \times 7} = \dfrac{5}{7}$`,
          ],
        ],
      ),
      onSix('Deux nombres impairs qui se suivent', 'On ajoute deux nombres impairs consécutifs, par exemple 7 et 9.', [
        [r`Calculer $7 + 9$, puis $21 + 23$.`, r`$7 + 9 = 16$ et $21 + 23 = 44$.`],
        [
          'Quelle conjecture peut-on faire sur ces sommes ?',
          r`$16 = 4 \times 4$ et $44 = 4 \times 11$ : la somme semble être toujours un multiple de 4.`,
        ],
        [
          r`Expliquer pourquoi un nombre impair peut s’écrire $2n + 1$, où $n$ est un entier.`,
          r`Un nombre pair s’écrit $2n$. Un nombre impair suit un nombre pair : il s’écrit $2n + 1$.`,
        ],
        [
          '**Démontrer la conjecture.**',
          r`Le nombre impair qui suit $2n + 1$ est $2n + 3$. La somme est $2n + 1 + 2n + 3 = 4n + 4$.`,
          r`$4n + 4 = 4(n + 1)$ et $n + 1$ est un entier : la somme est toujours un multiple de 4.`,
        ],
        [
          'La somme de deux nombres impairs consécutifs peut-elle être égale à 202 ?',
          r`$202 \div 4 = 50{,}5$ : 202 n’est pas un multiple de 4, c’est donc impossible.`,
        ],
      ]),
    ],
  },
  'developper-et-factoriser': {
    auto: shorts([
      [r`Réduire l’expression $7x - 2 - 4(x + 3)$.`, r`$7x - 2 - 4x - 12 = 3x - 14$`],
      [r`Développer et réduire $(x + 6)(x - 2)$.`, r`$x^2 - 2x + 6x - 12 = x^2 + 4x - 12$`],
      [r`Calculer $(5 + \sqrt{3})(5 - \sqrt{3})$.`, r`$5^2 - (\sqrt{3})^2 = 25 - 3 = 22$`],
      [r`Factoriser $16x^2 - 25$.`, r`$(4x)^2 - 5^2 = (4x - 5)(4x + 5)$`],
      [r`Factoriser $6x^2 + 15x$.`, r`$3x \times 2x + 3x \times 5 = 3x(2x + 5)$`],
      [
        r`Calculer $104 \times 96$ à l’aide d’une identité remarquable.`,
        r`$(100 + 4)(100 - 4) = 10\,000 - 16 = 9\,984$`,
      ],
    ]),
    exercises: [
      onSix(
        'Un programme de calcul',
        'Choisir un nombre ; calculer la somme de ce nombre et de 3 ; calculer la différence de ce nombre et de 3 ; multiplier les deux résultats ; ajouter 9.',
        [
          ['Vérifier que si l’on choisit 5, ce programme donne 25.', r`$(5 + 3)(5 - 3) + 9 = 8 \times 2 + 9 = 25$`],
          [r`Quel résultat obtient-on si l’on choisit $-4$ ?`, r`$(-4 + 3)(-4 - 3) + 9 = (-1) \times (-7) + 9 = 16$`],
          ['Quelle conjecture peut-on faire ?', 'Le programme semble donner le carré du nombre choisi.'],
          [
            r`On note $x$ le nombre choisi. Exprimer le résultat en fonction de $x$.`,
            r`Le résultat est $(x + 3)(x - 3) + 9$.`,
          ],
          [
            '**Démontrer la conjecture en détaillant les étapes.**',
            r`$(x + 3)(x - 3) + 9 = x^2 - 9 + 9 = x^2$ : le résultat est toujours le carré du nombre choisi.`,
          ],
          ['Quels nombres peut-on choisir pour obtenir 49 ?', r`On résout $x^2 = 49$ : on peut choisir 7 ou $-7$.`],
        ],
      ),
      onSix(
        'Le bassin',
        r`Dans une cour carrée de 12 m de côté, on creuse un bassin carré de côté $x$, en mètres.`,
        [
          [
            r`Exprimer l’aire du bassin en fonction de $x$, et calculer l’aire de la cour entière.`,
            r`L’aire du bassin est $x^2$ et celle de la cour entière est $12^2 = 144$ m².`,
          ],
          [r`En déduire l’aire de la partie qui reste, en fonction de $x$.`, r`L’aire qui reste est $144 - x^2$.`],
          ['Factoriser cette expression.', r`$144 - x^2 = 12^2 - x^2 = (12 - x)(12 + x)$`],
          [
            r`**Proposer deux méthodes pour calculer cette aire lorsque $x = 2$. Expliquer chaque méthode.**`,
            r`Avec la forme développée : $144 - 2^2 = 144 - 4 = 140$ m².`,
            r`Avec la forme factorisée : $(12 - 2)(12 + 2) = 10 \times 14 = 140$ m².`,
          ],
          [
            r`Pour quelle valeur de $x$ l’aire qui reste est-elle égale à 80 m² ?`,
            r`$144 - x^2 = 80$ donne $x^2 = 64$. Une longueur est positive, donc $x = 8$ m.`,
          ],
        ],
        {
          figure: {
            points: { A: [0, 0], B: [12, 0], C: [12, 12], D: [0, 12], M: [8, 12], N: [8, 8], P: [12, 8] },
            sides: [
              ['A', 'B', '12 m'],
              ['B', 'C'],
              ['C', 'D'],
              ['D', 'A'],
              ['M', 'N'],
              ['N', 'P', 'x'],
            ],
            shift: { NP: [0, -2] },
            hidden: 'ABCDMNP',
          },
        },
      ),
    ],
  },
  'resoudre-des-equations': {
    auto: shorts([
      [r`Déterminer la solution de l’équation $4x - 9 = 15$.`, r`$4x = 24$, donc $x = 6$.`],
      [r`Déterminer la solution de l’équation $8x - 5 = 3x + 20$.`, r`$5x = 25$, donc $x = 5$.`],
      [r`Déterminer la solution de l’équation $5x + 8 = -12$.`, r`$5x = -20$, donc $x = -4$.`],
      [r`Donner les deux solutions de l’équation $x^2 = 64$.`, r`Les solutions sont 8 et $-8$.`],
      [
        r`Donner les deux solutions de l’équation $(x - 4)(2x + 6) = 0$.`,
        r`$x - 4 = 0$ ou $2x + 6 = 0$ : les solutions sont 4 et $-3$.`,
      ],
      [
        r`Le nombre 3 est-il une solution de l’équation $2x^2 - 5 = 4x + 1$ ?`,
        r`Pour $x = 3$ : $2 \times 9 - 5 = 13$ et $4 \times 3 + 1 = 13$. Oui.`,
      ],
    ]),
    exercises: [
      onSix(
        'Les dimensions d’un rectangle',
        'La longueur d’un terrain rectangulaire dépasse sa largeur de 6 m. Son périmètre est égal à 52 m.',
        [
          [
            '**Énoncer la définition d’une solution d’une équation.**',
            'Une solution est une valeur de l’inconnue pour laquelle l’égalité est vraie.',
          ],
          [r`On note $x$ la largeur, en mètres. Exprimer la longueur en fonction de $x$.`, r`La longueur est $x + 6$.`],
          [r`Montrer que le périmètre est égal à $4x + 12$.`, r`$2 \times (x + x + 6) = 2(2x + 6) = 4x + 12$`],
          [
            'En déduire les dimensions du terrain.',
            r`$4x + 12 = 52$ donne $4x = 40$, donc $x = 10$.`,
            r`Le terrain mesure 10 m sur $10 + 6 = 16$ m.`,
          ],
          ['Calculer l’aire du terrain.', r`$10 \times 16 = 160$ m².`],
        ],
      ),
      onSix(
        'Deux programmes de calcul',
        '**Programme A :** choisir un nombre ; multiplier par 5 ; soustraire 4. **Programme B :** choisir un nombre ; multiplier par 2 ; ajouter 11.',
        [
          [
            'Quels résultats les deux programmes donnent-ils si l’on choisit 3 ?',
            r`A : $3 \times 5 - 4 = 11$. B : $3 \times 2 + 11 = 17$.`,
          ],
          [
            r`On note $x$ le nombre choisi. Exprimer les deux résultats en fonction de $x$.`,
            r`A donne $5x - 4$ et B donne $2x + 11$.`,
          ],
          [
            'Quel nombre faut-il choisir pour obtenir le même résultat avec les deux programmes ?',
            r`$5x - 4 = 2x + 11$ donne $3x = 15$, donc $x = 5$.`,
          ],
          [
            'On multiplie les deux résultats. Pour quels nombres choisis obtient-on 0 ? **Détailler la démarche.**',
            r`On résout $(5x - 4)(2x + 11) = 0$. Un produit est nul si l’un de ses facteurs est nul.`,
            r`$5x - 4 = 0$ ou $2x + 11 = 0$ : on choisit $0{,}8$ ou $-5{,}5$.`,
          ],
          [
            'Quel nombre faut-il choisir pour que le résultat de A soit le double du résultat de B ?',
            r`$5x - 4 = 2(2x + 11)$ donne $5x - 4 = 4x + 22$, donc $x = 26$.`,
          ],
        ],
      ),
    ],
  },
  'la-notion-de-fonction': {
    auto: shorts([
      [
        r`On considère la fonction $f$ définie par $f(x) = 3x - 7$. Calculer l’image de $-2$.`,
        r`$f(-2) = -6 - 7 = -13$`,
      ],
      [
        r`On considère la fonction $f$ définie par $f(x) = x^2 - 4x + 1$. Calculer $f(5)$.`,
        r`$f(5) = 25 - 20 + 1 = 6$`,
      ],
      [
        r`On considère la fonction $f$ définie par $f(x) = 2x + 5$. Déterminer l’antécédent de 19.`,
        r`$2x + 5 = 19$ donne $2x = 14$, donc $x = 7$.`,
      ],
      [r`On donne $f(3) = 7$. Recopier et compléter : « … est l’image de … par $f$ ».`, r`7 est l’image de 3 par $f$.`],
      [
        r`On considère la fonction $g$ définie par $g(x) = x^2$. Déterminer les antécédents de 36.`,
        r`$x^2 = 36$ : les antécédents sont 6 et $-6$.`,
      ],
      [
        r`Le point $A$ d’abscisse 2 est sur la représentation graphique de la fonction $f : x \mapsto 4x - 1$. Quelle est son ordonnée ?`,
        r`$f(2) = 4 \times 2 - 1 = 7$ : son ordonnée est 7.`,
      ],
    ]),
    exercises: [
      onSix(
        'Le vol d’un drone',
        r`La courbe représente la fonction $h$ qui donne la hauteur d’un petit drone, en mètres, en fonction du temps $x$, en secondes.`,
        [
          [
            'Déterminer graphiquement la hauteur du drone après 2 s (aucune justification n’est attendue).',
            'Après 2 s, le drone est à 4 m de hauteur.',
          ],
          [
            'Déterminer graphiquement la durée du vol et la hauteur maximale.',
            'Le vol dure 6 s et la hauteur maximale est 4,5 m, atteinte à 3 s.',
          ],
          [
            r`On admet que $h(x) = 3x - 0{,}5x^2$. Vérifier par un calcul la réponse à la question 1.`,
            r`$h(2) = 3 \times 2 - 0{,}5 \times 4 = 6 - 2 = 4$.`,
          ],
          [
            r`**Énoncer la définition d’un antécédent d’un nombre $b$ par la fonction $h$.**`,
            r`Un antécédent de $b$ par $h$ est un nombre $a$ tel que $h(a) = b$.`,
          ],
          [r`Calculer $h(1)$ et $h(5)$.`, r`$h(1) = 3 - 0{,}5 = 2{,}5$ et $h(5) = 15 - 12{,}5 = 2{,}5$.`],
          [
            'Que peut-on en déduire pour le nombre 2,5 ?',
            r`1 et 5 sont deux antécédents de 2,5 par $h$ : le drone est deux fois à 2,5 m de hauteur.`,
          ],
        ],
        {
          figure: {
            kind: 'graph',
            x: [0, 7],
            y: [0, 5],
            names: ['temps (s)', 'hauteur (m)'],
            curve: [0, 1, 2, 3, 4, 5, 6].map((x) => [x, 3 * x - 0.5 * x * x]),
          },
        },
      ),
      onSix(
        'Un programme et sa fonction',
        r`Programme de calcul : choisir un nombre ; ajouter 2 ; multiplier par 3 ; soustraire 1. On note $f$ la fonction qui, au nombre choisi $x$, associe le résultat.`,
        [
          ['Vérifier que si l’on choisit 4, ce programme donne 17.', r`$(4 + 2) \times 3 - 1 = 18 - 1 = 17$`],
          [r`Montrer que $f(x) = 3x + 5$.`, r`$f(x) = 3(x + 2) - 1 = 3x + 6 - 1 = 3x + 5$`],
          [r`Calculer l’image de $-2$ par $f$.`, r`$f(-2) = -6 + 5 = -1$`],
          [r`Déterminer l’antécédent de 20 par $f$.`, r`$3x + 5 = 20$ donne $3x = 15$ : l’antécédent de 20 est 5.`],
          [
            r`Le point de coordonnées $(10\,;\,35)$ appartient-il à la représentation graphique de $f$ ? **Détailler la justification.**`,
            r`$f(10) = 3 \times 10 + 5 = 35$ : l’image de 10 est bien 35, donc le point appartient à la représentation graphique.`,
          ],
          [
            'Existe-t-il un nombre pour lequel le résultat est égal au nombre choisi ?',
            r`$3x + 5 = x$ donne $2x = -5$ : oui, c’est $-2{,}5$.`,
          ],
        ],
      ),
    ],
  },
  'puissances-et-racines': {
    auto: shorts([
      [r`Calculer $3{,}4 \times 10^2 - 2 \times 10 + 5 \times 10^{-1}$.`, r`$340 - 20 + 0{,}5 = 320{,}5$`],
      [r`Écrire $10^5 \times 10^{-8}$ sous la forme d’une puissance de 10.`, r`$10^{5 - 8} = 10^{-3}$`],
      [r`Donner l’écriture scientifique de $47\,300\,000$.`, r`$4{,}73 \times 10^7$`],
      [r`Calculer $\sqrt{81} + \sqrt{25}$.`, r`$9 + 5 = 14$`],
      [r`Écrire $3^{-2}$ sous forme d’une fraction.`, r`$3^{-2} = \dfrac{1}{3^2} = \dfrac{1}{9}$`],
      [r`Calculer $(6 + \sqrt{5})(6 - \sqrt{5})$.`, r`$6^2 - (\sqrt{5})^2 = 36 - 5 = 31$`],
    ]),
    exercises: [
      onSix(
        'La lumière du Soleil',
        r`La Terre est à environ $1{,}5 \times 10^8$ km du Soleil. La lumière parcourt environ $3 \times 10^5$ km par seconde.`,
        [
          [
            '**Dire à quelles conditions un nombre est donné en écriture scientifique.**',
            r`Il est écrit $a \times 10^n$, où $a$ est un nombre décimal avec un seul chiffre, différent de 0, avant la virgule, et $n$ un entier relatif.`,
          ],
          [
            'Calculer le temps que met la lumière pour venir du Soleil, en secondes.',
            r`$t = \dfrac{d}{v} = \dfrac{1{,}5 \times 10^8}{3 \times 10^5}$`,
            r`$t = 0{,}5 \times 10^3 = 500$ s.`,
          ],
          ['Donner ce temps en minutes et secondes.', r`$500 = 8 \times 60 + 20$ : environ 8 min 20 s.`],
          [
            r`Une étoile est à $3{,}9 \times 10^{13}$ km de la Terre. Calculer le temps que met sa lumière pour venir jusqu’à nous, en secondes. Donner l’écriture scientifique.`,
            r`$\dfrac{3{,}9 \times 10^{13}}{3 \times 10^5} = 1{,}3 \times 10^8$ s.`,
          ],
          [
            r`Une année dure environ $3{,}2 \times 10^7$ s. Vérifier que ce temps dépasse 4 ans.`,
            r`$4 \times 3{,}2 \times 10^7 = 12{,}8 \times 10^7 = 1{,}28 \times 10^8$, et $1{,}28 \times 10^8 < 1{,}3 \times 10^8$.`,
          ],
        ],
      ),
      onSix('Le côté d’un carré', 'Un jardin carré a une aire de 150 m².', [
        [
          r`**Énoncer la définition de $\sqrt{150}$.**`,
          r`$\sqrt{150}$ est le nombre positif dont le carré est égal à 150.`,
        ],
        [
          r`Sans calculatrice, encadrer $\sqrt{150}$ par deux entiers consécutifs.`,
          r`$12^2 = 144$ et $13^2 = 169$, donc $12 < \sqrt{150} < 13$.`,
        ],
        [
          'Donner la valeur exacte du côté du jardin, puis l’arrondi au dixième.',
          r`Le côté mesure $\sqrt{150}$ m, soit environ 12,2 m.`,
        ],
        [
          'Un rouleau de 50 m de grillage suffit-il pour faire le tour du jardin ? **Détailler la justification.**',
          r`Le périmètre mesure $4 \times \sqrt{150} \approx 49{,}0$ m.`,
          r`C’est moins que 50 m : le rouleau suffit.`,
        ],
        [
          'Un autre jardin carré a un côté deux fois plus grand. Quelle est son aire ?',
          r`$(2 \times \sqrt{150})^2 = 4 \times 150 = 600$ m².`,
        ],
      ]),
    ],
  },
  trigonometrie: {
    auto: shorts([
      [
        r`Le triangle $ABC$ est rectangle en $A$. Recopier et compléter : $\cos(\widehat{ABC}) = \dfrac{\ldots}{\ldots}$`,
        r`$\cos(\widehat{ABC}) = \dfrac{AB}{BC}$`,
      ],
      [
        r`Le triangle $ABC$ est rectangle en $A$, $AB = 4$, $AC = 3$ et $BC = 5$. Donner $\sin(\widehat{ABC})$.`,
        r`$\sin(\widehat{ABC}) = \dfrac{AC}{BC} = \dfrac{3}{5}$`,
      ],
      [
        r`Dans le même triangle, donner $\tan(\widehat{ABC})$.`,
        r`$\tan(\widehat{ABC}) = \dfrac{AC}{AB} = \dfrac{3}{4}$`,
      ],
      [
        r`Le triangle $ABC$ est rectangle en $A$, $BC = 10$ cm et $\cos(\widehat{ABC}) = 0{,}3$. Calculer $AB$.`,
        r`$AB = 10 \times 0{,}3 = 3$ cm`,
      ],
      [
        r`Le triangle $ABC$ est rectangle en $A$ et $\widehat{ABC} = 35°$. Calculer $\widehat{ACB}$.`,
        r`$90 - 35 = 55°$`,
      ],
      [
        r`Les côtés de l’angle droit d’un triangle rectangle mesurent 9 cm et 12 cm. Calculer l’hypoténuse.`,
        r`$\sqrt{81 + 144} = \sqrt{225} = 15$ cm`,
      ],
    ]),
    exercises: [
      onSix(
        'La hauteur d’un arbre',
        r`Une personne est à 20 m d’un arbre. Ses yeux sont en $O$, à 1,60 m du sol. Elle voit le sommet $S$ de l’arbre sous un angle de 35° avec l’horizontale $(OH)$.`,
        [
          [
            r`Quelle est la nature du triangle $OHS$ ?`,
            r`L’arbre est vertical et $(OH)$ est horizontale : le triangle $OHS$ est rectangle en $H$.`,
          ],
          [
            r`Calculer la longueur $HS$, arrondie au dixième. **Détailler la démarche.**`,
            r`Dans le triangle $OHS$ rectangle en $H$, $\tan(\widehat{HOS}) = \dfrac{HS}{OH}$.`,
            r`$HS = 20 \times \tan(35°) \approx 14{,}0$ m.`,
          ],
          ['En déduire la hauteur de l’arbre.', r`$14{,}0 + 1{,}6 = 15{,}6$ : l’arbre mesure environ 15,6 m.`],
          [
            r`Calculer la longueur $OS$, arrondie au dixième.`,
            r`$\cos(35°) = \dfrac{20}{OS}$, donc $OS = \dfrac{20}{\cos(35°)} \approx 24{,}4$ m.`,
          ],
          [
            '**La personne recule. L’angle augmente-t-il ou diminue-t-il ? Justifier avec un vocabulaire mathématique précis.**',
            r`La longueur $HS$ ne change pas et $OH$ augmente : la tangente $\dfrac{HS}{OH}$ diminue, donc l’angle diminue.`,
          ],
        ],
        {
          figure: {
            points: { O: [0, 1.6], H: [20, 1.6], S: [20, 15.6], P: [0, 0], T: [20, 0] },
            sides: [
              ['P', 'T', '20 m'],
              ['O', 'H'],
              ['O', 'S'],
              ['S', 'T'],
              ['O', 'P', '1,6 m'],
            ],
            rights: [['H', 'S', 'O']],
            angle: ['O', 'S', 'H', '35°'],
            hidden: 'PT',
            names: { O: [-6, -14], H: [16, 4] },
          },
        },
      ),
      onSix(
        'Les angles d’un triangle',
        r`Le triangle $ABC$ est rectangle en $A$, avec $AB = 5$ cm et $AC = 12$ cm. Le point $H$ est le pied de la hauteur issue de $A$.`,
        [
          [
            r`Montrer que $BC = 13$ cm.`,
            r`D’après le théorème de Pythagore, $BC^2 = 5^2 + 12^2 = 169$, donc $BC = 13$ cm.`,
          ],
          [
            r`**Proposer deux méthodes pour calculer la mesure de l’angle $\widehat{ABC}$, arrondie au degré.**`,
            r`Avec la tangente : $\tan(\widehat{ABC}) = \dfrac{AC}{AB} = \dfrac{12}{5}$, donc $\widehat{ABC} \approx 67°$.`,
            r`Avec le cosinus : $\cos(\widehat{ABC}) = \dfrac{AB}{BC} = \dfrac{5}{13}$, donc $\widehat{ABC} \approx 67°$.`,
          ],
          [
            r`En déduire la mesure de l’angle $\widehat{ACB}$, arrondie au degré.`,
            r`Les deux angles aigus d’un triangle rectangle ont pour somme 90° : $90 - 67 = 23°$.`,
          ],
          [
            r`Calculer la longueur $AH$, arrondie au dixième.`,
            r`Dans le triangle $ABH$ rectangle en $H$, $\sin(\widehat{ABH}) = \dfrac{AH}{AB}$. Dans $ABC$, ce sinus vaut $\dfrac{12}{13}$.`,
            r`$AH = 5 \times \dfrac{12}{13} \approx 4{,}6$ cm.`,
          ],
        ],
        {
          figure: {
            points: { A: [0, 0], B: [0, 5], C: [12, 0], H: [1.775, 4.26] },
            sides: [
              ['A', 'B', '5 cm'],
              ['A', 'C', '12 cm'],
              ['B', 'C'],
              ['A', 'H'],
            ],
            rights: [
              ['A', 'B', 'C'],
              ['H', 'A', 'C'],
            ],
            names: { H: [8, -14] },
          },
        },
      ),
    ],
  },
  'fonctions-lineaires-et-affines': {
    auto: shorts([
      ['Un objet coûte 60 euros. Quel sera son prix après une augmentation de 15 % ?', r`$60 \times 1{,}15 = 69$ €`],
      ['Par quel nombre faut-il multiplier un prix pour le baisser de 35 % ?', r`$1 - 0{,}35 = 0{,}65$`],
      ['Un prix passe de 80 € à 92 €. Quel est le pourcentage d’augmentation ?', r`$92 \div 80 = 1{,}15$ : 15 %.`],
      [r`La fonction $f$ est linéaire et $f(4) = 10$. Quel est son coefficient ?`, r`$4a = 10$, donc $a = 2{,}5$.`],
      [r`On considère la fonction $f$ définie par $f(x) = -2x + 9$. Calculer $f(5)$.`, r`$f(5) = -10 + 9 = -1$`],
      [
        r`Quelle est l’ordonnée à l’origine de la droite qui représente $f : x \mapsto 4x + 7$ ?`,
        r`$f(0) = 7$ : l’ordonnée à l’origine est 7.`,
      ],
    ]),
    exercises: [
      onSix(
        'Lire une droite',
        r`La droite représente une fonction $f$.`,
        [
          [
            r`Donner par lecture graphique les coordonnées des points $A$ et $B$ (aucune justification n’est attendue).`,
            r`$A(0\,;\,2)$ et $B(4\,;\,4)$.`,
          ],
          [
            r`Pourquoi peut-on dire que $f$ est une fonction affine et qu’elle n’est pas linéaire ? **Détailler la justification.**`,
            r`$f$ est affine, car elle est représentée par une droite. Elle n’est pas linéaire, car cette droite ne passe pas par l’origine.`,
          ],
          [
            'Déterminer l’ordonnée à l’origine et le coefficient directeur de cette droite.',
            r`La droite coupe l’axe vertical en $A$ : l’ordonnée à l’origine est 2.`,
            r`De $A$ à $B$, on avance de 4 et on monte de 2 : le coefficient directeur est $\dfrac{2}{4} = 0{,}5$.`,
          ],
          [r`En déduire $f(x)$, puis l’image de 10.`, r`$f(x) = 0{,}5x + 2$ et $f(10) = 5 + 2 = 7$.`],
          [r`Déterminer l’antécédent de 9,5 par $f$.`, r`$0{,}5x + 2 = 9{,}5$ donne $0{,}5x = 7{,}5$, donc $x = 15$.`],
        ],
        {
          figure: {
            kind: 'graph',
            x: [0, 7],
            y: [0, 6],
            line: [
              [0, 2],
              [7, 5.5],
            ],
            dots: [
              [0, 2, 'A'],
              [4, 4, 'B'],
            ],
          },
        },
      ),
      onSix('Louer un vélo', '**Formule A :** 12 € au départ, puis 3 € par heure. **Formule B :** 5 € par heure.', [
        [
          'Calculer le prix de chaque formule pour 4 heures.',
          r`A : $12 + 4 \times 3 = 24$ €. B : $4 \times 5 = 20$ €.`,
        ],
        [
          r`On note $x$ le nombre d’heures. Exprimer les deux prix $f(x)$ (formule A) et $g(x)$ (formule B) en fonction de $x$.`,
          r`$f(x) = 3x + 12$ et $g(x) = 5x$.`,
        ],
        [
          '**Énoncer la définition d’une fonction linéaire.** Laquelle de ces deux fonctions est linéaire ?',
          r`Une fonction linéaire est une fonction de la forme $x \mapsto ax$, où $a$ est un nombre fixé. C’est le cas de $g$, avec $a = 5$.`,
        ],
        ['Pour quelle durée les deux prix sont-ils égaux ?', r`$3x + 12 = 5x$ donne $2x = 12$, donc $x = 6$ heures.`],
        [
          'Quelle est la formule la moins chère pour 9 heures ?',
          r`$f(9) = 39$ € et $g(9) = 45$ € : c’est la formule A.`,
        ],
        [
          'Le prix d’une heure de la formule B augmente de 10 %. Quel est le nouveau prix d’une heure ?',
          r`$5 \times 1{,}1 = 5{,}50$ €.`,
        ],
      ]),
    ],
  },
  'statistiques-et-probabilites': {
    auto: shorts([
      ['Calculer la moyenne de 7 ; 11 ; 12 ; 10.', r`$40 \div 4 = 10$`],
      [
        'Déterminer la médiane de la série 8 ; 3 ; 12 ; 5 ; 10.',
        'Dans l’ordre : 3 ; 5 ; 8 ; 10 ; 12. La médiane est 8.',
      ],
      ['Calculer l’étendue de la série 17 ; 4 ; 9 ; 21.', r`$21 - 4 = 17$`],
      ['La probabilité de gagner à un jeu est 0,35. Quelle est la probabilité de perdre ?', r`$1 - 0{,}35 = 0{,}65$`],
      [
        'Dans une classe, 18 élèves sur 24 sont demi-pensionnaires. Quelle est cette fréquence, en pourcentage ?',
        r`$18 \div 24 = 0{,}75$, soit 75 %.`,
      ],
      [
        'Un sac contient 6 boules rouges et 9 boules vertes. On tire une boule au hasard. Donner la probabilité de tirer une rouge sous forme de fraction irréductible.',
        r`$\dfrac{6}{15} = \dfrac{2}{5}$`,
      ],
    ]),
    exercises: [
      onSix(
        'Les notes de deux groupes',
        [
          '**Groupe 1, 9 élèves :** 10 ; 16 ; 7 ; 12 ; 9 ; 15 ; 10 ; 13 ; 16.',
          '**Groupe 2, 15 élèves :** moyenne 14 ; médiane 13 ; étendue 11 ; note la plus haute 19.',
        ],
        [
          ['Calculer la moyenne du groupe 1.', r`La somme des 9 notes est 108 : $108 \div 9 = 12$.`],
          [
            '**Énoncer la définition de la médiane d’une série.**',
            'C’est une valeur qui partage la série rangée dans l’ordre en deux : au moins la moitié des valeurs lui sont inférieures ou égales, et au moins la moitié lui sont supérieures ou égales.',
          ],
          [
            'Déterminer la médiane du groupe 1.',
            'Dans l’ordre : 7 ; 9 ; 10 ; 10 ; 12 ; 13 ; 15 ; 16 ; 16. La médiane est la cinquième note : 12.',
          ],
          [
            'Quelle est la note la plus basse des 24 élèves ?',
            r`Dans le groupe 2, la plus basse est $19 - 11 = 8$. Dans le groupe 1, c’est 7 : la note la plus basse est 7.`,
          ],
          [
            'Calculer la moyenne des 24 élèves. **Détailler la démarche.**',
            r`La somme des notes du groupe 2 est $15 \times 14 = 210$.`,
            r`La moyenne des 24 élèves est $\dfrac{108 + 210}{24} = 13{,}25$.`,
          ],
        ],
      ),
      onSix(
        'Les boules d’un sac',
        'Un sac contient 5 boules rouges, 3 vertes et 2 bleues, indiscernables au toucher. On tire une boule au hasard.',
        [
          [
            'Calculer la probabilité de tirer une boule rouge.',
            r`Il y a 10 issues équiprobables : $\dfrac{5}{10} = \dfrac{1}{2}$.`,
          ],
          [
            '**Proposer deux méthodes pour calculer la probabilité de l’événement « La boule n’est pas bleue », dont l’une passera par l’événement contraire.**',
            r`En comptant : $5 + 3 = 8$ boules ne sont pas bleues, donc $\dfrac{8}{10} = \dfrac{4}{5}$.`,
            r`Avec l’événement contraire « La boule est bleue » : $1 - \dfrac{2}{10} = \dfrac{4}{5}$.`,
          ],
          [
            r`Combien de boules bleues faut-il ajouter pour que la probabilité de tirer une bleue soit égale à $\dfrac{1}{2}$ ?`,
            '8 boules ne sont pas bleues : il faut autant de boules bleues, donc 8.',
            r`Il y en a déjà 2 : il faut en ajouter $8 - 2 = 6$.`,
          ],
          [
            'Avec le sac de départ, on fait 200 tirages avec remise et on obtient 94 fois une rouge. Ce résultat est-il surprenant ?',
            r`La fréquence est $94 \div 200 = 0{,}47$, proche de la probabilité $0{,}5$ : ce n’est pas surprenant.`,
          ],
        ],
      ),
    ],
  },
  'programmer-avec-des-blocs': {
    auto: shorts([
      [
        'De combien de degrés le lutin doit-il tourner à chaque sommet pour tracer un octogone régulier ?',
        r`$360 \div 8 = 45°$`,
      ],
      [
        'Dans un script, $x$ vaut 5. On ajoute 3 à $x$, puis on met $x$ à $x \\times 2$. Que vaut $x$ à la fin ?',
        r`$5 + 3 = 8$, puis $8 \times 2 = 16$.`,
      ],
      [
        'Un script répète 6 fois : avancer de 50 pas. Quelle distance le lutin parcourt-il ?',
        r`$6 \times 50 = 300$ pas`,
      ],
      ['Un script met $n$ à 0, puis répète 5 fois : ajouter 4 à $n$. Que vaut $n$ à la fin ?', r`$5 \times 4 = 20$`],
      [
        'Programme de calcul : choisir un nombre, multiplier par 4, soustraire 7. Quel résultat obtient-on avec 6 ?',
        r`$6 \times 4 - 7 = 17$`,
      ],
      [
        'Le lutin tourne de 40 degrés à chaque passage dans une boucle. Combien de répétitions faut-il pour faire un tour complet ?',
        r`$360 \div 40 = 9$`,
      ],
    ]),
    exercises: [
      onSix(
        'Un polygone régulier',
        'Ce script trace une figure.',
        [
          [
            'Combien de segments ce script trace-t-il ? Quelle est la longueur de chacun ?',
            'Il trace 6 segments de 50 pas.',
          ],
          [
            '**Justifier que la figure tracée est un hexagone régulier.**',
            r`Les 6 côtés ont la même longueur et le lutin tourne du même angle à chaque sommet.`,
            r`Au total il tourne de $6 \times 60 = 360°$ : il fait un tour complet, la figure est fermée.`,
          ],
          ['Calculer le périmètre de la figure, en pas.', r`$6 \times 50 = 300$ pas.`],
          [
            'Par quelles valeurs remplacer les nombres 6, 50 et 60 pour tracer un carré de même périmètre ?',
            r`Un carré a 4 côtés : on répète 4 fois et on tourne de $360 \div 4 = 90$ degrés.`,
            r`On avance de $300 \div 4 = 75$ pas.`,
          ],
        ],
        {
          figure: script(
            ['pen', 'stylo en position d’écriture'],
            [
              'loop',
              'répéter ',
              '(6)',
              ' fois',
              [
                ['move', 'avancer de ', '(50)', ' pas'],
                ['move', 'tourner à droite de ', '(60)', ' degrés'],
              ],
            ],
          ),
        },
      ),
      onSix(
        'Gagné ou perdu',
        'Ce script demande un nombre, puis donne un message.',
        [
          ['Que dit le lutin si on répond 6 ?', r`$6 \times 4 - 7 = 17$, plus petit que 20 : il dit « Perdu ! ».`],
          ['Que dit le lutin si on répond 8 ?', r`$8 \times 4 - 7 = 25$, plus grand que 20 : il dit « Gagné ! ».`],
          [
            r`On note $x$ la réponse. Exprimer la valeur finale de la variable « résultat » en fonction de $x$.`,
            r`La variable vaut $4x - 7$.`,
          ],
          ['Quelle réponse donne un résultat égal à 33 ?', r`$4x - 7 = 33$ donne $4x = 40$, donc $x = 10$.`],
          [
            'Quel est le plus petit nombre entier qui fait dire « Gagné ! » ? **Détailler la justification.**',
            r`Avec 6, le résultat est 17 : c’est perdu. Avec 7, il est $7 \times 4 - 7 = 21$ : c’est gagné.`,
            r`Quand la réponse augmente, $4x - 7$ augmente aussi. Le plus petit entier est donc 7.`,
          ],
        ],
        {
          figure: script(
            ['say', 'demander ', '(Un nombre ?)', ' et attendre'],
            ['data', 'mettre ', '[résultat]', ' à ', '[réponse * 4]'],
            ['data', 'ajouter ', '(-7)', ' à ', '[résultat]'],
            [
              'loop',
              'si ',
              '[résultat > 20]',
              ' alors',
              [['say', 'dire ', '(Gagné !)']],
              'sinon',
              [['say', 'dire ', '(Perdu !)']],
            ],
          ),
        },
      ),
    ],
  },
  'rotations-et-homotheties': {
    auto: shorts([
      [
        r`Par la translation qui transforme le point $E$ en $F$, quel triangle est l’image du triangle $FBC$ ?`,
        r`La translation avance d’un carré : $F$ va en $G$, $B$ en $C$ et $C$ en $D$. C’est $GCD$.`,
        'frieze',
      ],
      [
        'Une homothétie de rapport 3 transforme un segment de 2,5 cm. Quelle est la longueur du segment obtenu ?',
        r`$2{,}5 \times 3 = 7{,}5$ cm`,
      ],
      [
        'Une figure a une aire de 8 cm². Quelle est l’aire de son image par une homothétie de rapport 2,5 ?',
        r`$8 \times 2{,}5^2 = 8 \times 6{,}25 = 50$ cm²`,
      ],
      [
        'Une homothétie transforme un segment de 4 cm en un segment de 6 cm. Son rapport est positif : quel est-il ?',
        r`$6 \div 4 = 1{,}5$`,
      ],
      [
        'Un angle mesure 40°. Combien mesure son image par une homothétie de rapport 2 ?',
        'Une homothétie conserve les angles : 40°.',
      ],
      [
        r`Dans un pentagone régulier $ABCDE$ de centre $O$, quel est l’angle de la rotation de centre $O$ qui transforme $A$ en $B$ ?`,
        r`$360 \div 5 = 72°$`,
      ],
    ]),
    exercises: [
      onSix(
        'Un triangle agrandi',
        r`Une homothétie de centre $O$ transforme le triangle $OAB$ en $OMN$. On donne $OA = 4$ cm, $OB = 4$ cm, $OM = 6$ cm et $AB = 5$ cm. L’aire de $OAB$ est égale à environ 7,8 cm².`,
        [
          ['Calculer le rapport de cette homothétie.', r`$\dfrac{OM}{OA} = \dfrac{6}{4} = 1{,}5$`],
          [
            r`**Que peut-on dire des droites $(AB)$ et $(MN)$ ? Énoncer la propriété utilisée.**`,
            r`L’image d’une droite par une homothétie est une droite parallèle : $(AB)$ et $(MN)$ sont parallèles.`,
          ],
          [r`Calculer la longueur $MN$.`, r`$MN = 1{,}5 \times 5 = 7{,}5$ cm.`],
          [
            r`Calculer le périmètre du triangle $OMN$.`,
            r`Le périmètre de $OAB$ est $4 + 4 + 5 = 13$ cm. Celui de $OMN$ est $1{,}5 \times 13 = 19{,}5$ cm.`,
          ],
          [
            r`Une élève affirme : « L’aire de $OMN$ est 1,5 fois celle de $OAB$. » **Expliquer son erreur**, puis calculer l’aire de $OMN$, arrondie au dixième.`,
            r`Les longueurs sont multipliées par 1,5, mais les aires sont multipliées par le carré du rapport : $1{,}5^2 = 2{,}25$.`,
            r`$7{,}8 \times 2{,}25 \approx 17{,}6$ cm².`,
          ],
        ],
        {
          figure: {
            points: { O: [0, 0], A: [3.6, 1.74], M: [5.4, 2.61], B: [2.487, -3.133], N: [3.73, -4.7] },
            sides: [
              ['O', 'M'],
              ['O', 'N'],
              ['A', 'B'],
              ['M', 'N', '?'],
            ],
            center: 'O',
            small: ['A', 'B', 'M', 'N'],
            names: { O: [-17, 0], A: [-4, -17], B: [-4, 18] },
          },
        },
      ),
      onSix(
        'Dans un hexagone régulier',
        r`$ABCDEF$ est un hexagone régulier de centre $O$. Toutes les rotations sont dans le sens de $A$ vers $B$.`,
        [
          [
            r`Justifier que l’angle $\widehat{AOB}$ mesure 60°.`,
            r`Les 6 angles au centre sont égaux et forment un tour complet : $360 \div 6 = 60°$.`,
          ],
          [
            r`Quelle est la nature du triangle $OAB$ ?`,
            r`$OA = OB$ et l’angle $\widehat{AOB}$ mesure 60° : le triangle $OAB$ est équilatéral.`,
          ],
          [
            r`Quelle est l’image du point $A$ par la rotation de centre $O$ et d’angle 120° ?`,
            r`$120 = 2 \times 60$ : on avance de deux sommets. C’est le point $C$.`,
          ],
          [
            r`Quelle est l’image du segment $[AB]$ par la rotation de centre $O$ et d’angle 60° ?`,
            r`$A$ va en $B$ et $B$ va en $C$ : c’est le segment $[BC]$.`,
          ],
          [
            r`**Décrire avec un vocabulaire précis deux transformations différentes qui transforment le triangle $OAB$ en un triangle formé par les points $O$, $C$ et $D$.**`,
            r`La rotation de centre $O$ et d’angle 120°, dans le sens de $A$ vers $B$ : $A$ va en $C$ et $B$ va en $D$.`,
            r`La symétrie axiale dont l’axe est la perpendiculaire à $(AD)$ passant par $O$ : $A$ va en $D$ et $B$ va en $C$.`,
          ],
        ],
        { figure: 'hexagon' },
      ),
    ],
  },
  'grandeurs-et-volumes': {
    auto: shorts([
      ['Convertir 90 km/h en m/s.', r`$90\,000 \div 3\,600 = 25$ m/s`],
      ['Convertir 2,5 m³ en litres.', r`$2{,}5 \times 1\,000 = 2\,500$ L`],
      ['Écrire 1 h 12 min en heures, sous forme décimale.', r`$12 \div 60 = 0{,}2$ : 1,2 h.`],
      ['On parcourt 45 km en 30 minutes. Quelle est la vitesse moyenne en km/h ?', r`$45 \times 2 = 90$ km/h`],
      [
        'Le patron d’un cylindre de rayon 4 cm et de hauteur 9 cm contient un rectangle dont un côté mesure 9 cm. Quelle est la longueur exacte de l’autre côté ?',
        r`$2 \times \pi \times 4 = 8\pi$ cm`,
      ],
      ['Calculer le volume d’un pavé droit de dimensions 5 cm, 4 cm et 3 cm.', r`$5 \times 4 \times 3 = 60$ cm³`],
    ]),
    exercises: [
      onSix(
        'Le silo à grains',
        r`Un silo est formé d’un cylindre de rayon 2 m et de hauteur 6 m, surmonté d’une demi-boule de même rayon. On rappelle que le volume d’une boule de rayon $R$ est $\dfrac{4}{3}\pi R^3$.`,
        [
          ['Montrer que le volume du cylindre est $24\\pi$ m³.', r`$\pi \times 2^2 \times 6 = 24\pi$ m³.`],
          [
            'Calculer la valeur exacte du volume de la demi-boule.',
            r`$\dfrac{1}{2} \times \dfrac{4}{3} \times \pi \times 2^3 = \dfrac{16\pi}{3}$ m³.`,
          ],
          ['En déduire le volume du silo, arrondi au m³.', r`$24\pi + \dfrac{16\pi}{3} \approx 92$ m³.`],
          [
            'Un mètre cube de grain pèse 750 kg. Calculer la masse de grain dans le silo plein, arrondie à la tonne.',
            r`$92 \times 750 = 69\,000$ kg, soit environ 69 tonnes.`,
          ],
          [
            'On remplit le silo avec un débit de 12 m³ par heure. Combien de temps faut-il, environ ? **Présenter la démarche avec un vocabulaire précis.**',
            r`Le temps est le quotient du volume par le débit : $92 \div 12 \approx 7{,}67$ h.`,
            r`$0{,}67 \times 60 \approx 40$ : il faut environ 7 h 40 min.`,
          ],
        ],
        { figure: { kind: 'solid', shape: 'silo', radius: '2 m', height: '6 m' } },
      ),
      onSix(
        'Remplir une piscine',
        'Une piscine gonflable a la forme d’un pavé droit de 3 m sur 2 m. On la remplit jusqu’à 0,5 m de hauteur avec un robinet qui donne 12 L par minute.',
        [
          ['Calculer le volume d’eau à verser, en litres.', r`$3 \times 2 \times 0{,}5 = 3$ m³, soit 3 000 L.`],
          [
            'Calculer la durée du remplissage, en heures et minutes.',
            r`$3\,000 \div 12 = 250$ min.`,
            r`$250 = 4 \times 60 + 10$ : il faut 4 h 10 min.`,
          ],
          [
            'Quelle est la hauteur d’eau, en centimètres, après une heure ?',
            r`En une heure, on verse $60 \times 12 = 720$ L, soit $0{,}72$ m³.`,
            r`La base a une aire de $3 \times 2 = 6$ m² : la hauteur est $0{,}72 \div 6 = 0{,}12$ m, soit 12 cm.`,
          ],
          [
            '**La hauteur d’eau est-elle proportionnelle à la durée ? Justifier.**',
            r`Oui : le débit est constant et la base est toujours la même, donc la hauteur augmente de 0,2 cm à chaque minute.`,
          ],
        ],
      ),
    ],
  },
  'representer-l-espace': {
    auto: shorts([
      ['Quelle est la nature de la section d’une sphère par un plan qui la coupe ?', 'Un cercle.'],
      [
        'On coupe un cylindre de rayon 3 cm par un plan parallèle à sa base. Quelle est la nature de la section ?',
        'Un disque de rayon 3 cm.',
      ],
      ['Combien d’arêtes un pavé droit possède-t-il ?', '12 arêtes.'],
      ['Combien de faces une pyramide à base carrée possède-t-elle ?', r`$4 + 1 = 5$ faces.`],
      ['Calculer le volume d’un cube de 3 cm d’arête.', r`$3^3 = 27$ cm³`],
      [
        'Le patron d’un cylindre de rayon 5 cm contient un rectangle. Quelle est la longueur exacte du côté qui fait le tour de la base ?',
        r`$2 \times \pi \times 5 = 10\pi$ cm`,
      ],
    ]),
    exercises: [
      onSix(
        'Deux villes sur un méridien',
        r`On assimile la Terre à une boule de rayon 6 370 km. Les villes $A$ et $B$ sont sur le même demi-méridien. $A$ a pour latitude 48° Nord et $B$ a pour latitude 12° Nord.`,
        [
          [
            'Calculer la longueur d’un grand cercle de la Terre, arrondie au kilomètre.',
            r`$2 \times \pi \times 6\,370 \approx 40\,024$ km.`,
          ],
          [
            r`Calculer la distance de $A$ à $B$ le long du méridien, arrondie au kilomètre. **Détailler la démarche.**`,
            r`L’angle au centre entre les deux villes est $48 - 12 = 36°$.`,
            r`La longueur de l’arc est proportionnelle à l’angle : $\dfrac{36}{360} \times 40\,024 \approx 4\,002$ km.`,
          ],
          [
            r`Calculer la distance de $A$ à l’équateur le long du méridien, arrondie au kilomètre.`,
            r`$\dfrac{48}{360} \times 40\,024 \approx 5\,337$ km.`,
          ],
          [
            r`La ville $B$ a pour coordonnées 12° Nord et 30° Est. **Expliquer ce que signifient ces deux nombres.**`,
            r`La latitude, 12° Nord, est l’angle mesuré depuis l’équateur, vers le nord.`,
            r`La longitude, 30° Est, est l’angle mesuré depuis le méridien de Greenwich, vers l’est.`,
          ],
        ],
        {
          figure: {
            kind: 'globe',
            points: [
              [48, 'A'],
              [12, 'B'],
            ],
          },
        },
      ),
      onSix(
        'La section d’une sphère',
        r`Une sphère de centre $O$ et de rayon 10 cm est coupée par un plan situé à 6 cm de $O$. Le centre de la section est $H$, et $M$ est un point de la section.`,
        [
          ['Quelle est la nature de la section ?', r`C’est un cercle de centre $H$.`],
          [
            r`**Justifier que le triangle $OHM$ est rectangle en $H$.**`,
            r`La droite $(OH)$ est perpendiculaire au plan de coupe, donc à la droite $(HM)$ contenue dans ce plan.`,
          ],
          [
            r`Calculer la longueur $HM$.`,
            r`D’après le théorème de Pythagore, $OM^2 = OH^2 + HM^2$, donc $HM^2 = 10^2 - 6^2 = 64$.`,
            r`$HM = 8$ cm.`,
          ],
          [
            'Calculer l’aire du disque limité par la section, arrondie au cm².',
            r`$\pi \times 8^2 = 64\pi \approx 201$ cm².`,
          ],
          [
            r`À quelle distance de $O$ faut-il couper la sphère pour obtenir une section de rayon 6 cm ?`,
            r`$10^2 - 6^2 = 64$ : il faut couper à 8 cm de $O$.`,
          ],
        ],
        { figure: { kind: 'solid', shape: 'cutball', radius: '10 cm', height: '6 cm' } },
      ),
    ],
  },
  'thales-et-triangles-semblables': {
    auto: shorts([
      [
        r`$(MN)$ et $(BC)$ sont parallèles, $M$ est sur $[AB]$ et $N$ sur $[AC]$. $AB = 2{,}5 \times AM$ et $MN = 4$ cm. Déterminer la longueur $BC$.`,
        r`Le grand triangle est 2,5 fois plus grand : $4 \times 2{,}5 = 10$ cm.`,
      ],
      [r`Déterminer $x$ tel que $\dfrac{x}{6} = \dfrac{5}{3}$.`, r`$x = \dfrac{6 \times 5}{3} = 10$`],
      ['Deux angles d’un triangle mesurent 50° et 60°. Combien mesure le troisième ?', r`$180 - 50 - 60 = 70°$`],
      [
        'Deux triangles sont semblables. Un côté de 6 cm correspond à un côté de 9 cm. Quel est le coefficient d’agrandissement ?',
        r`$9 \div 6 = 1{,}5$`,
      ],
      [
        'Un triangle a une aire de 10 cm². Quelle est l’aire d’un agrandissement de coefficient 2 ?',
        r`$10 \times 2^2 = 40$ cm²`,
      ],
      [
        'Sur une carte à l’échelle 1/25 000, une route mesure 4 cm. Quelle est sa longueur réelle, en kilomètres ?',
        r`$4 \times 25\,000 = 100\,000$ cm, soit 1 km.`,
      ],
    ]),
    exercises: [
      onSix(
        'Des droites parallèles',
        r`$M$ est sur $[AB]$, $N$ est sur $[AC]$, et les droites $(MN)$ et $(BC)$ sont parallèles. On donne $AM = 6$ cm, $AB = 9$ cm, $AC = 12$ cm et $MN = 4$ cm.`,
        [
          [
            r`Calculer $AN$. **Détailler la démarche.**`,
            r`$(MN)$ et $(BC)$ sont parallèles. D’après le théorème de Thalès, $\dfrac{AM}{AB} = \dfrac{AN}{AC} = \dfrac{MN}{BC}$.`,
            r`$\dfrac{6}{9} = \dfrac{AN}{12}$, donc $AN = \dfrac{6 \times 12}{9} = 8$ cm.`,
          ],
          [r`Montrer que $BC = 6$ cm.`, r`$\dfrac{6}{9} = \dfrac{4}{BC}$, donc $BC = \dfrac{9 \times 4}{6} = 6$ cm.`],
          [r`Calculer $CN$.`, r`$CN = AC - AN = 12 - 8 = 4$ cm.`],
          [
            r`Le point $P$ est sur $[CB]$, avec $CP = 2$ cm. **Justifier que les droites $(NP)$ et $(AB)$ sont parallèles.**`,
            r`$\dfrac{CN}{CA} = \dfrac{4}{12} = \dfrac{1}{3}$ et $\dfrac{CP}{CB} = \dfrac{2}{6} = \dfrac{1}{3}$ : les rapports sont égaux.`,
            r`Les points $C$, $N$, $A$ et $C$, $P$, $B$ sont alignés dans le même ordre. D’après la réciproque du théorème de Thalès, $(NP)$ et $(AB)$ sont parallèles.`,
          ],
        ],
        { figure: 'c2' },
      ),
      onSix(
        'L’ombre et le lampadaire',
        'Une personne de 1,60 m se tient debout à 6 m d’un lampadaire vertical. Son ombre sur le sol mesure 2 m.',
        [
          [
            '**Justifier que le lampadaire et la personne sont représentés par deux droites parallèles.**',
            'Deux droites perpendiculaires à une même droite, ici le sol, sont parallèles.',
          ],
          ['Calculer la distance entre le lampadaire et la pointe de l’ombre.', r`$6 + 2 = 8$ m.`],
          [
            'En déduire la hauteur du lampadaire.',
            r`D’après le théorème de Thalès, $\dfrac{2}{8} = \dfrac{1{,}6}{h}$, où $h$ est la hauteur du lampadaire.`,
            r`$h = \dfrac{8 \times 1{,}6}{2} = 6{,}4$ m.`,
          ],
          [
            'La personne recule jusqu’à 9 m du lampadaire. Quelle est la nouvelle longueur de son ombre ?',
            r`On note $x$ cette longueur, en mètres. $\dfrac{x}{9 + x} = \dfrac{1{,}6}{6{,}4} = \dfrac{1}{4}$.`,
            r`$4x = 9 + x$ donne $3x = 9$, donc $x = 3$ : l’ombre mesure 3 m.`,
          ],
        ],
        { figure: 'c4' },
      ),
    ],
  },
  pythagore: {
    auto: shorts([
      [
        r`Le triangle $DEF$ est rectangle en $E$. Quel côté est l’hypoténuse ?`,
        r`Le côté opposé à l’angle droit : $[DF]$.`,
      ],
      [
        'Les côtés de l’angle droit d’un triangle rectangle mesurent 6 cm et 8 cm. Calculer l’hypoténuse.',
        r`$\sqrt{36 + 64} = \sqrt{100} = 10$ cm`,
      ],
      [
        r`Le triangle $ABC$ est rectangle en $A$, $BC = 13$ cm et $AB = 5$ cm. Calculer $AC$.`,
        r`$AC^2 = 169 - 25 = 144$, donc $AC = 12$ cm.`,
      ],
      [r`Calculer $\sqrt{49} + \sqrt{16}$.`, r`$7 + 4 = 11$`],
      [r`Calculer $1{,}5^2$.`, r`$1{,}5 \times 1{,}5 = 2{,}25$`],
      [
        'Un triangle a des côtés de 9 cm, 12 cm et 15 cm. Est-il rectangle ?',
        r`$9^2 + 12^2 = 81 + 144 = 225 = 15^2$ : oui.`,
      ],
    ]),
    exercises: [
      onSix(
        'Les câbles d’un mât',
        'Un mât vertical de 6 m est tenu par 4 câbles. Chaque câble va du sommet du mât à un point du sol situé à 2,5 m du pied. Le sol est horizontal.',
        [
          [
            '**Énoncer le théorème de Pythagore.**',
            'Si un triangle est rectangle, alors le carré de l’hypoténuse est égal à la somme des carrés des deux autres côtés.',
          ],
          [
            'Justifier que le mât, le sol et un câble forment un triangle rectangle.',
            'Le mât est vertical et le sol est horizontal : ils sont perpendiculaires.',
          ],
          [
            'Calculer la longueur d’un câble.',
            r`D’après le théorème de Pythagore, $c^2 = 6^2 + 2{,}5^2 = 42{,}25$.`,
            r`$c = \sqrt{42{,}25} = 6{,}5$ m.`,
          ],
          [
            'Un rouleau de 25 m de câble suffit-il pour les 4 câbles ?',
            r`$4 \times 6{,}5 = 26$ m. C’est plus que 25 m : le rouleau ne suffit pas.`,
          ],
          [
            'On remplace ces câbles par des câbles de 7,5 m. À quelle distance du pied faut-il les fixer ?',
            r`$7{,}5^2 - 6^2 = 56{,}25 - 36 = 20{,}25$, et $\sqrt{20{,}25} = 4{,}5$ m.`,
          ],
        ],
      ),
      onSix('Rectangle ou non ?', r`Le triangle $DEF$ est tel que $DE = 7$ cm, $EF = 8$ cm et $DF = 11$ cm.`, [
        [
          r`**Expliquer pourquoi, si le triangle $DEF$ est rectangle, il ne peut l’être qu’en $E$.**`,
          r`Dans un triangle rectangle, l’hypoténuse est le plus grand côté. Ici c’est $[DF]$, opposé au sommet $E$.`,
        ],
        [
          r`Le triangle $DEF$ est-il rectangle ?`,
          r`$DF^2 = 121$ et $DE^2 + EF^2 = 49 + 64 = 113$.`,
          r`$DF^2 \neq DE^2 + EF^2$ : d’après la contraposée du théorème de Pythagore, $DEF$ n’est pas rectangle.`,
        ],
        [
          r`On garde $DE = 7$ cm et $EF = 8$ cm. Quelle valeur exacte faudrait-il donner à $DF$ pour que le triangle soit rectangle en $E$ ?`,
          r`$DF^2 = 113$, donc $DF = \sqrt{113}$ cm.`,
        ],
        [
          r`Le triangle $KLM$ est tel que $KL = 4{,}5$ cm, $LM = 6$ cm et $KM = 7{,}5$ cm. Est-il rectangle ? **Détailler la justification.**`,
          r`$KM^2 = 56{,}25$ et $KL^2 + LM^2 = 20{,}25 + 36 = 56{,}25$ : les deux résultats sont égaux.`,
          r`D’après la réciproque du théorème de Pythagore, le triangle $KLM$ est rectangle en $L$.`,
        ],
      ]),
    ],
  },
};
