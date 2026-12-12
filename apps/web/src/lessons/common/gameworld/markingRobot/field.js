/**
 * « Le robot traceur » — the world's PROGRAMMES, what the robot paints from them, and the DRAWINGS (inline SVG strings,
 * PURE: no DOM, no clock, no chance). The robot is kit2d's turtle (`gestures/code/turtle.js`: metres and degrees,
 * heading 0 = east, counter-clockwise positive, y up) run by the kit's interpreter (`gestures/code/interp.js`); a
 * programme is the kit's tree of blocks (`gestures/code/ast.js`), drawn by `gestures/code/blocks.js`. Design:
 * docs/reports/DESIGN_2D_PROGRAMMER_DES_BLOCS_PERSONNALISES.md. One viewBox for every place: W × H (kit2d's scene box).
 *   le city-stade        the pitch seen from above (29 m × 13,5 m, 20 px a metre), the 27-block RIBBON in five rows
 *                        of six (a fold at each row's end, never a seam), the tray « Mes morceaux »;
 *   la cour de l'école   the courtyard from above (120 px a metre): the marelle, the target, the plots; the code area;
 *   la piste cyclable    the bike path from above (120 px a metre): the crossing's teeth, the roundabout's rosace.
 */
import * as ast from '../kit2d/gestures/code/ast';
import { layout, layoutList, place, svgOf } from '../kit2d/gestures/code/blocks';
import { createInterp } from '../kit2d/gestures/code/interp';
import { OPS, paintedLength, seenLength, turtle } from '../kit2d/gestures/code/turtle';
import { fr } from '../kit2d/num';

export const W = 960;
export const H = 712;
export const INK = '#16203d';
export const BLUE = '#3b6cf6';

// ─────────────────────────────── numbers ───────────────────────────────

/** A number kept to 9 decimals (0,1 + 0,2 is 0,3 here). */
const round = (x, d = 9) => Math.round(x * 10 ** d) / 10 ** d;
/** A number in KaTeX (`3{,}5`). */
export const texN = (x, d = 3) =>
  fr(x, d)
    .replace('−', '-')
    .replace(',', '{,}')
    .replace(/[\s  ]/g, '\\,');
const n1 = (x) => Math.round(x * 10) / 10;

// ─────────────────────────────── the blocks ───────────────────────────────

/** The blocks of the robot's tablet (the kit's French Scratch 3 words). */
const F = (d) => ({ op: 'forward', args: [d] });
const Lt = (a) => ({ op: 'turnLeft', args: [a] });
const Rt = (a) => ({ op: 'turnRight', args: [a] });
const DOWN = { op: 'penDown' };
export const UP = { op: 'penUp' };
const GOTO = (x, y) => ({ op: 'goto', args: [x, y] });
const REP = (n, body) => ({ op: 'repeat', args: [n], body });
const CALL = (name, args = []) => ast.call(name, args);
const REF = (name) => ({ ref: name });

/** The palette: the kit's words, « aller à » said with the robot's metres. */
const SPECS = ast.SPECS;

/** A programme run from a start: the kit's interpreter over the turtle. → { steps, state, stopped, error }. */
function traceOf(list, start = {}, defs = {}) {
  const ip = createInterp({ ops: OPS, defs, maxSteps: 4000, maxTurns: 60 });
  return ip.trace(list, turtle(start));
}
/** What a programme paints: { segs, moves, end: { x, y, h, pen }, painted, seen }. */
export function runOf(list, start = {}, defs = {}) {
  const { state, error } = traceOf(list, start, defs);
  return {
    segs: state.segs,
    moves: state.moves,
    end: { x: round(state.x), y: round(state.y), h: round(state.h), pen: state.pen },
    painted: round(paintedLength(state.segs)),
    seen: round(seenLength(state.segs)),
    error,
  };
}

// ─────────────────────────────── place 1: le city-stade ───────────────────────────────

