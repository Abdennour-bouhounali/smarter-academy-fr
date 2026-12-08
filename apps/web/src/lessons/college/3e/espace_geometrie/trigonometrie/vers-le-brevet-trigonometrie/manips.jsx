import { useState } from 'react';
import { Key, Rich } from '../../../../../../features/versLeBrevet/parts';
import { frAll } from '../../../../../../features/versLeBrevet/text';
import './brevet.css';

/**
 * « Vers le brevet — Trigonométrie » — what the unit DRAWS: its three twenty-second manipulations, one per lesson (the
 * two sides a line compares, lit on the triangle; an angle turned until its line takes the quotient of two lengths;
 * the calculation of a length, assembled from a line and an operation), and the pictures of its two solved exercises.
 * `brevet.js` hands each lesson its `Manip`; the feature (`features/versLeBrevet`) mounts them and names none of them.
 * A manipulation is not an exercise: nothing is counted. `tell` gives the robot its sentence (its face, a sound), `win`
 * is the moment the rule shows itself. What he sets is what the board shows, and it stays; after a wrong claim the
 * board says what is wrong with HIS setting and never states the right one. Own numbers (a kite, a shadow, a ladder, a
 * footbridge, a pylon), away from the three lessons' yards, no money; computed by the PURE functions below, which
 * `brevet.test.js` re-computes independently.
 */
const T = frAll({
  again: 'Encore',
  check: 'Valider',
  // the two sides of a line
  sGoal: (r) =>
    `Le triangle $ABC$ est rectangle en $B$. Touche les deux côtés que compare ${NAME[r.line]} de l’angle $${angleTex(r.at)}$.`,
  sCount: (n) =>
    n === 0
      ? 'Aucun côté n’est allumé : un quotient compare deux côtés.'
      : `Un quotient compare deux côtés : tu en as allumé ${n === 1 ? 'un seul' : 'trois'}.`,
  sOther: (r, roles, line) =>
    `Pour l’angle $${angleTex(r.at)}$, tes deux côtés sont ${ROLE[roles[0]]} et ${ROLE[roles[1]]} : leur quotient est ${NAME[line]}, pas ${NAME[r.line]}.`,
  sWin: (r, top, bottom) =>
    `$\\${r.line} ${angleTex(r.at)} = \\dfrac{${top}}{${bottom}}$ : ${ROLE[PAIR[r.line][0]]} sur ${ROLE[PAIR[r.line][1]]}.`,
  sSide: (s) => `le côté ${s}`,
  // the angle turned until its line takes the quotient
  aGoal: (s) =>
    `${s.say} Règle l’angle pour que ${OWN[s.line]} vaille $\\dfrac{${s.top}}{${s.bottom}} = ${num(s.top / s.bottom)}$.`,
  aOff: (s, his) =>
    `À $${his}^\\circ$, ${NAME[s.line]} vaut ${approx(valueOf(s.line, his))} : c’est ${valueOf(s.line, his) > s.top / s.bottom ? 'plus' : 'moins'} que $${num(s.top / s.bottom)}$.`,
  aWin: (s, his) =>
    `$\\${s.line} ${his}^\\circ = ${num(s.top / s.bottom)}$ : l’angle mesure $${his}^\\circ$. La calculatrice le donne d’un coup : $\\arc${s.line}(${num(s.top / s.bottom)}) = ${his}^\\circ$.`,
  aLess: 'un angle plus petit',
  aMore: 'un angle plus grand',
  // the calculation of a length
  cGoal: (t) => `${t.say} Assemble le calcul : choisis la ligne, puis l’opération.`,
  cLine: (t, line) =>
    `Pour l’angle de $${t.a}^\\circ$, ${NAME[line]} compare ${ROLE[PAIR[line][0]]} et ${ROLE[PAIR[line][1]]} : ce ne sont pas les deux côtés de ce problème.`,
  cOp: (t, his) =>
    t.ask === 'hyp'
      ? `Ton calcul donne $${num1(his)}$ m : une hypoténuse plus courte qu’un côté de l’angle droit de $${t.len}$ m, c’est impossible.`
      : `Ton calcul donne $${num1(his)}$ m : un côté de l’angle droit plus long que l’hypoténuse de $${t.len}$ m, c’est impossible.`,
  cWin: (t, line, op, his) =>
    `$${t.len} ${OPS[op]} \\${line} ${t.a}^\\circ \\approx ${num1(his)}$ m : ${NAME[line]} relie ${ROLE[t.known]} et ${ROLE[t.ask]}.`,
  cLineKey: 'changer de ligne',
  cOpKey: 'changer d’opération',
});
/** The names a sentence gives a line and a side. */
const NAME = { cos: 'le cosinus', sin: 'le sinus', tan: 'la tangente' };
const OWN = { cos: 'son cosinus', sin: 'son sinus', tan: 'sa tangente' };
const ROLE = { adj: 'le côté adjacent', opp: 'le côté opposé', hyp: 'l’hypoténuse' };
const OPS = ['\\times', '\\div'];

