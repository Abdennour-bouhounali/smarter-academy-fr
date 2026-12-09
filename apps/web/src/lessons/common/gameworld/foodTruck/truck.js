/**
 * « Le food-truck de Léa » — the world's DRAWINGS (inline SVG strings, PURE: no DOM). PALE decor (GAME_WORLD.md §0 A2):
 * soft tints and thin lines for the square, the truck, the bench; dark ink and the brand blue for Zéro, the people's
 * outlines, the till and the pieces he handles. Zéro wears Léa's apron: he works INSIDE the truck, standing behind the
 * counter at his standing size (owner, 2026-12-04: never tiny inside a vehicle). One viewBox for every place: W × H.
 */
export const W = 960;
export const H = 712; // kit2d’s scene box is 960 × 712 (`.k2-scene`)
export const INK = '#16203d';
export const BLUE = '#3b6cf6';
const TEAL = '#19a3a8';
export const AMBER = '#f2b84b';
/** The pavement's top: every person's feet. */
export const FLOOR = 640;

const leg = (x) => `<path d="M${x} -40v34" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>
  <ellipse cx="${x}" cy="-4" rx="9" ry="5" fill="${INK}"/>`;

/** Zéro, feet on (x, y), 150 px at scale 1; `apron`: Léa's yellow apron over his blue chest. */
export const zeroSvg = (x, y, s = 1, { apron = true } = {}) =>
  `<g transform="translate(${x} ${y}) scale(${s})" data-ft-zero><g class="ft-zero">${leg(-9)}${leg(9)}
    <g transform="translate(-30 -132)">
      <circle cx="30" cy="5" r="5" fill="${AMBER}" stroke="${INK}" stroke-width="2"/><rect x="28" y="9" width="4" height="10" fill="${INK}"/>
      <rect x="6" y="18" width="48" height="34" rx="14" fill="#fff" stroke="${INK}" stroke-width="3.5"/>
      <rect x="12" y="24" width="36" height="21" rx="9" fill="${INK}"/>
      <rect class="ft-eye" x="18" y="28" width="7" height="10" rx="3.5" fill="#6ff0ff"/><rect class="ft-eye" x="35" y="28" width="7" height="10" rx="3.5" fill="#6ff0ff"/>
      <ellipse cx="30" cy="78" rx="25" ry="24" fill="#fff" stroke="${INK}" stroke-width="3.5"/>
      ${
        apron
          ? `<path d="M14 62h32l4 34q-20 10 -40 0z" fill="#ffd66e" stroke="${INK}" stroke-width="2.5"/><path d="M22 76h16" stroke="${INK}" stroke-width="2"/>`
          : `<rect x="17" y="66" width="26" height="22" rx="5" fill="${BLUE}" stroke="${INK}" stroke-width="2"/>`
      }
      <path d="M6 74q-12 10 -8 26M54 74q12 10 8 26" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>
    </g></g></g>`;

/** A person of the story, feet on (x, y): `shirt`, `hair`, `skin`; the name under (`s`: 150 px at 1). */
export const personSvg = (
  x,
  y,
  { name = '', shirt = TEAL, hair = '#4a2f22', skin = '#e7b48f', cap = '', s = 0.8, key = name, apron = false } = {},
) =>
  `<g transform="translate(${x} ${y})" data-ft-person="${key}"><g transform="scale(${s})">
    <path d="M-12 -46v40M12 -46v40" stroke="#3a4a6b" stroke-width="9" stroke-linecap="round"/>
    <ellipse cx="-12" cy="-4" rx="10" ry="5" fill="${INK}"/><ellipse cx="12" cy="-4" rx="10" ry="5" fill="${INK}"/>
    <path d="M-26 -108q26 -12 52 0l-4 64h-44z" fill="${shirt}" stroke="${INK}" stroke-width="3"/>
    ${apron ? `<path d="M-16 -96h32l2 50h-36z" fill="#ffd66e" stroke="${INK}" stroke-width="2.5"/>` : ''}
    <path d="M-26 -104q-14 24 -8 48M26 -104q14 24 8 48" fill="none" stroke="${skin}" stroke-width="7" stroke-linecap="round"/>
    <circle cx="0" cy="-128" r="20" fill="${skin}" stroke="${INK}" stroke-width="3"/>
    <path d="M-21 -130q2 -26 22 -24q22 0 20 26q-6 -14 -22 -14q-14 0 -20 12z" fill="${hair}"/>
    ${cap ? `<path d="M-22 -140q22 -22 44 0l8 4h-58z" fill="${cap}" stroke="${INK}" stroke-width="2.5"/>` : ''}
    <circle cx="-7" cy="-128" r="2.5" fill="${INK}"/><circle cx="7" cy="-128" r="2.5" fill="${INK}"/>
    <path d="M-6 -119q6 5 12 0" fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round"/></g>
    ${name ? `<text x="0" y="22" text-anchor="middle" class="ft-name">${name}</text>` : ''}
  </g>`;

