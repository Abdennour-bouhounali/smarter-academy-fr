/**
 * « Les affiches du vernissage » — the world's drawings (inline SVG strings) for its PLACES: Zéro on foot with the
 * club's poster tube on his back, the people of the story, the opening question's picture. PALE decor (soft tints, thin
 * lines — GAME_WORLD.md §0 A2); dark outlines and saturated colour are for Zéro, the handles and the numbers. The ride
 * between the stages, the stage start and the parcel run are kit2d's — Ligne Express's exactly (§0 A20): nothing of
 * them is here.
 */
const INK = '#16203d';
const THIN = '#b9c3d6';

/** Zéro standing, his feet on (0, 0): the platform's robot, the poster tube across his back, a camera on his chest. */
export const zero = () => `<g class="av-zero">
    <path d="M-34 -122L30 -54" stroke="#e9a13b" stroke-width="13" stroke-linecap="round"/>
    <path d="M-34 -122L30 -54" stroke="${INK}" stroke-width="2" stroke-dasharray="1 9" stroke-linecap="round"/>
    <path d="M-9 -32v24M9 -32v24" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>
    <ellipse cx="-5" cy="-5" rx="10" ry="5.5" fill="#3b6cf6" stroke="${INK}" stroke-width="3"/>
    <ellipse cx="13" cy="-5" rx="10" ry="5.5" fill="#3b6cf6" stroke="${INK}" stroke-width="3"/>
    <g transform="translate(-30 -132)">
      <circle cx="30" cy="5" r="5" fill="#f2b84b" stroke="${INK}" stroke-width="2"/>
      <rect x="28" y="9" width="4" height="10" fill="${INK}"/>
      <rect x="6" y="18" width="48" height="34" rx="14" fill="#fff" stroke="${INK}" stroke-width="3.5"/>
      <rect x="12" y="24" width="36" height="21" rx="9" fill="${INK}"/>
      <rect class="av-eye" x="18" y="28" width="7" height="10" rx="3.5" fill="#6ff0ff"/>
      <rect class="av-eye" x="35" y="28" width="7" height="10" rx="3.5" fill="#6ff0ff"/>
      <ellipse cx="30" cy="78" rx="25" ry="24" fill="#fff" stroke="${INK}" stroke-width="3.5"/>
      <rect x="16" y="68" width="28" height="19" rx="5" fill="#3b6cf6" stroke="${INK}" stroke-width="2"/>
      <circle cx="30" cy="77.5" r="6" fill="#fff" stroke="${INK}" stroke-width="2"/>
      <path d="M6 74q-12 10 -8 26M54 74q12 10 8 26" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>
    </g>
  </g>`;

/** Zéro in a place, his feet on (x, y). */
export const zeroSvg = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})" data-av-zero>${zero()}</g>`;

/**
 * A person of the story, feet on (x, y), the name under: `shirt` and `hair` colours, `long` hair, an `apron` (the
 * stationer, the printer). Drawn at Zéro's scale (about 150 px tall).
 */
export const person = (
  x,
  y,
  { name, shirt = '#19a3a8', hair = '#4a2f22', skin = '#e7b48f', long = false, apron = null },
) =>
  `<g transform="translate(${x} ${y})" data-av-person="${name}">
    <path d="M-12 -46v40M12 -46v40" stroke="#3a4a6b" stroke-width="9" stroke-linecap="round"/>
    <ellipse cx="-12" cy="-4" rx="10" ry="5" fill="${INK}"/><ellipse cx="12" cy="-4" rx="10" ry="5" fill="${INK}"/>
    <path d="M-26 -108q26 -12 52 0l-4 64h-44z" fill="${shirt}" stroke="${INK}" stroke-width="3"/>
    ${apron ? `<path d="M-16 -98h32l2 52h-36z" fill="${apron}" stroke="${INK}" stroke-width="2"/>` : ''}
    <path d="M-26 -104q-14 24 -8 48M26 -104q14 24 8 48" fill="none" stroke="${skin}" stroke-width="7" stroke-linecap="round"/>
    <circle cx="0" cy="-128" r="20" fill="${skin}" stroke="${INK}" stroke-width="3"/>
    <path d="M-21 -130q2 -26 22 -24q22 0 20 26q-6 -14 -22 -14q-14 0 -20 12z" fill="${hair}"/>
    ${long ? `<path d="M-19 -132q-10 18 -4 34M19 -132q10 18 4 34" fill="none" stroke="${hair}" stroke-width="7" stroke-linecap="round"/>` : ''}
    <circle cx="-7" cy="-128" r="2.5" fill="${INK}"/><circle cx="7" cy="-128" r="2.5" fill="${INK}"/>
    <path d="M-6 -119q6 5 12 0" fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>
    <text x="0" y="18" text-anchor="middle" class="av-name">${name}</text>
  </g>`;

