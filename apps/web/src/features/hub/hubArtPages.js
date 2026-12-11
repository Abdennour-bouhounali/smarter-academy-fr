/**
 * THE DRAWINGS OF THE GAME PAGES behind « Je m'entraîne » and « Moi » (the accepted mockup,
 * docs/reports/mockups/accueil-jeu.html, screens 6 to 13): their scenes, the two stands, the games' pictures, the
 * atelier's tools, the signs of the four doors of « Moi ». PURE like `hubArt.js`: SVG strings drawn in code, the
 * colours of the lesson's title screen, classes prefixed `hb-`.
 */
import { cloud, ico, rng, skyline } from './hubArt';

const INK = '#3b6cf6';
const CREAM = '#ffffff';
const ZINK = '#16203d';
// a scene draws far past the stage (1366 x 732): the rail lies on it and a wide window shows no empty band
const X0 = -700;
const W = 2766;

export const heart = (on = true) =>
  `<svg viewBox="0 0 24 24"><path d="M12 21C4 15 2 11 2 7.6C2 4.6 4.3 2.6 7 2.6c2 0 3.6 1 5 3 1.4-2 3-3 5-3 2.7 0 5 2 5 5C22 11 20 15 12 21Z" fill="${on ? '#e86fa3' : '#fff'}" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/></svg>`;
const heartPath = heart().replace('<svg viewBox="0 0 24 24">', '').replace('</svg>', '');

export const rocket = (x, y, rot = 0, s = 1, c = '#e86fa3') =>
  `<g transform="translate(${x},${y}) rotate(${rot}) scale(${s})"><path d="M-48-8L-80 0L-48 8Z" fill="#ffd25e" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/><path d="M-40-16L-62-32L-50-4ZM-40 16L-62 32L-50 4Z" fill="${c}" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/><path d="M-46 0C-46-22 10-30 52 0C10 30-46 22-46 0Z" fill="#fff" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/><circle cx="8" cy="0" r="11" fill="#cdeeee" stroke="${INK}" stroke-width="4"/></g>`;

/** A ship of the hangar, alone in its picture. */
export const shipArt = (colour) => `<svg viewBox="-90 -40 160 80">${rocket(0, 0, 0, 1, colour)}</svg>`;

