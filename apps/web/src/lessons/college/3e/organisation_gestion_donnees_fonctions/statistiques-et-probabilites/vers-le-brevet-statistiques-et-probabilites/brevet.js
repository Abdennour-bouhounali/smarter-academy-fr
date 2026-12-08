/**
 * « Vers le brevet — Statistiques et probabilités » — the lesson's content, drawn by `features/versLeBrevet`. A RAPID
 * REVISION of the unit (owner, 2026-11-26): for each of its five lessons the idea, the rule, the trap and the words,
 * and a twenty-second manipulation in the picture of the unit's story, the school fair (`manips.jsx`: a ribbon over a
 * team's scores, the bar of a class, a wheel he colours, the table of two spinners, a launcher of a thousand throws);
 * then two solved exercises in the brevet's format where the student CHOOSES each next line; then a quick quiz of
 * automatisms without a calculator. The revision has no typed answer. `[d:…]` marks what is given, `[c:…]` a
 * condition, `[g:…]` what is asked; `$…$` is LaTeX (a solved line and an option are plain text). Own numbers (a
 * reading club, a coin and a wheel), away from the five lessons' yards, with no money and no bet; checked by
 * `brevet.test.js`.
 */
import { fr } from '../../../../../../features/versLeBrevet/text';
import { BarManip, BooksPicture, DuoPicture, LaunchManip, RangeManip, TableManip, WheelManip } from './manips';

const lesson = (o) => ({
  ...o,
  title: fr(o.title),
  short: fr(o.short),
  idea: fr(o.idea),
  rule: fr(o.rule),
  example: fr(o.example),
  trap: fr(o.trap),
  manip: fr(o.manip),
  words: o.words.map(([w, d]) => ({ w, d: fr(d) })),
});
/**
 * A line of a solved copy the student CHOOSES: `ok` is the option that writes the line `t`, each one of `others` comes
 * with its reason; the right one stands at place `at` (fixed by the content, never always first; the feature deals the
 * options anew at display anyway).
 */
const line = ({ tag, t, why, ask, ok, others, at = 0 }) => {
  const options = others.map(([o, w]) => ({ t: fr(o), ok: false, why: fr(w) }));
  options.splice(at, 0, { t: fr(ok), ok: true });
  return { tag: fr(tag), t: fr(t), why: fr(why), ask: fr(ask), options };
};