// ───────────────────────── PURE: the numbers of the three manipulations ─────────────────────────

/** A number in TeX: a decimal comma (two decimals at most); the same to the tenth. */
export function num(v) {
  return String(Math.round(v * 100) / 100).replace('.', '{,}');
}
export function num1(v) {
  return String(Math.round(v * 10) / 10).replace('.', '{,}');
}
const rad = (a) => (a * Math.PI) / 180;
/** The three lines, and the two roles each one compares: its numerator, then its denominator. */
export const LINES = ['cos', 'sin', 'tan'];
export const PAIR = { cos: ['adj', 'hyp'], sin: ['opp', 'hyp'], tan: ['opp', 'adj'] };
/** The line that compares two roles. */
export const lineOf = (a, b) => LINES.find((l) => PAIR[l].includes(a) && PAIR[l].includes(b) && a !== b);
/** The value of a line for an angle in degrees. */
export const valueOf = (line, a) => Math[line](rad(a));
/** « 0,5 » when two decimals write the value, « environ 0,42 » otherwise. */
const approx = (v) => (Math.abs(v - Math.round(v * 100) / 100) < 1e-9 ? `$${num(v)}$` : `environ $${num(v)}$`);

/** The triangle of the first board: right angle at B. A side's role for the acute angle at vertex `at`. */
export const SIDES = ['AB', 'BC', 'AC'];
export const roleOf = (side, at) => (side === 'AC' ? 'hyp' : side.includes(at) ? 'adj' : 'opp');
const angleTex = (at) => (at === 'A' ? '\\widehat{BAC}' : '\\widehat{ACB}');
/** What each round asks: the acute angle looked at, the line whose two sides he lights. */
export const ROUNDS = [
  { at: 'A', line: 'sin' },
  { at: 'C', line: 'cos' },
  { at: 'A', line: 'tan' },
];
/** His lit sides against the line asked: not two sides, the two sides of another line, right. */
export function sidesVerdict(r, lit) {
  if (lit.length !== 2) return { kind: 'count', n: lit.length };
  const roles = lit.map((s) => roleOf(s, r.at));
  const line = lineOf(...roles);
  return line === r.line ? { kind: 'right' } : { kind: 'other', line, roles };
}
/** The side that holds a role, for the angle at `at`. */
export const sideOf = (role, at) => SIDES.find((s) => roleOf(s, at) === role);

/** The angles to find: a line, the two lengths of its quotient (metres), and the place they come from. */
export const SLOPES = [
  { line: 'sin', top: 6, bottom: 12, say: 'Un cerf-volant vole à $6$ m de haut, au bout d’un fil tendu de $12$ m.' },
  { line: 'tan', top: 7, bottom: 7, say: 'Un poteau de $7$ m fait au sol une ombre de $7$ m.' },
  { line: 'cos', top: 3, bottom: 6, say: 'Une échelle de $6$ m est posée contre un mur, son pied à $3$ m du mur.' },
];
export const DIAL = { start: 20, step: 5, min: 10, max: 80 };
/** His angle against the quotient: right, or a line that is more / less than the quotient. */
export function angleVerdict(s, his) {
  const gap = valueOf(s.line, his) - s.top / s.bottom;
  return Math.abs(gap) < 1e-9 ? { kind: 'right' } : { kind: 'off', more: gap > 0 };
}

