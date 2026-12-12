/**
 * « La place aux jets d'eau » — the flat world `water-jets`. The platform's side is the slab yard's shell (`SlabYard`: the save, the
 * modules, the evidence, a level of the training space played as a run — `?monde=1&jouer=n:l`); the game is the
 * engine's (`engine.js › mountWaterJets`, on kit2d). ONE SAVE SLOT PER WORLD: this world plays from the slot
 * `water-jets`. No other version of the lesson exists: nothing is kept behind another address.
 */
import SlabYard from '../slabYard/SlabYard';
import { mountWaterJets } from './engine';

export default function WaterJets(props) {
  return <SlabYard {...props} mount={mountWaterJets} world="water-jets" slot="water-jets" />;
}
