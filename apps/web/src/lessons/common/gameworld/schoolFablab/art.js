/**
 * « Le fablab du collège » — the world's drawings outside its places (inline SVG strings, PALE decor, the brand blue for
 * shapes): Zéro's face on his card and the opening question's situation. The ride between the stages, the stage start
 * and the parcel run of the tests are kit2d's (GAME_WORLD.md §0 A20): none of them is drawn here. The places' drawings:
 * `field.js`.
 */
import { BLUE, INK, dieSvg, txt } from './field';

/** Zéro's face on his card (viewBox 0 0 64 64), safety glasses of the fablab on his forehead. */
export const face =
  () => `<rect x="5" y="18" width="54" height="38" rx="16" fill="#fff" stroke="${INK}" stroke-width="3.5"/>
  <rect x="12" y="27" width="40" height="19" rx="9" fill="${INK}"/>
  <rect x="19" y="30" width="8" height="11" rx="4" fill="#6ff0ff"/><rect x="37" y="30" width="8" height="11" rx="4" fill="#6ff0ff"/>
  <rect x="10" y="12" width="44" height="9" rx="4" fill="#cfe0ff" stroke="${BLUE}" stroke-width="2"/>
  <circle cx="32" cy="6" r="4" fill="#fff" stroke="${INK}" stroke-width="2"/>`;
export const faceBox = '0 0 64 64';

/**
 * The opening question's situation: Maëlle's first printed die and the sheet of her twelve throws (`story.hook.sheet`),
 * the six faces' row with how many times each came out. Nothing of the answer: no expected count, no verdict.
 */
export const hookBox = '0 0 560 220';
export const hook = (story) => {
  const sheet = story.hook.sheet ?? [];
  const cells = sheet
    .map(
      (v, i) =>
        `<rect x="${150 + 32 * i}" y="40" width="28" height="34" rx="5" fill="#fff" stroke="#9fb3e8" stroke-width="2"/>${txt(164 + 32 * i, 64, v, { size: 17, cls: 'fb-t' })}`,
    )
    .join('');
  const faces = [1, 2, 3, 4, 5, 6]
    .map((f, i) => {
      const c = sheet.filter((v) => v === f).length;
      const x = 170 + 58 * i;
      return `${txt(x, 124, `face ${f}`, { size: 14, cls: 'fb-caption' })}<rect x="${x - 24}" y="134" width="48" height="40" rx="6" fill="${c ? '#eef2fb' : '#fdeeee'}" stroke="#cfd5e2" stroke-width="2"/>${txt(x, 162, c, { size: 19, cls: 'fb-t' })}`;
    })
    .join('');
  return `<rect width="560" height="220" rx="14" fill="#f4f6fc"/>${dieSvg(76, 96, 'vert')}${txt(76, 160, 'le dé de Maëlle', { size: 14, cls: 'fb-caption' })}${txt(150, 28, `${sheet.length} lancers`, { size: 14, cls: 'fb-caption', anchor: 'start' })}${cells}${faces}${txt(330, 206, 'nombre de sorties', { size: 13, cls: 'fb-caption' })}`;
};

/** Zéro's pose in a place: he is drawn INSIDE each place's own scene. */
export const placeMode = () => '';
