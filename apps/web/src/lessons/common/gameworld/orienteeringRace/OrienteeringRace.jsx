/**
 * « La course d'orientation » — the flat world `orienteering-race`. The platform's side is the slab yard's shell
 * (`SlabYard`: the save, the modules, the evidence, a level of the training space played as a run); the game is the
 * engine's (`engine.js › mountOrienteeringRace`, on kit2d). ONE SAVE SLOT PER WORLD: this world plays from the slot
 * `orienteering-race`.
 */
import SlabYard from '../slabYard/SlabYard';
import { mountOrienteeringRace } from './engine';

export default function OrienteeringRace(props) {
  return <SlabYard {...props} mount={mountOrienteeringRace} world="orienteering-race" slot="orienteering-race" />;
}