export const UNIT = {
  id: 'statistiques-et-probabilites',
  title: 'Statistiques et probabilités',

  // ── the map: five lessons and how one feeds the next
  lessons: [
    lesson({
      id: 'etendue',
      Manip: RangeManip,
      title: 'Étendue, moyenne, médiane',
      short: 'trois nombres pour résumer une série',
      idea: 'Trois nombres résument une série : l’étendue dit si les valeurs sont serrées ou dispersées, la moyenne et la médiane disent où elles se situent.',
      rule: 'L’étendue est la plus grande valeur moins la plus petite. La moyenne est la somme des valeurs divisée par leur nombre. La médiane partage la série RANGÉE en deux groupes de même effectif.',
      example: 'Série $2$ ; $5$ ; $6$ ; $7$ ; $10$ : étendue $10 - 2 = 8$, moyenne $30 \\div 5 = 6$, médiane $6$.',
      trap: 'Chercher la médiane sans ranger la série ; prendre la première et la dernière valeur de la liste pour l’étendue ; diviser la somme par un mauvais effectif.',
      manip: 'Tends le ruban de la plus petite valeur à la plus grande : sa longueur est l’étendue.',
      words: [
        ['étendue', 'L’écart entre la plus grande valeur et la plus petite.'],
        ['moyenne', 'La somme des valeurs, divisée par leur nombre.'],
        ['médiane', 'Une valeur qui partage la série rangée en deux groupes de même effectif.'],
      ],
    }),
    lesson({
      id: 'histogramme',
      Manip: BarManip,
      title: 'Classes et histogramme',
      short: 'des classes, une barre par classe',
      idea: 'Quand les valeurs sont nombreuses, on les regroupe en classes. Un histogramme dessine une barre par classe.',
      rule: 'La classe $[a\\,;b[$ contient les valeurs $x$ telles que $a \\leqslant x < b$ : $a$ en fait partie, $b$ non. Son amplitude est $b - a$. Quand les classes ont la même amplitude, la hauteur de chaque barre est l’effectif de sa classe.',
      example: 'Dans $[10\\,;20[$ : $10$ et $19{,}5$ en font partie ; $20$ va dans la classe suivante.',
      trap: 'Compter une valeur égale à une borne dans deux classes ; lire le milieu d’une classe comme une valeur de la série.',
      manip: 'Monte la barre d’une classe jusqu’à son effectif : attention aux valeurs posées sur une borne.',
      words: [
        ['classe', 'Un intervalle qui regroupe des valeurs : sa borne de gauche est comprise, celle de droite non.'],
        ['amplitude', 'La largeur d’une classe : sa borne de droite moins sa borne de gauche.'],
        ['histogramme', 'Un graphique fait d’une barre par classe, collée à ses voisines.'],
      ],
    }),
    lesson({
      id: 'une',
      Manip: WheelManip,
      title: 'Probabilité : une épreuve',
      short: 'issues favorables sur toutes les issues',
      idea: 'Quand toutes les issues ont la même chance, la probabilité d’un événement se calcule en comptant.',
      rule: 'Probabilité d’un événement : le nombre d’issues favorables divisé par le nombre total d’issues. Elle est comprise entre $0$ et $1$. Un événement et son contraire ont des probabilités dont la somme est $1$.',
      example:
        'Roue de $8$ parts égales, dont $3$ jaunes : $p(\\text{jaune}) = \\tfrac{3}{8}$ et $p(\\text{pas jaune}) = \\tfrac{5}{8}$.',
      trap: 'Diviser les favorables par les autres au lieu de toutes les issues ; compter des parts qui ne sont pas égales ; écrire une probabilité plus grande que $1$.',
      manip: 'Colorie le bon nombre de parts de la roue pour obtenir la probabilité demandée.',
      words: [
        ['issue', 'Un résultat possible d’une expérience aléatoire.'],
        ['événement', 'Un ensemble d’issues, comme « obtenir un nombre pair ».'],
        ['événement contraire', 'Toutes les issues qui ne réalisent pas l’événement.'],
      ],
    }),
    lesson({
      id: 'deux',
      Manip: TableManip,
      title: 'Deux épreuves : le tableau',
      short: 'une case par issue',
      idea: 'Avec deux épreuves, chaque résultat de la première va avec chaque résultat de la seconde : on range les issues dans un tableau à double entrée.',
      rule: 'Une ligne par résultat de la première épreuve, une colonne par résultat de la seconde : le nombre de cases est leur produit. Si les cases ont la même chance, la probabilité est le nombre de cases favorables divisé par le nombre de cases.',
      example: 'Deux dés à $6$ faces : $36$ cases, dont $6$ de somme $7$. $p = \\tfrac{6}{36} = \\tfrac{1}{6}$.',
      trap: 'Ajouter les nombres de résultats au lieu de les multiplier ; croire que toutes les sommes ont la même chance ; oublier la case symétrique, comme $(2\\,;3)$ et $(3\\,;2)$.',
      manip: 'Coche dans le tableau toutes les cases où la somme des deux roues vaut le nombre demandé.',
      words: [
        [
          'tableau à double entrée',
          'Un tableau dont chaque case croise un résultat de la première épreuve et un de la seconde.',
        ],
        ['issue', 'Ici, un couple de résultats : une case du tableau.'],
        ['cases favorables', 'Les cases du tableau qui réalisent l’événement.'],
      ],
    }),
    lesson({
      id: 'frequence',
      Manip: LaunchManip,
      title: 'Fréquences et probabilité',
      short: 'beaucoup d’essais : la fréquence se stabilise',
      idea: 'On peut simuler une expérience avec un tableur ou un programme. Plus les essais sont nombreux, plus la fréquence d’une issue se rapproche de sa probabilité.',
      rule: 'Fréquence d’une issue : son effectif divisé par le nombre d’essais. Sur un très grand nombre d’essais, elle se stabilise près de la probabilité. Si une fréquence observée reste loin de la probabilité annoncée, le modèle est mis en doute.',
      example: 'Sur $500$ lancers d’une pièce, pile sort $240$ fois : $240 \\div 500 = 0{,}48$, proche de $0{,}5$.',
      trap: 'Juger sur dix lancers ; croire que la fréquence est toujours égale à la probabilité ; diviser le nombre d’essais par l’effectif.',
      manip: 'Place ta ligne là où la fréquence va se stabiliser, puis lance mille fois.',
      words: [
        ['fréquence', 'L’effectif d’une issue, divisé par le nombre d’essais.'],
        ['simuler', 'Remplacer une expérience par des nombres tirés au hasard qui ont les mêmes chances.'],
        ['modèle', 'Ce que l’on suppose de l’expérience, comme « le dé est équilibré ».'],
      ],
    }),
  ],
  // what one lesson gives the next, written on the lines of the map
  links: {
    'etendue-histogramme': 'regrouper en classes',
    'une-deux': 'deux épreuves, un tableau',
    'histogramme-frequence': 'de l’effectif à la fréquence',
    'deux-frequence': 'vérifier en simulant',
  },
  // the map on one screen: where each tile stands, each line runs (a 1000 × 400 box) and its words sit
  map: {
    tiles: {
      etendue: { left: '0%', top: '0%' },
      histogramme: { left: '37%', top: '0%' },
      frequence: { left: '74%', top: '0%' },
      une: { left: '0%', top: '54%' },
      deux: { left: '37%', top: '54%' },
    },
    links: [
      { id: 'etendue-histogramme', d: 'M260 92H370', left: '26.6%', top: '10%' },
      { id: 'histogramme-frequence', d: 'M630 60H740', left: '63.6%', top: '2%' },
      { id: 'une-deux', d: 'M260 308H370', left: '26.6%', top: '64%' },
      { id: 'deux-frequence', d: 'M630 308C685 308 685 150 740 150', left: '63.6%', top: '36%' },
    ],
    then: { left: '74%', top: '54%' },
  },

  // ── two solved exercises in the brevet's format: at each line the student chooses the next one
  solved: [
    {
      id: 'club-de-lecture',
      text: fr(
        'Neuf élèves notent le nombre de livres lus ce trimestre : [d:3, 8, 1, 6, 10, 4, 3, 6, 4]. [g:Calcule l’étendue], [g:la moyenne] et [g:la médiane], puis [g:compte les élèves] [c:qui ont lu de 4 à moins de 8 livres].',
      ),
      picture: { draw: BooksPicture },
      lines: [
        line({
          tag: 'L’étendue',
          t: 'Étendue : 10 − 1 = 9 livres.',
          ask: 'Calcule l’étendue.',
          ok: '10 − 1 = 9 livres',
          at: 1,
          others: [
            [
              '4 − 3 = 1 livre',
              'Tu as pris la première et la dernière valeur de la liste : cherche la plus grande et la plus petite.',
            ],
            ['10 livres', '10 est la plus grande valeur : l’étendue est un écart entre deux valeurs.'],
          ],
          why: 'On cherche les deux valeurs extrêmes, puis on soustrait.',
        }),
        line({
          tag: 'La moyenne',
          t: 'Somme : 45. Moyenne : 45 ÷ 9 = 5 livres.',
          ask: 'Calcule la moyenne.',
          ok: '45 ÷ 9 = 5',
          at: 2,
          others: [
            ['45 ÷ 10 = 4,5', 'La série compte 9 valeurs : 10 est la plus grande, pas l’effectif.'],
            ['(1 + 10) ÷ 2 = 5,5', 'Ce calcul n’utilise que deux valeurs : la moyenne les additionne toutes.'],
          ],
          why: 'On additionne toutes les valeurs, puis on divise par leur nombre.',
        }),
        line({
          tag: 'La médiane',
          t: 'Rangée : 1, 3, 3, 4, 4, 6, 6, 8, 10. Médiane : 4.',
          ask: 'Trouve la médiane.',
          ok: 'série rangée : 4',
          at: 0,
          others: [
            ['liste donnée : 10', 'La liste de l’énoncé n’est pas rangée : range-la d’abord.'],
            ['la moyenne : 5', 'La médiane ne se calcule pas : elle se lit au milieu de la série rangée.'],
          ],
          why: 'Neuf valeurs rangées : quatre avant la 5e, quatre après.',
        }),
        line({
          tag: 'La classe',
          t: '4, 4, 6 et 6 : quatre élèves. 8 n’est pas compté.',
          ask: 'Combien d’élèves, de 4 à moins de 8 livres ?',
          ok: '4 élèves',
          at: 1,
          others: [
            ['5 élèves', '8 livres, ce n’est pas « moins de 8 » : cette valeur est dans la classe suivante.'],
            ['2 élèves', '4 livres fait partie de la classe : sa borne de gauche est comprise.'],
          ],
          why: 'La borne de gauche est comprise, celle de droite ne l’est pas.',
        }),
      ],
    },
    {
      id: 'piece-et-roue',
      text: fr(
        'On lance [d:une pièce équilibrée] et on tourne [d:une roue de 3 parts égales] : rouge, vert, bleu. Compte les issues, puis calcule la probabilité de [g:« pile et rouge »] et de [g:« pas rouge »]. Sur [c:600 essais] simulés, « pile et rouge » sort [c:108 fois] : [g:sa fréquence ?]',
      ),
      picture: { draw: DuoPicture },
      lines: [
        line({
          tag: 'Les issues',
          t: '2 × 3 = 6 issues : les 6 cases du tableau.',
          ask: 'Combien d’issues ?',
          ok: '2 × 3 = 6 issues',
          at: 0,
          others: [
            ['2 + 3 = 5 issues', 'Chaque côté va avec chaque couleur : on multiplie, on n’ajoute pas.'],
            ['3 issues', 'La roue seule a 3 issues : la pièce double ce nombre.'],
          ],
          why: 'Un tableau de 2 lignes et 3 colonnes a 6 cases.',
        }),
        line({
          tag: 'Une case',
          t: 'Une seule case sur 6 : la probabilité est 1/6.',
          ask: 'Probabilité de « pile et rouge » ?',
          ok: '1/6',
          at: 2,
          others: [
            ['1/3', '1/3 est la probabilité du rouge seul : il faut aussi obtenir pile.'],
            ['2/6', '« Pile et rouge » occupe une seule case du tableau.'],
          ],
          why: 'Les 6 cases ont la même chance : une case favorable sur 6.',
        }),
        line({
          tag: 'Le contraire',
          t: '4 cases sur 6 : 4/6 = 2/3. C’est aussi 1 − 1/3.',
          ask: 'Probabilité de « pas rouge » ?',
          ok: '4/6 = 2/3',
          at: 1,
          others: [
            ['2/6 = 1/3', 'Ces 2 cases sont celles du rouge : on demande les autres.'],
            ['4/2 = 2', 'Une probabilité ne dépasse jamais 1 : on divise par toutes les cases.'],
          ],
          why: 'Un événement et son contraire ont des probabilités dont la somme est 1.',
        }),
        line({
          tag: 'La fréquence',
          t: '108 ÷ 600 = 0,18 : proche de 1/6, le modèle tient.',
          ask: 'Fréquence de « pile et rouge » ?',
          ok: '108 ÷ 600 = 0,18',
          at: 0,
          others: [
            ['600 ÷ 108 ≈ 5,6', 'On divise l’effectif par le nombre d’essais, pas l’inverse.'],
            ['108', '108 est un effectif : la fréquence le compare aux 600 essais.'],
          ],
          why: 'Sur un grand nombre d’essais, la fréquence s’approche de la probabilité.',
        }),
      ],
    },
  ],

  // ── the quick quiz: automatisms without a calculator, one tap each, the reason right after
  quiz: [
    {
      lesson: 'etendue',
      q: 'La série $4$ ; $9$ ; $2$ ; $7$ a pour étendue…',
      choices: [['7', 1], ['5'], ['9']],
      why: '$9 - 2 = 7$ : la plus grande valeur moins la plus petite.',
    },
    {
      lesson: 'etendue',
      q: 'La médiane de la série rangée $3$ ; $5$ ; $8$ ; $10$ ; $14$ est…',
      choices: [['5'], ['8', 1], ['40']],
      why: 'Cinq valeurs rangées : la 3e a deux valeurs avant elle et deux après.',
    },
    {
      lesson: 'etendue',
      q: 'Cinq notes ont pour somme $60$. Leur moyenne est…',
      choices: [['300'], ['55'], ['12', 1]],
      why: '$60 \\div 5 = 12$.',
    },
    {
      lesson: 'histogramme',
      q: 'La valeur $20$ appartient à la classe…',
      choices: [['de 10 à moins de 20'], ['de 20 à moins de 30', 1], ['aux deux classes']],
      why: 'La borne de gauche d’une classe est comprise, celle de droite ne l’est pas.',
    },
    {
      lesson: 'histogramme',
      q: 'Les classes d’un histogramme ont la même amplitude. La hauteur d’une barre donne…',
      choices: [['l’effectif de la classe', 1], ['l’amplitude de la classe'], ['la moyenne de la classe']],
      why: 'Plus une classe contient de valeurs, plus sa barre est haute.',
    },
    {
      lesson: 'histogramme',
      q: 'L’amplitude de la classe $[15\\,;25[$ est…',
      choices: [['40'], ['25'], ['10', 1]],
      why: '$25 - 15 = 10$.',
    },
    {
      lesson: 'une',
      q: 'Un sac contient $3$ jetons rouges et $5$ jetons bleus. La probabilité de tirer un rouge est…',
      choices: [['3/5'], ['3/8', 1], ['1/3']],
      why: '$3$ jetons rouges sur $3 + 5 = 8$ jetons.',
    },
    {
      lesson: 'une',
      q: 'Une probabilité est toujours comprise entre…',
      choices: [['0 et 1', 1], ['1 et 100'], ['−1 et 1']],
      why: '$0$ pour un événement impossible, $1$ pour un événement certain.',
    },
    {
      lesson: 'une',
      q: 'La probabilité d’un événement est $0{,}3$. Celle de son contraire est…',
      choices: [['0,3'], ['1,3'], ['0,7', 1]],
      why: '$1 - 0{,}3 = 0{,}7$.',
    },
    {
      lesson: 'deux',
      q: 'On lance deux dés à $6$ faces. Le tableau à double entrée des issues a…',
      choices: [['12 cases'], ['36 cases', 1], ['6 cases']],
      why: '$6$ lignes et $6$ colonnes : $6 \\times 6 = 36$.',
    },
    {
      lesson: 'deux',
      q: 'On lance deux pièces équilibrées. La probabilité d’obtenir deux fois pile est…',
      choices: [['1/4', 1], ['1/2'], ['1/3']],
      why: 'Quatre cases de même chance, une seule avec deux fois pile.',
    },
    {
      lesson: 'deux',
      q: 'Deux roues sont numérotées $1$, $2$, $3$. La probabilité que la somme vaille $6$ est…',
      choices: [['1/3'], ['1/6'], ['1/9', 1]],
      why: 'Une seule case sur $9$ : $(3\\,;3)$.',
    },
    {
      lesson: 'frequence',
      q: 'Sur $200$ lancers, pile est sorti $90$ fois. Sa fréquence est…',
      choices: [['0,9'], ['0,45', 1], ['110']],
      why: '$90 \\div 200 = 0{,}45$.',
    },
    {
      lesson: 'frequence',
      q: 'Quand on répète une expérience un très grand nombre de fois, la fréquence d’une issue…',
      choices: [['se stabilise près de sa probabilité', 1], ['augmente toujours'], ['finit par valoir 1']],
      why: 'Plus les essais sont nombreux, plus la fréquence se rapproche de la probabilité.',
    },
    {
      lesson: 'frequence',
      q: 'Un dé équilibré est lancé $600$ fois. Chaque face est attendue environ…',
      choices: [['600 fois'], ['6 fois'], ['100 fois', 1]],
      why: '$600 \\div 6 = 100$ : six faces de même chance se partagent les lancers.',
    },
  ].map((q) => ({
    ...q,
    q: fr(q.q),
    why: fr(q.why),
    choices: q.choices.map(([t, ok]) => ({ t: fr(t), ok: Boolean(ok) })),
  })),
};
