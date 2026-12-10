import { C, rgba } from './palette.js';
import { svgDoc } from './sprites.js';

/**
 * THE DRAWINGS OF « DÉFENSE DE LA PLANÈTE » — space junk drifts towards the planet; Zéro installs sorting machines on
 * the plots. PURE SVG strings (a white body, a thick blue line, one accent each), used as DOM icons (`TurretIcon`) and,
 * baked once, as canvas sprites (`defense/render.js`).
 *
 * The rules' file (`defense/constants.js`) still carries the old arcade's neon in `TURRETS[type].color`: the LOOK of a
 * machine is here, the rules are there, and neither reads the other.
 */
const L = C.line;

/** Each machine's accent, and its pale tint (its plot, its range). */
export const MACHINE_LOOK = Object.freeze({
  laser: { colour: C.rose, pale: C.blush },
  frost: { colour: C.turq, pale: C.mint },
  pulse: { colour: C.sunD, pale: C.butter },
  rail: { colour: C.leaf, pale: '#d5f3e1' },
  tesla: { colour: C.plum, pale: C.lilac },
});

/** The drawings' box: a machine's plot is the circle of radius 44.5 around the origin; its head may reach x = 57. */
export const MACHINE_BOX = 120;
export const MACHINE_R = 44.5;
const BOX = '-60 -60 120 120';

const tone = (type, locked) => (locked ? { c: C.rock, pale: '#f1f4ff', line: C.rockD } : { c: MACHINE_LOOK[type].colour, pale: MACHINE_LOOK[type].pale, line: L });

/** The plot a machine stands on. */
function base(type, locked) {
  const k = tone(type, locked);
  return `<circle r="41" fill="#fff" stroke="${k.line}" stroke-width="7"/><circle r="28" fill="${k.pale}"/>`;
}

/** The part that turns — it points to +x. */
function head(type, locked) {
  const k = tone(type, locked);
  const dome = `<circle r="17" fill="${k.c}" stroke="${k.line}" stroke-width="6"/><circle cx="-5" cy="-6" r="4.5" fill="#fff" opacity=".75"/>`;
  if (type === 'laser')
    return `<rect x="6" y="-9" width="38" height="18" rx="8" fill="#fff" stroke="${k.line}" stroke-width="6"/><circle cx="46" cy="0" r="7.5" fill="${k.c}" stroke="${k.line}" stroke-width="4"/>${dome}`;
  if (type === 'frost')
    return `<path d="M6-9L40-23Q48 0 40 23L6 9Z" fill="#fff" stroke="${k.line}" stroke-width="6" stroke-linejoin="round"/>${dome}<path d="M0-9v18M-8-4.5l16 9M-8 4.5l16-9" stroke="#fff" stroke-width="3" stroke-linecap="round"/>`;
  if (type === 'pulse')
    return `${[0, 90, 180, 270].map((a) => `<rect x="14" y="-7.5" width="27" height="15" rx="7.5" fill="#fff" stroke="${k.line}" stroke-width="5.5" transform="rotate(${a})"/>`).join('')}${dome}<circle r="6" fill="#fff"/>`;
  if (type === 'rail')
    return `<rect x="6" y="-6.5" width="50" height="13" rx="6" fill="#fff" stroke="${k.line}" stroke-width="6"/><rect x="27" y="-11" width="9" height="22" rx="3.5" fill="${k.c}" stroke="${k.line}" stroke-width="4"/>${dome}`;
  // tesla: three arms, a ball at each tip
  return `${[30, 150, 270]
    .map((a) => `<g transform="rotate(${a})"><path d="M14 0H33" stroke="${k.line}" stroke-width="10" stroke-linecap="round"/><path d="M14 0H33" stroke="#fff" stroke-width="4" stroke-linecap="round"/><circle cx="39" cy="0" r="7.5" fill="${k.c}" stroke="${k.line}" stroke-width="4"/></g>`)
    .join('')}${dome}<path d="M3-10L-5 1h7l-4 9" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`;
}

