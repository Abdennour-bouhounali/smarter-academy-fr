/**
 * THE TWO REFERENCE PAPERS published by the ministry for the 2027 exam (Éduscol), in the shape of a mock exam so that they are
 * sat the same way. The STATEMENTS are the ministry's, word for word, and the figures are cut from its file
 * (`public/pdf/officiel/`): never change them. Its notes for teachers (in blue) stay in the PDF; its competences are `skills`.
 * Ours: the titles (`title`, shown in the corrections only), the answers, the corrections, `trap` (where the marks are easily
 * lost), and the points inside an exercise or part 1: the ministry gives 6 points, then 4 an exercise, then 2.
 */
import { WRITING } from './shape.js';

const r = String.raw;
export const EDUSCOL = 'https://eduscol.education.gouv.fr/5607/les-epreuves-du-dnb';

/** A figure of the ministry's file: `[name, width, height, what it shows]`. */
const picture = (...pictures) => ({
  kind: 'picture',
  pictures: pictures.map(([name, width, height, alt]) => ({ src: `/pdf/officiel/${name}.webp`, width, height, alt })),
});
const sum = (list) => list.reduce((a, b) => a + b, 0);
/** A question of part 2: a line is half a point, or `[line, points]`. */
const ask = (n, text, skills, lines, more) => ({
  n,
  text,
  skills,
  lines: lines.map((l) => (Array.isArray(l) ? l : [l, 0.5])),
  ...more,
});
const exercise = (title, questions, more) => ({
  title,
  untitled: true,
  questions,
  points: sum(questions.flatMap((q) => q.lines.map(([, points]) => points))),
  ...more,
});

