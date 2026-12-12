/**
 * « Le moulin à papier » — the flat world `paper-mill`. The platform's side is the slab yard's shell (`SlabYard`: the
 * save, the modules, the evidence, a level of the training space played as a run — `?monde=1&jouer=n:l`); the game is
 * the engine's (`engine.js › mountPaperMill`, on kit2d). ONE SAVE SLOT PER WORLD: this world plays from the slot
 * `paper-mill`. No other version of the lesson exists: nothing is kept behind another address.
 */
import SlabYard from '../slabYard/SlabYard';
import { mountPaperMill } from './engine';

export default function PaperMill(props) {
  return <SlabYard {...props} mount={mountPaperMill} world="paper-mill" slot="paper-mill" />;
}
