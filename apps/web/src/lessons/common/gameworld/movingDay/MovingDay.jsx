/**
 * « Le jour du déménagement » — the flat world `moving-day`. The platform's side is the slab yard's shell (`SlabYard`: the save, the
 * modules, the evidence, a level of the training space played as a run — `?monde=1&jouer=n:l`); the game is the
 * engine's (`engine.js › mountMovingDay`, on kit2d). ONE SAVE SLOT PER WORLD: this world plays from the slot
 * `moving-day`. No other version of the lesson exists: nothing is kept behind another address.
 */
import SlabYard from '../slabYard/SlabYard';
import { mountMovingDay } from './engine';

export default function MovingDay(props) {
  return <SlabYard {...props} mount={mountMovingDay} world="moving-day" slot="moving-day" />;
}
