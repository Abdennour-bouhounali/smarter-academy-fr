/**
 * « Le club d'agility » — the flat world `agility-club`. The platform's side is the slab yard's shell (`SlabYard`: the
 * save, the modules, the evidence, a level of the training space played as a run — `?monde=1&jouer=n:l`); the game is
 * the engine's (`engine.js › mountAgilityClub`, on kit2d). ONE SAVE SLOT PER WORLD: this world plays from the slot
 * `agility-club`. No other version of the lesson exists: nothing is kept behind another address.
 */
import SlabYard from '../slabYard/SlabYard';
import { mountAgilityClub } from './engine';

export default function AgilityClub(props) {
  return <SlabYard {...props} mount={mountAgilityClub} world="agility-club" slot="agility-club" />;
}
