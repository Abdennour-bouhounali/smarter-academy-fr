/**
 * « En route pour la fête » — the world's drawings (inline SVG strings) for its PLACES: Zéro on foot or seated in a
 * taxi, Léa and her guests, a taxi seen from the side. PALE decor (soft tints, thin lines — GAME_WORLD.md §0 A2); dark
 * outlines and saturated colour are for Zéro, the handles and the numbers. The ride between the stages, the stage
 * start and the parcel run of the tests are kit2d's — Ligne Express's city, road, cargo bike and parcels, exactly
 * (GAME_WORLD.md §0 A20): none of them is drawn here.
 */

const INK = '#16203d';
const THIN = '#b9c3d6';

/** Zéro's head (its centre at (0, 0)); `hat`: his party hat (not worn inside a car: it would go through the roof). */
const head = (hat = true) => `${
  hat
    ? `<path d="M-12 -22l12 -30l12 30z" fill="#ff8fab" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>
    <circle cx="0" cy="-54" r="5" fill="#f2b84b" stroke="${INK}" stroke-width="2"/>`
    : ''
}
    <rect x="-24" y="-20" width="48" height="36" rx="14" fill="#fff" stroke="${INK}" stroke-width="3.5"/>
    <rect x="-18" y="-13" width="36" height="22" rx="9" fill="${INK}"/>
    <rect class="pr-eye" x="-12" y="-9" width="7" height="11" rx="3.5" fill="#6ff0ff"/>
    <rect class="pr-eye" x="5" y="-9" width="7" height="11" rx="3.5" fill="#6ff0ff"/>`;

