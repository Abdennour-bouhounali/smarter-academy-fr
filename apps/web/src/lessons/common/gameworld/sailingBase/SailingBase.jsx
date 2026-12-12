/**
 * « La base nautique » — the flat world `sailing-base`. The platform's side is the slab yard's shell (`SlabYard`: the
 * save, the modules, the evidence, a level of the training space played as a run — `?monde=1&jouer=n:l`); the game is
 * the engine's (`engine.js › mountSailingBase`, on kit2d). ONE SAVE SLOT PER WORLD: this world plays from the slot
 * `sailing-base`. No other version of the lesson exists: nothing is kept behind another address.
 */
import SlabYard from '../slabYard/SlabYard';
import { mountSailingBase } from './engine';

export default function SailingBase(props) {
  return <SlabYard {...props} mount={mountSailingBase} world="sailing-base" slot="sailing-base" />;
}