/** Zéro's face on his card (viewBox 0 0 64 64). */
export const face =
  () => `<circle cx="32" cy="7" r="5" fill="#f2b84b"/><rect x="30" y="10" width="4" height="9" fill="${INK}"/>
  <rect x="5" y="18" width="54" height="38" rx="16" fill="#fff" stroke="${INK}" stroke-width="3.5"/>
  <rect x="12" y="25" width="40" height="24" rx="10" fill="${INK}"/>
  <rect x="19" y="29" width="8" height="12" rx="4" fill="#6ff0ff"/><rect x="37" y="29" width="8" height="12" rx="4" fill="#6ff0ff"/>`;
export const faceBox = '0 0 64 64';

/**
 * The opening question's situation (kit2d draws it in its card, viewBox 0 0 400 180): the club's poster and its price
 * tag of 20 €, the rise « +20 % » this year, the opening night's « −20 % ». Nothing of the answer.
 */
export const hookBox = '0 0 400 180';
export const hook = () => `<rect width="400" height="180" rx="14" fill="#f4f1fb"/>
  <rect x="26" y="22" width="96" height="130" rx="4" fill="#fff" stroke="${THIN}" stroke-width="2"/>
  <rect x="36" y="32" width="76" height="70" fill="#dbe8fb"/><circle cx="96" cy="48" r="8" fill="#fbe3a2"/>
  <path d="M36 102V80h12V66h14v14h10V58h14v22h12v-10h14v32z" fill="#b8c8ea"/>
  <text x="74" y="124" text-anchor="middle" font-size="13" font-weight="800" fill="${INK}">Notre quartier</text>
  <g transform="translate(96 132) rotate(-8)"><rect x="-4" y="-2" width="62" height="30" rx="6" fill="#fff8e6" stroke="#f2b84b" stroke-width="2.5"/><text x="27" y="19" text-anchor="middle" font-size="17" font-weight="900" fill="${INK}">20 €</text></g>
  <path d="M150 90h22" stroke="${INK}" stroke-width="3" marker-end="url(#av-hk)"/><path d="M270 90h22" stroke="${INK}" stroke-width="3" marker-end="url(#av-hk)"/>
  <defs><marker id="av-hk" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" fill="${INK}"/></marker></defs>
  <g transform="translate(224 90)"><rect x="-46" y="-30" width="92" height="60" rx="12" fill="#e4f5ea" stroke="#1f9a59" stroke-width="2.5"/><text y="-6" text-anchor="middle" font-size="13" font-weight="700" fill="${INK}">cette année</text><text y="17" text-anchor="middle" font-size="19" font-weight="900" fill="#167a45">+20 %</text></g>
  <g transform="translate(344 90)"><rect x="-46" y="-30" width="92" height="60" rx="12" fill="#fde8ec" stroke="#e0405e" stroke-width="2.5"/><text y="-6" text-anchor="middle" font-size="13" font-weight="700" fill="${INK}">vernissage</text><text y="17" text-anchor="middle" font-size="19" font-weight="900" fill="#b8304b">−20 %</text></g>
  <text x="344" y="158" text-anchor="middle" font-size="18" font-weight="900" fill="${INK}">? €</text>`;

/** Zéro's pose in a place: he stands (he is drawn INSIDE each place's own scene, at his size). */
export const placeMode = () => '';
