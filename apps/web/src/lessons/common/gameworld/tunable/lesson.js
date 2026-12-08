/**
 * WHAT A LESSON OF « LE MONDE RÉGLABLE » GIVES THE PLATFORM — PURE (no React): `tunableLesson`, called by the lesson's
 * generated `world/index.js`. It is the lesson object of the slab-yard family (`vault/rules.js › vaultLesson`: the
 * keys and their rules, the training space, the knowledge sheets — read from the lesson's `yard`, so the kit's pages
 * are the same whatever world plays) PLUS the road of places (`road`) this world plays, and the worlds the lesson keeps
 * playable at `?monde=<word>` (`keep`). The road's places name the same key ids and module numbers as the yard.
 *   road = { title, world, hello, method?, next?: { title, path }, places: [PLACE, …] }
 *   PLACE = { id, name, art, key?: { id, name, rule }, module? | modules?: [n], earns?: ['roll' | 'neon' | 'tag' | 'strip'],
 *             bravo?, scene: { kind, … } }   a scene of a registered kind (`scenes.js`)
 *         | { id, name, art, module?, text?, bravo?, rounds: [() => round, …] }   the kit's rounds (written, brevet, fiche)
 */
import { vaultLesson } from '../vault/rules';
import { INSTRUMENTS } from './rules';

/** THROWS on a road the frame cannot play. */
export function checkRoad(road, keyIds = []) {
  const fail = (why) => {
    throw new Error(`tunable: ${why}`);
  };
  if (!road?.places?.length) fail('a road has places');
  const ids = new Set();
  road.places.forEach((p) => {
    if (!p.id || ids.has(p.id)) fail(`a place has its own id (${p.id})`);
    ids.add(p.id);
    if (!p.name) fail(`place ${p.id}: a name`);
    if (Boolean(p.scene) === Boolean(p.rounds)) fail(`place ${p.id}: a scene OR rounds`);
    if (p.scene && typeof p.scene.kind !== 'string') fail(`place ${p.id}: its scene's kind`);
    if (p.key && !keyIds.includes(p.key.id)) fail(`place ${p.id}: the key ${p.key.id} is not a key of the lesson`);
    (p.earns ?? []).forEach((n) => INSTRUMENTS.includes(n) || fail(`place ${p.id}: no instrument « ${n} »`));
  });
  const keys = road.places.filter((p) => p.key).map((p) => p.key.id);
  if (new Set(keys).size !== keys.length) fail('a key is won at one place only');
  keyIds.forEach((k) => keys.includes(k) || fail(`the key ${k} is won nowhere on the road`));
  return road;
}

export function tunableLesson({ road, keep = {}, express, story, ...rest }) {
  const base = vaultLesson(rest);
  checkRoad(road, base.keys);
  // the world « Ligne Express » plays the same lesson with its own content (`world/express.js`, GAME_WORLD.md « Ligne Express »);
  // a world on kit2d plays the lesson's STORY (`world/story.js`, `kit2d › mountWorld2d`)
  return { ...base, road, keep, ...(express ? { express } : {}), ...(story ? { story } : {}) };
}