/** The lengths to compute: the side known (its role, its length in metres), the acute angle, the side asked. */
export const TASKS = [
  {
    known: 'hyp',
    len: 15,
    a: 40,
    ask: 'opp',
    say: 'Une passerelle de $15$ m monte avec un angle de $40^\\circ$. De quelle hauteur monte-t-elle ?',
  },
  {
    known: 'adj',
    len: 9,
    a: 35,
    ask: 'hyp',
    say: 'Un câble est ancré au sol à $9$ m du pied d’un pylône et fait un angle de $35^\\circ$ avec le sol. Quelle est sa longueur ?',
  },
];
/** What his calculation gives: the known length times (op 0) or divided by (op 1) his line of the angle. */
export const resultOf = (t, line, op) => (op === 0 ? t.len * valueOf(line, t.a) : t.len / valueOf(line, t.a));
/** His calculation against the task: a line that does not hold its two sides, the wrong operation, right. */
export function calcVerdict(t, line, op) {
  if (line !== lineOf(t.known, t.ask)) return { kind: 'line' };
  // the known side is the line's denominator: the side asked is the known one TIMES the line; else divided by it
  return op === (PAIR[line][1] === t.known ? 0 : 1) ? { kind: 'right' } : { kind: 'op' };
}

/** The footbridge of the first solved exercise and the chairlift of the second, as their texts give them. */
export const BRIDGE = { hyp: 8, a: 30 };
export const LIFT = { cable: 130, ground: 120, slope: 30 };

// ───────────────────────── the drawing of a right triangle ─────────────────────────
/** The arc of the angle at P between the unit directions u and v. */
const arc = (P, u, v, r) => {
  const sweep = u[0] * v[1] - u[1] * v[0] > 0 ? 1 : 0;
  return `M${P[0] + r * u[0]} ${P[1] + r * u[1]}A${r} ${r} 0 0 ${sweep} ${P[0] + r * v[0]} ${P[1] + r * v[1]}`;
};
const unit = (P, Q) => {
  const d = Math.hypot(Q[0] - P[0], Q[1] - P[1]);
  return [(Q[0] - P[0]) / d, (Q[1] - P[1]) / d];
};
/** The little square of the right angle at B, between the directions of A and C. */
const square = (B, A, C, s = 14) => {
  const [u, v] = [unit(B, A), unit(B, C)];
  return `M${B[0] + s * u[0]} ${B[1] + s * u[1]}l${s * v[0]} ${s * v[1]}l${-s * u[0]} ${-s * u[1]}`;
};
/** A triangle whose angle at A is `a` degrees and whose hypotenuse is `hyp` px long: A at left, B its right angle. */
const shape = (a, hyp, A) => {
  const B = [A[0] + hyp * Math.cos(rad(a)), A[1]];
  return { A, B, C: [B[0], A[1] - hyp * Math.sin(rad(a))] };
};
const ENDS = { AB: ['A', 'B'], BC: ['B', 'C'], AC: ['A', 'C'] };
/** Where a side's label sits: under the ground, right of the upright, above the hypotenuse. */
const labelAt = (P, side) => {
  const [p, q] = ENDS[side].map((k) => P[k]);
  const m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
  if (side === 'AB') return { x: m[0], y: m[1] + 26, textAnchor: 'middle' };
  if (side === 'BC') return { x: m[0] + 14, y: m[1] + 6, textAnchor: 'start' };
  return { x: m[0] - 12, y: m[1] - 10, textAnchor: 'end' };
};
/** A decimal as a drawing writes it (plain text, a comma). */
const plain = (tex) => tex.replace('{,}', ',');

