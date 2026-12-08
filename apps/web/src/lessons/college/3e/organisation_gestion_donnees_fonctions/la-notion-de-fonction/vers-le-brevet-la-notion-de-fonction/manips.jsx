import { useMemo, useState } from 'react';
import { Key, Rich } from '../../../../../../features/versLeBrevet/parts';
import { fr, frAll } from '../../../../../../features/versLeBrevet/text';
import './brevet.css';

/**
 * « Vers le brevet — La notion de fonction » — what the unit DRAWS: its three twenty-second manipulations, one per
 * lesson, in the picture of the unit's world « La galerie des nombres » (a kiosk where a number goes in and one comes
 * out, a curve read with a level line, the ticket read backwards), and the pictures of its solved exercises.
 * `brevet.js` hands each lesson its `Manip`; the feature (`features/versLeBrevet`) mounts them and names none of them.
 * A manipulation is not an exercise: nothing is counted. `tell` gives the robot its sentence (its face, a sound), `win`
 * is the moment the rule shows itself. What he sets is what the board shows, and it stays; after a wrong claim the
 * board says what is wrong with HIS setting and never shows or states the right one. Every list of choices is dealt
 * anew at display. Own numbers (`k : x ↦ 3x + 2` and its own curve, the unit's reserved ones); computed by the PURE
 * functions below, which `brevet.test.js` re-computes independently.
 */
const T = frAll({
  steps: 'Les étapes de la rédaction',
  again: 'Encore',
  // the kiosk
  kTicketGoal: (x) => `Tu réserves $${x}$ h d’escalade. Quel ticket la borne imprime-t-elle ?`,
  kWhyOrder: (x, v) =>
    `Ton ticket dit $${v}$ €, c’est $3 \\times (${x} + 2)$ : tu as ajouté $2$ avant de multiplier. Regarde l’ordre des modules.`,
  kWhyGlued: (x, v) =>
    `Ton ticket dit $${v}$ €, c’est $3${x} + 2$ : le premier module ne colle pas le $3$ devant le $${x}$, il multiplie.`,
  kTicketWin: (x, v) => `$k(${x}) = 3 \\times ${x} + 2 = ${v}$ : $${v}$ est l’image de $${x}$ par $k$.`,
  kPriceGoal: (t) => `Le ticket affiche $${t}$ €. Combien d’heures a-t-on réservées ?`,
  kRun: 'Lancer la borne',
  kTry: (x, v, t) => `Avec $${x}$ h, la borne affiche $${v}$ €, pas $${t}$ €. Faut-il plus d’heures, ou moins ?`,
  kPriceWin: (x, t) =>
    `$k(${x}) = ${t}$ : $${t}$ est l’image de $${x}$, et $${x}$ est un antécédent de $${t}$. Ici, on lit la borne à l’envers.`,
  kSet: (x) => `Tu entres $${x}$ h. Lance la borne pour voir ce qui sort.`,
  kTimes: '3 € par heure',
  kPlus: '2 € les chaussons',
  kTries: 'Tes essais',
  // the curve
  cGoal: (y) => `Plante un drapeau à chaque minute où la file compte $${y}$ élèves.`,
  cFlag: 'Planter un drapeau',
  cUnflag: 'Retirer le drapeau',
  cCheck: 'Valider',
  cNone: 'Aucun drapeau : déplace le curseur et plantes-en au moins un.',
  cWrong: (t, v, y) =>
    `À $${t}$ min, la file compte $${v}$ élèves, pas $${y}$ : ce drapeau n’est pas sur la ligne. Retire-le.`,
  cMissing: 'Tes drapeaux sont sur la ligne, mais la ligne touche la courbe ailleurs aussi.',
  cWin: (y, ts) =>
    `$${ts.map((t) => `q(${t})`).join(' = ')} = ${y}$ : $${y}$ a ${ts.length === 2 ? 'deux antécédents' : `${ts.length} antécédents`}, $${ts.join('$ et $')}$. Une image, plusieurs antécédents.`,
  cX: 'minutes après 12 h',
  cY: 'élèves',
  // the return pipe
  pGoal: (target) => `La borne a affiché $${target}$. Range deux opérations dans le tuyau du retour, puis remonte.`,
  pFill: 'Touche une opération pour la mettre dans le tuyau ; touche une case pleine pour la vider.',
  pRun: 'Remonter',
  pFull: 'Le tuyau est plein : vide une case pour changer.',
  pWrong: (name, x, out, target) =>
    `Avec $x ${x.exact ? '=' : '\\approx'} ${x.tex}$, la borne affiche $${name}(x) ${out.exact ? '=' : '\\approx'} ${out.tex}$, pas $${target}$. Quelle opération la borne fait-elle en dernier ?`,
  pWin: (name, x, target) =>
    `$${name}(${x}) = ${target}$ : la vérification tombe juste. On a défait la dernière opération d’abord.`,
  pBack: 'le retour',
  pForward: 'la vérification',
});

