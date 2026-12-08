/**
 * « Vers le brevet — Résoudre des équations » — the lesson's content, drawn by `features/versLeBrevet`. A RAPID REVISION
 * of the unit (owner, 2026-11-26): for each of its four lessons the idea, the rule, the trap and the words, and a
 * twenty-second lock of the vault (`manips.jsx`); then two solved exercises where the student CHOOSES each next line;
 * then a quick quiz. The revision has no typed answer. `[d:…]` marks what is given, `[c:…]` a condition, `[g:…]` what
 * is asked; `$…$` is LaTeX. Own numbers, away from the four lessons' yards; checked by `brevet.test.js`.
 */
import { fr } from '../../../../../../features/versLeBrevet/text';
import { CarreManip, EquationManip, FractionsManip, ProduitManip, StepsPicture } from './manips';

const lesson = (o) => ({
  ...o,
  oneAtATime: true, // the board's engine: one per page
  idea: fr(o.idea),
  rule: fr(o.rule),
  example: fr(o.example),
  trap: fr(o.trap),
  manip: fr(o.manip),
  words: o.words.map(([w, d]) => ({ w, d: fr(d) })),
});
/**
 * A line of a solved copy the student CHOOSES: `ok` is the option that writes the line `t`, each one of `others` comes
 * with its reason; the right one stands at place `at` (fixed by the content, never always first).
 */
const line = ({ tag, t, why, ask, ok, others, at = 0 }) => {
  const options = others.map(([o, w]) => ({ t: o, ok: false, why: fr(w) }));
  options.splice(at, 0, { t: ok, ok: true });
  return { tag, t: fr(t), why: fr(why), ask: fr(ask), options };
};

