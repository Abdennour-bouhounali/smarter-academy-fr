/**
 * « Le club de tennis » — the BENCHES of the fiche's windows (kit2d/bench.js, mounted by kit2d/fiche.js ›
 * `labOf(box, lab, key, kit)`): the club's own machine, court, scoreboard and trace, large, moved by hand. The window's
 * `lab` carries its data (`{ kind, first }`, the story's).
 *   rampe       the speed ramp « mettre vitesse à a ; répéter jusqu'à vitesse ⊙ L [lancer ; ajouter d] »: the start, the
 *               step and the number typed, the comparator PRESSED on the loop's own block, the stop marker DRAGGED along
 *               the speed ruler; one ball a value, the stopping value circled; « la boucle ne s'arrêterait pas »;
 *   tableau     a programme with two loops and a « si »: the « si » PRESSED from place to place in the sweep (the court
 *               shows the aims), the board's « mettre score à 0 » pressed from place to place and its branches swapped
 *               (the scoreboard shows the points);
 *   simulation  « si nombre aléatoire entre 1 et m ⊙ k »: m, k and N typed, the comparator and the counter's two
 *               blocks pressed from place to place; the bar of revers ÷ N beside the probability;
 *   etabli      four faulty programmes and the runner ⏮ ◀ ▶ ⏭ on the trace table; one block changed at a time.
 * A bench only shows, it never marks. Its readers are the world's own (`field.js`), tested.
 */
import { bench, clamp, textSvg } from '../kit2d/bench';
import { fr } from '../kit2d/num';
import {
  A10,
  A15,
  ADD,
  AIM,
  BLUE,
  CMP,
  IF,
  INK,
  POINT,
  PUT,
  REP,
  RULE,
  UNTIL,
  V,
  ballSvg,
  barSvg,
  boardRun,
  boardSvg,
  downRun,
  gamesOf,
  inSingles,
  jeuxProg,
  jumpRun,
  machine,
  machineSvg,
  probOf,
  rampRun,
  scoresOf,
  scriptSvg,
  simCond,
  simProg,
  speedsOf,
  texN,
  traceRows,
  traceSvg,
} from './field';

const VIEW = [720, 370];
const RED = '#e0405e';
const r3 = (x) => Math.round(x * 1000) / 1000;
const dec = (v) => fr(r3(v)).replace('−', '-').replace(',', '{,}');
const n1 = (x) => Math.round(x * 10) / 10;
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const pressed = (id) => `data-press="${id}" style="cursor:pointer"`;
/** A pill pressed to change one thing: « label : value ». */
const pill = (x, y, w, id, label) =>
  `<g ${pressed(id)}><rect x="${x}" y="${y}" width="${w}" height="36" rx="18" fill="#fff" stroke="${BLUE}" stroke-width="2.5"/>${textSvg(n1(x + w / 2), y + 24, esc(label), { size: 14, cls: 'is-blue' })}</g>`;
/** A list of numbers short: all of them up to six, else the first two, …, the last. */
const shortList = (xs) =>
  xs.length <= 6 ? xs.map(dec).join(' ; ') : `${dec(xs[0])} ; ${dec(xs[1])} ; \\ldots ; ${dec(xs.at(-1))}`;

// ───────────────────────── rampe: « répéter jusqu'à » ─────────────────────────

const RAMP_OPS = ['>', '=', '<'];
const rampCond = (v) => CMP(RAMP_OPS[v.op], V('vitesse'), v.L);
/** The ramp's run on the bench: its speeds, the value that stopped it, does it stop? PURE. */
export function rampOf(v) {
  const run = rampRun(v.a, v.d, rampCond(v));
  return { speeds: speedsOf(run), last: run.state.vars.vitesse, stops: run.stopped !== 'maxTurns', run };
}

