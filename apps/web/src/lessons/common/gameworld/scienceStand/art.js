/**
 * « Le stand du club sciences » — the world's drawings (inline SVG strings). Open day at the collège: Zéro walks ON FOOT
 * from the workshop through the corridor to the courtyard, left to right. Its drawings are PALE (soft tints, thin lines —
 * GAME_WORLD.md §0 A2); dark outlines and saturated colour are for Zéro and the handles. The road between the places,
 * the stage starts and the test runs are kit2d's, drawn exactly as in Ligne Express (owner, 2026-12-08: « exactly like
 * the prototype only the questions differ »): nothing of them is here.
 */

const INK = '#16203d';
const THIN = '#b9c3d6';

/** Zéro's head and body, his feet on (0, 0), facing right; a club badge on his chest. `legs`: the two legs' markup. */
const body = (legs, arms = '') => `<g class="ss-zero">
    ${legs}
    <g transform="translate(-30 -132)">
      <circle cx="30" cy="5" r="5" fill="#f2b84b" stroke="${INK}" stroke-width="2"/>
      <rect x="28" y="9" width="4" height="10" fill="${INK}"/>
      <rect x="6" y="18" width="48" height="34" rx="14" fill="#fff" stroke="${INK}" stroke-width="3.5"/>
      <rect x="12" y="24" width="36" height="21" rx="9" fill="${INK}"/>
      <rect class="ss-eye" x="18" y="28" width="7" height="10" rx="3.5" fill="#6ff0ff"/>
      <rect class="ss-eye" x="35" y="28" width="7" height="10" rx="3.5" fill="#6ff0ff"/>
      <ellipse cx="30" cy="78" rx="25" ry="24" fill="#fff" stroke="${INK}" stroke-width="3.5"/>
      <rect x="15" y="68" width="30" height="20" rx="5" fill="#3b6cf6" stroke="${INK}" stroke-width="2"/>
      <text x="30" y="83" text-anchor="middle" font-size="16" font-weight="900" fill="#fff">√</text>
      ${arms}
    </g>
  </g>`;
const leg = (x, cls) =>
  `<g transform="translate(${x} -32)"><g class="ss-leg ${cls}"><path d="M0 0v24" stroke="${INK}" stroke-width="6" stroke-linecap="round"/><ellipse cx="4" cy="27" rx="10" ry="5.5" fill="#19a3a8" stroke="${INK}" stroke-width="3"/></g></g>`;

/**
 * Zéro on foot in THIS world's places (`places/people.js`): 'stand', or 'ride' / 'run' when he walks or jogs in a
 * scene (the ride and the test runs are kit2d's: Zéro on his cargo bike, Ligne Express's own). The legs swing in CSS (`scienceStand.css`), never in a timer.
 */
export function runner(mode) {
  const arms =
    mode === 'stand'
      ? `<path d="M6 74q-12 10 -8 26M54 74q12 10 8 26" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>`
      : `<path class="ss-arm ss-arm--a" d="M8 72q-14 8 -16 22" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/><path class="ss-arm ss-arm--b" d="M52 72q14 8 16 22" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>`;
  return `<g data-mode="${mode}" class="ss-runner ss-runner--${mode}">${body(leg(-9, 'ss-leg--a') + leg(9, 'ss-leg--b'), arms)}</g>`;
}

/** Zéro's face on his card (viewBox 0 0 64 64). */
export const face =
  () => `<circle cx="32" cy="7" r="5" fill="#f2b84b"/><rect x="30" y="10" width="4" height="9" fill="${INK}"/>
  <rect x="5" y="18" width="54" height="38" rx="16" fill="#fff" stroke="${INK}" stroke-width="3.5"/>
  <rect x="12" y="25" width="40" height="24" rx="10" fill="${INK}"/>
  <rect x="19" y="29" width="8" height="12" rx="4" fill="#6ff0ff"/><rect x="37" y="29" width="8" height="12" rx="4" fill="#6ff0ff"/>`;
export const faceBox = '0 0 64 64';

/**
 * The opening question's situation (kit2d draws it in its card, viewBox 0 0 400 180): the weather station's mast of
 * 6 m, the anchor 3 m from its foot, the cable asked for (a « ? »), the club's reel of 6,5 m. Nothing of the answer.
 */
export const hookBox = '0 0 400 180';
export const hook = () => `<rect x="0" y="0" width="400" height="180" rx="14" fill="#eef6fd"/>
  <path d="M0 158h400" stroke="${THIN}" stroke-width="2"/>
  <path d="M90 158V30" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>
  <path d="M90 30v-12M74 18h32" stroke="${INK}" stroke-width="3"/><circle cx="74" cy="14" r="6" fill="#f2b84b" stroke="${INK}" stroke-width="2"/><circle cx="106" cy="14" r="6" fill="#f2b84b" stroke="${INK}" stroke-width="2"/>
  <path d="M90 32L154 158" stroke="#19a3a8" stroke-width="3" stroke-dasharray="9 6"/>
  <path d="M90 146h12v12" fill="none" stroke="${INK}" stroke-width="2"/>
  <circle cx="154" cy="158" r="5" fill="${INK}"/>
  <text x="70" y="100" text-anchor="end" font-size="17" font-weight="800" fill="${INK}">6 m</text>
  <text x="122" y="176" text-anchor="middle" font-size="15" font-weight="800" fill="${INK}">3 m</text>
  <text x="136" y="92" font-size="20" font-weight="900" fill="#0f7c80">?</text>
  <g transform="translate(300 106)"><circle r="40" fill="#fff" stroke="${INK}" stroke-width="3"/><circle r="30" fill="none" stroke="#19a3a8" stroke-width="7" stroke-dasharray="3 3"/><circle r="9" fill="${INK}"/>
  <rect x="-30" y="-70" width="60" height="24" rx="8" fill="#fff8e6" stroke="#f2b84b" stroke-width="2"/><text y="-52" text-anchor="middle" font-size="15" font-weight="800" fill="${INK}">6,5 m</text></g>`;

/** Zéro's pose in a place: he stands (he is drawn INSIDE each place's own scene, at his size). */
export const placeMode = () => '';