/** Zéro standing, his feet on (x, y), facing right: the way he travels in every place but the taxi. */
export const zeroSvg = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})" data-pr-zero class="pr-zero">
    <path d="M-9 -34v26M9 -34v26" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>
    <ellipse cx="-5" cy="-5" rx="10" ry="5.5" fill="#3d5afe" stroke="${INK}" stroke-width="3"/>
    <ellipse cx="13" cy="-5" rx="10" ry="5.5" fill="#3d5afe" stroke="${INK}" stroke-width="3"/>
    <ellipse cx="0" cy="-58" rx="25" ry="25" fill="#fff" stroke="${INK}" stroke-width="3.5"/>
    <path d="M-10 -66h20l-10 12z" fill="#3d5afe" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
    <path d="M-24 -62q-12 10 -8 26M24 -62q12 10 8 26" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>
    <g transform="translate(0 -100)">${head()}</g>
  </g>`;

/** Zéro SEATED (a passenger: no legs swinging, no hat under a roof), his seat at (x, y). */
export const zeroSeated = (
  x,
  y,
  s = 1,
) => `<g transform="translate(${x} ${y}) scale(${s})" data-pr-zero class="pr-zero">
    <ellipse cx="0" cy="-26" rx="25" ry="25" fill="#fff" stroke="${INK}" stroke-width="3.5"/>
    <path d="M-10 -34h20l-10 12z" fill="#3d5afe" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
    <g transform="translate(0 -68)">${head(false)}</g>
  </g>`;

/** A person of the story, feet on (x, y): `shirt` and `hair` colours, a name under the feet; `hat` a party hat. */
export const person = (
  x,
  y,
  { name = '', shirt = '#19a3a8', hair = '#4a2f22', skin = '#e7b48f', hat = false, s = 1 } = {},
) =>
  `<g transform="translate(${x} ${y}) scale(${s})" class="pr-person">
    <path d="M-11 -46v40M11 -46v40" stroke="#3a4a6b" stroke-width="9" stroke-linecap="round"/>
    <ellipse cx="-11" cy="-4" rx="10" ry="5" fill="${INK}"/><ellipse cx="11" cy="-4" rx="10" ry="5" fill="${INK}"/>
    <path d="M-24 -106q24 -12 48 0l-4 62h-40z" fill="${shirt}" stroke="${INK}" stroke-width="3"/>
    <path d="M-24 -102q-13 24 -7 46M24 -102q13 24 7 46" fill="none" stroke="${skin}" stroke-width="7" stroke-linecap="round"/>
    <circle cx="0" cy="-126" r="19" fill="${skin}" stroke="${INK}" stroke-width="3"/>
    <path d="M-20 -128q2 -25 21 -23q21 0 19 25q-6 -13 -21 -13q-13 0 -19 11z" fill="${hair}"/>
    ${hat ? `<path d="M-10 -144l10 -26l10 26z" fill="#f2b84b" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>` : ''}
    <circle cx="-7" cy="-126" r="2.4" fill="${INK}"/><circle cx="7" cy="-126" r="2.4" fill="${INK}"/>
    <path d="M-6 -117q6 5 12 0" fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>
    ${name ? `<text x="0" y="${(18 / s).toFixed(1)}" text-anchor="middle" class="pr-name" style="font-size:${(14 / s).toFixed(1)}px">${name}</text>` : ''}
  </g>`;

/** Léa, whose birthday it is: a party hat, a yellow top. */
export const leaSvg = (x, y, s = 1) => person(x, y, { name: 'Léa', shirt: '#ffd166', hair: '#7a3b1d', hat: true, s });

/**
 * A TAXI seen from the side, its wheels on y = 0, its nose to the right, `len` long (default 150). `tint` its body,
 * `label` on its door.
 */
export const taxiSvg = (tint, label = '', len = 150) => {
  const k = len / 150;
  return `<g transform="scale(${k})" class="pr-taxi">
    <path d="M4 -14q-4 -26 16 -30l18 -4q16 -26 34 -26h30q18 0 30 26q16 3 16 18v16z" fill="${tint}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
    <path d="M46 -48q12 -20 26 -20h8v20zM86 -68h14q12 0 20 20h-34z" fill="#eaf6ff" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>
    <rect x="64" y="-84" width="26" height="12" rx="3" fill="#fff8d6" stroke="${INK}" stroke-width="2"/>
    ${label ? `<text x="76" y="-24" text-anchor="middle" font-size="13" font-weight="900" fill="#fff">${label}</text>` : ''}
    <circle cx="36" cy="-12" r="13" fill="${INK}"/><circle cx="36" cy="-12" r="5" fill="#cfd6e6"/>
    <circle cx="118" cy="-12" r="13" fill="${INK}"/><circle cx="118" cy="-12" r="5" fill="#cfd6e6"/>
  </g>`;
};

/** Zéro's face on his card (viewBox 0 0 64 64). */
export const face =
  () => `<path d="M22 20l10 -18l10 18z" fill="#ff8fab" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>
  <rect x="5" y="18" width="54" height="38" rx="16" fill="#fff" stroke="${INK}" stroke-width="3.5"/>
  <rect x="12" y="25" width="40" height="24" rx="10" fill="${INK}"/>
  <rect x="19" y="29" width="8" height="12" rx="4" fill="#6ff0ff"/><rect x="37" y="29" width="8" height="12" rx="4" fill="#6ff0ff"/>`;
export const faceBox = '0 0 64 64';

/**
 * The opening question's situation (kit2d draws it in its card, viewBox 0 0 400 180): the two taxis of the square with
 * their tariffs, Noé's house 12 km away. Nothing of the answer.
 */
export const hookBox = '0 0 400 180';
export const hook = () => `<rect width="400" height="180" rx="14" fill="#eef6fd"/>
  <path d="M0 150h400" stroke="${THIN}" stroke-width="2"/>
  <g transform="translate(14 96)">${taxiSvg('#e5484d', '', 96)}</g>
  <g transform="translate(14 150)">${taxiSvg('#1f9d63', '', 96)}</g>
  <text x="122" y="76" font-size="14" font-weight="800" fill="${INK}">4 € puis 0,50 € par km</text>
  <text x="122" y="132" font-size="14" font-weight="800" fill="${INK}">1 € par km</text>
  <path d="M300 62h60" stroke="${INK}" stroke-width="2" stroke-dasharray="5 5"/>
  <g transform="translate(346 150)"><path d="M-26 0v-34l26 -22l26 22v34z" fill="#fff" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><rect x="-7" y="-22" width="14" height="22" fill="#ffd166" stroke="${INK}" stroke-width="2"/></g>
  <text x="346" y="170" text-anchor="middle" font-size="13" font-weight="800" fill="${INK}">Noé</text>
  <text x="330" y="54" text-anchor="middle" font-size="16" font-weight="900" fill="#3d5afe">12 km</text>`;

/** Zéro's pose in a place: he is drawn INSIDE each place's own scene, at his size. */
export const placeMode = () => '';
