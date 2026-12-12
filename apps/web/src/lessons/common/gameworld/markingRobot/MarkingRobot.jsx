/**
 * « Le robot traceur » — the flat world `marking-robot`. The platform's side is the slab yard's shell (`SlabYard`: the save, the
 * modules, the evidence, a level of the training space played as a run — `?monde=1&jouer=n:l`); the game is the
 * engine's (`engine.js › mountMarkingRobot`, on kit2d). ONE SAVE SLOT PER WORLD: this world plays from the slot
 * `marking-robot`. No other version of the lesson exists: nothing is kept behind another address.
 */
import SlabYard from '../slabYard/SlabYard';
import { mountMarkingRobot } from './engine';

export default function MarkingRobot(props) {
  return <SlabYard {...props} mount={mountMarkingRobot} world="marking-robot" slot="marking-robot" />;
}
