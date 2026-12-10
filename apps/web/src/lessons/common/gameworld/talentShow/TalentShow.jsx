/**
 * « La soirée des talents » — the flat world `talent-show`. The platform's side is the slab yard's shell (`SlabYard`: the save, the
 * modules, the evidence, a level of the training space played as a run — `?monde=1&jouer=n:l`); the game is the
 * engine's (`engine.js › mountTalentShow`, on kit2d). ONE SAVE SLOT PER WORLD: this world plays from the slot
 * `talent-show`. No other version of the lesson exists: nothing is kept behind another address.
 */
import SlabYard from '../slabYard/SlabYard';
import { mountTalentShow } from './engine';

export default function TalentShow(props) {
  return <SlabYard {...props} mount={mountTalentShow} world="talent-show" slot="talent-show" />;
}