function rampeBench() {
  const R = { x0: 40, k: 5, y: 300 }; // the speed ruler: 0 … 130 km/h
  const rx = (s) => n1(R.x0 + clamp(s, -4, 134) * R.k);
  return {
    tag: 'Touche le « jusqu’à », tire le repère',
    first: { a: 37, d: 7, op: 0, L: 79 },
    vars: [
      { id: 'a', before: 'mettre vitesse à', min: 0, max: 99, size: 2 },
      { id: 'd', before: 'ajouter', after: 'à vitesse', min: -9, max: 9, size: 2 },
      { id: 'L', before: 'jusqu’à vitesse ⊙', min: 0, max: 99, size: 2, hook: 'data-tc-lab-x' },
    ],
    cases: [
      { label: '« > 79 »', set: { a: 37, d: 7, op: 0, L: 79 } },
      { label: '« = 79 »', set: { a: 37, d: 7, op: 1, L: 79 } },
      { label: '« < 79 »', set: { a: 37, d: 7, op: 2, L: 79 } },
      { label: 'Déjà vrai', set: { a: 82, d: 7, op: 0, L: 79 } },
      { label: 'Jamais vrai', set: { a: 26, d: 2, op: 1, L: 27 } },
    ],
    quests: [
      {
        ask: 'Exactement $10$ balles, en partant de $26$.',
        ok: (v) => v.a === 26 && rampOf(v).stops && rampOf(v).speeds.length === 10,
      },
      {
        ask: 'Une rampe qui descend de $88$ par $-6$ jusqu’à moins de $47$.',
        ok: (v) => v.a === 88 && v.d === -6 && RAMP_OPS[v.op] === '<' && v.L === 47,
      },
    ],
    settle: (v) => ({ a: clamp(v.a, 0, 99), d: clamp(v.d, -9, 9), L: clamp(v.L, 0, 99), op: clamp(v.op, 0, 2) }),
    view: VIEW,
    press: { op: (v) => ({ op: (v.op + 1) % 3 }) },
    drag: { stop: ([x]) => ({ L: clamp(Math.round((x - R.x0) / R.k), 0, 99) }) },
    draw: (v) => {
      const { speeds, last, stops } = rampOf(v);
      const op = RAMP_OPS[v.op];
      // the programme, its loop pressed to change the comparator
      const prog = [
        PUT('vitesse', v.a),
        UNTIL(rampCond(v), [{ op: 'launchAt', args: [V('vitesse')] }, ADD('vitesse', v.d)]),
      ];
      let s = scriptSvg(prog, 16, 22, {
        attrs: (path) => (path.length === 1 && path[0] === 1 ? pressed('op') : ''),
      }).svg;
      s += machineSvg(560, 150, { basket: 80 - speeds.length, s: 0.9 });
      // the ruler, the balls, the stop marker
      s += `<line x1="${rx(0)}" y1="${R.y}" x2="${rx(130)}" y2="${R.y}" stroke="${INK}" stroke-width="2"/>`;
      for (let t = 0; t <= 130; t += 10)
        s += `<line x1="${rx(t)}" y1="${R.y}" x2="${rx(t)}" y2="${R.y + 8}" stroke="${INK}" stroke-width="1.5"/>${textSvg(rx(t), R.y + 26, String(t), { size: 15, weight: 600 })}`;
      s += textSvg(rx(130), R.y + 46, 'km/h', { size: 15, weight: 600, anchor: 'end' });
      const seen = new Map();
      speeds.slice(0, 50).forEach((sp) => {
        const h = seen.get(sp) ?? 0;
        seen.set(sp, h + 1);
        s += ballSvg(rx(sp), R.y - 12 - Math.min(h, 6) * 14, 6);
      });
      if (stops && speeds.length < 50)
        s += `<circle cx="${rx(last)}" cy="${R.y - 12}" r="11" fill="none" stroke="${RED}" stroke-width="3"/>`;
      s += `<g data-drag="stop" style="cursor:grab"><line x1="${rx(v.L)}" y1="${R.y - 70}" x2="${rx(v.L)}" y2="${R.y + 4}" stroke="${RED}" stroke-width="3" stroke-dasharray="5 4"/><circle cx="${rx(v.L)}" cy="${R.y - 78}" r="14" fill="#fff" stroke="${RED}" stroke-width="3"/>${textSvg(rx(v.L), R.y - 73, esc(op), { size: 14, cls: 'is-no' })}</g>`;
      const seq = speeds.length ? shortList(speeds) : '';
      return {
        formula: !stops
          ? `$${shortList(speeds.slice(0, 3))} ; \\ldots$ : la condition n’est jamais vraie`
          : speeds.length
            ? `$${seq}$ : la boucle s’arrête à $${dec(last)} ${op} ${v.L}$`
            : `$${dec(v.a)} ${op} ${v.L}$ dès le départ : aucun tour`,
        tone: !stops ? 'no' : '',
        svg: s,
        lines: [
          !stops
            ? 'La boucle ne s’arrêterait pas : le banc l’arrête après $50$ tours.'
            : `$${speeds.length}$ balle${speeds.length > 1 ? 's' : ''} : la condition est testée avant chaque tour.`,
        ],
      };
    },
  };
}

