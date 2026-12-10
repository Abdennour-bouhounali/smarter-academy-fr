/**
 * « Le festival de la BD » — the flat world `bd-festival`. The platform's side is the slab yard's shell (`SlabYard`: the save, the
 * modules, the evidence, a level of the training space played as a run — `?monde=1&jouer=n:l`); the game is the
 * engine's (`engine.js › mountBdFestival`, on kit2d). ONE SAVE SLOT PER WORLD: this world plays from the slot
 * `bd-festival`. No other version of the lesson exists: nothing is kept behind another address.
 */
import SlabYard from '../slabYard/SlabYard';
import { mountBdFestival } from './engine';

export default function BdFestival(props) {
  return <SlabYard {...props} mount={mountBdFestival} world="bd-festival" slot="bd-festival" />;
}
