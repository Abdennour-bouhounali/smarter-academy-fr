/**
 * « La fresque du préau » — the flat world `mural-wall`. The platform's side is the slab yard's shell (`SlabYard`: the
 * save, the modules, the evidence, a level of the training space played as a run — `?monde=1&jouer=n:l`); the game is
 * the engine's (`engine.js › mountMuralWall`, on kit2d). ONE SAVE SLOT PER WORLD: this world plays from the slot
 * `mural-wall`. No other version of the lesson exists: nothing is kept behind another address.
 */
import SlabYard from '../slabYard/SlabYard';
import { mountMuralWall } from './engine';

export default function MuralWall(props) {
  return <SlabYard {...props} mount={mountMuralWall} world="mural-wall" slot="mural-wall" />;
}