// ───────────────────────── PURE: the numbers of the three manipulations ─────────────────────────

/** A number in TeX: decimal comma, two decimals at most; `exact` says whether it was rounded. */
export function numTex(v) {
  const r = Math.round(v * 100) / 100;
  const exact = Math.abs(r - v) < 1e-9;
  return { exact, tex: String(r).replace('.', '{,}') };
}

/** An operation of a function: ['times' | 'plus' | 'minus' | 'div', n]. */
export const applyOp = ([kind, n], v) =>
  kind === 'times' ? v * n : kind === 'plus' ? v + n : kind === 'minus' ? v - n : v / n;
const opTex = ([kind, n]) =>
  kind === 'times' ? `\\times ${n}` : kind === 'plus' ? `+ ${n}` : kind === 'minus' ? `- ${n}` : `\\div ${n}`;
/** The operation that undoes `op`. */
export const undo = ([kind, n]) => [{ times: 'div', div: 'times', plus: 'minus', minus: 'plus' }[kind], n];

/** The kiosk of the unit: k : x ↦ 3x + 2 (3 € an hour of climbing, 2 € the climbing shoes). */
const K_OPS = [
  ['times', 3],
  ['plus', 2],
];
export const k = (x) => K_OPS.reduce((v, op) => applyOp(op, v), x);
/** Its rounds: the ticket of `x` to choose, then the order that costs `target`. */
export const KIOSK = [
  { x: 4, target: 26 },
  { x: 6, target: 17 },
];
/** The three tickets offered for x: the right one, the steps in the wrong order, the 3 glued in front of x. */
export const ticketsOf = (x) => [
  { kind: 'right', v: k(x) },
  { kind: 'order', v: 3 * (x + 2) },
  { kind: 'glued', v: Number(`3${x}`) + 2 },
];
export const K_MIN = 0;
export const K_MAX = 12;

/** The canteen queue: q(t) students waiting, t minutes after 12 h (0 ⩽ t ⩽ 10). */
export const q = (t) => 2 * t * (10 - t);
const Q_MAX_T = 10;
export const LEVELS = [42, 32];
export const antecedentsOf = (y) => Array.from({ length: Q_MAX_T + 1 }, (_, t) => t).filter((t) => q(t) === y);
/** What his flags are, for the level `y`: none, the first wrong one, some missing, or right. */
export function flagVerdict(y, flags) {
  if (flags.length === 0) return { kind: 'none' };
  const wrong = [...flags].sort((a, b) => a - b).find((t) => q(t) !== y);
  if (wrong !== undefined) return { kind: 'wrong', t: wrong, v: q(wrong) };
  if (flags.length < antecedentsOf(y).length) return { kind: 'missing' };
  return { kind: 'right' };
}

/** The return pipes: a function, the number that came out; the student orders two of four operations. */
export const PIPES = [
  { name: 'k', ops: K_OPS, target: 20 },
  {
    name: 'm',
    ops: [
      ['times', 5],
      ['minus', 3],
    ],
    target: 32,
  },
];
/** The four tokens of a pipe: the two undoing operations and the function's own two. */
export const tokensOf = (pipe) => [...pipe.ops.map(undo), ...pipe.ops];
/** His two operations run back from the target, then his result is fed forward: `ok` when it gives the target. */
export function runBack(pipe, slots) {
  const mid = applyOp(slots[0], pipe.target);
  const x = applyOp(slots[1], mid);
  const out = pipe.ops.reduce((v, op) => applyOp(op, v), x);
  return { mid, x, out, ok: Math.abs(out - pipe.target) < 1e-9 };
}
const pipeTex = (pipe) => {
  const [[, a], [kind, b]] = pipe.ops;
  return `${a}x ${kind === 'plus' ? '+' : '-'} ${b}`;
};

