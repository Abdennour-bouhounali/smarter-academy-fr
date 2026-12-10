/**
 * « Une semaine à la neige » — the flat world `snow-week`. The platform's side is the slab yard's shell (`SlabYard`: the save, the
 * modules, the evidence, a level of the training space played as a run — `?monde=1&jouer=n:l`); the game is the
 * engine's (`engine.js › mountSnowWeek`, on kit2d). ONE SAVE SLOT PER WORLD: this world plays from the slot
 * `snow-week`. No other version of the lesson exists: nothing is kept behind another address.
 */
import SlabYard from '../slabYard/SlabYard';
import { mountSnowWeek } from './engine';

export default function SnowWeek(props) {
  return <SlabYard {...props} mount={mountSnowWeek} world="snow-week" slot="snow-week" />;
}