// ───────────────────────── tableau: the sweep and the scoreboard ─────────────────────────

/** Where the « si » of the sweep stands: inside the loop before the aim, at its end, after the loop, before it. */
const SI_PLACES = ['au début de la boucle', 'à la fin de la boucle', 'après la boucle', 'avant la boucle'];
const RESET_PLACES = ['dans « répéter 3 fois »', 'avant tout', 'à chaque point'];
const SWEEP_BALLS = 14;
export const sweepOf = (v) => {
  const si = IF(CMP('>', V('x'), v.max), [PUT('x', v.from)]);
  const body = [AIM, ADD('x', v.step)];
  const inner = v.pos === 0 ? [si, ...body] : v.pos === 1 ? [...body, si] : body;
  const prog = [
    PUT('x', v.from),
    ...(v.pos === 3 ? [si] : []),
    UNTIL(CMP('=', V('balles'), SWEEP_BALLS), inner),
    ...(v.pos === 2 ? [si] : []),
  ];
  const run = machine(prog, { basket: SWEEP_BALLS + 4, count: 'balles', maxTurns: 50 });
  return { prog, aims: run.shots.filter((s) => !s.empty).map((s) => s.x) };
};
export const setOf = (v) => {
  const rule = [POINT, RULE(v.swap ? [A10] : [A15], v.swap ? [A15] : [A10])];
  const inner = UNTIL(CMP('=', V('score'), 50), v.reset === 2 ? [PUT('score', 0), ...rule] : rule);
  const prog =
    v.reset === 1
      ? [PUT('score', 0), REP(v.games, [inner])]
      : [REP(v.games, v.reset === 0 ? [PUT('score', 0), inner] : [inner])];
  const run = boardRun(prog);
  return {
    prog,
    run,
    points: run.state.points,
    won: gamesOf(run),
    stops: run.stopped !== 'maxTurns',
    scores: scoresOf(run),
  };
};

