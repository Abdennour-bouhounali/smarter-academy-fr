/**
 * « La pesée des cartables » — the flat world `schoolbag-day`. The platform's side is the slab yard's shell (`SlabYard`: the save, the
 * modules, the evidence, a level of the training space played as a run — `?monde=1&jouer=n:l`); the game is the
 * engine's (`engine.js › mountSchoolbagDay`, on kit2d). ONE SAVE SLOT PER WORLD: this world plays from the slot
 * `schoolbag-day`. No other version of the lesson exists: nothing is kept behind another address.
 */
import SlabYard from '../slabYard/SlabYard';
import { mountSchoolbagDay } from './engine';

export default function SchoolbagDay(props) {
  return <SlabYard {...props} mount={mountSchoolbagDay} world="schoolbag-day" slot="schoolbag-day" />;
}
