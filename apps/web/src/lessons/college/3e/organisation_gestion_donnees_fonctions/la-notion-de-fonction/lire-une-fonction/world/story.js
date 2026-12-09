/**
 * « Le club fusée » — the STORY of `lire-une-fonction` in its flat world `rocket-club` (kit2d): everything the engine
 * plays, nothing it draws. Design: docs/reports/DESIGN_2D_LIRE_UNE_FONCTION.md. A Wednesday afternoon on the school's
 * sports field: Zéro joins the rocket club. A water rocket is launched straight up along the MAST, graduated in metres:
 * the mast IS the height axis, the field's time line (in seconds) is the other one — one unit for both (orthonormal,
 * 12 × 9). The opening question — Inès, on the gym's balcony at 8 m, wants a photo: how many times will the rocket pass
 * her? (twice: at 2 s going up, at 4 s coming down) — is proved at the end as a brevet copy.
 * THREE places (GAME_WORLD.md §0 A4bis: reading with units is a BEAT of each place, its window opens after the third):
 *   A « Le carnet de vol »        the TABLE (P1): the planned flight h(t) = t(6 − t) — he computes columns, carries
 *                                 COPIES of them onto the grid as points, the launch draws the curve through them;
 *   B « La vidéo du tir »          the IMAGE (P2): the second rocket has a parachute, no formula — he slides the video's
 *                                 playhead to a time, the rocket climbs the mast to its height, he reads it;
 *   C « Le balcon du gymnase »     the ANTECEDENTS (P3) and the MEANING (P4): he plants a flag at every moment the
 *                                 rocket is at Inès's level; then the club's report says each reading with its units.
 * Every number is computed again by `story.test.js`. Rules: a wrong answer is told by HIS value, never followed by the
 * right one; no clock; choices dealt anew. French typography is set by `deep()` below.
 */
import { voiceOf } from './voice';