/** The square at evening: a pale sky, a garland, the plane trees' crowns, the pavement; `night` for closing time. */
export const squareSvg = ({ night = false } = {}) => {
  const sky = night ? '#eceafa' : '#f3f6fc';
  const lights = Array.from(
    { length: 14 },
    (_, i) =>
      `<circle cx="${40 + i * 68}" cy="${(46 + 10 * Math.sin(i * 0.9)).toFixed(1)}" r="6" fill="#ffe7a3" stroke="#e8c76a"/>`,
  ).join('');
  return `<rect width="${W}" height="${H}" fill="${sky}"/>
    <path d="M0 40q240 30 480 8t480 6" fill="none" stroke="#d9d4c4" stroke-width="2"/>${lights}
    <g fill="#e3efe3" stroke="#cfe0cf" stroke-width="2"><circle cx="760" cy="150" r="70"/><circle cx="850" cy="130" r="60"/><circle cx="920" cy="170" r="54"/></g>
    <path d="M790 210v80M870 190v100" stroke="#d9cfbf" stroke-width="10"/>
    <rect y="${FLOOR}" width="${W}" height="${H - FLOOR}" fill="#ecebe3"/>
    <path d="M0 ${FLOOR}H${W}" stroke="#d3d0c2" stroke-width="2"/>
    ${Array.from({ length: 12 }, (_, i) => `<path d="M${i * 90} ${FLOOR + 8}l-30 ${H - FLOOR}" stroke="#dedbcf" stroke-width="2"/>`).join('')}`;
};

/**
 * The food-truck, seen from the side: its body from x0 to x1, its serving window (wx0..wx1, from the awning to the
 * counter at `counter`); the inside of the window is pale, so what stands in it reads. Zéro and Léa are drawn by the place.
 */
export const truckSvg = ({ x0 = 20, x1 = 640, top = 150, wx0 = 250, wx1 = 620, counter = 400 } = {}) => {
  const stripes = Array.from(
    { length: Math.ceil((wx1 - wx0 + 40) / 40) },
    (_, i) =>
      `<path d="M${wx0 - 20 + i * 40} ${top + 20}h40l-6 34h-40z" fill="${i % 2 ? '#fff' : '#ffd9c2'}" stroke="#e6b9a0"/>`,
  ).join('');
  return `<g data-ft-truck>
    <rect x="${x0}" y="${top}" width="${x1 - x0}" height="${FLOOR - top - 40}" rx="26" fill="#fdf3e6" stroke="#e4cfb4" stroke-width="3"/>
    <rect x="${wx0}" y="${top + 54}" width="${wx1 - wx0}" height="${counter - top - 54}" rx="8" fill="#fffaf1" stroke="#e4cfb4" stroke-width="2"/>
    ${stripes}
    <rect x="${wx0 - 12}" y="${counter}" width="${wx1 - wx0 + 24}" height="16" rx="5" fill="#e9d6bb" stroke="#d3bb98" stroke-width="2"/>
    <circle cx="${x0 + 90}" cy="${FLOOR - 30}" r="34" fill="#dcd8cc" stroke="#c4bfb0" stroke-width="3"/><circle cx="${x0 + 90}" cy="${FLOOR - 30}" r="12" fill="#f2efe6"/>
    <circle cx="${x1 - 90}" cy="${FLOOR - 30}" r="34" fill="#dcd8cc" stroke="#c4bfb0" stroke-width="3"/><circle cx="${x1 - 90}" cy="${FLOOR - 30}" r="12" fill="#f2efe6"/>
    <text x="${(wx0 + wx1) / 2}" y="${top + 16}" text-anchor="middle" class="ft-sign">LES WRAPS DE LÉA</text>
  </g>`;
};

/**
 * THE TILL — a machine with a slot (where a ticket goes in), TWO POSTS (each holds one step of the programme) and a
 * screen (where the price comes out), left to right: the order of the programme IS the order of the posts.
 * TILL_AT: the posts' and the slot's centres.
 */