function tableauBench() {
  const k = 34; // the court across: 34 px a metre, its middle at x 520 (the programme on its left)
  const cx = 520;
  const X = (m) => n1(cx + m * k);
  return {
    tag: 'Touche un bloc pour le déplacer',
    first: { mode: 0, pos: 1, from: -2.8, step: 1.4, max: 2.8, games: 3, reset: 0, swap: 0 },
    vars: [
      { id: 'from', before: 'mettre x à', min: -5, max: 0, digits: 1, size: 4 },
      { id: 'step', before: 'ajouter', after: 'à x', min: 0.1, max: 3, digits: 1, size: 3 },
      { id: 'max', before: 'si x >', min: 0, max: 5, digits: 1, size: 3 },
      { id: 'games', before: 'répéter', after: 'fois', min: 1, max: 3, size: 1 },
    ],
    cases: [
      { label: 'Balayage', set: { mode: 0, pos: 1, from: -2.8, step: 1.4, max: 2.8 } },
      { label: 'Si après', set: { mode: 0, pos: 2, from: -2.8, step: 1.4, max: 2.8 } },
      { label: 'Inversées', set: { mode: 1, swap: 1, reset: 0, games: 3 } },
      { label: 'Mini-set', set: { mode: 1, swap: 0, reset: 0, games: 3 } },
    ],
    quests: [
      {
        ask: 'Balaie de $-3{,}3$ à $3{,}3$ par pas de $1{,}1$ : sept visées, toutes dans le court.',
        ok: (v) => {
          if (v.mode !== 0) return false;
          const { aims } = sweepOf(v);
          return (
            new Set(aims).size === 7 && aims.every(inSingles) && Math.min(...aims) === -3.3 && Math.max(...aims) === 3.3
          );
        },
      },
      {
        ask: 'Un set de $2$ jeux : combien de points ? Fais-le jouer au tableau.',
        ok: (v) => v.mode === 1 && v.games === 2 && setOf(v).stops && setOf(v).won === 2,
      },
    ],
    settle: (v) => ({
      from: clamp(v.from, -5, 0),
      step: clamp(v.step, 0.1, 3),
      max: clamp(v.max, 0, 5),
      games: clamp(v.games, 1, 3),
    }),
    view: VIEW,
    press: {
      mode: (v) => ({ mode: v.mode ? 0 : 1 }),
      pos: (v) => ({ pos: (v.pos + 1) % 4 }),
      reset: (v) => ({ reset: (v.reset + 1) % 3 }),
      swap: (v) => ({ swap: v.swap ? 0 : 1 }),
    },
    draw: (v) => {
      let s = pill(410, 6, 290, 'mode', v.mode ? 'Voir la machine du balayage' : 'Voir le tableau des scores');
      if (v.mode === 0) {
        const { prog, aims } = sweepOf(v);
        s += scriptSvg(prog, 16, 14, {
          font: 13,
          attrs: (path, node) => (node.block.op === 'if' ? pressed('pos') : ''),
        }).svg;
        // the court across, the singles lines, the aims one under the other
        s += `<rect x="${X(-5.6)}" y="56" width="${n1(11.2 * k)}" height="300" rx="10" fill="#e6efe3"/><rect x="${X(-5.485)}" y="64" width="${n1(10.97 * k)}" height="284" fill="#dfe9fb"/>`;
        for (const m of [-5.485, -4.115, 4.115, 5.485])
          s += `<line x1="${X(m)}" y1="64" x2="${X(m)}" y2="348" stroke="#fff" stroke-width="3"/>`;
        aims.slice(0, SWEEP_BALLS).forEach((x, i) => {
          const out = !inSingles(x);
          s += out
            ? `<circle cx="${X(clamp(x, -5.5, 5.5))}" cy="${78 + i * 19}" r="7" fill="${RED}"/>`
            : ballSvg(X(x), 78 + i * 19, 7);
        });
        const outs = aims.filter((x) => !inSingles(x)).length;
        return {
          formula: `$x : ${shortList(aims.slice(0, 7))}$`,
          tone: outs ? 'no' : '',
          svg: s,
          lines: [
            `Le « si » est ${SI_PLACES[v.pos]} : ${v.pos < 2 ? 'il est testé à chaque tour.' : 'il n’est testé qu’une fois.'}`,
            outs
              ? `$${outs}$ balle${outs > 1 ? 's' : ''} hors du court (en rouge).`
              : `$${aims.length}$ balles, toutes dans le court.`,
          ],
        };
      }
      const { prog, points, won, stops, scores } = setOf(v);
      s += scriptSvg(prog, 16, 14, {
        font: 13,
        attrs: (path, node) =>
          node.block.op === 'put' ? pressed('reset') : node.block.op === 'ifElse' ? pressed('swap') : '',
      }).svg;
      s += boardSvg(410, 70, { score: scores.at(-1) ?? 0, history: scores, games: won, w: 300, h: 170 });
      const first = scores.slice(0, 6).map((x) => (x === 50 ? '\\text{Jeu}' : String(x)));
      return {
        formula: `$${first.join(' \\to ')}${scores.length > 6 ? ' \\to \\ldots' : ''}$`,
        tone: stops ? '' : 'no',
        svg: s,
        lines: [
          stops
            ? `$${won}$ jeu${won > 1 ? 'x' : ''} en $${points}$ points.`
            : 'Le score n’atteint jamais $50$ : la boucle ne s’arrêterait pas.',
          `« mettre score à 0 » est ${RESET_PLACES[v.reset]}${v.swap ? ' ; les deux branches sont inversées' : ''}.`,
        ],
      };
    },
  };
}