/* ---------- pictures (viewBox 100) and door signs (viewBox 60) ---------- */
const P = {
  num: `<rect width="100" height="100" fill="#e6e3fd"/><rect x="14" y="30" width="34" height="42" rx="8" fill="#fff" stroke="${INK}" stroke-width="4"/><rect x="52" y="30" width="34" height="42" rx="8" fill="#ffd25e" stroke="${INK}" stroke-width="4"/><text x="31" y="62" text-anchor="middle" font-size="30" font-weight="700" fill="${ZINK}">7</text><text x="69" y="62" text-anchor="middle" font-size="30" font-weight="700" fill="${ZINK}">2</text>`,
  graph: `<rect width="100" height="100" fill="#dde5fb"/><path d="M22 14V80H88" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"/><path d="M22 70C40 66 46 30 60 30S76 52 88 22" fill="none" stroke="#e86fa3" stroke-width="6" stroke-linecap="round"/><circle cx="60" cy="30" r="6" fill="#ffd25e" stroke="${INK}" stroke-width="3"/>`,
  trig: `<rect width="100" height="100" fill="#fbeed2"/><path d="M16 78H84V24Z" fill="#fff" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/><path d="M72 78V66H84" fill="none" stroke="${INK}" stroke-width="3.5"/><path d="M42 78A26 26 0 0 0 37 62" fill="none" stroke="#e86fa3" stroke-width="5" stroke-linecap="round"/>`,
  compass: `<rect width="100" height="100" fill="#dff5e6"/><circle cx="50" cy="62" r="26" fill="none" stroke="#19a3a8" stroke-width="5" stroke-dasharray="7 6"/><path d="M50 14L32 82M50 14L68 82" stroke="${INK}" stroke-width="5" stroke-linecap="round"/><circle cx="50" cy="16" r="7" fill="#ffd25e" stroke="${INK}" stroke-width="3.5"/>`,
  die: `<rect width="100" height="100" fill="#fde4ee"/><rect x="22" y="22" width="56" height="56" rx="12" fill="#fff" stroke="${INK}" stroke-width="4" transform="rotate(-8 50 50)"/><g fill="${INK}"><circle cx="38" cy="38" r="5"/><circle cx="62" cy="38" r="5"/><circle cx="50" cy="50" r="5"/><circle cx="38" cy="62" r="5"/><circle cx="62" cy="62" r="5"/></g>`,
  board: `<rect width="100" height="100" fill="#e6e3fd"/><rect x="16" y="22" width="68" height="46" rx="6" fill="#fff" stroke="${INK}" stroke-width="4"/><path d="M28 56l12-16 10 10 8-12 12 18" fill="none" stroke="#e86fa3" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><path d="M40 68l-8 16M60 68l8 16" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>`,
  tool: `<rect width="100" height="100" fill="#eef2ff"/><path d="M28 74L66 36" stroke="${INK}" stroke-width="9" stroke-linecap="round"/><circle cx="70" cy="32" r="14" fill="#ffd25e" stroke="${INK}" stroke-width="4"/><circle cx="26" cy="76" r="7" fill="#fff" stroke="${INK}" stroke-width="4"/>`,
};
const SIGN = {
  chart: `<svg viewBox="0 0 60 60"><path d="M8 54H54" stroke="${INK}" stroke-width="4" stroke-linecap="round"/><rect x="13" y="34" width="10" height="18" rx="2" fill="${CREAM}" stroke="${INK}" stroke-width="3.5"/><rect x="26" y="22" width="10" height="30" rx="2" fill="${CREAM}" stroke="${INK}" stroke-width="3.5"/><rect x="39" y="8" width="10" height="44" rx="2" fill="${CREAM}" stroke="${INK}" stroke-width="3.5"/></svg>`,
  book: `<svg viewBox="0 0 60 60"><rect x="13" y="6" width="38" height="48" rx="5" fill="${CREAM}" stroke="${INK}" stroke-width="4"/><path d="M27 20H43M27 29H43M27 38H37" stroke="${INK}" stroke-width="3.5" stroke-linecap="round"/><path d="M8 16h10M8 30h10M8 44h10" stroke="${INK}" stroke-width="4.5" stroke-linecap="round"/></svg>`,
  school: `<svg viewBox="0 0 60 60"><path d="M8 54V28L30 10L52 28V54Z" fill="${CREAM}" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/><rect x="24" y="38" width="12" height="16" fill="#ffd25e" stroke="${INK}" stroke-width="3.5"/><circle cx="30" cy="26" r="5" fill="none" stroke="${INK}" stroke-width="3.5"/></svg>`,
  idc: `<svg viewBox="0 0 60 60"><rect x="6" y="12" width="48" height="36" rx="6" fill="${CREAM}" stroke="${INK}" stroke-width="4"/><circle cx="21" cy="26" r="6" fill="#ffd25e" stroke="${INK}" stroke-width="3"/><path d="M12 42q9-11 18 0" fill="none" stroke="${INK}" stroke-width="3.5"/><path d="M36 24H48M36 32H48M36 40H44" stroke="${INK}" stroke-width="3.5" stroke-linecap="round"/></svg>`,
};

/** A picture of these pages (viewBox 100); a name they do not own is asked of the hub's (`hubArt › ico`). */
export const pageIco = (k) => (P[k] ? `<svg viewBox="0 0 100 100">${P[k]}</svg>` : ico(k));
/** The sign of one of the four doors of « Moi » (viewBox 60). */
export const pageSign = (k) => SIGN[k];

/* ---------- scenes ---------- */
const sky = (g) => `<rect x="${X0}" y="-600" width="${W}" height="1932" fill="url(#${g})"/>`;
const defs = `<defs><linearGradient id="hb-g-psky" x1="0" y1="0" x2="0" y2="1"><stop offset=".31" stop-color="#cfd9ff"/><stop offset=".5" stop-color="#ffe3d3"/><stop offset=".58" stop-color="#fff1e0"/></linearGradient><linearGradient id="hb-g-pspace" x1="0" y1="0" x2="0" y2="1"><stop offset=".31" stop-color="#cfd9ff"/><stop offset=".52" stop-color="#e6e3fd"/><stop offset=".69" stop-color="#ffe3d3"/></linearGradient><linearGradient id="hb-g-pdusk" x1="0" y1="0" x2="0" y2="1"><stop offset=".31" stop-color="#cfd9ff"/><stop offset=".545" stop-color="#ffe3d3"/><stop offset=".69" stop-color="#fff1e0"/></linearGradient></defs>`;

