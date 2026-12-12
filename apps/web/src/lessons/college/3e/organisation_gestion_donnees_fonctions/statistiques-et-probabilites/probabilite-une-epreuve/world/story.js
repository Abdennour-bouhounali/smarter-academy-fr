/**
 * « Le samedi des jeux » — the STORY of `probabilite-une-epreuve` in its flat world `games-saturday` (kit2d):
 * everything the engine plays, nothing it draws. Design: docs/reports/DESIGN_2D_PROBABILITE_UNE_EPREUVE.md.
 * A Saturday of games in the town. Three places open their tables to the collège's 3e; at each one somebody needs to
 * know whether a game is FAIR, and how many chances a player has. Zéro helps them, always forward:
 *   1 « L'atelier des dés »        (P1) the woodwork workshop of the maison de quartier: stickers on a die's NET, folded
 *                                   and thrown — the faces of one drawing grouped in a column ARE its chances; four
 *                                   animals on six faces never share them; a wooden block 2 × 3 × 5 tipped by hand;
 *   2 « La table des mots »        (P2) the médiathèque's word table: a bag of letter tiles poured, the tiles that make
 *                                   him play again carried onto a RACK graduated from 0 to 1 — a tile is 1/n of it;
 *   3 « La salle des aventuriers » (P3) the maison des jeunes' role-play room: a 20-faced die dropped in a tower, its
 *                                   faces laid as a RING and flipped — the two arcs pulled apart and pushed back make
 *                                   the whole die: p(A) + p(non A) = 1.
 * The opening question — Clara (a consonant among 32 tiles, 11 of them vowels) or Ewen (at least 5 on a 12-faced die) —
 * is proved at the end as a brevet copy: 63/96 against 64/96. Every number is computed again by `story.test.js`.
 * Rules: a wrong answer is told by HIS value, never followed by the right one; no clock; choices dealt anew. The word
 * « équiprobables » is born in place 1's DIRE, « issues favorables / possibles » and p(A) in place 2's, « événement
 * contraire » and « non A » in place 3's. No money, no bet, no prize: a game is won or lost, nothing is staked.
 * French typography is set by `deep()` below.
 */
import { voiceOf } from './voice';

/** French punctuation outside the formulas (narrow no-break space before ? ! ;, no-break space in « », before : and %). PURE. */
const frPunct = (s) =>
  s
    .split(/(\$[^$]*\$)/)
    .map((part, i) =>
      i % 2
        ? part
        : part
            .replace(/ ([?!;])/g, ' $1')
            .replace(/ :/g, ' :')
            .replace(/ %/g, ' %')
            .replace(/« /g, '« ')
            .replace(/ »/g, ' »'),
    )
    .join('');
const deep = (v) =>
  typeof v === 'string'
    ? frPunct(v)
    : typeof v === 'function'
      ? (...a) => deep(v(...a))
      : Array.isArray(v)
        ? v.map(deep)
        : v && typeof v === 'object'
          ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, deep(x)]))
          : v;

const r = (text) => ({ text, right: true });
const w = (text, why, family) => ({ text, why, ...(family ? { family } : {}) });
const f = (a, b) => `$\\dfrac{${a}}{${b}}$`;
const BASE = '/courses/college';

/** The numbers of the story, re-computed by `story.test.js`. */
// the opening question: Clara's bag and Ewen's die
export const OPENING = { tiles: 32, vowels: 11, faces: 12, atLeast: 5 };
// place 1: the dice of the workshop
export const ANIMALS3 = ['lapin', 'tortue', 'renard'];
export const ANIMALS4 = ['lapin', 'tortue', 'renard', 'herisson'];
export const DIE321 = [3, 2, 1];
export const ATELIER_PREDICT = [
  { n: 8, counts: [3, 3, 2], animals: ['lapin', 'tortue', 'renard'] },
  { n: 10, counts: [2, 2, 2, 2, 2], animals: ['lapin', 'tortue', 'renard', 'herisson', 'chouette'] },
  { n: 12, counts: [4, 4, 4], animals: ['lapin', 'tortue', 'renard'] },
  { n: 12, counts: [5, 4, 3], animals: ['lapin', 'tortue', 'renard'] },
];
export const BLOCK = [2, 3, 5];
// place 2: the bags of the word table
export const WORD1 = 'MEDIATHEQUE';
export const WORD2 = 'JEUX DE SOCIETE';
export const MOTS_PREDICT = [
  { word: 'DOMINOS', event: 'O', say: 'tirer un O' },
  { word: 'MOTS CROISES', event: 'S', say: 'tirer un S' },
  { word: 'MOTS FLECHES', event: 'consonne', say: 'tirer une consonne' },
  { word: 'MANCALA', event: 'A', say: 'tirer un A' },
];
export const RACK21 = { n: 21, p: [3, 7] };
export const NOAM_BAG = { n: 23, vowels: 9 };
// place 3: the ring of the 20-faced die
export const BRIDGE = { n: 20, need: 7 };
export const DRAGON = 0.3;
export const AVENTURE_PREDICT = [
  { n: 20, a: 1, say: 'obtenir 20', not: 'ne pas obtenir 20' },
  { n: 17, a: 6, say: 'tirer une émeraude', not: 'ne pas tirer une émeraude', gems: true },
  { dec: 0.42, say: 'la porte est piégée', not: 'la porte n’est pas piégée' },
];
export const FORD = 0.9;
export const GEMS = { n: 29, rubies: 10 };

