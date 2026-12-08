/**
 * « Mon labo » — THE WORKBENCH'S TOOLS (owner, 2026-12-01: « the lab need a redesign for long term addition tools, so it
 * will be use to work in »; his decisions the same day: organised BY DOMAINS; the lab of a lesson NEVER saves; entered
 * from the lesson's home only; the instruments already built for « Multiples et diviseurs » and Thalès are used as they are).
 *
 * A TOOL is an ATELIER (owner, 2026-12-03: « the labo … is the place where the student must have many many options to
 * try … real life example too »; then, on seeing the functions one: « update with the same quality all the other tools of
 * all lessons »): a wall of real situations, several views of the same mathematics, alive on arrival — built on
 * `tools/labKit.jsx`. One line each: { id, lesson, also?, serves?, icon, name, hint, load } —
 *   lesson   the lesson that INTRODUCES it: there it is « L’outil de la leçon », open on arrival;
 *   also     other lessons whose OWN atelier it is just as much (`isOwnTool`): there too it is « L’outil de la leçon »;
 *   serves   other lessons where it is useful again: there it stands under « Utiles ici »;
 *   load     its component, props { state, setState, lessonCode } — `state` lives while the lab is open, never longer.
 * Its DOMAIN is its lesson's chapter in the catalogue: nothing to declare.
 * The first lab's plain instruments (`registry.js › TOOLS`) are no longer hosted here: each has its atelier.
 * Never a tool of a LATER lesson: only what the student has reached (`order.js › isReached`).
 *
 * TO ADD A TOOL: write `tools/<Name>.jsx` (+ its pure logic `<name>.js` and test) and add its line to NATIVE. Nothing else names a tool.
 */
import { getLessonById } from '@smarter-academy/core';
import { isReached } from '../order';