// ───────────────────────── simulation: a random number and a counter ─────────────────────────

export const SIM_OPS = ['≤', '<', '='];
export const SIM_RESET = ['before', 'in', 'none'];
export const SIM_ADD = ['si', 'sinon', 'loop'];
/** The bench's chance: a fixed seed for each setting, so a setting always gives the same run (PURE). */
export const benchRand = (seed) => {
  let x = seed % 2147483647 || 1;
  return () => {
    x = (x * 48271) % 2147483647;
    return (x - 1) / 2147483646;
  };
};
const MORNING = 26; // « revers » still holds the morning's count when nobody puts it back to 0
/** The counter after N turns, turn by turn as the machine runs `simProg` (a test checks they agree). PURE. */
export function simCount(v, rand = benchRand(v.m * 1000 + v.k * 100 + v.N + v.op * 7)) {
  const cmp = SIM_OPS[v.op];
  let c = SIM_RESET[v.reset] === 'none' ? MORNING : 0;
  for (let i = 0; i < v.N; i += 1) {
    const r = 1 + Math.min(v.m - 1, Math.floor(rand() * v.m));
    const hit = cmp === '≤' ? r <= v.k : cmp === '<' ? r < v.k : r === v.k;
    if (SIM_RESET[v.reset] === 'in') c = 0;
    const add = SIM_ADD[v.add];
    if ((add === 'si' && hit) || (add === 'sinon' && !hit) || add === 'loop') c += 1;
  }
  return c;
}

