/**
 * « La savonnerie » — the flat world `soap-workshop`. The platform's side is the slab yard's shell (`SlabYard`: the save,
 * the modules, the evidence, a level of the training space played as a run — `?monde=1&jouer=n:l`); the game is the
 * engine's (`engine.js › mountSoapWorkshop`, on kit2d). ONE SAVE SLOT PER WORLD: this world plays from the slot
 * `soap-workshop`. No other version of the lesson exists: nothing is kept behind another address.
 */
import SlabYard from '../slabYard/SlabYard';
import { mountSoapWorkshop } from './engine';

export default function SoapWorkshop(props) {
  return <SlabYard {...props} mount={mountSoapWorkshop} world="soap-workshop" slot="soap-workshop" />;
}
