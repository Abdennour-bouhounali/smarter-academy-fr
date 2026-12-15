/**
 * WHAT KIND OF WORLD A LESSON PLAYS IN — answered from its pack's flag (`lessonPackFlags(id).world`), nothing loaded.
 * Light on purpose: the lesson's home and its address read it before any world arrives.
 *
 * A FLAT world (GAME_WORLD.md « The slab yard ») is a board of SVG and DOM, no three.js, with its own map, steps and
 * fiche: it has NO training space of the kit (« Espace d'entraînement » runs `kit/LessonTools` on a ladder, a trainer
 * and sittings a flat world's content does not have) and no knowledge sheets of the kit. Names WORLDS, never a lesson.
 */
const FLAT_WORLDS = new Set([
  'tunable-world',
  'ligne-express',
  'science-stand',
  'party-road',
  'panoramic-tower',
  'affiches-du-vernissage',
  'food-truck',
  'rocket-club',
  'snow-week',
  'orchard-day',
  'bd-festival',
  'cake-frame',
  'judo-tournament',
  'talent-show',
  'schoolbag-day',
  'honey-harvest',
  'nest-boxes',
  'mural-wall',
  'automata-museum',
  'water-jets',
  'island-day',
  'reuse-workshop',
  'skate-park',
  'orienteering-race',
  'giant-game',
  'water-service',
  'fire-cadets',
  'chocolate-workshop',
  'preau-site',
  'agility-club',
  'games-saturday',
  'aquarium-backstage',
  'sailing-base',
  'school-fablab',
  'paper-mill',
  'park-model',
  'shadow-light',
  'school-chime',
  'dip-dye',
  'pen-pal-globe',
  'soapbox-race',
  'marking-robot',
  'fun-fair',
  'tile-workshop',
  'soap-workshop',
  'tennis-club',
  'moving-day',
  'game-jam',
]);

export const isFlatWorld = (worldId) => FLAT_WORLDS.has(worldId);

/** Does this world give the kit's tools opened with no world (`?outil=entrainement`)? */
export const worldHasKitTools = (worldId) => Boolean(worldId) && !isFlatWorld(worldId);

/**
 * Does this LESSON have the kit's « Espace d'entraînement »? Every lesson of a 3D world; a lesson of a flat world when its
 * pack says so (`lesson.pack.js › training: true` — its world content then carries a ladder, sittings and a journey).
 * `flags` = `lessonPackFlags(id)`.
 */
export const lessonHasTraining = (flags) => worldHasKitTools(flags?.world) || Boolean(flags?.world && flags.training);
