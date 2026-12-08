/**
 * « LIGNE EXPRESS » — the flat world `ligne-express` (GAME_WORLD.md « Ligne Express »): the default export a lesson's
 * pack names (`world: { id: 'ligne-express', content }`). The platform's side is the slab yard's shell (the save, the
 * modules, the evidence — `SlabYard` with this world's engine, `engine.js › mountExpress`); the evening is the engine's.
 *
 * Its content is a lesson of « Le monde réglable » (`tunableLesson`) that ALSO carries `express` (its `world/express.js`):
 * so the road the lesson played before stays playable at `?monde=<word>` (`lesson.keep`, e.g. `{ randonnee:
 * 'tunable-world' }`), and a level of the training space (`?monde=1&jouer=…`) opens that world, whose ladder it is.
 * ONE SAVE SLOT PER WORLD (`kit/saveSync.js`): this world plays from the slot `ligne-express`.
 */
import { lazy, Suspense } from 'react';
import SlabYard from '../slabYard/SlabYard';
import { levelAsked, worldVersion } from '../../../lessonEntry';
import { WORLDS } from '../worlds';
import { mountExpress } from './engine';

const kept = new Map();
const keptWorld = (id) => {
  if (!kept.has(id)) kept.set(id, lazy(WORLDS[id]));
  return kept.get(id);
};

export default function LigneExpress(props) {
  const params = new URLSearchParams(window.location.search);
  const version = worldVersion(params);
  const other =
    (version && props.lesson?.keep?.[version]) || (levelAsked(params) && Object.values(props.lesson?.keep ?? {})[0]);
  if (other && other !== 'ligne-express' && WORLDS[other]) {
    const Other = keptWorld(other);
    return (
      <Suspense fallback={null}>
        <Other {...props} />
      </Suspense>
    );
  }
  return <SlabYard {...props} mount={mountExpress} world="ligne-express" slot="ligne-express" />;
}