// ───────────────────────── lesson 1: the two sides a line compares ─────────────────────────
const P1 = { A: [110, 196], B: [430, 196], C: [430, 56] };
export function SidesManip({ tell, win }) {
  const [n, setN] = useState(0);
  const r = ROUNDS[n % ROUNDS.length];
  const [lit, setLit] = useState([]);
  const [verdict, setVerdict] = useState(null);
  const done = verdict === 'right';
  const toggle = (side) => {
    if (done) return;
    setLit(lit.includes(side) ? lit.filter((s) => s !== side) : [...lit, side]);
    setVerdict(null);
  };
  const check = () => {
    const v = sidesVerdict(r, lit);
    setVerdict(v.kind);
    if (v.kind === 'right') win(T.sWin(r, sideOf(PAIR[r.line][0], r.at), sideOf(PAIR[r.line][1], r.at)));
    else tell(v.kind === 'count' ? T.sCount(v.n) : T.sOther(r, v.roles, v.line), 'oops', 'bad');
  };
  const again = () => {
    setN(n + 1);
    setLit([]);
    setVerdict(null);
    tell(T.sGoal(ROUNDS[(n + 1) % ROUNDS.length]));
  };
  // his quotient, written the way the line of his two sides orders them
  const his = lit.length === 2 ? lineOf(...lit.map((s) => roleOf(s, r.at))) : null;
  const [top, bottom] = his ? PAIR[his].map((role) => sideOf(role, r.at)) : ['\\,?\\,', '\\,?\\,'];
  const at = P1[r.at];
  const [u, v] = r.at === 'A' ? [unit(at, P1.B), unit(at, P1.C)] : [unit(at, P1.B), unit(at, P1.A)];
  return (
    <div className="vb-manip tg-board" data-tg-board="sides">
      <p className="tg-sign">
        <Rich>{`$\\${r.line} ${angleTex(r.at)} = \\dfrac{${top}}{${bottom}}$`}</Rich>
      </p>
      <p className="tg-goal">
        <Rich>{T.sGoal(r)}</Rich>
      </p>
      <svg
        className="tg-draw"
        viewBox="0 0 560 236"
        role="img"
        aria-label="le triangle rectangle et ses trois côtés"
        data-tg-lit={[...lit].sort().join(',')}
        data-tg-at={r.at}
        data-tg-verdict={verdict ?? ''}
      >
        <path className="tg-fill" d={`M${P1.A}L${P1.B}L${P1.C}Z`} />
        <path className="tg-mark" d={square(P1.B, P1.A, P1.C)} />
        <path className="tg-angle" d={arc(at, u, v, 44)} />
        {SIDES.map((s) => {
          const [p, q] = ENDS[s].map((k) => P1[k]);
          return (
            <g key={s}>
              <line
                className={`tg-side${lit.includes(s) ? ' is-lit' : ''}${done ? ' is-ok' : ''}`}
                x1={p[0]}
                y1={p[1]}
                x2={q[0]}
                y2={q[1]}
              />
              <line className="tg-hit" x1={p[0]} y1={p[1]} x2={q[0]} y2={q[1]} onClick={() => toggle(s)} />
            </g>
          );
        })}
        <text className="tg-name" x={P1.A[0] - 14} y={P1.A[1] + 8} textAnchor="end">
          A
        </text>
        <text className="tg-name" x={P1.B[0] + 12} y={P1.B[1] + 22}>
          B
        </text>
        <text className="tg-name" x={P1.C[0] + 12} y={P1.C[1] - 4}>
          C
        </text>
      </svg>
      <div className="vb-keys">
        {done ? (
          <Key kind="go" data-tg-key="again" onClick={again}>
            {T.again}
          </Key>
        ) : (
          <>
            {SIDES.map((s) => (
              <Key
                key={s}
                data-tg-key={s}
                aria-label={T.sSide(s)}
                aria-pressed={lit.includes(s)}
                className={`vb-key vb-key--mini tg-pick${lit.includes(s) ? ' is-lit' : ''}`}
                onClick={() => toggle(s)}
              >
                {s}
              </Key>
            ))}
            <Key kind="go" data-tg-key="check" onClick={check}>
              {T.check}
            </Key>
          </>
        )}
      </div>
    </div>
  );
}

