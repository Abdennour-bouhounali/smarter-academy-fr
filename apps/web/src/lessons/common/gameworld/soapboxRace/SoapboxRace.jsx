/**
 * « La course de caisses à savon » — the flat world `soapbox-race`. The platform's side is the slab yard's shell (`SlabYard`: the save, the
 * modules, the evidence, a level of the training space played as a run — `?monde=1&jouer=n:l`); the game is the
 * engine's (`engine.js › mountSoapboxRace`, on kit2d). ONE SAVE SLOT PER WORLD: this world plays from the slot
 * `soapbox-race`. No other version of the lesson exists: nothing is kept behind another address.
 */
import SlabYard from '../slabYard/SlabYard';
import { mountSoapboxRace } from './engine';

export default function SoapboxRace(props) {
  return <SlabYard {...props} mount={mountSoapboxRace} world="soapbox-race" slot="soapbox-race" />;
}
