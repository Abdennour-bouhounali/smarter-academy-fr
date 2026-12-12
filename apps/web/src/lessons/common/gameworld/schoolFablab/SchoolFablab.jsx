/**
 * « Le fablab du collège » — the flat world `school-fablab`. The platform's side is the slab yard's shell (`SlabYard`:
 * the save, the modules, the evidence, a level of the training space played as a run — `?monde=1&jouer=n:l`); the game
 * is the engine's (`engine.js › mountSchoolFablab`, on kit2d). ONE SAVE SLOT PER WORLD: this world plays from the slot
 * `school-fablab`. The fair's road of `tunable-world` is no longer reachable from this lesson.
 */
import SlabYard from '../slabYard/SlabYard';
import { mountSchoolFablab } from './engine';

export default function SchoolFablab(props) {
  return <SlabYard {...props} mount={mountSchoolFablab} world="school-fablab" slot="school-fablab" />;
}