// ───────────────────────── lesson 2: an angle turned until its line takes the quotient ─────────────────────────
export function AngleManip({ tell, win }) {
  const [n, setN] = useState(0);
  const s = SLOPES[n % SLOPES.length];
  const [his, setHis] = useState(DIAL.start);
  const [verdict, setVerdict] = useState(null);
  const done = verdict === 'right';
  const step = (d) => {
    const v = Math.max(DIAL.min, Math.min(DIAL.max, his + d));
    if (v === his) return;
    setHis(v);
    setVerdict(null);
  };
  const check = () => {
    const v = angleVerdict(s, his);
    setVerdict(v.kind);
    if (v.kind === 'right') win(T.aWin(s, his));
    else tell(T.aOff(s, his), 'oops', 'bad');
  };
  const again = () => {
    setN(n + 1);
    setHis(DIAL.start);
    setVerdict(null);
    tell(T.aGoal(SLOPES[(n + 1) % SLOPES.length]));
  };
  const P = shape(his, 185, [170, 200]);
  const value = valueOf(s.line, his);
  const exact = Math.abs(value - Math.round(value * 100) / 100) < 1e-9;
  return (
    <div className="vb-manip tg-board" data-tg-board="angle">
      <p className="tg-sign">
        <Rich>{`$\\${s.line} ${his}^\\circ ${exact ? '=' : '\\approx'} ${num(value)}$`}</Rich>
      </p>
      <p className="tg-goal">
        <Rich>{T.aGoal(s)}</Rich>
      </p>
      <svg
        className="tg-draw"
        viewBox="0 0 560 236"
        role="img"
        aria-label="le triangle rectangle à ton angle"
        data-tg-his={his}
        data-tg-line={s.line}
        data-tg-verdict={verdict ?? ''}
      >
        <path className="tg-fill" d={`M${P.A}L${P.B}L${P.C}Z`} />
        <path className="tg-mark" d={square(P.B, P.A, P.C)} />
        <path className={`tg-angle${done ? ' is-ok' : ''}`} d={arc(P.A, unit(P.A, P.B), unit(P.A, P.C), 46)} />
        {SIDES.map((side) => {
          const [p, q] = ENDS[side].map((k) => P[k]);
          const lit = PAIR[s.line].includes(roleOf(side, 'A'));
          return (
            <line
              key={side}
              className={`tg-side${lit ? ' is-lit' : ''}${done ? ' is-ok' : ''}`}
              x1={p[0]}
              y1={p[1]}
              x2={q[0]}
              y2={q[1]}
            />
          );
        })}
        <text className="tg-name" x={P.A[0] - 14} y={P.A[1] + 6} textAnchor="end">
          {`${his}°`}
        </text>
      </svg>
      <div className="vb-keys">
        {done ? (
          <Key kind="go" data-tg-key="again" onClick={again}>
            {T.again}
          </Key>
        ) : (
          <>
            <Key kind="mini" data-tg-key="less" aria-label={T.aLess} onClick={() => step(-DIAL.step)}>
              −
            </Key>
            <span className="tg-count">
              <Rich>{`$${his}^\\circ$`}</Rich>
            </span>
            <Key kind="mini" data-tg-key="more" aria-label={T.aMore} onClick={() => step(DIAL.step)}>
              +
            </Key>
            <Key kind="go" data-tg-key="check" onClick={check}>
              {T.check}
            </Key>
          </>
        )}
      </div>
    </div>
  );
}

// ───────────────────────── lesson 3: the calculation of a length, assembled ─────────────────────────
export function CalcManip({ tell, win }) {
  const [n, setN] = useState(0);
  const t = TASKS[n % TASKS.length];
  const [line, setLine] = useState(0);
  const [op, setOp] = useState(0);
  const [verdict, setVerdict] = useState(null);
  const done = verdict === 'right';
  const his = resultOf(t, LINES[line], op);
  const check = () => {
    const v = calcVerdict(t, LINES[line], op);
    setVerdict(v.kind);
    if (v.kind === 'right') win(T.cWin(t, LINES[line], op, his));
    else tell(v.kind === 'line' ? T.cLine(t, LINES[line]) : T.cOp(t, his), 'oops', 'bad');
  };
  const again = () => {
    setN(n + 1);
    setLine(0);
    setOp(0);
    setVerdict(null);
    tell(T.cGoal(TASKS[(n + 1) % TASKS.length]));
  };
  const P = shape(t.a, 215, [150, 204]);
  const known = sideOf(t.known, 'A');
  const asked = sideOf(t.ask, 'A');
  return (
    <div className="vb-manip tg-board" data-tg-board="calc">
      <p className="tg-sign">
        <Rich>{`$${t.len} ${OPS[op]} \\${LINES[line]} ${t.a}^\\circ \\approx ${num1(his)}$`}</Rich>
      </p>
      <p className="tg-goal">
        <Rich>{T.cGoal(t)}</Rich>
      </p>
      <svg
        className="tg-draw"
        viewBox="0 0 560 236"
        role="img"
        aria-label="le triangle rectangle du problème"
        data-tg-line={LINES[line]}
        data-tg-op={op}
        data-tg-verdict={verdict ?? ''}
      >
        <path className="tg-fill" d={`M${P.A}L${P.B}L${P.C}Z`} />
        <path className="tg-mark" d={square(P.B, P.A, P.C)} />
        <path className="tg-angle" d={arc(P.A, unit(P.A, P.B), unit(P.A, P.C), 46)} />
        {SIDES.map((side) => {
          const [p, q] = ENDS[side].map((k) => P[k]);
          return (
            <line
              key={side}
              className={`tg-side${side === known ? ' is-lit' : ''}${side === asked ? ' is-asked' : ''}${done ? ' is-ok' : ''}`}
              x1={p[0]}
              y1={p[1]}
              x2={q[0]}
              y2={q[1]}
            />
          );
        })}
        <text className="tg-name" x={P.A[0] - 14} y={P.A[1] + 6} textAnchor="end">
          {`${t.a}°`}
        </text>
        <text className="tg-len" {...labelAt(P, known)}>
          {`${t.len} m`}
        </text>
        <text className="tg-len tg-len--asked" {...labelAt(P, asked)}>
          {done ? `≈ ${plain(num1(his))} m` : '?'}
        </text>
      </svg>
      <div className="vb-keys">
        {done ? (
          <Key kind="go" data-tg-key="again" onClick={again}>
            {T.again}
          </Key>
        ) : (
          <>
            <Key
              kind="mini"
              data-tg-key="op"
              aria-label={T.cOpKey}
              onClick={() => {
                setOp(1 - op);
                setVerdict(null);
              }}
            >
              {op === 0 ? '×' : '÷'}
            </Key>
            <Key
              kind="mini"
              data-tg-key="line"
              aria-label={T.cLineKey}
              onClick={() => {
                setLine((line + 1) % LINES.length);
                setVerdict(null);
              }}
            >
              {LINES[line]}
            </Key>
            <Key kind="go" data-tg-key="check" onClick={check}>
              {T.check}
            </Key>
          </>
        )}
      </div>
    </div>
  );
}