/** French punctuation outside the formulas. PURE. */
const frPunct = (s) =>
  s
    .split(/(\$[^$]*\$)/)
    .map((part, i) =>
      i % 2
        ? part
        : part
            .replace(/ ([?!;])/g, ' $1')
            .replace(/ :/g, ' :')
            .replace(/(\d) (m|s|€)(?!\w)/g, '$1 $2')
            .replace(/« /g, '« ')
            .replace(/ »/g, ' »'),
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

/** The numbers of the story, re-computed by `story.test.js`. */
// the planned flight (Maya's notebook): h(t) = t(6 − t), in metres, t seconds after the launch
export const PLAN = { kind: 'plain', a: 6 };
// the flight filmed: the same climb, then the parachute opens at the top (9 m at 3 s) and it comes down 1 m a second
export const CHUTE = { kind: 'chute', a: 6, top: 3, rate: 1 };
// (the world computes heights with rocketClub/field.js › heightAt; story.test.js re-computes them on its own)
export const BALCONY = 8; // Inès's balcony, in metres

const STORY0 = {
  title: 'Le club fusée',
  subtitle: 'Un mercredi sur le terrain de sport',
  lead: '🚀 Le club fusée',
  hello:
    'Mercredi après-midi, j’ai rejoint le club fusée du collège ! On lance des fusées à eau tout droit, le long d’un mât gradué en mètres.',
  // ── l’accroche: ONE real problem, answered by instinct, proved at the end ──
  hook: {
    ask: 'Inès est sur le balcon du gymnase, à 8 m de haut. Elle veut photographier la fusée quand elle passe devant elle. La fusée monte, puis redescend avec son parachute. Combien de fois passera-t-elle devant Inès ?',
    answers: [
      ['two', 'Deux fois'],
      ['one', 'Une seule fois'],
      ['unsure', 'Je ne sais pas encore'],
    ],
    after: 'Réponse notée. On la vérifiera ensemble à la fin. En route pour le terrain !',
    right: 'two',
    key: 'antecedents',
    closeSay: 'Dernière étape : la photo d’Inès, comme au brevet. Tu as maintenant tout pour le prouver.',
    problem: {
      ask: 'Le tableau donne la hauteur $h(t)$, en mètres, de la fusée $t$ secondes après le tir. $\\begin{array}{|c|c|c|c|c|c|c|}\\hline t & 0 & 1 & 2 & 3 & 4 & 5 \\\\ \\hline h(t) & 0 & 5 & 8 & 9 & 8 & 7 \\\\ \\hline\\end{array}$ 1) Lis $h(2)$. 2) Donne les antécédents de 8 par $h$ lus dans le tableau. 3) Inès est à 8 m de haut : combien de fois la fusée passe-t-elle devant elle ?',
      lines: [
        '$h(2) =$ [[8]].',
        'Les antécédents de 8 sont [[2]] et [[4]].',
        'La fusée passe [[deux fois|une seule fois|jamais]] devant Inès.',
      ],
    },
  },
  // ── the check-up: what the lesson stands on, the easy questions first; never evidence ──
  check: {
    title: 'Le check-up',
    intro:
      'Avant le premier tir, on vérifie ce que tu sais déjà : remplacer une lettre par un nombre, placer un point, les mots de la leçon 1. On commence doucement.',
    topics: {
      lettre: {
        name: 'Remplacer une lettre par un nombre',
        path: '/courses/college/5e/nombres_calculs/calcul-litteral-5e',
      },
      repere: { name: 'Placer un point dans un repère', path: '/courses/college/5e/espace_geometrie/reperage-5e' },
      mots: {
        name: 'Image et antécédent',
        path: '/courses/college/3e/organisation_gestion_donnees_fonctions/notion-de-fonction',
      },
    },
    questions: [
      {
        topic: 'lettre',
        q: 'Avec $x = 3$, $2x + 1$ vaut…',
        right: '$7$',
        wrong: [
          ['$33$', '33, ce sont des chiffres côte à côte : $2x$ veut dire $2 \\times x$.'],
          ['$6$', '6, c’est $2 \\times 3$ : il reste à ajouter 1.'],
        ],
      },
      {
        topic: 'repere',
        q: 'Le point $A(4\\,;\\,1)$ est…',
        right: 'à 4 vers la droite, à 1 vers le haut',
        wrong: [
          [
            'à 1 vers la droite, à 4 vers le haut',
            'Le premier nombre est l’abscisse : il se lit sur l’axe horizontal.',
          ],
          ['à 4 vers le haut, à 1 vers la droite', 'Le premier nombre, l’abscisse, se lit sur l’axe horizontal.'],
        ],
      },
      {
        topic: 'mots',
        q: '$g(5) = 12$. L’image de 5 par $g$ est…',
        right: '$12$',
        wrong: [
          ['$5$', '5 est le nombre de départ, dans la parenthèse.'],
          ['$60$', '$g(5)$ n’est pas un produit : $g$ est le nom de la fonction.'],
        ],
      },
      {
        topic: 'lettre',
        q: 'Avec $x = 2$, $x(5 - x)$ vaut…',
        right: '$6$',
        wrong: [
          ['$8$', '8, c’est $2 \\times 5 - 2$ : la parenthèse a été oubliée.'],
          ['$3$', '3, c’est $5 - 2$ seulement : il reste à multiplier par $x$.'],
        ],
      },
      {
        topic: 'repere',
        q: 'Le point d’abscisse 2 et d’ordonnée 6 s’écrit…',
        right: '$(2\\,;\\,6)$',
        wrong: [
          ['$(6\\,;\\,2)$', 'Dans les coordonnées, l’abscisse vient en premier.'],
          ['$(2\\,;\\,2)$', 'L’ordonnée est 6 : c’est le second nombre.'],
        ],
      },
      {
        topic: 'mots',
        q: '$f(3) = 10$. Alors 3 est…',
        right: 'un antécédent de 10',
        wrong: [
          ['l’image de 10', 'L’image est ce que donne la fonction : ici 10.'],
          ['l’image de 3', '3 est le nombre de départ : c’est 10 qui est son image.'],
        ],
      },
    ],
  },
  // ── the places, in order; `key`: the window each one opens; `module`: the pack's module(s) it completes ──
  places: [
    {
      id: 'carnet',
      name: 'Le carnet de vol',
      icon: '📒',
      key: 'tableau',
      module: 1,
      set: {
        plan: PLAN,
        // the notebook's columns: the ones Maya gives, the ones he computes (in this order)
        given: [0, 1, 6],
        compute: [2, 3, 4],
        // Maya writes h(5) herself once he has three: « the same as h(1) »
        mirror: 5,
        // the points he carries onto the grid (the ground points 0 and 6 are already there)
        carry: [1, 2, 3, 4, 5],
        predict: [0.5, 2.5, 5.5],
        hugo: { t: 4, says: 20 },
        dire: [
          r('Chaque colonne donne un point : le temps en abscisse, la hauteur en ordonnée'),
          w(
            'Chaque colonne donne un point : la hauteur en abscisse, le temps en ordonnée',
            'Regarde la colonne 2 : tu l’as posée au-dessus de 2 s, à 8 m de haut. Le temps se lit en travers.',
            'swappoint',
          ),
          w(
            'Les points se relient à la règle, par des segments',
            'La fusée a volé en courbe : entre deux points, sa trace n’est pas droite. On relie à main levée.',
            'segments',
          ),
        ],
        hugoWhy: [
          r('Il a oublié la parenthèse : il a fait $4 \\times 6 - 4$'),
          w(
            'Il a ajouté au lieu de multiplier',
            'Son calcul contient bien un $\\times$ : regarde ce qui est multiplié par 4.',
            'paren',
          ),
          w(
            'Rien : 20 est juste',
            'Le carnet a déjà $h(4) = 8$ : la fusée ne peut pas être à deux hauteurs à 4 s.',
            'paren',
          ),
        ],
        copy: {
          ask: 'On considère la fonction $f$ définie par $f(x) = 2x(5 - x)$. 1) Complète le tableau de valeurs : $f(1)$, $f(2)$, $f(4)$. 2) Donne l’ordonnée du point de la courbe d’abscisse 2.',
          lines: [
            '$f(1) = 2 \\times 1 \\times (5 - 1) =$ [[8]].',
            '$f(2) =$ [[12]] et $f(4) =$ [[8]].',
            'Le point de la courbe d’abscisse 2 a pour ordonnée [[12]].',
          ],
        },
      },
    },
    {
      id: 'video',
      name: 'La vidéo du tir',
      icon: '🎥',
      key: 'image',
      module: 2,
      set: {
        flight: CHUTE,
        // the times he slides the playhead to, then reads the height (P2 on the curve)
        reads: [1, 4, 10],
        // the altimeter's log, every 2 s: one reading in the table
        log: [0, 2, 4, 6, 8, 10, 12],
        logAsk: 2,
        predict: [9, 5, 11],
        tom: { t: 2, says: 10 },
        dire: [
          r('On part du temps sur l’axe horizontal, on monte jusqu’à la courbe, on lit la hauteur sur le mât'),
          w(
            'On part de la hauteur sur le mât, on va jusqu’à la courbe, on lit le temps',
            'Ce chemin part d’une hauteur : il cherche un moment, pas une image.',
            'axis',
          ),
          w(
            'On lit le nombre écrit sur la courbe',
            'La courbe ne porte aucun nombre : les nombres sont sur les deux axes.',
            'axis',
          ),
        ],
        tomWhy: [
          r('Il est parti de 2 sur le mât : il a cherché quand la fusée est à 2 m'),
          w(
            'Il a mal compté les carreaux',
            'Ses carreaux sont justes : c’est son point de départ qui est sur le mauvais axe.',
            'axis',
          ),
          w(
            'Rien : à 2 s, la fusée est à 10 m',
            'Le mât ne monte qu’à 9 m : 10 m, la fusée ne l’atteint jamais.',
            'axis',
          ),
        ],
        copy: {
          ask: 'La courbe de la vidéo donne la hauteur $h(t)$ de la fusée, en mètres, $t$ secondes après le tir. 1) Lis $h(4)$. 2) Lis l’image de 12. 3) Complète la phrase.',
          lines: [
            '$h(4) =$ [[8]].',
            'L’image de 12 par $h$ est [[0]].',
            'Au bout de 4 s, la fusée est à [[8]] m de haut.',
          ],
        },
      },
    },
    {
      id: 'balcon',
      name: 'Le balcon',
      icon: '📸',
      key: 'antecedents',
      // it also proves the reading said with its units (P4): the second window after it
      module: [3, 4],
      set: {
        flight: CHUTE,
        balcony: BALCONY,
        // the other levels of the gym: the gutter (once), the antenna (never), the club's window (twice)
        gutter: 9,
        antenna: 10,
        window: 5,
        dire: [
          r('Les antécédents de 8 par $h$ sont 2 et 4'),
          w(
            'L’antécédent de 8 par $h$ est 2',
            'Inès a pris deux photos : la fusée est passée deux fois à 8 m.',
            'oneant',
          ),
          w(
            'Les images de 8 par $h$ sont 2 et 4',
            '2 et 4 sont des temps : ce sont les nombres de départ. Et un nombre n’a qu’une image.',
            'words',
          ),
        ],
        gutterQ: [
          r('Une seule fois : c’est le sommet du vol'),
          w(
            'Deux fois, comme pour le balcon',
            'À 9 m, la fusée est tout en haut : elle y passe sans redescendre plus haut.',
            'oneant',
          ),
          w('Jamais', 'Le sommet du vol est à 9 m : regarde le haut de la courbe.', 'oneant'),
        ],
        antennaQ: [
          r('Jamais : la fusée ne monte pas jusqu’à 10 m'),
          w('Une seule fois', 'La courbe s’arrête à 9 m : la ligne de 10 m ne la touche nulle part.', 'oneant'),
          w('Deux fois', 'Monte la ligne à 10 m : elle passe au-dessus de toute la courbe.', 'oneant'),
        ],
        report: [
          {
            fact: '$h(4) = 8$',
            choices: [
              r('Au bout de 4 s, la fusée est à 8 m de haut'),
              w(
                'Au bout de 8 s, la fusée est à 4 m de haut',
                'Dans $h(4)$, le 4 est un temps : il entre dans la fonction.',
                'units',
              ),
              w('La fusée monte de 4 m en 8 s', '$h(4) = 8$ donne une hauteur à un moment, pas une vitesse.', 'units'),
            ],
          },
          {
            fact: '$h(12) = 0$',
            choices: [
              r('Au bout de 12 s, la fusée touche le sol'),
              w('La fusée part à 12 m de haut', 'Au départ, $t = 0$ : $h(0) = 0$, elle part du sol.', 'units'),
              w(
                'La fusée ne vole jamais',
                '$h(12) = 0$ dit seulement où elle est au bout de 12 s : regarde la vidéo.',
                'units',
              ),
            ],
          },
        ],
        copy: {
          ask: 'La courbe donne la hauteur $h(t)$ de la fusée, en mètres, $t$ secondes après le tir. 1) Lis les antécédents de 5 par $h$. 2) Combien 9 a-t-il d’antécédents ? 3) Complète la phrase.',
          lines: [
            'Les antécédents de 5 sont [[1]] et [[7]].',
            'Le nombre 9 a [[un seul|deux|aucun]] antécédent.',
            'La fusée est à 5 m de haut au bout de 1 s et au bout de [[7]] s.',
          ],
        },
      },
    },
  ],
  // ── the windows: what he has just lived, stated (A7); none uses a word of a later place ──
  windows: {
    tableau: {
      icon: '📒',
      title: 'Le tableau de valeurs, puis la courbe',
      idea: 'Pour chaque valeur de $t$, on calcule son image avec l’expression et on l’écrit dessous. Chaque colonne donne un point : $t$ en abscisse, $h(t)$ en ordonnée. La courbe passe par tous ces points.',
      formula: 'h(2) = 2 \\times (6 - 2) = 8 \\ \\longrightarrow\\ (2\\,;\\,8)',
      method: [
        'On remplace $t$ par la valeur, en gardant la parenthèse.',
        'On écrit l’image sous la valeur, dans le tableau.',
        'On place le point (valeur ; image), puis on relie les points par une courbe, à main levée.',
      ],
      trap: 'La parenthèse oubliée : $4 \\times 6 - 4 = 20$ n’est pas $h(4) = 4 \\times (6 - 4) = 8$. Et le point est $(2\\,;\\,8)$, jamais $(8\\,;\\,2)$.',
      exam: {
        ask: 'Avec $f(x) = x(4 - x)$, complète : $f(1)$ et $f(3)$, puis donne le point de la courbe d’abscisse 1.',
        answer: ['$f(1) = 1 \\times 3 = 3$ et $f(3) = 3 \\times 1 = 3$.', 'Le point $(1\\,;\\,3)$.'],
      },
      short: 'une colonne → un point $(t\\,;\\,h(t))$',
      lab: { kind: 'table' },
    },
    image: {
      icon: '🎥',
      title: 'Lire une image',
      idea: 'Pour lire l’image d’un nombre sur une courbe : on part de ce nombre sur l’axe des abscisses, on monte jusqu’à la courbe, puis on lit l’ordonnée sur l’autre axe. Dans un tableau : on cherche le nombre dans la première ligne, l’image est dessous.',
      formula: '2 \\ \\uparrow\\ \\text{courbe}\\ \\rightarrow\\ 8 \\qquad h(2) = 8',
      method: [
        'Je trouve le nombre sur l’axe horizontal.',
        'Je monte, en pointillés, jusqu’à la courbe.',
        'Je pars vers l’axe vertical et je lis : c’est l’image.',
      ],
      trap: 'Partir du mauvais axe : de 2 sur l’axe vertical, on trouve 10, un moment où la fusée est à 2 m, pas l’image de 2.',
      exam: {
        ask: 'Sur la courbe de la vidéo, lis $h(6)$, puis $h(10)$.',
        answer: ['$h(6) = 6$.', '$h(10) = 2$.'],
      },
      short: 'abscisse → courbe → ordonnée',
      lab: { kind: 'image' },
    },
    antecedents: {
      icon: '📸',
      title: 'Lire tous les antécédents',
      idea: 'Pour lire les antécédents d’un nombre : on trace la ligne horizontale à cette hauteur ; à chaque point où elle touche la courbe, on descend lire l’abscisse. Il peut y en avoir plusieurs, un seul, ou aucun.',
      formula: 'h(t) = 8 \\ \\text{pour}\\ t = 2 \\ \\text{et}\\ t = 4',
      method: [
        'Je trace la ligne horizontale à la hauteur du nombre.',
        'Je marque TOUS les points où elle touche la courbe.',
        'Sous chaque point, je lis l’abscisse : ce sont les antécédents.',
      ],
      trap: 'S’arrêter au premier point : 8 a deux antécédents, 2 et 4. Mais 9 n’en a qu’un (le sommet), et 10 aucun.',
      exam: {
        ask: 'Sur la courbe de la vidéo, donne les antécédents de 5 par $h$.',
        answer: ['La ligne à 5 m touche la courbe deux fois : les antécédents de 5 sont 1 et 7.'],
      },
      short: 'une ligne horizontale, TOUS les points',
      lab: { kind: 'level' },
    },
    sens: {
      icon: '📰',
      title: 'Dire une lecture avec ses unités',
      idea: 'Une lecture se dit dans la situation : $h(4) = 8$ veut dire « au bout de 4 secondes, la fusée est à 8 mètres de haut ». Le nombre de départ porte l’unité de l’axe horizontal, l’image celle de l’axe vertical.',
      formula: 'h(\\underbrace{4}_{\\text{s}}) = \\underbrace{8}_{\\text{m}}',
      method: [
        'Je regarde l’unité de chaque axe.',
        'Le nombre de départ prend l’unité de l’axe horizontal, l’image celle de l’axe vertical.',
        'J’écris une phrase de la situation, avec les deux unités.',
      ],
      trap: 'Échanger les deux nombres : « au bout de 8 s, à 4 m » dit autre chose que $h(4) = 8$.',
      exam: {
        ask: 'Dis $h(7) = 5$ par une phrase.',
        answer: ['Au bout de 7 secondes, la fusée est à 5 mètres de haut.'],
      },
      short: '$h(\\text{temps}) = \\text{hauteur}$',
      lab: { kind: 'say' },
    },
  },
  // ── the mistake families (A8) ──
  families: {
    paren: { name: 'La parenthèse oubliée dans le calcul' },
    swappoint: { name: 'Les deux coordonnées d’un point échangées' },
    segments: { name: 'Les points reliés par des segments' },
    axis: { name: 'Une image lue en partant du mauvais axe' },
    oneant: { name: 'Un seul antécédent cherché, alors qu’il peut y en avoir plusieurs (ou aucun)' },
    words: { name: 'Les mots image et antécédent échangés' },
    units: { name: 'Les deux nombres d’une lecture échangés dans la phrase' },
  },
  // ── the last round: on the road, the sort, the opening problem written ──
  rush: {
    title: 'La dernière épreuve',
    intro: 'Cinq questions sur la route, puis le tri des comptes rendus, puis la photo d’Inès.',
    questions: [
      {
        key: 'tableau',
        q: '$f(x) = x(8 - x)$. Dans le tableau, sous $x = 2$ :',
        right: '$12$',
        wrong: [
          ['$14$', '14, c’est $2 \\times 8 - 2$ : la parenthèse a été oubliée.'],
          ['$6$', '6, c’est $8 - 2$ : il reste à multiplier par 2.'],
        ],
      },
      {
        key: 'image',
        q: 'Une courbe passe par $(3\\,;\\,7)$. L’image de 3 est…',
        right: '$7$',
        wrong: [
          ['$3$', '3 est l’abscisse : c’est le nombre de départ.'],
          ['$10$', 'On ne fait pas de calcul : on lit l’ordonnée du point.'],
        ],
      },
      {
        key: 'image',
        q: 'Tableau : $x$ : 1, 2, 3 ; $g(x)$ : 4, 9, 4. $g(2)$ vaut…',
        right: '$9$',
        wrong: [
          ['$1$ et $3$', 'Ce sont les nombres dont l’image est 4 : on demande l’image de 2.'],
          ['$4$', '4 est sous 1 et sous 3 : sous 2, il y a un autre nombre.'],
        ],
      },
      {
        key: 'antecedents',
        q: 'Même tableau. Les antécédents de 4 par $g$ :',
        right: '$1$ et $3$',
        wrong: [
          ['$1$ seulement', 'Regarde toute la ligne : 4 apparaît deux fois.'],
          ['$9$', '9 est l’image de 2 : on cherche les nombres dont l’image est 4.'],
        ],
      },
      {
        key: 'sens',
        q: '$v(10) = 30$ : $v$ est un volume en litres, après $t$ minutes.',
        right: 'Au bout de 10 min, il y a 30 L',
        wrong: [
          ['Au bout de 30 min, il y a 10 L', 'Dans $v(10)$, le 10 est le temps : il entre dans la fonction.'],
          ['Il coule 10 L en 30 min', '$v(10) = 30$ donne un volume à un moment, pas un débit.'],
        ],
      },
    ],
    // four reports: a reading, its sentence — each choice a reason
    sort: [
      {
        key: 'image',
        text: '🎥 Sur la courbe, de 6 sur l’axe du temps on monte à la courbe et on lit 6 sur le mât. Donc…',
        choices: [
          r('$h(6) = 6$ : au bout de 6 s, la fusée est à 6 m'),
          w('6 n’a pas d’image', 'On a bien lu un nombre sur le mât : c’est l’image de 6.', 'axis'),
        ],
      },
      {
        key: 'antecedents',
        text: '📸 La ligne à 9 m touche la courbe en un seul point, au-dessus de 3. Donc…',
        choices: [
          r('9 a un seul antécédent : 3'),
          w('9 a deux antécédents', 'La ligne ne touche la courbe qu’au sommet : un seul point.', 'oneant'),
        ],
      },
      {
        key: 'antecedents',
        text: '📡 La ligne à 10 m ne touche jamais la courbe. Donc…',
        choices: [
          r('10 n’a aucun antécédent par $h$'),
          w('10 est l’image de 0', '$h(0) = 0$ : la fusée part du sol.', 'words'),
        ],
      },
      {
        key: 'sens',
        text: '📰 $h(1) = 5$. Le compte rendu écrit…',
        choices: [
          r('Au bout de 1 s, la fusée est à 5 m de haut'),
          w('Au bout de 5 s, la fusée est à 1 m de haut', 'Le 1 est dans la parenthèse : c’est le temps.', 'units'),
        ],
      },
    ],
  },
  // ── the places' fixed sentences (each one is a line of the voice) ──
  talk: {
    carnet: {
      hello:
        'Maya, la présidente du club, a prévu le vol dans son carnet : $h(t) = t(6 - t)$, la hauteur en mètres, $t$ secondes après le tir. On remplit le tableau avant de lancer.',
      goalCompute: 'Compléter le tableau du carnet',
      goalPoints: 'Placer les points sur la grille du mât',
      goalLaunch: 'Lancer la fusée',
      computeQ: (t) => `Calcule $h(${t})$ pour le carnet.`,
      computeSmall: (t) => `remplace $t$ par ${t} dans $t(6 - t)$`,
      computeParen: (v, t) =>
        `${v}, c’est $${t} \\times 6 - ${t}$ : la parenthèse a disparu. Dans $t(6 - t)$, on calcule d’abord $6 - ${t}$.`,
      computeHalf: (v, t) => `${v}, c’est $6 - ${t}$ seulement : il reste à multiplier par $t$.`,
      computeOther: (v, t) =>
        `Avec ${v}, la colonne ${t} ne colle pas : remplace $t$ par ${t}, calcule la parenthèse, puis multiplie.`,
      computeOk: (t, v) => `Le carnet écrit ${v} sous ${t}.`,
      mirror: 'Maya complète : « Et $h(5) = 5 \\times 1 = 5$, comme $h(1)$. » Le tableau est plein !',
      pointsQ: 'Glisse chaque colonne du carnet sur la grille, au bon point.',
      pointsHow: 'Le carnet garde sa colonne : tu poses une copie. Elle s’aimante au point le plus proche.',
      pointSwap: (t, v) =>
        `Tu poses la colonne ${t} au point $(${v}\\,;\\,${t})$ : ${v} s en travers, ${t} m de haut. Le temps se lit sur l’axe horizontal.`,
      pointOther: (t, x, y) =>
        `Tu poses la colonne ${t} au point $(${x}\\,;\\,${y})$ : relis les deux nombres de la colonne.`,
      pointOk: (t, v) => `Le point $(${t}\\,;\\,${v})$ est posé.`,
      pointsDone: 'Tous les points sont posés. À toi : lance la fusée !',
      launch: 'Lancer la fusée 🚀',
      launched:
        'La fusée monte le long du mât, et la caméra trace sa hauteur à chaque instant : la courbe passe par tous tes points !',
      dire: 'Alors, comment passe-t-on du carnet à la grille ?',
      direQ: 'Du tableau à la courbe…',
      named:
        'Oui ! Le tableau de valeurs se calcule avec l’expression ; chaque colonne est un point $(t\\,;\\,h(t))$ ; la courbe les relie.',
      predict: 'Maya veut un point entre deux colonnes. Calcule-le : la caméra vérifiera sur la courbe.',
      predictQ: (t) => `Calcule $h(${t})$.`,
      predictSmall: 'un nombre décimal : la virgule s’écrit au clavier',
      predOk: (t, v) => `Ton point $(${t}\\,;\\,${v})$ tombe pile sur la courbe !`,
      predMiss: (t, v) =>
        `Ton point $(${t}\\,;\\,${v})$ est posé : la courbe passe ailleurs. Maya choisit une autre colonne.`,
      hugo: 'Hugo a rempli un carnet à la main. Il a écrit $h(4) = 20$.',
      hugoQ: 'Qu’a fait Hugo ?',
      hugoOk: 'Oui. Avec la parenthèse : $4 \\times (6 - 4) = 8$, le point du carnet.',
      copy: 'Dernière étape du carnet : un tableau de valeurs, comme au brevet.',
    },
    video: {
      hello:
        'Deuxième tir : cette fusée a un parachute ! Pas de formule cette fois : la caméra filme le vol et trace sa courbe.',
      filmed: 'Regarde : elle monte, le parachute s’ouvre au sommet, et elle redescend doucement.',
      goal: (t) => `Lire la hauteur à ${t} s`,
      goalLog: 'Lire l’altimètre',
      slideQ: (t) => `Glisse le curseur de la vidéo jusqu’à ${t} s.`,
      slideHow: 'Le curseur est sous l’axe du temps. La fusée se place à sa hauteur, sur le mât.',
      slideWrong: (x, t) => `Le curseur est à ${x} s. On cherche ${t} s : glisse-le encore.`,
      readQ: (t) => `À ${t} s, à quelle hauteur est la fusée ? Tape $h(${t})$.`,
      readSmall: 'lis le mât, en mètres',
      readAxis: (v, t) =>
        `${v}, c’est le temps du curseur : la hauteur se lit sur le mât, au bout du pointillé de ${t} s.`,
      readOther: (v) => `${v} m ? Suis le pointillé horizontal jusqu’au mât, et compte ses graduations.`,
      readOk: (t, v) => `$h(${t}) = ${v}$ : au bout de ${t} s, la fusée est à ${v} m.`,
      log: 'L’altimètre de la fusée note aussi sa hauteur toutes les 2 secondes, dans un tableau.',
      logQ: (t) => `Dans le tableau de l’altimètre, lis $h(${t})$.`,
      logSmall: 'cherche le temps dans la première ligne',
      logSwap: (v, t) =>
        `${v}, c’est un temps où la fusée est à ${t} m : tu as cherché ${t} dans la ligne des hauteurs. Cherche ${t} dans la ligne du temps.`,
      logOther: (v, t) => `${v} ? Trouve ${t} dans la ligne du temps : l’image est juste en dessous.`,
      logOk: (t, v) => `Sous ${t}, l’altimètre a noté ${v} : $h(${t}) = ${v}$.`,
      dire: 'Alors, comment lit-on l’image d’un temps sur la courbe ?',
      direQ: 'Pour lire $h(2)$ sur la courbe…',
      named: 'Oui ! L’image se lit en partant de l’axe horizontal, jusqu’à la courbe, puis sur l’axe vertical.',
      predict: 'Annonce la hauteur AVANT que la vidéo avance : elle vérifiera.',
      predictQ: (t) => `Sans bouger le curseur : $h(${t})$ ?`,
      predictSmall: 'lis la courbe à l’œil, puis tape la hauteur',
      predOk: (t, v) => `La vidéo avance à ${t} s : la fusée est à ${v} m, pile ton nombre !`,
      predMiss: (t, v) => `Tu annonces ${v} m. La vidéo avance à ${t} s : regarde où est la fusée. Un autre temps.`,
      tom: 'Tom lit l’image de 2 sur la courbe. Il trouve 10.',
      tomQ: 'Qu’a fait Tom ?',
      tomOk: 'Oui : de 2 sur le mât, il a trouvé un moment. L’image de 2 part de 2 s.',
      copy: 'Dernière étape de la vidéo : des lectures d’images, comme au brevet.',
    },
    balcon: {
      hello:
        'Troisième tir, même fusée à parachute. Inès monte sur le balcon du gymnase, à 8 m de haut, avec son appareil photo.',
      goalFlags: 'Planter un drapeau à chaque photo d’Inès',
      goalWindow: 'Planter les drapeaux du club, à 5 m',
      goalReport: 'Écrire le compte rendu du club',
      flagsQ:
        'La ligne du balcon traverse la grille. Plante un drapeau sur l’axe du temps à chaque moment où la fusée est à 8 m.',
      flagsHow: 'Prends un drapeau dans le seau et pose-le sur l’axe du temps. Puis « Photos prises ».',
      flagNot: (t, v) => `À ${t} s, la fusée est à ${v} m, pas au niveau du balcon. Le drapeau revient au seau.`,
      flagOk: (t) => `Clic ! À ${t} s, la fusée passe devant Inès.`,
      flagWin: (t) => `À ${t} s, la fusée passe devant la fenêtre du club.`,
      done: 'Photos prises 📸',
      doneWindow: 'Drapeaux plantés ✓',
      doneMissing: (n) =>
        `${n === 1 ? 'Un seul drapeau' : 'Ces drapeaux'} ? Suis la ligne du balcon jusqu’au bout : touche-t-elle encore la courbe ?`,
      doneNone: 'Aucun drapeau planté : cherche où la ligne du balcon touche la courbe.',
      flagsAll: 'Deux photos ! La fusée passe devant Inès en montant, puis en redescendant avec son parachute.',
      dire: 'Alors, comment dire ce que les drapeaux ont trouvé ?',
      direQ: 'La fusée est à 8 m au bout de 2 s et au bout de 4 s…',
      named: 'Oui ! 2 et 4 sont les antécédents de 8 par $h$. Il faut les lire TOUS.',
      gutter: 'La gouttière du gymnase est à 9 m. La ligne monte à 9 m.',
      gutterQ: 'Combien de fois la fusée passe-t-elle à 9 m ?',
      gutterOk: 'Oui : 9 n’a qu’un seul antécédent, 3. C’est le sommet du vol.',
      antenna: 'L’antenne du toit est à 10 m. La ligne monte à 10 m.',
      antennaQ: 'Combien de fois la fusée passe-t-elle à 10 m ?',
      antennaOk: 'Oui : 10 n’a aucun antécédent. La ligne passe au-dessus de la courbe.',
      window: 'La fenêtre du club est à 5 m. À toi : plante les drapeaux.',
      windowHow: 'Prends un drapeau dans le seau et pose-le sur l’axe du temps. Puis « Drapeaux plantés ».',
      windowAll: 'À 5 m : au bout de 1 s et au bout de 7 s. Les antécédents de 5 sont 1 et 7.',
      report:
        'Le club écrit son compte rendu pour le journal du collège. Chaque lecture devient une phrase, avec ses unités.',
      reportQ: (f) => `Le club a lu ${f}. Le journal écrit :`,
      reportOk: 'Oui : le nombre de départ est un temps, en secondes ; l’image une hauteur, en mètres.',
      copy: 'Dernière étape du balcon : des antécédents, comme au brevet.',
    },
  },
};

export const STORY = deep(STORY0);
STORY.voice = voiceOf(STORY);
