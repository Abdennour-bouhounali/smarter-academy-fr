/**
 * « Vers le brevet — Trigonométrie » — the lesson's content, drawn by `features/versLeBrevet`. A RAPID REVISION of the
 * unit (owner, 2026-11-26): for each of its three lessons the idea, the rule, the trap and the words, and a
 * twenty-second manipulation on a right triangle (`manips.jsx`: the two sides a line compares, an angle turned until
 * its line takes a quotient, the calculation of a length assembled); then two solved exercises in the brevet's format
 * where the student CHOOSES each next line; then a quick quiz of automatisms without a calculator. The revision has no
 * typed answer. `[d:…]` marks what is given, `[c:…]` a condition, `[g:…]` what is asked; `$…$` is LaTeX (a solved line
 * and an option are plain text). Own numbers (a footbridge, a chairlift), away from the three lessons' yards, with no
 * money; checked by `brevet.test.js`.
 */
import { fr } from '../../../../../../features/versLeBrevet/text';
import { AngleManip, BridgePicture, CalcManip, LiftPicture, SidesManip } from './manips';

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
  id: 'trigonometrie',
  title: 'Trigonométrie',

  // ── the map: three lessons and how one feeds the next
  lessons: [
    lesson({
      id: 'lignes',
      Manip: SidesManip,
      title: 'Cosinus, sinus, tangente',
      short: 'trois quotients de deux côtés',
      idea: 'Dans un triangle rectangle, un angle aigu décide des quotients de ses côtés : ils ne dépendent pas de la taille du triangle.',
      rule: 'Pour un angle aigu : cosinus = côté adjacent ÷ hypoténuse ; sinus = côté opposé ÷ hypoténuse ; tangente = côté opposé ÷ côté adjacent. Pour calculer une longueur, on choisit la ligne qui relie le côté connu et le côté cherché.',
      example:
        '$ABC$ rectangle en $B$, $AC = 10$ cm et $\\widehat{BAC} = 37^\\circ$ : $AB = 10 \\times \\cos 37^\\circ \\approx 8$ cm.',
      trap: 'Confondre le côté adjacent et le côté opposé quand on change d’angle ; écrire un cosinus ou un sinus plus grand que $1$ ; laisser la calculatrice dans une autre unité que le degré.',
      manip: 'Touche sur le triangle les deux côtés que compare la ligne demandée.',
      words: [
        ['hypoténuse', 'Le côté en face de l’angle droit : le plus long des trois.'],
        ['côté adjacent', 'Le côté de l’angle droit qui touche l’angle aigu regardé.'],
        ['côté opposé', 'Le côté en face de l’angle aigu regardé.'],
      ],
    }),
    lesson({
      id: 'angle',
      Manip: AngleManip,
      title: 'Calculer un angle',
      short: 'du quotient à l’angle',
      idea: 'Deux longueurs d’un triangle rectangle donnent un quotient ; la calculatrice remonte de ce quotient à l’angle.',
      rule: 'On écrit la ligne qui contient les deux longueurs connues, puis on utilise la touche inverse : arccos, arcsin ou arctan. On arrondit l’angle comme l’énoncé le demande.',
      example:
        '$\\sin \\widehat{A} = \\dfrac{3}{5} = 0{,}6$, donc $\\widehat{A} = \\arcsin(0{,}6) \\approx 37^\\circ$.',
      trap: 'Taper $\\sin$ au lieu de $\\arcsin$ ; prendre le quotient pour l’angle ; choisir une ligne qui contient un côté inconnu.',
      manip: 'Règle l’angle jusqu’à ce que sa ligne prenne la valeur du quotient.',
      words: [
        ['arccos', 'La touche qui donne l’angle dont on connaît le cosinus.'],
        ['arcsin', 'La touche qui donne l’angle dont on connaît le sinus.'],
        ['arctan', 'La touche qui donne l’angle dont on connaît la tangente.'],
      ],
    }),
    lesson({
      id: 'resoudre',
      Manip: CalcManip,
      title: 'Résoudre un triangle rectangle',
      short: 'tous les côtés, tous les angles',
      idea: 'Avec deux données, dont au moins une longueur, on retrouve tout le triangle rectangle : ses trois côtés et ses deux angles aigus.',
      rule: 'Deux longueurs : Pythagore donne la troisième. Un angle aigu et une longueur : une ligne donne un autre côté. Un angle aigu : l’autre vaut $90^\\circ$ moins lui.',
      example:
        '$AB = 6$ cm et $BC = 8$ cm : $AC = \\sqrt{100} = 10$ cm, puis $\\widehat{BAC} = \\arctan(8 \\div 6) \\approx 53^\\circ$.',
      trap: 'Utiliser Pythagore avec une seule longueur ; réutiliser une valeur arrondie ; dans deux triangles accolés, prendre un angle de l’autre triangle.',
      manip: 'Assemble le calcul d’une longueur : la ligne, puis l’opération.',
      words: [
        ['résoudre un triangle', 'Calculer tous ses côtés et tous ses angles.'],
        [
          'angles complémentaires',
          'Deux angles dont la somme vaut 90° : les deux angles aigus d’un triangle rectangle.',
        ],
        ['valeur exacte', 'Le nombre avant tout arrondi : c’est lui que l’on réutilise dans la suite des calculs.'],
      ],
    }),
  ],
  // what one lesson gives the next, written on the lines of the map
  links: {
    'lignes-angle': 'du quotient à l’angle',
    'lignes-resoudre': 'choisir le bon outil',
  },
  // the map on one screen: where each tile stands, each line runs (a 1000 × 400 box) and its words sit
  map: {
    tiles: {
      lignes: { left: '0%', top: '27%' },
      angle: { left: '37%', top: '0%' },
      resoudre: { left: '37%', top: '54%' },
    },
    links: [
      { id: 'lignes-angle', d: 'M260 200C315 200 315 92 370 92', left: '26.6%', top: '21%' },
      { id: 'lignes-resoudre', d: 'M260 200C315 200 315 308 370 308', left: '26.6%', top: '70%' },
    ],
    then: { left: '74%', top: '27%' },
  },

  // ── two solved exercises in the brevet's format: at each line the student chooses the next one
  solved: [
    {
      id: 'passerelle',
      text: fr(
        'Une passerelle relie le quai A au pont C d’un bateau. Le triangle ABC est rectangle en B, avec [d:AC = 8 m] et [d:un angle BAC de 30°]. [g:Calcule la hauteur BC], [g:la distance AB] au dixième près et [g:l’angle ACB].',
      ),
      picture: { draw: BridgePicture },
      lines: [
        line({
          tag: 'Le quotient',
          t: 'sin 30° = BC ÷ AC.',
          ask: 'Quelle ligne relie BC et AC ?',
          ok: 'sin 30° = BC ÷ AC',
          at: 1,
          others: [
            ['cos 30° = BC ÷ AC', 'BC est en face de l’angle BAC : c’est le côté opposé, pas le côté adjacent.'],
            ['tan 30° = BC ÷ AC', 'La tangente compare les deux côtés de l’angle droit : AC est l’hypoténuse.'],
          ],
          why: 'BC est en face de l’angle de 30°, AC est l’hypoténuse : la ligne qui les contient est le sinus.',
        }),
        line({
          tag: 'La hauteur',
          t: 'BC = 8 × sin 30° = 4 m.',
          ask: 'Calcule la hauteur BC.',
          ok: 'BC = 8 × sin 30° = 4 m',
          at: 0,
          others: [
            ['BC = 8 ÷ sin 30° = 16 m', 'Un côté de l’angle droit est toujours plus court que l’hypoténuse de 8 m.'],
            ['BC = 8 × 30 = 240 m', 'On multiplie par le sinus de l’angle, jamais par l’angle lui-même.'],
          ],
          why: 'Le côté cherché est au numérateur : on multiplie l’hypoténuse par le sinus.',
        }),
        line({
          tag: 'La distance',
          t: 'AB = 8 × cos 30° ≈ 6,9 m.',
          ask: 'Calcule la distance AB, au dixième près.',
          ok: 'AB = 8 × cos 30° ≈ 6,9 m',
          at: 2,
          others: [
            ['AB = 8 × tan 30° ≈ 4,6 m', 'La tangente ne contient pas l’hypoténuse : 8 m est la longueur de AC.'],
            ['AB = 8 − 4 = 4 m', 'Les longueurs ne se soustraient pas : Pythagore porte sur leurs carrés.'],
          ],
          why: 'AB touche l’angle de 30° : c’est le côté adjacent, relié à l’hypoténuse par le cosinus.',
        }),
        line({
          tag: 'L’autre angle',
          t: 'Angle ACB = 90° − 30° = 60°.',
          ask: 'Calcule l’angle ACB.',
          ok: '90° − 30° = 60°',
          at: 1,
          others: [
            ['180° − 30° = 150°', 'L’angle droit prend déjà 90° : il en reste 90° pour les deux angles aigus.'],
            ['30°, comme l’angle BAC', 'Les deux angles aigus ne sont égaux que si AB = BC : ici, 6,9 m et 4 m.'],
          ],
          why: 'Les deux angles aigus d’un triangle rectangle sont complémentaires.',
        }),
      ],
    },
    {
      id: 'telesiege',
      text: fr(
        'Un télésiège monte tout droit de A au sommet C. Le triangle ABC est rectangle en B, avec [d:AC = 130 m] et [d:AB = 120 m]. Une piste descend de C à D, aligné avec A et B, [c:avec un angle BDC de 30°]. [g:Calcule la hauteur BC], [g:l’angle BAC] au degré près, puis [g:la piste CD].',
      ),
      picture: { draw: LiftPicture },
      lines: [
        line({
          tag: 'La hauteur',
          t: 'BC = √(130² − 120²) = √2500 = 50 m.',
          ask: 'Calcule la hauteur BC.',
          ok: '√(130² − 120²) = 50 m',
          at: 2,
          others: [
            ['√(130² + 120²) ≈ 177 m', 'AC est l’hypoténuse, le plus long côté : pour un autre côté, on soustrait.'],
            ['130 − 120 = 10 m', 'Le théorème de Pythagore porte sur les carrés des longueurs.'],
          ],
          why: 'Deux longueurs sont connues : la troisième vient du théorème de Pythagore.',
        }),
        line({
          tag: 'L’angle',
          t: 'Angle BAC = arccos(120 ÷ 130) ≈ 23°.',
          ask: 'Calcule l’angle BAC, au degré près.',
          ok: 'arccos(120 ÷ 130) ≈ 23°',
          at: 0,
          others: [
            ['arcsin(120 ÷ 130) ≈ 67°', 'AB touche l’angle BAC : c’est son côté adjacent, pas son côté opposé.'],
            ['cos(120 ÷ 130) ≈ 1', 'Le cosinus change un angle en quotient : ici, on fait le chemin inverse.'],
          ],
          why: 'Avec les longueurs de l’énoncé, côté adjacent et hypoténuse : le cosinus, puis sa touche inverse.',
        }),
        line({
          tag: 'Le second triangle',
          t: 'Dans BCD : sin 30° = BC ÷ CD.',
          ask: 'Dans le triangle BCD, quelle ligne relie BC et CD ?',
          ok: 'sin 30° = BC ÷ CD',
          at: 1,
          others: [
            ['cos 30° = BC ÷ CD', 'BC est en face de l’angle BDC : c’est son côté opposé.'],
            ['tan 30° = BC ÷ CD', 'CD est l’hypoténuse du triangle BCD : la tangente ne la contient pas.'],
          ],
          why: 'Le côté commun BC passe d’un triangle à l’autre : il est opposé à l’angle de 30°, et CD est l’hypoténuse.',
        }),
        line({
          tag: 'La piste',
          t: 'CD = 50 ÷ sin 30° = 100 m.',
          ask: 'Calcule la piste CD.',
          ok: 'CD = 50 ÷ sin 30° = 100 m',
          at: 0,
          others: [
            ['CD = 50 × sin 30° = 25 m', 'L’hypoténuse CD est plus longue que le côté BC de 50 m.'],
            ['CD = 50 ÷ 30 ≈ 1,7 m', 'On divise par le sinus de l’angle, jamais par l’angle lui-même.'],
          ],
          why: 'Le côté cherché est au dénominateur : on divise le côté opposé par le sinus.',
        }),
      ],
    },
  ],

  // ── the quick quiz: automatisms without a calculator, one tap each, the reason right after
  quiz: [
    {
      lesson: 'lignes',
      q: 'Dans un triangle rectangle, le cosinus d’un angle aigu est le quotient…',
      choices: [['côté adjacent ÷ hypoténuse', 1], ['côté opposé ÷ hypoténuse'], ['côté opposé ÷ côté adjacent']],
      why: 'Le cosinus compare le côté qui touche l’angle à l’hypoténuse.',
    },
    {
      lesson: 'lignes',
      q: 'Le triangle $ABC$ est rectangle en $B$. Pour l’angle $\\widehat{BAC}$, le côté opposé est…',
      choices: [['le côté AB'], ['le côté BC', 1], ['le côté AC']],
      why: 'Le côté opposé est en face de l’angle : il ne touche pas le sommet $A$.',
    },
    {
      lesson: 'lignes',
      q: 'Le sinus d’un angle aigu est toujours…',
      choices: [['plus grand que 1'], ['égal à l’angle'], ['compris entre 0 et 1', 1]],
      why: 'Le côté opposé est plus court que l’hypoténuse : leur quotient est plus petit que $1$.',
    },
    {
      lesson: 'angle',
      q: 'On sait que $\\cos \\widehat{A} = 0{,}5$. Pour trouver l’angle, on tape…',
      choices: [['cos(0,5)'], ['arccos(0,5)', 1], ['0,5 ÷ cos']],
      why: 'La touche arccos remonte du cosinus à l’angle : ici, $60^\\circ$.',
    },
    {
      lesson: 'angle',
      q: 'Les deux côtés de l’angle droit mesurent $3$ cm chacun. Un angle aigu du triangle mesure…',
      choices: [['45°', 1], ['1°'], ['30°']],
      why: 'Sa tangente vaut $3 \\div 3 = 1$ : le triangle est rectangle et isocèle, ses angles aigus sont égaux.',
    },
    {
      lesson: 'angle',
      q: 'On connaît le côté opposé à un angle aigu et l’hypoténuse. Pour calculer l’angle, on utilise…',
      choices: [['son cosinus'], ['sa tangente'], ['son sinus', 1]],
      why: 'Le sinus est la ligne qui contient le côté opposé et l’hypoténuse.',
    },
    {
      lesson: 'resoudre',
      q: 'On connaît deux longueurs d’un triangle rectangle. Pour la troisième, l’outil est…',
      choices: [['le théorème de Pythagore', 1], ['le cosinus'], ['la somme des angles']],
      why: 'Trois longueurs en jeu, aucun angle : c’est le théorème de Pythagore.',
    },
    {
      lesson: 'resoudre',
      q: 'Un angle aigu d’un triangle rectangle mesure $35^\\circ$. L’autre angle aigu mesure…',
      choices: [['145°'], ['65°'], ['55°', 1]],
      why: '$90^\\circ - 35^\\circ = 55^\\circ$ : les deux angles aigus sont complémentaires.',
    },
    {
      lesson: 'resoudre',
      q: 'L’hypoténuse mesure $10$ cm, un angle aigu $30^\\circ$, et $\\sin 30^\\circ = 0{,}5$. Le côté opposé à cet angle mesure…',
      choices: [['20 cm'], ['5 cm', 1], ['0,5 cm']],
      why: '$10 \\times 0{,}5 = 5$ : le côté opposé est l’hypoténuse multipliée par le sinus.',
    },
  ].map((q) => ({
    ...q,
    q: fr(q.q),
    why: fr(q.why),
    choices: q.choices.map(([t, ok]) => ({ t: fr(t), ok: Boolean(ok) })),
  })),
};