/** The pitch: 29 m × 13,5 m at 20 px a metre, its bottom-left corner at (PITCH.x, PITCH.y) of the scene. */
const PITCH = { L: 29, D: 13.5, k: 20, x: 200, y: 342 };
export const START = { x: 0, y: 4, h: 0 };
const zone = (turn = Lt, a = 3.5, b = 5.5) => [DOWN, F(a), turn(90), F(b), turn(90), F(a), UP];
const wayA = (len = 14.5) => [Rt(90), F(4), Rt(90), F(len), Rt(90)];
const centre = [DOWN, F(13.5), UP];
const wayB = (len = 14.5) => [Lt(90), F(len), Lt(90), F(9.5), Lt(90)];
/** The 27-block ribbon that paints the pitch (two zones, the ways, the centre line). */
export const CITY = [...zone(), ...wayA(), ...centre, ...wayB(), ...zone()];
/** The job of each block (1-based → index − 1): A zone, B way to the centre, C centre line, D way to the zone, E zone. */
export const JOBS = [...'AAAAAAA', ...'BBBBB', ...'CCC', ...'DDDDD', ...'EEEEEEE'];
/** The names of the jobs (a card's name in the tray). */
export const JOB_NAMES = { A: 'zone', B: 'vers le centre', C: 'ligne du centre', D: 'vers la zone', E: 'zone' };
/** The cuts that give pieces of ONE job each: the seams at each job's end, or with each « relever le stylo » apart. */
export const GOOD_SEAMS = [
  [7, 12, 15, 20],
  [6, 11, 15, 20, 26],
];
/** Léon's ribbon: cut every 6 blocks. */
export const LEON_SEAMS = [6, 12, 18, 24];
/** Romane's right zone, painted the other way round from the bottom corner (29 ; 4): the same lines, other blocks. */
export const ROMANE = [DOWN, F(3.5), Rt(90), F(5.5), Rt(90), F(3.5), UP];
export const ROMANE_START = { x: 29, y: 4, h: 180 };
/** Victor's left zone: the two lengths swapped. */
export const VICTOR = zone(Lt, 5.5, 3.5);
/** The neighbouring town's pitch, 34 m long: only the ways change. */
export const LONG = { L: 34, way: 17 };
export const cityLong = () => [...zone(), ...wayA(LONG.way), ...centre, ...wayB(LONG.way), ...zone()];

/** The pieces of a ribbon cut at `seams` (1-based), each with its range [from, to] (1-based, inclusive). */
export function piecesOf(list, seams) {
  const cuts = [...new Set(seams)].filter((k) => k >= 1 && k < list.length).sort((a, b) => a - b);
  const bounds = [0, ...cuts, list.length];
  return bounds.slice(1).map((to, i) => ({ from: bounds[i] + 1, to, blocks: list.slice(bounds[i], to) }));
}
/** The jobs a piece of the city ribbon does (a set of letters). */
const jobsOf = (piece, jobs = JOBS) => [...new Set(jobs.slice(piece.from - 1, piece.to))];
/**
 * HIS cut of the city ribbon, judged by what each piece does: `{ ok: true }` when every piece does ONE whole job;
 * else the FIRST piece that does two jobs (`{ two: piece }`), or the first job cut in several pieces (`{ split: job }`).
 */
export function judgeCut(seams, list = CITY, jobs = JOBS) {
  const cuts = [...new Set(seams)].sort((a, b) => a - b);
  if (GOOD_SEAMS.some((g) => g.length === cuts.length && g.every((k, i) => k === cuts[i]))) return { ok: true };
  const pieces = piecesOf(list, cuts);
  const two = pieces.find((p) => jobsOf(p, jobs).length > 1);
  if (two) return { two };
  const split = pieces.find((p, i) => i > 0 && jobsOf(p, jobs)[0] === jobsOf(pieces[i - 1], jobs)[0]);
  return { split: split ? jobsOf(split, jobs)[0] : null };
}
/** The state of the robot just BEFORE block `k` (1-based) of a ribbon run from `start`. */
export function stateBefore(list, k, start = START) {
  const r = runOf(list.slice(0, k - 1), start);
  return { x: r.end.x, y: r.end.y, h: r.end.h, pen: r.end.pen };
}
/** A piece run ALONE from where it starts in the ribbon: what it paints, what it rolls. */
export const pieceRun = (list, piece, start = START) => runOf(piece.blocks, stateBefore(list, piece.from, start));
/** The twins of the pieces: the cards (one per piece equal block for block) and the main programme (card per piece). */
export const twinsOf = (pieces) => ast.distinct(pieces.map((p) => p.blocks));
/** The name of a card of the city ribbon, by the job of its first block (a piece of one job). */
export const cardName = (piece, jobs = JOBS) => JOB_NAMES[jobs[piece.from - 1]];

