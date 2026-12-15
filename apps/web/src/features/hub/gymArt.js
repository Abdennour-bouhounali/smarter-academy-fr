/**
 * « LA SALLE DE SPORT DU CERVEAU » (owner, 2026-12-15: a fitness room where « each machine represents a space », the gym
 * « of the brain of Zéro »): the drawings of « Je m'entraîne ». A treadmill before a game (« Espace jeux »), a rack
 * whose discs are maths tools and whose bar draws a curve (« L'atelier »), a climbing wall where a route is looked for
 * (« Le labo des énigmes »), and on the wall Zéro's head of glass: each machine lights its part of his brain. No real
 * gym's name, logo or colours. The four calm looks take pieces away, each more than the one before (owner, 2026-12-15:
 * « make the design simpler progressively »): `hb-s1` leaves at « Adouci », `hb-s2` at « Doux », `hb-s3` at « Encre »,
 * `hb-s4` at « Verre clair » (scripts/brand/build-hub-themes.mjs › SIMPLER). PURE: SVG strings; what moves is moved by `hubPages.css` (§6).
 */
import { zeroWalker } from '../madar/art/zero';
import { rng, skyline } from './hubArt';
import { rocket } from './hubArtPages';

const INK = '#3b6cf6';
const S = `stroke="${INK}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"`;

/** A machine's box on the stage: 380 wide, its ground 310 under its top. Zéro's feet when he trains on it. */
export const GYM = {
  games: { left: 50, top: 250, feet: [200, 518] },
  atelier: { left: 493, top: 250, feet: [681, 546] },
  riddles: { left: 936, top: 250, feet: [1050, 480] },
};

/* ------------------------------------------------------------------ the room */

const dumbbell = (x, y, c, s = 1) =>
  `<g transform="translate(${x},${y}) scale(${s})"><path d="M-20 0H20" stroke="${INK}" stroke-width="9"/><rect x="-34" y="-15" width="16" height="30" rx="5" fill="${c}" ${S}/><rect x="18" y="-15" width="16" height="30" rx="5" fill="${c}" ${S}/></g>`;
const kettlebell = (x, y, c, text) =>
  `<g transform="translate(${x},${y})"><path d="M-13-32C-20-60 20-60 13-32" fill="none" stroke="${INK}" stroke-width="8" stroke-linecap="round"/><circle cy="-18" r="20" fill="${c}" ${S}/><text y="-11" text-anchor="middle" font-size="23" font-weight="700" font-family="Georgia,'Times New Roman',serif" fill="#16203d">${text}</text></g>`;

/** The room: a pale wall, the town at the window, a light floor, a mat under each machine, a few weights. */
export function gymScene() {
  let planks = '';
  for (let k = 0; k < 9; k += 1) planks += `<path d="M${683 + (k - 4) * 150} 470L${683 + (k - 4) * 330} 900" stroke="#d3dcf8" stroke-width="3"/>`;
  const mat = (x, c) => `<ellipse cx="${x}" cy="566" rx="206" ry="26" fill="${c}"/>`;
  return `<defs><linearGradient id="hb-gym-w" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#dbe3ff"/><stop offset="1" stop-color="#fdeee8"/></linearGradient><clipPath id="hb-gym-c"><rect x="62" y="196" width="330" height="208" rx="18"/></clipPath></defs>
  <rect class="hb-gym-wall" x="-300" y="-400" width="1966" height="872" fill="url(#hb-gym-w)"/>
  <g class="hb-s1"><g clip-path="url(#hb-gym-c)"><rect x="62" y="196" width="330" height="208" fill="#eaf1ff"/><circle cx="130" cy="250" r="26" fill="#fff0b8"/><g transform="translate(62,0)">${skyline(330, 404, 40, 150, 11, '#c9d4fb', '#eef2ff')}</g></g>
  <rect x="62" y="196" width="330" height="208" rx="18" fill="none" stroke="#fff" stroke-width="10"/><path d="M227 196V404" stroke="#fff" stroke-width="7"/></g>
  <g class="hb-s2"><rect x="-300" y="436" width="1966" height="36" fill="#cdd9fc"/><rect x="-300" y="430" width="1966" height="8" fill="#fff"/></g>
  <rect class="hb-gym-floor" x="-300" y="470" width="1966" height="700" fill="#e6ecfd"/><g class="hb-s1">${planks}</g>
  <g class="hb-s2">${mat(240, '#fbdcea')}${mat(683, '#cdeedb')}${mat(1126, '#dcd8fc')}</g>
  <g class="hb-s1">${kettlebell(494, 528, '#cdeeee', 'π')}${kettlebell(454, 560, '#ffd25e', '√')}${dumbbell(902, 516, '#ffc2d6', 0.9)}${dumbbell(898, 554, '#ffd25e')}</g>`;
}

