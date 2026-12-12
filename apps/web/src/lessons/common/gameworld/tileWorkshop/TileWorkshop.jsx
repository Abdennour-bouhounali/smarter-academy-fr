/**
 * « Les carreaux de ciment » — the flat world `tile-workshop`. The platform's side is the slab yard's shell (`SlabYard`: the save, the
 * modules, the evidence, a level of the training space played as a run — `?monde=1&jouer=n:l`); the game is the
 * engine's (`engine.js › mountTileWorkshop`, on kit2d). ONE SAVE SLOT PER WORLD: this world plays from the slot
 * `tile-workshop`. No other version of the lesson exists: nothing is kept behind another address.
 */
import SlabYard from '../slabYard/SlabYard';
import { mountTileWorkshop } from './engine';

export default function TileWorkshop(props) {
  return <SlabYard {...props} mount={mountTileWorkshop} world="tile-workshop" slot="tile-workshop" />;
}
