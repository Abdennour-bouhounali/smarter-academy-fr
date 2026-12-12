/**
 * « Le samedi des jeux » — the flat world `games-saturday`. The platform's side is the slab yard's shell (`SlabYard`: the
 * save, the modules, the evidence, a level of the training space played as a run — `?monde=1&jouer=n:l`); the game is
 * the engine's (`engine.js › mountGamesSaturday`, on kit2d). ONE SAVE SLOT PER WORLD: this world plays from the slot
 * `games-saturday`. No other version of the lesson exists: nothing is kept behind another address.
 */
import SlabYard from '../slabYard/SlabYard';
import { mountGamesSaturday } from './engine';

export default function GamesSaturday(props) {
  return <SlabYard {...props} mount={mountGamesSaturday} world="games-saturday" slot="games-saturday" />;
}
