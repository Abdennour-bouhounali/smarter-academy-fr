/**
 * « La recyclerie du quartier » — the flat world `reuse-workshop`. The platform's side is the slab yard's shell
 * (`SlabYard`: the save, the modules, the evidence, a level of the training space played as a run — `?monde=1&jouer=n:l`);
 * the game is the engine's (`engine.js › mountReuseWorkshop`, on kit2d). ONE SAVE SLOT PER WORLD: this world plays from
 * the slot `reuse-workshop`. No other version of the lesson exists: nothing is kept behind another address.
 */
import SlabYard from '../slabYard/SlabYard';
import { mountReuseWorkshop } from './engine';

export default function ReuseWorkshop(props) {
  return <SlabYard {...props} mount={mountReuseWorkshop} world="reuse-workshop" slot="reuse-workshop" />;
}