const UNIT_1 = [
  'decomposer-en-facteurs-premiers',
  'trouver-le-pgcd',
  'fraction-irreductible',
  'multiples-et-diviseurs-communs',
  'vers-le-brevet-multiples-et-diviseurs',
];
const THALES = ['thales-configuration-papillon', 'triangles-semblables'];
const UNIT_2 = [
  'oppose-d-une-expression',
  'double-distributivite',
  'difference-de-deux-carres',
  'prouver-avec-le-calcul-litteral',
  'vers-le-brevet-developper-et-factoriser',
];
const UNIT_4 = [
  'calculer-avec-des-fractions',
  'mettre-un-probleme-en-equation',
  'equation-produit-nul',
  'equation-x-carre-egal-a',
  'vers-le-brevet-resoudre-des-equations',
];
const UNIT_3 = [
  'puissances-d-exposant-negatif',
  'notation-scientifique-en-probleme',
  'racine-carree-en-probleme',
  'vers-le-brevet-puissances-et-racines',
];
const UNIT_5 = [
  'notion-de-fonction',
  'lire-une-fonction',
  'antecedent-par-le-calcul',
  'vers-le-brevet-la-notion-de-fonction',
];
// « Fonctions linéaires et affines » has no atelier of its own yet: the three function ateliers serve it, so its lab
// (opened from the lesson's header too — owner, 2026-12-08) is the workbench, not the instruments of unit 1
const UNIT_8 = [
  'modeliser-avec-une-fonction',
  'fonction-lineaire',
  'fonction-affine',
  'pourcentage-d-evolution',
  'vers-le-brevet-fonctions-lineaires-et-affines',
];
const FUNCTIONS = [...UNIT_5, ...UNIT_8];
const NATIVE = [
  // the unit « Puissances et racine carrée »: the Grand Zoom's objects, free (tools/ZoomLab.jsx)
  {
    id: 'power-winch',
    lesson: 'puissances-d-exposant-negatif',
    serves: UNIT_3,
    icon: '🔭',
    name: 'Le grand zoom libre',
    hint: 'Zoome de l’atome à la galaxie, compare, empile des roues, plie une feuille : l’exposant compte les crans.',
    load: () => import('./tools/PowerAtelier').then((m) => ({ default: m.PowerAtelier })),
  },
  {
    id: 'sci-notation',
    lesson: 'notation-scientifique-en-probleme',
    serves: UNIT_3,
    icon: '🛰️',
    name: 'La virgule qui voyage',
    hint: 'Déplace la virgule : la puissance de dix suit, le nombre ne change pas.',
    load: () => import('./tools/SciAtelier').then((m) => ({ default: m.SciAtelier })),
  },
  {
    id: 'root-ruler',
    lesson: 'racine-carree-en-probleme',
    serves: UNIT_3,
    icon: '📐',
    name: 'Le carré et sa racine',
    hint: 'Tire le coin d’un carré, zoome sur sa racine, essaie-la dans la vraie vie.',
    load: () => import('./tools/RootAtelier').then((m) => ({ default: m.RootAtelier })),
  },
  {
    id: 'free-kiosk',
    lesson: 'notion-de-fonction',
    serves: FUNCTIONS,
    icon: '🏭',
    name: 'L’atelier des machines',
    hint: 'Construis ta machine, nourris-la : tableau, points et phrases se remplissent.',
    load: () => import('./tools/MachineAtelier').then((m) => ({ default: m.MachineAtelier })),
  },
  {
    id: 'curve-wall',
    lesson: 'lire-une-fonction',
    serves: FUNCTIONS,
    icon: '📈',
    name: 'Le studio des courbes',
    hint: 'Douze courbes de la vraie vie, ou la tienne : lis une image, tous les antécédents, les zones, le plus haut.',
    load: () => import('./tools/CurveStudio').then((m) => ({ default: m.CurveStudio })),
  },
  {
    id: 'return-pipe',
    lesson: 'antecedent-par-le-calcul',
    serves: FUNCTIONS,
    icon: '🎫',
    name: 'Le ticket à l’envers',
    hint: 'Remonte ta machine depuis un ticket, puis cherche quand un produit vaut 0.',
    load: () => import('./tools/ReverseAtelier').then((m) => ({ default: m.ReverseAtelier })),
  },
  {
    id: 'fraction-atelier',
    lesson: 'fraction-irreductible',
    serves: UNIT_1,
    icon: '🍕',
    name: 'L’atelier des fractions',
    hint: 'Divise en haut et en bas par le même nombre : la bande, la pizza, les facteurs et la droite montrent la même quantité.',
    load: () => import('./tools/FractionAtelier').then((m) => ({ default: m.FractionAtelier })),
  },
  {
    id: 'prime-atelier',
    lesson: 'decomposer-en-facteurs-premiers',
    serves: UNIT_1,
    icon: '🌳',
    name: 'L’atelier des premiers',
    hint: 'Casse ton nombre par deux chemins, divise-le, range-le en rectangles, passe-le au crible : toujours les mêmes premiers.',
    load: () => import('./tools/PrimeAtelier').then((m) => ({ default: m.PrimeAtelier })),
  },
  {
    id: 'gcd-atelier',
    lesson: 'trouver-le-pgcd',
    serves: UNIT_1,
    icon: '👑',
    name: 'L’atelier du PGCD',
    hint: 'Deux nombres, cinq façons de voir leurs diviseurs communs : listes, facteurs, carrelage, grands carrés, partage.',
    load: () => import('./tools/GcdAtelier').then((m) => ({ default: m.GcdAtelier })),
  },
  {
    id: 'multiple-atelier',
    lesson: 'multiples-et-diviseurs-communs',
    serves: UNIT_1,
    icon: '🦘',
    name: 'L’atelier des rendez-vous',
    hint: 'Deux rythmes, une même horloge : sauts, roues, clignotants, briques. Où se retrouvent-ils la première fois ? Et pour partager ?',
    load: () => import('./tools/MultipleAtelier').then((m) => ({ default: m.MultipleAtelier })),
  },
  {
    id: 'thales-atelier',
    lesson: 'thales-configuration-papillon',
    serves: THALES,
    icon: '🦋',
    name: 'L’atelier de Thalès',
    hint: 'Fais glisser M et N : les trois rapports, emboîtés ou en papillon. Mesure un arbre, une rivière, une tour.',
    load: () => import('./tools/ThalesAtelier').then((m) => ({ default: m.ThalesAtelier })),
  },
  {
    id: 'similar-atelier',
    lesson: 'triangles-semblables',
    serves: THALES,
    icon: '📐',
    name: 'L’atelier des triangles semblables',
    hint: 'Superpose, agrandis, relie les angles, compare deux listes : vois quand deux triangles ont la même forme.',
    load: () => import('./tools/SimilarAtelier').then((m) => ({ default: m.SimilarAtelier })),
  },
  {
    id: 'share-atelier',
    lesson: 'calculer-avec-des-fractions',
    serves: UNIT_4,
    icon: '🍕',
    name: 'L’atelier des parts',
    hint: 'Coupe, recoupe, prends du reste, verse, calcule : les quatre opérations sur les fractions, vues.',
    load: () => import('./tools/ShareAtelier').then((m) => ({ default: m.ShareAtelier })),
  },
  {
    id: 'equation-atelier',
    lesson: 'mettre-un-probleme-en-equation',
    serves: UNIT_4,
    icon: '⚖️',
    name: 'L’atelier des équations',
    hint: 'Un problème de ta semaine : nomme x, écris l’équation, équilibre la balance, compare deux offres.',
    load: () => import('./tools/EquationAtelier').then((m) => ({ default: m.EquationAtelier })),
  },
  {
    id: 'square-equation-atelier',
    lesson: 'equation-x-carre-egal-a',
    serves: UNIT_4,
    icon: '🪞',
    name: 'Les nombres qui ont le même carré',
    hint: 'Un nombre et son opposé, une droite qui monte et descend, une loupe : deux solutions, une ou aucune.',
    load: () => import('./tools/SquareEquationAtelier').then((m) => ({ default: m.SquareEquationAtelier })),
  },
  {
    id: 'squares-atelier',
    lesson: 'difference-de-deux-carres',
    serves: UNIT_2,
    icon: '🟦',
    name: 'L’atelier des deux carrés',
    hint: 'Coupe un coin, glisse et tourne la bande : un rectangle. Développe, factorise, reconnais, calcule de tête.',
    load: () => import('./tools/SquaresAtelier').then((m) => ({ default: m.SquaresAtelier })),
  },
  {
    id: 'zero-product-atelier',
    lesson: 'equation-produit-nul',
    serves: UNIT_4,
    icon: '0️⃣',
    name: 'Le produit nul',
    hint: 'Deux facteurs, un seul x : aire, signes, courbe, « = 6 ? », factoriser, vérifier.',
    load: () => import('./tools/ZeroProductAtelier').then((m) => ({ default: m.ZeroProductAtelier })),
  },
  {
    id: 'expand-atelier',
    lesson: 'oppose-d-une-expression',
    // its rectangle cut in four IS (ax + b)(cx + d) (`expandAtelier.js › rectCells`), the view it opens on there
    also: ['double-distributivite'],
    serves: UNIT_2,
    icon: '🧱',
    name: 'L’atelier des parenthèses',
    hint: 'Dalles, moins devant une parenthèse, rectangle coupé en quatre, test des nombres, calcul mental : regarde ce qui change.',
    load: () => import('./tools/ExpandAtelier').then((m) => ({ default: m.ExpandAtelier })),
  },
  {
    id: 'proof-atelier',
    lesson: 'prouver-avec-le-calcul-litteral',
    serves: UNIT_2,
    icon: '🧪',
    name: 'L’atelier des preuves',
    hint: 'Construis un programme, fais un tour de magie, chasse le contre-exemple : la lettre prouve.',
    load: () => import('./tools/ProofAtelier').then((m) => ({ default: m.ProofAtelier })),
  },
  // the chapter « Trigonométrie »: ONE atelier for its lessons — a right triangle read five ways
  {
    id: 'trig-atelier',
    lesson: 'cosinus-sinus-tangente',
    also: ['calculer-un-angle', 'resoudre-un-triangle-rectangle', 'vers-le-brevet-trigonometrie'],
    serves: [],
    icon: '📐',
    name: 'L’atelier du triangle rectangle',
    hint: 'Nomme les côtés, compare les quotients, calcule une longueur, un angle, tout le triangle.',
    load: () => import('./tools/TrigAtelier').then((m) => ({ default: m.TrigAtelier })),
  },
  // « Volume d’une boule et de solides assemblés »: an everyday object in one, two or three known solids
  {
    id: 'volume-atelier',
    lesson: 'volume-boule-et-assemblages',
    serves: [],
    icon: '🧊',
    name: 'L’atelier des volumes',
    hint: 'Une boule et son cylindre, exact ou arrondi, un objet démonté, des volumes ajoutés ou retranchés.',
    load: () => import('./tools/VolumeAtelier').then((m) => ({ default: m.VolumeAtelier })),
  },
  // « Vitesse, débit, masse volumique »: two measures of an everyday situation, their quotient, a forecast, its units
  {
    id: 'rate-atelier',
    lesson: 'grandeurs-composees',
    serves: [],
    icon: '⏱️',
    name: 'L’atelier des grandeurs composées',
    hint: 'Deux mesures et leur quotient, une prévision par produit ou par quotient, les unités simplifiées.',
    load: () => import('./tools/RateAtelier').then((m) => ({ default: m.RateAtelier })),
  },
  // « Convertir une grandeur composée, une aire, un volume »: a rate said in another unit, a square and a cube cut
  // in a smaller unit
  {
    id: 'convert-atelier',
    lesson: 'conversions-grandeurs-composees',
    serves: [],
    icon: '🔁',
    name: 'L’atelier des conversions',
    hint: 'Une vitesse ou un débit dans une autre unité, un carré et un cube découpés en unités plus petites.',
    load: () => import('./tools/ConvertAtelier').then((m) => ({ default: m.ConvertAtelier })),
  },
  // « Comparer des séries : moyenne, médiane, étendue »: one series of real life, its values typed and dragged, ranged,
  // its three indicators drawn live; two series compared on the same axes; a series found from its indicators
  {
    id: 'series-atelier',
    lesson: 'etendue-d-une-serie',
    serves: ['vers-le-brevet-statistiques-et-probabilites'],
    icon: '📊',
    name: 'L’atelier des séries',
    hint: 'Tape ou tire tes valeurs, regarde-les se ranger : étendue, moyenne et médiane bougent avec elles. Compare deux séries, trouve une série mystère.',
    load: () => import('./tools/SeriesAtelier').then((m) => ({ default: m.SeriesAtelier })),
  },
];
export const BENCH_TOOLS = NATIVE;

