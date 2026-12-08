/**
 * « Vers le brevet — Vitesses, débits et volumes » — the lesson's content, drawn by `features/versLeBrevet`. A RAPID
 * REVISION of the unit (owner, 2026-11-26): for each of its three lessons the idea, the rule, the trap and the words,
 * and a twenty-second manipulation (`manips.jsx`: the volume of a ball assembled, a calculation judged by its units, a
 * rate said in another unit); then two solved exercises in the brevet's format where the student CHOOSES each next
 * line; then a quick quiz of automatisms without a calculator. The revision has no typed answer. `[d:…]` marks what is
 * given, `[c:…]` a condition, `[g:…]` what is asked; `$…$` is LaTeX (a solved line and an option are plain text). Own
 * numbers (a rain tank, a train), away from the three lessons' swimming pool, with no money; checked by
 * `brevet.test.js`. Thousands in plain text are set apart by U+00A0: the revision's display font draws no U+202F.
 */
import { fr } from '../../../../../../features/versLeBrevet/text';
import { BallManip, ChainManip, QuestManip, TankPicture, TrainPicture } from './manips';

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
  id: 'grandeurs-et-volumes',
  title: 'Vitesses, débits et volumes',

  // ── the map: three lessons and how one feeds the next
  lessons: [
    lesson({
      id: 'volumes',
      Manip: BallManip,
      title: 'Boule et solides assemblés',
      short: 'un rayon au cube, des volumes ajoutés',
      idea: 'Une boule est décrite par un seul nombre, son rayon. Un solide compliqué se découpe en solides connus, que l’on ajoute ou que l’on retire.',
      rule: 'Boule de rayon $r$ : $V = \\dfrac{4}{3} \\times \\pi \\times r^3$. Solides accolés : on ajoute leurs volumes. Solide creusé : on retranche le volume enlevé. On garde la valeur exacte, avec $\\pi$, jusqu’à la fin.',
      example: 'Une boule de rayon $3$ cm : $V = \\dfrac{4}{3} \\times \\pi \\times 3^3 = 36\\pi \\approx 113$ cm³.',
      trap: 'Prendre le diamètre pour le rayon ; écrire $r^2$ au lieu de $r^3$ ; arrondir trop tôt ; oublier de diviser par $2$ pour une demi-boule.',
      manip: 'Assemble le volume d’une boule : son rayon, puis sa puissance.',
      words: [
        ['boule', 'Le solide plein limité par une sphère : tout ce qui est à moins d’un rayon du centre.'],
        ['valeur exacte', 'Le résultat écrit avec π, avant tout arrondi.'],
        ['solide assemblé', 'Un solide fait de plusieurs solides connus, accolés ou creusés.'],
      ],
    }),
    lesson({
      id: 'grandeurs',
      Manip: QuestManip,
      title: 'Grandeurs composées',
      short: 'vitesse, débit, masse volumique',
      idea: 'Une grandeur composée est le quotient de deux mesures : elle dit ce qui se passe pour une seule unité de la mesure du bas.',
      rule: 'Vitesse = distance ÷ durée ; débit = volume ÷ durée ; masse volumique = masse ÷ volume. Pour retrouver une mesure, on multiplie ou on divise : les unités se calculent comme les nombres et disent si le calcul convient.',
      example: 'Une pompe verse $180$ L en $15$ min : son débit est $180 \\div 15 = 12$ L/min.',
      trap: 'Diviser dans le mauvais sens ; multiplier une vitesse en km/h par une durée en minutes ; oublier l’unité du résultat.',
      manip: 'Assemble le calcul qui répond à la question : ses unités te guident.',
      words: [
        ['vitesse moyenne', 'La distance parcourue divisée par la durée du trajet.'],
        ['débit', 'Le volume écoulé divisé par la durée de l’écoulement.'],
        ['masse volumique', 'La masse d’un objet divisée par son volume.'],
      ],
    }),
    lesson({
      id: 'conversions',
      Manip: ChainManip,
      title: 'Convertir vitesses et volumes',
      short: 'la même grandeur, une autre unité',
      idea: 'Changer d’unité ne change pas la grandeur. Pour une vitesse ou un débit, on convertit la mesure du haut, puis la durée. Pour une aire ou un volume, la puissance de $10$ du côté compte deux ou trois fois.',
      rule: 'De km/h vers m/s : la distance en mètres, la durée en secondes ($1$ h $= 3\\,600$ s), puis le quotient. Aires : $1$ m² $= 10^4$ cm². Volumes : $1$ m³ $= 10^3$ dm³ $= 10^6$ cm³, et $1$ dm³ $= 1$ L.',
      example: '$72$ km/h $= \\dfrac{72\\,000 \\text{ m}}{3\\,600 \\text{ s}} = 20$ m/s.',
      trap: 'Oublier de convertir la durée ; croire qu’une heure dure $100$ minutes ; convertir une aire ou un volume comme une longueur.',
      manip: 'Règle les deux conversions d’une vitesse ou d’un débit.',
      words: [
        ['convertir', 'Dire la même grandeur dans une autre unité.'],
        ['litre', 'L’unité de contenance égale à un décimètre cube.'],
        ['puissance de 10', 'Un produit de facteurs tous égaux à 10 : 10 × 10 × 10 s’écrit 10 puissance 3.'],
      ],
    }),
  ],
  // what one lesson gives the next, written on the lines of the map
  links: {
    'volumes-grandeurs': 'volume ÷ durée',
    'volumes-conversions': 'des m³ aux litres',
  },
  // the map on one screen: where each tile stands, each line runs (a 1000 × 400 box) and its words sit
  map: {
    tiles: {
      volumes: { left: '0%', top: '27%' },
      grandeurs: { left: '37%', top: '0%' },
      conversions: { left: '37%', top: '54%' },
    },
    links: [
      { id: 'volumes-grandeurs', d: 'M260 200C315 200 315 92 370 92', left: '26.6%', top: '21%' },
      { id: 'volumes-conversions', d: 'M260 200C315 200 315 308 370 308', left: '26.6%', top: '70%' },
    ],
    then: { left: '74%', top: '27%' },
  },

  // ── two solved exercises in the brevet's format: at each line the student chooses the next one
  solved: [
    {
      id: 'recuperateur',
      text: fr(
        'Un récupérateur d’eau de pluie est formé d’un cylindre de [d:rayon 3 dm] et de [d:hauteur 10 dm], surmonté d’une demi-boule de même rayon. On le vide par un robinet [c:de débit 15 L/min]. [g:Calcule son volume en litres], à l’unité près, puis [g:la durée de la vidange].',
      ),
      picture: { draw: TankPicture },
      lines: [
        line({
          tag: 'Le cylindre',
          t: 'Cylindre : π × 3² × 10 = 90π dm³.',
          ask: 'Calcule le volume du cylindre.',
          ok: 'π × 3² × 10 = 90π dm³',
          at: 1,
          others: [
            ['π × 3 × 10 = 30π dm³', 'Sans le carré du rayon, ce calcul donnerait des dm² : une aire.'],
            ['π × 6² × 10 = 360π dm³', '6 dm est le diamètre : la formule utilise le rayon.'],
          ],
          why: 'L’aire de la base, π × r², multipliée par la hauteur.',
        }),
        line({
          tag: 'La demi-boule',
          t: 'Demi-boule : (4/3 × π × 3³) ÷ 2 = 18π dm³.',
          ask: 'Calcule le volume de la demi-boule.',
          ok: '(4/3 × π × 3³) ÷ 2 = 18π dm³',
          at: 2,
          others: [
            ['4/3 × π × 3³ = 36π dm³', 'C’est la boule entière : seule sa moitié dépasse du cylindre.'],
            ['(4/3 × π × 3²) ÷ 2 = 6π dm³', 'Avec le rayon au carré, on obtient une aire, pas un volume.'],
          ],
          why: 'La boule de rayon 3 dm a pour volume 36π dm³ : la demi-boule en est la moitié.',
        }),
        line({
          tag: 'En litres',
          t: 'En tout : 90π + 18π = 108π ≈ 339 dm³, soit 339 L.',
          ask: 'Calcule le volume total, en litres.',
          ok: '108π ≈ 339 dm³ = 339 L',
          at: 0,
          others: [
            ['108π ≈ 339 dm³ = 3,39 L', 'Un décimètre cube contient exactement un litre.'],
            ['90π − 18π = 72π ≈ 226 L', 'La demi-boule est posée sur le cylindre : son volume s’ajoute.'],
          ],
          why: 'Les deux solides sont accolés : on ajoute, on arrondit à la fin, et 1 dm³ = 1 L.',
        }),
        line({
          tag: 'La vidange',
          t: 'Durée : 339 ÷ 15 ≈ 23 min.',
          ask: 'Calcule la durée de la vidange.',
          ok: '339 ÷ 15 ≈ 23 min',
          at: 1,
          others: [
            [
              '339 × 15 = 5\u00a0085 min',
              'Des litres multipliés par des litres par minute ne donnent pas des minutes.',
            ],
            ['15 ÷ 339 ≈ 0,04 min', 'Ce quotient donne des « par minute » : le sens de la division est à revoir.'],
          ],
          why: 'Volume ÷ débit : des litres divisés par des litres par minute donnent des minutes.',
        }),
      ],
    },
    {
      id: 'train',
      text: fr(
        'Un train parcourt [d:270 km] en [d:1 h 30 min], à vitesse constante. Il traverse [c:un tunnel de 2 km]. [g:Calcule sa vitesse en km/h], [g:puis en m/s], et [g:la durée de la traversée du tunnel].',
      ),
      picture: { draw: TrainPicture },
      lines: [
        line({
          tag: 'La durée',
          t: 'Durée : 1 h 30 min = 1,5 h.',
          ask: 'Écris la durée du trajet en heures.',
          ok: '1 h 30 min = 1,5 h',
          at: 2,
          others: [
            ['1 h 30 min = 1,30 h', '30 minutes ne sont pas 30 centièmes d’heure : une heure dure 60 minutes.'],
            ['1 h 30 min = 130 min', 'Une heure dure 60 minutes, pas 100 ; et la vitesse est demandée par heure.'],
          ],
          why: '30 minutes sont la moitié d’une heure : 0,5 h.',
        }),
        line({
          tag: 'En km/h',
          t: 'Vitesse : 270 ÷ 1,5 = 180 km/h.',
          ask: 'Calcule la vitesse en km/h.',
          ok: '270 ÷ 1,5 = 180 km/h',
          at: 0,
          others: [
            ['270 × 1,5 = 405 km/h', 'Des kilomètres multipliés par des heures ne donnent pas des km/h.'],
            [
              '1,5 ÷ 270 ≈ 0,006 km/h',
              'Ce quotient donne des heures par kilomètre : le sens de la division est à revoir.',
            ],
          ],
          why: 'La vitesse est la distance divisée par la durée : des kilomètres par heure.',
        }),
        line({
          tag: 'En m/s',
          t: 'En m/s : 180\u00a0000 m ÷ 3\u00a0600 s = 50 m/s.',
          ask: 'Convertis cette vitesse en m/s.',
          ok: '180\u00a0000 m ÷ 3\u00a0600 s = 50 m/s',
          at: 1,
          others: [
            ['180 × 3,6 = 648 m/s', 'En une seconde, le train avance bien moins qu’en une heure.'],
            [
              '180\u00a0000 m ÷ 60 s = 3\u00a0000 m/s',
              'Une heure ne dure pas 60 secondes : 60, c’est son nombre de minutes.',
            ],
          ],
          why: 'La distance en mètres, la durée en secondes, puis le quotient.',
        }),
        line({
          tag: 'Le tunnel',
          t: 'Tunnel : 2\u00a0000 m ÷ 50 m/s = 40 s.',
          ask: 'Calcule la durée de la traversée.',
          ok: '2\u00a0000 ÷ 50 = 40 s',
          at: 2,
          others: [
            ['2 ÷ 50 = 0,04 s', 'La vitesse est en mètres par seconde : les 2 km doivent être écrits en mètres.'],
            [
              '2\u00a0000 × 50 = 100\u00a0000 s',
              'Des mètres multipliés par des mètres par seconde ne donnent pas des secondes.',
            ],
          ],
          why: 'Durée = distance ÷ vitesse, dans des unités qui s’accordent : des mètres et des m/s.',
        }),
      ],
    },
  ],

  // ── the quick quiz: automatisms without a calculator, one tap each, the reason right after
  quiz: [
    {
      lesson: 'volumes',
      q: 'Dans la formule du volume d’une boule, le rayon est…',
      choices: [['au cube', 1], ['au carré'], ['multiplié par 3']],
      why: 'Un volume demande trois longueurs multipliées : $r \\times r \\times r = r^3$.',
    },
    {
      lesson: 'volumes',
      q: 'Une boule a un diamètre de $10$ cm. Son rayon mesure…',
      choices: [['20 cm'], ['5 cm', 1], ['10 cm']],
      why: 'Le rayon est la moitié du diamètre : $10 \\div 2 = 5$.',
    },
    {
      lesson: 'volumes',
      q: 'Un solide est un cube dans lequel on a creusé un cylindre. Son volume est…',
      choices: [['la somme des deux volumes'], ['le produit des deux volumes'], ['la différence des deux volumes', 1]],
      why: 'On retire du volume du cube celui du cylindre creusé.',
    },
    {
      lesson: 'grandeurs',
      q: 'Une voiture parcourt $150$ km en $2$ h. Sa vitesse moyenne est…',
      choices: [['75 km/h', 1], ['300 km/h'], ['152 km/h']],
      why: '$150 \\div 2 = 75$ : la distance divisée par la durée.',
    },
    {
      lesson: 'grandeurs',
      q: 'Un robinet a un débit de $8$ L/min. En $5$ min, il coule…',
      choices: [['1,6 L'], ['13 L'], ['40 L', 1]],
      why: '$8 \\times 5 = 40$ : des L/min multipliés par des minutes donnent des litres.',
    },
    {
      lesson: 'grandeurs',
      q: 'L’unité g/cm³ mesure…',
      choices: [['une vitesse'], ['une masse volumique', 1], ['un débit']],
      why: 'Une masse divisée par un volume : c’est une masse volumique.',
    },
    {
      lesson: 'conversions',
      q: '$36$ km/h, c’est…',
      choices: [['10 m/s', 1], ['36\u00a0000 m/s'], ['600 m/s']],
      why: '$36\\,000$ m en $3\\,600$ s : $36\\,000 \\div 3\\,600 = 10$.',
    },
    {
      lesson: 'conversions',
      q: 'Un mètre carré, c’est…',
      choices: [['100 cm²'], ['1\u00a0000 cm²'], ['10\u00a0000 cm²', 1]],
      why: '$1$ m $= 100$ cm, et une aire a deux directions : $100 \\times 100 = 10\\,000$.',
    },
    {
      lesson: 'conversions',
      q: 'Un décimètre cube, c’est aussi…',
      choices: [['1 mL'], ['1 L', 1], ['1\u00a0000 L']],
      why: 'Le litre est la contenance d’un cube de $1$ dm d’arête.',
    },
  ].map((q) => ({
    ...q,
    q: fr(q.q),
    why: fr(q.why),
    choices: q.choices.map(([t, ok]) => ({ t: fr(t), ok: Boolean(ok) })),
  })),
};