/** PRÉVOIR: three ribbons dealt, their pieces given by the world after his count. */
const uPiece = [DOWN, F(2), Lt(90), F(1), Lt(90), F(2), UP];
const hop = [Rt(90), F(1), Rt(90)];
const square = [DOWN, F(1.2), Lt(90), F(1.2), Lt(90), F(1.2), Lt(90), F(1.2), UP];
const step = [Lt(90), F(3.2)];
const line9 = [DOWN, F(9), UP, Lt(180)];
const back3 = [F(3)];
const stroke = [Rt(90), DOWN, F(1), UP, Rt(180), F(1), Rt(90)];
export const PREDICT1 = [
  {
    id: 'velos',
    name: 'les arceaux à vélos du gymnase',
    start: { x: 0, y: 2, h: 270 },
    parts: [uPiece, hop, uPiece, hop, uPiece],
  },
  {
    id: 'carres',
    name: 'les carrés de la cour du gymnase',
    start: { x: 0, y: 0, h: 0 },
    parts: [square, step, square, step, [DOWN, F(6.6), UP]],
  },
  {
    id: 'traits',
    name: 'la ligne de départ et ses deux repères',
    start: { x: 0, y: 0, h: 0 },
    parts: [line9, back3, stroke, back3, stroke],
  },
].map((c) => {
  const list = c.parts.flat();
  const seams = [];
  let k = 0;
  for (const p of c.parts.slice(0, -1)) {
    k += p.length;
    seams.push(k);
  }
  return { ...c, list, seams, n: list.length, distinct: twinsOf(piecesOf(list, seams)).cards.length };
});

// ─────────────────────────────── place 2: la cour de l'école ───────────────────────────────

/** The courtyard: 120 px a metre, the origin at (COUR.x, COUR.y) of the scene. */
export const COUR = { k: 120, x: 110, y: 560 };
/** Romane's case of 0,6 m: six blocks. */
const CASE_SIDE = 0.6;
export const caseBody = (s = CASE_SIDE) => [DOWN, REP(4, [F(s), Rt(90)]), UP];
/** The bottom-left corners of the marelle's eight cases, in the order the robot paints them. */
export const MARELLE = [
  [0.3, 0],
  [0.3, 0.6],
  [0.3, 1.2],
  [0, 1.8],
  [0.6, 1.8],
  [0.3, 2.4],
  [0.6, 3],
  [0, 3],
];
export const COUR_START = { x: 0, y: 0, h: 90 };
/** The main programme of the marelle: « aller à » the corner, then a call, eight times (`calls[i]` false: empty). */
export const marelle = (calls = MARELLE.map(() => true), name = 'case') =>
  MARELLE.flatMap(([x, y], i) => [GOTO(x, y), ...(calls[i] ? [CALL(name)] : [])]);
/** The definitions: « case » (no input), « carré (côté) » (the side pulled out as an input). */
export const DEF_CASE = ast.define(caseBody(), 'case');
export const DEF_CARRE = ast.define([DOWN, REP(4, [F(REF('côté')), Rt(90)]), UP], 'carré', ['côté']);
/** Romane's plot: the stylo left down at its end. Victor's square: the input put on the angle. */
export const DEF_PLOT = ast.define([DOWN, REP(4, [F(REF('côté')), Rt(90)])], 'plot', ['côté']);
export const DEF_PLOT_FIXED = ast.define([DOWN, REP(4, [F(REF('côté')), Rt(90)]), UP], 'plot', ['côté']);
export const DEF_VICTOR = ast.define([DOWN, REP(4, [F(0.6), Rt(REF('côté'))]), UP], 'carré', ['côté']);
/** A list of calls of « carré », one after the other from the same corner. */
export const carres = (sides) => sides.map((s) => CALL('carré', [s]));
/** M. Garnier's target: three squares from the same corner. */
export const CIBLE = [0.7, 1.3, 1.9];
/** PRÉVOIR: calls dealt; the length of line they paint is typed. */
export const PREDICT2 = [
  [0.9, 1.3],
  [0.7, 0.7, 0.7],
  [1.25, 0.5],
];
/** The courtyard's slabs (0,4 m) and the target on them: 2, 4 and 6 slabs a side. */
export const SLAB = 0.4;
export const SLABS = [2, 4, 6];
/** Romane's programme of plots: the stray line between them. */
export const PLOTS = [CALL('plot', [0.4]), F(1.1), CALL('plot', [0.4])];
/** Victor's call. */
export const VICTOR_CALL = [CALL('carré', [1.6])];

