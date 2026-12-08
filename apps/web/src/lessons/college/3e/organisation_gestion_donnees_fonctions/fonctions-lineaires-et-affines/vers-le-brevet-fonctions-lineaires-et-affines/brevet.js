/**
 * « Vers le brevet — Fonctions linéaires et affines » — the lesson's content, drawn by `features/versLeBrevet`. A RAPID
 * REVISION of the unit (owner, 2026-11-26): for each of its four lessons the idea, the rule, the trap and the words,
 * and a twenty-second manipulation in the picture of the unit's stories (`manips.jsx`: a line through the origin, the
 * line of a lift, a printing machine, two tanks that fill); then two solved exercises in the brevet's format where the
 * student CHOOSES each next line; then a quick quiz of automatisms without a calculator. The revision has no typed
 * answer. `[d:…]` marks what is given, `[c:…]` a condition, `[g:…]` what is asked; `$…$` is LaTeX (a solved line and
 * an option are plain text). Own numbers (a basin and its pump, two hikers), away from the four lessons' yards and
 * with no money; checked by `brevet.test.js`.
 */
import { fr } from '../../../../../../features/versLeBrevet/text';
import { LiftManip, MeetPicture, OriginManip, PercentManip, StepsPicture, TanksManip } from './manips';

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
  id: 'fonctions-lineaires-et-affines',
  title: 'Fonctions linéaires et affines',

  // ── the map: four lessons and how one feeds the next
  lessons: [
    lesson({
      id: 'lineaire',
      Manip: OriginManip,
      title: 'Fonction linéaire et proportionnalité',
      short: 'on multiplie par un nombre fixe',
      idea: 'Une situation de proportionnalité se traduit par une fonction qui multiplie toujours par le même nombre : une fonction linéaire.',
      rule: 'Une fonction linéaire s’écrit $f(x) = ax$. Le nombre $a$ est son coefficient. Sa représentation graphique est une droite qui passe par l’origine du repère. Un seul nombre et son image donnent $a$ : on divise l’image par le nombre.',
      example: 'Une fontaine verse $12$ L en $3$ min : $a = 12 \\div 3 = 4$, donc $f(x) = 4x$.',
      trap: 'Ajouter le coefficient au lieu de multiplier ; diviser le nombre par son image ; tracer une droite qui ne passe pas par l’origine.',
      manip: 'Règle le coefficient jusqu’à ce que ta droite passe par le point de la situation.',
      words: [
        ['fonction linéaire', 'Une fonction qui multiplie x par un nombre fixe : x ↦ ax.'],
        ['coefficient', 'Le nombre a par lequel on multiplie.'],
        ['proportionnalité', 'Deux grandeurs dont l’une s’obtient en multipliant l’autre par un nombre fixe.'],
      ],
    }),
    lesson({
      id: 'affine',
      Manip: LiftManip,
      title: 'Fonction affine et sa droite',
      short: 'on multiplie, puis on ajoute',
      idea: 'Quand une quantité est déjà là au départ, puis augmente régulièrement, la fonction multiplie $x$ puis ajoute ce départ : c’est une fonction affine.',
      rule: 'Une fonction affine s’écrit $f(x) = ax + b$. Sa représentation est une droite : $b$ est l’ordonnée à l’origine, $a$ le coefficient directeur. Si $a$ est positif, la droite monte ; s’il est négatif, elle descend. Deux points suffisent pour la tracer.',
      example: 'Un ascenseur part de $12$ m et monte de $3$ m par seconde : $h(x) = 3x + 12$, et $h(5) = 27$.',
      trap: 'Échanger $a$ et $b$ ; faire partir la droite de l’origine alors que $b$ n’est pas nul ; oublier le signe de $a$ quand la droite descend.',
      manip: 'Règle $a$ et $b$ pour que ta droite recouvre celle de l’ascenseur.',
      words: [
        ['fonction affine', 'Une fonction de la forme x ↦ ax + b.'],
        ['ordonnée à l’origine', 'Le nombre b : l’image de 0, là où la droite coupe l’axe vertical.'],
        ['coefficient directeur', 'Le nombre a : il dit si la droite monte ou descend, et de combien.'],
      ],
    }),
    lesson({
      id: 'pourcentage',
      Manip: PercentManip,
      title: 'Augmenter ou baisser d’un pourcentage',
      short: 'un pourcentage devient une multiplication',
      idea: 'Augmenter ou diminuer d’un pourcentage revient à faire une seule multiplication : c’est une fonction linéaire.',
      rule: 'Augmenter de $t\\,\\%$, c’est multiplier par $1 + \\dfrac{t}{100}$. Diminuer de $t\\,\\%$, c’est multiplier par $1 - \\dfrac{t}{100}$. Dans l’autre sens, l’écart entre le coefficient et $1$ donne le pourcentage.',
      example: '$+\\,20\\,\\%$ : $50 \\times 1{,}2 = 60$. $-\\,20\\,\\%$ : $50 \\times 0{,}8 = 40$.',
      trap: 'Écrire $1{,}8$ pour $8\\,\\%$ ; multiplier par ce qui part au lieu de ce qui reste ; lire $-70\\,\\%$ dans le coefficient $0{,}7$.',
      manip:
        'Choisis le coefficient de la machine, puis retrouve l’étiquette d’une machine qui n’affiche que son coefficient.',
      words: [
        ['coefficient multiplicateur', 'Le nombre par lequel une évolution multiplie la valeur de départ.'],
        ['pourcentage d’évolution', 'L’écart du coefficient avec 1, écrit en centièmes.'],
        ['évolution', 'Une augmentation ou une diminution.'],
      ],
    }),
    lesson({
      id: 'modeliser',
      Manip: TanksManip,
      title: 'Choisir une fonction pour résoudre un problème',
      short: 'une formule, un graphique, une réponse',
      idea: 'Pour résoudre un problème, on traduit chaque situation par une fonction, puis on choisit l’outil qui répond : un calcul, un tableau ou un graphique.',
      rule: 'Ce qui se répète multiplie $x$ ; ce qui est là au départ s’ajoute. Pour comparer deux situations, on trace leurs deux droites : elles se coupent là où les deux images sont égales. Ce point est aussi la solution d’une équation.',
      example:
        '$3x = x + 8$ pour $x = 4$ : les droites de $x \\mapsto 3x$ et de $x \\mapsto x + 8$ se coupent au point $(4\\,;12)$.',
      trap: 'Confondre ce qui se répète et ce qui est là au départ ; lire l’ordonnée du point d’intersection quand on demande son abscisse.',
      manip: 'Déplace le curseur jusqu’au moment où les deux cuves contiennent autant.',
      words: [
        ['modéliser', 'Traduire une situation par une fonction.'],
        ['point d’intersection', 'Le point où deux droites se coupent : même abscisse, même ordonnée.'],
        ['équation', 'Une égalité où un nombre est inconnu, comme 3x = x + 8.'],
      ],
    }),
  ],
  // what one lesson gives the next, written on the lines of the map
  links: {
    'lineaire-affine': 'un nombre s’ajoute',
    'lineaire-pourcentage': 'multiplier par un coefficient',
    'affine-modeliser': 'choisir la bonne fonction',
  },
  // the map on one screen: where each tile stands, each line runs (a 1000 × 400 box) and its words sit
  map: {
    tiles: {
      lineaire: { left: '0%', top: '27%' },
      affine: { left: '37%', top: '0%' },
      pourcentage: { left: '37%', top: '54%' },
      modeliser: { left: '74%', top: '0%' },
    },
    links: [
      { id: 'lineaire-affine', d: 'M260 200C315 200 315 92 370 92', left: '26.6%', top: '21%' },
      { id: 'lineaire-pourcentage', d: 'M260 200C315 200 315 308 370 308', left: '26.6%', top: '70%' },
      { id: 'affine-modeliser', d: 'M630 92H740', left: '63.6%', top: '10%' },
    ],
    then: { left: '74%', top: '54%' },
  },

  // ── two solved exercises in the brevet's format: at each line the student chooses the next one
  solved: [
    {
      id: 'bassin',
      text: fr(
        'Une pompe remplit un bassin qui contient déjà [d:60 L]. Elle verse [d:15 L par minute] : le volume au bout de x minutes est v(x) = 15x + 60. [g:Donne la nature de v], [g:calcule v(8)], puis [g:trouve x] [c:quand le bassin contient 300 L]. [c:Une nouvelle pompe débite 20 % de plus] : [g:quel est son débit ?]',
      ),
      picture: {
        draw: StepsPicture,
        steps: [
          'Je reconnais la fonction',
          'Je calcule l’image',
          'Je résous l’équation',
          'Je multiplie par le coefficient',
        ],
      },
      lines: [
        line({
          tag: 'La nature',
          t: 'v(x) = 15x + 60 : on multiplie x par 15, puis on ajoute 60. La fonction v est affine.',
          ask: 'Quelle est la nature de v ?',
          ok: 'v est affine',
          at: 1,
          others: [
            ['v est linéaire', 'Une fonction linéaire ne fait que multiplier : ici, 60 s’ajoute.'],
            ['v est constante', 'Le volume change avec x : la pompe ajoute 15 L chaque minute.'],
          ],
          why: 'Elle s’écrit ax + b, avec a = 15 et b = 60.',
        }),
        line({
          tag: 'L’image',
          t: 'v(8) = 15 × 8 + 60 = 120 + 60 = 180 : le bassin contient 180 L au bout de 8 minutes.',
          ask: 'Calcule v(8).',
          ok: 'v(8) = 180',
          at: 2,
          others: [
            ['v(8) = 1 020', 'Tu as fait 15 × (8 + 60) : on multiplie d’abord, puis on ajoute 60.'],
            ['v(8) = 83', 'Tu as ajouté 15, 8 et 60 : 15x veut dire 15 × x.'],
          ],
          why: 'On remplace x par 8, puis on fait la multiplication avant l’addition.',
        }),
        line({
          tag: 'L’antécédent',
          t: '15x + 60 = 300, donc 15x = 240 et x = 16 : le bassin contient 300 L au bout de 16 minutes.',
          ask: 'Le bassin contient 300 L. Trouve x.',
          ok: '15x = 240, donc x = 16',
          at: 0,
          others: [
            ['x = 300 ÷ 15 = 20', 'Les 60 L du départ ne viennent pas de la pompe : on les retire d’abord.'],
            ['x = 300 − 60 = 240', 'Il reste à diviser par 15, le débit de la pompe.'],
          ],
          why: 'On retire 60, puis on divise par 15. Vérification : 15 × 16 + 60 = 300.',
        }),
        line({
          tag: 'Le pourcentage',
          t: 'Augmenter de 20 % revient à multiplier par 1,2 : 15 × 1,2 = 18 L par minute.',
          ask: 'Le débit augmente de 20 %. Calcule-le.',
          ok: '15 × 1,2 = 18',
          at: 1,
          others: [
            ['15 × 0,2 = 3', '3 L par minute, c’est seulement ce que le débit gagne.'],
            ['15 + 20 = 35', '20 % n’est pas 20 L : ce sont 20 centièmes du débit.'],
          ],
          why: 'Le coefficient multiplicateur d’une augmentation de 20 % est 1 + 20/100.',
        }),
      ],
    },
    {
      id: 'deux-randonneurs',
      text: fr(
        'Tom part du village à [d:4 km par heure] : f(x) = 4x. Lina, partie plus tôt, est déjà à [d:6 km du village] et marche à [d:2 km par heure] : g(x) = 2x + 6. [g:Dis laquelle est linéaire], [g:lis quand Tom rattrape Lina], puis [c:vérifie par le calcul].',
      ),
      picture: {
        draw: MeetPicture,
        xLabel: 'durée (h)',
        yLabel: 'distance (km)',
      },
      lines: [
        line({
          tag: 'La nature',
          t: 'f(x) = 4x est linéaire ; g est affine.',
          ask: 'Laquelle est linéaire ?',
          ok: 'f, car f(x) = 4x',
          at: 0,
          others: [
            ['g, car sa droite monte', 'Les deux droites montent : celle d’une fonction linéaire passe par l’origine.'],
            ['les deux', 'g ajoute 6 : sa droite coupe l’axe vertical en 6, pas à l’origine.'],
          ],
          why: 'Une fonction linéaire ne fait que multiplier x : sa droite passe par l’origine.',
        }),
        line({
          tag: 'La lecture',
          t: 'Les droites se coupent en x = 3 : au bout de 3 h.',
          ask: 'Lis le moment de la rencontre.',
          ok: 'au bout de 3 h',
          at: 2,
          others: [
            ['au bout de 12 h', '12 est l’ordonnée du point : c’est la distance, en km.'],
            ['au bout de 6 h', '6 est la distance de Lina au départ, lue sur l’axe vertical.'],
          ],
          why: 'La durée se lit sur l’axe horizontal, sous le point d’intersection.',
        }),
        line({
          tag: 'Le calcul',
          t: '4x = 2x + 6, donc 2x = 6 et x = 3.',
          ask: 'Vérifie par une équation.',
          ok: '4x = 2x + 6, donc x = 3',
          at: 1,
          others: [
            [
              '4x = 2x + 6, donc x = 6',
              'En retirant 2x des deux côtés, il reste 2x = 6 : il faut encore diviser par 2.',
            ],
            ['4x + 2x = 6, donc x = 1', 'Les deux distances sont égales : on écrit 4x = 2x + 6, on n’ajoute pas.'],
          ],
          why: 'Au moment de la rencontre, les deux distances sont égales.',
        }),
        line({
          tag: 'La réponse',
          t: 'Au bout de 3 h, à 12 km du village : f(3) = g(3) = 12.',
          ask: 'Réponds par une phrase.',
          ok: 'à 12 km, au bout de 3 h',
          at: 0,
          others: [
            [
              'à 3 km, au bout de 12 h',
              'Les heures se lisent sur l’axe horizontal, les kilomètres sur l’axe vertical.',
            ],
            ['à 18 km, au bout de 3 h', 'f(3) = 4 × 3 : calcule de nouveau la distance.'],
          ],
          why: 'Une phrase avec les deux unités : la durée, puis la distance.',
        }),
      ],
    },
  ],

  // ── the quick quiz: automatisms without a calculator, one tap each, the reason right after
  quiz: [
    {
      lesson: 'lineaire',
      q: 'Soit $f(x) = 7x$. L’image de $6$ par $f$ est…',
      choices: [['42', 1], ['13'], ['76']],
      why: '$f(6) = 7 \\times 6 = 42$.',
    },
    {
      lesson: 'lineaire',
      q: 'La droite qui représente une fonction linéaire passe toujours par…',
      choices: [['le point (1 ; 1)'], ['l’origine du repère', 1], ['le point (0 ; 1)']],
      why: 'L’image de $0$ est $a \\times 0 = 0$.',
    },
    {
      lesson: 'lineaire',
      q: '$g$ est linéaire et $g(4) = 10$. Son coefficient est…',
      choices: [['6'], ['40'], ['2,5', 1]],
      why: '$a = 10 \\div 4 = 2{,}5$ : on divise l’image par le nombre.',
    },
    {
      lesson: 'affine',
      q: 'Soit $h(x) = 3x + 5$. Le nombre $h(0)$ vaut…',
      choices: [['5', 1], ['8'], ['0']],
      why: '$h(0) = 3 \\times 0 + 5 = 5$ : c’est l’ordonnée à l’origine.',
    },
    {
      lesson: 'affine',
      q: 'La droite qui représente $x \\mapsto -2x + 9$…',
      choices: [['monte'], ['descend', 1], ['est horizontale']],
      why: 'Son coefficient directeur, $-2$, est négatif.',
    },
    {
      lesson: 'affine',
      q: 'Une droite passe par les points $(0\\,;2)$ et $(1\\,;7)$. Elle représente…',
      choices: [['x ↦ 2x + 5'], ['x ↦ 7x + 2'], ['x ↦ 5x + 2', 1]],
      why: '$b = 2$ et, quand $x$ augmente de $1$, l’image augmente de $5$.',
    },
    {
      lesson: 'pourcentage',
      q: 'Augmenter de $15\\,\\%$, c’est multiplier par…',
      choices: [['0,15'], ['1,15', 1], ['1,5']],
      why: '$1 + \\dfrac{15}{100} = 1{,}15$.',
    },
    {
      lesson: 'pourcentage',
      q: 'Diminuer de $30\\,\\%$, c’est multiplier par…',
      choices: [['0,7', 1], ['0,3'], ['1,3']],
      why: '$1 - \\dfrac{30}{100} = 0{,}7$ : il reste $70\\,\\%$.',
    },
    {
      lesson: 'pourcentage',
      q: 'Multiplier par $0{,}96$, c’est…',
      choices: [['diminuer de 96 %'], ['augmenter de 4 %'], ['diminuer de 4 %', 1]],
      why: '$1 - 0{,}96 = 0{,}04$ : le coefficient est à $4$ centièmes sous $1$.',
    },
    {
      lesson: 'modeliser',
      q: 'Une cuve contient $10$ L. On y verse $2$ L par minute. Son volume au bout de $x$ minutes est…',
      choices: [['2x + 10', 1], ['10x + 2'], ['12x']],
      why: 'Ce qui revient chaque minute multiplie $x$ ; ce qui est là au départ s’ajoute.',
    },
    {
      lesson: 'modeliser',
      q: 'Une situation de proportionnalité se modélise par une fonction…',
      choices: [['affine non linéaire'], ['linéaire', 1], ['constante']],
      why: 'Proportionnalité : on multiplie toujours par le même nombre.',
    },
    {
      lesson: 'modeliser',
      q: 'Les droites de $f$ et de $g$ se coupent au point $(5\\,;20)$. Alors…',
      choices: [['f et g sont égales partout'], ['f et g ont le même coefficient'], ['f(5) = g(5) = 20', 1]],
      why: 'Au point d’intersection, les deux images sont égales.',
    },
  ].map((q) => ({
    ...q,
    q: fr(q.q),
    why: fr(q.why),
    choices: q.choices.map(([t, ok]) => ({ t: fr(t), ok: Boolean(ok) })),
  })),
};
