/**
 * THE CONTENT of lesson `fonction-lineaire` for the flat world `ligne-express` « Ligne Express » (GAME_WORLD.md « Ligne
 * Express ») — PURE. One evening of deliveries on an electric cargo bike, ridden from left to right without ever turning
 * back: the check-up of what he must know (a platform run, easy questions first, no clock), the charging station (🗝 lineaire), the GPS of
 * the ride (🗝 droite), the convoy, a relay with the team's couriers (🗝 coefficient), the crêperie's scale (🗝 modeliser), then the
 * last round (a final test, no clock). The world names no lesson: every number, sentence and link of the evening is here. Own numbers.
 * The answers that count are built with `vault/rules.js › numbersOf` — numbers below 1 000, so the speeds are in
 * metres per SECOND (the server's claim admits no more).
 */
import { voiceOf } from './voice';
import { GENERATORS } from './waves';

const BASE = '/courses/college';

export const EXPRESS = {
  title: 'Ligne Express',
  subtitle: 'Une soirée de livraisons à vélo cargo',
  hello: 'Ce soir, on livre tout le quartier ! Avant de partir, on vérifie l’équipement… et tes acquis.',

  // ── 0. THE CHECK-UP: eight questions, the EASY ones first (owner, 2026-12-06: « start with easy questions so the
  // student is motivated »), no clock; what he missed sends him to the lesson that teaches it ──
  check: {
    title: 'Le check-up',
    intro:
      'On vérifie ce que tu dois déjà savoir : le repère, la proportionnalité, l’image par une fonction. Les premières questions sont faciles — on monte doucement.',
    topics: {
      proportion: {
        name: 'La proportionnalité (4e)',
        path: `${BASE}/4e/proportionnalite_fonctions/proportionnalite-4e`,
      },
      fonction: {
        name: 'La notion de fonction',
        path: `${BASE}/3e/organisation_gestion_donnees_fonctions/notion-de-fonction`,
      },
      repere: { name: 'Se repérer dans le plan (5e)', path: `${BASE}/5e/espace_geometrie/reperage-5e` },
    },
    questions: [
      // warm-ups: one reading, one division, one multiplication
      {
        topic: 'repere',
        q: 'Le point $A(2\\,;7)$ : son abscisse est…',
        right: '$2$',
        wrong: [
          ['$7$', '7 est écrit en second : c’est l’ordonnée. L’abscisse s’écrit en premier.'],
          ['$9$', '$9 = 2 + 7$ : on n’additionne pas les coordonnées, on lit l’une d’elles.'],
        ],
      },
      {
        topic: 'proportion',
        q: '4 cahiers coûtent 8 €. Un cahier coûte…',
        right: '2 €',
        wrong: [
          ['4 €', '$4 = 8 - 4$ : tu as retiré le nombre de cahiers. Le prix se partage entre les 4 cahiers.'],
          ['32 €', '$32 = 4 \\times 8$ : un seul cahier ne peut pas coûter plus cher que quatre.'],
        ],
      },
      {
        topic: 'fonction',
        q: '$f(x) = 2x$. Alors $f(5)$ vaut…',
        right: '$10$',
        wrong: [
          ['$7$', '$7 = 2 + 5$ : $2x$ veut dire $2 \\times x$, une multiplication.'],
          ['$2{,}5$', 'Tu as divisé 5 par 2 : $2x$ veut dire $2 \\times x$.'],
        ],
      },
      // then a step up
      {
        topic: 'repere',
        q: 'Le point $(4\\,;0)$ est sur…',
        right: 'l’axe des abscisses',
        wrong: [
          ['l’axe des ordonnées', 'Sur l’axe des ordonnées, c’est l’abscisse qui vaut 0 : ici elle vaut 4.'],
          ['l’origine', 'À l’origine, les deux coordonnées valent 0 : ici l’abscisse vaut 4.'],
        ],
      },
      {
        topic: 'proportion',
        q: 'Le prix est proportionnel au nombre de cahiers : 3 cahiers coûtent 6 €. 7 cahiers coûtent…',
        right: '14 €',
        wrong: [
          ['10 €', 'Tu as ajouté 4 € pour 4 cahiers de plus : en proportionnalité, on multiplie, on n’ajoute pas.'],
          ['21 €', '21 = 3 × 7 : tu as multiplié les deux nombres de cahiers, pas le prix d’un cahier.'],
        ],
      },
      {
        topic: 'fonction',
        q: '$f(x) = 3x - 1$. Alors $f(4)$ vaut…',
        right: '$11$',
        wrong: [
          ['$13$', 'Le signe devant 1 est un « − » : on retire 1, on ne l’ajoute pas.'],
          ['$6$', '$3x$ veut dire $3 \\times x$ : il y a une multiplication entre 3 et 4.'],
        ],
      },
      // the hardest: a coefficient, and a situation that is NOT proportional
      {
        topic: 'proportion',
        q: 'Tableau de proportionnalité : $2 \\to 10$ et $5 \\to 25$. Le coefficient est…',
        right: '$5$',
        wrong: [
          ['$8$', '$8 = 10 - 2$ : c’est un écart. Le coefficient multiplie la première ligne.'],
          ['$15$', '$15 = 25 - 10$ : c’est un écart entre deux nombres, pas un coefficient.'],
        ],
      },
      {
        topic: 'proportion',
        q: 'Taxi : 3 € à la montée, puis 2 € par km. Le prix est-il proportionnel à la distance ?',
        right: 'Non',
        wrong: [
          ['Oui, il augmente', 'Augmenter ensemble ne suffit pas : regarde le prix pour 0 km.'],
          ['Oui, 2 € par km', 'Les 2 € par km ne sont pas tout le prix : il y a aussi les 3 € de la montée.'],
        ],
      },
    ],
  },

  // ── 1. THE CHARGING STATION (🗝 lineaire): ONE charger charged freely (owner, 2026-12-06: « keep only one »), a
  //       formula tested on HIS ticket, a prediction, then the brevet copy ──
  borne: {
    module: 1,
    key: 'lineaire',
    title: 'La borne de recharge',
    rate: 4, // % per minute
    // the charger he charges with as often as he likes (`start`: what it gives the moment it is plugged — 0 here)
    chargers: [{ id: 'A', name: 'Borne A', rate: 4, start: 0, tint: '#3b6cf6' }],
    asks: [11, 13, 14, 17, 18, 19, 21, 22, 23],
    // the screen's formula of charger A: one is right (a·x), the others are the ways one goes wrong
    tiles: [
      // `sub(x)`: the formula with HIS minutes in place of x — what the test writes on each ticket
      { tex: '4x', f: (x) => 4 * x, sub: (x) => `4 \\times ${x}`, right: true },
      { tex: 'x + 4', f: (x) => x + 4, sub: (x) => `${x} + 4` },
      { tex: '4x + 4', f: (x) => 4 * x + 4, sub: (x) => `4 \\times ${x} + 4` },
      { tex: 'x \\div 4', f: (x) => x / 4, sub: (x) => `${x} \\div 4` },
    ],
    // the durations of the prediction that comes BEFORE the formula: the first he has no ticket for
    guesses: [10, 20, 15, 5, 12, 8, 6],
    // the brevet copy: `[[v]]` a number he types, `[[right|wrong|wrong]]` a word he picks
    brevet: (x) => ({
      ask: `Une borne charge une batterie de 4 % par minute. On note $f(x)$ le pourcentage gagné en $x$ minutes. 1) Justifier que $f$ est une fonction linéaire. 2) Calculer $f(${x})$ et conclure.`,
      lines: [
        `$f(x) = $ [[4]] $\\times x$ : $f$ est de la forme $ax$, donc $f$ est une fonction [[linéaire|affine|constante]].`,
        `$f(${x}) = 4 \\times $ [[${x}]] $=$ [[${4 * x}]]`,
        `En ${x} minutes, la batterie gagne [[${4 * x}]] %.`,
      ],
    }),
    brevetAsks: [12, 15, 16, 20, 24],
    // ── the plan of 2026-12-07 (« a place in five beats »): what « prévoir » and « varier » ask at the station ──
    // « parce que »: the reason of his right prediction — `family`: the mistake a wrong reason belongs to
    because: (a, x) => [
      { text: `Chaque minute ajoute ${a} % : ${x} minutes, c’est ${x} fois ${a} %.`, right: true },
      {
        text: `$${a}x$ veut dire $${a} + x$.`,
        family: 'additive',
        why: `Avec $${a} + x$, le pack n’aurait gagné que ${a + x} % : il en montre bien plus.`,
      },
      {
        text: 'Mes tickets donnaient à peu près ce nombre.',
        why: 'Un ticket ne suffit pas : il faut la règle qui marche pour toutes les durées.',
      },
    ],
    // the reverse question: the % a teammate wants exactly — he looks for the minutes (an antecedent)
    targets: [36, 52, 64, 76, 88],
    // the trap: a charger that is NOT linear — the pack arrives with 20 % already
    turbo: { id: 'T', name: 'Borne Turbo', rate: 2, start: 20, tint: '#e8893a' },
    turboChoices: [
      { text: 'Non : à 0 minute, le pack a déjà 20 %.', right: true },
      {
        text: 'Oui : elle ajoute toujours 2 % par minute.',
        family: 'grows',
        why: 'Ajouter toujours la même chose ne suffit pas : sur tes deux tickets Turbo, divise le pourcentage par les minutes.',
      },
      {
        text: 'Oui : plus on charge, plus le pack monte.',
        family: 'grows',
        why: 'Monter ensemble ne suffit pas : regarde ce que le pack affiche à 0 minute.',
      },
    ],
    // a teammate's ticket filled by hand, with ONE mistake: he is the corrector
    kenji: (a, x) => [
      { text: `Il a ajouté ${a} et ${x}.`, right: true },
      { text: `Il a multiplié ${a} par ${x}.`, why: `${a} × ${x} ferait bien plus que ${a + x}.` },
      { text: `Il a divisé ${x} par ${a}.`, why: `${x} ÷ ${a} ferait bien moins que ${a + x}.` },
    ],
  },

  // ── 2. THE GPS (🗝 droite): rides at several speeds (and in traffic), a ruler to lay on the dots, a point he places ──
  gps: {
    module: 2,
    key: 'droite',
    title: 'Le GPS du vélo',
    a: 6, // metres per second — the speed of the evaluation
    speeds: [
      { id: 's4', label: '4 m/s', a: 4, tint: '#19a3a8' },
      { id: 's6', label: '6 m/s', a: 6, tint: '#3b6cf6' },
      { id: 's8', label: '8 m/s', a: 8, tint: '#7a6ff0' },
      // stop-and-go: the metres of each 15 s, not one speed — its dots are NOT on a line through the origin
      { id: 'jam', label: 'Bouchons', steps: [120, 30, 0, 90, 150, 30, 60, 120], tint: '#e0607e' },
    ],
    xMax: 120,
    yMax: 960,
    asks: [45, 55, 65, 75, 85, 95, 105, 115],
    brevet: (x) => ({
      ask: `Le vélo roule à 6 m/s. On note $d(x)$ la distance en mètres après $x$ secondes : $d(x) = 6x$. Justifier que sa représentation graphique passe par l’origine, puis donner le point de la droite d’abscisse ${x}.`,
      lines: [
        `$d$ est une fonction [[linéaire|affine]] : sa représentation graphique est une droite qui passe par [[l’origine|le point (0 ; 6)|le point (6 ; 0)]].`,
        `$d(${x}) = 6 \\times $ [[${x}]] $=$ [[${6 * x}]]`,
        `La droite passe par le point de coordonnées ( [[${x}]] ; [[${6 * x}]] ).`,
      ],
    }),
    brevetAsks: [35, 40, 70, 80, 110],
    // ── the plan of 2026-12-07 (« a place in five beats ») ──
    // « dire »: what his steady rides have in common — tested against his ride in traffic
    common: [
      { text: 'Leurs points sont alignés, et la droite passe par l’origine.', right: true },
      {
        text: 'Leurs points montent toujours.',
        family: 'grows',
        why: 'Dans les bouchons aussi, les points montent : pourtant ta règle n’y touchait jamais tous les points.',
      },
      {
        text: 'Leurs points sont alignés, peu importe où passe la droite.',
        family: 'origin',
        why: 'Regarde où arrive chacune de tes droites quand on la prolonge : toujours au même point.',
      },
    ],
    // « parce que »: the reason of the ordinate he typed
    because: (a, x) => [
      { text: `L’ordonnée est ${a} fois l’abscisse : $${a} \\times ${x}$.`, right: true },
      {
        text: `L’abscisse est ${a} fois l’ordonnée.`,
        family: 'swap',
        why: `Alors l’ordonnée serait plus petite que ${x} : ton point est bien plus haut.`,
      },
      {
        text: `L’ordonnée, c’est l’abscisse plus ${a}.`,
        family: 'additive',
        why: `$${x} + ${a} = ${x + a}$ : ton point est bien plus haut que ${x + a}.`,
      },
    ],
    // the reverse question: the distance of a client's home (m) — he looks for the abscissa
    targets: [270, 330, 390, 450, 510, 570],
    // the trap: a teammate who rides at the same speed with a head start — aligned dots, NOT through the origin
    head: 120,
    trapChoices: [
      { text: 'Non : sa droite ne passe pas par l’origine.', right: true },
      {
        text: 'Oui : ses points sont alignés.',
        family: 'origin',
        why: 'Alignés ne suffit pas : regarde où sa droite coupe l’axe des distances.',
      },
      {
        text: 'Oui : il roule à la même vitesse que toi.',
        family: 'origin',
        why: 'Même vitesse, oui. Mais regarde sa distance à 0 seconde.',
      },
    ],
    // a teammate's point, placed with ONE mistake (abscissa and ordinate swapped): he finds it, then drags it right
    swaps: [10, 15, 20],
    mate: (a, x) => [
      { text: 'Elle a inversé l’abscisse et l’ordonnée.', right: true },
      {
        text: `Elle a oublié de multiplier par ${a}.`,
        why: `Sans multiplier, elle aurait placé le point (${x} ; ${x}).`,
      },
      {
        text: `Elle a ajouté ${a} au lieu de multiplier.`,
        why: `En ajoutant ${a}, elle aurait placé le point (${x} ; ${x + a}).`,
      },
    ],
  },

  // ── 3. THE CONVOY (🗝 coefficient): a RELAY with teammates (owner, 2026-12-07, decision 8: not rivals) — the first
  //       free (drag his line or type), the next ones typed; the copy. The key stays `rivals` (the save names it). ──
  rivals: {
    module: 3,
    key: 'coefficient',
    title: 'Le convoi',
    list: [
      {
        name: 'Nova',
        ride: 'trottinette',
        tint: '#e86fa3',
        pairs: [
          [36, 7],
          [44, 7],
          [52, 7],
        ],
      },
      {
        name: 'Kenji',
        ride: 'vélo',
        tint: '#e0a030',
        pairs: [
          [45, 9],
          [35, 9],
          [55, 9],
        ],
      },
      {
        name: 'Inès',
        ride: 'rollers',
        tint: '#7a6ff0',
        pairs: [
          [48, 8],
          [56, 8],
          [64, 8],
        ],
      },
    ],
    brevet: ([t, a]) => ({
      ask: `Sami roule à vitesse constante : en ${t} s, il parcourt ${t * a} m. La distance est une fonction linéaire $d$ du temps. Déterminer son coefficient, puis l’expression de $d(x)$.`,
      lines: [
        `$d$ est linéaire : $d(x) = ax$. Comme $d(${t}) = ${t * a}$, on a $a \\times ${t} = ${t * a}$.`,
        `$a = $ [[${t * a}]] $\\div$ [[${t}]] $=$ [[${a}]]`,
        `Donc $d(x) = $ [[${a}]] $x$. Vérification : [[${a}]] $\\times ${t} = ${t * a}$.`,
      ],
    }),
    brevetPairs: [
      [42, 6],
      [32, 9],
      [54, 7],
      [38, 8],
    ],
    // ── the plan of 2026-12-07 (« a place in five beats ») ──
    // « dire »: how he found his speed in the practice relay — on HER point (t s ; d m)
    rule: (name, t, d) => [
      { text: `$a = ${d} \\div ${t}$ : la distance divisée par le temps.`, right: true },
      {
        text: `$a = ${t} \\div ${d}$ : le temps divisé par la distance.`,
        family: 'inverse',
        why: `$${t} \\div ${d}$ est plus petit que 1 : à cette vitesse, tu serais resté loin derrière ${name}.`,
      },
      {
        text: `$a = ${d} - ${t}$ : la distance moins le temps.`,
        family: 'undo',
        why: `$${d} - ${t} = ${d - t}$ : à ${d - t} m/s, tu aurais filé loin devant ${name}.`,
      },
    ],
    // « parce que »: what the coefficient MEANS
    because: (name, t, d, a) => [
      { text: `${a} m/s : la distance parcourue en 1 seconde.`, right: true },
      {
        text: `${a} : le temps qu’il faut pour faire 1 mètre.`,
        family: 'inverse',
        why: `Il ne faut pas ${a} secondes pour 1 mètre : en 1 seconde, ${name} fait déjà plusieurs mètres.`,
      },
      {
        text: `${a} : la distance du point de passage.`,
        why: `Le point de passage est à ${d} m, au bout de ${t} s : ce n’est pas ce que dit ton régulateur.`,
      },
    ],
    // the trap: a teammate with TWO checkpoints whose quotients differ — no line from the origin takes both
    trap: [
      [20, 160],
      [40, 280],
    ],
    trapChoices: ([[t1, d1], [t2, d2]]) => [
      { text: `Non : $${d1} \\div ${t1}$ et $${d2} \\div ${t2}$ ne donnent pas le même nombre.`, right: true },
      {
        text: `Oui : $a = ${d1 / t1}$, comme pour son premier point.`,
        why: `Avec $a = ${d1 / t1}$, à ${t2} s elle serait à ${(d1 / t1) * t2} m : son deuxième point est à ${d2} m.`,
      },
      {
        text: 'Oui : sa distance augmente avec le temps.',
        family: 'grows',
        why: 'Augmenter ne suffit pas : ta droite n’a jamais touché ses deux points à la fois.',
      },
    ],
    // a teammate's calculation with ONE mistake (the quotient upside down): he finds it, then types the right one
    mate: (t) => [
      { text: 'Il a divisé le temps par la distance.', right: true },
      {
        text: 'Il a divisé la distance par le temps.',
        why: `Regarde l’ordre de sa division : il a écrit ${t} en premier, et ${t}, c’est le temps.`,
      },
      { text: 'Il a multiplié le temps par la distance.', why: 'Son calcul porte un signe ÷, pas un signe ×.' },
    ],
  },

  // ── 4. THE CRÊPERIE (🗝 modeliser): the scale played freely (± ladles, the bowl on or off, TARE, a live graph) ──
  crepe: {
    module: 4,
    key: 'modeliser',
    title: 'La crêperie de Lou',
    per: 40, // g per ladle
    bowl: 250, // g
    needs: [480, 520, 560, 600, 640],
    brevet: (need) => ({
      ask: `Une louche contient 40 g de farine. On note $m(x)$ la masse de farine, en grammes, de $x$ louches. Lou a besoin de ${need} g de farine : combien de louches doit-elle verser ?`,
      lines: [
        `La masse est proportionnelle au nombre de louches : $m(x) = $ [[40]] $x$.`,
        `On résout $40x = ${need}$ : $x = ${need} \\div 40 = $ [[${need / 40}]]`,
        `Lou doit verser [[${need / 40}]] louches.`,
      ],
    }),
    brevetNeeds: [360, 440, 680, 720],
    // ── the plan of 2026-12-07 (« a place in five beats ») ──
    // « parce que »: why he divided — the order gives a MASS, he looks for the ladles
    because: (per, need) => [
      { text: `On cherche $x$ tel que $${per}x = ${need}$ : $x = ${need} \\div ${per}$.`, right: true },
      {
        text: `On calcule $m(${need})$ : $${per} \\times ${need}$.`,
        family: 'undo',
        why: `$m(${need})$ serait la masse de ${need} louches : ici, ${need} est une masse, pas un nombre de louches.`,
      },
      {
        text: `On retire ${per} à ${need}.`,
        family: 'undo',
        why: `Retirer ${per} g, c’est retirer UNE louche : cela ne compte pas les louches.`,
      },
    ],
    // the direct question after the order: the ladles Lou pours at once — he predicts the mass
    pours: [7, 8, 9, 11],
    // Lou's note with ONE mistake (the bowl weighed with the flour): he names it, then weighs again with the scale
    notes: [6, 8, 9],
    note: (per) => [
      { text: 'Elle a pesé le bol avec la farine.', right: true },
      {
        text: 'Elle a versé une louche de trop.',
        why: `Une louche de trop ferait ${per} g de plus : l’écart est bien plus grand.`,
      },
      {
        text: 'Elle a oublié une louche.',
        why: `Une louche oubliée ferait ${per} g de moins : ici, la balance affiche trop.`,
      },
    ],
  },

  // ── THE CALCULATIONS OF THE ROAD (owner, 2026-12-07, decision 1: at most two bare calculations per ride, no figure,
  //    no letter): on the ride TO each place, from the lesson's own computations — `[op, a, list]` gives a × n or
  //    n ÷ a (the list holds multiples of a). Products of the charger (4x) before the station, of the bike (6x) before
  //    the GPS, the speeds d ÷ t before the convoy, the ladles (40x, need ÷ 40) before the crêperie and the last round. ──
  rideCalcs: {
    borne: [
      ['×', 4, [12, 13, 15, 16, 17]],
      ['×', 4, [21, 23, 24, 25]],
    ],
    gps: [
      ['×', 6, [15, 25, 35, 45]],
      ['÷', 4, [48, 52, 56, 64, 72]],
    ],
    convoi: [
      ['×', 6, [55, 65, 75, 85]],
      ['÷', 7, [42, 49, 56, 63]],
    ],
    crepe: [
      ['÷', 9, [45, 54, 63, 81]],
      ['×', 40, [11, 12, 13, 14]],
    ],
    depot: [
      ['×', 7, [12, 15, 20, 25]],
      ['÷', 6, [54, 72, 96, 108]],
    ],
    rush: [
      ['÷', 40, [440, 480, 520, 560, 600]],
      ['×', 8, [35, 45, 55, 65]],
    ],
  },

  // ── THE ORDERS: the evening is a round of deliveries, and each place done delivers one — its slip, shown with
  //    the round's book once the place's window is closed (the lesson's words are already said there) ──
  orders: {
    borne: {
      title: 'Une batterie de rechange, chargée',
      note: 'L’équipe de nuit repart avec une batterie pleine : tu sais prévoir sa charge.',
    },
    gps: {
      title: 'Un colis suivi au GPS',
      note: 'Le client a suivi ton trajet en direct : des points alignés avec l’origine.',
    },
    convoi: {
      title: 'Le colis du relais',
      note: 'Passé de main en main sans s’arrêter : à chaque équipier son coefficient.',
    },
    crepe: {
      title: 'La farine de la crêperie de Lou',
      note: 'Pesée à la louche près : Lou peut lancer sa pâte.',
    },
  },

  // ── L’ACCROCHE (the plan of 2026-12-07): one real problem of the night, answered by instinct before the check-up —
  //    no mark —, and again at the very end as a full brevet problem (the last round's third part). The end card
  //    shows both answers side by side. ──
  hook: {
    radio: '📻 Radio du dépôt',
    ask: 'Lou attend sa farine dans 150 secondes, à 720 m d’ici. Ton vélo roule à 6 m/s. Tu y seras à temps ?',
    lead: 'Réponds à l’instinct : rien n’est noté. On en reparle à la fin de la soirée.',
    answers: [
      ['yes', 'Oui, à temps'],
      ['no', 'Non, trop tard'],
      ['unsure', 'Je ne sais pas encore'],
    ],
    labels: { yes: 'Oui, à temps', no: 'Non, trop tard', unsure: 'Je ne sais pas encore' },
    after: 'Réponse notée. On la vérifiera ensemble à la fin de la soirée. En route !',
    right: 'yes',
    // the same problem at the end, written as at the brevet: the function, an image, an antecedent, the sentence
    problem: {
      ask: 'Lou attend sa farine dans 150 s, à 720 m. Le vélo roule à 6 m/s. On note $d(x)$ la distance parcourue, en mètres, en $x$ secondes. Le vélo arrive-t-il à temps ?',
      lines: [
        'La distance est proportionnelle au temps : $d(x) = $ [[6]] $x$.',
        'En 150 s, le vélo parcourt $d(150) = 6 \\times 150 = $ [[900]] m.',
        'Il atteint 720 m quand $6x = 720$, donc $x = 720 \\div 6 = $ [[120]] s.',
        'Donc le vélo arrive [[à temps|trop tard]] : il lui faut [[moins|plus]] de 150 s.',
      ],
    },
    closeRight: 'Oui : 120 s suffisent, et Lou attend 150 s. Ce soir, tu ne devines plus : tu le prouves.',
  },

  // ── LE DÉPÔT (the plan of 2026-12-07, « the crossroads »): back at the depot before the last round, three short
  //    jobs where NOBODY says which idea to use — one function under its four faces, six parcels to sort (linear or
  //    not, and the sign that says so), a teammate's brevet copy to correct. ──
  depot: {
    title: 'Le dépôt',
    // job 1 — one function, four faces: each order shows ONE face; he sets his function (the line's round end, or the
    // coefficient he types) until his four faces say the same thing. `a` is the coefficient the order hides.
    faces: [
      { face: 'table', a: 7, x: 4, key: 'coefficient', order: 'Un tableau : 4 s → 28 m' },
      { face: 'phrase', a: 5, key: 'modeliser', order: 'Une phrase : « Le tapis avance de 5 mètres chaque seconde. »' },
      { face: 'point', a: 9, x: 6, key: 'droite', order: 'Un point de la droite : (6 ; 54)' },
    ],
    xs: [1, 2, 4, 6, 10],
    // job 2 — linear or not: six parcels, two shelves, then the sign that told him
    sort: [
      {
        id: 'kilo',
        label: 'Pommes : 3 € le kilo',
        linear: true,
        signs: [
          { text: 'On multiplie toujours la masse par 3.', right: true },
          {
            text: 'Le prix augmente avec la masse.',
            family: 'grows',
            why: 'Augmenter ne suffit pas : un taxi aussi coûte plus cher quand il roule plus.',
          },
        ],
      },
      {
        id: 'taxi',
        label: 'Taxi : 3 € au départ, puis 2 € par km',
        linear: false,
        signs: [
          { text: 'À 0 km, on paie déjà 3 €.', right: true },
          {
            text: 'Le prix n’augmente pas.',
            why: 'Il augmente bien : 2 € de plus à chaque kilomètre. Cherche ce qui se passe au départ.',
          },
        ],
      },
      {
        id: 'through',
        graph: { a: 2, b: 0 },
        label: 'Une droite',
        linear: true,
        signs: [
          { text: 'La droite passe par l’origine.', right: true },
          {
            text: 'La droite monte.',
            family: 'grows',
            why: 'Monter ne suffit pas : l’autre droite du dépôt monte aussi.',
          },
        ],
      },
      {
        id: 'off',
        graph: { a: 1.5, b: 3 },
        label: 'Une droite',
        linear: false,
        signs: [
          { text: 'La droite ne passe pas par l’origine.', right: true },
          {
            text: 'Les points ne sont pas alignés.',
            family: 'origin',
            why: 'Ils sont alignés : c’est bien une droite. Regarde où elle coupe l’axe vertical.',
          },
        ],
      },
      {
        id: 'same',
        table: [
          [3, 12],
          [5, 20],
        ],
        label: 'Un tableau',
        linear: true,
        signs: [
          { text: '$12 \\div 3$ et $20 \\div 5$ donnent le même nombre.', right: true },
          {
            text: 'On ajoute 8 pour passer de 12 à 20.',
            family: 'additive',
            why: 'Ce que l’on ajoute d’une colonne à l’autre ne dit rien : compare chaque colonne à elle-même.',
          },
        ],
      },
      {
        id: 'differ',
        table: [
          [2, 10],
          [4, 16],
        ],
        label: 'Un tableau',
        linear: false,
        signs: [
          { text: '$10 \\div 2$ et $16 \\div 4$ ne donnent pas le même nombre.', right: true },
          {
            text: 'Les nombres du bas sont plus grands que ceux du haut.',
            family: 'grows',
            why: 'C’est aussi vrai dans le tableau linéaire d’à côté : ce n’est pas le signe.',
          },
        ],
      },
    ],
    hintLinear: 'Pas si vite : cherche ce que cela donne pour 0, ou compare les quotients.',
    hintNot: 'Regarde encore : pour 0, cela donne 0, et le quotient ne change pas.',
    // job 3 — a teammate's brevet copy with ONE wrong line, drawn from the lesson's own mistake families
    copies: [
      {
        family: 'additive',
        ask: 'La borne A recharge de 4 % par minute. Quelle charge donne-t-elle en 15 minutes ?',
        lines: ['Soit $x$ le nombre de minutes.', '$f(x) = 4x$', '$f(15) = 4 + 15 = 19$', 'La borne donne 19 %.'],
        wrong: 2,
        fix: { label: '$f(15) =$', unit: '%', answer: 60 },
        said: 'Oui : $4x$ veut dire 4 fois $x$, pas 4 plus $x$. Écris le bon résultat.',
      },
      {
        family: 'inverse',
        ask: 'Nova parcourt 252 m en 36 s, à vitesse constante. Quel est le coefficient de la fonction $d$ ?',
        lines: [
          '$d$ est linéaire : $d(x) = ax$.',
          '$d(36) = 252$',
          '$a = 36 \\div 252$',
          'Le coefficient est plus petit que 1.',
        ],
        wrong: 2,
        fix: { label: '$a =$', unit: 'm/s', answer: 7 },
        said: 'Oui : le coefficient, c’est la distance divisée par le temps. Écris le bon coefficient.',
      },
      {
        family: 'undo',
        ask: 'Une louche contient 40 g de farine. Combien de louches pour 520 g ?',
        lines: ['Soit $x$ le nombre de louches.', '$m(x) = 40x$', '$40x = 520$', '$x = 520 - 40 = 480$'],
        wrong: 3,
        fix: { label: '$x =$', unit: 'louches', answer: 13 },
        said: 'Oui : pour défaire « fois 40 », on divise par 40. Écris le bon nombre de louches.',
      },
    ],
    lineRight: 'Cette ligne est juste. L’erreur est ailleurs : cherche le calcul qui ne respecte pas la fonction.',
  },

  // ── THE MISTAKE FAMILIES of the lesson (the plan of 2026-12-07, « the diagnosis »): a wrong answer belongs to one
  //    (`rules.js › familyOf`, or the `family` of a choice); the second of a family opens its repair (`repairs.js`) ──
  families: {
    additive: { name: 'Ajouter au lieu de multiplier', icon: '➕' },
    count: { name: 'Compter une fois de trop', icon: '🔢' },
    inverse: { name: 'Diviser à l’envers', icon: '🔃' },
    undo: { name: 'Défaire un produit sans diviser', icon: '↩️' },
    grows: { name: 'Croire que « ça monte ensemble » suffit', icon: '📈' },
    swap: { name: 'Inverser abscisse et ordonnée', icon: '🔀' },
    origin: { name: 'Oublier l’origine', icon: '🎯' },
  },

  // ── 5. THE LAST ROUND: the final test — the lesson's questions, brevet style, no clock (owner, 2026-12-06) ──
  rush: {
    title: 'La dernière tournée',
    // part 1 — five quick orders on the road (the plan of 2026-12-07: three parts — recognise, decide, produce)
    kinds: ['image', 'reconnaitre', 'point', 'coefficient', 'antecedent'],
    // the skill a first-try parcel of each kind feeds (the form « choose »)
    keys: {
      image: 'lineaire',
      reconnaitre: 'lineaire',
      point: 'droite',
      coefficient: 'coefficient',
      antecedent: 'modeliser',
    },
    generators: GENERATORS,
    // part 2 — the sort: linear or not, then why. `key`: the skill a first-try success feeds (form « decide »)
    sort: [
      {
        text: '$g(x) = 5x$',
        linear: true,
        key: 'lineaire',
        reasons: [
          { text: 'Elle est de la forme $ax$, avec $a = 5$.', right: true },
          {
            text: 'Elle contient un $x$.',
            family: 'grows',
            why: '$5x + 2$ contient aussi un $x$ : cela ne suffit pas.',
          },
        ],
      },
      {
        text: '$h(x) = 5x + 2$',
        linear: false,
        key: 'lineaire',
        reasons: [
          { text: '$h(0) = 2$ : l’image de 0 n’est pas 0.', right: true },
          {
            text: 'Le coefficient 5 est trop grand.',
            why: 'Un coefficient peut être aussi grand que l’on veut : regarde ce qui est ajouté.',
          },
        ],
      },
      {
        text: 'Un robinet verse 9 litres par minute. Volume versé selon la durée.',
        linear: true,
        key: 'modeliser',
        reasons: [
          { text: 'Le volume est 9 fois la durée : $v(x) = 9x$.', right: true },
          {
            text: 'Le volume augmente avec la durée.',
            family: 'grows',
            why: 'Augmenter ne suffit pas : il faut multiplier toujours par le même nombre.',
          },
        ],
      },
      {
        text: 'Piscine : 10 € l’inscription, puis 4 € par séance. Prix selon le nombre de séances.',
        linear: false,
        key: 'modeliser',
        reasons: [
          { text: 'Pour 0 séance, on paie déjà 10 €.', right: true },
          {
            text: 'Le prix d’une séance change.',
            why: 'Chaque séance coûte toujours 4 € : cherche ce que l’on paie avant la première.',
          },
        ],
      },
    ],
    sortHint: {
      linear: 'Vérifie : que donne-t-elle pour 0 ? Multiplie-t-on toujours par le même nombre ?',
      not: 'Regarde encore : pour 0, on obtient 0, et l’on multiplie toujours par le même nombre.',
    },
  },

  // after the evening: the lesson's own exam training (« Espace d’entraînement », bank sittings at the brevet's format)
  training: `${BASE}/3e/organisation_gestion_donnees_fonctions/fonction-lineaire?outil=entrainement`,

  // ── THE LESSON'S WINDOWS: opened after each discovery (owner, 2026-12-03), and at any moment from « 📘 » ──
  // `lab`: the live mini-lab of the window (a kind the world draws: machine, line, ratio, situations)
  windows: {
    lineaire: {
      icon: '🔌',
      title: 'Fonction linéaire',
      idea: 'Une fonction qui <b>multiplie</b> $x$ par un nombre fixe $a$, et rien d’autre, s’appelle une <b>fonction linéaire</b>.',
      formula: 'f(x) = ax',
      short: 'f(x) = ax',
      method: [
        '$f(19)$ se lit « f de 19 » : c’est l’<b>image</b> de 19, pas un produit.',
        'Le nombre $a$ s’appelle le <b>coefficient</b> : pour toute valeur non nulle, $f(x) \\div x = a$.',
        'L’image de 0 est toujours 0 : $f(0) = a \\times 0 = 0$.',
      ],
      trap: '$f(x) = 4x + 4$ n’est pas linéaire : on ajoute 4, et $f(0) = 4$.',
      exam: {
        ask: '$f(x) = 4x$. Justifier que $f$ est linéaire et calculer $f(15)$.',
        answer: ['$f(x) = 4x$ est de la forme $ax$ avec $a = 4$ : $f$ est linéaire.', '$f(15) = 4 \\times 15 = 60$.'],
      },
      lab: { kind: 'machine', a: [2, 4, 5], plus: 4 },
    },
    droite: {
      icon: '🛰️',
      title: 'Sa représentation graphique',
      idea: 'Dans un repère, la représentation graphique d’une fonction linéaire est une <b>droite qui passe par l’origine</b>.',
      formula: '\\text{l’origine } (0\\,;0) \\text{ et le point } (x\\,;ax)',
      short: '(0\\,;0) \\text{ et } (x\\,;ax)',
      method: [
        'L’origine est déjà un point de la droite.',
        'On choisit une valeur de $x$, on calcule $f(x)$ : on place le point $(x\\,;f(x))$.',
        'On trace à la règle la droite qui passe par ces deux points.',
      ],
      trap: 'Relier deux points sans passer par l’origine : la droite d’une fonction linéaire y passe toujours.',
      exam: {
        ask: 'Tracer la représentation graphique de $d(x) = 6x$.',
        answer: [
          '$d$ est linéaire : sa représentation est une droite qui passe par l’origine.',
          '$d(50) = 6 \\times 50 = 300$ : elle passe aussi par le point $(50\\,;300)$.',
        ],
      },
      lab: { kind: 'line', aMin: 1, aMax: 10 },
    },
    coefficient: {
      icon: '🤝',
      title: 'Trouver le coefficient',
      idea: 'Un nombre $x$ non nul et son image $f(x)$ suffisent pour retrouver le coefficient.',
      formula: 'a = \\dfrac{f(x)}{x}',
      short: 'a = \\dfrac{f(x)}{x}',
      method: [
        'On écrit $f(x) = ax$ avec le nombre et son image : $a \\times 36 = 252$.',
        'On divise l’image par le nombre : $a = 252 \\div 36 = 7$.',
        'On vérifie : $7 \\times 36 = 252$.',
      ],
      trap: 'Diviser à l’envers ($36 \\div 252$) ou soustraire ($252 - 36$).',
      exam: {
        ask: '$f$ est linéaire et $f(36) = 252$. Déterminer $f(x)$.',
        answer: ['$f(x) = ax$ et $f(36) = 252$, donc $a = 252 \\div 36 = 7$.', 'Donc $f(x) = 7x$.'],
      },
      lab: { kind: 'ratio', a: 7, xMax: 70 },
    },
    modeliser: {
      icon: '🥞',
      title: 'Modéliser la proportionnalité',
      idea: 'Deux grandeurs <b>proportionnelles</b> : on passe de l’une à l’autre par une fonction linéaire.',
      formula: 'm(x) = 40x \\qquad 40x = 520 \\iff x = 13',
      short: 'm(x) = 40x',
      method: [
        'On écrit « Soit $x$ … » : ce que $x$ représente, avec son unité.',
        'Le coefficient, c’est ce qui correspond à <b>une</b> unité : 40 g pour une louche.',
        'On répond par une phrase, avec l’unité.',
      ],
      trap: 'Une grandeur qui ne vaut pas 0 au départ (le bol sur la balance, la montée du taxi) n’est pas proportionnelle.',
      exam: {
        ask: 'Une louche contient 40 g de farine. Combien de louches pour 520 g ?',
        answer: [
          'Soit $x$ le nombre de louches : $m(x) = 40x$.',
          '$40x = 520$, donc $x = 520 \\div 40 = 13$.',
          'Il faut 13 louches.',
        ],
      },
      lab: {
        kind: 'situations',
        list: [
          { name: 'Farine (sans le bol)', f: 'm(x) = 40x', at: (x) => 40 * x, unit: 'g', of: 'louches' },
          { name: 'Farine dans le bol', f: 'm(x) = 40x + 250', at: (x) => 40 * x + 250, unit: 'g', of: 'louches' },
          { name: 'Taxi', f: 'p(x) = 2x + 3', at: (x) => 2 * x + 3, unit: '€', of: 'km' },
          { name: 'Vélo à 6 m/s', f: 'd(x) = 6x', at: (x) => 6 * x, unit: 'm', of: 's' },
        ],
      },
    },
  },
};

// ZÉRO'S VOICE (owner, 2026-12-07): every line he says aloud, built from this content — `voice.js`
EXPRESS.voice = voiceOf(EXPRESS);
