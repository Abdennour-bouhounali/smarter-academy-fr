/**
 * « La maquette du parc » — the flat world `park-model`. The platform's side is the slab yard's shell (`SlabYard`: the save, the
 * modules, the evidence, a level of the training space played as a run — `?monde=1&jouer=n:l`); the game is the
 * engine's (`engine.js › mountParkModel`, on kit2d). ONE SAVE SLOT PER WORLD: this world plays from the slot
 * `park-model`. No other version of the lesson exists: nothing is kept behind another address.
 */
import SlabYard from '../slabYard/SlabYard';
import { mountParkModel } from './engine';

export default function ParkModel(props) {
  return <SlabYard {...props} mount={mountParkModel} world="park-model" slot="park-model" />;
}