/* ------------------------------------------------------------------ Zéro's brain, on the wall */

const lobe = (id, circles, c, folds) => {
  const balls = circles.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join('');
  return `<g class="hb-lobe" data-lobe="${id}" style="--c:${c}"><g stroke="${INK}" stroke-width="8">${balls}</g><g class="hb-lobe-f">${balls}</g><path d="${folds}" fill="none" stroke="${INK}" stroke-width="3.5" stroke-linecap="round" opacity=".55"/></g>`;
};

/** The wires from his brain to the machines, then his head of glass with its three parts. Stage coordinates. */
export function gymBrain(ids) {
  const wire = (id, d) =>
    ids.includes(id) ? `<path d="${d}" fill="none" stroke="#fff" stroke-width="11" stroke-linecap="round"/><path class="hb-wire" data-wire="${id}" d="${d}"/>` : '';
  return `<g class="hb-s2">${wire('games', 'M556 140H400Q359 140 359 181V266')}${wire('atelier', 'M683 226V264')}${wire('riddles', 'M808 150H940Q978 150 978 186Q978 220 1010 220H1194Q1226 220 1226 252V284')}</g>
  <g class="hb-skull hb-s4">
  <path d="M683 36V14" stroke="#16203d" stroke-width="7" stroke-linecap="round"/><circle cx="683" cy="10" r="10" fill="#ffd25e" stroke="#16203d" stroke-width="4"/>
  <rect x="540" y="112" width="26" height="54" rx="12" fill="#19a3a8" stroke="#16203d" stroke-width="4"/><rect x="800" y="112" width="26" height="54" rx="12" fill="#19a3a8" stroke="#16203d" stroke-width="4"/>
  <rect x="558" y="34" width="250" height="194" rx="90" fill="#fff" fill-opacity=".86" stroke="#16203d" stroke-width="6"/></g>
  <g class="hb-lobes" transform="translate(683,104)">
   ${lobe('games', [[-62, 14, 27], [-70, -16, 25], [-42, -32, 25], [-36, 8, 26]], '#f39cc1', 'M-84-8q12-12 22 0t18-4M-72 22q10-12 22-2')}
   ${lobe('riddles', [[62, 14, 27], [70, -16, 25], [42, -32, 25], [36, 8, 26]], '#a79ff6', 'M84-8q-12-12-22 0t-18-4M72 22q-10-12-22-2')}
   ${lobe('atelier', [[-14, -38, 25], [14, -38, 25], [0, -10, 27], [0, 18, 22]], '#83d9a6', 'M-18-38q9-12 18 0t18 0M-12-6q12-12 24 0M-8 20q8-8 16 0')}
  </g>
  <g class="hb-s4"><rect x="625" y="164" width="116" height="48" rx="24" fill="#16203d"/><path d="M652 190q8-13 16 0M698 190q8-13 16 0" fill="none" stroke="#6ff0ff" stroke-width="5" stroke-linecap="round"/><path d="M675 198q8 6 16 0" fill="none" stroke="#6ff0ff" stroke-width="3.5" stroke-linecap="round"/>
  <path d="M573 128V120Q574 84 598 63" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round"/></g>`;
}

/* ------------------------------------------------------------------ the machines (viewBox 380 × 320, ground at 310) */