export const REFERENCES = [
  {
    number: 1,
    auto: [
      {
        points: 0.5,
        chapter: 'multiples-et-diviseurs',
        text: r`Calculer $A = \dfrac{3}{5} - \dfrac{1}{4}$. Donner le résultat sous forme de fraction irréductible.`,
        answer: { frac: [7, 20] },
        solution: r`$\dfrac{3}{5} - \dfrac{1}{4} = \dfrac{12}{20} - \dfrac{5}{20} = \dfrac{7}{20}$`,
      },
      {
        points: 0.5,
        chapter: 'puissances-et-racines',
        text: r`Calculer $B = 3{,}1 \times 10^2 - 5 \times 10 + 2{,}1 \times 10^{-1}$`,
        answer: { num: 260.21 },
        solution: r`$B = 310 - 50 + 0{,}21 = 260{,}21$`,
      },
      {
        points: 1,
        chapter: 'puissances-et-racines',
        text: r`Calculer $\left(5 + 2\sqrt{3}\right)\left(5 - 2\sqrt{3}\right)$.`,
        answer: { num: 13 },
        solution: r`On reconnaît $(a + b)(a - b) = a^2 - b^2$ : $5^2 - (2\sqrt{3})^2 = 25 - 4 \times 3 = 13$.`,
      },
      {
        points: 0.5,
        chapter: 'multiples-et-diviseurs',
        text: r`Classer par ordre croissant les nombres suivants : $1{,}25$ ; $1 + \dfrac{3}{100}$ ; $1{,}3$ ; $\dfrac{7}{4}$`,
        answer: { order: [1.03, 1.25, 1.3, 1.75] },
        solution: r`$1 + \dfrac{3}{100} = 1{,}03$ et $\dfrac{7}{4} = 1{,}75$, donc $1 + \dfrac{3}{100} < 1{,}25 < 1{,}3 < \dfrac{7}{4}$.`,
      },
      {
        points: 0.5,
        chapter: 'resoudre-des-equations',
        text: r`Déterminer la solution de l’équation : $3x - 2 = 25$`,
        answer: { num: 9 },
        before: '$x =$',
        solution: r`$3x = 27$, donc $x = 9$.`,
      },
      {
        points: 0.5,
        chapter: 'developper-et-factoriser',
        text: r`Réduire l’expression : $3a - 1 - 4(2a + 3)$`,
        answer: { expr: '-5a-13', letter: 'a' },
        solution: r`$3a - 1 - 8a - 12 = -5a - 13$. Le signe « moins » agit sur les deux termes de la parenthèse.`,
      },
      {
        points: 1,
        chapter: 'rotations-et-homotheties',
        text: r`La figure ci-contre est composée de l’assemblage de 16 triangles rectangles isocèles superposables. Par la translation qui transforme le point $E$ en $B$, quel triangle est l’image du triangle $AMH$ ?`,
        figure: picture([
          'n1-question-7',
          467,
          465,
          'Un carré ABCD posé sur un sommet, de centre M, partagé en 16 triangles ; E, F, G, H sont les milieux de ses côtés',
        ]),
        answer: { name: 'EFM' },
        solution: r`$A$ va en $E$, $M$ va en $F$ et $H$ va en $M$ : l’image du triangle $AMH$ est le triangle $EFM$.`,
      },
      {
        points: 1,
        chapter: 'thales-et-triangles-semblables',
        text: r`Sur la figure ci-contre, dans le triangle $AED$, le point $B$ appartient au segment $[AE]$, le point $C$ appartient au segment $[AD]$, les droites $(DE)$ et $(CB)$ sont parallèles. Déterminer la longueur $AE$.`,
        figure: picture([
          'n1-question-8',
          692,
          380,
          'Le triangle AED, avec B sur [AE] et C sur [AD] : AB = 6 cm, CB = 3 cm, DE = 15 cm',
        ]),
        answer: { num: 30 },
        before: '$AE =$',
        after: 'cm',
        solution: r`$(DE)$ et $(CB)$ sont parallèles : d’après le théorème de Thalès, $\dfrac{AB}{AE} = \dfrac{CB}{DE}$. $DE = 5 \times CB$, donc $AE = 5 \times 6 = 30$ cm.`,
      },
      {
        points: 0.5,
        chapter: 'fonctions-lineaires-et-affines',
        text: 'Un objet coûte 15 euros. Quel sera son prix après une augmentation de 20 % ?',
        answer: { num: 18 },
        after: '€',
        solution: r`$15 \times 1{,}2 = 18$ €.`,
      },
    ],
    exercises: [
      exercise(
        'Les salaires d’une entreprise',
        [
          ask('1.', 'Comparer le salaire moyen des hommes et celui des femmes.', 'Calculer, communiquer', [
            r`La somme des salaires des 10 femmes est 19 830 €. Leur salaire moyen est $19\,830 \div 10 = 1\,983$ €.`,
            r`$2\,076 - 1\,983 = 93$ : en moyenne, les hommes gagnent 93 € de plus que les femmes par mois.`,
          ]),
          ask(
            '2.',
            'Le plus bas salaire de l’entreprise est 1480 €. Quel est le montant du salaire le plus élevé ? **Présenter la démarche avec un vocabulaire mathématique adapté et des phrases claires et précises.**',
            'Chercher, communiquer',
            [
              'Le plus bas salaire des femmes est 1 500 €. Le salaire de 1 480 €, le plus bas de l’entreprise, est donc celui d’un homme.',
              [
                r`L’étendue d’une série est la différence entre sa plus grande et sa plus petite valeur. Le salaire le plus élevé des hommes est donc $1\,480 + 2\,400 = 3\,880$ €.`,
                1,
              ],
              'Le salaire le plus élevé des femmes est 3 500 €. Comme 3 880 > 3 500, le salaire le plus élevé de l’entreprise est 3 880 €.',
            ],
            {
              trap: 'Il faut dire pourquoi 1 480 € est le salaire d’un homme, et comparer à la fin avec le plus haut salaire des femmes.',
            },
          ),
          ask(
            '3.',
            'Dans cette entreprise combien de personnes gagnent plus de 2200 € ?',
            'Raisonner, communiquer',
            [
              'La médiane des 20 salaires des hommes est 2 200 €, et ces salaires sont tous différents : la moitié des hommes, donc 10, gagnent plus de 2 200 €.',
              r`Deux femmes gagnent plus de 2 200 € (3 000 € et 3 500 €). En tout : $10 + 2 = 12$ personnes.`,
            ],
            { trap: 'La moitié des hommes, c’est parce que les salaires sont tous différents : le dire.' },
          ),
        ],
        {
          chapter: 'statistiques-et-probabilites',
          domain: 'Organisation et gestion de données',
          intro: [
            'On souhaite étudier et comparer les salaires mensuels dans une entreprise afin de déterminer si les rémunérations sont similaires entre femmes et hommes.',
            'Les informations suivantes concernent les salaires mensuels des hommes et des femmes de cette entreprise :',
            {
              box: 'Salaires des 10 femmes :',
              lines: ['1500 € ; 1530 € ; 1550 € ; 1600 € ; 1650 € ;', '1700 € ; 1800 € ; 2000 € ; 3000 € ; 3500 €'],
            },
            {
              box: 'Salaires des hommes :',
              lines: [
                'Effectif total : 20',
                'Moyenne : 2076 €',
                'Étendue : 2400 €',
                'Médiane : 2200 €',
                'Les salaires des hommes sont tous différents.',
              ],
            },
          ],
        },
      ),
      exercise(
        'Les tarifs du bateau',
        [
          ask(
            '1.',
            r`Donner par lecture graphique les coordonnées du point $A$ (aucune justification n’est attendue).`,
            'Représenter',
            [r`$A$ a pour coordonnées $(7\,;\,210)$.`],
            { trap: 'Sur l’axe vertical, les nombres vont de 20 en 20, mais un grand carreau vaut 10.' },
          ),
          ask(
            '2.',
            r`Parmi les deux représentations graphiques, laquelle représente la fonction $g$ ? **Détailler la justification.**`,
            'Représenter, communiquer',
            [
              r`$g$ est une fonction affine : sa représentation graphique est une droite. $C_2$ n’est pas une droite, donc $g$ est représentée par $C_1$.${'\n'}On vérifie : $g(0) = 60$, et $C_1$ passe par le point $(0\,;\,60)$.`,
            ],
          ),
          ask(
            '3.',
            r`a. Déterminer graphiquement l’image de 12 par la fonction $g$.${'\n'}b. Vérifier la réponse par un calcul.`,
            'Représenter, calculer',
            [
              r`a. Sur $C_1$, le point d’abscisse 12 a pour ordonnée 180 : l’image de 12 est 180.`,
              r`b. $g(12) = 10 \times 12 + 60 = 180$.`,
            ],
            { chapter: 'la-notion-de-fonction' },
          ),
          ask(
            '4.',
            r`Quel est l’antécédent de 150 par la fonction $g$ ?`,
            'Représenter',
            [r`$10x + 60 = 150$ donne $10x = 90$, donc $x = 9$. L’antécédent de 150 est 9.`],
            { chapter: 'la-notion-de-fonction' },
          ),
          ask(
            '5.',
            r`Les prix à payer en fonction du nombre de voyages, avec deux de ces tarifs, sont représentés par les courbes $C_1$ et $C_2$. Indiquer sur votre copie pour chaque courbe, le tarif associé.`,
            'Modéliser, représenter',
            [
              r`$C_1$ correspond au tarif N : on paie 60 € au départ, puis 10 € par voyage, soit $10x + 60$.${'\n'}$C_2$ correspond au tarif P : le prix augmente de 30 € par voyage jusqu’à $7 \times 30 = 210$ €, puis ne change plus.`,
            ],
            {
              lead: [
                'Une compagnie de transport maritime propose trois tarifs pour des voyages sur un bateau entre une île et la côte :',
                '• Tarif M : on paie 25 euros chaque voyage.',
                '• Tarif N : on paie une carte annuelle de 60 euros à laquelle s’ajoutent 10 euros pour chaque voyage.',
                '• Tarif P : on paie 30 euros par voyage jusqu’au septième voyage effectué dans l’année puis on effectue gratuitement les autres traversées jusqu’à la fin de l’année.',
              ],
            },
          ),
          ask(
            '6.',
            r`Sur le document annexe (à rendre avec la copie) où figurent les courbes $C_1$ et $C_2$, construire la représentation graphique de la fonction $f$ définie par : $f : x \mapsto 25x$ (Aucune justification n’est attendue).`,
            'Représenter',
            [
              r`$f$ est linéaire : c’est une droite qui passe par l’origine. $f(8) = 200$ : on la trace par les points $(0\,;\,0)$ et $(8\,;\,200)$.`,
            ],
            { trap: 'Choisir un deuxième point loin de l’origine : la droite est plus précise.' },
          ),
          ask(
            '7.',
            'Par lecture graphique, déterminer à partir de quel nombre de voyages effectués dans l’année le tarif P devient plus avantageux que les deux autres tarifs.',
            'Chercher, raisonner',
            [
              'Pour 15 voyages, les tarifs N et P coûtent tous les deux 210 €. Au-delà, la courbe du tarif P est en dessous des deux autres.\nLe tarif P devient plus avantageux que les deux autres à partir du 16ᵉ voyage.',
            ],
            { trap: 'À 15 voyages, les deux prix sont égaux : la réponse est donc 16.' },
          ),
        ],
        {
          chapter: 'fonctions-lineaires-et-affines',
          domain: 'Fonctions',
          annex: true,
          intro: [
            r`On donne les représentations graphiques $C_1$ et $C_2$ de deux fonctions. L’une d’entre elles est la représentation graphique d’une fonction affine $g$ définie par : $g(x) = 10x + 60$`,
          ],
          figure: picture([
            'n1-exercice-2',
            1220,
            1325,
            'Graphique du sujet : la droite C₁ part de 60 sur l’axe vertical ; C₂ part de l’origine, monte jusqu’au point A, puis devient horizontale',
          ]),
        },
      ),
      exercise(
        'Un triangle rectangle et le milieu d’un côté',
        [
          ask(
            '1.',
            r`Déterminer la longueur $AC$.`,
            'Représenter, raisonner, calculer',
            [
              r`Les marques de la figure donnent $BM = AB = 4$. $M$ est le milieu de $[BC]$, donc $BC = 8$.`,
              r`Le triangle $ABC$ est rectangle en $A$. D’après le théorème de Pythagore, $BC^2 = AB^2 + AC^2$, donc $AC^2 = 64 - 16 = 48$.${'\n'}$AC = \sqrt{48}$, soit environ $6{,}9$.`,
            ],
            { chapter: 'trigonometrie' },
          ),
          ask(
            '2. a.',
            r`**Énoncer la définition de la hauteur issue du point $A$ dans le triangle $ABM$.**`,
            'Restituer des connaissances, communiquer',
            [
              r`C’est la droite qui passe par le sommet $A$ et qui est perpendiculaire au côté opposé, la droite $(BM)$.`,
            ],
          ),
          ask(
            '2. b.',
            r`On appelle $H$ le pied de la hauteur issue de $A$ dans le triangle $ABM$. Déterminer la longueur $HB$, puis la longueur $CH$.`,
            'Raisonner',
            [
              r`Les marques de la figure donnent $AM = BM = AB$ : le triangle $ABM$ est équilatéral, de côté 4. Dans un triangle équilatéral, la hauteur passe par le milieu du côté opposé : $HB = 4 \div 2 = 2$.${'\n'}$H$ est sur $[BC]$, donc $CH = BC - HB = 8 - 2 = 6$.`,
            ],
          ),
          ask(
            '3.',
            r`On trace la droite parallèle à la droite $(AH)$ passant par $M$ et on appelle $N$ le point d’intersection de cette droite avec la droite $(AC)$. Calculer la longueur $NM$.`,
            'Chercher, raisonner, calculer',
            [
              r`Le triangle $ABH$ est rectangle en $H$ : $AH^2 = 4^2 - 2^2 = 12$, donc $AH = \sqrt{12}$.`,
              r`$(MN)$ et $(AH)$ sont parallèles, $M$ est sur $[CH]$ et $N$ est sur $[CA]$. D’après le théorème de Thalès, $\dfrac{CM}{CH} = \dfrac{NM}{AH}$.${'\n'}$NM = \dfrac{4}{6} \times \sqrt{12} \approx 2{,}3$.`,
            ],
            { trap: r`Garder $\sqrt{12}$ jusqu’au bout, et arrondir une seule fois.` },
          ),
          ask(
            '4.',
            r`Montrer l’égalité des angles $\widehat{ABC}$ et $\widehat{CNM}$. **Détailler la démarche.**`,
            'Chercher, raisonner, communiquer',
            [
              r`$(AH)$ est perpendiculaire à $(BC)$ et $(MN)$ est parallèle à $(AH)$ : $(MN)$ est donc perpendiculaire à $(BC)$. Le triangle $CNM$ est rectangle en $M$.`,
              r`Le triangle $ABC$ est rectangle en $A$. Les deux triangles ont en commun l’angle de sommet $C$.${'\n'}Les angles aigus d’un triangle rectangle ont pour somme 90° : $\widehat{ABC} = 90° - \widehat{ACB}$ et $\widehat{CNM} = 90° - \widehat{ACB}$. Ils sont égaux.`,
            ],
          ),
        ],
        {
          chapter: 'thales-et-triangles-semblables',
          domain: 'Géométrie',
          intro: [
            r`Dans la figure ci-dessous, $ABC$ est un triangle rectangle en $A$ tel que $AB = 4$. $M$ est le milieu du segment $[BC]$.`,
          ],
          figure: picture([
            'n1-exercice-3',
            512,
            795,
            'Le triangle ABC rectangle en A, avec M sur [BC] ; AB, BM, MC et AM portent la même marque',
          ]),
          /** ours: the points H and N placed, for the correction */
          solved: {
            points: { A: [0, 0], B: [4, 0], C: [0, 6.928], M: [2, 3.464], H: [3, 1.732], N: [0, 2.309] },
            sides: [
              ['A', 'B', '4'],
              ['A', 'C'],
              ['B', 'C'],
              ['A', 'M'],
              ['A', 'H'],
              ['N', 'M'],
            ],
            rights: [
              ['A', 'B', 'C'],
              ['H', 'A', 'C'],
            ],
            names: { H: [16, -4], M: [14, -8], N: [-16, 0] },
          },
        },
      ),
    ],
  },
  {
    number: 2,
    auto: [
      {
        points: 0.5,
        chapter: 'multiples-et-diviseurs',
        text: r`Calculer : $A = 2{,}5 - 5{,}5 + 3 \times 4$`,
        answer: { num: 9 },
        solution: r`La multiplication d’abord : $2{,}5 - 5{,}5 + 12 = -3 + 12 = 9$.`,
      },
      {
        points: 0.5,
        chapter: 'puissances-et-racines',
        text: r`Écrire sous la forme d’une puissance de 10 : $B = 100^3 \times 10^{-2}$`,
        answer: { num: 4 },
        before: '$B = 10$ puissance',
        solution: r`$B = (10^2)^3 \times 10^{-2} = 10^6 \times 10^{-2} = 10^4$`,
      },
      {
        points: 0.5,
        chapter: 'puissances-et-racines',
        text: 'Quel est le côté d’un carré d’aire 49 cm² ?',
        answer: { num: 7 },
        after: 'cm',
        solution: r`$\sqrt{49} = 7$ : le côté mesure 7 cm.`,
      },
      {
        points: 0.5,
        chapter: 'multiples-et-diviseurs',
        text: 'Donner un nombre entier à 5 chiffres divisible par 9 et se terminant par 7.',
        answer: { such: { digits: 5, by: 9, end: 7 } },
        solution: r`La somme des chiffres doit être un multiple de 9. Par exemple 10 017 : $1 + 0 + 0 + 1 + 7 = 9$.`,
      },
      {
        points: 1,
        chapter: 'developper-et-factoriser',
        text: r`Factoriser $9x^2 - 25$`,
        answer: { factor: '(3x-5)(3x+5)' },
        solution: r`$9x^2 - 25 = (3x)^2 - 5^2 = (3x - 5)(3x + 5)$`,
      },
      {
        points: 0.5,
        chapter: 'resoudre-des-equations',
        text: r`Déterminer la solution de l’équation : $3x - 2 = 2x + 5$`,
        answer: { num: 7 },
        before: '$x =$',
        solution: r`$3x - 2x = 5 + 2$, donc $x = 7$.`,
      },
      {
        points: 1,
        chapter: 'representer-l-espace',
        text: 'Un cylindre a un rayon de 3 cm et une hauteur de 5 cm. Quelle est la longueur du rectangle qui apparaît dans son patron ?',
        answer: { pi: 6 },
        after: 'cm',
        solution: r`Il fait le tour du disque de base : $2 \times \pi \times 3 = 6\pi$ cm, soit environ 18,8 cm. Sans calculatrice, on laisse $6\pi$.`,
      },
      {
        points: 1,
        chapter: 'rotations-et-homotheties',
        text: r`À partir du pentagone $ABCDE$, on obtient la rosace à droite en construisant les images du pentagone par deux rotations.${'\n'}Pour chacune des deux rotations, préciser le centre et l’angle.`,
        figure: picture([
          'n2-question-8',
          1075,
          460,
          'À gauche, le pentagone ABCDE ; à droite, la rosace : trois pentagones, ABCDE, BCFGH et BHIJA, qui ont B pour sommet commun',
        ]),
        wide: true,
        answer: { turns: { center: 'b', angles: [120, 240] } },
        before: 'Centre et angle :',
        solution: r`Les deux rotations ont pour centre $B$ et pour angle 120°, l’une dans un sens, l’autre dans l’autre sens : les trois pentagones partagent le tour complet en trois angles égaux, $360 \div 3 = 120°$.`,
      },
      {
        points: 0.5,
        chapter: 'programmer-avec-des-blocs',
        text: 'Par quelle valeur doit-on remplacer les pointillés dans le script ci-contre pour obtenir la figure ci-dessous ?',
        figure: picture(
          [
            'n2-question-9-script',
            395,
            970,
            'Script : quand le drapeau est cliqué, aller à x : -200, y : 0, effacer tout, stylo en position d’écriture ; répéter … fois : avancer de 30 pas, tourner à gauche de 90 degrés, avancer de 10 pas, tourner à droite de 90 degrés, avancer de 30 pas, tourner à droite de 90 degrés, avancer de 10 pas, tourner à gauche de 90 degrés',
          ],
          ['n2-question-9-figure', 1240, 80, 'Une ligne en créneaux : 6 paliers bas et 6 paliers hauts, en alternance'],
        ),
        wide: true,
        answer: { num: 6 },
        solution:
          'À chaque passage dans la boucle, le lutin trace un palier bas, puis un palier haut. La figure montre 6 paliers hauts : il faut 6 répétitions.',
      },
    ],
    exercises: [
      exercise(
        'Des boules dans un sac',
        [
          ask('1.', 'Calculer la probabilité que cette boule soit rouge.', 'Modéliser, calculer', [
            r`Le sac contient $10 + 6 + 4 = 20$ boules, qui ont toutes la même probabilité d’être tirées. La probabilité est $\dfrac{10}{20} = \dfrac{1}{2}$.`,
          ]),
          ask(
            '2.',
            'On considère l’événement : « La boule tirée est noire ou jaune ».\n**Proposer deux méthodes pour calculer la probabilité de cet événement, dont l’une passera par l’événement contraire. Pour chaque méthode, expliquer clairement les étapes en utilisant un vocabulaire mathématique précis.**',
            'Chercher, communiquer',
            [
              [
                r`Première méthode, en comptant les issues favorables : il y a $6 + 4 = 10$ boules noires ou jaunes sur 20. La probabilité est $\dfrac{10}{20} = \dfrac{1}{2}$.`,
                1,
              ],
              [
                r`Deuxième méthode, avec l’événement contraire : c’est « La boule tirée est rouge », de probabilité $\dfrac{1}{2}$. La somme des probabilités de deux événements contraires est égale à 1, donc la probabilité cherchée est $1 - \dfrac{1}{2} = \dfrac{1}{2}$.`,
                1,
              ],
            ],
            {
              trap: 'Nommer l’événement contraire avec une phrase, et dire que la somme des deux probabilités est 1.',
            },
          ),
          ask(
            '3.',
            r`On ajoute dans ce sac des boules bleues. Après cet ajout, la probabilité de tirer une boule bleue est de $\dfrac{1}{5}$. Combien de boules bleues ont été ajoutées dans le sac ?`,
            'Raisonner, calculer',
            [
              r`On note $n$ le nombre de boules bleues ajoutées. Le sac contient alors $20 + n$ boules, donc $\dfrac{n}{20 + n} = \dfrac{1}{5}$.`,
              r`$5n = 20 + n$, donc $4n = 20$ et $n = 5$.`,
              r`On a ajouté 5 boules bleues. Vérification : $\dfrac{5}{25} = \dfrac{1}{5}$.`,
            ],
            {
              chapter: 'resoudre-des-equations',
              trap: 'Le nombre total de boules change aussi : un cinquième de 20 donne 4, et c’est faux.',
            },
          ),
        ],
        {
          chapter: 'statistiques-et-probabilites',
          domain: 'Probabilités',
          intro: [
            'Un sac contient 10 boules rouges, 6 boules noires et 4 boules jaunes. Chacune de ces boules a la même probabilité d’être tirée. On tire une boule au hasard que l’on replace ensuite dans le sac.',
          ],
        },
      ),
      exercise(
        'Un triangle dans un cercle',
        [
          ask(
            '1.',
            r`Soit un point $B$ sur le cercle tel que l’angle $\widehat{AOB}$ mesure 70°. Quelle est la nature du triangle $AOB$ ?`,
            'Raisonner',
            [r`$[OA]$ et $[OB]$ sont deux rayons du cercle, donc $OA = OB$ : le triangle $AOB$ est isocèle en $O$.`],
          ),
          ask(
            '2.',
            r`On trace la médiatrice du segment $[AB]$, elle coupe le segment $[AB]$ en $H$.${'\n'}**Justifier que la médiatrice du segment $[AB]$ passe par le point $O$ et que la mesure de l’angle $\widehat{HOB}$ est égale à 35°. Présenter la démarche avec un vocabulaire mathématique adapté et des phrases claires et précises.**`,
            'Représenter, raisonner, communiquer',
            [
              r`$OA = OB$ : le point $O$ est à égale distance de $A$ et de $B$, il appartient donc à la médiatrice du segment $[AB]$.`,
              r`Dans un triangle isocèle en $O$, la médiatrice de la base $[AB]$ est aussi la bissectrice de l’angle $\widehat{AOB}$.${'\n'}Elle partage cet angle en deux angles égaux : $\widehat{HOB} = 70 \div 2 = 35°$.`,
            ],
          ),
          ask(
            '3.',
            r`En déduire que la valeur arrondie au dixième de la longueur $OH$ est égale à 4,1 cm.`,
            'Chercher, calculer',
            [
              r`La médiatrice est perpendiculaire à $[AB]$ : le triangle $OHB$ est rectangle en $H$, et $\cos(\widehat{HOB}) = \dfrac{OH}{OB}$.`,
              r`$OH = 5 \times \cos(35°) \approx 4{,}1$ cm.`,
            ],
          ),
          ask('4. a.', r`Calculer la longueur $HB$ en cm arrondie au millimètre.`, 'Chercher, calculer', [
            r`Dans le triangle $OHB$ rectangle en $H$, $\sin(\widehat{HOB}) = \dfrac{HB}{OB}$, donc $HB = 5 \times \sin(35°) \approx 2{,}9$ cm. On peut aussi utiliser le théorème de Pythagore.`,
          ]),
          ask(
            '4. b.',
            r`En déduire la valeur arrondie au dixième de la longueur $AB$.`,
            'Raisonner',
            [r`$H$ est le milieu de $[AB]$, donc $AB = 2 \times HB = 10 \times \sin(35°) \approx 5{,}7$ cm.`],
            {
              trap: r`Avec la valeur arrondie, $2 \times 2{,}9 = 5{,}8$. Il faut garder la valeur de la calculatrice pour trouver 5,7.`,
            },
          ),
          ask(
            '5.',
            r`Déterminer l’aire du triangle $OAB$.`,
            'Calculer',
            [
              r`$[OH]$ est la hauteur relative à la base $[AB]$ : l’aire est $\dfrac{AB \times OH}{2} \approx 11{,}7$ cm².`,
            ],
            { chapter: 'grandeurs-et-volumes' },
          ),
        ],
        {
          chapter: 'trigonometrie',
          domain: 'Espace et géométrie, grandeurs et mesures',
          intro: [
            r`Soit $A$ et $O$ deux points tels que $OA = 5$ cm. On trace le cercle de centre $O$ et de rayon $OA$.`,
          ],
          figure: picture([
            'n2-exercice-2',
            660,
            625,
            'Un arc de cercle de centre O passe par A et par B ; la demi-droite issue de O coupe [AB] en H',
          ]),
        },
      ),
      exercise(
        'Un programme de calcul et une fonction',
        [
          ask(
            '1.',
            'Vérifier que si l’on choisit 3 comme nombre de départ ce programme donne 16 comme résultat.',
            'Calculer',
            [r`$3 + 4 = 7$, puis $7 \times 3 = 21$, puis $21 - 5 = 16$.`],
          ),
          ask(
            '2.',
            r`Exprimer le résultat de ce programme en fonction de $x$.`,
            'Calculer',
            [r`Le résultat est $(x + 4) \times x - 5$, c’est-à-dire $x^2 + 4x - 5$.`],
            {
              lead: [r`Dans toute la suite de cet exercice, on appelle $x$ le nombre choisi au départ.`],
              trap: r`La parenthèse : c’est $x + 4$ tout entier qui est multiplié par $x$.`,
            },
          ),
          ask(
            '3. a.',
            r`Montrer que le résultat de ce programme peut s’écrire sous la forme $(x + 5)(x - 1)$.`,
            'Chercher, calculer',
            [r`$(x + 5)(x - 1) = x^2 - x + 5x - 5 = x^2 + 4x - 5$ : c’est bien le résultat du programme.`],
          ),
          ask(
            '3. b.',
            'Quel(s) nombre(s) doit-on choisir au départ pour trouver 0 comme résultat ?',
            'Chercher',
            [
              r`On résout $(x + 5)(x - 1) = 0$. Un produit est nul si l’un de ses facteurs est nul : $x + 5 = 0$ ou $x - 1 = 0$.${'\n'}Il faut choisir $-5$ ou 1.`,
            ],
            { chapter: 'resoudre-des-equations' },
          ),
          ask(
            '3. c.',
            r`Donner une valeur de $x$ telle que le résultat du programme soit un nombre négatif.`,
            'Chercher, calculer',
            [
              r`Par exemple $x = 0$ : le résultat est $-5$. Tous les nombres strictement compris entre $-5$ et 1 conviennent.`,
            ],
          ),
          ask(
            '4. a.',
            r`**Donner la définition d’un antécédent d’un nombre $a$ par la fonction $f$.**`,
            'Restituer des connaissances, communiquer',
            [
              r`Un antécédent de $a$ par $f$ est un nombre $x$ dont l’image par $f$ est $a$, c’est-à-dire tel que $f(x) = a$.`,
            ],
            {
              chapter: 'la-notion-de-fonction',
              lead: [
                r`4. On appelle $f$ la fonction définie par $f(x) = x^2 + 4x - 5$, représentée ci-dessous par la courbe $C_f$`,
              ],
              figure: picture([
                'n2-exercice-3',
                1170,
                1070,
                'Graphique du sujet : la courbe C_f coupe l’axe horizontal en -5 et en 1, et l’axe vertical en -5 ; son point le plus bas a pour coordonnées (-2 ; -9)',
              ]),
            },
          ),
          ask(
            '4. b.',
            r`Déterminer les antécédents de $-5$ par la fonction $f$.`,
            'Chercher',
            [
              r`$x^2 + 4x - 5 = -5$ donne $x^2 + 4x = 0$, soit $x(x + 4) = 0$.`,
              r`Les antécédents de $-5$ sont 0 et $-4$. On peut aussi les lire sur la courbe.`,
            ],
            { chapter: 'la-notion-de-fonction', trap: 'Il y a deux antécédents : les donner tous les deux.' },
          ),
        ],
        {
          chapter: 'developper-et-factoriser',
          domain: 'Calcul littéral et fonctions',
          intro: [
            {
              box: 'Programme de calcul :',
              lines: [
                '• Choisir un nombre au hasard',
                '• Ajouter 4 à ce nombre',
                '• Multiplier le résultat obtenu par le nombre de départ',
                '• Soustraire 5 au résultat final',
              ],
            },
          ],
        },
      ),
    ],
  },
].map((paper) => ({ ...paper, official: true, writing: WRITING }));
export const referenceOf = (number) => REFERENCES[number - 1];
