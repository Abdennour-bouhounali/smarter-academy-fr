/**
 * « Ombres et lumière » — the flat world `shadow-light`. The platform's side is the slab yard's shell (`SlabYard`: the save, the
 * modules, the evidence, a level of the training space played as a run — `?monde=1&jouer=n:l`); the game is the
 * engine's (`engine.js › mountShadowLight`, on kit2d). ONE SAVE SLOT PER WORLD: this world plays from the slot
 * `shadow-light`. No other version of the lesson exists: nothing is kept behind another address.
 */
import SlabYard from '../slabYard/SlabYard';
import { mountShadowLight } from './engine';

export default function ShadowLight(props) {
  return <SlabYard {...props} mount={mountShadowLight} world="shadow-light" slot="shadow-light" />;
}
