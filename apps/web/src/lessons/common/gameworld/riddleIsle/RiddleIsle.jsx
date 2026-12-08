/**
 * « L'ÎLE AUX ÉNIGMES » — the flat world `riddle-isle` (GAME_WORLD.md « The island »): the default export a lesson's pack
 * names (`world: { id: 'riddle-isle', content }`). The platform's side is the slab yard's shell (`slabYard/SlabYard.jsx`:
 * the save, the modules, the evidence, a game level of the training space asked by its address) — the GAME is the
 * island's own engine (`engine.js`), mounted in its place.
 */
import SlabYard from '../slabYard/SlabYard';
import { mountIsle } from './engine';
// the locks' own look (`vl-…`): a lesson of the chapter opens the vault's locks as rounds over the island
import '../vault/vault.css';
import './riddleIsle.css';

export default function RiddleIsle(props) {
  return <SlabYard {...props} mount={mountIsle} world="riddle-isle" />;
}
