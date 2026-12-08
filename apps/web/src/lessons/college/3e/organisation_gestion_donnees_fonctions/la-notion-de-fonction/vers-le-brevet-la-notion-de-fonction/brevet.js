/**
 * « Vers le brevet — La notion de fonction » — the lesson's content, drawn by `features/versLeBrevet`. A RAPID REVISION
 * of the unit (owner, 2026-11-26): for each of its three lessons the idea, the rule, the trap and the words, and a
 * twenty-second manipulation in the picture of « La galerie des nombres » (`manips.jsx`); then two solved exercises in
 * the brevet's format where the student CHOOSES each next line; then a quick quiz of automatisms without a calculator
 * (the brevet's first part). The revision has no typed answer. `[d:…]` marks what is given, `[c:…]` a condition,
 * `[g:…]` what is asked; `$…$` is LaTeX (a solved line and an option are plain text). Own numbers (`k : x ↦ 3x + 2`,
 * the canteen queue, the bike track), away from the three lessons' yards; checked by `brevet.test.js`.
 */
import { fr } from '../../../../../../features/versLeBrevet/text';
import { CurveManip, KioskManip, PipeManip, StepsPicture, TrackPicture } from './manips';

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

/** The numbers of the second solved exercise (its picture is drawn from them) — `brevet.test.js` re-computes them. */
export const TRACK = { image: 1, level: 100, check: 4 };

