/**
 * « Révision » of lesson `frequence-et-probabilite` — its OWN deck (features/revision/deck.js; REVISION_PAGE.md §4):
 * three stops, one per idea of the lesson, each in the same rhythm — the rule, a subject as on the brevet, a trap,
 * « à toi ». Hand-written: contexts and numbers of its own (a box of pencils, a drawing pin, a wheel of four colours —
 * none is the world's, none a textbook's). Every number is re-computed by `deck.test.js` of this folder.
 */
export const DECK = {
  stops: [
    {
      id: 'simuler',
      name: 'Simuler',
      title: 'Simuler une expérience',
      cards: [
        {
          kind: 'rule',
          ask: 'Comment simule-t-on un tirage avec un tableur ?',
          body: [
            'On tire un nombre entier au hasard entre 1 et le nombre d’issues équiprobables : un nombre par issue.',
            'Une couleur qui a $k$ issues reçoit $k$ nombres : elle sort quand $n \\leqslant k$.',
          ],
          formula: '$1 \\leqslant n \\leqslant N \\qquad \\text{couleur si } n \\leqslant k$',
        },
        {
          kind: 'brevet',
          ask: [
            'Une boîte contient 40 crayons de même forme, dont 14 bleus. Pour simuler le tirage d’un crayon, Inès utilise la formule =ALEA.ENTRE.BORNES(1;N) d’un tableur.',
            '1) Quelle valeur de $N$ faut-il choisir ?',
            '2) Quels nombres tirés doivent afficher « bleu » ?',
            '3) Lucas a écrit =ALEA.ENTRE.BORNES(0;40). Explique son erreur.',
          ],
          lines: [
            '1) Un nombre par crayon : $N = 40$.',
            '2) Bleu si le nombre tiré vérifie $n \\leqslant 14$ : 14 nombres sur 40.',
            '3) De 0 à 40, il y a 41 nombres, et le 0 ne correspond à aucun crayon.',
            'La simulation d’Inès donne au bleu $\\dfrac{14}{40}$, comme la boîte.',
          ],
        },
        {
          kind: 'trap',
          ask: '« La roue a trois couleurs : je tire un nombre entre 1 et 3, un par couleur. »',
          why: [
            'Non : les couleurs n’ont pas forcément les mêmes chances.',
            'On compte d’abord les parts égales, puis on donne à chaque couleur autant de nombres que de parts.',
          ],
        },
        {
          kind: 'type',
          ask: [
            'Une roue a 15 parts égales, dont 6 jaunes. Le tableur tire un nombre entre 1 et 15.',
            'Jusqu’à quel nombre doit-il afficher « jaune » ?',
          ],
          before: 'jaune si $n \\leqslant$',
          unit: '',
          answer: 6,
          wrong: [
            { is: 15, why: 'Tu as pris la borne : alors toute la roue serait jaune.' },
            { is: 9, why: 'Tu as compté les parts qui ne sont pas jaunes.' },
          ],
          miss: 'Pas encore. Un nombre par part : combien de parts sont jaunes ?',
          ok: 'Six nombres pour six parts jaunes.',
          done: '$n \\leqslant 6$ : 6 chances sur 15',
        },
      ],
    },
    {
      id: 'stabiliser',
      name: 'Stabiliser',
      title: 'La fréquence se stabilise',
      cards: [
        {
          kind: 'rule',
          ask: 'Que devient la fréquence d’une issue quand on répète l’expérience ?',
          body: [
            'La fréquence est le nombre de sorties divisé par le nombre d’essais.',
            'Sur peu d’essais, elle saute ; sur un grand nombre d’essais, elle se stabilise autour de la probabilité.',
          ],
          formula: '$\\text{fréquence} = \\dfrac{\\text{nombre de sorties}}{\\text{nombre d’essais}}$',
        },
        {
          kind: 'brevet',
          ask: [
            'On lance une punaise et on note si elle tombe pointe en l’air. Après 50 lancers : 21 fois ; après 2 000 lancers : 760 fois.',
            '1) Calcule la fréquence « pointe en l’air » sur les 50 premiers lancers, en pourcentage.',
            '2) Calcule-la sur les 2 000 lancers.',
            '3) Quelle estimation de la probabilité peut-on donner ?',
          ],
          lines: [
            '1) $\\dfrac{21}{50} = 0{,}42 = 42\\,\\%$',
            '2) $\\dfrac{760}{2\\,000} = 0{,}38 = 38\\,\\%$',
            '3) On garde la fréquence du plus grand nombre d’essais.',
            'La probabilité est environ $38\\,\\%$.',
          ],
        },
        {
          kind: 'trap',
          ask: '« Quatre lancers d’une pièce, trois fois pile : la probabilité de pile est $75\\,\\%$. »',
          why: [
            'Non : sur quatre lancers, la fréquence saute encore beaucoup.',
            'Seule une fréquence sur un grand nombre de lancers estime la probabilité.',
          ],
        },
        {
          kind: 'type',
          ask: [
            'Sur 800 tirages, une boule rouge sort 296 fois.',
            'Quelle est la fréquence du rouge, en pourcentage ?',
          ],
          before: 'fréquence :',
          unit: '%',
          answer: 37,
          wrong: [
            { is: 296, why: 'C’est le nombre de sorties : divise-le par le nombre de tirages.' },
            { is: 0.37, why: 'C’est la fréquence en écriture décimale : on la veut en pourcentage.' },
          ],
          miss: 'Pas encore. Divise les sorties par les tirages, puis multiplie par 100.',
          ok: 'Le rouge sort un peu plus d’une fois sur trois.',
          done: '$\\dfrac{296}{800} = 0{,}37 = 37\\,\\%$',
        },
      ],
    },
    {
      id: 'juger',
      name: 'Juger',
      title: 'Juger un modèle',
      cards: [
        {
          kind: 'rule',
          ask: 'Comment sait-on si des résultats vont avec un modèle ?',
          body: [
            'Le modèle donne une probabilité $p$ ; sur $n$ essais, l’effectif attendu est $p \\times n$.',
            'De petits écarts sont dus au hasard. Un grand écart sur beaucoup d’essais met le modèle en doute.',
          ],
          formula: '$\\text{effectif attendu} = p \\times n$',
        },
        {
          kind: 'brevet',
          ask: [
            'Une roue de 4 parts égales (bleu, rouge, vert, jaune) est lancée 1 200 fois : bleu 296, rouge 310, vert 288, jaune 306.',
            '1) Si la roue est équilibrée, combien de fois chaque couleur est-elle attendue ?',
            '2) Calcule la fréquence du rouge, arrondie au dixième de pourcentage.',
            '3) La roue semble-t-elle équilibrée ?',
          ],
          lines: [
            '1) $\\dfrac{1}{4} \\times 1\\,200 = 300$',
            '2) $\\dfrac{310}{1\\,200} \\approx 25{,}8\\,\\%$, proche de $25\\,\\%$.',
            '3) Les écarts à 300 sont de 12 au plus, sur 1 200 lancers.',
            'Ce sont de petits écarts : la roue semble équilibrée.',
          ],
        },
        {
          kind: 'trap',
          ask: '« Le vert est sorti 288 fois au lieu de 300 : la roue est truquée. »',
          why: [
            'Non : un modèle annonce des chances, pas des effectifs exacts.',
            'Un écart de 12 sur 1 200 lancers, le hasard en fait autant.',
          ],
        },
        {
          kind: 'pick',
          ask: 'Un dé équilibré à 6 faces est lancé 1 200 fois. Quel nombre de sorties de la face 2 mettrait le modèle en doute ?',
          options: ['370', '193', '208', '214'],
          correct: 0,
          wrong: {
            1: 'On attend $\\dfrac{1}{6} \\times 1\\,200 = 200$ : 193 n’en est qu’à 7.',
            2: 'On attend 200 : 208 n’en est qu’à 8, un petit écart.',
            3: 'On attend 200 : un écart de 14 sur 1 200 lancers, le hasard en fait autant.',
          },
          ok: '370, c’est presque deux fois les 200 attendus : un grand écart.',
        },
      ],
    },
  ],
};
