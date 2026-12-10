/**
 * « LE MONDE RÉGLABLE » — the flat world `tunable-world`: the default export a lesson's pack names
 * (`world: { id: 'tunable-world', content }`). The platform's side is the slab yard's shell (the save, the modules,
 * the evidence); the game is this world's frame (`engine.jsx` → `World.jsx`). It plays the lessons not yet rebuilt in
 * their own world on kit2d, and is deleted with the last of them (founder, 2026-12-10).
 *
 * A level of the training space (`?monde=1&jouer=n:l`) opens `lesson.levelsIn` when the lesson names it (its ladder is
 * that world's): one lesson of the isles alone, whose ladder is theirs. No lesson keeps a former world
 * behind another address any more.
 *
 * ONE SAVE SLOT PER WORLD (`kit/saveSync.js`): the road plays from the slot `tunable-world`.
 */
import { lazy, Suspense } from 'react';
import SlabYard from '../slabYard/SlabYard';
import { levelAsked } from '../../../lessonEntry';
import { WORLDS } from '../worlds';
import { mountTunable } from './engine';
import './tunable.css';

const others = new Map();
const otherWorld = (id) => {
  if (!others.has(id)) others.set(id, lazy(WORLDS[id]));
  return others.get(id);
};

export default function Tunable(props) {
  // a lesson whose training-space levels are another world's (`lesson.levelsIn`, its ladder's waves are that world's)
  const other = levelAsked(new URLSearchParams(window.location.search)) && props.lesson?.levelsIn;
  if (other && other !== 'tunable-world' && WORLDS[other]) {
    const Other = otherWorld(other);
    return (
      <Suspense fallback={null}>
        <Other {...props} />
      </Suspense>
    );
  }
  return <SlabYard {...props} mount={mountTunable} world="tunable-world" slot="tunable-world" />;
}
