import { SHIP_LOOK } from '../art/zero.js';
import { C } from '../art/palette.js';

/**
 * Les fusées du hangar. Les RÈGLES de déblocage vivent au serveur (MadarShips::CATALOGUE) ; ici, l'apparence seule :
 * la fusée de l'accueil (coque blanche, trait bleu), sa couleur et ses ailerons — dessinés dans `art/zero.js`
 * (`rocketBody`, `zeroPilot`), les mêmes en vol et dans les listes.
 *
 * `colors.accent` est LA couleur de la fusée : le hangar de l'accueil (features/hub/HubGames.jsx) la lit aussi.
 */
const TRAILS = { sahm: C.rose, saqr: '#7fd6d9', mudhannab: C.sun, nayzak: '#b3acf7', falak: '#8fe0b3', majarra: 'rainbow' };

const SHIPS = Object.keys(SHIP_LOOK).map((id) => ({
  id,
  colors: { body: C.cream, accent: SHIP_LOOK[id].colour, flame: [C.cream, C.sun], trail: TRAILS[id] },
  longTrail: id === 'mudhannab',
}));

const BY_ID = new Map(SHIPS.map((s) => [s.id, s]));

export function shipById(id) {
  return BY_ID.get(id) ?? SHIPS[0];
}