/** A meadow under the lesson's sky: « Je m'entraîne ». */
export function meadowScene(sunX = 1150, sunY = 150) {
  const tree = (x, y, s) =>
    `<g transform="translate(${x},${y}) scale(${s})"><rect x="-4" y="-6" width="8" height="26" fill="#c9a58a"/><circle cy="-22" r="24" fill="#6fcf97"/><circle cx="-8" cy="-28" r="9" fill="#8fdcb0"/></g>`;
  return `${defs}${sky('hb-g-psky')}<circle cx="${sunX}" cy="${sunY}" r="96" fill="#fff3c4" opacity=".55"/><circle cx="${sunX}" cy="${sunY}" r="62" fill="#fff3c4" stroke="#fff" stroke-width="7"/>
  <g class="hb-drift">${cloud(330, 110, 1.1)}${cloud(900, 170, 0.8, 0.9)}</g><g class="hb-drift hb-b">${cloud(640, 70, 0.7, 0.9)}</g>
  <path d="M${X0} 470H-120Q120 380 360 440T760 420T1100 434T1400 400H${X0 + W}V1332H${X0}Z" fill="#d8f0e1"/>
  <path d="M${X0} 540H-120Q200 450 480 506T940 486T1400 476H${X0 + W}V1332H${X0}Z" fill="#c4e9d2"/>${tree(-40, 530, 1.1)}${tree(934, 484, 0.7)}${tree(1336, 470, 1)}
  <path d="M${X0} 640H-120Q300 580 660 620T1400 596H${X0 + W}V1332H${X0}Z" fill="#addfc0"/>`;
}

/** Pale space, two planets: « Espace jeux ». */
export function spaceScene() {
  const r = rng(41);
  let stars = '';
  for (let k = 0; k < 110; k += 1) {
    const x = -300 + r() * 1966;
    const y = -40 + r() * 812;
    stars += `<circle ${k % 4 ? '' : 'class="hb-bulb"'} cx="${x | 0}" cy="${y | 0}" r="${(1.5 + r() * 3).toFixed(1)}" fill="#fff" opacity="${(0.5 + r() * 0.5).toFixed(2)}"/>`;
  }
  return `${defs}${sky('hb-g-pspace')}${stars}<g class="hb-drift"><circle cx="1230" cy="690" r="150" fill="#dfe6ff"/><ellipse cx="1230" cy="690" rx="236" ry="44" fill="none" stroke="#fff" stroke-width="10" opacity=".8" transform="rotate(-14 1230 690)"/></g>
   <circle cx="-10" cy="690" r="110" fill="#ffe3d3"/><circle cx="-30" cy="650" r="24" fill="#ffd0bd"/><circle cx="40" cy="716" r="15" fill="#ffd0bd"/><circle cx="780" cy="20" r="40" fill="#e6e3fd"/>`;
}

/** A room with its floor, and a window on the town when `win` (its left edge) is given: « Moi » and its pages. */
export function roomScene(win = 0) {
  let planks = '';
  for (let x = X0; x < X0 + W; x += 170) planks += `<path d="M${x} 640L${x - 40} 790" stroke="#e3d2bd" stroke-width="3"/>`;
  const window = win
    ? `<g transform="translate(${win},110)"><rect x="-8" y="-8" width="276" height="216" rx="16" fill="#c3c9ea"/><rect width="260" height="200" rx="10" fill="#dfe6ff"/><g transform="translate(0,200) scale(.5) translate(0,-400)" opacity=".9">${skyline(520, 400, 60, 200, 5, '#c3cdf0', '#fff7d6')}</g><path d="M130 0V200M0 100H260" stroke="#c3c9ea" stroke-width="8"/></g>`
    : '';
  return `${defs}${sky('hb-g-pdusk')}${window}<rect x="${X0}" y="640" width="${W}" height="692" fill="#f3e6d6"/>${planks}<rect x="${X0}" y="630" width="${W}" height="12" fill="#c3c9ea"/>`;
}

