/**
 * « LE MONDE RÉGLABLE » — the flat world `tunable-world` (GAME_WORLD.md « Le monde réglable »): the default export a
 * lesson's pack names (`world: { id: 'tunable-world', content }`). The platform's side is the slab yard's shell (the
 * save, the modules, the evidence); the game is this world's frame (`engine.jsx` → `World.jsx`).
 *
 * THE WORLD A LESSON PLAYED BEFORE stays playable: a lesson's content may keep it (`lesson.keep = { <word>: <world id> }`,
 * e.g. `{ galerie: 'number-gallery' }`), and the lesson's address with `?monde=<word>` opens THAT world with the same
 * content (`lessonEntry.js › worldVersion`) — so the owner can compare, and nothing is deleted. A level of the training
 * space (`?monde=1&jouer=n:l`) opens `lesson.levelsIn` when the lesson names it (its ladder is that world's).
 *
 * ONE SAVE SLOT PER WORLD (`kit/saveSync.js`): the road plays from the slot `tunable-world`; the kept world keeps the
 * lesson's first save, exactly as before — neither reads nor writes the other's progress.
 */
import { lazy, Suspense } from 'react';
import SlabYard from '../slabYard/SlabYard';
import { levelAsked, worldVersion } from '../../../lessonEntry';
import { WORLDS } from '../worlds';
import { mountTunable } from './engine';
import './tunable.css';

const kept = new Map();
const keptWorld = (id) => {
  if (!kept.has(id)) kept.set(id, lazy(WORLDS[id]));
  return kept.get(id);
};

export default function Tunable(props) {
  const params = new URLSearchParams(window.location.search);
  const version = worldVersion(params);
  // a lesson whose training-space levels are another world's (`lesson.levelsIn`, its ladder's waves are that world's)
  const other = (version && props.lesson?.keep?.[version]) || (levelAsked(params) && props.lesson?.levelsIn);
  // a lesson that keeps THIS world (`keep: { randonnee: 'tunable-world' }`, the first world being another) plays it here
  if (other && other !== 'tunable-world' && WORLDS[other]) {
    const Other = keptWorld(other);
    return (
      <Suspense fallback={null}>
        <Other {...props} />
      </Suspense>
    );
  }
  return <SlabYard {...props} mount={mountTunable} world="tunable-world" slot="tunable-world" />;
}
