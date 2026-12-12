/**
 * « Le musée des automates » — the flat world `automata-museum`. The platform's side is the slab yard's shell
 * (`SlabYard`: the save, the modules, the evidence, a level of the training space played as a run — `?monde=1&jouer=n:l`);
 * the game is the engine's (`engine.js › mountAutomataMuseum`, on kit2d). ONE SAVE SLOT PER WORLD: this world plays from
 * the slot `automata-museum`. No other version of the lesson exists: nothing is kept behind another address.
 */
import SlabYard from '../slabYard/SlabYard';
import { mountAutomataMuseum } from './engine';

export default function AutomataMuseum(props) {
  return <SlabYard {...props} mount={mountAutomataMuseum} world="automata-museum" slot="automata-museum" />;
}
