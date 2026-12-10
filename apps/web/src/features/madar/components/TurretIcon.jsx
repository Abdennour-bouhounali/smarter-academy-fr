import { useMemo } from 'react';
import { machineIcon } from '../art/defenseArt.js';

/** Une machine en SVG (menus, hangar) — la même silhouette qu'au canevas : son plot blanc, sa tête de couleur. */
export default function TurretIcon({ type, size = 36, locked = false }) {
  const inner = useMemo(() => ({ __html: machineIcon(type, { locked }) }), [type, locked]);
  return (
    <span
      className="inline-block shrink-0 leading-none [&>svg]:block [&>svg]:h-full [&>svg]:w-full"
      style={{ width: size, height: size }}
      aria-hidden="true"
      data-turret-icon={type}
      dangerouslySetInnerHTML={inner}
    />
  );
}