// ─────────────────────────────── place 3: la piste cyclable ───────────────────────────────

/** The bike path: 120 px a metre, the crossing's base line at y = PISTE.y of the scene. */
const PISTE = { k: 120, y: 330 };
/** The tooth: an equilateral triangle of side c (« dent (c) »), and Inès's with 60° in it. */
export const DEF_DENT = ast.define([DOWN, REP(3, [F(REF('c')), Lt(120)]), UP], 'dent', ['c']);
export const DEF_DENT60 = ast.define([DOWN, REP(3, [F(REF('c')), Lt(60)]), UP], 'dent', ['c']);
export const TOOTH = 0.5;
const GAP = 0.35;
export const STEP = round(TOOTH + GAP);
export const CROSSINGS = [5.95, 7.65];
/** The frieze: « répéter n fois [dent (c) ; avancer de a] » (n null: the mouth not yet around the motif). */
export const frise = (n, c = TOOTH, a = STEP) => [REP(n, [CALL('dent', [c]), F(a)])];
export const motif = (c = TOOTH, a = STEP) => [CALL('dent', [c]), F(a)];
/** Inès: the move left after the mouth. */
export const fuite = (n = 7) => [REP(n, [CALL('dent', [TOOTH])]), F(STEP)];
/** The rosace: « répéter 6 fois [dent (1,2) ; tourner à gauche de a] ». */
export const ROSACE = { n: 6, c: 1.2 };
export const rosace = (a, n = ROSACE.n, c = ROSACE.c) => [REP(n, [CALL('dent', [c]), Lt(a)])];
/** PRÉVOIR: crossings dealt (width, tooth, gap); the number of teeth is typed. */
export const PREDICT3 = [
  { L: 3.6, c: 0.5, g: 0.4 },
  { L: 7.7, c: 0.5, g: 0.2 },
  { L: 6.5, c: 0.4, g: 0.25 },
];
/** The reverse: 9 teeth of 0,5 m on 6,3 m: the move in the loop is set. */
export const REVERSE3 = { L: 6.3, n: 9, c: 0.5 };

// ─────────────────────────────── the opening question ───────────────────────────────

/** The boulodrome's border: 9,1 m, crenels of 0,35 m (ten blocks a motif). */
const HOOK = { border: 9.1, c: 0.35, k: 44 };
const CRENEL = [DOWN, F(HOOK.c), Lt(90), F(HOOK.c), Rt(90), F(HOOK.c), Rt(90), F(HOOK.c), Lt(90), UP];

// ─────────────────────────────── drawing ───────────────────────────────

/** A metre point of a plane → the scene: origin (ox, oy), k px a metre, y up. */
const toPx = (plane, [x, y]) => [n1(plane.x + plane.k * x), n1(plane.y - plane.k * y)];

/** What the robot painted (white lines with a blue rim) and rolled pen up (a dotted trace). */
export function paintSvg(plane, run, { color = null, rolled = true, cls = '' } = {}) {
  let s = `<g class="rb-paint ${cls}">`;
  if (rolled)
    for (const m of run.moves.filter((x) => !x.pen && x.len > 1e-9)) {
      const [ax, ay] = toPx(plane, m.a);
      const [bx, by] = toPx(plane, m.b);
      s += `<line x1="${ax}" y1="${ay}" x2="${bx}" y2="${by}" class="rb-roll"/>`;
    }
  for (const g of run.segs) {
    const [ax, ay] = toPx(plane, g.a);
    const [bx, by] = toPx(plane, g.b);
    s += `<line x1="${ax}" y1="${ay}" x2="${bx}" y2="${by}" class="rb-line__rim"${color ? ` stroke="${color}"` : ''}/><line x1="${ax}" y1="${ay}" x2="${bx}" y2="${by}" class="rb-line"/>`;
  }
  return `${s}</g>`;
}