/** The order in which `n` things are shown, dealt anew (the right one never sits at a place he can learn). */
const deal = (n) =>
  Array.from({ length: n }, (_, i) => [Math.random(), i])
    .sort((u, w) => u[0] - w[0])
    .map((p) => p[1]);

// ───────────────────────── the kiosk: image, then an antecedent by trying ─────────────────────────
function Kiosk({ x, mid, out, outClass = '' }) {
  return (
    <div className="nf-kiosk" aria-label="la borne">
      <span className="nf-bulb nf-bulb--in" data-nf-x={x ?? ''}>
        <Rich>{x === null ? '$x$' : `$${x}$`}</Rich>
      </span>
      <span className="nf-arrow">→</span>
      <span className="nf-module">
        <Rich>{`$\\times 3$`}</Rich>
        <small>{T.kTimes}</small>
      </span>
      <span className="nf-bulb">
        <Rich>{mid === null ? '' : `$${mid}$`}</Rich>
      </span>
      <span className="nf-arrow">→</span>
      <span className="nf-module">
        <Rich>{`$+ 2$`}</Rich>
        <small>{T.kPlus}</small>
      </span>
      <span className="nf-arrow">→</span>
      <span className={`nf-bulb nf-bulb--out ${outClass}`} data-nf-out={out ?? ''}>
        <Rich>{out === null ? '' : `$${out}$ €`}</Rich>
      </span>
    </div>
  );
}

export function KioskManip({ tell, win }) {
  const [r, setR] = useState(0);
  const round = KIOSK[r % KIOSK.length];
  const [phase, setPhase] = useState('ticket'); // ticket · price · done
  const [picked, setPicked] = useState(null); // the ticket he chose (index in ticketsOf)
  const [refused, setRefused] = useState([]);
  const [x, setX] = useState(K_MIN);
  const [ran, setRan] = useState(null); // the x the kiosk last ran in the price phase
  const [tries, setTries] = useState([]);
  const tickets = ticketsOf(round.x);
  // eslint-disable-next-line react-hooks/exhaustive-deps -- dealt once per round
  const order = useMemo(() => deal(tickets.length), [r]);

  const pick = (i) => {
    setPicked(i);
    const t = tickets[i];
    if (t.kind === 'right') {
      setPhase('price');
      setRefused([]);
      setX(round.x); // the kiosk runs the x of the ticket: he starts from there
      setRan(round.x);
      setTries([round.x]);
      tell(fr(`${T.kTicketWin(round.x, t.v)} ${T.kPriceGoal(round.target)}`), 'idle', 'good');
      return;
    }
    setRefused((s) => (s.includes(i) ? s : [...s, i]));
    tell(t.kind === 'order' ? T.kWhyOrder(round.x, t.v) : T.kWhyGlued(round.x, t.v), 'oops', 'bad');
  };
  const step = (d) => {
    const v = Math.max(K_MIN, Math.min(K_MAX, x + d));
    if (v === x) return;
    setX(v);
    setRan(null);
    tell(T.kSet(v));
  };
  const run = () => {
    setRan(x);
    setTries((s) => [...s.filter((p) => p !== x), x].slice(-4));
    if (k(x) === round.target) {
      setPhase('done');
      win(T.kPriceWin(x, round.target));
      return;
    }
    tell(T.kTry(x, k(x), round.target), 'oops', 'bad');
  };
  const again = () => {
    const next = KIOSK[(r + 1) % KIOSK.length];
    setR(r + 1);
    setPhase('ticket');
    setPicked(null);
    setRefused([]);
    setX(K_MIN);
    setRan(null);
    setTries([]);
    tell(T.kTicketGoal(next.x));
  };

  const ticketPhase = phase === 'ticket';
  const shownX = ticketPhase ? round.x : x;
  const shownRun = ticketPhase ? null : ran;
  const outTicket = ticketPhase && picked !== null ? tickets[picked].v : null;
  return (
    <div className="vb-manip nf-board" data-nf-phase={phase}>
      <p className="nf-sign">
        <Rich>{ticketPhase ? '$k : x \\mapsto 3x + 2$' : `$k(x) = ${round.target}$`}</Rich>
      </p>
      <p className="nf-goal">
        <Rich>{ticketPhase ? T.kTicketGoal(round.x) : T.kPriceGoal(round.target)}</Rich>
      </p>
      <Kiosk
        x={shownX}
        mid={ticketPhase ? null : shownRun === null ? null : shownRun * 3}
        out={ticketPhase ? outTicket : shownRun === null ? null : k(shownRun)}
        outClass={
          ticketPhase && picked !== null && refused.includes(picked)
            ? 'is-refused'
            : !ticketPhase && shownRun !== null && k(shownRun) !== round.target
              ? 'is-refused'
              : ''
        }
      />
      {!ticketPhase && (
        <div className="nf-tries" aria-label={T.kTries}>
          <span className="nf-tries__h">{T.kTries}</span>
          {tries.map((p) => (
            <span key={p} className={`nf-try${k(p) === round.target ? ' is-ok' : ''}`}>
              <Rich>{`$k(${p}) = ${k(p)}$`}</Rich>
            </span>
          ))}
        </div>
      )}
      <div className="vb-keys">
        {ticketPhase &&
          order.map((i) => (
            <Key
              key={tickets[i].kind}
              kind="mini"
              className={`vb-key vb-key--mini nf-ticket${refused.includes(i) ? ' is-refused' : ''}`}
              data-nf-ticket={tickets[i].kind}
              aria-pressed={picked === i}
              onClick={() => pick(i)}
            >
              <Rich>{`$${tickets[i].v}$ €`}</Rich>
            </Key>
          ))}
        {phase === 'price' && (
          <>
            <Key kind="mini" data-nf-key="minus" onClick={() => step(-1)}>
              <Rich>{'$-\\,1$ h'}</Rich>
            </Key>
            <span className="nf-count" data-nf-hours={x}>
              <Rich>{`$x = ${x}$`}</Rich>
            </span>
            <Key kind="mini" data-nf-key="plus" onClick={() => step(1)}>
              <Rich>{'$+\\,1$ h'}</Rich>
            </Key>
            <Key kind="go" data-nf-key="run" onClick={run}>
              {T.kRun}
            </Key>
          </>
        )}
        {phase === 'done' && (
          <Key kind="go" data-nf-key="again" onClick={again}>
            {T.again}
          </Key>
        )}
      </div>
    </div>
  );
}

