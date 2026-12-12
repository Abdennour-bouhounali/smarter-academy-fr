/**
 * « Les jeunes sapeurs-pompiers » — the flat world `fire-cadets`. The platform's side is the slab yard's shell
 * (`SlabYard`: the save, the modules, the evidence, a level of the training space played as a run); the game is the
 * engine's (`engine.js › mountFireCadets`, on kit2d). ONE SAVE SLOT PER WORLD: this world plays from the slot
 * `fire-cadets`. No other version of the lesson exists: nothing is kept behind another address.
 */
import SlabYard from '../slabYard/SlabYard';
import { mountFireCadets } from './engine';

export default function FireCadets(props) {
  return <SlabYard {...props} mount={mountFireCadets} world="fire-cadets" slot="fire-cadets" />;
}
