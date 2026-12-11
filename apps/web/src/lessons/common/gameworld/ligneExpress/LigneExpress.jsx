/**
 * « LIGNE EXPRESS » — the flat world `ligne-express`: the default export a lesson's pack names
 * (`world: { id: 'ligne-express', content }`). The platform's side is the slab yard's shell (the save, the modules,
 * the evidence, a level of the training space played as a run — `?monde=1&jouer=n:l`; `SlabYard` with this world's
 * mount, `evening.js › mountExpress`: kit2d's runner `mountWorld2d` playing the evening's own scenes). Its content is
 * the lesson's `world/express.js` (`lesson.express`). ONE SAVE SLOT PER WORLD (`kit/saveSync.js`): this world plays from the slot `ligne-express`.
 * No other version of the lesson exists: nothing is kept behind another address.
 */
import SlabYard from '../slabYard/SlabYard';
import { mountExpress } from './evening';

export default function LigneExpress(props) {
  return <SlabYard {...props} mount={mountExpress} world="ligne-express" slot="ligne-express" />;
}
