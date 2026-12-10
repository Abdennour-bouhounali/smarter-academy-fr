/**
 * « Le cadre extensible » — the flat world `cake-frame`. The platform's side is the slab yard's shell (`SlabYard`: the save, the
 * modules, the evidence, a level of the training space played as a run — `?monde=1&jouer=n:l`); the game is the
 * engine's (`engine.js › mountCakeFrame`, on kit2d). ONE SAVE SLOT PER WORLD: this world plays from the slot
 * `cake-frame`. No other version of the lesson exists: nothing is kept behind another address.
 */
import SlabYard from '../slabYard/SlabYard';
import { mountCakeFrame } from './engine';

export default function CakeFrame(props) {
  return <SlabYard {...props} mount={mountCakeFrame} world="cake-frame" slot="cake-frame" />;
}
