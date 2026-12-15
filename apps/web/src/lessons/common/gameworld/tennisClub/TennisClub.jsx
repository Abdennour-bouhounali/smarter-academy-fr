/**
 * « Le club de tennis » — the flat world `tennis-club`. The platform's side is the slab yard's shell (`SlabYard`: the save, the
 * modules, the evidence, a level of the training space played as a run — `?monde=1&jouer=n:l`); the game is the
 * engine's (`engine.js › mountTennisClub`, on kit2d). ONE SAVE SLOT PER WORLD: this world plays from the slot
 * `tennis-club`. No other version of the lesson exists: nothing is kept behind another address.
 */
import SlabYard from '../slabYard/SlabYard';
import { mountTennisClub } from './engine';

export default function TennisClub(props) {
  return <SlabYard {...props} mount={mountTennisClub} world="tennis-club" slot="tennis-club" />;
}