/** The robot seen from above at (x, y) m, heading h°: a small body, its nose, its spray gun. */
export function robotSvg(plane, { x, y, h, pen }, s = 1) {
  const [px, py] = toPx(plane, [x, y]);
  return `<g transform="translate(${px} ${py}) rotate(${n1(-h)}) scale(${s})" class="rb-robot" data-rb-robot>
    <rect x="-13" y="-10" width="26" height="20" rx="6" fill="${BLUE}" stroke="${INK}" stroke-width="2"/>
    <path d="M13 -6l8 6l-8 6z" fill="#ffd23f" stroke="${INK}" stroke-width="1.5"/>
    <circle cx="0" cy="0" r="4" fill="${pen ? '#ffffff' : '#9fb4f0'}" stroke="${INK}" stroke-width="1.5"/></g>`;
}

/** The pitch seen from above: pale turf, its outline painted long ago (grey), the goals. */
export function pitchSvg(L = PITCH.L) {
  const k = L > 30 ? 17 : PITCH.k;
  const w = n1(L * k);
  const h = n1(PITCH.D * k);
  const x = n1(PITCH.x + (PITCH.L * PITCH.k - w) / 2);
  return `<g class="rb-pitch"><rect x="${x - 10}" y="${PITCH.y - h - 10}" width="${w + 20}" height="${h + 20}" rx="8" fill="#dcefd8"/>
    <rect x="${x}" y="${PITCH.y - h}" width="${w}" height="${h}" fill="none" stroke="#b7cdb3" stroke-width="2"/>
    <rect x="${x - 6}" y="${n1(PITCH.y - h / 2 - 30)}" width="6" height="60" fill="#c9d3e6"/><rect x="${x + w}" y="${n1(PITCH.y - h / 2 - 30)}" width="6" height="60" fill="#c9d3e6"/></g>`;
}
/** The plane of the pitch (k shrinks for the 34 m pitch so it still fits the scene). */
export const pitchPlane = (L = PITCH.L) => {
  const k = L > 30 ? 17 : PITCH.k;
  return { k, x: n1(PITCH.x + (PITCH.L * PITCH.k - L * k) / 2), y: PITCH.y };
};

/** The courtyard's tarmac, its faint slabs of 0,4 m. */
export function courSvg() {
  let s = `<rect x="20" y="70" width="${W - 40}" height="${H - 90}" rx="14" fill="#eceef2"/>`;
  for (let x = COUR.x; x <= COUR.x + 2.4 * COUR.k + 1; x += SLAB * COUR.k)
    s += `<line x1="${n1(x)}" y1="90" x2="${n1(x)}" y2="${COUR.y + 60}" class="rb-slab"/>`;
  for (let y = COUR.y; y >= 90; y -= SLAB * COUR.k)
    s += `<line x1="${COUR.x - 60}" y1="${n1(y)}" x2="${n1(COUR.x + 2.4 * COUR.k)}" y2="${n1(y)}" class="rb-slab"/>`;
  return `<g class="rb-cour">${s}</g>`;
}

