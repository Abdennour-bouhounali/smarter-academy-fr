/**
 * « Le globe des correspondants » — the flat world `pen-pal-globe`. The platform's side is the slab yard's shell
 * (`SlabYard`: the save, the modules, the evidence, a level of the training space played as a run); the game is the
 * engine's (`engine.js › mountPenPalGlobe`, on kit2d). ONE SAVE SLOT PER WORLD: this world plays from the slot
 * `pen-pal-globe`. No other version of the lesson exists: nothing is kept behind another address.
 */
import SlabYard from '../slabYard/SlabYard';
import { mountPenPalGlobe } from './engine';

export default function PenPalGlobe(props) {
  return <SlabYard {...props} mount={mountPenPalGlobe} world="pen-pal-globe" slot="pen-pal-globe" />;
}
