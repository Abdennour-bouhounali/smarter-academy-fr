/**
 * THE CHAPTER PAGES (/3e/…, pages/free/Chapitre.jsx): the scene, the rule, the model answer (models.js), « which one? », six
 * corrected exercises, a test to print (tests.js). `code`: the chapter of the programme; `test`: its key in tests.js and
 * models.js. `sort`: a figure or a formula (`tex`), the index of the right name, the situation, why. `bad` / `badPick`: what
 * is said of a wrong answer — it never gives the right one.
 */
import { THALES } from './thales.js';

const r = String.raw;
const right = (ab, ac, texts, more = {}) => ({
  points: { A: [0, 0], B: [ab, 0], C: [0, ac] },
  sides: [
    ['A', 'B', texts[0]],
    ['A', 'C', texts[1]],
    ['B', 'C', texts[2]],
  ],
  rights: [['A', 'B', 'C']],
  ...more,
});
const angle = (text) => ({ angle: ['B', 'A', 'C', text] });
/** A right triangle whose angle at B measures `deg`. */
const slope = (deg, texts, mark = `${deg}°`) =>
  right(8 * Math.cos((deg * Math.PI) / 180), 8 * Math.sin((deg * Math.PI) / 180), texts, angle(mark));

export const PAGES = {
  thales: {
    code: 'thales-et-triangles-semblables',
    test: 'thales-et-triangles-semblables',
    name: 'Le théorème de Thalès',
    does: 'Mesure une pyramide avec ton ombre.',
    lead: 'Mesure une pyramide sans y monter. Le soleil, deux ombres, et la règle est à toi.',
    poster: 'Zéro et une pyramide au soleil : leurs deux ombres, et une loupe qui montre celle de Zéro.',
    sortLink: 'Thalès ou Pythagore ?',
    rule: {
      when: r`Si $M$ est sur $[AB]$, si $N$ est sur $[AC]$ et si $(MN)$ est parallèle à $(BC)$, alors :`,
      tex: [r`\dfrac{AM}{AB} = \dfrac{AN}{AC} = \dfrac{MN}{BC}`],
      why: 'Le petit triangle et le grand ont la même forme. On écrit toujours un côté du petit sur le côté du grand qui lui correspond.',
      figure: 'rule',
    },
    sortTitle: 'Pythagore, Thalès ou trigonométrie ?',
    names: ['Pythagore', 'Thalès', 'Trigonométrie'],
    sort: THALES.sort,
    sortNo: 'Pas celui-là. Regarde ce que la figure te donne : un angle droit, un angle mesuré, ou deux parallèles ?',
    sortEnd:
      'Deux parallèles : Thalès. Trois côtés et un angle droit : Pythagore. Un angle à utiliser : trigonométrie.',
    exercises: THALES.exercises,
    bad: 'Pas encore. Écris les rapports dans le même ordre : petit triangle sur grand triangle.',
    badPick: 'Calcule les deux rapports, puis compare-les.',
    more: 'Deux problèmes de plus : la figure en papillon et la réciproque',
  },
  pythagore: {
    code: 'trigonometrie',
    test: 'pythagore',
    name: 'Le théorème de Pythagore',
    does: 'Découpe deux carrés pour en remplir un grand.',
    lead: 'Découpe deux carrés et remplis le grand : l’égalité se fait sous tes doigts.',
    poster: 'Un triangle rectangle et les carrés construits sur ses trois côtés, à découper.',
    sortLink: 'Théorème ou réciproque ?',
    rule: {
      when: r`Si le triangle $ABC$ est rectangle en $A$, alors :`,
      tex: [r`BC^2 = AB^2 + AC^2`],
      why: 'Le carré du plus grand côté, l’hypoténuse, est seul de son côté de l’égalité. Réciproque : si l’égalité est vraie, le triangle est rectangle.',
      figure: right(4, 3, []),
    },
    sortTitle: 'Théorème, réciproque ou contraposée ?',
    names: ['Le théorème', 'La réciproque', 'La contraposée'],
    sort: [
      {
        figure: right(8, 6, ['8 cm', '6 cm', '?']),
        right: 0,
        text: 'Le triangle est rectangle. On cherche son troisième côté.',
        why: 'On sait que le triangle est rectangle et on calcule une longueur : c’est le théorème.',
      },
      {
        figure: right(8, 6, ['8 cm', '6 cm', '10 cm'], { rights: [] }),
        right: 1,
        text: '100 = 64 + 36. On veut prouver que le triangle est rectangle.',
        why: 'L’égalité est vraie et on en déduit l’angle droit : c’est la réciproque.',
      },
      {
        figure: {
          points: { A: [0, 0], B: [8, 0], C: [0.5, 4.975] },
          sides: [
            ['A', 'B', '8 cm'],
            ['A', 'C', '5 cm'],
            ['B', 'C', '9 cm'],
          ],
        },
        right: 2,
        text: '81 n’est pas égal à 64 + 25. On veut prouver que le triangle n’est pas rectangle.',
        why: 'L’égalité est fausse, donc il n’y a pas d’angle droit : c’est la contraposée.',
      },
      {
        figure: {
          points: { A: [0, 0], B: [9, 0], C: [9, 5], D: [0, 5] },
          sides: [
            ['A', 'B', '9 m'],
            ['B', 'C', '5 m'],
            ['C', 'D'],
            ['D', 'A'],
            ['A', 'C', '?'],
          ],
          shift: { AC: [-14, -14] },
        },
        right: 0,
        text: 'Un rectangle. On cherche la longueur de sa diagonale.',
        why: 'Un rectangle a des angles droits : la diagonale est une hypoténuse, on la calcule avec le théorème.',
      },
      {
        figure: right(8, 6, ['80 cm', '60 cm', '100 cm'], { rights: [] }),
        right: 1,
        text: 'Un maçon mesure 60 cm, 80 cm et 100 cm. Il veut savoir si son mur est bien droit.',
        why: 'Il part des trois longueurs pour conclure sur l’angle : c’est la réciproque.',
      },
    ],
    sortNo: 'Pas celui-là. Que sait-on au départ : l’angle droit, ou les trois longueurs ?',
    sortEnd:
      'On connaît l’angle droit : le théorème. On connaît les trois côtés : la réciproque si l’égalité est vraie, la contraposée si elle est fausse.',
    exercises: [
      {
        level: 'Pour commencer',
        text: r`Le triangle $ABC$ est rectangle en $A$, $AB = 8$ cm et $AC = 6$ cm. Calculer $BC$.`,
        figure: right(8, 6, ['8 cm', '6 cm', '?']),
        answer: { num: 10 },
        after: 'cm',
        lines: [
          r`Le triangle $ABC$ est rectangle en $A$. D’après le théorème de Pythagore, $BC^2 = AB^2 + AC^2$.`,
          r`$BC^2 = 64 + 36 = 100$, donc $BC = 10$ cm.`,
        ],
      },
      {
        level: 'Un côté de l’angle droit',
        text: r`Le triangle $ABC$ est rectangle en $A$, $BC = 17$ cm et $AB = 15$ cm. Calculer $AC$.`,
        figure: right(15, 8, ['15 cm', '?', '17 cm']),
        answer: { num: 8 },
        after: 'cm',
        lines: [
          r`D’après le théorème de Pythagore, $BC^2 = AB^2 + AC^2$, soit $17^2 = 15^2 + AC^2$.`,
          r`$AC^2 = 289 - 225 = 64$, donc $AC = 8$ cm.`,
        ],
      },
      {
        level: 'Avec la calculatrice',
        text: r`Le triangle $ABC$ est rectangle en $A$, $AB = 7$ cm et $AC = 4$ cm. Calculer $BC$, arrondie au dixième.`,
        figure: right(7, 4, ['7 cm', '4 cm', '?']),
        answer: { num: 8.1 },
        after: 'cm',
        lines: [
          r`D’après le théorème de Pythagore, $BC^2 = 7^2 + 4^2 = 49 + 16 = 65$.`,
          r`La valeur exacte est $BC = \sqrt{65}$ cm, soit environ 8,1 cm.`,
        ],
      },
      {
        level: 'La réciproque',
        text: r`Les côtés d’un triangle $ABC$ mesurent $AB = 12$ cm, $AC = 9$ cm et $BC = 15$ cm. Est-il rectangle ?`,
        figure: right(12, 9, ['12 cm', '9 cm', '15 cm'], { rights: [] }),
        answer: { pick: ['Oui', 'Non'], ok: 0 },
        lines: [
          r`Le plus grand côté est $[BC]$ : $BC^2 = 225$ et $AB^2 + AC^2 = 144 + 81 = 225$.`,
          r`$BC^2 = AB^2 + AC^2$ : d’après la réciproque du théorème de Pythagore, $ABC$ est rectangle en $A$.`,
        ],
      },
      {
        level: 'Un problème',
        text: 'Une porte mesure 2 m de haut et 0,9 m de large. Un panneau carré de 2,15 m de côté, très mince, peut-il passer par cette porte en le penchant ?',
        figure: {
          points: { A: [0, 0], B: [0.9, 0], C: [0.9, 2], D: [0, 2] },
          sides: [
            ['A', 'B', '0,9 m'],
            ['B', 'C', '2 m'],
            ['C', 'D'],
            ['D', 'A'],
            ['A', 'C', '?'],
          ],
          shift: { AC: [-22, -4] },
          hidden: 'ABCD',
        },
        answer: { pick: ['Oui', 'Non'], ok: 0 },
        lines: [
          r`La diagonale $d$ de la porte est l’hypoténuse d’un triangle rectangle. D’après le théorème de Pythagore, $d^2 = 2^2 + 0{,}9^2 = 4{,}81$.`,
          r`$d = \sqrt{4{,}81} \approx 2{,}19$ m.`,
          r`$2{,}19 > 2{,}15$ : le panneau passe, en diagonale.`,
        ],
      },
      {
        level: 'Comme au brevet',
        text: 'Un parc rectangulaire mesure 400 m sur 300 m. Pour aller d’un coin au coin opposé, Sami suit deux côtés ; Jade traverse en diagonale. Combien de mètres Jade fait-elle de moins ?',
        figure: {
          points: { A: [0, 0], B: [4, 0], C: [4, 3], D: [0, 3] },
          sides: [
            ['A', 'B', '400 m'],
            ['B', 'C', '300 m'],
            ['C', 'D'],
            ['D', 'A'],
            ['A', 'C', '?'],
          ],
          shift: { AC: [-14, -12] },
        },
        answer: { num: 200 },
        after: 'm',
        lines: [
          r`Sami parcourt $400 + 300 = 700$ m.`,
          r`Le triangle $ABC$ est rectangle en $B$. D’après le théorème de Pythagore, $AC^2 = 400^2 + 300^2 = 250\,000$, donc $AC = 500$ m.`,
          r`$700 - 500 = 200$ : Jade fait 200 m de moins.`,
        ],
      },
    ],
    bad: 'Pas encore. Cherche l’hypoténuse : son carré est seul de son côté de l’égalité. Pense aussi à la racine carrée.',
    badPick: 'Calcule les carrés, puis compare.',
    more: 'Deux problèmes de plus, avec la trigonométrie',
  },
  trigonometrie: {
    code: 'trigonometrie',
    test: 'trigonometrie',
    name: 'La trigonométrie',
    does: 'Fais voler un cerf-volant et lis sa hauteur.',
    lead: 'Un cerf-volant, un fil, un angle : fais-le voler, et tu sauras d’où viennent le sinus, le cosinus et la tangente.',
    poster:
      'Zéro tient le fil d’un cerf-volant au-dessus d’une plage ; le fil, la hauteur et le sable forment un triangle rectangle.',
    sortLink: 'Sinus, cosinus ou tangente ?',
    rule: {
      when: r`Dans un triangle $ABC$ rectangle en $A$, pour l’angle $\widehat{ABC}$ :`,
      tex: [
        r`\cos(\widehat{ABC}) = \dfrac{\text{adjacent}}{\text{hypoténuse}} = \dfrac{AB}{BC}`,
        r`\sin(\widehat{ABC}) = \dfrac{\text{opposé}}{\text{hypoténuse}} = \dfrac{AC}{BC}`,
        r`\tan(\widehat{ABC}) = \dfrac{\text{opposé}}{\text{adjacent}} = \dfrac{AC}{AB}`,
      ],
      why: 'Ces quotients dépendent seulement de l’angle, pas de la taille du triangle. Un moyen de s’en souvenir : CAH, SOH, TOA.',
      figure: slope(37, ['adjacent', 'opposé', 'hypoténuse'], ''),
    },
    sortTitle: 'Cosinus, sinus ou tangente ?',
    names: ['Cosinus', 'Sinus', 'Tangente'],
    sort: [
      {
        figure: slope(40, ['?', '', '9 cm']),
        right: 0,
        text: 'On connaît l’hypoténuse. On cherche le côté adjacent à l’angle.',
        why: 'Adjacent et hypoténuse : c’est le cosinus.',
      },
      {
        figure: slope(50, ['', '?', '7 cm']),
        right: 1,
        text: 'Voici une hypoténuse et le côté qui est en face de l’angle.',
        why: 'Le côté en face de l’angle est le côté opposé. Opposé et hypoténuse : c’est le sinus.',
      },
      {
        figure: slope(35, ['6 cm', '?', '']),
        right: 2,
        text: 'L’hypoténuse n’est ni connue, ni demandée.',
        why: 'Il reste le côté opposé et le côté adjacent : c’est la tangente.',
      },
      {
        figure: slope(30, ['', '4 cm', '?']),
        right: 1,
        text: 'On cherche l’hypoténuse.',
        why: 'On connaît le côté opposé et on cherche l’hypoténuse : c’est le sinus.',
      },
      {
        figure: slope(42, ['5 cm', '', '7 cm'], '?'),
        right: 0,
        text: 'On connaît deux côtés. On cherche l’angle.',
        why: 'On connaît le côté adjacent et l’hypoténuse : c’est le cosinus.',
      },
    ],
    sortNo: 'Pas celui-là. Place-toi sur l’angle : quel côté est en face, quel côté le touche, où est l’hypoténuse ?',
    sortEnd: 'Adjacent et hypoténuse : cosinus. Opposé et hypoténuse : sinus. Opposé et adjacent : tangente.',
    exercises: [
      {
        level: 'Pour commencer',
        text: r`Le triangle $ABC$ est rectangle en $A$, $BC = 8$ cm et $\widehat{ABC} = 60°$. Calculer $AB$.`,
        figure: slope(60, ['?', '', '8 cm']),
        answer: { num: 4 },
        after: 'cm',
        lines: [
          r`Dans le triangle $ABC$ rectangle en $A$, $\cos(\widehat{ABC}) = \dfrac{AB}{BC}$.`,
          r`$\cos(60°) = \dfrac{AB}{8}$, donc $AB = 8 \times \cos(60°) = 8 \times 0{,}5 = 4$ cm.`,
        ],
      },
      {
        level: 'Avec la calculatrice',
        text: r`Le triangle $ABC$ est rectangle en $A$, $BC = 12$ cm et $\widehat{ABC} = 35°$. Calculer $AC$, arrondie au dixième.`,
        figure: slope(35, ['', '?', '12 cm']),
        answer: { num: 6.9 },
        after: 'cm',
        lines: [
          r`Dans le triangle $ABC$ rectangle en $A$, $\sin(\widehat{ABC}) = \dfrac{AC}{BC}$.`,
          r`$\sin(35°) = \dfrac{AC}{12}$, donc $AC = 12 \times \sin(35°) \approx 6{,}9$ cm.`,
        ],
      },
      {
        level: 'Sans l’hypoténuse',
        text: r`Le triangle $ABC$ est rectangle en $A$, $AB = 7$ cm et $\widehat{ABC} = 42°$. Calculer $AC$, arrondie au dixième.`,
        figure: slope(42, ['7 cm', '?', '']),
        answer: { num: 6.3 },
        after: 'cm',
        lines: [
          r`Dans le triangle $ABC$ rectangle en $A$, $\tan(\widehat{ABC}) = \dfrac{AC}{AB}$.`,
          r`$\tan(42°) = \dfrac{AC}{7}$, donc $AC = 7 \times \tan(42°) \approx 6{,}3$ cm.`,
        ],
      },
      {
        level: 'Trouver un angle',
        text: r`Le triangle $ABC$ est rectangle en $A$, $AB = 5$ cm et $BC = 8$ cm. Calculer $\widehat{ABC}$, arrondi au degré.`,
        figure: slope(51, ['5 cm', '', '8 cm'], '?'),
        answer: { num: 51 },
        after: 'degrés',
        lines: [
          r`Dans le triangle $ABC$ rectangle en $A$, $\cos(\widehat{ABC}) = \dfrac{AB}{BC} = \dfrac{5}{8}$.`,
          r`Avec la touche $\cos^{-1}$ (ou Arccos) de la calculatrice, $\widehat{ABC} \approx 51°$.`,
        ],
      },
      {
        level: 'Un problème',
        text: 'Un appareil est posé au sol, à 30 m du pied d’une tour. Il voit le sommet de la tour sous un angle de 25° avec le sol. Quelle est la hauteur de la tour, arrondie au mètre ?',
        figure: slope(25, ['30 m', '?', '']),
        answer: { num: 14 },
        after: 'm',
        lines: [
          'La tour est perpendiculaire au sol : le triangle est rectangle au pied de la tour.',
          r`On connaît le côté adjacent, on cherche le côté opposé : $\tan(25°) = \dfrac{h}{30}$.`,
          r`$h = 30 \times \tan(25°) \approx 14$ m.`,
        ],
      },
      {
        level: 'Comme au brevet',
        text: 'Une rampe doit monter de 0,6 m en faisant un angle de 5° avec le sol. Quelle est la longueur de la rampe, arrondie au dixième de mètre ?',
        figure: slope(16, ['', '0,6 m', '?'], '5°'),
        answer: { num: 6.9 },
        after: 'm',
        lines: [
          r`Dans le triangle rectangle, $\sin(5°) = \dfrac{0{,}6}{L}$ : 0,6 m est le côté opposé, la rampe est l’hypoténuse.`,
          r`$L = \dfrac{0{,}6}{\sin(5°)} \approx 6{,}9$ m.`,
        ],
      },
    ],
    bad: 'Pas encore. Nomme les deux côtés par rapport à l’angle, puis vérifie que ta calculatrice est en degrés.',
    badPick: 'Regarde encore la figure.',
    more: 'Deux problèmes de plus, corrigés',
  },
  litteral: {
    code: 'developper-et-factoriser',
    test: 'developper-et-factoriser',
    name: 'Le calcul littéral',
    does: 'Agrandis un terrain, puis découpe-le.',
    lead: 'Agrandis un terrain, découpe-en un coin, recolle le morceau : développer et factoriser, ce sont deux façons de mesurer la même aire.',
    poster: 'Un terrain carré agrandi sur deux côtés : quatre parcelles de couleurs différentes, vues du ciel.',
    sortLink: 'Développer ou factoriser ?',
    rule: {
      when: 'Développer, c’est écrire une somme. Factoriser, c’est écrire un produit.',
      tex: [r`(a + b)(c + d) = ac + ad + bc + bd`, r`a^2 - b^2 = (a - b)(a + b)`],
      why: 'De gauche à droite, la première égalité développe et la deuxième factorise. Les deux écritures donnent toujours le même nombre : essaie avec une valeur pour te vérifier.',
      figure: {
        kind: 'area',
        cols: [
          ['a', 5],
          ['b', 2.4],
        ],
        rows: [
          ['c', 3.2],
          ['d', 1.8],
        ],
        cells: [
          ['ac', 'bc'],
          ['ad', 'bd'],
        ],
      },
    },
    sortTitle: 'Développer, factoriser ou réduire ?',
    names: ['Développer', 'Factoriser', 'Réduire'],
    sort: [
      {
        tex: r`(x + 2)(x + 5)`,
        right: 0,
        text: 'On veut une somme, sans parenthèses.',
        why: 'On part d’un produit et on veut une somme : on développe.',
      },
      {
        tex: r`x^2 - 9 = 0`,
        right: 1,
        text: 'On veut résoudre cette équation.',
        why: 'Avec un produit nul, on sait conclure : on factorise d’abord.',
      },
      {
        tex: r`5x + 3 - 2x + 7`,
        right: 2,
        text: 'On veut l’écriture la plus courte.',
        why: r`Il n’y a ni produit, ni facteur commun à chercher : on regroupe les termes, on réduit.`,
      },
      {
        tex: r`102 \times 98 = (100 + 2)(100 - 2)`,
        right: 0,
        text: 'On veut calculer ce produit de tête.',
        why: 'On passe du produit à une différence facile à calculer : on développe.',
      },
      {
        tex: r`6x + 9`,
        right: 1,
        text: 'On veut montrer que le résultat est un multiple de 3, pour tout entier.',
        why: 'On veut écrire 3 × … : on factorise.',
      },
    ],
    sortNo: 'Pas celui-là. Que veut-on obtenir à la fin : une somme, un produit, ou la même somme en plus court ?',
    sortEnd: 'Vers une somme : développer. Vers un produit : factoriser. Regrouper les termes : réduire.',
    exercises: [
      {
        level: 'Pour commencer',
        text: r`Développer et réduire $3(2x + 5) - 4x$.`,
        answer: { expr: '2x+15' },
        lines: [r`$3(2x + 5) - 4x = 6x + 15 - 4x = 2x + 15$.`],
      },
      {
        level: 'Double distributivité',
        text: r`Développer et réduire $(x + 3)(x + 8)$.`,
        figure: {
          kind: 'area',
          cols: [
            ['x', 4.4],
            ['8', 3],
          ],
          rows: [
            ['x', 4.4],
            ['3', 1.5],
          ],
          cells: [
            ['x²', '?'],
            ['?', '24'],
          ],
        },
        answer: { expr: 'x^2+11x+24' },
        lines: [r`$(x + 3)(x + 8) = x^2 + 8x + 3x + 24 = x^2 + 11x + 24$.`],
      },
      {
        level: 'Avec un signe moins',
        text: r`Développer et réduire $(2x - 1)(x + 4)$.`,
        answer: { expr: '2x^2+7x-4' },
        lines: [r`$(2x - 1)(x + 4) = 2x^2 + 8x - x - 4 = 2x^2 + 7x - 4$.`],
      },
      {
        level: 'Factoriser',
        text: r`Quelle est la forme factorisée de $x^2 - 25$ ?`,
        answer: { pick: ['(x − 5)(x + 5)', '(x − 5)²', 'x(x − 25)'], ok: 0 },
        lines: [
          r`$25 = 5^2$ : on reconnaît $a^2 - b^2 = (a - b)(a + b)$, avec $a = x$ et $b = 5$.`,
          r`$x^2 - 25 = (x - 5)(x + 5)$.`,
        ],
      },
      {
        level: 'De tête',
        text: r`Calculer $103 \times 97$ sans poser la multiplication.`,
        answer: { num: 9991 },
        lines: [r`$103 \times 97 = (100 + 3)(100 - 3) = 100^2 - 3^2$.`, r`$10\,000 - 9 = 9\,991$.`],
      },
      {
        level: 'Comme au brevet',
        text: r`Programme de calcul : choisir un nombre $x$, le multiplier par $x + 6$, puis ajouter 9. On admet que le résultat est égal à $(x + 3)^2$. Quel nombre positif faut-il choisir pour obtenir 100 ?`,
        answer: { num: 7 },
        lines: [
          r`On résout $(x + 3)^2 = 100$.`,
          r`$x + 3 = 10$ ou $x + 3 = -10$, donc $x = 7$ ou $x = -13$.`,
          r`Le nombre positif est 7. Vérification : $7 \times 13 + 9 = 91 + 9 = 100$.`,
        ],
      },
    ],
    bad: 'Pas encore. Vérifie chaque signe. Si tu as développé ou factorisé, remplace la lettre par 1 dans les deux écritures : elles doivent donner le même nombre.',
    badPick: 'Développe chaque réponse : laquelle redonne l’expression de départ ?',
    more: 'Deux problèmes de plus, corrigés',
  },
  affine: {
    code: 'fonctions-lineaires-et-affines',
    test: 'fonctions-lineaires-et-affines',
    name: 'La fonction affine',
    does: 'Remplis une cuve et vois naître la droite.',
    lead: 'Remplis une cuve et regarde la droite se dessiner. Le niveau de départ, le débit : voilà les deux nombres d’une fonction affine.',
    poster: 'Une cuve qui se remplit, et à côté la droite qui donne la hauteur de l’eau en fonction du temps.',
    sortLink: 'Linéaire ou affine ?',
    rule: {
      when: 'Une fonction affine s’écrit :',
      tex: [r`f(x) = ax + b`],
      why: r`$b$ est l’ordonnée à l’origine : la valeur pour $x = 0$. $a$ est le coefficient directeur : ce qu’on gagne quand $x$ augmente de 1. Si $b = 0$, la fonction est linéaire et sa droite passe par l’origine.`,
      figure: {
        kind: 'graph',
        x: [0, 6],
        y: [0, 6],
        line: [
          [0, 2],
          [5, 5.75],
        ],
        dots: [
          [0, 2, 'b'],
          [4, 5],
        ],
      },
    },
    sortTitle: 'Linéaire, affine, ou ni l’un ni l’autre ?',
    names: ['Linéaire', 'Affine, pas linéaire', 'Ni l’un ni l’autre'],
    sort: [
      {
        tex: r`f(x) = 5x`,
        right: 0,
        text: 'L’expression est donnée.',
        why: r`Elle est de la forme $ax$ : la fonction est linéaire.`,
      },
      {
        tex: r`f(x) = 4 - x`,
        right: 1,
        text: 'Attention à l’ordre des termes.',
        why: r`$4 - x = -1x + 4$ : elle est de la forme $ax + b$, avec $b = 4$.`,
      },
      {
        tex: r`f(x) = x^2`,
        right: 2,
        text: 'L’aire d’un carré en fonction de son côté.',
        why: 'Le carré de la variable n’entre pas dans la forme $ax + b$ : sa courbe n’est pas une droite.',
      },
      {
        figure: {
          kind: 'graph',
          x: [0, 6],
          y: [0, 5],
          line: [
            [0, 1],
            [6, 4],
          ],
        },
        right: 1,
        text: 'La représentation graphique est donnée.',
        why: 'C’est une droite, mais elle ne passe pas par l’origine : affine, pas linéaire.',
      },
      {
        tex: r`1\text{ kg} : 2{,}50\text{ €}`,
        right: 0,
        text: 'Le prix des pommes en fonction de la masse, au marché.',
        why: 'Le prix est proportionnel à la masse : la fonction est linéaire.',
      },
    ],
    sortNo: 'Pas celle-là. Que vaut la fonction pour zéro ? Sa courbe est-elle une droite ?',
    sortEnd: r`Une droite qui passe par l’origine : linéaire. Une autre droite : affine. Pas une droite : ni l’un ni l’autre.`,
    exercises: [
      {
        level: 'Pour commencer',
        text: r`On considère la fonction $f$ définie par $f(x) = 4x - 3$. Calculer l’image de 5.`,
        answer: { num: 17 },
        lines: [r`$f(5) = 4 \times 5 - 3 = 17$. L’image de 5 par $f$ est 17.`],
      },
      {
        level: 'Un antécédent',
        text: r`On considère la fonction $g$ définie par $g(x) = 2x + 7$. Déterminer l’antécédent de 19.`,
        answer: { num: 6 },
        lines: [r`On résout $2x + 7 = 19$ : $2x = 12$, donc $x = 6$.`, r`L’antécédent de 19 par $g$ est 6.`],
      },
      {
        level: 'Trouver une fonction linéaire',
        text: r`La fonction $h$ est linéaire et $h(4) = 10$. Quel est son coefficient ?`,
        answer: { num: 2.5 },
        before: '$a =$',
        lines: [r`$h$ est linéaire, donc $h(x) = ax$.`, r`$h(4) = 10$ donne $4a = 10$, donc $a = 2{,}5$.`],
      },
      {
        level: 'Lire une droite',
        text: 'Voici la droite qui représente une fonction affine. Quel est son coefficient directeur ?',
        figure: {
          kind: 'graph',
          x: [0, 5],
          y: [0, 8],
          line: [
            [0, 1],
            [3.5, 8],
          ],
          dots: [
            [0, 1],
            [3, 7],
          ],
        },
        answer: { num: 2 },
        before: '$a =$',
        lines: [
          r`Quand on avance de 3, la droite monte de $7 - 1 = 6$.`,
          r`Le coefficient directeur est $a = \dfrac{6}{3} = 2$.`,
        ],
      },
      {
        level: 'Un pourcentage',
        text: 'Un abonnement coûte 45 €. Son prix augmente de 20 %. Quel est le nouveau prix ?',
        answer: { num: 54 },
        after: '€',
        lines: [
          r`Augmenter de 20 %, c’est multiplier par $1 + \dfrac{20}{100} = 1{,}2$ : c’est une fonction linéaire.`,
          r`$45 \times 1{,}2 = 54$. Le nouveau prix est 54 €.`,
        ],
      },
      {
        level: 'Comme au brevet',
        text: 'Au cinéma, une place coûte 8 €. Avec une carte à 21 €, chaque place coûte 5 €. Pour combien de séances les deux tarifs sont-ils égaux ?',
        answer: { num: 7 },
        after: 'séances',
        lines: [
          r`Pour $x$ séances, on paie $8x$ € sans la carte et $5x + 21$ € avec la carte.`,
          r`$8x = 5x + 21$ donne $3x = 21$, donc $x = 7$.`,
          r`Pour 7 séances, les deux tarifs coûtent 56 €. Au-delà, la carte est plus avantageuse.`,
        ],
      },
    ],
    bad: 'Pas encore. Relis la question : cherches-tu une image, un antécédent, ou le coefficient ? Puis refais le calcul.',
    badPick: 'Regarde encore la droite.',
    more: 'Deux problèmes de plus, corrigés',
  },
};
