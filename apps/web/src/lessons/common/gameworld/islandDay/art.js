/**
 * « Une journée sur l’île » — the world's drawings outside its places (inline SVG strings, PALE decor, the brand blue
 * for shapes): Zéro's face on his card and the opening question's situation. The ride between the stages, the stage
 * start and the parcel run of the tests are kit2d's — Ligne Express's city, road, cargo bike and parcels, exactly
 * (GAME_WORLD.md §0 A20): none of them is drawn here. The places' drawings: `field.js`.
 */
import { BLUE, INK } from './field';

/** Zéro's face on his card (viewBox 0 0 64 64), his sailor's cap for the day out. */
export const face = () => `<path d="M14 18q18 -14 36 0v4h-36z" fill="#fff" stroke="${BLUE}" stroke-width="2.5"/>
  <rect x="5" y="20" width="54" height="38" rx="16" fill="#fff" stroke="${INK}" stroke-width="3.5"/>
  <rect x="12" y="30" width="40" height="19" rx="9" fill="${INK}"/>
  <rect x="19" y="33" width="8" height="11" rx="4" fill="#6ff0ff"/><rect x="37" y="33" width="8" height="11" rx="4" fill="#6ff0ff"/>`;
export const faceBox = '0 0 64 64';

/**
 * The opening question's situation: Chloé's phone battery, full, in five equal cells — the numbers of the question
 * (1/5, then 1/4 of what is left), nothing of the answer: no cell is emptied.
 */
export const hookBox = '0 0 480 190';
export const hook = () => {
  const x = 120;
  const y = 50;
  const w = 220;
  const h = 90;
  const cells = [0, 1, 2, 3, 4]
    .map(
      (k) =>
        `<rect x="${x + 8 + k * ((w - 16) / 5)}" y="${y + 8}" width="${(w - 16) / 5 - 6}" height="${h - 16}" rx="6" fill="${BLUE}" opacity="0.85"/>`,
    )
    .join('');
  return `<rect width="480" height="190" rx="14" fill="#f4f6fc"/>
  <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="14" fill="#fff" stroke="${INK}" stroke-width="4"/>
  <rect x="${x + w}" y="${y + 28}" width="14" height="34" rx="4" fill="${INK}"/>${cells}
  <text x="240" y="${y - 14}" text-anchor="middle" font-size="17" font-weight="800" fill="${INK}">La batterie de Chloé, chargée à fond</text>
  <text x="${x + w / 2}" y="${y + h + 34}" text-anchor="middle" font-size="16" font-weight="700" fill="#4a5578">vidéo, puis GPS : et pour le retour ?</text>`;
};

/** Zéro walks in every place of the island (no vehicle): kit2d's default pose. */
export const placeMode = () => '';
