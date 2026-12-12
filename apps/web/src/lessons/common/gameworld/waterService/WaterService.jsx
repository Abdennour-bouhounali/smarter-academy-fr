/**
 * « Le service des eaux » — the flat world `water-service`. The platform's side is the slab yard's shell (`SlabYard`:
 * the save, the modules, the evidence, a level of the training space played as a run — `?monde=1&jouer=n:l`); the game
 * is the engine's (`engine.js › mountWaterService`, on kit2d). ONE SAVE SLOT PER WORLD: this world plays from the slot
 * `water-service`. No other version of the lesson exists: nothing is kept behind another address.
 */
import SlabYard from '../slabYard/SlabYard';
import { mountWaterService } from './engine';

export default function WaterService(props) {
  return <SlabYard {...props} mount={mountWaterService} world="water-service" slot="water-service" />;
}
