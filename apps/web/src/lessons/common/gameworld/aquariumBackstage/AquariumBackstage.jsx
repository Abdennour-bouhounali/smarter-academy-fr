/**
 * « Les coulisses de l’aquarium » — the flat world `aquarium-backstage`. The platform's side is the slab yard's shell
 * (`SlabYard`: the save, the modules, the evidence, a level of the training space played as a run — `?monde=1&jouer=n:l`);
 * the game is the engine's (`engine.js › mountAquariumBackstage`, on kit2d). ONE SAVE SLOT PER WORLD: this world plays
 * from the slot `aquarium-backstage`. No other version of the lesson exists: nothing is kept behind another address.
 */
import SlabYard from '../slabYard/SlabYard';
import { mountAquariumBackstage } from './engine';

export default function AquariumBackstage(props) {
  return <SlabYard {...props} mount={mountAquariumBackstage} world="aquarium-backstage" slot="aquarium-backstage" />;
}
