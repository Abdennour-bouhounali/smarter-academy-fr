/**
 * « Une journée sur l’île » — the flat world `island-day`. The platform's side is the slab yard's shell (`SlabYard`: the save, the
 * modules, the evidence, a level of the training space played as a run — `?monde=1&jouer=n:l`); the game is the
 * engine's (`engine.js › mountIslandDay`, on kit2d). ONE SAVE SLOT PER WORLD: this world plays from the slot
 * `island-day`. No other version of the lesson exists: nothing is kept behind another address.
 */
import SlabYard from '../slabYard/SlabYard';
import { mountIslandDay } from './engine';

export default function IslandDay(props) {
  return <SlabYard {...props} mount={mountIslandDay} world="island-day" slot="island-day" />;
}