const DOMAINS = {
  nombres_calculs: 'Nombres et calculs',
  espace_geometrie: 'Espace et géométrie',
  grandeurs_mesures: 'Grandeurs et mesures',
  donnees_probabilites: 'Données et probabilités',
  organisation_gestion_donnees: 'Organisation et gestion de données',
  organisation_gestion_donnees_fonctions: 'Organisation et gestion de données, fonctions',
  algorithmique_programmation: 'Algorithmique et programmation',
};
const domainOf = (tool) => DOMAINS[getLessonById(tool.lesson)?.chapterId] ?? 'Autres outils';
export const lessonTitleOf = (tool) => getLessonById(tool.lesson)?.title ?? tool.lesson;

/**
 * What a lesson's lab shows: `mine` (introduced here), `useful` (tagged as serving it, or introduced earlier in ITS unit),
 * and `gallery` — every tool he has reached, by domain: [{ domain, tools }].
 */
export function benchToolsFor(lessonCode) {
  const unit = getLessonById(lessonCode)?.unitId;
  const reached = BENCH_TOOLS.filter((t) => isOwnTool(t, lessonCode) || isReached(t.lesson, lessonCode));
  const mine = reached.filter((t) => isOwnTool(t, lessonCode));
  const useful = reached.filter(
    (t) =>
      !isOwnTool(t, lessonCode) &&
      (t.serves.includes(lessonCode) || (unit && getLessonById(t.lesson)?.unitId === unit)),
  );
  const names = [...new Set(reached.map(domainOf))];
  const gallery = names.map((domain) => ({ domain, tools: reached.filter((t) => domainOf(t) === domain) }));
  return { mine, useful, gallery, all: reached };
}
/**
 * Is this atelier the lesson's OWN (« L’outil de la leçon », open on arrival)? Its `lesson`, which introduces it, and the
 * lessons of its `also` — an atelier that is just as much the tool of a later lesson of its unit (2026-12-03:
 * `expand-atelier`, whose rectangle cut in four is double distributivity).
 */
export const isOwnTool = (tool, lessonCode) => tool.lesson === lessonCode || Boolean(tool.also?.includes(lessonCode));
/** Does this lesson open the workbench? When a tool is introduced by it or serves it (the first lab's instruments too). */
export const hasBench = (lessonCode) =>
  BENCH_TOOLS.some((t) => isOwnTool(t, lessonCode) || t.serves.includes(lessonCode));
