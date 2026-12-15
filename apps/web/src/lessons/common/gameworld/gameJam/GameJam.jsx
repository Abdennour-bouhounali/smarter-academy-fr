/**
 * « La game jam » — the flat world `game-jam`. The platform's side is the slab yard's shell (`SlabYard`: the save, the
 * modules, the evidence, a level of the training space played as a run — `?monde=1&jouer=n:l`); the game is the
 * engine's (`engine.js › mountGameJam`, on kit2d). ONE SAVE SLOT PER WORLD: this world plays from the slot
 * `game-jam`. No other version of the lesson exists: nothing is kept behind another address.
 */
import SlabYard from '../slabYard/SlabYard';
import { mountGameJam } from './engine';

export default function GameJam(props) {
  return <SlabYard {...props} mount={mountGameJam} world="game-jam" slot="game-jam" />;
}
