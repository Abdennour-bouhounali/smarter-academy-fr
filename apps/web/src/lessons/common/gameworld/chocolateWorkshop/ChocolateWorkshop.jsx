/**
 * « La chocolaterie » — the flat world `chocolate-workshop`. The platform's side is the slab yard's shell (`SlabYard`:
 * the save, the modules, the evidence, a level of the training space played as a run — `?monde=1&jouer=n:l`); the game
 * is the engine's (`engine.js › mountChocolateWorkshop`, on kit2d). ONE SAVE SLOT PER WORLD: this world plays from the
 * slot `chocolate-workshop`. No other version of the lesson exists: nothing is kept behind another address.
 */
import SlabYard from '../slabYard/SlabYard';
import { mountChocolateWorkshop } from './engine';

export default function ChocolateWorkshop(props) {
  return <SlabYard {...props} mount={mountChocolateWorkshop} world="chocolate-workshop" slot="chocolate-workshop" />;
}
