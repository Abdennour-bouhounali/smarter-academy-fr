/**
 * « La journée au verger » — the flat world `orchard-day`. The platform's side is the slab yard's shell (`SlabYard`: the save, the
 * modules, the evidence, a level of the training space played as a run — `?monde=1&jouer=n:l`); the game is the
 * engine's (`engine.js › mountOrchardDay`, on kit2d). ONE SAVE SLOT PER WORLD: this world plays from the slot
 * `orchard-day`. No other version of the lesson exists: nothing is kept behind another address.
 */
import SlabYard from '../slabYard/SlabYard';
import { mountOrchardDay } from './engine';

export default function OrchardDay(props) {
  return <SlabYard {...props} mount={mountOrchardDay} world="orchard-day" slot="orchard-day" />;
}