// ───────────────────────── the pictures of the two solved exercises ─────────────────────────
function Side({ P, ends, lit }) {
  const [p, q] = ends.map((k) => P[k]);
  return <line className={`tg-side${lit ? ' is-lit' : ''}`} x1={p[0]} y1={p[1]} x2={q[0]} y2={q[1]} />;
}
/**
 * The footbridge: the triangle ABC, right angle at B, AC = 8 m, the angle at A of 30°. What is drawn follows the lines
 * written (`shown`): 1 — the two sides of the quotient are lit; 2 — BC takes its length; 3 — AB takes its length;
 * 4 — the angle at C takes its measure.
 */
export function BridgePicture({ shown }) {
  const P = shape(BRIDGE.a, 300, [110, 190]);
  const bc = BRIDGE.hyp * Math.sin(rad(BRIDGE.a));
  const ab = BRIDGE.hyp * Math.cos(rad(BRIDGE.a));
  return (
    <div className="tg-picture" data-tg-shown={shown}>
      <svg className="tg-draw" viewBox="0 0 520 230" role="img" aria-label="la passerelle, le quai et le bateau">
        <path className="tg-fill" d={`M${P.A}L${P.B}L${P.C}Z`} />
        <path className="tg-mark" d={square(P.B, P.A, P.C)} />
        <path className="tg-angle" d={arc(P.A, unit(P.A, P.B), unit(P.A, P.C), 50)} />
        {shown >= 4 && <path className="tg-angle is-ok" d={arc(P.C, unit(P.C, P.B), unit(P.C, P.A), 34)} />}
        <Side P={P} ends={ENDS.AB} lit={shown >= 3} />
        <Side P={P} ends={ENDS.BC} lit={shown >= 1} />
        <Side P={P} ends={ENDS.AC} lit={shown >= 1} />
        <text className="tg-name" x={P.A[0] - 12} y={P.A[1] + 8} textAnchor="end">
          A
        </text>
        <text className="tg-name" x={P.B[0] + 10} y={P.B[1] + 22}>
          B
        </text>
        <text className="tg-name" x={P.C[0] + 10} y={P.C[1] - 6}>
          C
        </text>
        <text className="tg-len" x={P.A[0] + 62} y={P.A[1] - 8}>
          {`${BRIDGE.a}°`}
        </text>
        <text className="tg-len" {...labelAt(P, 'AC')}>
          {`${BRIDGE.hyp} m`}
        </text>
        {shown >= 2 && (
          <text className="tg-len tg-len--asked" data-tg-note="bc" {...labelAt(P, 'BC')}>
            {`${plain(num(bc))} m`}
          </text>
        )}
        {shown >= 3 && (
          <text className="tg-len tg-len--asked" data-tg-note="ab" {...labelAt(P, 'AB')}>
            {`≈ ${plain(num1(ab))} m`}
          </text>
        )}
        {shown >= 4 && (
          <text className="tg-len tg-len--asked" data-tg-note="c" x={P.C[0] - 16} y={P.C[1] + 58} textAnchor="end">
            {`${90 - BRIDGE.a}°`}
          </text>
        )}
      </svg>
    </div>
  );
}

