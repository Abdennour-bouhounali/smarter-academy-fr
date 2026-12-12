/**
 * « Révision » of lesson `calculer-avec-des-fractions` — its OWN deck (features/revision/deck.js; REVISION_PAGE.md §4):
 * three stops, one per key of the lesson (`world/story.js › K`), each in the same rhythm — the rule, a subject as on
 * the brevet, a trap, « à toi ». Hand-written: contexts and numbers of its own (a seamstress's cloth, a school garden,
 * a sum A and B, a hall's seats — none is the island of the world, none a textbook's). Every number is re-computed by
 * `deck.test.js`.
 */
export const DECK = {
  stops: [
    {
      id: 'operation',
      name: 'Opération',
      title: 'Quelle opération ?',
      cards: [
        {
          kind: 'rule',
          ask: 'Comment savoir quelle opération faire avec deux fractions ?',
          body: [
            'Les mots de l’énoncé disent l’opération : « en tout » une somme, « il reste » une différence.',
            '« Les … de » un produit, « combien de fois » un quotient. Une partie est plus petite que le tout.',
          ],
          formula: '$\\tfrac{2}{7} \\times \\tfrac{7}{2} = 1$',
        },
        {
          kind: 'brevet',
          ask: [
            'Une couturière a $\\tfrac{7}{2}$ m de tissu. Elle en utilise les $\\tfrac{2}{7}$ pour un coussin, puis coupe des rubans de $\\tfrac{5}{8}$ m dans ce qui reste.',
            '1) Quelle opération donne la longueur du coussin ?',
            '2) Quelle longueur utilise-t-elle pour le coussin ?',
            '3) Combien de rubans peut-elle couper ?',
          ],
          lines: [
            '1) « Les $\\tfrac{2}{7}$ du tissu » : un produit.',
            '2) $\\tfrac{2}{7} \\times \\tfrac{7}{2} = 1$ : le coussin prend 1 m.',
            '3) Il reste $\\tfrac{7}{2} - 1 = \\tfrac{5}{2}$ m, et $\\tfrac{5}{2} \\div \\tfrac{5}{8} = 4$.',
            'Elle peut couper 4 rubans.',
          ],
        },
        {
          kind: 'trap',
          ask: '« Les $\\tfrac{3}{4}$ d’une part de $\\tfrac{2}{3}$ de tarte : $\\tfrac{3}{4} + \\tfrac{2}{3} = \\tfrac{17}{12}$. »',
          why: [
            'Non : « les … de » appelle un produit, pas une somme.',
            '$\\tfrac{17}{12}$ est plus grand que la part : $\\tfrac{3}{4} \\times \\tfrac{2}{3} = \\tfrac{1}{2}$ de tarte.',
          ],
        },
        {
          kind: 'pick',
          ask: 'Une gourde contient $\\tfrac{4}{5}$ L. On boit $\\tfrac{1}{3}$ L. Quel calcul donne ce qui reste ?',
          options: [
            '$\\tfrac{4}{5} - \\tfrac{1}{3}$',
            '$\\tfrac{1}{3} \\times \\tfrac{4}{5}$',
            '$\\tfrac{4}{5} \\div \\tfrac{1}{3}$',
          ],
          correct: 0,
          wrong: {
            1: 'Ce produit prend le tiers de la gourde : on a bu $\\tfrac{1}{3}$ L.',
            2: 'Ce quotient compte combien de fois $\\tfrac{1}{3}$ L tient dans la gourde.',
          },
          ok: '« Il reste » : une différence, $\\tfrac{4}{5} - \\tfrac{1}{3} = \\tfrac{7}{15}$ L.',
        },
      ],
    },
    {
      id: 'reste',
      name: 'Le reste',
      title: 'Une fraction de ce qui reste',
      cards: [
        {
          kind: 'rule',
          ask: 'Comment calculer une fraction de ce qui reste ?',
          body: [
            'On calcule d’abord ce qui reste : $1 - \\tfrac{a}{b}$.',
            'La fraction de ce reste est un produit : $\\tfrac{c}{d} \\times \\left(1 - \\tfrac{a}{b}\\right)$.',
          ],
          formula: '$\\tfrac{3}{4} \\times \\tfrac{2}{3} = \\tfrac{1}{2}$',
        },
        {
          kind: 'brevet',
          ask: [
            'Le jardin du collège mesure 360 m². Les légumes en occupent $\\tfrac{1}{3}$, puis la pelouse les $\\tfrac{3}{4}$ de ce qui reste.',
            '1) Quelle aire occupent les légumes ?',
            '2) Quelle fraction du jardin occupe la pelouse ?',
            '3) Quelle aire reste libre ?',
          ],
          lines: [
            '1) $360 \\times \\tfrac{1}{3} = 120$ : 120 m² de légumes.',
            '2) Il reste $\\tfrac{2}{3}$ du jardin ; $\\tfrac{3}{4} \\times \\tfrac{2}{3} = \\tfrac{1}{2}$ du jardin.',
            '3) $360 - 120 - 180 = 60$',
            'Il reste 60 m² libres.',
          ],
        },
        {
          kind: 'trap',
          ask: '« $\\tfrac{1}{2}$ du gâteau, puis $\\tfrac{1}{3}$ de ce qui reste : on a mangé $\\tfrac{1}{2} + \\tfrac{1}{3} = \\tfrac{5}{6}$. »',
          why: [
            'Non : le tiers porte sur la moitié qui reste, pas sur tout le gâteau.',
            '$\\tfrac{1}{3} \\times \\tfrac{1}{2} = \\tfrac{1}{6}$, et $\\tfrac{1}{2} + \\tfrac{1}{6} = \\tfrac{2}{3}$ du gâteau.',
          ],
        },
        {
          kind: 'type',
          ask: [
            'Une salle compte 480 places. $\\tfrac{1}{5}$ des places sont pour les élèves, puis les $\\tfrac{3}{4}$ de ce qui reste pour les parents.',
            'Combien de places ont les parents ?',
          ],
          before: 'Les parents ont',
          answer: 288,
          wrong: [
            { is: 360, why: '360, ce sont les $\\tfrac{3}{4}$ de TOUTES les places.' },
            { is: 384, why: '384, ce sont toutes les places qui restent après les élèves.' },
            { is: 96, why: '96, ce sont les places des élèves.' },
          ],
          miss: 'Pas encore. Calcule d’abord les places qui restent après les élèves.',
          ok: '$480 - 96 = 384$ places restent, et $384 \\times \\tfrac{3}{4} = 288$.',
          done: '$384 \\times \\tfrac{3}{4} = 288$',
        },
      ],
    },
    {
      id: 'priorites',
      name: 'Priorités',
      title: 'Les priorités, puis simplifier',
      cards: [
        {
          kind: 'rule',
          ask: 'Dans quel ordre calculer avec des fractions ?',
          body: [
            'D’abord les parenthèses, puis les produits et les quotients, enfin les sommes et les différences.',
            'Le résultat s’écrit sous forme irréductible.',
          ],
          formula: '$\\tfrac{2}{3} - \\tfrac{5}{6} \\times \\tfrac{4}{5} = 0$',
        },
        {
          kind: 'brevet',
          ask: [
            'On pose $A = \\tfrac{2}{3} - \\tfrac{5}{6} \\times \\tfrac{4}{5}$ et $B = \\left(\\tfrac{2}{3} - \\tfrac{5}{6}\\right) \\times \\tfrac{4}{5}$.',
            '1) Dans $A$, quel calcul fait-on d’abord ?',
            '2) Calculer $A$.',
            '3) Calculer $B$ sous forme irréductible.',
          ],
          lines: [
            '1) Le produit passe avant la différence.',
            '2) $\\tfrac{5}{6} \\times \\tfrac{4}{5} = \\tfrac{2}{3}$, donc $A = 0$.',
            '3) $\\tfrac{2}{3} - \\tfrac{5}{6} = -\\tfrac{1}{6}$, donc $B = -\\tfrac{2}{15}$.',
            '$A$ et $B$ ne sont pas égaux : la parenthèse change l’ordre des calculs.',
          ],
        },
        {
          kind: 'trap',
          ask: '« $\\tfrac{1}{2} + \\tfrac{1}{2} \\times 4 = 1 \\times 4 = 4$. »',
          why: [
            'Non : le produit passe avant la somme.',
            '$\\tfrac{1}{2} \\times 4 = 2$, puis $\\tfrac{1}{2} + 2 = \\tfrac{5}{2}$.',
          ],
        },
        {
          kind: 'pick',
          ask: '$\\tfrac{3}{5} - \\tfrac{1}{5} \\div \\tfrac{1}{2}$ vaut…',
          options: ['$\\tfrac{1}{5}$', '$\\tfrac{4}{5}$', '$\\tfrac{1}{2}$'],
          correct: 0,
          wrong: {
            1: 'Ici, la différence a été faite avant le quotient.',
            2: 'Ici, on a multiplié par $\\tfrac{1}{2}$ au lieu de diviser.',
          },
          ok: 'Le quotient d’abord : $\\tfrac{1}{5} \\div \\tfrac{1}{2} = \\tfrac{2}{5}$, puis $\\tfrac{3}{5} - \\tfrac{2}{5} = \\tfrac{1}{5}$.',
        },
      ],
    },
  ],
};
