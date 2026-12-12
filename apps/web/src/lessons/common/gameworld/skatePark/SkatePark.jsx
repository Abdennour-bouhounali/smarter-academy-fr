/**
 * « L’ouverture du skatepark » — the flat world `skate-park`. The platform's side is the slab yard's shell (`SlabYard`: the save, the
 * modules, the evidence, a level of the training space played as a run — `?monde=1&jouer=n:l`); the game is the
 * engine's (`engine.js › mountSkatePark`, on kit2d). ONE SAVE SLOT PER WORLD: this world plays from the slot
 * `skate-park`. No other version of the lesson exists: nothing is kept behind another address.
 */
import SlabYard from '../slabYard/SlabYard';
import { mountSkatePark } from './engine';

export default function SkatePark(props) {
  return <SlabYard {...props} mount={mountSkatePark} world="skate-park" slot="skate-park" />;
}