function simulationBench() {
  return {
    tag: 'Touche un bloc pour le changer',
    first: { m: 5, k: 2, op: 0, N: 65, reset: 0, add: 0 },
    vars: [
      { id: 'm', before: 'nombre aléatoire entre 1 et', min: 2, max: 10, size: 2 },
      { id: 'k', before: '⊙', min: 1, max: 10, size: 2 },
      { id: 'N', before: 'répéter', after: 'fois', min: 10, max: 10000, size: 5, hook: 'data-tc-lab-x' },
    ],
    cases: [
      { label: '2 sur 5', set: { m: 5, k: 2, op: 0, reset: 0, add: 0 } },
      { label: '« < 2 »', set: { m: 5, k: 2, op: 1, reset: 0, add: 0 } },
      { label: '3 sur 8', set: { m: 8, k: 3, op: 0, reset: 0, add: 0 } },
      { label: 'Sans remise', set: { m: 5, k: 2, op: 0, reset: 2, add: 0 } },
    ],
    quests: [
      { ask: 'Une condition de probabilité $0{,}75$.', ok: (v) => probOf(v.m, SIM_OPS[v.op], v.k) === 0.75 },
      {
        ask: 'Une issue de probabilité $\\dfrac{1}{6}$, comme un dé.',
        ok: (v) => v.m === 6 && Math.abs(probOf(v.m, SIM_OPS[v.op], v.k) - 1 / 6) < 1e-9,
      },
    ],
    settle: (v) => ({ m: clamp(v.m, 2, 10), k: clamp(v.k, 1, 10), N: clamp(v.N, 10, 10000) }),
    view: VIEW,
    press: {
      op: (v) => ({ op: (v.op + 1) % 3 }),
      reset: (v) => ({ reset: (v.reset + 1) % 3 }),
      add: (v) => ({ add: (v.add + 1) % 3 }),
    },
    draw: (v) => {
      const cmp = SIM_OPS[v.op];
      const c = simCount(v);
      const p = probOf(v.m, cmp, v.k);
      const f = c / v.N;
      const prog = simProg(v.N, {
        reset: SIM_RESET[v.reset],
        add: SIM_ADD[v.add],
        cond: simCond(v.m, cmp, v.k),
      });
      // the whole « si … sinon » in its loop is 366 high at 13 px: drawn at 0,96 (its letters stay above 12 px) so its last arm stays in the 370 of the scene
      let s = `<g transform="translate(16 4) scale(0.96)">${
        scriptSvg(prog, 0, 0, {
          font: 13,
          attrs: (path, node) =>
            node.block.op === 'ifElse'
              ? pressed('op')
              : node.block.op === 'put'
                ? pressed('reset')
                : node.block.op === 'add'
                  ? pressed('add')
                  : '',
        }).svg
      }</g>`;
      // the right column: the two places pressed (a reset forgotten is not drawn: its pill brings it back), the counter, the bar
      s += pill(522, 10, 190, 'reset', `mettre à 0 : ${['avant', 'dedans', 'oublié'][v.reset]}`);
      s += pill(522, 54, 190, 'add', `ajouter 1 : ${['si', 'sinon', 'partout'][v.add]}`);
      s += textSvg(617, 136, `revers : ${fr(c)}`, { size: 24, cls: 'is-blue' });
      s += barSvg(527, 196, { f: Math.min(1, f), w: 180, marks: [{ v: p, t: `probabilité ${fr(r3(p))}` }] });
      const exact = Math.abs(r3(f) - f) < 1e-12;
      return {
        formula: `$\\dfrac{${texN(c)}}{${texN(v.N)}} ${exact ? '=' : '\\approx'} ${dec(f)}$ et $P = \\dfrac{${Math.round(p * v.m)}}{${v.m}}$`,
        tone: SIM_RESET[v.reset] === 'before' && SIM_ADD[v.add] === 'si' ? '' : 'no',
        svg: s,
        lines: [
          SIM_RESET[v.reset] === 'in'
            ? 'Le compteur est remis à $0$ à chaque tour : il ne garde que le dernier.'
            : SIM_RESET[v.reset] === 'none'
              ? `Sans remise à $0$, revers part de ses $${MORNING}$ revers du matin.`
              : SIM_ADD[v.add] === 'si'
                ? 'Le compteur compte les revers : sa fréquence se rapproche de la probabilité quand $N$ grandit.'
                : SIM_ADD[v.add] === 'sinon'
                  ? `Le compteur est dans « sinon » : il compte les coups droits, $${texN(c)}$ sur $${texN(v.N)}$.`
                  : `Le compteur est hors du « si » : il compte toutes les balles, $${texN(c)}$ sur $${texN(v.N)}$.`,
        ],
      };
    },
  };
}

// ───────────────────────── etabli: the trace and ONE change ─────────────────────────

