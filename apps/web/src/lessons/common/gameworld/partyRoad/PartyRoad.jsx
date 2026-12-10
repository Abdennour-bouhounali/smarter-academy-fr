/**
 * « En route pour la fête » — the flat world `party-road`. The platform's side is the slab yard's shell (`SlabYard`: the save, the
 * modules, the evidence, a level of the training space played as a run — `?monde=1&jouer=n:l`); the game is the
 * engine's (`engine.js › mountPartyRoad`, on kit2d). ONE SAVE SLOT PER WORLD: this world plays from the slot
 * `party-road`. No other version of the lesson exists: nothing is kept behind another address.
 */
import SlabYard from '../slabYard/SlabYard';
import { mountPartyRoad } from './engine';

export default function PartyRoad(props) {
  return <SlabYard {...props} mount={mountPartyRoad} world="party-road" slot="party-road" />;
}