// ───────────────────────── the curve: every antecedent on a level line ─────────────────────────
const CW = 560;
const CH = 280;
const C0 = { x: 52, y: 238 }; // the origin
const SX = 48; // one minute
const SY = 3.6; // one student
const Y_TOP = 60;
const px = (t) => C0.x + t * SX;
const py = (v) => C0.y - v * SY;
const Q_PATH = Array.from({ length: 101 }, (_, i) => i / 10)
  .map((t, i) => `${i ? 'L' : 'M'}${px(t).toFixed(1)} ${py(q(t)).toFixed(1)}`)
  .join('');

export function CurveManip({ tell, win }) {
  const [r, setR] = useState(0);
  const y = LEVELS[r % LEVELS.length];
  const [cur, setCur] = useState(0);
  const [flags, setFlags] = useState([]);
  const [done, setDone] = useState(false);
  const has = flags.includes(cur);
  const move = (d) => {
    const v = Math.max(0, Math.min(Q_MAX_T, cur + d));
    if (v === cur) return;
    setCur(v);
  };
  const toggle = () => {
    setFlags((s) => (has ? s.filter((t) => t !== cur) : [...s, cur]));
    tell(T.cGoal(y));
  };
  const check = () => {
    const v = flagVerdict(y, flags);
    if (v.kind === 'right') {
      setDone(true);
      win(
        T.cWin(
          y,
          [...flags].sort((a, b) => a - b),
        ),
      );
      return;
    }
    tell(v.kind === 'none' ? T.cNone : v.kind === 'wrong' ? T.cWrong(v.t, v.v, y) : T.cMissing, 'oops', 'bad');
  };
  const again = () => {
    setR(r + 1);
    setCur(0);
    setFlags([]);
    setDone(false);
    tell(T.cGoal(LEVELS[(r + 1) % LEVELS.length]));
  };
  return (
    <div className="vb-manip nf-board">
      <p className="nf-sign">
        <Rich>{'$q(t) = 2t(10 - t)$'}</Rich>
      </p>
      <p className="nf-goal">
        <Rich>{T.cGoal(y)}</Rich>
      </p>
      <svg
        className="nf-curve"
        viewBox={`0 0 ${CW} ${CH}`}
        role="img"
        aria-label={`la courbe de la file d’attente, la ligne à ${y} élèves`}
        data-nf-cursor={cur}
        data-nf-flags={[...flags].sort((a, b) => a - b).join(',')}
      >
        {Array.from({ length: Y_TOP / 10 + 1 }, (_, i) => i * 10).map((v) => (
          <g key={`y${v}`}>
            <line className="nf-grid" x1={C0.x} x2={px(Q_MAX_T)} y1={py(v)} y2={py(v)} />
            <text className="nf-tick" x={C0.x - 8} y={py(v) + 5} textAnchor="end">
              {v}
            </text>
          </g>
        ))}
        {Array.from({ length: Q_MAX_T + 1 }, (_, t) => t).map((t) => (
          <g key={`x${t}`}>
            <line className="nf-grid" x1={px(t)} x2={px(t)} y1={py(0)} y2={py(Y_TOP)} />
            <text className="nf-tick" x={px(t)} y={C0.y + 20} textAnchor="middle">
              {t}
            </text>
          </g>
        ))}
        <line className="nf-axis" x1={C0.x} x2={px(Q_MAX_T) + 14} y1={C0.y} y2={C0.y} />
        <line className="nf-axis" x1={C0.x} x2={C0.x} y1={C0.y} y2={py(Y_TOP) - 10} />
        <text className="nf-axis__name" x={px(Q_MAX_T) + 14} y={C0.y + 38} textAnchor="end">
          {T.cX}
        </text>
        <text className="nf-axis__name" x={C0.x + 8} y={py(Y_TOP) - 2}>
          {T.cY}
        </text>
        <path className="nf-path" d={Q_PATH} />
        <line className="nf-level" x1={C0.x} x2={px(Q_MAX_T)} y1={py(y)} y2={py(y)} />
        <text className="nf-level__name" x={px(Q_MAX_T) + 6} y={py(y) + 5}>
          {y}
        </text>
        <line className="nf-cursor" x1={px(cur)} x2={px(cur)} y1={C0.y} y2={py(q(cur))} />
        <circle className="nf-dot" cx={px(cur)} cy={py(q(cur))} r="7" />
        {flags.map((t) => (
          <g key={t} className={`nf-flag${done ? ' is-ok' : ''}`} transform={`translate(${px(t)} ${C0.y})`}>
            <line x1="0" x2="0" y1="0" y2="-30" />
            <path d="M0 -30 L18 -24 L0 -18 Z" />
          </g>
        ))}
      </svg>
      <div className="vb-keys">
        {done ? (
          <Key kind="go" data-nf-key="again" onClick={again}>
            {T.again}
          </Key>
        ) : (
          <>
            <Key kind="mini" data-nf-key="left" aria-label="une minute plus tôt" onClick={() => move(-1)}>
              ◀
            </Key>
            <Key kind="mini" data-nf-key="right" aria-label="une minute plus tard" onClick={() => move(1)}>
              ▶
            </Key>
            <Key kind="main" data-nf-key="flag" onClick={toggle}>
              {has ? T.cUnflag : T.cFlag}
            </Key>
            <Key kind="go" data-nf-key="check" onClick={check}>
              {T.cCheck}
            </Key>
          </>
        )}
      </div>
    </div>
  );
}