const DOWN_OPS = ['<', '=', '>'];
const PROGS = ['le compte à rebours', 'les jeux', 'trois balles à la fois'];
/** The bench's programme run: its trace rows (or the jeux), its cough. PURE. */
export function benchRun(v) {
  if (v.prog === 1) {
    const run = boardRun(jeuxProg(v.jeux ? 'after' : 'inside'));
    return { rows: [], name: 'jeux', jeux: run.state.vars.jeux, cough: 0, balls: 0, scores: scoresOf(run) };
  }
  const run = v.prog === 2 ? jumpRun(v.per) : downRun(v.start, DOWN_OPS[v.op], v.L, 65);
  const name = v.prog === 2 ? 'balles' : 'b';
  return { rows: traceRows(run, name), name, cough: run.cough, balls: run.state.n, run };
}
const sigOf = (v) => `${v.prog}|${v.start}|${v.op}|${v.L}|${v.jeux}|${v.per}`;

function etabliBench() {
  return {
    tag: 'Déroule la trace, change UN bloc',
    first: { prog: 0, start: 65, op: 0, L: 0, jeux: 0, per: 3, at: 999, sig: '', coughed: 0 },
    vars: [
      { id: 'start', before: 'mettre b à', min: 0, max: 99, size: 2, hook: 'data-tc-lab-x' },
      { id: 'L', before: 'jusqu’à b ⊙', min: -5, max: 99, size: 2 },
      { id: 'per', before: 'balles à la fois :', min: 1, max: 5, size: 1 },
    ],
    cases: [
      { label: 'La toux', set: { prog: 0, start: 65, op: 0, L: 0 } },
      { label: 'Jeux à 12', set: { prog: 1, jeux: 0 } },
      { label: '« = 22 »', set: { prog: 2, per: 3 } },
      { label: 'Départ changé', set: { prog: 0, start: 64, op: 1, L: 0 } },
    ],
    quests: [
      {
        ask: 'La machine a toussé : répare-la, $65$ balles et pas de toux.',
        ok: (v) => {
          if (v.prog !== 0 || !v.coughed) return false;
          const r = benchRun(v);
          return r.cough === 0 && r.balls === 65 && r.run.state.vars.b <= 0;
        },
      },
    ],
    settle: (v) => {
      const sig = sigOf(v);
      const patch = { start: clamp(v.start, 0, 99), L: clamp(v.L, -5, 99), per: clamp(v.per, 1, 5) };
      if (sig === v.sig) return patch;
      const r = benchRun({ ...v, ...patch });
      return { ...patch, sig, at: 999, coughed: v.coughed || (v.prog === 0 && r.cough > 0) ? 1 : 0 };
    },
    view: VIEW,
    press: {
      op: (v) => ({ op: (v.op + 1) % 3 }),
      jeux: (v) => ({ jeux: v.jeux ? 0 : 1 }),
      run: (v, arg) => {
        const n = benchRun(v).rows.length;
        const at = Math.min(v.at, n);
        return {
          at: arg === 'start' ? 1 : arg === 'back' ? Math.max(1, at - 1) : arg === 'next' ? Math.min(n, at + 1) : n,
        };
      },
    },
    draw: (v) => {
      const r = benchRun(v);
      let s = '';
      if (v.prog === 1) {
        const prog = jeuxProg(v.jeux ? 'after' : 'inside');
        s += scriptSvg(prog, 16, 16, {
          font: 13,
          attrs: (path, node) => (node.block.op === 'add' ? pressed('jeux') : ''),
        }).svg;
        s += boardSvg(430, 60, { score: r.scores.at(-1) ?? 0, history: r.scores, games: r.jeux, w: 280, h: 170 });
        return {
          formula: `$\\text{jeux} = ${r.jeux}$`,
          tone: r.jeux === 3 ? '' : 'no',
          svg: s,
          lines: [
            r.jeux === 3
              ? '« ajouter 1 à jeux » est après la boucle des points : un jeu de plus par jeu joué.'
              : '« ajouter 1 à jeux » est dans la boucle des points : il compte les points.',
          ],
        };
      }
      const n = r.rows.length;
      const at = Math.min(v.at, n);
      const row = r.rows[at - 1];
      const prog =
        v.prog === 2
          ? null
          : [PUT('b', v.start), UNTIL(CMP(DOWN_OPS[v.op], V('b'), v.L), [{ op: 'launch' }, ADD('b', -1)])];
      if (prog)
        s += scriptSvg(prog, 8, 10, {
          font: 13,
          attrs: (path) => (path.length === 1 && path[0] === 1 ? pressed('op') : ''),
        }).svg;
      else s += textSvg(16, 40, esc('jusqu’à balles = 22, par paquets'), { size: 15, anchor: 'start' });
      s += machineSvg(120, 340, { basket: Math.max(0, (v.prog === 2 ? 66 : 65) - r.balls), s: 0.8, puff: r.cough > 0 });
      const cond = v.prog === 2 ? 'balles = 22' : `b ${DOWN_OPS[v.op]} ${v.L}`;
      s += traceSvg(282, 0, r.rows, { top: Math.max(0, at - 8), lit: at - 1, name: r.name, w: 300, cond });
      [
        ['start', '⏮'],
        ['back', '◀'],
        ['next', '▶'],
        ['end', '⏭'],
      ].forEach(([k, label], i) => {
        s += `<g ${pressed(`run:${k}`)}><rect x="596" y="${10 + i * 54}" width="112" height="44" rx="12" fill="#fff" stroke="${BLUE}" stroke-width="2.5"/>${textSvg(652, 40 + i * 54, label, { size: 20, cls: 'is-blue' })}</g>`;
      });
      const condTex = v.prog === 2 ? '\\text{balles} = 22' : `b ${DOWN_OPS[v.op]} ${v.L}`;
      return {
        formula: row
          ? `$${r.name === 'b' ? 'b' : '\\text{balles}'} = ${dec(row.v)}$ · $${condTex}$ ${row.test ? 'vraie' : 'fausse'} · ${row.act || 'suite'}`
          : 'Aucune ligne : la condition est vraie dès le départ.',
        tone: r.cough ? 'no' : '',
        svg: s,
        lines: [
          `${PROGS[v.prog][0].toUpperCase()}${PROGS[v.prog].slice(1)} : $${r.balls}$ balle${r.balls > 1 ? 's' : ''}${r.cough ? ', puis un lancer à vide (la toux)' : ''}${v.prog === 2 && r.run.stopped === 'stop' ? ' : le panier se vide avant que balles vaille $22$' : ''}.`,
        ],
      };
    },
  };
}

