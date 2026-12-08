/**
 * « LA GALERIE DES NOMBRES » — the flat world `number-gallery` (GAME_WORLD.md « The gallery »): the default export a
 * lesson's pack names (`world: { id: 'number-gallery', content }`). The platform's side is the slab yard's shell
 * (`slabYard/SlabYard.jsx`: the save, the modules, the evidence) — the GAME is this world's own engine (`engine.js`),
 * mounted in its place.
 */
import SlabYard from '../slabYard/SlabYard';
import { mountGallery } from './engine';
// the chrome (sign, HUD, bubble, pad, cards, the round overlay) is the island's own look; the rounds are the vault's
import '../vault/vault.css';
import '../riddleIsle/riddleIsle.css';
import './numberGallery.css';
import './machines.css';

export default function NumberGallery(props) {
  return <SlabYard {...props} mount={mountGallery} world="number-gallery" />;
}
