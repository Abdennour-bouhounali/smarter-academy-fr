/**
 * « La pesée des cartables » — the STORY of `histogramme` in its flat world `schoolbag-day` (kit2d): everything the
 * engine plays, nothing it draws. Design: docs/reports/DESIGN_2D_HISTOGRAMME.md.
 * Mme Perrin, of the Département, has lockers for ONE collège: the one where the SHARE of 3e bags of 6 kg or more is
 * the largest. Zéro is a 3e delegate; his day has three stops, always forward:
 *   A « La pesée »        (P1) the hall of his collège: each bag weighed gives a TOKEN that falls in the column of its
 *                          1 kg band — a column's height counts the bags of its band; a mass on a bound opens a band;
 *   B « Les Tilleuls »    (P2) a library: a STRIP of masses cut where the class changes, each piece stood up IS a bar;
 *                          then a raw sheet sorted class by class — the sum of the heights is the number of bags;
 *   C « Le Département »  (P3) an office: a FRAME takes a group of bars (its count), then a square of 25 magnets
 *                          copied four times fills 44 cells of 100 (its frequency).
 * The opening question — les Acacias (12 of 25, 48 %) or la Rivière (18 of 40, 45 %) — is proved at the end as a
 * brevet copy. A mass is written in TENTHS of a kilogram (63 is 6,3 kg), as the world's maths reads it
 * (`gameworld/schoolbagDay/field.js`). Every number is computed again by `story.test.js`. Rules: a wrong answer is told
 * by HIS value, never followed by the right one; no clock; choices dealt anew. The words « classe », « borne »,
 * « histogramme » are born in the first window: place A says « colonne » and « tranche ». French typography is set by
 * `deep()` below.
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
/** A class as it is written: $[6\,;7[$. */
const cl = (a, b) => `$[${a}\\,;${b}[$`;

/** The numbers of the story, re-computed by `story.test.js`. */
// the two surveys of the opening question: classes of 1 kg from 2 kg to 9 kg
export const SURVEY = { start: 2, step: 1, count: 7 };
export const ACACIAS = [1, 2, 3, 7, 8, 3, 1];
export const RIVIERE = [1, 5, 7, 9, 8, 6, 4];
// place A: the 20 bags of 3e B, in the order they are weighed (his six first, then the fourteen that fall alone)
export const MINE = [45, 79, 60, 59, 30, 80];
export const OTHERS = [28, 36, 41, 49, 50, 52, 53, 54, 56, 57, 63, 66, 68, 74];
// place B: the strip of 3e A (in increasing order) and the raw sheet of Nolan's half group
export const POSTER = { start: 3, step: 1, count: 5 };
export const STRIP = [32, 38, 40, 43, 49, 50, 51, 52, 54, 56, 57, 59, 60, 63, 65, 68, 72, 77];
export const SHEET = [53, 60, 46, 74, 50, 67, 37, 58, 40, 62, 55];
// place C: the collège du Lac, 25 bags; the collège de la Plaine, 28 heavy bags of 40
export const LAC = [1, 5, 8, 7, 2, 1, 1];
export const PLAINE = { group: 28, total: 40 };

