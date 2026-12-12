/**
 * « La nouvelle sonnerie » — the flat world `school-chime`. The platform's side is the slab yard's shell (`SlabYard`: the
 * save, the modules, the evidence, a level of the training space played as a run — `?monde=1&jouer=n:l`); the game is the
 * engine's (`engine.js › mountSchoolChime`, on kit2d). ONE SAVE SLOT PER WORLD: this world plays from the slot
 * `school-chime`. No other version of the lesson exists: nothing is kept behind another address.
 */
import SlabYard from '../slabYard/SlabYard';
import { mountSchoolChime } from './engine';

export default function SchoolChime(props) {
  return <SlabYard {...props} mount={mountSchoolChime} world="school-chime" slot="school-chime" />;
}