export const UNIT = {
  id: 'resoudre-des-equations',
  title: 'Résoudre des équations',

  // ── the map: four lessons and how one feeds the next
  lessons: [
    lesson({
      id: 'fractions',
      Manip: FractionsManip,
      title: 'Des problèmes avec des fractions',
      short: '« de » se lit « fois »',
      idea: 'Les mots de l’énoncé disent l’opération : en tout, il reste, les deux tiers de, combien de fois. Et une fraction « de ce qui reste » ne porte plus sur le tout.',
      rule: 'Prendre une fraction d’une quantité, c’est multiplier. Une fraction du reste se multiplie par ce reste : $\\frac{1}{3}$ de ce qui reste après $\\frac{1}{2}$, c’est $\\frac{1}{3} \\times \\frac{1}{2} = \\frac{1}{6}$.',
      example: '$\\frac{1}{4} + \\frac{3}{4} \\times \\frac{2}{3} = \\frac{1}{4} + \\frac{1}{2} = \\frac{3}{4}$',
      trap: 'Ajouter deux fractions qui ne portent pas sur le même tout ; calculer de gauche à droite sans regarder les priorités.',
      manip:
        'Coupe le lingot en parts égales et prends celles qu’il faut. À la seconde coupe, choisis ce que tu coupes.',
      words: [
        ['le reste', 'Le tout moins ce qui est pris : après 2/5, il reste 3/5.'],
        ['irréductible', 'Une fraction qu’on ne peut plus simplifier : 3/4, mais pas 6/8.'],
        ['priorité', 'L’opération à faire en premier : parenthèses, puis × et ÷, puis + et −.'],
      ],
    }),
    lesson({
      id: 'equation',
      Manip: EquationManip,
      title: 'Mettre un problème en équation',
      short: 'la même opération des deux côtés',
      idea: 'On appelle $x$ le nombre cherché, on écrit l’égalité que dit l’énoncé, puis on garde cette égalité vraie en faisant la même opération sur ses deux membres.',
      rule: 'Quatre temps : je nomme l’inconnue, j’écris l’équation, je résous, je vérifie et je réponds par une phrase.',
      example: '$6x - 5 = 2x + 15$ donne $4x = 20$, donc $x = 5$',
      trap: 'Changer un seul membre ; s’arrêter à « $x = 5$ » sans répondre à la question posée.',
      manip: 'Retire une caisse ou un poids d’un plateau : la balance penche. Fais le même geste de l’autre côté.',
      words: [
        ['inconnue', 'Le nombre que l’on cherche, appelé x.'],
        ['équation', 'Une égalité où figure l’inconnue.'],
        ['solution', 'La valeur de x qui rend l’égalité vraie.'],
      ],
    }),
    lesson({
      id: 'produit',
      Manip: ProduitManip,
      title: 'L’équation produit nul',
      short: 'un facteur nul suffit',
      idea: 'Quand on multiplie deux nombres, le résultat vaut 0 dès que l’UN des deux vaut 0 — et seulement dans ce cas.',
      rule: 'Un produit est nul si et seulement si l’un de ses facteurs est nul : $(ax + b)(cx + d) = 0$ quand $ax + b = 0$ ou $cx + d = 0$.',
      example: '$(x - 6)(2x + 4) = 0$ : $x = 6$ ou $x = -2$',
      trap: 'Recopier le signe du facteur ; diviser par $x$ et perdre la solution 0 ; appliquer la règle à un produit qui ne vaut pas 0.',
      manip: 'Glisse $x$ sur la ligne jusqu’à ce qu’un facteur vaille 0. Il y a deux verrous : deux valeurs.',
      words: [
        ['facteur', 'Chacun des nombres que l’on multiplie.'],
        ['produit nul', 'Un produit égal à 0.'],
        ['factoriser', 'Écrire une somme comme un produit, pour pouvoir appliquer la règle.'],
      ],
    }),
    lesson({
      id: 'carre',
      Manip: CarreManip,
      title: 'L’équation x² = a',
      short: 'deux solutions, une, ou aucune',
      idea: 'Un nombre et son opposé ont le même carré. Chercher les nombres dont le carré vaut $a$ dépend donc du signe de $a$.',
      rule: 'Si $a$ est positif : deux solutions, $\\sqrt{a}$ et $-\\sqrt{a}$. Si $a = 0$ : une seule, 0. Si $a$ est négatif : aucune.',
      example: '$3x^2 = 48$ donne $x^2 = 16$, donc $x = 4$ ou $x = -4$',
      trap: 'Oublier la solution négative ; donner une solution à $x^2 = -9$ ; prendre la racine avant d’avoir isolé $x^2$.',
      manip:
        'Glisse la clé sur la droite graduée : son carré se dessine. Trouve toutes les clés qui donnent l’aire demandée.',
      words: [
        ['carré', 'Un nombre multiplié par lui-même.'],
        ['racine carrée', 'Le nombre positif dont le carré est a.'],
        ['opposés', 'Deux nombres comme 4 et −4 : ils ont le même carré.'],
      ],
    }),
  ],
  // what one lesson gives the next, written on the lines of the map
  links: {
    'fractions-equation': 'calculer sans faute',
    'equation-produit': 'résoudre chaque facteur',
    'produit-carre': 'deux solutions opposées',
  },
  // the map on one screen: where each tile stands, each line runs (a 1000 × 400 box) and its words sit
  map: {
    tiles: {
      fractions: { left: '0%', top: '27%' },
      equation: { left: '37%', top: '0%' },
      produit: { left: '37%', top: '54%' },
      carre: { left: '74%', top: '54%' },
    },
    links: [
      { id: 'fractions-equation', d: 'M260 200C315 200 315 92 370 92', left: '26.6%', top: '27%' },
      { id: 'equation-produit', d: 'M500 186V214', left: '52%', top: '46%' },
      { id: 'produit-carre', d: 'M630 308H740', left: '63.6%', top: '64%' },
    ],
    then: { left: '74%', top: '0%' },
  },

  // ── two solved exercises: at each line the student chooses the next one
  solved: [
    {
      id: 'tarifs',
      text: fr(
        'Une salle de sport propose [d:7 € la séance], ou [d:une carte à 30 €, puis 4 € la séance]. [g:Pour combien de séances paie-t-on le même prix ?]',
      ),
      picture: {
        draw: StepsPicture,
        steps: ['Je nomme l’inconnue', 'J’écris l’équation', 'Je résous', 'Je vérifie et je réponds'],
      },
      lines: [
        line({
          tag: 'L’inconnue',
          t: 'Soit x le nombre de séances.',
          ask: 'D’abord : que désigne x ?',
          ok: 'x = le nombre de séances',
          at: 1,
          others: [
            [
              'x = le prix d’une séance',
              'Le prix d’une séance est donné. Ce que l’on cherche, c’est un nombre de séances.',
            ],
            ['x = le prix de la carte', 'La carte coûte 30 € : ce n’est pas ce que l’on cherche.'],
          ],
          why: 'L’inconnue est toujours ce que la question demande : ici, un nombre de séances.',
        }),
        line({
          tag: 'L’équation',
          t: '7x = 4x + 30',
          ask: 'Écris que les deux formules coûtent le même prix.',
          ok: '7x = 4x + 30',
          at: 0,
          others: [
            ['7x = 4(x + 30)', 'La carte n’est payée qu’une fois : elle n’est pas multipliée par 4.'],
            ['7 + x = 4 + 30x', 'Chaque séance coûte 7 € ou 4 € : ce sont les séances qui sont multipliées.'],
          ],
          why: 'Sans carte : 7 € par séance. Avec la carte : 4 € par séance, et 30 € une seule fois.',
        }),
        line({
          tag: 'Résoudre',
          t: '3x = 30, donc x = 10',
          ask: 'Résous : retire 4x aux deux membres, puis divise.',
          ok: '3x = 30, donc x = 10',
          at: 2,
          others: [
            ['11x = 30', 'On RETIRE 4x aux deux membres : 7x − 4x = 3x.'],
            ['3x = 30, donc x = 27', 'Il reste à diviser les deux membres par 3, pas à retirer 3.'],
          ],
          why: 'La même opération des deux côtés : −4x, puis ÷ 3.',
        }),
        line({
          tag: 'Vérifier et répondre',
          t: '7 × 10 = 70 et 4 × 10 + 30 = 70 : pour 10 séances, les deux formules coûtent 70 €.',
          ask: 'Vérifie, puis réponds à la question.',
          ok: '70 € des deux côtés : c’est pour 10 séances',
          at: 1,
          others: [
            ['x = 10', 'La valeur est juste, mais la question attend une phrase, après vérification.'],
            ['Le prix est le même pour 70 séances', '70 est le prix en euros ; le nombre de séances est 10.'],
          ],
          why: 'On teste la valeur dans les deux membres, puis on répond avec les mots de l’énoncé.',
        }),
      ],
    },
    {
      id: 'deux-equations',
      text: fr('On donne [d:F = (2x − 8)(x + 5)] et [d:G = x² − 81]. [g:Résous F = 0], puis [g:G = 0].'),
      picture: {
        draw: StepsPicture,
        steps: [
          'Je cite la règle du produit nul',
          'Deux petites équations',
          'Les deux solutions de F = 0',
          'G = 0 : deux solutions opposées',
        ],
      },
      lines: [
        line({
          tag: 'La règle',
          t: 'Un produit est nul si et seulement si l’un de ses facteurs est nul.',
          ask: 'F est un produit égal à 0. Quelle règle appliques-tu ?',
          ok: 'un produit est nul si l’un de ses facteurs est nul',
          at: 0,
          others: [
            [
              'un produit est nul si ses deux facteurs sont nuls',
              'Un seul facteur nul suffit : l’autre peut valoir n’importe quel nombre.',
            ],
            [
              'on développe F, puis on résout',
              'Développer donnerait une équation avec x², que l’on ne sait pas résoudre ainsi.',
            ],
          ],
          why: 'La règle se cite en toutes lettres sur une copie de brevet.',
        }),
        line({
          tag: 'Deux équations',
          t: '2x − 8 = 0 ou x + 5 = 0',
          ask: 'Écris les deux petites équations.',
          ok: '2x − 8 = 0 ou x + 5 = 0',
          at: 2,
          others: [
            ['2x − 8 = x + 5', 'Les deux facteurs ne sont pas égaux entre eux : chacun peut valoir 0.'],
            ['2x − 8 = 0 seulement', 'Le second facteur peut valoir 0 lui aussi.'],
          ],
          why: 'Chaque facteur égal à 0 donne une solution.',
        }),
        line({
          tag: 'Les solutions',
          t: 'x = 4 ou x = −5',
          ask: 'Résous chacune.',
          ok: 'x = 4 ou x = −5',
          at: 1,
          others: [
            ['x = 8 ou x = −5', '2x = 8 : il reste à diviser par 2.'],
            ['x = −4 ou x = 5', 'x + 5 = 0 donne x = −5, et 2x − 8 = 0 donne x = 4 : attention aux signes.'],
          ],
          why: '2x = 8 donne x = 4 ; x + 5 = 0 donne x = −5.',
        }),
        line({
          tag: 'x² = 81',
          t: 'G = 0 : x² = 81, donc x = 9 ou x = −9',
          ask: 'Pour G = 0, isole x², puis donne les solutions.',
          ok: 'x² = 81, donc x = 9 ou x = −9',
          at: 0,
          others: [
            ['x² = 81, donc x = 9', 'Le nombre −9 a aussi pour carré 81 : il y a deux solutions.'],
            ['x² = −81 : aucune solution', 'On AJOUTE 81 aux deux membres : x² = 81, qui est positif.'],
          ],
          why: '81 est positif : deux solutions opposées, 9 et −9.',
        }),
      ],
    },
  ],

  // ── the quick quiz: one tap each, the reason right after
  quiz: [
    {
      lesson: 'fractions',
      q: 'Les $\\frac{2}{3}$ de 36 €, c’est…',
      choices: [['24 €', 1], ['12 €'], ['54 €']],
      why: '36 ÷ 3 = 12, puis 2 × 12 = 24.',
    },
    {
      lesson: 'fractions',
      q: 'On prend $\\frac{1}{2}$ d’un gâteau, puis $\\frac{1}{4}$ de ce qui reste. La seconde part vaut…',
      choices: [['un quart du gâteau'], ['un huitième du gâteau', 1], ['trois quarts du gâteau']],
      why: 'Il reste la moitié : un quart de la moitié, c’est un huitième.',
    },
    {
      lesson: 'fractions',
      q: '$\\frac{1}{2} + \\frac{1}{2} \\times \\frac{1}{3}$ vaut…',
      choices: [['un tiers'], ['deux cinquièmes'], ['deux tiers', 1]],
      why: 'Le produit d’abord : un sixième. Puis trois sixièmes plus un sixième.',
    },
    {
      lesson: 'equation',
      q: '« Le triple de la somme de x et de 4 » s’écrit…',
      choices: [['3x + 4'], ['3(x + 4)', 1], ['x + 12']],
      why: 'Toute la somme est triplée : il faut des parenthèses.',
    },
    {
      lesson: 'equation',
      q: 'La solution de 5x + 3 = 2x + 18 est…',
      choices: [['x = 5', 1], ['x = 7'], ['x = 3']],
      why: 'On retire 2x et 3 aux deux membres : 3x = 15.',
    },
    {
      lesson: 'equation',
      q: 'On cherche un nombre de tables et on trouve x = 6,5. Il faut…',
      choices: [['6,5 tables'], ['6 tables'], ['7 tables', 1]],
      why: 'Un nombre de tables est entier, et 6 ne suffisent pas.',
    },
    {
      lesson: 'produit',
      q: 'Les solutions de (x − 7)(x + 2) = 0 sont…',
      choices: [['7 et −2', 1], ['−7 et 2'], ['7 seulement']],
      why: 'x − 7 = 0 donne 7 ; x + 2 = 0 donne −2.',
    },
    {
      lesson: 'produit',
      q: 'Les solutions de x² = 6x sont…',
      choices: [['6 seulement'], ['0 et 6', 1], ['0 et −6']],
      why: 'x² − 6x = x(x − 6) : diviser par x ferait perdre la solution 0.',
    },
    {
      lesson: 'carre',
      q: 'L’équation x² = −25 a…',
      choices: [['une solution : −5'], ['deux solutions'], ['aucune solution', 1]],
      why: 'Un carré n’est jamais négatif.',
    },
    {
      lesson: 'carre',
      q: 'Les solutions de 2x² = 98 sont…',
      choices: [['49 et −49'], ['7 et −7', 1], ['7 seulement']],
      why: 'On divise par 2 : x² = 49, donc x = 7 ou x = −7.',
    },
  ].map((q) => ({ ...q, q: fr(q.q), why: fr(q.why), choices: q.choices.map(([t, ok]) => ({ t, ok: Boolean(ok) })) })),
};