/** The bike path: pale tarmac, the kerbs at both ends of the crossing of width L (m) centred. */
export function pisteSvg(L) {
  const k = PISTE.k;
  const x0 = n1((W - L * k) / 2);
  return `<g class="rb-piste"><rect x="0" y="${PISTE.y - 200}" width="${W}" height="260" fill="#e6e8ee"/>
    <rect x="0" y="${PISTE.y - 200}" width="${x0}" height="260" fill="#d5d9e2"/><rect x="${n1(x0 + L * k)}" y="${PISTE.y - 200}" width="${n1(W - x0 - L * k)}" height="260" fill="#d5d9e2"/>
    <line x1="${x0}" y1="${PISTE.y - 200}" x2="${x0}" y2="${PISTE.y + 60}" class="rb-kerb"/><line x1="${n1(x0 + L * k)}" y1="${PISTE.y - 200}" x2="${n1(x0 + L * k)}" y2="${PISTE.y + 60}" class="rb-kerb"/>
    <text x="${n1(x0 / 2)}" y="${PISTE.y + 40}" text-anchor="middle" class="rb-caption rb-caption--small">trottoir</text><text x="${n1(x0 + L * k + (W - x0 - L * k) / 2)}" y="${PISTE.y + 40}" text-anchor="middle" class="rb-caption rb-caption--small">trottoir</text></g>`;
}
export const pistePlane = (L) => ({ k: PISTE.k, x: n1((W - L * PISTE.k) / 2), y: PISTE.y });

/** The roundabout's island, 2,4 m across, its centre at (480, 230). */
export const ISLAND = { k: 100, x: 480, y: 250 };
export const islandSvg = () =>
  `<g class="rb-island"><circle cx="${ISLAND.x}" cy="${ISLAND.y}" r="${n1(1.7 * ISLAND.k)}" fill="#e6e8ee"/><circle cx="${ISLAND.x}" cy="${ISLAND.y}" r="${n1(1.3 * ISLAND.k)}" fill="#dcefd8" stroke="#c9d3e6" stroke-width="3"/></g>`;

/** A script drawn at (x, y) with the kit's blocks: `o.attrs(path, node)` marks what the hand takes. */
export function scriptSvg(list, x, y, o = {}) {
  const laid = place(layoutList(list, SPECS, { font: o.font ?? 15, short: o.short }), x, y);
  return { svg: svgOf(laid, o), laid };
}
/** ONE block drawn at (x, y), `w` wide. */
export function blockSvg(block, x, y, o = {}) {
  const laid = place(layout(block, SPECS, { font: o.font ?? 15, short: o.short ?? true, w: o.w }), x, y);
  return { svg: svgOf(laid, o), laid };
}
/** A « définir » hat with its name and inputs, and the body under it. */
export function hatSvg(name, params, x, y, { w = 260, live = false } = {}) {
  const words = name ? `définir ${name}${params.length ? ` (${params.join(' ; ')})` : ''}` : 'définir ☐';
  const hat = { op: 'define', shape: 'hat', cat: 'custom' };
  const laid = place(layout(hat, { define: { cat: 'custom', shape: 'hat', words: [words] } }, { w, font: 15 }), x, y);
  return `<g class="rb-hat${live ? ' is-live' : ''}" data-rb-hat>${svgOf(laid)}</g>`;
}

/** A label at (x, y). */
export const text = (x, y, s, cls = 'rb-caption', anchor = 'middle') =>
  `<text class="${cls}" x="${n1(x)}" y="${n1(y)}" text-anchor="${anchor}">${s}</text>`;

// ─────────────────────────────── the people ───────────────────────────────

const leg = (x) => `<path d="M${x} -40v34" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>`;
/** Zéro on foot, feet on (x, y), 150 px at scale 1, the club's tablet in his hands. */
export const zeroSvg = (x, y, s = 1) =>
  `<g transform="translate(${x} ${y}) scale(${s})" data-rb-zero><g class="rb-zero">${leg(-9)}${leg(9)}
    <g transform="translate(-30 -132)">
      <rect x="6" y="18" width="48" height="34" rx="14" fill="#fff" stroke="${INK}" stroke-width="3.5"/>
      <path d="M8 24q0 -20 22 -20q22 0 22 20z" fill="${BLUE}" stroke="${INK}" stroke-width="2.5"/>
      <rect x="12" y="31" width="36" height="17" rx="8" fill="${INK}"/>
      <rect x="18" y="34" width="7" height="10" rx="3.5" fill="#6ff0ff"/><rect x="35" y="34" width="7" height="10" rx="3.5" fill="#6ff0ff"/>
      <ellipse cx="30" cy="78" rx="25" ry="24" fill="#e9edf7" stroke="${INK}" stroke-width="3.5"/>
      <rect x="14" y="66" width="32" height="24" rx="4" fill="#2b2f3a" stroke="${INK}" stroke-width="2"/><rect x="17" y="69" width="26" height="18" rx="2" fill="#9fc0ff"/>
      <path d="M6 74q-2 10 8 4M54 74q2 10 -8 4" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>
    </g></g></g>`;

