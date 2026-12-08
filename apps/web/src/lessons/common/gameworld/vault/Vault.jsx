/**
 * « LA CHAMBRE FORTE » — the flat world `vault` (GAME_WORLD.md « The vault »): the default export a lesson's pack names
 * (`world: { id: 'vault', content }`). It is the slab yard's shell and engine (`slabYard/SlabYard.jsx`: the save, the
 * modules, the evidence, a game level asked by its address) — the lesson's `yard.skin` (`skin.js`) dresses it as the
 * strong room, and its rounds are the vault's locks (`locks.js`). This file only brings the vault's styles.
 */
import SlabYard from '../slabYard/SlabYard';
import './vault.css';

export default function Vault(props) {
  return <SlabYard {...props} />;
}
