/**
 * « La récolte du rucher » — the flat world `honey-harvest`. The platform's side is the slab yard's shell (`SlabYard`:
 * the save, the modules, the evidence, a level of the training space played as a run — `?monde=1&jouer=n:l`); the game
 * is the engine's (`engine.js › mountHoneyHarvest`, on kit2d). ONE SAVE SLOT PER WORLD: this world plays from the slot
 * `honey-harvest`. No other version of the lesson exists: nothing is kept behind another address.
 */
import SlabYard from '../slabYard/SlabYard';
import { mountHoneyHarvest } from './engine';

export default function HoneyHarvest(props) {
  return <SlabYard {...props} mount={mountHoneyHarvest} world="honey-harvest" slot="honey-harvest" />;
}