export const machineBaseSvg = (type) => svgDoc(BOX, base(type, false));
export const machineHeadSvg = (type) => svgDoc(BOX, head(type, false));

/** A machine as one picture (menus, the lobby's bay, the results): its head turned as if it aimed. */
export function machineIcon(type, { locked = false } = {}) {
  const turn = type === 'pulse' || type === 'tesla' ? 0 : -35;
  return svgDoc(BOX, `${base(type, locked)}<g transform="rotate(${turn})">${head(type, locked)}</g>`);
}

/* ------------------------------------------------------------------ the junk */

/** What drifts towards the planet, by the rules' kind. Each is drawn in a box of 100, heading to +x. */
const JUNK = {
  // a drinks can, dented
  scout: () =>
    `<g transform="rotate(90)"><rect x="-21" y="-35" width="42" height="70" rx="11" fill="${C.mint}" stroke="${L}" stroke-width="8"/><rect x="-17" y="-10" width="34" height="22" fill="${C.turq}" opacity=".5"/><path d="M-21-19H21M-21 21H21" stroke="${L}" stroke-width="4"/><path d="M4-34l-9 12" stroke="${L}" stroke-width="4" stroke-linecap="round"/></g>`,
  // a loose nut
  swarm: () =>
    `<path d="M40 0L20 35H-20L-40 0L-20-35H20Z" fill="${C.sun}" stroke="${L}" stroke-width="11" stroke-linejoin="round"/><circle r="13" fill="#fff" stroke="${L}" stroke-width="8"/>`,
  // a dead satellite, one panel torn
  tank: () =>
    `<rect x="-49" y="-14" width="27" height="28" rx="3" fill="${C.pale}" stroke="${L}" stroke-width="6"/><path d="M-36-14v28" stroke="${L}" stroke-width="3"/><path d="M20-6L47-20L43 10Z" fill="${C.pale}" stroke="${L}" stroke-width="6" stroke-linejoin="round"/><rect x="-21" y="-25" width="42" height="50" rx="9" fill="${C.lilac}" stroke="${L}" stroke-width="7"/><circle cx="0" cy="-7" r="8.5" fill="#fff" stroke="${L}" stroke-width="5"/><path d="M-9 12h18" stroke="${C.plum}" stroke-width="5" stroke-linecap="round"/>`,
  // a crate still in its bubble wrap: rays slide on it
  shield: () =>
    `<circle r="45" fill="${rgba(C.turq, 0.16)}" stroke="${C.turq}" stroke-width="4" stroke-dasharray="9 7"/><rect x="-25" y="-25" width="50" height="50" rx="7" fill="${C.peach}" stroke="${L}" stroke-width="7"/><path d="M-25 0H25M0-25V25" stroke="${L}" stroke-width="4"/><circle cx="-13" cy="-13" r="3.5" fill="#fff"/>`,
  // the wreck: an old rocket stage, patched and cracked
  boss: () =>
    `<path d="M-40-20L-49-43L-22-29ZM-40 20L-49 43L-22 29Z" fill="${C.coral}" stroke="${L}" stroke-width="5" stroke-linejoin="round"/><path d="M-44-22Q-6-41 37-19Q49 0 37 19Q-6 41-44 22Z" fill="${C.blush}" stroke="${L}" stroke-width="5.5" stroke-linejoin="round"/><circle cx="12" cy="0" r="11.5" fill="#fff" stroke="${L}" stroke-width="4.5"/><path d="M5-5l8 4l-3 6l7 4" fill="none" stroke="${L}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/><rect x="-30" y="-13" width="15" height="12" rx="2" fill="${C.rose}" stroke="${L}" stroke-width="3" transform="rotate(-12 -22 -7)"/><path d="M-26 12h14M-34 22q10 5 22 3" fill="none" stroke="${L}" stroke-width="2.6" stroke-linecap="round"/>`,
};

export const junkSvg = (kind) => svgDoc('-50 -50 100 100', (JUNK[kind] ?? JUNK.scout)());