const treadmill = () => {
  const r = rng(9);
  let stars = '';
  for (let k = 0; k < 10; k += 1) stars += `<circle cx="${(236 + r() * 112) | 0}" cy="${(26 + r() * 84) | 0}" r="${(1.6 + r() * 1.6).toFixed(1)}" fill="#fff"/>`;
  return `<path d="M326 290L346 112" stroke="${INK}" stroke-width="20" stroke-linecap="round"/><path d="M326 290L346 112" stroke="#fff" stroke-width="12" stroke-linecap="round"/>
  <g class="hb-s4"><path d="M338 176H262q-12 0-12 12v12" fill="none" stroke="${INK}" stroke-width="13" stroke-linecap="round"/><path d="M338 176H262q-12 0-12 12v12" fill="none" stroke="#f39cc1" stroke-width="5" stroke-linecap="round"/></g>
  <path d="M44 300v8M318 300v8" stroke="${INK}" stroke-width="16" stroke-linecap="round"/>
  <rect x="22" y="270" width="322" height="32" rx="16" fill="#fff" ${S}/><path class="hb-s3" d="M40 287H326" stroke="#f9cfe0" stroke-width="10" stroke-linecap="round"/><path class="hb-belt" d="M36 270H330" stroke="${INK}" stroke-width="9" stroke-dasharray="26 8"/>
  <clipPath id="hb-gym-s"><rect x="234" y="16" width="140" height="102" rx="12"/></clipPath>
  <g clip-path="url(#hb-gym-s)"><rect x="234" y="16" width="140" height="102" fill="#dfe0fd"/><g class="hb-stars hb-s2">${stars}<g transform="translate(116,0)">${stars}</g><g transform="translate(232,0)">${stars}</g></g><g class="hb-s2"><circle cx="346" cy="42" r="13" fill="#ffd25e" stroke="${INK}" stroke-width="3"/><ellipse cx="346" cy="42" rx="22" ry="5" fill="none" stroke="${INK}" stroke-width="3" transform="rotate(-16 346 42)"/></g><g class="hb-ship">${rocket(292, 72, 0, 0.55)}</g></g>
  <rect x="234" y="16" width="140" height="102" rx="12" fill="none" stroke="${INK}" stroke-width="6"/>`;
};

const rack = () => {
  const post = (x) =>
    `<path d="M${x} 296V14" stroke="${INK}" stroke-width="20" stroke-linecap="round"/><path d="M${x} 296V14" stroke="#fff" stroke-width="12" stroke-linecap="round"/><path class="hb-s2" d="M${x} 262V120" stroke="#a9dfbd" stroke-width="4" stroke-dasharray="3 11" stroke-linecap="round"/>`;
  return `<rect x="34" y="296" width="312" height="15" rx="7" fill="#c5ecd3" ${S}/>${post(92)}${post(288)}
  <rect x="80" y="14" width="220" height="82" rx="12" fill="#fff" stroke="${INK}" stroke-width="6"/><path d="M104 28V80H282" fill="none" stroke="#aebdf3" stroke-width="3.5" stroke-linecap="round"/>
  <path d="M108 74C146 74 150 34 190 34S234 74 276 40" fill="none" stroke="#e86fa3" stroke-width="5" stroke-linecap="round"/><circle class="hb-pt" r="8" fill="#ffd25e" stroke="${INK}" stroke-width="3.5"/>`;
};