const personSvg = (x, y, { name = '', top = '#5b74b5', hair = '#4a2f22', skin = '#e7b48f', s = 0.8 } = {}) =>
  `<g transform="translate(${x} ${y})" data-rb-person="${name}"><g transform="scale(${s})">
    <path d="M-11 -52v46M11 -52v46" stroke="${INK}" stroke-width="15" stroke-linecap="round"/>
    <path d="M-11 -52v46M11 -52v46" stroke="#4a5a86" stroke-width="10" stroke-linecap="round"/>
    <ellipse cx="-12" cy="-3" rx="11" ry="5" fill="#2b2f3a"/><ellipse cx="12" cy="-3" rx="11" ry="5" fill="#2b2f3a"/>
    <path d="M-27 -104q-13 24 -8 46M27 -104q13 24 8 46" fill="none" stroke="${INK}" stroke-width="14" stroke-linecap="round"/>
    <path d="M-27 -104q-13 24 -8 46M27 -104q13 24 8 46" fill="none" stroke="${top}" stroke-width="9" stroke-linecap="round"/>
    <path d="M-27 -108q27 -12 54 0l-3 62h-48z" fill="${top}" stroke="${INK}" stroke-width="3"/>
    <circle cx="0" cy="-128" r="20" fill="${skin}" stroke="${INK}" stroke-width="3"/>
    <path d="M-21 -130q2 -26 22 -24q22 0 20 26q-6 -14 -22 -14q-14 0 -20 12z" fill="${hair}"/>
    <circle cx="-7" cy="-127" r="2.5" fill="${INK}"/><circle cx="7" cy="-127" r="2.5" fill="${INK}"/>
    <path d="M-6 -116q6 5 12 0" fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round"/></g>
    ${name ? `<text x="0" y="${Math.round(-172 * s - 6)}" text-anchor="middle" class="rb-name">${name}</text>` : ''}
  </g>`;
/** The people's look, by name: the same person keeps the same clothes in every place. */
const LOOK = {
  'Mme Ferrand': { top: '#2f8f6b', hair: '#5a4636', skin: '#e2a98a' },
  'M. Garnier': { top: '#7a5bb5', hair: '#2a2420', skin: '#c99672' },
  Romane: { top: '#e0663a', hair: '#a5672d' },
  Victor: { top: '#5b74b5', hair: '#1f1a1a', skin: '#c99672' },
  Inès: { top: '#d94461', hair: '#3a2418', skin: '#d9a07c' },
  Léon: { top: '#d9a21b', hair: '#8a5a2b', skin: '#f0c6a4' },
};
export const who = (name, x, y, s = 0.8) => personSvg(x, y, { name, ...LOOK[name], s });

/** The opening question's sketch: the 9,1 m border, the crenels drawn exactly from the motif (44 px a metre). */
export function hookSvg() {
  // the sketch shows the motif three times, then « … »: how many fit is the question, never drawn
  const plane = { k: HOOK.k, x: 20, y: 150 };
  const run = runOf([...CRENEL, ...CRENEL, ...CRENEL], { x: 0, y: 0, h: 0 });
  return `<rect x="0" y="0" width="440" height="200" rx="12" fill="#f4f1ea"/>
    <rect x="20" y="150" width="${n1(HOOK.border * HOOK.k)}" height="14" rx="3" fill="#e2d9c8"/>
    ${paintSvg(plane, run, { rolled: false })}
    <text x="${n1(20 + 3 * 2 * HOOK.c * HOOK.k + 40)}" y="140" class="rb-caption">…</text>
    <text x="220" y="188" text-anchor="middle" class="rb-caption rb-caption--small">bordure du boulodrome : 9,1 m</text>
    <text x="220" y="40" text-anchor="middle" class="rb-caption rb-caption--small">croquis de Mme Ferrand : des créneaux de 0,35 m</text>`;
}