/** A wall of dots over a workbench: « L'atelier ». */
export function workshopScene() {
  let dots = '';
  for (let y = 70; y < 620; y += 38) for (let x = -330; x < 1700; x += 38) dots += `<circle cx="${x}" cy="${y}" r="3" fill="#d5dcf5"/>`;
  return `${defs}${sky('hb-g-pdusk')}${dots}<rect x="${X0}" y="640" width="${W}" height="692" fill="#e9d2b4"/><rect x="${X0}" y="628" width="${W}" height="14" fill="#c9a58a"/>`;
}

/* ---------- « Je m'entraîne »: the stands ---------- */
export function standArt(kind) {
  if (kind === 'games') {
    const r = rng(9);
    let st = '';
    for (let k = 0; k < 26; k += 1) st += `<circle cx="${(r() * 430) | 0}" cy="${(r() * 250) | 0}" r="${(1.5 + r() * 2.5).toFixed(1)}" fill="#fff" opacity=".85"/>`;
    return `<rect width="430" height="250" fill="#dfe0fd"/>${st}
   <circle cx="96" cy="176" r="58" fill="#ffd25e" stroke="${INK}" stroke-width="5"/><ellipse cx="96" cy="176" rx="96" ry="20" fill="none" stroke="${INK}" stroke-width="5" transform="rotate(-16 96 176)"/><path d="M52 150q30-22 62-12" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/>
   <circle cx="352" cy="66" r="30" fill="#ff8fb1" stroke="${INK}" stroke-width="5"/><circle cx="342" cy="58" r="8" fill="#fde4ee"/>
   <path d="M150 206Q230 190 262 138" fill="none" stroke="#fff" stroke-width="5" stroke-dasharray="4 13" stroke-linecap="round"/>${rocket(282, 116, -40, 1.15)}
   <g transform="translate(356,170)">${[0, 1, 2].map((k) => `<g transform="translate(${k * 26 - 26},${(k % 2) * -8}) scale(1.1)">${heartPath}</g>`).join('')}</g>`;
  }
  if (kind === 'atelier') {
    let dots = '';
    for (let y = 24; y < 150; y += 26) for (let x = 24; x < 420; x += 26) dots += `<circle cx="${x}" cy="${y}" r="2.6" fill="#c3cdf0"/>`;
    return `<rect width="430" height="250" fill="#eef2ff"/>${dots}
   <path d="M60 40V150H170Z" fill="#fff3c4" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/><path d="M82 96V128H114Z" fill="#eef2ff" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
   <path d="M230 36L206 150M230 36L254 150" stroke="${INK}" stroke-width="6" stroke-linecap="round"/><circle cx="230" cy="38" r="9" fill="#e86fa3" stroke="${INK}" stroke-width="4"/>
   <path d="M300 130A56 56 0 0 1 412 130Z" fill="#cdeeee" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/><path d="M356 130V112M322 130l8-10M390 130l-8-10" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>
   <rect y="186" width="430" height="64" fill="#e9c9a4"/><rect y="180" width="430" height="12" fill="#c9a58a"/>
   <rect x="36" y="156" width="250" height="24" rx="5" fill="#ffd25e" stroke="${INK}" stroke-width="4"/><path d="M60 156v10M84 156v14M108 156v10M132 156v14M156 156v10M180 156v14M204 156v10M228 156v14M252 156v10" stroke="${INK}" stroke-width="3.5"/>
   <path d="M330 146l28-14 28 14v32l-28 14-28-14z" fill="#fff" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/><path d="M330 146l28 14 28-14M358 160v32" fill="none" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>`;
  }
  if (kind === 'challenge')
    return `<rect width="182" height="118" fill="#fbeed2"/><circle cx="91" cy="62" r="34" fill="#fff" stroke="${INK}" stroke-width="4"/><path d="M91 40V62L106 72" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>`;
  return `<rect width="182" height="118" fill="#e6e3fd"/><text x="91" y="86" text-anchor="middle" font-size="76" font-weight="700" fill="#fff" stroke="${INK}" stroke-width="4">?</text>`;
}

