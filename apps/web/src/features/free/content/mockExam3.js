/** BREVET BLANC n° 3, in the shape of the two reference papers, on their other domains: solids, whole numbers, a script. */
import { onFour } from './shape.js';

const r = String.raw;
export const EXAM_3 = {
  number: 3,
  auto: [
    {
      points: 0.5,
      chapter: 'multiples-et-diviseurs',
      text: r`Calculer $A = \dfrac{7}{10} \times \dfrac{5}{14}$. Donner le résultat sous forme de fraction irréductible.`,
      answer: { frac: [1, 4] },
      solution: r`$\dfrac{7 \times 5}{10 \times 14} = \dfrac{35}{140} = \dfrac{1}{4}$`,
      show: r`$\dfrac{1}{4}$`,
    },
    {
      points: 0.5,
      chapter: 'puissances-et-racines',
      text: r`Calculer $B = 2{,}5 \times 10^3 + 4 \times 10 - 6 \times 10^{-1}$.`,
      answer: { num: 2539.4 },
      solution: r`$B = 2\,500 + 40 - 0{,}6 = 2\,539{,}4$`,
      show: r`$2\,539{,}4$`,
    },
    {
      points: 0.5,
      chapter: 'developper-et-factoriser',
      text: r`Développer et réduire $(x + 9)(x - 9)$.`,
      answer: { expr: 'x^2-81' },
      solution: r`On reconnaît $(a + b)(a - b) = a^2 - b^2$ : $(x + 9)(x - 9) = x^2 - 81$.`,
      show: '$x^2 - 81$',
    },
    {
      points: 0.5,
      chapter: 'multiples-et-diviseurs',
      text: r`Classer par ordre croissant les nombres suivants : $-0{,}7$ ; $0{,}07$ ; $-\dfrac{3}{4}$ ; $-\dfrac{1}{2}$.`,
      answer: { order: [-0.75, -0.7, -0.5, 0.07] },
      solution: r`$-\dfrac{3}{4} = -0{,}75$ et $-\dfrac{1}{2} = -0{,}5$, donc $-\dfrac{3}{4} < -0{,}7 < -\dfrac{1}{2} < 0{,}07$.`,
      show: r`$-\dfrac{3}{4} < -0{,}7 < -\dfrac{1}{2} < 0{,}07$`,
    },
    {
      points: 0.5,
      chapter: 'resoudre-des-equations',
      text: r`Déterminer la solution de l’équation $2(x + 3) = 5x - 9$.`,
      answer: { num: 5 },
      before: '$x =$',
      solution: r`$2x + 6 = 5x - 9$, donc $15 = 3x$ et $x = 5$.`,
      show: '$x = 5$',
    },
    {
      points: 0.5,
      chapter: 'fonctions-lineaires-et-affines',
      text: 'Un objet coûte 80 euros. Quel sera son prix après une diminution de 25 % ?',
      answer: { num: 60 },
      after: '€',
      solution: r`Diminuer de 25 %, c’est multiplier par $0{,}75$ : $80 \times 0{,}75 = 60$ €.`,
      show: '60 €',
    },
    {
      points: 1,
      chapter: 'rotations-et-homotheties',
      text: 'Une figure a une aire de 7 cm². Quelle est l’aire de son image par une homothétie de rapport 3 ?',
      answer: { num: 63 },
      after: 'cm²',
      solution: r`Les aires sont multipliées par $3^2 = 9$ : $7 \times 9 = 63$ cm².`,
      show: '63 cm²',
    },
    {
      points: 1,
      chapter: 'trigonometrie',
      text: r`Le triangle $ABC$ est rectangle en $A$. On donne $BC = 20$ cm et $\cos(\widehat{ABC}) = 0{,}6$. Calculer la longueur $AB$.`,
      figure: {
        points: { A: [0, 0], B: [12, 0], C: [0, 16] },
        sides: [
          ['A', 'B', '?'],
          ['A', 'C'],
          ['B', 'C', '20 cm'],
        ],
        rights: [['A', 'B', 'C']],
      },
      answer: { num: 12 },
      before: '$AB =$',
      after: 'cm',
      solution: r`$\cos(\widehat{ABC}) = \dfrac{AB}{BC}$, donc $AB = 20 \times 0{,}6 = 12$ cm.`,
      show: '12 cm',
    },
    {
      points: 1,
      chapter: 'grandeurs-et-volumes',
      text: 'Un cycliste parcourt 36 km en 45 minutes. Quelle est sa vitesse moyenne en km/h ?',
      answer: { num: 48 },
      after: 'km/h',
      solution: r`En 15 minutes il parcourt $36 \div 3 = 12$ km, donc $12 \times 4 = 48$ km en une heure.`,
      show: '48 km/h',
    },
  ],
  exercises: [
    onFour(
      'Le verre et la boule',
      [
        'Un verre a la forme d’un cylindre de rayon 4 cm et de hauteur 12 cm (dimensions intérieures). On y verse de l’eau jusqu’à 10 cm de hauteur, puis on y plonge entièrement une boule de rayon 3 cm.',
        { box: 'Rappel', lines: [r`Volume d’une boule de rayon $R$ : $\dfrac{4}{3}\pi R^3$`] },
      ],
      [
        [
          'Calculer le volume du verre : donner la valeur exacte, puis l’arrondi au cm³.',
          r`Le volume d’un cylindre est $\pi \times R^2 \times h$ : $\pi \times 4^2 \times 12 = 192\pi$ cm³.`,
          r`$192\pi \approx 603$ cm³.`,
          { skills: 'Calculer' },
        ],
        [
          'Calculer la valeur exacte du volume d’eau versé.',
          r`$\pi \times 4^2 \times 10 = 160\pi$ cm³.`,
          { skills: 'Calculer' },
        ],
        [
          '**L’eau déborde-t-elle ? Présenter la démarche avec un vocabulaire mathématique adapté et des phrases claires et précises.**',
          r`Le volume de la boule est $\dfrac{4}{3} \times \pi \times 3^3 = 36\pi$ cm³.`,
          r`L’eau et la boule occupent ensemble $160\pi + 36\pi = 196\pi$ cm³. C’est plus que le volume du verre, $192\pi$ cm³ : l’eau déborde.`,
          { skills: 'Chercher, raisonner, communiquer' },
        ],
        [
          'Quel volume d’eau déborde ? Donner l’arrondi au cm³.',
          r`$196\pi - 192\pi = 4\pi \approx 13$ : environ 13 cm³ débordent.`,
          { skills: 'Calculer' },
        ],
        [
          'Jusqu’à quelle hauteur peut-on verser l’eau, au maximum, pour qu’elle ne déborde pas ?',
          r`L’eau peut occuper au plus $192\pi - 36\pi = 156\pi$ cm³.`,
          r`$\pi \times 4^2 \times h = 156\pi$ donne $16h = 156$, donc $h = 9{,}75$ cm.`,
          { chapter: 'resoudre-des-equations', skills: 'Chercher, calculer' },
        ],
      ],
      {
        chapter: 'grandeurs-et-volumes',
        domain: 'Grandeurs et mesures',
        figure: { kind: 'solid', shape: 'cylinder', radius: '4 cm', height: '12 cm' },
      },
    ),
    onFour(
      'Des carreaux et des entiers',
      'Un mur rectangulaire mesure 252 cm sur 180 cm. On veut le couvrir avec des carreaux carrés, tous identiques et entiers.',
      [
        [
          '**Énoncer la définition d’un nombre premier.**',
          'Un nombre premier est un nombre entier qui a exactement deux diviseurs : 1 et lui-même.',
          { skills: 'Restituer des connaissances, communiquer' },
        ],
        [
          'Décomposer 252 et 180 en produits de facteurs premiers.',
          r`$252 = 2^2 \times 3^2 \times 7$.`,
          r`$180 = 2^2 \times 3^2 \times 5$.`,
          { skills: 'Calculer' },
        ],
        [
          r`En déduire la fraction irréductible égale à $\dfrac{252}{180}$.`,
          r`On simplifie par $2^2 \times 3^2 = 36$ : $\dfrac{252}{180} = \dfrac{7}{5}$.`,
          { skills: 'Calculer' },
        ],
        [
          'Quelle est la plus grande longueur possible pour le côté d’un carreau, en nombre entier de centimètres ? Combien de carreaux faut-il alors ?',
          'Le côté doit diviser 252 et 180 : le plus grand possible est leur PGCD, 36 cm.',
          r`$252 \div 36 = 7$ et $180 \div 36 = 5$ : il faut $7 \times 5 = 35$ carreaux.`,
          { skills: 'Modéliser, raisonner' },
        ],
        [
          '**Démontrer que la somme de trois nombres entiers consécutifs est toujours un multiple de 3.**',
          r`Trois entiers consécutifs s’écrivent $n$, $n + 1$ et $n + 2$. Leur somme est $3n + 3 = 3(n + 1)$.`,
          r`$n + 1$ est un entier : la somme est donc bien un multiple de 3.`,
          { chapter: 'developper-et-factoriser', skills: 'Raisonner, communiquer' },
        ],
      ],
      { chapter: 'multiples-et-diviseurs', domain: 'Nombres et calculs' },
    ),
    onFour(
      'La spirale',
      'Ce script trace une spirale formée de segments.',
      [
        [
          'Donner la longueur des trois premiers segments, en pas (aucune justification n’est attendue).',
          '20 pas, 30 pas et 40 pas.',
          { skills: 'Représenter' },
        ],
        [
          'Calculer la longueur totale de la spirale.',
          'La boucle est répétée 5 fois : les deux derniers segments mesurent 50 et 60 pas.',
          r`$20 + 30 + 40 + 50 + 60 = 200$ pas.`,
          { skills: 'Raisonner, calculer' },
        ],
        [
          'Quelle est la valeur de la variable « longueur » à la fin du script ?',
          r`Elle augmente encore de 10 après le dernier segment : $60 + 10 = 70$.`,
          { skills: 'Raisonner' },
        ],
        [
          r`On répète la boucle plus longtemps. **Expliquer pourquoi le segment numéro $n$ mesure $10n + 10$ pas.**`,
          r`Avant le segment numéro $n$, on a ajouté 10 exactement $n - 1$ fois.`,
          r`Sa longueur est $20 + 10(n - 1) = 10n + 10$.`,
          { chapter: 'developper-et-factoriser', skills: 'Modéliser, communiquer' },
        ],
        [
          'Quel segment mesure 150 pas ?',
          r`On résout $10n + 10 = 150$ : $10n = 140$.`,
          r`$n = 14$ : c’est le quatorzième segment.`,
          { chapter: 'resoudre-des-equations', skills: 'Chercher, calculer' },
        ],
      ],
      {
        chapter: 'programmer-avec-des-blocs',
        domain: 'Algorithmique et programmation',
        figure: {
          kind: 'script',
          blocks: [
            ['event', 'quand le drapeau est cliqué'],
            ['pen', 'stylo en position d’écriture'],
            ['data', 'mettre ', '[longueur]', ' à ', '(20)'],
            [
              'loop',
              'répéter ',
              '(5)',
              ' fois',
              [
                ['move', 'avancer de ', '[longueur]', ' pas'],
                ['move', 'tourner à droite de ', '(90)', ' degrés'],
                ['data', 'ajouter ', '(10)', ' à ', '[longueur]'],
              ],
            ],
          ],
        },
      },
    ),
  ],
};