/**
 * The chairlift and the ski run: two right triangles on the same height [BC]. `shown`: 1 — BC takes its length;
 * 2 — the angle at A takes its measure; 3 — the two sides of the quotient in BCD are lit; 4 — CD takes its length.
 */
export function LiftPicture({ shown }) {
  const high = Math.sqrt(LIFT.cable ** 2 - LIFT.ground ** 2);
  const run = high / Math.sin(rad(LIFT.slope));
  const far = high / Math.tan(rad(LIFT.slope));
  const k = 2.1;
  const P = { A: [40, 196], B: [40 + LIFT.ground * k, 196], C: [40 + LIFT.ground * k, 196 - high * k] };
  P.D = [P.B[0] + far * k, 196];
  const angle = (Math.acos(LIFT.ground / LIFT.cable) * 180) / Math.PI;
  return (
    <div className="tg-picture" data-tg-shown={shown}>
      <svg className="tg-draw" viewBox="0 0 520 230" role="img" aria-label="le télésiège, le sommet et la piste">
        <path className="tg-fill" d={`M${P.A}L${P.D}L${P.C}Z`} />
        <path className="tg-mark" d={square(P.B, P.A, P.C)} />
        <path className={`tg-angle${shown >= 2 ? ' is-ok' : ''}`} d={arc(P.A, unit(P.A, P.B), unit(P.A, P.C), 56)} />
        <path className="tg-angle" d={arc(P.D, unit(P.D, P.B), unit(P.D, P.C), 40)} />
        <Side P={P} ends={['A', 'B']} lit={false} />
        <Side P={P} ends={['B', 'D']} lit={false} />
        <Side P={P} ends={['A', 'C']} lit={false} />
        <Side P={P} ends={['B', 'C']} lit={shown >= 1} />
        <Side P={P} ends={['C', 'D']} lit={shown >= 3} />
        <text className="tg-name" x={P.A[0] - 10} y={P.A[1] + 8} textAnchor="end">
          A
        </text>
        <text className="tg-name" x={P.B[0]} y={P.B[1] + 24} textAnchor="middle">
          B
        </text>
        <text className="tg-name" x={P.C[0]} y={P.C[1] - 10} textAnchor="middle">
          C
        </text>
        <text className="tg-name" x={P.D[0] + 10} y={P.D[1] + 8}>
          D
        </text>
        <text className="tg-len" x={(P.A[0] + P.B[0]) / 2} y={P.A[1] + 24} textAnchor="middle">
          {`${LIFT.ground} m`}
        </text>
        <text className="tg-len" x={(P.A[0] + P.C[0]) / 2 - 10} y={(P.A[1] + P.C[1]) / 2 - 12} textAnchor="end">
          {`${LIFT.cable} m`}
        </text>
        <text className="tg-len" x={P.D[0] - 46} y={P.D[1] - 8} textAnchor="end">
          {`${LIFT.slope}°`}
        </text>
        {shown >= 1 && (
          <text className="tg-len tg-len--asked" data-tg-note="bc" x={P.B[0] + 8} y={(P.B[1] + P.C[1]) / 2 + 12}>
            {`${Math.round(high)} m`}
          </text>
        )}
        {shown >= 2 && (
          <text className="tg-len tg-len--asked" data-tg-note="a" x={P.A[0] + 64} y={P.A[1] - 8}>
            {`≈ ${Math.round(angle)}°`}
          </text>
        )}
        {shown >= 4 && (
          <text
            className="tg-len tg-len--asked"
            data-tg-note="cd"
            x={(P.C[0] + P.D[0]) / 2 + 10}
            y={(P.C[1] + P.D[1]) / 2 - 10}
          >
            {`${Math.round(run)} m`}
          </text>
        )}
      </svg>
    </div>
  );
}
