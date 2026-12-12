/**
 * « La fête foraine » — the flat world `fun-fair`. The platform's side is the slab yard's shell (`SlabYard`: the save,
 * the modules, the evidence, a level of the training space played as a run — `?monde=1&jouer=n:l`); the game is the
 * engine's (`engine.js › mountFunFair`, on kit2d). ONE SAVE SLOT PER WORLD: this world plays from the slot `fun-fair`.
 * No other version of the lesson exists: nothing is kept behind another address.
 */
import SlabYard from '../slabYard/SlabYard';
import { mountFunFair } from './engine';

export default function FunFair(props) {
  return <SlabYard {...props} mount={mountFunFair} world="fun-fair" slot="fun-fair" />;
}
