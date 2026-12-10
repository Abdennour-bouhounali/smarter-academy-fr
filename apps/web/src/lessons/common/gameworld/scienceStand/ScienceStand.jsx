/**
 * « Le stand du club sciences » — the flat world `science-stand`. The platform's side is the slab yard's shell (`SlabYard`: the save, the
 * modules, the evidence, a level of the training space played as a run — `?monde=1&jouer=n:l`); the game is the
 * engine's (`engine.js › mountScienceStand`, on kit2d). ONE SAVE SLOT PER WORLD: this world plays from the slot
 * `science-stand`. No other version of the lesson exists: nothing is kept behind another address.
 */
import SlabYard from '../slabYard/SlabYard';
import { mountScienceStand } from './engine';

export default function ScienceStand(props) {
  return <SlabYard {...props} mount={mountScienceStand} world="science-stand" slot="science-stand" />;
}
