/**
 * « Le totem au trempé » — the flat world `dip-dye`. The platform's side is the slab yard's shell (`SlabYard`: the
 * save, the modules, the evidence, a level of the training space played as a run — `?monde=1&jouer=n:l`); the game is
 * the engine's (`engine.js › mountDipDye`, on kit2d). ONE SAVE SLOT PER WORLD: this world plays from the slot
 * `dip-dye`.
 */
import SlabYard from '../slabYard/SlabYard';
import { mountDipDye } from './engine';

export default function DipDye(props) {
  return <SlabYard {...props} mount={mountDipDye} world="dip-dye" slot="dip-dye" />;
}