// ───────────────────────── the return pipe: undo the last operation first ─────────────────────────
const tokenId = ([kind, n]) => `${kind}-${n}`;

export function PipeManip({ tell, win }) {
  const [r, setR] = useState(0);
  const pipe = PIPES[r % PIPES.length];
  const tokens = tokensOf(pipe);
  // eslint-disable-next-line react-hooks/exhaustive-deps -- dealt once per round
  const order = useMemo(() => deal(tokens.length), [r]);
  const [slots, setSlots] = useState([null, null]); // indexes into `tokens`
  const [run, setRun] = useState(null); // the result of HIS last run, kept on the bulbs
  const [done, setDone] = useState(false);
  const put = (i) => {
    const at = slots.indexOf(null);
    if (at < 0) {
      tell(T.pFull, 'oops', 'bad');
      return;
    }
    setSlots(slots.map((s, j) => (j === at ? i : s)));
    setRun(null);
  };
  const empty = (j) => {
    if (slots[j] === null || done) return;
    setSlots(slots.map((s, i) => (i === j ? null : s)));
    setRun(null);
  };
  const climb = () => {
    if (slots.includes(null)) {
      tell(T.pFill, 'oops', 'bad');
      return;
    }
    const res = runBack(
      pipe,
      slots.map((i) => tokens[i]),
    );
    setRun(res);
    if (res.ok) {
      setDone(true);
      win(T.pWin(pipe.name, numTex(res.x).tex, pipe.target));
      return;
    }
    tell(T.pWrong(pipe.name, numTex(res.x), numTex(res.out), pipe.target), 'oops', 'bad');
  };
  const again = () => {
    const next = PIPES[(r + 1) % PIPES.length];
    setR(r + 1);
    setSlots([null, null]);
    setRun(null);
    setDone(false);
    tell(T.pGoal(next.target));
  };
  const bulb = (v) => (v === null ? '' : `$${numTex(v).exact ? '' : '\\approx '}${numTex(v).tex}$`);
  return (
    <div className="vb-manip nf-board" data-nf-pipe={r % PIPES.length}>
      <p className="nf-sign">
        <Rich>{`$${pipe.name} : x \\mapsto ${pipeTex(pipe)} \\qquad ${pipe.name}(x) = ${pipe.target}$`}</Rich>
      </p>
      <p className="nf-goal">
        <Rich>{T.pGoal(pipe.target)}</Rich>
      </p>
      <div className="nf-pipe">
        <span className="nf-pipe__name">{T.pBack}</span>
        <span className="nf-bulb nf-bulb--out">
          <Rich>{`$${pipe.target}$`}</Rich>
        </span>
        {[0, 1].map((j) => (
          <span key={j} className="nf-pipe__step">
            <span className="nf-arrow">→</span>
            <button
              type="button"
              className={`nf-slot${slots[j] === null ? ' is-empty' : ''}`}
              data-nf-slot={j}
              onClick={() => empty(j)}
            >
              {slots[j] === null ? '?' : <Rich>{`$${opTex(tokens[slots[j]])}$`}</Rich>}
            </button>
            <span className="nf-arrow">→</span>
            <span
              className={`nf-bulb${j === 1 ? ' nf-bulb--in' : ''}`}
              data-nf-x={j === 1 && run ? numTex(run.x).tex : undefined}
            >
              <Rich>{run ? bulb(j === 0 ? run.mid : run.x) : ''}</Rich>
            </span>
          </span>
        ))}
      </div>
      <div className="nf-pipe nf-pipe--check">
        <span className="nf-pipe__name">{T.pForward}</span>
        <span className="nf-bulb nf-bulb--in">
          <Rich>{run ? bulb(run.x) : '$x$'}</Rich>
        </span>
        {pipe.ops.map((op) => (
          <span key={tokenId(op)} className="nf-pipe__step">
            <span className="nf-arrow">→</span>
            <span className="nf-module">
              <Rich>{`$${opTex(op)}$`}</Rich>
            </span>
          </span>
        ))}
        <span className="nf-arrow">→</span>
        <span
          className={`nf-bulb nf-bulb--out${run && !run.ok ? ' is-refused' : ''}${run && run.ok ? ' is-ok' : ''}`}
          data-nf-out={run ? numTex(run.out).tex : ''}
        >
          <Rich>{run ? bulb(run.out) : ''}</Rich>
        </span>
      </div>
      <div className="vb-keys">
        {done ? (
          <Key kind="go" data-nf-key="again" onClick={again}>
            {T.again}
          </Key>
        ) : (
          <>
            {order.map((i) => (
              <Key
                key={tokenId(tokens[i])}
                kind="mini"
                className="vb-key vb-key--mini nf-token"
                data-nf-token={tokenId(tokens[i])}
                disabled={slots.includes(i)}
                onClick={() => put(i)}
              >
                <Rich>{`$${opTex(tokens[i])}$`}</Rich>
              </Key>
            ))}
            <Key kind="go" data-nf-key="run" onClick={climb}>
              {T.pRun}
            </Key>
          </>
        )}
      </div>
    </div>
  );
}