export const TILL_AT = {
  x: 250,
  y: 428,
  w: 390,
  h: 100,
  slot: [288, 478],
  posts: [
    [392, 478],
    [494, 478],
  ],
  screen: [592, 478],
};
export const tillSvg = (T = TILL_AT, { glow = -1 } = {}) => {
  const { x, y, w, h, slot, posts, screen } = T;
  return `<g data-ft-till>
  <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="16" fill="#fff" stroke="${BLUE}" stroke-width="3.5"/>
  <path d="M${slot[0] + 28} ${slot[1]}H${posts[0][0] - 42}M${posts[0][0] + 42} ${slot[1]}H${posts[1][0] - 42}M${posts[1][0] + 42} ${slot[1]}H${screen[0] - 38}" stroke="${BLUE}" stroke-width="3" stroke-dasharray="5 6"/>
  <rect x="${slot[0] - 26}" y="${slot[1] - 34}" width="52" height="68" rx="10" fill="#eef3ff" stroke="${BLUE}" stroke-width="2.5" data-ft-slot/>
  <rect x="${slot[0] - 16}" y="${slot[1] - 4}" width="32" height="8" rx="4" fill="${INK}"/>
  ${posts
    .map(
      ([px, py], i) =>
        `<rect x="${px - 42}" y="${py - 30}" width="84" height="60" rx="12" fill="${glow === i ? '#fff3cf' : '#f6f8ff'}" stroke="${BLUE}" stroke-width="2.5" stroke-dasharray="${glow === i ? '0' : '6 5'}" data-ft-post="${i}"/>`,
    )
    .join('')}
  <rect x="${screen[0] - 38}" y="${screen[1] - 30}" width="76" height="60" rx="8" fill="#fff8e6" stroke="${AMBER}" stroke-width="3" data-ft-screen/>
  <text x="${slot[0]}" y="${y + h + 22}" text-anchor="middle" class="ft-small">fente</text>
  ${posts.map(([px], i) => `<text x="${px}" y="${y + h + 22}" text-anchor="middle" class="ft-small">poste ${i + 1}</text>`).join('')}
  <text x="${screen[0]}" y="${y + h + 22}" text-anchor="middle" class="ft-small">prix</text>
</g>`;
};

/** A step tile of the programme (« × 4 », « + 3 »), centred on (x, y): 84 × 46. */
export const tileSvg = (x, y, label, { id = '', cls = '' } = {}) =>
  `<g transform="translate(${x} ${y})" class="ft-tile ${cls}" ${id ? `data-ft-piece="${id}"` : ''}>
    <rect x="-40" y="-23" width="80" height="46" rx="10" fill="#fff" stroke="${BLUE}" stroke-width="3"/>
    <text x="0" y="9" text-anchor="middle" class="ft-tile__text">${label}</text></g>`;

/** A ticket (a strip of paper) centred on (x, y): `lines` its text lines. */
export const ticketSvg = (x, y, lines, { id = '', cls = '', w = 112, h = 74 } = {}) => {
  const teeth = Math.floor(w / 10);
  let zig = '';
  for (let i = 0; i < teeth; i += 1) zig += `l${-(w / teeth) / 2} ${i % 2 ? -7 : 7}l${-(w / teeth) / 2} 0`;
  return `<g transform="translate(${x} ${y})" class="ft-ticket ${cls}" ${id ? `data-ft-piece="${id}"` : ''}>
    <path d="M${-w / 2} ${-h / 2}h${w}v${h}${zig}z" fill="#fffdf6" stroke="#cdbf9b" stroke-width="2.5"/>
    ${lines.map((l, i) => `<text x="0" y="${-h / 2 + 24 + i * 24}" text-anchor="middle" class="ft-ticket__text${i === 0 ? ' is-head' : ''}">${l}</text>`).join('')}
  </g>`;
};

/** A number chip (a copy he carries), centred on (x, y). */
export const chipSvg = (x, y, label, { id = '', cls = '' } = {}) =>
  `<g transform="translate(${x} ${y})" class="ft-chip ${cls}" ${id ? `data-ft-piece="${id}"` : ''}>
    <rect x="-34" y="-22" width="68" height="44" rx="22" fill="#fff" stroke="${BLUE}" stroke-width="3"/>
    <text x="0" y="8" text-anchor="middle" class="ft-chip__text">${label}</text></g>`;

/** A word tag (« l’image », « un antécédent »), centred on (x, y). */
export const tagSvg = (x, y, label, { id = '', cls = '', w = 170 } = {}) =>
  `<g transform="translate(${x} ${y})" class="ft-tag ${cls}" ${id ? `data-ft-piece="${id}"` : ''}>
    <path d="M${-w / 2 + 14} -22h${w - 14}v44h${-(w - 14)}l-14 -22z" fill="#fff8e6" stroke="${AMBER}" stroke-width="3"/>
    <circle cx="${-w / 2 + 16}" cy="0" r="4" fill="${AMBER}"/>
    <text x="8" y="7" text-anchor="middle" class="ft-tag__text">${label}</text></g>`;

/** The bin by the truck, centred on (x, y). */
export const binSvg = (x, y) => `<g transform="translate(${x} ${y})" data-ft-bin>
  <path d="M-40 -46h80l-8 92h-64z" fill="#f2f5f9" stroke="#8a97b0" stroke-width="3"/>
  <rect x="-48" y="-58" width="96" height="14" rx="6" fill="#e3e8f0" stroke="#8a97b0" stroke-width="3"/>
  <path d="M-16 -30v60M0 -30v60M16 -30v60" stroke="#c2cad8" stroke-width="3"/></g>`;