export const UNIT = {
  id: 'la-notion-de-fonction',
  title: 'La notion de fonction',

  // ── the map: three lessons and how one feeds the next
  lessons: [
    lesson({
      id: 'image',
      Manip: KioskManip,
      title: 'Qu’est-ce qu’une fonction ? Image et antécédent',
      short: 'un nombre entre, un seul sort',
      idea: 'Une fonction est une machine à nombres : pour chaque nombre qui entre, elle donne un seul nombre qui sort.',
      rule: 'Si $f(x) = y$, alors $y$ est l’image de $x$ par $f$, et $x$ est un antécédent de $y$. On écrit aussi $f:x \\mapsto y$. Pour calculer une image, on fait les opérations dans l’ordre de la formule.',
      example: '$k:x \\mapsto 3x + 2$ : $k(10) = 3 \\times 10 + 2 = 32$, donc $32$ est l’image de $10$.',
      trap: 'Lire $k(4)$ comme « $k$ fois $4$ » ; faire les deux opérations dans le mauvais ordre ; échanger l’image et l’antécédent.',
      manip: 'Choisis le ticket que la borne imprime, puis trouve combien d’heures donnent le prix affiché.',
      words: [
        ['fonction', 'Une machine qui, à chaque nombre, associe un seul nombre.'],
        ['image', 'Le nombre qui sort : dans f(4) = 14, c’est 14.'],
        ['antécédent', 'Un nombre qui entre : dans f(4) = 14, 4 est un antécédent de 14.'],
      ],
    }),
    lesson({
      id: 'courbe',
      Manip: CurveManip,
      title: 'Lire une fonction dans un tableau ou sur une courbe',
      short: 'monter, puis suivre la ligne',
      idea: 'Un tableau de valeurs donne des points ; reliés, ils forment la courbe de la fonction. Sur la courbe, on lit des images et des antécédents.',
      rule: 'L’image de $a$ : on part de $a$ sur l’axe horizontal, on monte jusqu’à la courbe, on lit sur l’axe vertical. Les antécédents de $b$ : on suit la ligne horizontale de $b$ ; chaque point où elle touche la courbe en donne un.',
      example: 'La file d’attente de la cantine : $q(5) = 50$, à $12$ h $05$ il y a $50$ élèves.',
      trap: 'Donner un seul antécédent quand la ligne touche la courbe deux fois ; échanger les deux axes.',
      manip: 'Déplace le curseur et plante un drapeau à chaque minute où la file compte le nombre d’élèves demandé.',
      words: [
        ['tableau de valeurs', 'Une ligne de nombres qui entrent, une ligne de leurs images.'],
        ['abscisse', 'Le nombre lu sur l’axe horizontal : celui qui entre.'],
        ['ordonnée', 'Le nombre lu sur l’axe vertical : son image.'],
      ],
    }),
    lesson({
      id: 'calcul',
      Manip: PipeManip,
      title: 'Trouver un antécédent par le calcul',
      short: 'défaire, la dernière d’abord',
      idea: 'Chercher un antécédent, c’est connaître le nombre qui sort et chercher celui qui entre : on résout une équation.',
      rule: 'Pour résoudre $f(x) = b$, on défait les opérations de $f$ en commençant par la dernière. Les antécédents de $0$ par un produit : l’un des facteurs est nul. On vérifie en calculant l’image du nombre trouvé.',
      example: '$k(x) = 35$ : $3x + 2 = 35$, $3x = 33$, $x = 11$ ; et $k(11) = 35$.',
      trap: 'Défaire dans le mauvais ordre ; oublier de vérifier ; ne garder qu’un antécédent de $0$ par un produit.',
      manip: 'Range deux opérations dans le tuyau du retour, puis remonte : la borne vérifie avec ton résultat.',
      words: [
        ['équation', 'Une égalité où un nombre est inconnu, comme f(x) = 35.'],
        ['opération inverse', 'Celle qui défait : − 2 défait + 2, ÷ 3 défait × 3.'],
        ['produit nul', 'Un produit vaut 0 quand l’un de ses facteurs vaut 0.'],
      ],
    }),
  ],
  // what one lesson gives the next, written on the lines of the map
  links: {
    'image-courbe': 'image et antécédent',
    'image-calcul': 'la formule de la fonction',
  },
  // the map on one screen: where each tile stands, each line runs (a 1000 × 400 box) and its words sit
  map: {
    tiles: {
      image: { left: '0%', top: '27%' },
      courbe: { left: '37%', top: '0%' },
      calcul: { left: '37%', top: '54%' },
    },
    links: [
      { id: 'image-courbe', d: 'M260 200C315 200 315 92 370 92', left: '26.6%', top: '21%' },
      { id: 'image-calcul', d: 'M260 200C315 200 315 308 370 308', left: '26.6%', top: '70%' },
    ],
    then: { left: '74%', top: '27%' },
  },

  // ── two solved exercises in the brevet's format: at each line the student chooses the next one
  solved: [
    {
      id: 'parc-aquatique',
      text: fr(
        'Pour la sortie au parc aquatique, le car coûte [d:150 €] et l’entrée [d:12 € par élève]. Le prix total pour x élèves est f(x) = 12x + 150. [g:Calcule l’image de 25 par f], puis [g:trouve le nombre d’élèves] [c:si le prix total est 534 €].',
      ),
      picture: {
        draw: StepsPicture,
        steps: [
          'Je calcule l’image',
          'Je le dis avec les mots',
          'J’écris l’équation',
          'Je défais, la dernière d’abord',
        ],
      },
      lines: [
        line({
          tag: 'L’image',
          t: 'f(25) = 12 × 25 + 150 = 300 + 150 = 450',
          ask: 'Calcule f(25).',
          ok: 'f(25) = 450',
          at: 1,
          others: [
            ['f(25) = 2 100', 'Tu as fait 12 × (25 + 150) : la fonction multiplie d’abord, puis ajoute 150.'],
            ['f(25) = 187', 'Tu as ajouté 12, 25 et 150 : 12x veut dire 12 × x.'],
          ],
          why: 'On remplace x par 25, puis on fait la multiplication avant l’addition.',
        }),
        line({
          tag: 'Les mots',
          t: '450 est l’image de 25 par f : pour 25 élèves, la sortie coûte 450 €.',
          ask: 'Dis-le avec les mots du chapitre.',
          ok: '450 est l’image de 25',
          at: 2,
          others: [
            ['25 est l’image de 450', 'L’image est le nombre qui sort : ici, c’est 450 qui sort.'],
            ['450 est un antécédent de 25', 'Un antécédent est le nombre qui entre : ici, c’est 25 qui entre.'],
          ],
          why: 'Dans f(25) = 450, 25 entre et 450 sort.',
        }),
        line({
          tag: 'L’équation',
          t: 'On cherche x tel que f(x) = 534, soit 12x + 150 = 534.',
          ask: 'Le prix total est 534 €. Quelle équation ?',
          ok: '12x + 150 = 534',
          at: 0,
          others: [
            ['f(534) = 12 × 534 + 150', '534 est le prix, donc le nombre qui sort : on ne le fait pas entrer dans f.'],
            ['12(x + 150) = 534', 'La fonction multiplie x par 12, puis ajoute 150 : la parenthèse change l’ordre.'],
          ],
          why: 'Le prix est l’image : on cherche son antécédent.',
        }),
        line({
          tag: 'La résolution',
          t: '12x = 534 − 150 = 384, donc x = 384 ÷ 12 = 32 : 32 élèves partent.',
          ask: 'Défais les opérations, la dernière d’abord.',
          ok: '12x = 384, donc x = 32',
          at: 2,
          others: [
            ['x = 534 ÷ 12 − 150', 'La fonction ajoute 150 en dernier : on retire d’abord 150, puis on divise par 12.'],
            ['x = 534 − 150 = 384', 'Il reste à défaire la multiplication par 12.'],
          ],
          why: 'On retire 150, puis on divise par 12. Vérification : 12 × 32 + 150 = 534.',
        }),
      ],
    },
    {
      id: 'piste-vtt',
      text: fr(
        'La courbe donne l’altitude de la piste de VTT du club, en m, à x km du départ : a(x) = 10x(6 − x) + 20. [g:Lis l’altitude à 1 km du départ], puis [g:à quelles distances l’altitude vaut 100 m]. [c:Vérifie une lecture par le calcul.]',
      ),
      picture: {
        draw: TrackPicture,
        ...TRACK,
        xLabel: 'distance (km)',
        yLabel: 'altitude (m)',
      },
      lines: [
        line({
          tag: 'L’image',
          t: 'On part de 1 sur l’axe horizontal, on monte à la courbe, on lit 70 : a(1) = 70.',
          ask: 'Lis l’altitude à 1 km du départ.',
          ok: 'a(1) = 70',
          at: 0,
          others: [
            ['a(70) = 1', 'Les kilomètres entrent : on part de 1 sur l’axe horizontal.'],
            ['a(1) = 100', 'Au-dessus de 1, la courbe n’est pas à la hauteur de 100.'],
          ],
          why: 'On monte jusqu’à la courbe, puis on lit à gauche, sur l’axe vertical.',
        }),
        line({
          tag: 'Les antécédents',
          t: 'La ligne horizontale de 100 touche la courbe deux fois : au-dessus de 2 et de 4.',
          ask: 'Suis la ligne horizontale de 100.',
          ok: 'à 2 km et à 4 km',
          at: 1,
          others: [
            ['à 2 km seulement', 'La ligne de 100 touche la courbe une seconde fois, dans la descente.'],
            ['à 3 km', 'Au-dessus de 3, la courbe est plus haut que la ligne de 100.'],
          ],
          why: 'Chaque point où la ligne touche la courbe donne un antécédent.',
        }),
        line({
          tag: 'Le calcul',
          t: 'a(4) = 10 × 4 × (6 − 4) + 20 = 80 + 20 = 100 : la lecture est exacte.',
          ask: 'Vérifie que a(4) = 100.',
          ok: '10 × 4 × 2 + 20 = 100',
          at: 2,
          others: [
            ['10 × 4 × 6 − 4 + 20 = 256', 'La parenthèse se calcule d’abord : 6 − 4 = 2.'],
            ['10 × 4 × 22 = 880', 'On ajoute 20 à la fin, après le produit.'],
          ],
          why: 'La parenthèse d’abord, puis le produit, puis l’addition.',
        }),
        line({
          tag: 'La réponse',
          t: 'L’altitude vaut 100 m à 2 km et à 4 km du départ : 100 a deux antécédents, 2 et 4.',
          ask: 'Réponds par une phrase.',
          ok: '100 a deux antécédents : 2 et 4',
          at: 1,
          others: [
            ['100 est l’antécédent de 2 et 4', '100 est le nombre qui sort : c’est l’image de 2 et de 4.'],
            ['2 et 4 sont les images de 100', '2 et 4 sont les distances qui entrent : ce sont des antécédents.'],
          ],
          why: 'Une phrase avec les unités, et les mots image et antécédent à leur place.',
        }),
      ],
    },
  ],

  // ── the quick quiz: automatisms without a calculator, one tap each, the reason right after
  quiz: [
    {
      lesson: 'image',
      q: 'Soit $f:x \\mapsto 5x - 1$. L’image de $3$ par $f$ est…',
      choices: [['14', 1], ['10'], ['52']],
      why: '$f(3) = 5 \\times 3 - 1 = 15 - 1 = 14$.',
    },
    {
      lesson: 'image',
      q: 'On sait que $h(4) = 9$. Alors…',
      choices: [['4 est l’image de 9'], ['9 est un antécédent de 4'], ['9 est l’image de 4', 1]],
      why: 'Dans $h(4) = 9$, $4$ entre et $9$ sort : $9$ est l’image de $4$, et $4$ est un antécédent de $9$.',
    },
    {
      lesson: 'image',
      q: '$g(2)$ veut dire…',
      choices: [['g × 2'], ['l’image de 2 par g', 1], ['un antécédent de 2']],
      why: '$g(2)$ se lit « $g$ de $2$ » : le nombre qui sort quand $2$ entre. Ce n’est pas un produit.',
    },
    {
      lesson: 'courbe',
      q: 'Dans un tableau de valeurs de $f$, sous $x = 3$ on lit $7$. Donc…',
      choices: [['f(3) = 7', 1], ['f(7) = 3'], ['3 est l’image de 7']],
      why: 'La première ligne donne ce qui entre, la seconde ce qui sort : $f(3) = 7$.',
    },
    {
      lesson: 'courbe',
      q: 'Pour lire sur la courbe l’image de $2$, on part de…',
      choices: [['2 sur l’axe vertical'], ['2 sur l’axe horizontal', 1], ['l’origine du repère']],
      why: 'Le nombre qui entre se lit sur l’axe horizontal ; on monte jusqu’à la courbe, puis on lit sur l’axe vertical.',
    },
    {
      lesson: 'courbe',
      q: 'La ligne horizontale de $5$ touche la courbe de $f$ en trois points. Le nombre $5$ a…',
      choices: [['une seule image'], ['trois images'], ['trois antécédents', 1]],
      why: 'Chaque point de rencontre donne un antécédent de $5$ ; un nombre n’a jamais qu’une image.',
    },
    {
      lesson: 'calcul',
      q: 'Un antécédent de $19$ par $f:x \\mapsto 2x + 7$ est…',
      choices: [['45'], ['6', 1], ['13']],
      why: 'On résout $2x + 7 = 19$ : $2x = 12$, donc $x = 6$. Et $f(6) = 19$.',
    },
    {
      lesson: 'calcul',
      q: 'Pour trouver un antécédent de $20$ par $x \\mapsto 4x - 8$, on commence par…',
      choices: [['ajouter 8 à 20', 1], ['diviser 20 par 4'], ['retirer 8 de 20']],
      why: 'La fonction retire $8$ en dernier : on le défait d’abord, $20 + 8 = 28$, puis $28 \\div 4 = 7$.',
    },
    {
      lesson: 'calcul',
      q: 'Les antécédents de $0$ par $p:x \\mapsto (x - 2)(x + 5)$ sont…',
      choices: [['−2 et 5'], ['−10'], ['2 et −5', 1]],
      why: 'Un produit est nul quand l’un de ses facteurs est nul : $x - 2 = 0$ ou $x + 5 = 0$.',
    },
  ].map((q) => ({
    ...q,
    q: fr(q.q),
    why: fr(q.why),
    choices: q.choices.map(([t, ok]) => ({ t: fr(t), ok: Boolean(ok) })),
  })),
};