const HOLD = {
  o: (c) => `<circle r="12" fill="${c}" ${S}/>`,
  s: (c) => `<rect x="-11" y="-11" width="22" height="22" rx="4" fill="${c}" ${S}/>`,
  t: (c) => `<path d="M0-14L14 11H-14Z" fill="${c}" ${S}/>`,
  h: (c) => `<path d="M-8-13H8L15 0L8 13H-8L-15 0Z" fill="${c}" ${S}/>`,
};
const climb = () => {
  // `step`: its place on the route that lights up towards the lamp
  const hold = (x, y, kind, c, step) => `<g transform="translate(${x},${y})"><g${step ? ` class="hb-hold" style="--n:${step}"` : ''}>${HOLD[kind](c)}</g></g>`;
  const pale = '#dcd8fc';
  return `<path d="M28 300V26L190 14L352 26V300Z" fill="#f4f2ff" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/><path class="hb-s2" d="M190 14L150 130L28 170M150 130L232 206L352 150M232 206L190 300" fill="none" stroke="#d6d0fb" stroke-width="4" stroke-linejoin="round"/>
  <path d="M180 104L210 134L246 170L292 140L304 104" fill="none" stroke="#7a6ff0" stroke-width="4" stroke-dasharray="2 11" stroke-linecap="round"/>
  <g class="hb-s1">${hold(58, 72, 'h', pale)}${hold(60, 180, 't', pale)}${hold(56, 264, 'o', pale)}${hold(216, 46, 's', pale)}${hold(322, 214, 'h', pale)}${hold(262, 252, 't', pale)}${hold(186, 250, 's', pale)}</g>
  ${hold(98, 234, 'h', '#ffd25e')}${hold(142, 228, 'o', '#f39cc1')}${hold(76, 104, 't', '#83d9a6')}
  ${hold(180, 104, 's', '#ffd25e', 1)}${hold(214, 138, 'o', '#f39cc1', 2)}${hold(246, 172, 'h', '#83d9a6', 3)}${hold(293, 140, 't', '#ffd25e', 4)}
  <g transform="translate(290,68)"><path class="hb-rays" d="M-40-6h-9M40-6h9M-28-32l-7-7M28-32l7-7" stroke="#f2b84b" stroke-width="5" stroke-linecap="round"/><path d="M-12 22C-12 10-27 5-27-10A27 27 0 0 1 27-10C27 5 12 10 12 22Z" class="hb-bulb" ${S}/><path d="M-11 22h22v7a6 6 0 0 1-6 6H-5a6 6 0 0 1-6-6Z" fill="#fff" ${S}/><text y="2" text-anchor="middle" font-size="27" font-weight="800" fill="#16203d">?</text></g>
  <rect x="18" y="290" width="344" height="21" rx="10" fill="#bdb6fa" ${S}/>`;
};

const MACHINE = { games: treadmill, atelier: rack, riddles: climb };
export const gymMachine = (id) => MACHINE[id]();

/** The rack's bar, over Zéro's chest: a protractor for one disc, a gear for the other. Same box as the rack. */
export function gymBar() {
  let ticks = '';
  for (let a = 0; a < 360; a += 30) ticks += `<path d="M0-30V-23" stroke="${INK}" stroke-width="3" transform="rotate(${a})"/>`;
  let teeth = '';
  for (let a = 0; a < 360; a += 45) teeth += `<rect x="-7" y="-40" width="14" height="16" rx="3" fill="#83d9a6" ${S} transform="rotate(${a})"/>`;
  return `<g class="hb-bar"><path d="M22 208H358" stroke="${INK}" stroke-width="12" stroke-linecap="round"/><path d="M22 208H358" stroke="#fff" stroke-width="4" stroke-linecap="round"/>
  <g transform="translate(50,208)"><circle r="36" fill="#ffd25e" ${S}/><g class="hb-s3">${ticks}</g><path d="M-18 0H18M0 0L12-13" stroke="${INK}" stroke-width="3.5" stroke-linecap="round"/><circle r="5" fill="#fff" stroke="${INK}" stroke-width="3"/></g>
  <g transform="translate(330,208)">${teeth}<circle r="29" fill="#83d9a6" ${S}/><circle r="10" fill="#fff" ${S}/></g></g>`;
}

/** Zéro's attitudes: the page shows the one of the machine he is on, or the jump between two. */
export const gymZero = () => ({
  games: [1, 0.45, -1, -0.45].map((a) => zeroWalker({ a })),
  atelier: [zeroWalker({ arms: 'grip', bar: -88, a: 0.5 }), zeroWalker({ arms: 'grip', bar: -182, a: 0.5, mood: 'focus' })],
  riddles: [zeroWalker({ arms: 'up', a: 0.7, lift: 0.5 }), zeroWalker({ arms: 'up', a: -0.7, lift: 0.9 })],
  jump: [zeroWalker({ arms: 'up', lift: 1, mood: 'wow' })],
});
