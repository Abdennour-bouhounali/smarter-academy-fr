import { useMemo } from 'react';
import { shipPicture } from '../art/zero.js';

/**
 * Une fusée du hangar en SVG (listes, classement, déblocage) — la même qu'en vol, nez vers la droite (le sens de la
 * marche). `pilot` : Zéro dessus. `flame` est gardé pour l'appelant (la fusée d'une liste a toujours sa flamme).
 */
export default function ShipIcon({ id, size = 40, locked = false, pilot = false, className = '' }) {
  const inner = useMemo(() => ({ __html: shipPicture(id, { locked, pilot }) }), [id, locked, pilot]);
  return (
    <span
      className={`inline-block shrink-0 leading-none [&>svg]:block [&>svg]:h-full [&>svg]:w-full ${className}`}
      style={{ width: size, height: size * (pilot && !locked ? 250 / 290 : 200 / 290) }}
      aria-hidden="true"
      data-ship-icon={id}
      dangerouslySetInnerHTML={inner}
    />
  );
}
