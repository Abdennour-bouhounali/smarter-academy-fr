/**
 * « Le tournoi de judo » — the flat world `judo-tournament`. The platform's side is the slab yard's shell (`SlabYard`: the save, the
 * modules, the evidence, a level of the training space played as a run — `?monde=1&jouer=n:l`); the game is the
 * engine's (`engine.js › mountJudoTournament`, on kit2d). ONE SAVE SLOT PER WORLD: this world plays from the slot
 * `judo-tournament`. No other version of the lesson exists: nothing is kept behind another address.
 */
import SlabYard from '../slabYard/SlabYard';
import { mountJudoTournament } from './engine';

export default function JudoTournament(props) {
  return <SlabYard {...props} mount={mountJudoTournament} world="judo-tournament" slot="judo-tournament" />;
}
