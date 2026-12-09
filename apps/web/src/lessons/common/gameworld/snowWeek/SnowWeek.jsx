/**
 * « Une semaine à la neige » — the flat world `snow-week` (GAME_WORLD.md « Une semaine à la neige »). The platform's side is the slab yard's
 * shell (`SlabYard`: the save, the modules, the evidence); the game is the engine's (`engine.js › mountSnowWeek`, on
 * kit2d). A world the lesson kept (`lesson.keep`, e.g. `{ <word>: '<old world>' }`) stays playable at `?monde=<word>`.
 * ONE SAVE SLOT PER WORLD: this world plays from the slot `snow-week`.
 */
import { lazy, Suspense } from 'react';
import SlabYard from '../slabYard/SlabYard';
import { levelAsked, worldVersion } from '../../../lessonEntry';
import { WORLDS } from '../worlds';
import { mountSnowWeek } from './engine';

const kept = new Map();
const keptWorld = (id) => {
  if (!kept.has(id)) kept.set(id, lazy(WORLDS[id]));
  return kept.get(id);
};

export default function SnowWeek(props) {
  const params = new URLSearchParams(window.location.search);
  const version = worldVersion(params);
  const other =
    (version && props.lesson?.keep?.[version]) || (levelAsked(params) && Object.values(props.lesson?.keep ?? {})[0]);
  if (other && other !== 'snow-week' && WORLDS[other]) {
    const Other = keptWorld(other);
    return (
      <Suspense fallback={null}>
        <Other {...props} />
      </Suspense>
    );
  }
  return <SlabYard {...props} mount={mountSnowWeek} world="snow-week" slot="snow-week" />;
}
