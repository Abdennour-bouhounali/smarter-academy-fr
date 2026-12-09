/**
 * « La journée au verger » — the flat world `orchard-day` (GAME_WORLD.md, its section — TO WRITE). The platform's side is the slab yard's
 * shell (`SlabYard`: the save, the modules, the evidence); the game is the engine's (`engine.js › mountOrchardDay`, on
 * kit2d). A world the lesson kept (`lesson.keep`, e.g. `{ <word>: '<old world>' }`) stays playable at `?monde=<word>`.
 * ONE SAVE SLOT PER WORLD: this world plays from the slot `orchard-day`.
 */
import { lazy, Suspense } from 'react';
import SlabYard from '../slabYard/SlabYard';
import { levelAsked, worldVersion } from '../../../lessonEntry';
import { WORLDS } from '../worlds';
import { mountOrchardDay } from './engine';

const kept = new Map();
const keptWorld = (id) => {
  if (!kept.has(id)) kept.set(id, lazy(WORLDS[id]));
  return kept.get(id);
};

export default function OrchardDay(props) {
  const params = new URLSearchParams(window.location.search);
  const version = worldVersion(params);
  const other =
    (version && props.lesson?.keep?.[version]) || (levelAsked(params) && Object.values(props.lesson?.keep ?? {})[0]);
  if (other && other !== 'orchard-day' && WORLDS[other]) {
    const Other = keptWorld(other);
    return (
      <Suspense fallback={null}>
        <Other {...props} />
      </Suspense>
    );
  }
  return <SlabYard {...props} mount={mountOrchardDay} world="orchard-day" slot="orchard-day" />;
}