const STORY0 = {
  title: 'Le samedi des jeux',
  subtitle: 'Des dés, des tuiles, un anneau',
  lead: '🎲 Le samedi des jeux',
  hello:
    'Aujourd’hui, c’est le samedi des jeux ! Trois tables ouvrent pour les 3e : je dois dire si leurs jeux sont justes.',
  // ── l’accroche: ONE real problem, answered by instinct, proved at the end ──
  hook: {
    ask: 'Au défi de la maison des jeunes, Clara gagne si elle tire une consonne dans un sac de 32 tuiles, dont 11 voyelles. Ewen gagne s’il obtient au moins 5 avec un dé à 12 faces. Qui a le plus de chances de gagner ?',
    answers: [
      ['clara', 'Clara : elle a plus de bonnes tuiles qu’Ewen de bons numéros'],
      ['ewen', 'Ewen'],
      ['same', 'Ils ont autant de chances'],
    ],
    after: 'Réponse notée. On la vérifiera ce soir. En route pour l’atelier !',
    right: 'ewen',
    key: 'contraire',
    proved: '$\\dfrac{64}{96} > \\dfrac{63}{96}$',
    // what the question's picture draws (the world's `art.hook`): Clara's bag and Ewen's die, nothing of the answer
    scene: OPENING,
    closeSay: 'Dernière étape : Clara et Ewen, comme au brevet. Tu as tout pour conclure.',
    problem: {
      ask: 'Clara tire au hasard une tuile d’un sac de 32 tuiles indiscernables au toucher, dont 11 voyelles : elle gagne avec une consonne. Ewen lance un dé équilibré à 12 faces numérotées de 1 à 12 : il gagne avec au moins 5. 1) Calculer la probabilité que Clara gagne. 2) Calculer la probabilité qu’Ewen perde, puis qu’il gagne. 3) Qui a le plus de chances de gagner ? Justifier.',
      lines: [
        '$p(\\text{consonne}) = 1 - \\dfrac{11}{32}$, c’est [[21]] sur $32$.',
        'Ewen perd s’il obtient moins de 5 : c’est [[4]] sur $12$. Il gagne : [[8]] sur $12$.',
        'Sur $96$ : Clara [[63]] sur $96$, Ewen [[64]] sur $96$.',
        'Conclusion : [[Ewen|Clara|Personne]] a le plus de chances de gagner.',
      ],
    },
  },
  // ── the check-up: what the lesson stands on, the easy questions first; never evidence ──
  check: {
    title: 'Le check-up',
    intro: 'Avant les tables de jeux, on vérifie ce que tu sais déjà : le vocabulaire du hasard et les fractions.',
    topics: {
      vocabulaire: { name: 'Vocabulaire des probabilités' },
      calculer: { name: 'Calculer une probabilité' },
      irreductible: {
        name: 'Fraction irréductible',
        path: `${BASE}/3e/nombres_calculs/multiples-et-diviseurs/fraction-irreductible`,
      },
      fractions: {
        name: 'Calculer avec des fractions',
        path: `${BASE}/3e/nombres_calculs/resoudre-des-equations/calculer-avec-des-fractions`,
      },
    },
    questions: [
      {
        topic: 'vocabulaire',
        q: 'On lance un dé : une issue, c’est…',
        right: 'un résultat possible',
        wrong: [
          ['le nombre de lancers', 'On ne lance qu’une fois : une issue est ce que le dé montre.'],
          ['la probabilité', 'La probabilité est un nombre de 0 à 1 ; une issue est un résultat.'],
        ],
      },
      {
        topic: 'calculer',
        q: 'Un événement impossible a pour probabilité…',
        right: '$0$',
        wrong: [
          ['$1$', '1, c’est un événement certain.'],
          ['$\\dfrac{1}{2}$', 'Une chance sur deux, ce serait possible.'],
        ],
      },
      {
        topic: 'fractions',
        q: '$\\dfrac{3}{3}$ vaut…',
        right: '$1$',
        wrong: [
          ['$3$', 'Trois tiers font un seul entier.'],
          ['$0$', 'Trois parts sur trois : rien ne manque.'],
        ],
      },
      {
        topic: 'irreductible',
        q: '$\\dfrac{15}{25}$, simplifiée, c’est…',
        right: '$\\dfrac{3}{5}$',
        wrong: [
          ['$\\dfrac{5}{3}$', 'Cette fraction dépasse 1, et 15 est plus petit que 25.'],
          ['$\\dfrac{1}{5}$', 'Le numérateur n’a pas été divisé par le même nombre que le dénominateur.'],
        ],
      },
      {
        topic: 'fractions',
        q: '$1 - \\dfrac{4}{13}$ vaut…',
        right: '$\\dfrac{9}{13}$',
        wrong: [
          ['$\\dfrac{3}{13}$', 'Ce serait 4 moins 1 treizièmes : 1 vaut treize treizièmes.'],
          ['$\\dfrac{9}{12}$', 'Le dénominateur ne change pas quand on retire des treizièmes.'],
        ],
      },
      {
        topic: 'fractions',
        q: 'La plus grande : $\\dfrac{3}{5}$ ou $\\dfrac{7}{11}$ ?',
        right: '$\\dfrac{7}{11}$',
        wrong: [
          ['$\\dfrac{3}{5}$', 'Sur 55, elle fait 33 ; l’autre en fait 35.'],
          ['elles sont égales', 'Sur 55, l’une fait 33, l’autre 35.'],
        ],
      },
    ],
  },
  // ── the places, in order; `key`: the window each one opens; `module`: the pack's module it completes ──
  places: [
    {
      id: 'atelier',
      name: 'L’atelier',
      icon: '🎲',
      key: 'issues',
      module: 1,
      set: {
        animals3: ANIMALS3,
        animals4: ANIMALS4,
        die321: DIE321,
        dire1: [
          r('Non : le lapin occupe 3 faces, le renard 1'),
          w(
            'Oui : trois animaux, une chance sur trois chacun',
            'Le lapin est sur 3 faces et le renard sur une : leurs chances diffèrent.',
            'couleurs',
          ),
          w(
            'Oui : le dé est bien fait',
            'Bien fait, le dé donne la même chance à ses FACES, pas à ses dessins.',
            'objet',
          ),
        ],
        dire2: [
          r('Ses faces'),
          w(
            'Les dessins de ses faces',
            'Le dé à 3 lapins, 2 tortues et 1 renard a des dessins sans les mêmes chances.',
            'couleurs',
          ),
          w(
            'Les nombres de faces de chaque dessin',
            'Ce ne sont pas des issues : ce sont des comptes de faces.',
            'couleurs',
          ),
        ],
        predict: ATELIER_PREDICT,
        predWhy: [
          r('Les chances d’un dessin sont ses faces'),
          w('Chaque dessin a la même chance', 'Une colonne de 3 faces dépasse une colonne de 2.', 'couleurs'),
          w(
            'On compte toutes les faces',
            'Si on note le dessin, deux faces du même dessin font la même issue.',
            'couleurs',
          ),
        ],
        reverse: { n: 12, m: 4 },
        block: BLOCK,
        trap: [
          r('Non : ses faces ne sont pas pareilles, le pavé n’est pas équilibré'),
          w('Oui : il y a six faces', 'Six faces ne suffisent pas : il faut qu’elles soient pareilles.', 'objet'),
          w(
            'On ne peut rien dire',
            'Tu as vu le pavé quitter sa petite face bien plus facilement que sa grande : ses faces ne se valent pas.',
            'objet',
          ),
        ],
        word: 'BALLON',
        noamWhy: [
          r('Les 6 tuiles sont équiprobables ; les 5 lettres non : L est sur 2 tuiles'),
          w('Il a raison', 'L est sur deux tuiles, B sur une seule.', 'couleurs'),
          w('Il y a 4 issues', 'B, A, L, O, N : il y a bien cinq lettres différentes.', 'couleurs'),
        ],
        copy: {
          ask: 'Pour un jeu, Mme Delorme colle des autocollants sur un dé équilibré à 8 faces : 4 étoiles, 3 lunes et 1 soleil. On lance le dé et on note le dessin obtenu. 1) Combien d’issues cette expérience a-t-elle ? 2) Sont-elles équiprobables ? Justifier. 3) Si on note la face obtenue, combien d’issues équiprobables y a-t-il ?',
          lines: [
            'Les issues sont étoile, lune, soleil : [[3]] issues.',
            'Elles [[ne sont pas|sont]] équiprobables : l’étoile est sur [[4]] faces, le soleil sur une seule.',
            'Si on note la face, il y a [[8]] issues équiprobables, car le dé est [[équilibré|en bois|numéroté]].',
          ],
        },
      },
    },
    {
      id: 'mots',
      name: 'Les mots',
      icon: '🔤',
      key: 'compter',
      module: 2,
      set: {
        word1: WORD1,
        word2: WORD2,
        dire1: [
          r('Toutes les tuiles du sac : les issues possibles'),
          w(
            'Les lettres différentes',
            'MEDIATHEQUE n’a que 9 lettres différentes, et le chevalet a plus de cases.',
            'couleurs',
          ),
          w('Les voyelles', 'Les voyelles ne sont que 6 tuiles : les consonnes sont tirées aussi.', 'autres'),
        ],
        dire2: [
          r('Non : les favorables sont parmi les possibles'),
          w(
            'Oui, s’il y a beaucoup de consonnes',
            'Même un sac tout en consonnes remplit le chevalet jusqu’à 1, pas plus.',
            'sup-un',
          ),
          w('Oui, si l’événement a deux lettres', 'E ou S tient sur le même chevalet que le sac.', 'sup-un'),
        ],
        predict: MOTS_PREDICT,
        predWhy: [
          r('Les tuiles qui font rejouer, sur toutes les tuiles du sac'),
          w(
            'Les bonnes lettres sur les lettres différentes',
            'Deux tuiles de la même lettre sont deux issues.',
            'couleurs',
          ),
          w('Les bonnes tuiles sur les autres', 'Le chevalet a une case par tuile du sac, bonnes et autres.', 'autres'),
        ],
        reverse: RACK21,
        noam: NOAM_BAG,
        noamWhy: [
          r('Il a divisé par les autres tuiles, pas par toutes'),
          w('Il a oublié des voyelles', 'Il y en a bien 9.', 'autres'),
          w('Rien', 'Son 14 ne compte pas les voyelles du sac.', 'autres'),
        ],
        copy: {
          ask: 'Un sac contient 14 tuiles de lettres, indiscernables au toucher : 5 voyelles, dont deux « A », et 9 consonnes. On tire une tuile au hasard. 1) Pourquoi les issues sont-elles équiprobables ? 2) Calculer la probabilité de tirer une voyelle. 3) Calculer la probabilité de tirer un « A ».',
          lines: [
            'Les tuiles sont [[indiscernables au toucher|en bois|dans un sac]] : les issues sont équiprobables.',
            '$p(\\text{voyelle})$, c’est [[5]] sur [[14]].',
            '$p(\\text{A})$, c’est [[2]] sur [[14]] : simplifiée, [[1]] sur [[7]].',
          ],
        },
      },
    },
    {
      id: 'aventure',
      name: 'L’aventure',
      icon: '🐉',
      key: 'contraire',
      module: 3,
      set: {
        bridge: BRIDGE,
        dragon: DRAGON,
        dire1: [
          r('Elles sont moins nombreuses ; 1 moins leur probabilité donne celle de franchir'),
          w('Parce que tomber et franchir ont autant de chances', '6 faces font tomber, 14 font franchir.', 'bord'),
          w('Parce qu’on ne peut pas compter 14 faces', 'On peut ; c’est seulement plus long.', 'denominateur'),
        ],
        dire2: [
          r('$1$'),
          w('$20$', '20 compte les faces ; une probabilité ne dépasse pas 1.', 'sup-un'),
          w('Cela dépend de $A$', 'Le pont, le dragon : les deux arcs ont toujours fermé l’anneau.', 'bord'),
        ],
        predict: AVENTURE_PREDICT,
        predWhy: [
          r('Les deux arcs prennent tout l’anneau, une fois chacun'),
          w(
            'Le contraire a un autre dénominateur',
            'L’anneau garde toutes ses faces : le dénominateur reste.',
            'denominateur',
          ),
          w('Le contraire a la même probabilité', 'Un petit arc laisse un grand arc pour le contraire.', 'bord'),
        ],
        reverse: { n: 20, p: FORD },
        trap: [
          r('obtenir $10$ ou moins'),
          w('obtenir moins de $10$', 'La face 10 n’est ni dans A ni dans ton contraire.', 'bord'),
          w('obtenir $10$', 'Et la face 3 ? Elle n’est dans aucun des deux.', 'bord'),
        ],
        gems: GEMS,
        noamWhy: [
          r('Il a changé le dénominateur : les issues possibles restent les 29 gemmes'),
          w(
            'Il a oublié de retirer à 1',
            'Il a bien enlevé quelque chose : 29 moins 10, cela fait 19.',
            'denominateur',
          ),
          w('Rien', `${f(10, 29)} et ${f(10, 19)} ne font pas 1 à eux deux.`, 'denominateur'),
        ],
        copy: {
          ask: 'Dans le jeu d’Elsa, un sac contient 18 gemmes indiscernables au toucher : 5 rubis, 9 émeraudes et 4 saphirs. On tire une gemme au hasard. On appelle $R$ l’événement « tirer un rubis ». 1) Calculer $p(R)$. 2) Décrire l’événement contraire de $R$. 3) En déduire sa probabilité.',
          lines: [
            '$p(R)$, c’est [[5]] sur [[18]].',
            'Le contraire de $R$ est « [[ne pas tirer un rubis|tirer une émeraude|tirer un saphir]] ».',
            '$p(\\text{non } R) = 1 - p(R)$, c’est [[13]] sur [[18]].',
          ],
        },
      },
    },
  ],
  // ── the windows: what he has just lived, stated (A7), in the order of the pack's coach ──
  windows: {
    issues: {
      icon: '🎲',
      title: 'Des issues équiprobables',
      idea: 'Une issue est un résultat possible. Des issues sont équiprobables quand elles ont toutes autant de chances : les faces d’un dé équilibré, des tuiles indiscernables au toucher.',
      formula: '\\text{dé équilibré} : 6 \\text{ faces équiprobables}',
      method: [
        'Je liste les issues.',
        'Je regarde si l’objet est équilibré.',
        'Un dessin sur plusieurs faces a plus de chances.',
      ],
      trap: 'Trois animaux sur un dé ne font pas trois chances égales.',
      exam: {
        ask: 'Un dé équilibré à 6 faces porte 3 lapins, 2 tortues et 1 renard. On note l’animal. Les issues sont-elles équiprobables ?',
        answer: ['Trois issues : lapin, tortue, renard.', 'Non : le lapin est sur 3 faces, le renard sur une seule.'],
      },
      short: 'des issues qui ont toutes autant de chances',
      lab: { kind: 'etabli' },
    },
    compter: {
      icon: '🔤',
      title: 'Compter les issues',
      idea: 'Quand les issues sont équiprobables, la probabilité d’un événement est le nombre d’issues favorables divisé par le nombre d’issues possibles. C’est un nombre entre 0 et 1.',
      formula: 'p(\\text{consonne}) = \\dfrac{5}{11}',
      method: [
        'Je vérifie que les issues sont équiprobables.',
        'Je compte les favorables, puis toutes les issues.',
        'J’écris la fraction et je la simplifie si je peux.',
      ],
      trap: 'Diviser par les autres issues : le dénominateur compte TOUTES les issues.',
      exam: {
        ask: 'Un sac de 14 tuiles indiscernables au toucher contient 5 voyelles. On tire une tuile. Probabilité de tirer une voyelle ?',
        answer: ['5 issues favorables, 14 issues possibles.', `$p(\\text{voyelle}) = \\dfrac{5}{14}$`],
      },
      short: 'favorables sur possibles',
      lab: { kind: 'chevalet' },
    },
    contraire: {
      icon: '🐉',
      title: 'L’événement contraire',
      idea: 'L’événement contraire de $A$, noté « non $A$ », se réalise quand $A$ ne se réalise pas. À eux deux, ils prennent toutes les issues : leurs probabilités font 1.',
      formula: 'p(\\text{non } A) = 1 - \\dfrac{6}{20} = \\dfrac{14}{20}',
      method: [
        'Je nomme le contraire, sans oublier d’issue.',
        'Je retire $p(A)$ à 1.',
        'Le dénominateur ne change pas.',
      ],
      trap: `Écrire ${f(10, 19)} pour 1 moins ${f(10, 29)} : seules les issues favorables changent.`,
      exam: {
        ask: `On tire une gemme : $p(R) = \\dfrac{5}{18}$. Que vaut $p(\\text{non } R)$ ?`,
        answer: ['On retire à 1, le dénominateur reste 18.', '$p(\\text{non } R) = \\dfrac{13}{18}$'],
      },
      short: 'un et son contraire font 1',
      lab: { kind: 'anneau' },
    },
  },
  // ── the mistake families (A8) ──
  families: {
    couleurs: { name: 'Des dessins, des couleurs ou des lettres pris pour des issues équiprobables' },
    objet: { name: 'L’objet oublié : il doit être équilibré' },
    autres: { name: 'Une division par les autres issues' },
    'deux-fois': { name: 'Une issue comptée deux fois dans un événement' },
    'sup-un': { name: 'Une probabilité plus grande que 1' },
    denominateur: { name: 'Le dénominateur du contraire changé' },
    bord: { name: 'Un contraire qui oublie ou double une issue du bord' },
    effectifs: { name: 'Des effectifs comparés à la place des probabilités' },
  },
  // ── the last round: on the road, the sort, the opening problem written ──
  rush: {
    title: 'La dernière épreuve',
    intro: 'Cinq questions sur la route, quatre carnets à trier, puis le défi de Clara et Ewen.',
    questions: [
      {
        key: 'issues',
        q: 'Un dé équilibré à 12 faces : combien d’issues ?',
        right: '$12$',
        wrong: [
          ['$6$', 'Ce dé a deux fois plus de faces.'],
          ['$1$', 'Un lancer donne une issue, mais 12 sont possibles.'],
        ],
      },
      {
        key: 'compter',
        q: '19 tuiles dont 8 voyelles : $p(\\text{voyelle})$',
        right: '$\\dfrac{8}{19}$',
        wrong: [
          ['$\\dfrac{8}{11}$', 'Ton dénominateur compte les autres tuiles, pas toutes.'],
          ['$\\dfrac{11}{19}$', 'Ce numérateur compte les consonnes.'],
        ],
      },
      {
        key: 'contraire',
        q: '$p(A) = 0{,}4$ : $p(\\text{non } A)$',
        right: '$0{,}6$',
        wrong: [
          ['$0{,}4$', 'C’est la probabilité de $A$ lui-même.'],
          ['$1{,}4$', 'Une probabilité ne dépasse pas 1.'],
        ],
      },
      {
        key: 'compter',
        q: 'Un dé équilibré à 16 faces : $p(\\text{multiple de } 7)$',
        right: '$\\dfrac{2}{16}$',
        wrong: [
          ['$\\dfrac{7}{16}$', '7 n’est pas le nombre de multiples de 7 sur le dé.'],
          ['$\\dfrac{2}{7}$', 'Le dénominateur compte les 16 faces.'],
        ],
      },
      {
        key: 'issues',
        q: 'Les 4 tuiles de RIRE : les lettres R, I, E sont-elles équiprobables ?',
        right: 'non',
        wrong: [
          ['oui', 'R est sur deux tuiles, I sur une seule.'],
          ['chacune une chance sur 3', 'Les 4 tuiles se partagent les chances, et R en a deux.'],
        ],
      },
    ],
    // four notebooks: a line, its tray — each choice a reason (never a bare verdict)
    sort: [
      {
        key: 'issues',
        text: '🎲 Un dé équilibré à 12 faces ; on note la face. Ses issues…',
        choices: [
          r('sont équiprobables'),
          w('ne sont pas équiprobables', 'Équilibré, le dé donne la même chance à chaque face.', 'objet'),
        ],
      },
      {
        key: 'issues',
        text: '🦊 Le dé à 3 lapins, 2 tortues, 1 renard ; on note l’animal. Ses issues…',
        choices: [
          r('ne sont pas équiprobables'),
          w('sont équiprobables', 'Le lapin est sur 3 faces, le renard sur une seule.', 'couleurs'),
        ],
      },
      {
        key: 'compter',
        text: '🔤 Un sac de 15 tuiles indiscernables au toucher ; on note la tuile. Ses issues…',
        choices: [
          r('sont équiprobables'),
          w('ne sont pas équiprobables', 'Pareilles au toucher, les tuiles ont autant de chances.', 'objet'),
        ],
      },
      {
        key: 'issues',
        text: '🪵 Le pavé de bois numéroté de 1 à 6. Ses issues…',
        choices: [
          r('ne sont pas équiprobables'),
          w('sont équiprobables', 'Ses faces ne sont pas pareilles : 6, 10 et 15 cm².', 'objet'),
        ],
      },
    ],
  },
  // ── the places' fixed sentences (each one is a line of the voice; a function is built on HIS numbers: text only) ──
  talk: {
    atelier: {
      hello:
        'Voici l’atelier bois de la maison de quartier. Mme Delorme répare les dés du jeu « La course des animaux ».',
      goalFair: 'Un dé juste',
      goalFour: 'Quatre animaux',
      rule: 'un animal par face',
      first:
        'Le lapin, la tortue et le renard doivent avoir autant de chances d’avancer. Colle un animal sur chaque face.',
      stickQ: 'Colle un animal sur chaque face du patron.',
      stickHow: 'Glisse un autocollant sur une face. Pour l’enlever, ramène-le sur la feuille.',
      blank: 'Une face n’a pas d’animal.',
      foldBtn: 'Plier et lancer ▸',
      flickQ: 'Lance le dé : glisse-le sur le tapis.',
      flickHow: 'Ou clique sur le dé.',
      landed: (a) => `Le dé tombe sur une face : ${a}.`,
      issue:
        'Le dé est tombé sur une face : c’est une issue. Si on note l’animal, l’expérience a trois issues : lapin, tortue, renard.',
      even: 'Chaque animal est sur 2 faces des 6 : ils ont autant de chances. Merci !',
      uneven: (most, many, least, few) =>
        `Le ${most} est sur ${many} faces, le ${least} sur ${few === 1 ? 'une seule' : few} : ils n’ont pas autant de chances.`,
      none: (a) => `Le ${a} n’est sur aucune face : il n’avancera jamais.`,
      again: 'Change des autocollants, puis plie et lance encore.',
      four: 'Le hérisson entre dans le jeu. Même chose avec quatre animaux.',
      fourNo: 'Avec 6 faces, quatre animaux ne peuvent pas avoir autant de faces chacun.',
      octa: 'Mme Delorme apporte un dé à huit faces. Son patron : huit triangles.',
      octaOk: 'Chaque animal est sur 2 faces des 8. Merci !',
      dire: 'Regarde ce dé : 3 lapins, 2 tortues, 1 renard.',
      dire1Q: 'Sur ce dé, si on note l’animal, les trois issues ont-elles autant de chances ?',
      named1: 'Oui. Des issues qui ont toutes autant de chances sont dites équiprobables.',
      dire2Q: 'Sur un dé équilibré, qu’est-ce qui est toujours équiprobable ?',
      named2: 'Oui ! Un dé équilibré donne la même chance à chacune de ses faces.',
      predict: 'Mme Delorme montre des dés déjà collés. Annonce leurs issues AVANT qu’on les lance.',
      eyeQ: 'À l’œil : ces dessins ont-ils autant de chances ?',
      countQ: 'Si on note le dessin, combien d’issues ?',
      countSmall: 'tape le nombre',
      countFaces:
        'Tu as compté les faces ; si on note le dessin, on compte les dessins différents. Un autre dé arrive.',
      countNo: 'Ton nombre ne correspond pas aux colonnes de dessins du patron. Un autre dé arrive.',
      equiQ: 'Ces issues sont-elles équiprobables ?',
      equiNo: (a, b) => `Le ${a} n’a pas autant de faces que le ${b}. Un autre dé arrive.`,
      equiYes: 'Chaque animal a le même nombre de faces. Un autre dé arrive.',
      predOk: 'Le dé est lancé, ses faces se rangent en colonnes : bien vu !',
      whyQ: 'Pourquoi ?',
      reverse: 'Mme Delorme veut un dé à 12 faces pour quatre animaux équiprobables.',
      reverseQ: 'Combien de faces par animal ?',
      reverseSmall: 'tape le nombre',
      reverseBlank: (left) => `Il reste ${left} faces sans animal.`,
      reverseOver: (need) => `Il faudrait ${need} autocollants pour 12 faces.`,
      reverseOk: 'Les douze faces sont pleines, les quatre colonnes égales. Merci !',
      trap: 'Noam a taillé un dé dans un pavé de bois de 2 cm sur 3 cm sur 5 cm, et numéroté ses faces de 1 à 6.',
      tipQ: 'Fais basculer le pavé, puis le vrai dé.',
      tipHow: 'Tire la poignée d’un objet : il penche autour de son arête.',
      turnBtn: 'Tourner le pavé ↻',
      tipped: (deg) => `Il bascule à ${deg}°.`,
      back: (deg) => `Lâché à ${deg}°, il retombe sur la même face.`,
      trapQ: 'Six faces numérotées : six issues équiprobables ?',
      trapOk: 'Oui. Ses faces ne sont pas pareilles : 6, 10 et 15 cm². Le pavé n’est pas équilibré.',
      noam: 'Sur l’étagère, Noam taille les tuiles du jeu « Le mot éclair » : les six tuiles de BALLON.',
      noamSays: 'Noam écrit : « On tire une tuile : 5 lettres différentes, donc 5 issues équiprobables. »',
      noamHow: 'Touche les tuiles de BALLON.',
      noamQ: 'Qu’en dis-tu ?',
      noamOk: 'Oui. Les 6 tuiles sont équiprobables ; les 5 lettres non : L est sur 2 tuiles.',
      copy: 'Dernière étape de l’atelier : des autocollants, comme au brevet.',
    },
    mots: {
      hello: 'Voici la table des jeux de mots de la médiathèque. Bilal y anime « Le mot éclair ».',
      goalOne: 'Le mot éclair',
      goalTwo: 'Plusieurs lettres',
      rule: 'une tuile, une case du chevalet',
      first:
        'On tire une tuile sans regarder. Si c’est une consonne, on rejoue. Quelle part des chances a-t-on de rejouer ?',
      bag1: 'Le sac contient les tuiles de MEDIATHEQUE, comme la maison où nous sommes.',
      pourQ: 'Verse le sac sur le plateau.',
      pourHow: 'Glisse le sac sur le plateau, ou clique dessus.',
      poured: (n) => `${n} tuiles : le chevalet a ${n} cases.`,
      layQ: 'Pose sur le chevalet les tuiles qui font rejouer.',
      layHow: 'Glisse une tuile sur le chevalet. Pour la reprendre, ramène-la sur le plateau.',
      vowel: (c) => `${c} n’est pas une consonne.`,
      notIt: (c) => `${c} ne fait pas rejouer.`,
      laid: 'Les tuiles sont pareilles au toucher : chacune a autant de chances. Combien de chances de rejouer ?',
      fracQ: 'Quelle part des chances de rejouer ?',
      fracSmall: 'tape le numérateur, puis le dénominateur',
      frac56: 'Ton 6 compte les voyelles ; les consonnes sont dans le sac aussi.',
      frac59: 'Ton 9 compte les lettres différentes ; le sac a plus de tuiles.',
      over1: 'Ta fraction dépasse 1 : le chevalet n’a pas tant de place.',
      denNo: 'Ton dénominateur n’est pas le nombre de cases du chevalet.',
      numNo: 'Ton numérateur n’est pas le nombre de tuiles posées.',
      fracOk: 'Cinq tuiles sur onze. Merci !',
      two: 'Un nouveau sac : les treize tuiles de JEUX DE SOCIETE. Bilal change la règle : tu rejoues si tu tires un E.',
      eOk: 'Quatre E sur treize tuiles.',
      es: 'Maintenant, tu rejoues avec un E ou un S.',
      esOk: 'Un événement peut réunir plusieurs issues : toutes ses tuiles font rejouer.',
      dire: 'Reviens au sac MEDIATHEQUE.',
      dire1Q: 'Pour $\\dfrac{5}{11}$, que compte le $11$ ?',
      named1:
        'Oui. Les tuiles posées sont les issues favorables, toutes les tuiles les issues possibles : $p(\\text{consonne}) = \\dfrac{5}{11}$.',
      dire2Q: 'Une probabilité peut-elle dépasser 1 ?',
      named2: 'Oui ! Un chevalet vide, un événement impossible : 0. Un chevalet plein, un événement certain : 1.',
      predict: 'Bilal montre d’autres sacs, fermés. Annonce la part des chances AVANT de verser.',
      pinQ: 'Où tombera la part des chances ?',
      pinHow: 'Glisse l’aiguille le long du chevalet.',
      pinBtn: 'C’est mon avis ▶',
      pFracQ: (word, say) => `Sac ${word} : $p(\\text{${say}})$ ?`,
      pDen: 'Ton dénominateur n’est pas le nombre de tuiles du sac. Un autre sac arrive.',
      pNum: 'Ton numérateur n’est pas le nombre de tuiles qui font rejouer. Un autre sac arrive.',
      predOk: 'Les tuiles volent sur le chevalet : la marque tombe sur ta fraction. Bien vu !',
      whyQ: 'Pourquoi ?',
      reverse: 'Bilal veut un sac de 21 tuiles où l’on rejoue avec $\\dfrac{3}{7}$ des chances, en tirant une voyelle.',
      reverseQ: 'Combien de voyelles faut-il dans le sac ?',
      reverseSmall: 'tape le nombre',
      reverseNo: (k, where) => `$\\dfrac{${k}}{21}$ n’est pas $\\dfrac{3}{7}$ : la marque s’arrête plus ${where}.`,
      reverseOk: '$\\dfrac{9}{21} = \\dfrac{3}{7}$ : le compte est bon.',
      trap: 'Retour au sac JEUX DE SOCIETE. Tu rejoues avec un E ou une voyelle.',
      trapQ: 'Combien d’issues favorables ?',
      trapSmall: 'tape le nombre',
      trapTwice: 'Un E est déjà une voyelle : on ne pose pas une tuile deux fois.',
      trapE: 'Les autres voyelles font rejouer aussi.',
      trapNo: (v) => `Avec ${v}, le chevalet n’a pas autant de tuiles qui font rejouer.`,
      trapOk: 'Oui : les sept voyelles sont sur le chevalet, chacune une fois.',
      noam: 'Le sac de Noam a 23 tuiles, dont 9 voyelles. Il écrit : $p(\\text{voyelle}) = \\dfrac{9}{14}$.',
      noamQ: 'Qu’a-t-il fait ?',
      fixQ: 'Écris la bonne probabilité de tirer une voyelle.',
      fixSmall: 'tape le numérateur, puis le dénominateur',
      fixDen: 'Ton dénominateur ne compte pas toutes les tuiles du sac.',
      fixNum: 'Ton numérateur n’est pas le nombre de voyelles.',
      fixOk: 'Oui : 9 voyelles sur 23 tuiles.',
      copy: 'Dernière étape de la table : un sac de lettres, comme au brevet.',
    },
    aventure: {
      hello:
        'Voici la salle des aventuriers de la maison des jeunes. Elsa mène sa partie : un pont au-dessus d’un ravin.',
      goalBridge: 'Le pont',
      goalDragon: 'Le dragon dort-il ?',
      rule: 'tout l’anneau : 1',
      first: 'Pour franchir le pont, il faut au moins 7 au dé. Lance le dé dans la tour.',
      dropQ: 'Glisse le dé dans la tour.',
      dropHow: 'Ou clique sur le dé.',
      crosses: (n) => `${n} : le héros franchit le pont !`,
      falls: (n) => `${n} : le héros tombe dans le ravin !`,
      chance: 'Une partie, une issue. Quelle chance de franchir le pont ? Les vingt faces du dé sont posées en anneau.',
      idea: 'Compter les faces de 7 à 20… ou retourner celles qui font tomber ?',
      flipQ: 'Retourne les faces qui font tomber.',
      flipHow: 'Clique sur une face pour la retourner.',
      flipBack: (n) => `Avec ${n}, on franchit le pont.`,
      fallQ: 'Quelle probabilité de tomber ?',
      fallSmall: 'tape le numérateur, puis le dénominateur',
      fallBlue: 'Ton numérateur compte les faces bleues : ce sont celles qui font franchir.',
      fallDen: 'Ton dénominateur ne compte pas toutes les faces du dé.',
      fallNum: 'Ton numérateur ne compte pas les faces grises.',
      crossQ: 'Et la probabilité de franchir ?',
      crossOnFall: 'Ton 6 compte les faces qui font tomber ; le dé en a plus.',
      crossEdge: 'Ton 13 ne compte pas toutes les faces bleues : la face 7 fait franchir aussi.',
      crossNo: 'Ton numérateur ne compte pas les faces bleues.',
      splitQ: 'Sors l’arc gris de l’anneau, puis remets-le.',
      splitHow: 'Glisse l’arc gris, ou clique dessus.',
      closed: 'L’anneau se referme : $\\dfrac{6}{20} + \\dfrac{14}{20} = \\dfrac{20}{20}$, et $\\dfrac{20}{20} = 1$.',
      notCross: 'Tomber, c’est quand on ne franchit pas.',
      dragon: 'Pas de dé cette fois : la carte d’Elsa dit que la probabilité que le dragon dorme est $0{,}3$.',
      dragQ: 'Tire le bout de l’arc jusqu’à la part du dragon qui dort.',
      dragHow: 'Glisse la poignée autour de l’anneau, ou tape le nombre.',
      dragNo: (v) => `Ton arc fait ${v} : ce n’est pas la part de la carte.`,
      notSleepQ: 'Et la probabilité qu’il ne dorme pas ?',
      notSleepSmall: 'tape le nombre',
      sleep: 'Et qu’il ne dorme pas ?',
      dragonSame: 'C’est la part du dragon qui dort.',
      dragonOver: 'Ton arc et celui de la carte dépassent l’anneau.',
      dragonShort: 'Ton arc laisse un trou dans l’anneau.',
      dragonOk: 'Ici, on ne peut pas compter : on retire à 1.',
      same: 'Et $0{,}3$, c’est $\\dfrac{6}{20}$ : le même partage que le pont.',
      dire: 'Reviens au pont.',
      dire1Q: 'Au pont, pourquoi as-tu retourné les faces qui font tomber ?',
      named1:
        'Oui. Tomber est l’événement contraire de franchir. Le contraire de $A$ se note « non $A$ », et $p(\\text{non } A) = 1 - p(A)$.',
      dire2Q: 'Que vaut $p(A) + p(\\text{non } A)$ ?',
      named2: 'Oui ! Un événement et son contraire ferment toujours l’anneau.',
      predict: 'Elsa montre d’autres cartes. Annonce la probabilité du contraire AVANT de faire tourner l’anneau.',
      eyeQ: 'Le contraire aura-t-il plus ou moins de chances que $A$ ?',
      pQ: (say, not) => `La carte : $p(\\text{${say}})$. Que vaut $p(\\text{${not}})$ ?`,
      pSmall: 'tape le nombre',
      pDen: 'Ton dénominateur a changé ; l’anneau, lui, a toujours toutes ses faces. Une autre carte arrive.',
      pOver: 'Ton arc et celui de la carte dépassent l’anneau. Une autre carte arrive.',
      pShort: 'Ton arc laisse un trou dans l’anneau. Une autre carte arrive.',
      predOk: 'Les deux arcs ferment l’anneau : bien vu !',
      whyQ: 'Pourquoi ?',
      reverse: 'Elsa veut que l’on franchisse un gué avec une probabilité de $0{,}9$, avec le dé à 20 faces.',
      reverseQ: 'Combien de faces doivent faire tomber ?',
      reverseSmall: 'tape le nombre',
      reverseNo: (k, v) => `Avec ${k} faces grises, l’arc bleu fait ${v}.`,
      reverseOk: '$\\dfrac{2}{20} = 0{,}1$ et $1 - 0{,}1 = 0{,}9$ : le gué se franchit avec au moins 3. Merci !',
      trap: 'Événement $A$ : obtenir plus de 10.',
      trapQ: 'Quel est son contraire ?',
      trapOk: 'Oui : obtenir 10 ou moins. Chaque face est dans $A$ ou dans son contraire, une seule fois.',
      noam: 'Le sac d’Elsa contient 29 gemmes, dont 10 rubis : $p(\\text{rubis}) = \\dfrac{10}{29}$. Noam écrit $p(\\text{pas un rubis}) = \\dfrac{10}{19}$.',
      noamHow: 'Touche les gemmes pour voir leur couleur.',
      noamQ: 'Qu’a-t-il fait ?',
      fixQ: 'Écris la bonne probabilité de ne pas tirer un rubis.',
      fixSmall: 'tape le numérateur, puis le dénominateur',
      fixDen: 'Les issues possibles restent les 29 gemmes.',
      fixNum: 'Ton numérateur ne compte pas les gemmes qui ne sont pas des rubis.',
      fixOk: 'Oui : 19 gemmes sur 29 ne sont pas des rubis.',
      copy: 'Dernière étape de la salle : un sac de gemmes, comme au brevet.',
    },
  },
};

export const STORY = deep(STORY0);
STORY.voice = voiceOf(STORY);