/** French typography outside the formulas: a no-break space before « : ; ! ? » and inside « » (PURE). */
const nbs = (s) =>
  typeof s === 'string'
    ? s
        .split(/(\$[^$]*\$)/)
        .map((p, i) => (i % 2 ? p : p.replace(/ ([:;!?»])/g, '\u00a0$1').replace(/« /g, '«\u00a0')))
        .join('')
    : s;
const french = (spec) => ({
  ...spec,
  tag: nbs(spec.tag),
  cases: spec.cases?.map((c) => ({ ...c, label: nbs(c.label) })),
  quests: spec.quests?.map((q) => ({ ...q, ask: nbs(q.ask) })),
  vars: spec.vars?.map((f) => ({
    ...f,
    before: nbs(f.before),
    after: typeof f.after === 'function' ? (v) => nbs(f.after(v)) : nbs(f.after),
  })),
  draw: (v) => {
    const d = spec.draw(v);
    return { ...d, lines: d.lines?.map(nbs) };
  },
});

const BENCHES = { rampe: rampeBench, tableau: tableauBench, simulation: simulationBench, etabli: etabliBench };

/** The bench of a window, as data (PURE): `kit2d/bench.js` mounts it. */
export const benchOf = (lab = {}) => french({ prefix: 'tc', kind: lab.kind, ...BENCHES[lab.kind](lab) });
/** kit2d's `spec.labOf`: the window's `lab` (its kind and the story's data) mounted into the fiche's column. */
export const labOf = (box, lab, key, kit) => bench(box, benchOf(lab), kit);
