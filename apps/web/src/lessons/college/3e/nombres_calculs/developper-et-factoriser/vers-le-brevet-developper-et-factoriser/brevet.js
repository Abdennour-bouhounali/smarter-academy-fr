/**
 * « Vers le brevet — Développer et factoriser » — the lesson's content (docs/reports/VERS_LE_BREVET_PLAN.md §7bis), drawn by
 * `features/versLeBrevet`. A RAPID REVISION of the unit (owner, 2026-11-26): for each of its four lessons the idea, the
 * rule, the trap and the words, and a twenty-second gesture of the slab yard (`manips.jsx`); then two solved exercises
 * where the student CHOOSES each next line; then a quick quiz — the prototype's six questions and its chest's five locks
 * (`docs/reports/mockups/chantier/l5.js`). Its exam exercise (« Deux programmes de calcul », four typed answers) is left
 * out: the revision has no typed answer. `[d:…]` marks what is given, `[c:…]` a condition, `[g:…]` what is asked; `$…$`
 * is LaTeX. Every expression is checked by `brevet.test.js`, by code (`algebra.js`).
 */
import { fr } from '../../../../../../features/versLeBrevet/text';
import { CarresManip, ControlPicture, DoubleManip, OpposeManip, ProuverManip } from './manips';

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
  id: 'developper-et-factoriser',
  title: 'Développer et factoriser',

  // ── the map: four lessons and how one feeds the next
  lessons: [
    lesson({
      id: 'oppose',
      Manip: OpposeManip,
      title: 'L’opposé et les parenthèses',
      short: '$-(a + b) = -a - b$',
      idea: 'Annuler une commande, c’est lui ajouter son opposé : chaque dalle rencontre sa dalle retournée, il ne reste rien.',
      rule: 'Un moins devant une parenthèse change le signe de chaque terme : $-(a + b) = -a - b$ et $a - (b - c) = a - b + c$.',
      example: '$8x - (2x + 5) = 8x - 2x - 5 = 6x - 5$',
      trap: 'Changer le signe du premier terme seulement : $-(2x + 3)$ n’est pas $-2x + 3$.',
      manip: 'Retourne chaque dalle de ton lot, puis glisse-la sur sa jumelle : vide la table.',
      words: [
        ['opposé', 'Ce qui, ajouté, donne 0. L’opposé de 3x − 2 est −3x + 2.'],
        ['terme', 'Un morceau d’une somme. Dans 3x − 2, les termes sont 3x et −2.'],
        ['réduire', 'Regrouper les termes de même sorte : 6x − 2x = 4x.'],
      ],
    }),
    lesson({
      id: 'double',
      Manip: DoubleManip,
      title: 'La double distributivité',
      short: '$(x + 3)(x + 2) = x^2 + 5x + 6$',
      idea: 'Une terrasse de x + 3 sur x + 2 se coupe en quatre morceaux : un x², des bandes x, des dalles de 1. Quatre produits, quel que soit x.',
      rule: 'Chaque terme de la première parenthèse multiplie chaque terme de la seconde : $(a + b)(c + d) = ac + ad + bc + bd$.',
      example: '$(x - 3)(x + 2) = x^2 + 2x - 3x - 6 = x^2 - x - 6$',
      trap: 'Oublier les deux produits du milieu : $(x + 3)(x + 2)$ n’est pas $x^2 + 6$.',
      manip: 'Coupe la terrasse là où une longueur x touche un mètre : chaque morceau a alors un nom simple.',
      words: [
        ['développer', 'Transformer un produit en somme : (x + 1)(x + 3) devient x² + 4x + 3.'],
        ['produit', 'Le résultat d’une multiplication : (x + 1)(x + 3) est un produit de deux facteurs.'],
        ['contrôler', 'Remplacer x par un nombre des deux côtés : les deux résultats doivent être égaux.'],
      ],
    }),
    lesson({
      id: 'carres',
      Manip: CarresManip,
      title: 'La différence de deux carrés',
      short: '$a^2 - b^2 = (a + b)(a - b)$',
      idea: 'Un carré de côté a, troué d’un carré de côté b : ce qui reste se range en un rectangle de a + b sur a − b.',
      rule: 'Factoriser : $a^2 - b^2 = (a + b)(a - b)$. Les carrés : $(a + b)^2 = a^2 + 2ab + b^2$ et $(a - b)^2 = a^2 - 2ab + b^2$.',
      example: '$4x^2 - 49 = (2x)^2 - 7^2 = (2x + 7)(2x - 7)$',
      trap: 'Prendre l’aire pour le côté : dans $4x^2 - 49$, le côté a vaut 2x et b vaut 7. Et $(a + b)^2$ n’est pas $a^2 + b^2$.',
      manip: 'Glisse le bon côté sur chaque étiquette : a, puis b.',
      words: [
        ['factoriser', 'Transformer une somme en produit : x² − 16 devient (x + 4)(x − 4).'],
        ['carré', 'a² = a × a. 49 est le carré de 7, et 4x² celui de 2x.'],
        ['identité', 'Une égalité vraie pour toutes les valeurs des lettres.'],
      ],
    }),
    lesson({
      id: 'prouver',
      Manip: ProuverManip,
      title: 'Prouver avec des lettres',
      short: 'Un contre-exemple suffit à réfuter',
      idea: 'Un programme de calcul s’écrit avec une lettre. Deux programmes donnent toujours le même résultat si leurs expressions, développées et réduites, sont les mêmes.',
      rule: 'Des essais ne prouvent rien ; un seul contre-exemple suffit à réfuter. Pour prouver, on développe et on réduit.',
      example: '$n + (n + 1) + (n + 2) = 3n + 3 = 3(n + 1)$',
      trap: 'Oublier la parenthèse : « ajouter 3 puis multiplier par 2 », c’est $2(x + 3)$, pas $2x + 3$.',
      manip: 'Un camarade affirme une égalité. Choisis une valeur de x : trouve celle qui le démasque.',
      words: [
        ['conjecture', 'Ce qu’on pense vrai après des essais, pas encore prouvé.'],
        ['contre-exemple', 'Un cas où l’affirmation ne marche pas. Un seul suffit à la réfuter.'],
        ['programme de calcul', 'Une suite d’opérations faites sur un nombre choisi au départ.'],
      ],
    }),
  ],
  // what one lesson gives the next, written on the lines of the map
  links: {
    'oppose-double': 'les signes des produits',
    'oppose-prouver': 'réduire sans faute de signe',
    'double-carres': 'développer pour vérifier',
  },
  // the map on one screen: where each tile stands, each line runs (a 1000 × 400 box) and its words sit
  map: {
    tiles: {
      oppose: { left: '0%', top: '27%' },
      double: { left: '37%', top: '0%' },
      prouver: { left: '37%', top: '54%' },
      carres: { left: '74%', top: '0%' },
    },
    links: [
      { id: 'oppose-double', d: 'M260 200C315 200 315 92 370 92', left: '26.6%', top: '27%' },
      { id: 'oppose-prouver', d: 'M260 200C315 200 315 308 370 308', left: '26.6%', top: '60%' },
      { id: 'double-carres', d: 'M630 92H740', left: '63.6%', top: '10%' },
    ],
    then: { left: '74%', top: '54%' },
  },

  // ── two solved exercises: at each line the student chooses the next one
  solved: [
    {
      id: 'reduire',
      text: fr('On donne [d:A = (x + 4)(x − 3) − (x² − 5)]. [g:Développe et réduis A].'),
      picture: {
        draw: ControlPicture,
        name: 'A',
        start: '(x + 4)(x − 3) − (x² − 5)',
        xs: [0, 1, 2, 5],
        forms: ['x² − 3x + 4x − 12 − (x² − 5)', 'x² + x − 12 − x² + 5', 'x − 7'],
      },
      lines: [
        line({
          tag: 'Quatre produits',
          t: 'A = x² − 3x + 4x − 12 − (x² − 5)',
          ask: 'D’abord, développe le produit (x + 4)(x − 3).',
          ok: 'x² − 3x + 4x − 12',
          at: 1,
          others: [
            ['x² − 12', 'Il manque les deux produits du milieu : x × (−3) et 4 × x.'],
            ['x² + 4x − 3x + 12', '4 × (−3) = −12 : le dernier produit est négatif.'],
          ],
          why: 'Quatre produits : x × x, x × (−3), 4 × x et 4 × (−3). Regarde le contrôle : mêmes valeurs.',
        }),
        line({
          tag: 'L’opposé',
          t: 'A = x² + x − 12 − x² + 5',
          ask: 'Puis réduis −3x + 4x et supprime la parenthèse précédée du moins.',
          ok: 'x² + x − 12 − x² + 5',
          at: 0,
          others: [
            ['x² + x − 12 − x² − 5', 'L’opposé de x² − 5 est −x² + 5 : les deux signes changent.'],
            ['x² + x − 12 + x² − 5', 'Le moins devant la parenthèse change le signe de chaque terme : x² devient −x².'],
          ],
          why: 'Chaque terme de x² − 5 change de signe : −x² + 5.',
        }),
        line({
          tag: 'Réduire',
          t: 'A = x − 7',
          ask: 'Enfin, réduis.',
          ok: 'A = x − 7',
          at: 2,
          others: [
            ['A = 2x² + x − 7', 'x² − x² = 0 : les deux carrés s’annulent.'],
            ['A = x − 17', '−12 + 5 = −7, pas −17.'],
          ],
          why: 'x² − x² = 0 et −12 + 5 = −7. Pour chaque x, le contrôle donne la même valeur.',
        }),
      ],
    },
    {
      id: 'factoriser',
      text: fr('On donne [d:E = (x + 5)² − 9]. [g:Factorise E], puis [g:calcule E] pour [c:x = −2].'),
      picture: {
        draw: ControlPicture,
        name: 'E',
        start: '(x + 5)² − 9',
        xs: [-2, 0, 1, 3],
        forms: ['(x + 5)² − 3²', '(x + 5 + 3)(x + 5 − 3)', '(x + 8)(x + 2)', null],
        focus: -2,
        from: 4,
      },
      lines: [
        line({
          tag: 'Deux carrés',
          t: 'E = (x + 5)² − 3², avec a = x + 5 et b = 3',
          ask: 'E est une différence de deux carrés a² − b². Qui sont a et b ?',
          ok: 'a = x + 5 et b = 3',
          at: 2,
          others: [
            ['a = x + 5 et b = 9', '9 est l’aire b² ; le côté b vaut 3, car 3² = 9.'],
            ['a = x et b = 3', 'Le carré entier est (x + 5)² : a = x + 5, pas x.'],
          ],
          why: 'b² = 9, donc b = 3 ; et a² = (x + 5)², donc a = x + 5.',
        }),
        line({
          tag: 'Factoriser',
          t: 'E = (x + 5 + 3)(x + 5 − 3)',
          ask: 'Écris (a + b)(a − b).',
          ok: '(x + 5 + 3)(x + 5 − 3)',
          at: 1,
          others: [
            ['(x + 5 + 9)(x + 5 − 9)', 'On ajoute et on retire b = 3, pas b² = 9.'],
            ['(x + 3)(x − 3)', 'a = x + 5 : le 5 reste dans chaque facteur.'],
          ],
          why: 'On ajoute b d’un côté, on le retire de l’autre.',
        }),
        line({
          tag: 'Réduire',
          t: 'E = (x + 8)(x + 2)',
          ask: 'Réduis chaque facteur.',
          ok: '(x + 8)(x + 2)',
          at: 0,
          others: [
            ['(x + 8)(x − 2)', '5 − 3 = 2 : le second facteur est x + 2.'],
            ['(x + 2)(x − 8)', '5 + 3 = 8 et 5 − 3 = 2 : les deux facteurs ont un plus.'],
          ],
          why: '5 + 3 = 8 et 5 − 3 = 2 : les deux facteurs ont un plus.',
        }),
        line({
          tag: 'Calculer',
          t: 'Pour x = −2 : E = (−2 + 8)(−2 + 2) = 6 × 0 = 0',
          ask: 'Calcule E pour x = −2 avec la forme factorisée.',
          ok: '6 × 0 = 0',
          at: 1,
          others: [
            ['10 × 4 = 40', 'Remplace x par −2 : −2 + 8 = 6 et −2 + 2 = 0.'],
            ['6 × 4 = 24', '−2 + 2 = 0 : un des deux facteurs est nul.'],
          ],
          why: 'Un facteur nul : le produit est nul. La forme de départ le confirme : 3² − 9 = 0.',
        }),
      ],
    },
  ],

  // ── the quick quiz: one tap each, the reason right after (the last five are the prototype's chest)
  quiz: [
    {
      lesson: 'oppose',
      q: 'Supprime les parenthèses : −(3x − 4)',
      choices: [['−3x + 4', 1], ['−3x − 4'], ['3x + 4']],
      why: 'Chaque terme change de signe : −4 devient + 4.',
    },
    {
      lesson: 'oppose',
      q: 'Réduis : 8x − (2x + 5)',
      choices: [['6x + 5'], ['6x − 5', 1], ['10x − 5']],
      why: '8x − 2x − 5 : le + 5 de la parenthèse devient − 5.',
    },
    {
      lesson: 'double',
      q: 'Développe : (x + 2)(x + 6)',
      choices: [['x² + 12'], ['x² + 12x + 8'], ['x² + 8x + 12', 1]],
      why: 'Quatre produits : x², 6x, 2x et 12.',
    },
    {
      lesson: 'carres',
      q: 'Développe : (x − 5)²',
      choices: [['x² − 10x + 25', 1], ['x² − 25'], ['x² − 5x + 25']],
      why: 'a² − 2ab + b² : le terme du milieu est −2 × x × 5 = −10x.',
    },
    {
      lesson: 'carres',
      q: 'Factorise : 9x² − 4',
      choices: [['(9x + 2)(9x − 2)'], ['(3x + 2)(3x − 2)', 1], ['(3x − 2)²']],
      why: 'a = 3x car (3x)² = 9x², et b = 2.',
    },
    {
      lesson: 'prouver',
      q: '« Ajouter 4, puis multiplier par 3 » s’écrit…',
      choices: [['3x + 4'], ['x + 12'], ['3(x + 4)', 1]],
      why: 'Multiplier par 3 agit sur tout le résultat : il faut la parenthèse.',
    },
    {
      lesson: 'double',
      q: 'Développe : (x + 2)(x + 4)',
      choices: [['x² + 6x + 8', 1], ['x² + 8'], ['x² + 8x + 6']],
      why: 'x², puis 4x + 2x = 6x, puis 2 × 4 = 8.',
    },
    {
      lesson: 'oppose',
      q: 'L’opposé de x² − 2x + 1 est…',
      choices: [['−x² − 2x + 1'], ['−x² + 2x − 1', 1], ['−x² − 2x − 1']],
      why: 'Les trois termes changent de signe.',
    },
    {
      lesson: 'carres',
      q: 'Développe et réduis : (x + 1)(x − 1)',
      choices: [['x² + 1'], ['x² + 2x − 1'], ['x² − 1', 1]],
      why: '−x + x = 0 : les deux produits du milieu s’annulent. C’est a² − b².',
    },
    {
      lesson: 'carres',
      q: 'Factorise : 9x² − 25',
      choices: [['(3x + 5)(3x − 5)', 1], ['(9x + 5)(9x − 5)'], ['(3x − 5)²']],
      why: 'a = 3x car (3x)² = 9x², et b = 5 car 5² = 25.',
    },
    {
      lesson: 'prouver',
      q: 'Un camarade affirme : (x − 1)² = x² − 1. Quelle valeur de x le démasque ?',
      choices: [['x = 1'], ['x = 3', 1]],
      why: 'Pour x = 3 : (3 − 1)² = 4, mais 3² − 1 = 8. Pour x = 1, les deux donnent 0 : une valeur qui marche ne prouve rien.',
    },
  ].map((q) => ({ ...q, q: fr(q.q), why: fr(q.why), choices: q.choices.map(([t, ok]) => ({ t, ok: Boolean(ok) })) })),
};
