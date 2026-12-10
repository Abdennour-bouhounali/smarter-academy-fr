/**
 * « Les affiches du vernissage » — the flat world `affiches-du-vernissage`. The platform's side is the slab yard's shell (`SlabYard`: the save, the
 * modules, the evidence, a level of the training space played as a run — `?monde=1&jouer=n:l`); the game is the
 * engine's (`engine.js › mountAffichesDuVernissage`, on kit2d). ONE SAVE SLOT PER WORLD: this world plays from the slot
 * `affiches-du-vernissage`. No other version of the lesson exists: nothing is kept behind another address.
 */
import SlabYard from '../slabYard/SlabYard';
import { mountAffichesDuVernissage } from './engine';

export default function AffichesDuVernissage(props) {
  return (
    <SlabYard
      {...props}
      mount={mountAffichesDuVernissage}
      world="affiches-du-vernissage"
      slot="affiches-du-vernissage"
    />
  );
}
