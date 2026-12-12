/**
 * « Révision » of lesson `puissances-d-exposant-negatif` — its OWN deck (features/revision/deck.js; REVISION_PAGE.md §4):
 * four stops, one per idea of the lesson, each in the same rhythm — the rule, a subject as on the brevet, a trap,
 * « à toi ». Hand-written: contexts and numbers of its own (a photocopier's zoom, a bacterium, a tiled wall, a data
 * centre — none is the world's, none the bank's, none a textbook's). Every number is re-computed by `deck.test.js` of
 * this folder.
 */
export const DECK = {
  stops: [
    {
      id: 'quotient',
      name: 'Les paires',
      title: 'Simplifier un quotient par paires',
      cards: [
        {
          kind: 'rule',
          ask: 'Comment simplifier un quotient de facteurs égaux ?',
          body: [
            'Un même facteur en haut et en bas se simplifie : la paire vaut 1.',
            'On compte ce qui reste, et de quel côté. S’il ne reste rien, il reste 1.',
          ],
          formula: '$\\dfrac{a \\times a}{a \\times a \\times a} = \\dfrac{1}{a}$',
        },
        {
          kind: 'brevet',
          ask: [
            'Un photocopieur réduit une image de 54 cm de large : chaque réduction divise sa largeur par 3, chaque agrandissement la multiplie par 3. On fait 5 réductions et 2 agrandissements.',
            '1) Écris le quotient par lequel la largeur est multipliée.',
            '2) Simplifie-le.',
            '3) Quelle est la largeur finale ?',
          ],
          lines: [
            '1) $\\dfrac{3 \\times 3}{3 \\times 3 \\times 3 \\times 3 \\times 3}$',
            '2) Deux paires se simplifient : il reste $\\dfrac{1}{3 \\times 3 \\times 3} = \\dfrac{1}{27}$',
            '3) $54 \\div 27 = 2$',
            'L’image finale mesure 2 cm de large.',
          ],
        },
        {
          kind: 'trap',
          ask: '« $\\dfrac{5 \\times 5}{5 \\times 5} = 0$ »',
          why: ['Non : chaque paire vaut 1, pas 0.', 'Tout se simplifie : il reste 1.'],
        },
        {
          kind: 'type',
          ask: [
            '$\\dfrac{7 \\times 7 \\times 7 \\times 7}{7 \\times 7 \\times 7 \\times 7 \\times 7 \\times 7} = \\dfrac{1}{n}$',
            'Que vaut $n$ ?',
          ],
          before: '$n =$',
          answer: 49,
          wrong: [
            { is: 2, why: 'Tu as compté les facteurs qui restent : il reste à les multiplier.' },
            { is: 7, why: 'Il reste deux facteurs 7 en bas, pas un seul.' },
            { is: 0, why: 'Une paire vaut 1, jamais 0 : regarde les facteurs du bas qui restent.' },
          ],
          miss: 'Pas encore. Barre les paires, puis multiplie les facteurs qui restent en bas.',
          ok: 'Quatre paires partent, deux facteurs 7 restent en bas.',
          done: '$\\dfrac{1}{7 \\times 7} = \\dfrac{1}{49}$',
        },
      ],
    },
    {
      id: 'inverse',
      name: 'Exposant négatif',
      title: 'L’exposant négatif : $a^{-n} = \\dfrac{1}{a^{n}}$',
      cards: [
        {
          kind: 'rule',
          ask: 'Que vaut $a^{-n}$ ?',
          body: [
            '$a^{-n}$ est l’inverse de $a^{n}$ : c’est un nombre positif.',
            'Pour 10 : $10^{-n}$ s’écrit avec un 1 au $n$-ième rang après la virgule.',
          ],
          formula: '$a^{-n} = \\dfrac{1}{a^{n}}$',
        },
        {
          kind: 'brevet',
          ask: [
            'Une bactérie mesure $10^{-6}$ m de long.',
            '1) Écris $10^{-6}$ sous la forme d’une fraction.',
            '2) Donne son écriture décimale.',
            '3) Combien de ces bactéries, mises bout à bout, font 1 m ?',
          ],
          lines: [
            '1) $10^{-6} = \\dfrac{1}{10^{6}}$',
            '2) $10^{-6} = 0{,}000\\,001$',
            '3) $1 \\div 10^{-6} = 10^{6}$',
            'Il faut un million de bactéries pour faire 1 m.',
          ],
        },
        {
          kind: 'trap',
          ask: '« $3^{-3} = -9$ »',
          why: [
            'Non : un exposant négatif ne rend pas le nombre négatif.',
            '$3^{-3} = \\dfrac{1}{3 \\times 3 \\times 3} = \\dfrac{1}{27}$',
          ],
        },
        {
          kind: 'type',
          ask: ['Écris $2^{-5}$ en écriture décimale.'],
          before: '$2^{-5} =$',
          answer: 0.03125,
          wrong: [
            { is: -32, why: 'Un exposant négatif ne rend pas le nombre négatif : c’est un inverse.' },
            { is: -10, why: 'Tu as multiplié 2 par −5 : l’exposant compte des divisions par 2.' },
            { is: 32, why: '32, c’est $2^{5}$ : $2^{-5}$ est son inverse.' },
          ],
          miss: 'Pas encore. Écris $\\dfrac{1}{2^{5}}$, puis divise 1 par ce nombre.',
          ok: 'Un nombre positif, plus petit que 1.',
          done: '$2^{-5} = \\dfrac{1}{32} = 0{,}031\\,25$',
        },
      ],
    },
    {
      id: 'definition',
      name: 'Une puissance',
      title: 'Un produit écrit avec une seule puissance',
      cards: [
        {
          kind: 'rule',
          ask: 'Comment écrire $a^{m} \\times a^{n}$ avec une seule puissance ?',
          body: [
            'On déplie : les facteurs d’un exposant positif en haut, ceux d’un exposant négatif en bas.',
            'On simplifie par paires et on compte : en bas, l’exposant est négatif.',
          ],
          formula:
            '$a^{3} \\times a^{-5} = \\dfrac{a \\times a \\times a}{a \\times a \\times a \\times a \\times a} = a^{-2}$',
        },
        {
          kind: 'brevet',
          ask: [
            'Un mur est couvert de $3^{4}$ carreaux identiques ; un carreau a une aire de $3^{-6}$ m².',
            '1) Écris l’aire du mur sous la forme d’un produit de deux puissances.',
            '2) Écris-la avec une seule puissance de 3, en revenant à la définition.',
            '3) Donne cette aire sous forme de fraction.',
          ],
          lines: [
            '1) $3^{4} \\times 3^{-6}$',
            '2) Quatre facteurs 3 en haut, six en bas : il en reste deux en bas, $3^{-2}$',
            '3) $3^{-2} = \\dfrac{1}{9}$',
            'Le mur a une aire de $\\dfrac{1}{9}$ m².',
          ],
        },
        {
          kind: 'trap',
          ask: '« $10^{3} \\times 10^{-5} = 10^{-15}$ »',
          why: [
            'Non : on ne multiplie pas les exposants d’un produit.',
            'Trois facteurs en haut, cinq en bas : $10^{-2}$.',
          ],
        },
        {
          kind: 'pick',
          ask: 'Lequel de ces produits vaut $5^{-1}$ ?',
          options: [
            '$5^{2} \\times 5^{-3}$',
            '$5^{2} \\times 5^{3}$',
            '$5^{-2} \\times 5^{-3}$',
            '$5^{6} \\times 5^{-6}$',
          ],
          correct: 0,
          wrong: {
            1: 'Cinq facteurs en haut, aucun en bas : $5^{5}$.',
            2: 'Cinq facteurs en bas : $5^{-5}$.',
            3: 'Tout se simplifie : il reste $5^{0} = 1$.',
          },
          ok: 'Deux facteurs en haut, trois en bas : il en reste un en bas.',
        },
      ],
    },
    {
      id: 'regles',
      name: 'Compter',
      title: 'Compter les facteurs sans tout écrire',
      cards: [
        {
          kind: 'rule',
          ask: 'Quand les facteurs sont trop nombreux ?',
          body: [
            'Produit : on ajoute les exposants. Quotient : on soustrait. Puissance d’une puissance : on multiplie.',
            'Au-delà du programme : la définition suffit toujours.',
          ],
          formula: '$a^{m} \\times a^{n} = a^{m+n} \\quad \\dfrac{a^{m}}{a^{n}} = a^{m-n} \\quad (a^{m})^{n} = a^{mn}$',
        },
        {
          kind: 'brevet',
          ask: [
            'Un centre de données a $10^{3}$ baies ; chaque baie porte $10^{2}$ disques de $10^{13}$ octets. Un octet consomme $10^{-15}$ kWh par jour.',
            '1) Combien de disques en tout ?',
            '2) Combien d’octets en tout ?',
            '3) Quelle énergie par jour ?',
          ],
          lines: [
            '1) $10^{3} \\times 10^{2} = 10^{5}$ disques',
            '2) $10^{5} \\times 10^{13} = 10^{18}$ octets',
            '3) $10^{18} \\times 10^{-15} = 10^{3}$ kWh',
            'Le centre consomme $10^{3}$ kWh, mille kilowattheures, par jour.',
          ],
        },
        {
          kind: 'trap',
          ask: '« $(10^{-2})^{3} = 10^{1}$ »',
          why: ['Non : trois paquets de $10^{-2}$, on multiplie les exposants.', '$(10^{-2})^{3} = 10^{-6}$.'],
        },
        {
          kind: 'type',
          ask: ['$\\dfrac{10^{5}}{10^{-4}} = 10^{k}$', 'Que vaut $k$ ?'],
          before: '$k =$',
          answer: 9,
          wrong: [
            { is: 1, why: 'Tu as soustrait 4 : on soustrait l’exposant du bas, avec son signe.' },
            { is: -20, why: 'Un quotient ne multiplie pas les exposants.' },
            { is: -9, why: 'Diviser par $10^{-4}$, c’est multiplier par $10^{4}$ : le nombre grandit.' },
          ],
          miss: 'Pas encore. Écris la soustraction des exposants, avec le signe de celui du bas.',
          ok: 'Diviser par une puissance négative, c’est multiplier.',
          done: '$\\dfrac{10^{5}}{10^{-4}} = 10^{5 - (-4)} = 10^{9}$',
        },
      ],
    },
  ],
};
