/**
 * « L’atelier des nichoirs » — the flat world `nest-boxes`. The platform's side is the slab yard's shell (`SlabYard`:
 * the save, the modules, the evidence, a level of the training space played as a run — `?monde=1&jouer=n:l`); the game
 * is the engine's (`engine.js › mountNestBoxes`, on kit2d). ONE SAVE SLOT PER WORLD: this world plays from the slot
 * `nest-boxes`. No other version of the lesson exists: nothing is kept behind another address.
 */
import SlabYard from '../slabYard/SlabYard';
import { mountNestBoxes } from './engine';

export default function NestBoxes(props) {
  return <SlabYard {...props} mount={mountNestBoxes} world="nest-boxes" slot="nest-boxes" />;
}
