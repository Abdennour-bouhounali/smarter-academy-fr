/**
 * « Le club fusée » — the flat world `rocket-club`. The platform's side is the slab yard's shell (`SlabYard`: the save, the
 * modules, the evidence, a level of the training space played as a run — `?monde=1&jouer=n:l`); the game is the
 * engine's (`engine.js › mountRocketClub`, on kit2d). ONE SAVE SLOT PER WORLD: this world plays from the slot
 * `rocket-club`. No other version of the lesson exists: nothing is kept behind another address.
 */
import SlabYard from '../slabYard/SlabYard';
import { mountRocketClub } from './engine';

export default function RocketClub(props) {
  return <SlabYard {...props} mount={mountRocketClub} world="rocket-club" slot="rocket-club" />;
}