/* ---------- « Espace jeux »: one picture per game (viewBox 276 x 106), by the game's id ---------- */
const T = (x, y, t, s = 22) => `<text x="${x}" y="${y}" text-anchor="middle" font-size="${s}" font-weight="700" fill="${ZINK}">${t}</text>`;
const rock = (x, y, r) =>
  `<path d="M${x - r} ${y}q${r * 0.1}-${r * 0.9} ${r}-${r}q${r * 0.9} ${r * 0.1} ${r} ${r}q-${r * 0.1} ${r * 0.9}-${r} ${r}q-${r * 0.9}-${r * 0.1}-${r}-${r}Z" fill="#c3cdf0" stroke="${INK}" stroke-width="3.5"/>`;
const GAME = {
  orbit: () => `<rect width="276" height="106" fill="#dfe6ff"/><ellipse cx="120" cy="56" rx="62" ry="34" fill="none" stroke="#fff" stroke-width="4" stroke-dasharray="6 8"/><ellipse cx="120" cy="56" rx="104" ry="48" fill="none" stroke="#fff" stroke-width="4" stroke-dasharray="6 8"/><circle cx="120" cy="56" r="20" fill="#ffd25e" stroke="${INK}" stroke-width="4"/>${rocket(204, 28, 24, 0.42)}${rock(40, 72, 11)}<path d="M236 76l4 9 9 1-7 6 2 9-8-5-8 5 2-9-7-6 9-1z" fill="#ffd25e" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>`,
  defense: () => `<rect width="276" height="106" fill="#dff5e6"/><circle cx="138" cy="176" r="110" fill="#9ad5b0" stroke="${INK}" stroke-width="4"/>${[[84, 84, -28], [138, 66, 0], [192, 84, 28]].map(([x, y, a]) => `<g transform="translate(${x},${y}) rotate(${a})"><rect x="-4" y="-24" width="8" height="20" fill="${INK}"/><rect x="-13" y="-8" width="26" height="16" rx="5" fill="#fff" stroke="${INK}" stroke-width="3.5"/></g>`).join('')}<g fill="#e86fa3" stroke="${INK}" stroke-width="3" stroke-linejoin="round"><path d="M40 14l12 20H28z"/><path d="M138 8l12 20h-24z"/><path d="M232 18l12 20h-24z"/></g><path d="M138 40V30M92 58L58 36" stroke="#ffd25e" stroke-width="4" stroke-linecap="round" stroke-dasharray="6 6"/>`,
  explorer: () => `<rect width="276" height="106" fill="#fbeed2"/><g stroke="${INK}" stroke-width="3.5"><rect x="14" y="76" width="70" height="16" rx="8" fill="#9ad5b0"/><rect x="108" y="56" width="62" height="16" rx="8" fill="#9ad5b0"/><rect x="196" y="72" width="70" height="16" rx="8" fill="#9ad5b0"/></g><g fill="#19a3a8" stroke="${INK}" stroke-width="3" stroke-linejoin="round"><path d="M130 30l10 10-10 10-10-10z"/><path d="M160 24l8 8-8 8-8-8z"/></g><circle cx="46" cy="54" r="12" fill="#fff" stroke="${INK}" stroke-width="3.5"/><rect x="38" y="64" width="16" height="13" rx="5" fill="#e86fa3" stroke="${INK}" stroke-width="3"/><path d="M58 46Q84 20 112 46" fill="none" stroke="${INK}" stroke-width="3" stroke-dasharray="3 7" stroke-linecap="round"/>${rocket(232, 48, -90, 0.36)}`,
  sniper: () => `<rect width="276" height="106" fill="#e6e3fd"/>${rock(50, 40, 27)}${rock(140, 34, 27)}${rock(226, 44, 27)}${T(50, 47, '3 × 4', 17)}${T(140, 41, '15 − 3', 17)}${T(226, 51, '2 × 5', 17)}<circle cx="50" cy="40" r="34" fill="none" stroke="#e86fa3" stroke-width="3.5" stroke-dasharray="8 6"/><rect x="92" y="76" width="92" height="26" rx="13" fill="#ffd25e" stroke="${INK}" stroke-width="3.5"/>${T(138, 95, 'cible : 12', 16)}`,
  odd: () => `<rect width="276" height="106" fill="#f6e3ec"/><circle cx="218" cy="30" r="16" fill="#ffd9a8"/><path d="M0 46h26V28h22v18h16V20h24v26h100V30h22v16h18V24h24v22h24v8H0Z" fill="#e8dcf3"/><rect y="52" width="276" height="54" fill="#f3e4d6"/><path d="M124 52L20 106M134 52L92 106M142 52L184 106M152 52L256 106" stroke="${INK}" stroke-width="3.5"/><path d="M118 55L38 100h34l50-45Z" fill="${INK}"/><path d="M56 88h20v-7H66ZM76 75h16v-6H84Z" fill="#cfe0ff"/>${[[166, 66, 4], [174, 78, 5], [184, 94, 6]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#ffd25e" stroke="${INK}" stroke-width="2.5"/>`).join('')}<ellipse cx="138" cy="102" rx="14" ry="3.5" fill="${ZINK}" opacity=".15"/><rect x="130" y="84" width="6" height="16" rx="3" fill="${ZINK}"/><rect x="140" y="82" width="6" height="13" rx="3" fill="${ZINK}" transform="rotate(-18 143 88)"/><rect x="126" y="62" width="24" height="25" rx="9" fill="#fff" stroke="${INK}" stroke-width="3.5"/><circle cx="138" cy="54" r="10" fill="#fff" stroke="${INK}" stroke-width="3.5"/><path d="M138 44v-5" stroke="${INK}" stroke-width="3"/><circle cx="138" cy="37" r="3" fill="#f2b84b"/>`,
  mental: () => `<rect width="276" height="106" fill="#cdeeee"/><path d="M0 40h276M0 73h276" stroke="#fff" stroke-width="3" stroke-dasharray="10 12"/><path d="M8 56h44M70 90h30M20 24h24" stroke="#fff" stroke-width="4" stroke-linecap="round"/><rect x="8" y="6" width="112" height="28" rx="10" fill="#fff" stroke="${INK}" stroke-width="3.5"/>${T(64, 27, '47 + 38', 18)}${rocket(96, 58, 0, 0.36)}${[['75', 18], ['85', 51], ['95', 84]].map(([t, y]) => `<rect x="196" y="${y - 12}" width="62" height="26" rx="10" fill="${t === '85' ? '#ffd25e' : '#fff'}" stroke="${INK}" stroke-width="3.5"/>${T(227, y + 8, t, 17)}`).join('')}`,
};
/** The picture of a game, or a plain sky for a game these pages do not know yet. */
export const gameArt = (id) => (GAME[id] ? GAME[id]() : `<rect width="276" height="106" fill="#dfe6ff"/>${rocket(150, 56, -12, 0.6)}`);

/** The whiteboard's own picture (viewBox 290 x 118). */
export const whiteboardArt = () => `<rect width="290" height="118" fill="#fff"/><path d="M22 96L84 96L84 34Z" fill="#dfe6ff" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/><path d="M72 96V84H84" fill="none" stroke="${INK}" stroke-width="3"/>
   <path d="M112 100V22M106 92H196" stroke="${ZINK}" stroke-width="2.5"/><path d="M112 92L190 34" stroke="#e86fa3" stroke-width="4.5" stroke-linecap="round"/>
   <text x="206" y="50" font-size="22" font-weight="700" fill="${ZINK}">y = 2x</text><path d="M206 66q18 10 36 0t36 0" fill="none" stroke="#19a3a8" stroke-width="4" stroke-linecap="round"/><circle cx="244" cy="92" r="9" fill="#ffd25e" stroke="${INK}" stroke-width="3"/>`;

/** The pennant of a class (viewBox 150 x 118): its name on the flag. */
export const pennantArt = (name) =>
  `<svg class="hb-penn" viewBox="0 0 150 118"><path d="M14 112V8" stroke="${INK}" stroke-width="7" stroke-linecap="round"/><path d="M14 12H140L118 44L140 76H14Z" fill="#19a3a8" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/><text x="68" y="57" text-anchor="middle" font-size="${name.length > 5 ? 22 : 34}" font-weight="700" fill="#fff">${name.replace(/[<&>]/g, '')}</text></svg>`;