const STORY0 = {
  title: 'La pesée des cartables',
  subtitle: 'Une journée avec les délégués de 3e',
  lead: '🎒 La pesée des cartables',
  hello: 'Aujourd’hui, je suis délégué ! On pèse les cartables, et ce soir un collège recevra des casiers.',
  // ── l’accroche: ONE real problem, answered by instinct, proved at the end ──
  hook: {
    ask: 'Le Département a des casiers pour un seul collège : celui où la part des cartables de 6 kg ou plus est la plus grande. Voici les pesées des Acacias et de la Rivière. Qui aura les casiers ?',
    answers: [
      ['acacias', 'Les Acacias'],
      ['riviere', 'La Rivière'],
      ['unsure', 'Je ne sais pas encore'],
    ],
    after: 'Réponse notée. On la vérifiera ensemble ce soir. En route pour la pesée !',
    right: 'acacias',
    key: 'groupe',
    // what the question's picture draws (the world's `art.hook`): the two weighings, nothing of the answer
    surveys: {
      axis: SURVEY,
      series: [
        { name: 'Les Acacias', counts: ACACIAS },
        { name: 'La Rivière', counts: RIVIERE },
      ],
    },
    closeSay: 'Dernière étape : les Acacias et la Rivière, comme au brevet. Tu as tout pour conclure.',
    problem: {
      ask: 'Le Département donne des casiers au collège où la part des cartables d’au moins 6 kg est la plus grande. 1) Dans chaque collège, calcule la fréquence des cartables d’au moins 6 kg, en pourcentage. 2) Quel collège reçoit les casiers ? Justifie.',
      table: {
        head: ['Masse (kg)', cl(2, 3), cl(3, 4), cl(4, 5), cl(5, 6), cl(6, 7), cl(7, 8), cl(8, 9)],
        rows: [
          ['Les Acacias', ...ACACIAS.map(String)],
          ['La Rivière', ...RIVIERE.map(String)],
        ],
      },
      lines: [
        // three rows, each on ONE line of the page: taller, Zéro's card would cover « Vérifier ma copie »
        `La classe ${cl(6, 7)} est [[comprise|exclue]] : [[12]] cartables aux Acacias, [[18]] à la Rivière.`,
        'Je divise par [[25]] puis par [[40]] : les fréquences sont [[48]] % et [[45]] %.',
        'La plus grande fréquence donne les casiers [[aux Acacias|à la Rivière]].',
      ],
    },
  },
  // ── the check-up: what the lesson stands on, the easy questions first; never evidence. No topic has a lesson
  //    to send him to yet (the 5e and 6e lessons are not built): a topic without `path` shows its name alone ──
  check: {
    title: 'Le check-up',
    intro: 'Avant la pesée, on vérifie ce que tu sais déjà : encadrer un nombre, compter, calculer une fréquence.',
    topics: {
      encadrer: { name: 'Encadrer un nombre décimal' },
      effectifs: { name: 'Lire un effectif sur un diagramme' },
      frequence: { name: 'Calculer une fréquence' },
    },
    questions: [
      {
        topic: 'encadrer',
        q: '6,4 est compris entre…',
        right: '6 et 7',
        wrong: [
          ['5 et 6', '6,4 dépasse 6.'],
          ['7 et 8', '6,4 n’atteint pas 7.'],
        ],
      },
      {
        topic: 'effectifs',
        q: 'La barre « vélo » d’un diagramme monte à 9. Cela veut dire que…',
        right: '9 élèves viennent à vélo',
        wrong: [
          ['9 % des élèves viennent à vélo', 'Ce diagramme compte des élèves, pas des pourcentages.'],
          ['le trajet dure 9 min', 'Le diagramme ne mesure pas des durées.'],
        ],
      },
      {
        topic: 'effectifs',
        q: '4 élèves ont 13 ans, 9 ont 14 ans, 2 ont 15 ans. L’effectif total est…',
        right: '15 élèves',
        wrong: [
          ['42 élèves', '42 est une somme d’âges.'],
          ['9 élèves', '9, ce sont seulement ceux de 14 ans.'],
        ],
      },
      {
        topic: 'encadrer',
        q: 'Laquelle est vraie ?',
        right: '$5 \\leqslant 5 < 6$',
        wrong: [
          ['$4 \\leqslant 5 < 5$', 'Elle dit que 5 est plus petit que 5.'],
          ['$5 < 5 \\leqslant 6$', 'Son premier signe dit que 5 est plus petit que 5.'],
        ],
      },
      {
        topic: 'frequence',
        q: '6 élèves sur 30 jouent d’un instrument. La fréquence est…',
        right: '$\\dfrac{6}{30}$',
        wrong: [
          ['$\\dfrac{30}{6}$', 'Cette part est plus grande que 1.'],
          ['$6$', '6 compte des élèves ; il ne dit pas sur combien.'],
        ],
      },
      {
        topic: 'frequence',
        q: '$0{,}15$ en pourcentage, c’est…',
        right: '$15\\,\\%$',
        wrong: [
          ['$1{,}5\\,\\%$', '$1{,}5\\,\\%$, c’est $0{,}015$.'],
          ['$0{,}15\\,\\%$', 'Le signe % divise déjà par 100.'],
        ],
      },
    ],
  },
  // ── the places, in order; `key`: the window each one opens; `module`: the pack's module it completes ──
  places: [
    {
      id: 'pesee',
      name: 'La pesée',
      icon: '⚖️',
      key: 'classes',
      module: 1,
      set: {
        axis: SURVEY,
        mine: MINE,
        others: OTHERS,
        // the column whose height he reads (its left bound, in kg)
        read: 6,
        why6: [
          r('Une tranche commence à 6 et s’arrête avant 7'),
          w(
            '6 est plus près de 6 que de 5',
            '5,9 aussi est tout près de 6, et il est dans la colonne d’avant.',
            'droite',
          ),
          w('On peut choisir l’une ou l’autre', 'Le même cartable pourrait alors compter deux fois.', 'deux-fois'),
        ],
        height: [
          r('le nombre de cartables de sa tranche'),
          w(
            'la masse de son cartable le plus lourd',
            'La plus haute monte à 7, et aucun de ses cartables ne pèse 7 kg.',
            'valeur',
          ),
          w('la largeur de la tranche', 'Toutes les tranches font 1 kg, et les hauteurs sont différentes.', 'valeur'),
        ],
        // three pupils of 3e C try the scale: the height of ONE column typed before their grey tokens fall
        predict: [
          { masses: [62, 70, 59], col: 6 },
          { masses: [70, 80, 76], col: 7 },
          { masses: [79, 80, 83], col: 8 },
        ],
        predWhy: [
          r('Seules les masses de cette tranche montent la colonne'),
          w('Chaque nouveau cartable monte toutes les colonnes', 'Un cartable n’a qu’un jeton.', 'deux-fois'),
          w('On arrondit chaque masse au kilo', '5,9 deviendrait 6, et pourtant il pèse moins de 6 kg.', 'arrondi'),
        ],
        // the smudged token: the column it lies in
        reverse: 7,
        trap: [
          r('Non : 4,96 kg, c’est moins de 5 kg'),
          w('Oui : 4,96 s’arrondit à 5', 'On range la masse du cartable, pas son arrondi.', 'arrondi'),
          w(
            'Oui : entre les deux colonnes',
            'Un jeton a toujours une colonne : entre deux, il ne compte nulle part.',
            'deux-fois',
          ),
        ],
        // Hugo reads the column from 4 to 5 kg (3 tokens) and says 5
        hugo: { col: 4, says: 5 },
        hugoWhy: [
          r('Il a lu un nombre de l’axe des masses'),
          w('Rien : la colonne va jusqu’à 5', 'Compte ses jetons : il n’y en a pas 5.', 'valeur'),
          w('Il a oublié un jeton', 'Avec un oubli, son nombre serait trop petit. Le sien est trop grand.', 'oubli'),
        ],
        copy: {
          ask: 'Avant un voyage, on pèse les valises d’un groupe. On les range par tranches de 2 kg et on dessine une barre par tranche. 1) Dans quelle tranche compte-t-on une valise de 12 kg pile ? Justifie. 2) Combien de valises pèsent au moins 12 kg et moins de 14 kg ? 3) Combien de valises a-t-on pesées ?',
          table: {
            head: [
              'Masse $m$ (kg)',
              '$8 \\leqslant m < 10$',
              '$10 \\leqslant m < 12$',
              '$12 \\leqslant m < 14$',
              '$14 \\leqslant m < 16$',
              '$16 \\leqslant m < 18$',
            ],
            rows: [['Hauteur', '3', '6', '9', '4', '2']],
          },
          lines: [
            'La tranche de 10 à 12 kg [[ne contient pas|contient]] 12 kg pile : la valise est dans la tranche qui commence à [[12]] kg.',
            'Je lis la hauteur de la barre : [[9]] valises.',
            'J’additionne les hauteurs des cinq barres : on a pesé [[24]] valises.',
          ],
        },
      },
    },
    {
      id: 'tilleuls',
      name: 'Les Tilleuls',
      icon: '✂️',
      key: 'tracer',
      module: 2,
      set: {
        axis: POSTER,
        strip: STRIP,
        // Aya's own cut, shown: after the second square
        shown: 2,
        sheet: SHEET,
        dire: [
          r('Chaque masse est dans une barre, et une seule'),
          w('Parce qu’il y a cinq classes', 'Cinq classes, mais chaque case est un cartable.', 'valeur'),
          w('Parce que le plus lourd pèse 7,4 kg', 'La plus grande masse dit où s’arrête l’axe.', 'valeur'),
        ],
        // eight bags of 6e on a raw sheet: the height of ONE bar typed (a new sheet after a miss)
        predict: [
          { masses: [63, 44, 70, 56, 60, 71, 68, 37], lo: 6 },
          { masses: [50, 67, 59, 41, 60, 52, 75, 56], lo: 5 },
          { masses: [77, 62, 33, 69, 54, 70, 66, 48], lo: 7 },
        ],
        predWhy: [
          r('J’ai gardé les masses de la classe, sa borne de gauche comprise'),
          w('J’ai pris les masses qui se suivent sur la feuille', 'La feuille n’est pas rangée.', 'oubli'),
          w('J’ai compté ses deux bornes', 'La classe d’après compterait aussi sa première borne.', 'deux-fois'),
        ],
        hugoWhy: [
          r('Il a compté ces masses dans deux classes'),
          w('Rien : ses barres sont plus précises', 'Sa bande est plus longue que la feuille.', 'deux-fois'),
          w('Il a oublié des cartables', 'Un oubli rendrait sa bande plus courte.', 'oubli'),
        ],
        // a late bag, heavier than the poster's last bound
        late: 84,
        // 3e E's poster: a torn bar, 17 bags in all
        torn: { heights: [1, 2, null, 5, 1], total: 17 },
        copy: {
          ask: 'Le pluviomètre du collège a relevé la pluie de chaque jour, en mm : 2 ; 13 ; 7 ; 15 ; 0 ; 9 ; 5 ; 19 ; 11 ; 4 ; 10 ; 6. 1) Donne l’effectif de chaque classe d’amplitude 5, de 0 à 20. 2) Vérifie ton tableau. 3) Quelle classe a la plus haute barre ?',
          lines: [
            `${cl(0, 5)} : [[3]] ; ${cl(5, 10)} : [[4]] ; ${cl(10, 15)} : [[3]] ; ${cl(15, 20)} : [[2]].`,
            'La somme des hauteurs est [[12]] : chaque jour est compté [[une fois|deux fois]].',
            'La plus haute barre compte [[4]] jours : c’est la classe qui commence à [[5]] mm.',
          ],
        },
      },
    },
    {
      id: 'departement',
      name: 'Le Département',
      icon: '🗂️',
      key: 'groupe',
      module: 3,
      set: {
        axis: SURVEY,
        counts: LAC,
        // the groups he frames: [a, b[ in kg, said as Mme Perrin says them
        groups: [
          { a: 5, b: 9, say: 'au moins 5 kg' },
          { a: 2, b: 4, say: 'moins de 4 kg' },
          { a: 3, b: 5, say: 'au moins 3 kg et moins de 5 kg' },
        ],
        plaine: PLAINE,
        dire1: [
          r('Elle s’ouvre à 5, et 5 kg pile compte'),
          w('Sa barre est haute', 'La hauteur compte des cartables ; elle ne dit pas leur masse.', 'valeur'),
          w('On arrondit 5,4 à 5', 'Rien ne s’arrondit : la barre compte en entier.', 'arrondi'),
        ],
        dire2: [
          r('11 sur 25, c’est 44 sur 100'),
          w(
            'Il y a quatre fois plus de cartables lourds',
            'Le total aussi est copié quatre fois.',
            'effectif-frequence',
          ),
          w('On additionne 11 et 25', 'Cette somme compte les cartables lourds deux fois.', 'total'),
        ],
        // Mme Perrin names a group: its count, then its share, typed (a new group after a miss)
        predict: [
          { a: 4, b: 8, say: 'au moins 4 kg et moins de 8 kg' },
          { a: 2, b: 6, say: 'moins de 6 kg' },
          { a: 6, b: 9, say: 'au moins 6 kg' },
        ],
        predWhy: [
          r('J’ai divisé le groupe par les 25 cartables'),
          w('J’ai compté les barres du groupe', 'Les barres n’ont pas toutes la même hauteur.', 'mauvais-groupe'),
          w('J’ai pris la plus haute barre', 'Ton groupe réunit plusieurs barres.', 'mauvais-groupe'),
        ],
        // the collège du Pont, 25 bags: 76 % weigh less than 6 kg
        reverse: { percent: 76, total: 25 },
        trap: [
          r('On ne peut pas le lire ici'),
          w('21', `La classe ${cl(5, 6)} peut contenir 5,8 kg.`, 'dedans'),
          w('14', `La classe ${cl(5, 6)} peut contenir 5,2 kg.`, 'dedans'),
        ],
        hugoWhy: [
          r('Il a pris l’effectif pour la fréquence'),
          w('Rien : 11 cartables, c’est 11 %', '11 %, ce serait 11 cartables sur 100.', 'effectif-frequence'),
          w('Il fallait diviser 25 par 11', 'On trouverait plus que 1.', 'total'),
        ],
        copy: {
          // short on purpose: with its table the page is tall, and a taller one would slide under Zéro's verdict card
          ask: 'On chronomètre l’attente de 50 élèves à la cantine. 1) Combien d’élèves attendent au moins 15 minutes ? 2) Calcule la fréquence de ce groupe, en pourcentage. 3) Une deuxième file ouvre si cette fréquence atteint 30 %. Ouvrira-t-elle ? Justifie.',
          table: {
            head: ['Attente (min)', cl(0, 5), cl(5, 10), cl(10, 15), cl(15, 20), cl(20, 25)],
            rows: [['Effectif', '8', '12', '14', '9', '7']],
          },
          lines: [
            `La classe ${cl(15, 20)} est [[comprise|exclue]] : [[9]] et [[7]] font [[16]] élèves.`,
            'Je divise par l’effectif total, [[50]] : la fréquence est [[32]] %.',
            'Cette fréquence est [[plus grande|plus petite]] que 30 % : la deuxième file [[ouvrira|n’ouvrira pas]].',
          ],
        },
      },
    },
  ],
  // ── the windows: what he has just lived, stated (A7), in the order of the pack's coach ──
  windows: {
    classes: {
      icon: '🎒',
      title: 'Lire un histogramme',
      idea: 'Les valeurs sont regroupées en classes de même amplitude. Dans un histogramme, la hauteur d’une barre est l’effectif de sa classe. Les barres se touchent.',
      formula: '[6\\,;7[ \\quad : \\quad 6 \\leqslant m < 7',
      method: [
        'Je repère la classe : sa borne de gauche est dedans, celle de droite non.',
        'Je lis la hauteur de sa barre sur l’axe vertical.',
      ],
      trap: `Ranger 7 kg pile dans ${cl(6, 7)} : il ouvre la classe ${cl(7, 8)}.`,
      exam: {
        ask: `Classes ${cl(2, 4)}, ${cl(4, 6)}, ${cl(6, 8)}, ${cl(8, 10)} ; hauteurs 3 ; 9 ; 5 ; 2. Quel est l’effectif de ${cl(4, 6)} ? Et l’effectif total ?`,
        answer: ['$9$ valeurs.', '$3 + 9 + 5 + 2 = 19$ valeurs.'],
      },
      short: 'une barre par classe, sa hauteur est l’effectif',
      lab: { kind: 'classe', axis: SURVEY, masses: [...MINE, ...OTHERS] },
    },
    tracer: {
      icon: '✂️',
      title: 'Tracer un histogramme',
      idea: 'Je range chaque valeur dans une seule classe, je compte, puis je trace des barres collées. La somme des hauteurs est l’effectif total.',
      formula: '1 + 2 + 4 + 3 + 1 = 11',
      method: [
        'Je compte classe par classe, la borne de gauche comprise.',
        'Je vérifie que la somme est l’effectif total.',
        'Une valeur hors des classes : j’ajoute une classe.',
      ],
      trap: `Compter 5 kg pile dans ${cl(4, 5)} et dans ${cl(5, 6)}.`,
      exam: {
        ask: 'Range 3 ; 8 ; 5 ; 1 ; 6 ; 9 en classes d’amplitude 5 à partir de 0.',
        answer: [`${cl(0, 5)} : 2 ; ${cl(5, 10)} : 4.`, '$2 + 4 = 6$ : les 6 valeurs y sont.'],
      },
      short: 'chaque valeur dans une classe, et une seule',
      lab: { kind: 'tracer', axis: POSTER, masses: SHEET },
    },
    groupe: {
      icon: '🗂️',
      title: 'L’effectif et la fréquence d’un groupe',
      idea: 'J’additionne les effectifs des classes du groupe, puis je divise par l’effectif total : c’est sa fréquence.',
      formula: '\\dfrac{11}{25} = 0{,}44 = 44\\,\\%',
      method: [
        '« Au moins 5 » commence à la classe qui s’ouvre à 5 ; « moins de 5 » s’arrête juste avant.',
        'Je divise l’effectif du groupe par l’effectif total.',
        'Une borne au milieu d’une classe : le groupe ne se lit pas.',
      ],
      trap: 'Donner l’effectif comme fréquence : 11 cartables sur 25, ce n’est pas 11 %.',
      exam: {
        ask: 'Classes d’amplitude 5 à partir de 0 ; hauteurs 3 ; 6 ; 7 ; 4. Fréquence des valeurs d’au moins 10 ?',
        answer: ['$7 + 4 = 11$ valeurs sur $20$.', '$\\dfrac{11}{20} = 0{,}55$, soit $55\\,\\%$.'],
      },
      short: 'additionner les bonnes barres, diviser par le total',
      lab: { kind: 'groupe', axis: SURVEY, counts: LAC },
    },
  },
  // ── the mistake families (A8) ──
  families: {
    droite: { name: 'Une valeur sur une borne rangée dans la classe qu’elle ferme' },
    gauche: { name: 'La borne de gauche laissée hors de sa classe' },
    'deux-fois': { name: 'Une valeur comptée dans deux classes' },
    oubli: { name: 'Une valeur ou une classe oubliée' },
    arrondi: { name: 'La valeur arrondie rangée dans une classe' },
    valeur: { name: 'Une borne ou une masse lue comme une hauteur' },
    dedans: { name: 'Un groupe lu alors que sa borne est dans une classe' },
    'mauvais-groupe': { name: 'Une classe du groupe oubliée, ou une classe prise en trop' },
    'effectif-frequence': { name: 'L’effectif donné comme fréquence' },
    total: { name: 'Une division par un autre nombre que le total' },
  },
  // ── the last round: on the road, the sort, the opening problem written ──
  rush: {
    title: 'La dernière épreuve',
    intro: 'Cinq questions sur la route, quatre carnets à trier, puis le dossier des casiers.',
    questions: [
      {
        key: 'classes',
        q: 'Avec des classes d’amplitude 5 à partir de 0, la valeur 20 est dans…',
        right: cl(20, 25),
        wrong: [
          [cl(15, 20), 'Cette classe s’arrête avant 20.'],
          [cl(20, 30), 'Cette classe est trop large.'],
        ],
      },
      {
        key: 'classes',
        q: `La barre de la classe ${cl(12, 14)} monte à 8. Cela veut dire que…`,
        right: '8 valeurs sont d’au moins 12 et de moins de 14',
        wrong: [
          ['8 valeurs sont égales à 14', '14 n’est pas dans cette classe.'],
          ['la valeur 8 est dans la classe', '8 est plus petit que 12.'],
        ],
      },
      {
        key: 'tracer',
        q: `Les valeurs 9 ; 10 ; 14 ; 15 ; 12. L’effectif de la classe ${cl(10, 15)} est…`,
        right: '$3$',
        wrong: [
          ['$4$', 'Une de tes quatre valeurs sort de la classe.'],
          ['$2$', 'Ton compte laisse une valeur dehors.'],
        ],
      },
      {
        key: 'groupe',
        q: `Hauteurs 4 ; 7 ; 6 ; 3 pour ${cl(0, 10)}, ${cl(10, 20)}, ${cl(20, 30)}, ${cl(30, 40)}. Valeurs d’au moins 20 :`,
        right: '$9$',
        wrong: [
          ['$3$', '25 aussi est d’au moins 20 : ton compte l’oublierait.'],
          ['$16$', 'Ton compte prendrait 12, qui est plus petit que 20.'],
        ],
      },
      {
        key: 'groupe',
        q: 'Un groupe de 9 valeurs sur 60. Sa fréquence est…',
        right: '$15\\,\\%$',
        wrong: [
          ['$9\\,\\%$', '9 est un effectif, sur 60 et non sur 100.'],
          ['$60\\,\\%$', '60 est l’effectif total.'],
        ],
      },
    ],
    // four notebooks: a line, its verdict — each choice a reason (never a bare verdict)
    sort: [
      {
        key: 'classes',
        text: '🎒 Des classes de 1 m. Un saut de 3 m pile…',
        choices: [
          r(`est dans ${cl(3, 4)}`),
          w(`est dans ${cl(2, 3)}`, 'Elle s’arrête avant 3.', 'droite'),
          w('est dans les deux', 'Il serait compté deux fois.', 'deux-fois'),
        ],
      },
      {
        key: 'tracer',
        text: '✂️ 15 valeurs ; des barres de hauteurs 3 ; 6 ; 5 ; 2. Donc…',
        choices: [
          r('une valeur est comptée deux fois'),
          w('le tableau est juste', 'Additionne ses hauteurs.', 'deux-fois'),
          w('une valeur est oubliée', 'Un oubli donnerait moins de 15.', 'oubli'),
        ],
      },
      {
        key: 'groupe',
        text: `🗂️ Hauteurs 5 ; 8 ; 7 ; 2 pour ${cl(0, 2)}, ${cl(2, 4)}, ${cl(4, 6)}, ${cl(6, 8)}. Au moins 4 :`,
        choices: [
          r('$7 + 2 = 9$ valeurs'),
          w('2 valeurs', '4,5 aussi est d’au moins 4.', 'mauvais-groupe'),
          w('$8 + 7 + 2 = 17$ valeurs', '2,5 n’est pas d’au moins 4.', 'mauvais-groupe'),
        ],
      },
      {
        key: 'groupe',
        text: '📋 Hugo : « 7 valeurs sur 28, donc 7 %. » Il…',
        choices: [
          r('a pris l’effectif pour la fréquence'),
          w('a raison', '7 %, ce serait 7 valeurs sur 100.', 'effectif-frequence'),
          w('devait diviser 28 par 7', 'On trouverait plus que 1.', 'total'),
        ],
      },
    ],
  },
  // ── the places' fixed sentences (each one is a line of the voice; a function is built on HIS numbers: text only) ──
  talk: {
    pesee: {
      hello:
        'Voici le hall de notre collège. Maëlle pèse les cartables de la 3e B sur sa balance à curseur : chaque cartable aura son jeton.',
      goalSort: 'Ranger les jetons',
      goalRead: 'Lire une colonne',
      rule: 'Une colonne par tranche de 1 kg',
      first: 'Chaque cartable pesé donne un jeton. Glisse-le au-dessus de sa colonne.',
      tokenQ: (m) => `Ce cartable pèse ${m} kg. Porte son jeton au-dessus de sa colonne.`,
      tokenHow: 'Glisse le jeton, ou clique sur une colonne.',
      bound: 'Regarde : 6 kg pile tombe juste sur la ligne. De quel côté ?',
      stops: (m, hi) => `Cette colonne s’arrête avant ${hi} : ${m} kg pile n’est pas moins de ${hi} kg.`,
      lighter: (m, lo) => `Cette colonne commence à ${lo} kg : ${m} kg est plus léger.`,
      heavier: (m, hi) => `Cette colonne s’arrête avant ${hi} kg : ${m} kg est plus lourd.`,
      others: 'Les autres jetons tombent tout seuls !',
      touch: 'Regarde les colonnes : elles se touchent, sans trou entre deux tranches.',
      countQ: 'Combien de cartables pèsent de 6 kg à moins de 7 kg ?',
      countSmall: 'tape le nombre',
      countAxis: (v) => `${v} se lit sur l’axe des masses. La question compte des cartables.`,
      countNo: 'Ta ligne n’est pas au sommet de cette colonne.',
      countOk: 'Oui : 4 jetons, donc 4 cartables de 6 kg à moins de 7 kg.',
      totalQ: 'Combien de cartables a-t-on pesés ?',
      totalSmall: 'tape le nombre',
      totalOne: '7, c’est une seule colonne.',
      totalLow: (v) => `Avec ${v}, des jetons ne sont pas comptés.`,
      totalHigh: (v) => `Avec ${v}, un jeton est compté plus d’une fois.`,
      totalOk: 'Oui : 20 jetons, donc 20 cartables pesés.',
      dire: 'Reviens sur le jeton de 6 kg pile.',
      dire1Q: 'Pourquoi 6 kg pile est-il dans la colonne de 6 à 7 kg ?',
      named1: 'Oui. Une tranche commence à son premier nombre et s’arrête avant le suivant.',
      dire2Q: 'La hauteur d’une colonne, c’est…',
      named2: 'Oui ! La hauteur compte les cartables de la tranche.',
      predict:
        'Trois élèves de 3e C veulent essayer. Leurs jetons sont gris : juste pour voir ! Annonce la hauteur AVANT qu’ils tombent.',
      lidHow: 'Tape le nombre, ou glisse le trait pointillé.',
      predictQ: (lo) => `Quelle sera la hauteur de la colonne de ${lo} à ${lo + 1} kg ?`,
      predBig: (v, lo) =>
        `Avec ${v}, ta colonne prend un cartable qui ne pèse pas de ${lo} kg à moins de ${lo + 1} kg. D’autres élèves arrivent.`,
      predSmall: (v) => `Avec ${v}, ta colonne laisse dehors un cartable de sa tranche. D’autres élèves arrivent.`,
      predOk: 'Les trois jetons tombent : bien vu !',
      whyQ: 'Pourquoi ?',
      back: 'Chacun reprend son jeton : la 3e C aura son propre tableau.',
      reverse: 'Un jeton de la colonne de 7 à 8 kg a une étiquette tachée.',
      reverseQ: 'Ce cartable pèse au moins combien de kg ?',
      reverseSmall: 'tape le nombre',
      reverseHeight: '2, c’est la hauteur de la colonne.',
      reverseOther: (v) => `Un cartable de ${v} kg tomberait dans une autre colonne.`,
      reverseInside: (v) => `Un cartable plus léger que ${v} kg peut aussi tomber dans cette colonne.`,
      reverseOk: 'Oui : au moins 7 kg, et moins de 8 kg.',
      trap: 'La balance précise affiche 4,96 kg.',
      trapQ: 'Le cartable de 4,9 kg pèse en fait 4,96 kg. Faut-il déplacer son jeton ?',
      trapOk: 'Oui. 4,96 kg, c’est encore moins de 5 kg : le jeton reste dans sa colonne.',
      hugo: 'Hugo lit la colonne de 4 à 5 kg : « Elle compte 5 cartables. »',
      hugoQ: 'Qu’a fait Hugo ?',
      hugoOk: 'Oui. 5 est écrit sous la colonne, sur l’axe des masses. Elle compte 3 jetons.',
      copy: 'Dernière étape de la pesée : des valises, comme au brevet.',
    },
    tilleuls: {
      hello:
        'Voici le CDI du collège des Tilleuls. Aya a écrit les masses de sa 3e A sur une bande de papier, de la plus légère à la plus lourde.',
      goalCut: 'Couper la bande',
      goalSort: 'Trier la feuille en vrac',
      rule: 'une masse → une case → une barre',
      cut: 'Aya a écrit une masse par case. Coupe la bande là où la classe change.',
      shown: 'Aya coupe après 3,8 kg. Chaque morceau se lève : c’est une barre.',
      cutQ: 'Coupe la bande, puis pose chaque morceau sur sa classe.',
      cutHow: 'Clique entre deux cases pour couper. Glisse ensuite le morceau sur l’affiche.',
      pile: (m) => `Ton morceau contient ${m} kg pile : ${m} n’est pas plus petit que ${m}.`,
      foreign: (m) => `La case ${m} n’est pas une masse de cette classe.`,
      cutOk: 'La bande est devenue cinq barres collées : 2, 3, 7, 4 et 2 cartables.',
      raw: 'Cette feuille-là, personne ne l’a triée. Touche les masses de la classe éclairée.',
      rawShown: 'Nolan a noté onze cartables en vrac. Aya commence : elle décolle 3,7 pour la classe de 3 à 4 kg.',
      rawQ: (c) => `Touche chaque masse de la classe ${c}.`,
      rawHow: 'Quand il n’en reste plus sur la feuille, passe à la classe suivante.',
      nextBtn: 'Classe suivante ▶',
      rawPile: (m, hi) => `${m} kg pile n’est pas plus petit que ${hi}.`,
      rawLow: (m, lo) => `${m} kg n’atteint pas ${lo} kg.`,
      rawHigh: (m, hi) => `${m} kg dépasse ${hi} kg.`,
      rawLeft: 'Il reste sur la feuille une masse de cette classe.',
      sumQ: 'Combien de cartables dans tes barres ?',
      sumSmall: 'tape le nombre',
      sumHigh: (v) => `Avec ${v}, une masse serait comptée plus d’une fois.`,
      sumLow: (v) => `Avec ${v}, une masse ne serait dans aucune barre.`,
      sumOk: 'Oui : 11 cartables, autant que d’étiquettes sur la feuille.',
      dire: 'Les barres se couchent : compte les cases.',
      direQ: 'Pourquoi la somme des hauteurs donne-t-elle le nombre de cartables ?',
      named: 'Oui ! Chaque masse est dans une barre, et dans une seule.',
      predict: 'Huit cartables de 6e, sur une feuille en vrac. Annonce la hauteur d’une barre AVANT de trier.',
      lidHow: 'Tape le nombre, ou glisse le trait pointillé. Tu peux cocher des masses sur la feuille.',
      predictQ: (c) => `Quelle est la hauteur de la barre de la classe ${c} ?`,
      predBig: (v) => `Avec ${v}, ta barre prend une masse qui n’est pas dans cette classe. Une autre feuille arrive.`,
      predSmall: (v) => `Avec ${v}, ta barre laisse dehors une masse de cette classe. Une autre feuille arrive.`,
      predOk: 'Les masses de la classe se rangent sous ton trait : bien vu !',
      whyQ: 'Pourquoi ?',
      hugo: 'Hugo a compté la feuille de Nolan lui aussi : 2, 3, 5, 3 et 1. Ses barres se couchent sous les tiennes.',
      hugoQ: 'Sa bande compte 14 cases pour 11 cartables. Qu’a fait Hugo ?',
      hugoOk: 'Oui. 4 kg, 5 kg et 6 kg pile sont comptés deux fois : trois cases en trop.',
      late: 'Un cartable arrive en retard : 8,4 kg.',
      lateQ: 'Range le cartable de 8,4 kg sur l’affiche de Nolan.',
      lateHow: 'L’affiche s’arrête à 8 kg : tu peux tirer son bord droit.',
      lateNo: '8,4 n’est pas plus petit que 8.',
      skipBtn: 'Le laisser de côté',
      skipNo: 'Ta somme ne compterait plus tous les cartables.',
      lateOk: 'Oui : une valeur hors des classes ouvre une nouvelle classe, de 8 à 9 kg.',
      torn: 'L’affiche de la 3e E est déchirée.',
      tornQ:
        'Elle compte 17 cartables ; ses barres mesurent 1, 2, ?, 5 et 1. Quelle est la hauteur de la barre déchirée ?',
      tornSmall: 'tape le nombre',
      tornBig: (v) => `Avec ${v}, la bande dépasse.`,
      tornLow: (v) => `Avec ${v}, il reste un trou dans la bande.`,
      tornOk: 'Oui : les quatre autres barres comptent 9 cartables, il en reste 8.',
      copy: 'Dernière étape des Tilleuls : la pluie, comme au brevet.',
    },
    departement: {
      hello:
        'Voici le bureau de Mme Perrin, au Département. Sur son tableau aimanté : la pesée du collège du Lac, 25 cartables.',
      goalFrame: 'Encadrer un groupe',
      goalShare: 'Le dire sur 100',
      frame: 'Le cadre prend des barres entières. Règle ses deux poignées.',
      frameQ: (g) => `Encadre les cartables qui pèsent ${g}.`,
      frameHow: 'Glisse les deux poignées bleues, puis « Compter ».',
      frameBtn: 'Compter ✓',
      out: (m, g) => `Un cartable de ${m} kg resterait dehors. Il pèse pourtant ${g}.`,
      inside: (m) => `Un cartable de ${m} kg entrerait dans ton cadre. Il n’est pas dans le groupe demandé.`,
      countQ: 'Combien de cartables dans ton cadre ?',
      countSmall: 'tape le nombre',
      countNo: 'Ce n’est pas la somme des barres éclairées.',
      groupOk: (n) => `Oui : ${n} cartables dans ce groupe.`,
      much: '11 cartables lourds, est-ce beaucoup ? Le tableau s’en va : les 25 aimants forment un carré, les 11 cartables lourds en bleu.',
      copyQ: 'Copie le carré jusqu’à remplir les 100 cases.',
      copyHow: 'Glisse le carré sur le plateau, ou clique dessus.',
      cellsQ: 'Combien de cases bleues sur le plateau de 100 ?',
      cellsSmall: 'tape le nombre',
      cellsBags: '11 compte des cartables. Ici, on compte des cases.',
      cellsNo: (v) => `${v} cases bleues ? Compte celles d’une copie, puis les quatre copies.`,
      cellsOk: 'Oui : 11 sur 25, c’est 44 sur 100. On écrit 44 %.',
      divide: 'Quelle division donne la même part ?',
      divQ: 'Tape la division sur la calculatrice de Mme Perrin.',
      divHow: 'Tape les deux nombres, puis « Calculer ».',
      divBtn: 'Calculer =',
      divEmpty: 'Tape les deux nombres de la division.',
      divOver: 'Ta part dépasse 1 : le groupe serait plus grand que le total.',
      div100: '100, c’est le plateau. A-t-on pesé 100 cartables ?',
      divNo: 'Cette division ne compare pas le groupe à tous les cartables pesés.',
      divOk: 'Oui : 11 divisé par 25, cela fait 0,44. Les 44 cases bleues !',
      plaine: 'Au collège de la Plaine, 28 cartables sur 40 pèsent au moins 5 kg. Copie ses 40 aimants sur le plateau.',
      plaineQ: 'Copie les 40 aimants jusqu’à remplir le plateau.',
      over: '40 cartables : la troisième copie dépasse ! Il reste la division.',
      div2Ok: 'Oui : 28 divisé par 40, cela fait 0,7.',
      pctQ: 'Quel pourcentage des cartables de la Plaine pèsent au moins 5 kg ?',
      pctSmall: 'tape le nombre',
      pct7: '7 %, ce serait 7 cases bleues sur 100.',
      pct28: '28 est un effectif : ce sont des cartables, sur 40.',
      pctNo: (v) => `${v} %, ce serait ${v} cases bleues sur 100 : la calculatrice affiche une autre part.`,
      pctOk: 'Oui : 0,7, c’est 70 sur 100, donc 70 %.',
      dire: 'Reviens au tableau du Lac.',
      dire1Q: `« Au moins 5 kg » commence à la classe ${cl(5, 6)} parce que…`,
      named1: 'Oui. La classe s’ouvre à 5 kg, et 5 kg pile en fait partie.',
      dire2Q: 'Pourquoi 44 %, et pas 11 % ?',
      named2: 'Oui ! La fréquence compare le groupe au total : 11 sur 25.',
      predict: 'Mme Perrin nomme un autre groupe. Annonce son effectif, puis sa fréquence.',
      gaugeQ: (g) => `Les cartables qui pèsent ${g} : quelle part du collège, à l’œil ?`,
      gaugeHow: 'Glisse le repère de la jauge, puis continue.',
      gaugeBtn: 'C’est mon avis ▶',
      pCountQ: (g) => `Combien de cartables pèsent ${g} ?`,
      pCountSmall: 'tape le nombre',
      pCountNo: (v) => `Avec ${v}, ton compte n’est pas celui du groupe entier. Un autre groupe arrive.`,
      pShareQ: 'Quelle est la fréquence de ce groupe, en pourcentage ?',
      pShareSmall: 'tu peux poser la division',
      pShareWhole: (v, bags) => `${v} %, ce serait ${bags} cartables sur 25. Un autre groupe arrive.`,
      pSharePart: (v, bags) =>
        `${v} %, ce serait ${bags} cartables sur 25 : pas un nombre entier ! Un autre groupe arrive.`,
      predOk: 'Le cadre glisse sur le groupe : bien vu !',
      whyQ: 'Pourquoi ?',
      reverse: 'Au collège du Pont, on a pesé 25 cartables : 76 % pèsent moins de 6 kg.',
      reverseQ: 'Combien de cartables du Pont pèsent moins de 6 kg ?',
      reverseSmall: 'tape le nombre',
      reverseCells: '76, ce sont des cases : on n’a pesé que 25 cartables.',
      reverseNo: (v, cells) => `${v} cartables, ce serait ${cells} cases.`,
      reverseOk: 'Oui : 76 cases, groupées 4 par 4, cela fait 19 cartables.',
      trap: 'Mme Perrin essaie une borne au milieu d’une classe : la poignée refuse 5,5 kg.',
      trapQ: 'Au Lac, combien de cartables pèsent moins de 5,5 kg ?',
      trapOk: 'Oui. « Au plus 5 kg », c’est pareil : 5 kg pile et 5,8 kg sont dans la même barre.',
      hugo: 'Hugo regarde le tableau du Lac : « 11 cartables pèsent au moins 5 kg : c’est 11 %. »',
      hugoQ: 'Qu’a fait Hugo ?',
      hugoOk: 'Oui. 11 est un effectif. La fréquence, c’est 11 sur 25 : 44 %.',
      copy: 'Dernière étape du Département : la cantine, comme au brevet.',
    },
  },
};

export const STORY = deep(STORY0);
STORY.voice = voiceOf(STORY);
