/**
 * « Le chantier du préau » — the flat world `preau-site`. The platform's side is the slab yard's shell (`SlabYard`: the
 * save, the modules, the evidence, a level of the training space played as a run — `?monde=1&jouer=n:l`); the game is
 * the engine's (`engine.js › mountPreauSite`, on kit2d). ONE SAVE SLOT PER WORLD: this world plays from the slot
 * `preau-site`. No other version of the lesson exists: nothing is kept behind another address.
 */
import SlabYard from '../slabYard/SlabYard';
import { mountPreauSite } from './engine';

export default function PreauSite(props) {
  return <SlabYard {...props} mount={mountPreauSite} world="preau-site" slot="preau-site" />;
}