// ───────────────────────── the pictures of the solved exercises ─────────────────────────

/** The steps of a solved exercise: `steps` (one per line), ticked up to `shown` (the lines written). */
export function StepsPicture({ steps, shown }) {
  return (
    <div className="vb-control">
      <h4>{T.steps}</h4>
      <table>
        <tbody>
          {steps.map((s, i) => (
            <tr key={s} className={i < shown ? 'is-line' : undefined}>
              <td className={i < shown ? 'is-ok' : undefined} style={{ width: '3.2rem' }}>
                {i < shown ? '✓' : i + 1}
              </td>
              <td style={{ textAlign: 'start', fontSize: '1.25rem' }}>{fr(s)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** The mountain-bike track: a(x) = 10x(6 − x) + 20, its altitude in m at x km from the start (0 ⩽ x ⩽ 6). */
export const a = (x) => 10 * x * (6 - x) + 20;
const TW = 520;
const TH = 330;
const T0 = { x: 64, y: 290 };
const TX = 72; // one km
const TY = 2; // one m
const tx = (v) => T0.x + v * TX;
const ty = (v) => T0.y - v * TY;
const A_PATH = Array.from({ length: 61 }, (_, i) => i / 10)
  .map((v, i) => `${i ? 'L' : 'M'}${tx(v).toFixed(1)} ${ty(a(v)).toFixed(1)}`)
  .join('');

/**
 * The curve of the track, as the paper gives it; each line written adds its reading: the image of `image` (line 1),
 * the level line of `level` and its antecedents (line 2), the point checked by calculation (line 3).
 */
export function TrackPicture({ image, level, check, shown, xLabel, yLabel }) {
  const ants = [0, 1, 2, 3, 4, 5, 6].filter((v) => a(v) === level);
  return (
    <svg className="nf-track" viewBox={`0 0 ${TW} ${TH}`} role="img" aria-label="la courbe du profil de la piste">
      {Array.from({ length: 13 }, (_, i) => i * 10).map((v) => (
        <g key={`y${v}`}>
          <line className={`nf-grid${v % 20 ? ' nf-grid--soft' : ''}`} x1={T0.x} x2={tx(6)} y1={ty(v)} y2={ty(v)} />
          {v % 20 === 0 && (
            <text className="nf-tick" x={T0.x - 8} y={ty(v) + 5} textAnchor="end">
              {v}
            </text>
          )}
        </g>
      ))}
      {[0, 1, 2, 3, 4, 5, 6].map((v) => (
        <g key={`x${v}`}>
          <line className="nf-grid" x1={tx(v)} x2={tx(v)} y1={ty(0)} y2={ty(120)} />
          <text className="nf-tick" x={tx(v)} y={T0.y + 20} textAnchor="middle">
            {v}
          </text>
        </g>
      ))}
      <line className="nf-axis" x1={T0.x} x2={tx(6) + 14} y1={T0.y} y2={T0.y} />
      <line className="nf-axis" x1={T0.x} x2={T0.x} y1={T0.y} y2={ty(120) - 10} />
      <text className="nf-axis__name" x={tx(6) + 14} y={T0.y + 38} textAnchor="end">
        {xLabel}
      </text>
      <text className="nf-axis__name" x={T0.x + 8} y={ty(120) - 2}>
        {yLabel}
      </text>
      <path className="nf-path" d={A_PATH} />
      {shown >= 1 && (
        <path className="nf-read" d={`M${tx(image)} ${T0.y}V${ty(a(image))}H${T0.x}`} data-nf-read="image" />
      )}
      {shown >= 2 && (
        <>
          <line className="nf-level" x1={T0.x} x2={tx(6)} y1={ty(level)} y2={ty(level)} />
          {ants.map((v) => (
            <path key={v} className="nf-read" d={`M${tx(v)} ${ty(level)}V${T0.y}`} />
          ))}
        </>
      )}
      {shown >= 3 && <circle className="nf-dot nf-dot--ok" cx={tx(check)} cy={ty(a(check))} r="8" />}
    </svg>
  );
}
