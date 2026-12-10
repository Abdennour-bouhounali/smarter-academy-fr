/**
 * « La tour panoramique » — the flat world `panoramic-tower`. The platform's side is the slab yard's shell (`SlabYard`: the save, the
 * modules, the evidence, a level of the training space played as a run — `?monde=1&jouer=n:l`); the game is the
 * engine's (`engine.js › mountPanoramicTower`, on kit2d). ONE SAVE SLOT PER WORLD: this world plays from the slot
 * `panoramic-tower`. No other version of the lesson exists: nothing is kept behind another address.
 */
import SlabYard from '../slabYard/SlabYard';
import { mountPanoramicTower } from './engine';

export default function PanoramicTower(props) {
  return <SlabYard {...props} mount={mountPanoramicTower} world="panoramic-tower" slot="panoramic-tower" />;
}
