/**
 * « LE GRAND ZOOM » — the flat world `grand-zoom` (GAME_WORLD.md « The great zoom »): the default export a lesson's pack
 * names (`world: { id: 'grand-zoom', content }`). The platform's side is the slab yard's shell (`slabYard/SlabYard.jsx`:
 * the save, the modules, the evidence, a game level of the training space asked by its address) — the GAME is this
 * world's own engine (`engine.js`), mounted in its place.
 */
import SlabYard from '../slabYard/SlabYard';
import { mountZoom } from './engine';
// the chrome (sign, HUD, bubble, pad, cards, the round overlay) is the island's own look; the rounds are the vault's
import '../vault/vault.css';
import '../riddleIsle/riddleIsle.css';
import './grandZoom.css';

export default function GrandZoom(props) {
  return <SlabYard {...props} mount={mountZoom} world="grand-zoom" />;
}
