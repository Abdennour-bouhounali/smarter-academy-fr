/**
 * « Le jeu géant » — the flat world `giant-game`. The platform's side is the slab yard's shell (`SlabYard`: the save,
 * the modules, the evidence, a level of the training space played as a run); the game is the engine's
 * (`engine.js › mountGiantGame`, on kit2d). ONE SAVE SLOT PER WORLD: this world plays from the slot `giant-game`.
 */
import SlabYard from '../slabYard/SlabYard';
import { mountGiantGame } from './engine';

export default function GiantGame(props) {
  return <SlabYard {...props} mount={mountGiantGame} world="giant-game" slot="giant-game" />;
}
