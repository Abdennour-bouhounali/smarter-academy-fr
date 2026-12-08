import { useMemo, useState } from 'react';
import { Key, Rich } from '../../../../../../features/versLeBrevet/parts';
import { fr, frAll } from '../../../../../../features/versLeBrevet/text';
import './brevet.css';

/**
 * « Vers le brevet — Fonctions linéaires et affines » — what the unit DRAWS: its four twenty-second manipulations, one
 * per lesson, in the picture of the unit's stories (a line through the origin that must pass through the point of a
 * fountain, the line of a lift to cover with his own, a printing machine and its multiplier, two tanks that fill),
 * and the pictures of its solved exercises. `brevet.js` hands each lesson its `Manip`; the feature
 * (`features/versLeBrevet`) mounts them and names none of them.
 * A manipulation is not an exercise: nothing is counted. `tell` gives the robot its sentence (its face, a sound), `win`
 * is the moment the rule shows itself. What he sets is what the board shows, and it stays; after a wrong claim the
 * board says what is wrong with HIS setting and never shows or states the right one. Every list of choices is dealt
 * anew at display. Own numbers, no money; computed by the PURE functions below, which `brevet.test.js` re-computes
 * independently.
 */
const T = frAll({
  steps: 'Les étapes de la rédaction',
  again: 'Encore',
  check: 'Valider',
  // the line through the origin
  oGoal: (p) => `${p.say} Règle le coefficient pour que ta droite passe par ce point.`,
  oWrong: (p, at) =>
    `Avec ton coefficient, la droite annonce $${num(at)}$ ${p.units[1]} au bout de $${p.x}$ ${p.units[0]}, pas $${p.y}$ ${p.units[1]}. Regarde où elle passe au-dessus de $${p.x}$.`,
  oWin: (p, a) =>
    `$f(x) = ${num(a)}x$ : le coefficient est $${p.y} \\div ${p.x} = ${num(a)}$. Un seul point, et l’origine : la droite est fixée.`,
  // the lift
  lGoal: 'Voici la droite d’un ascenseur. Règle $a$ et $b$ pour que ta droite, en pointillés, la recouvre.',
  lTest: 'Tester',
  lStart: (b) =>
    `Ta droite part du point $(0\\,;${num(b)})$. Regarde où la droite de l’ascenseur coupe l’axe vertical.`,
  lSlope:
    'Les deux droites partent du même point, puis s’écartent. De combien la hauteur change-t-elle quand $x$ augmente de $1$ ?',
  lWin: (a, b) =>
    `$h(x) = ${affTex(a, b)}$ : $b = ${num(b)}$ est l’ordonnée à l’origine, $a = ${num(a)}$ le coefficient directeur. ${a < 0 ? 'Il est négatif : la droite descend.' : 'Il est positif : la droite monte.'}`,
  lX: 'durée (s)',
  lY: 'hauteur (m)',
  // the printing machine
  pCoefGoal: (t) =>
    `Cette machine ${t > 0 ? 'agrandit' : 'réduit'} les affiches de $${Math.abs(t)}\\,\\%$. Par quel nombre multiplie-t-elle leur largeur ?`,
  pRateGoal: (c) => `Celle-ci n’affiche que son coefficient, $${num(c / 100)}$. Quelle étiquette lui coller ?`,
  pCoefWin: (t, c) => `$${t > 0 ? '+' : '-'}\\,${Math.abs(t)}\\,\\%$ : la machine multiplie par $${num(c / 100)}$.`,
  pRateWin: (c) =>
    `$\\times\\,${num(c / 100)}$ : ${c > 100 ? 'une augmentation' : 'une diminution'} de $${Math.abs(c - 100)}\\,\\%$. Le pourcentage est l’écart du coefficient avec $1$.`,
  pWhy: {
    part: (c, t) =>
      t > 0
        ? `$${num(c / 100)}$ ne garde que la part ajoutée : l’affiche de départ a disparu.`
        : `$${num(c / 100)}$ est la part qui part : la machine multiplie par ce qui reste.`,
    comma: (c) =>
      `Multiplier par $${num(c / 100)}$, ce serait ${c > 100 ? 'augmenter' : 'diminuer'} de $${Math.abs(c - 100)}\\,\\%$ : compte les centièmes.`,
    rest: (t) => `$${Math.abs(t)}\\,\\%$, c’est ce qui reste de l’affiche, pas ce qu’elle perd.`,
    sign: () => 'Ce coefficient est plus petit que $1$ : l’affiche rétrécit.',
    whole: (t) =>
      `$${Math.abs(t)}\\,\\%$, c’est le coefficient entier : le pourcentage est seulement son écart avec $1$.`,
    tens: (t) => `Augmenter de $${Math.abs(t)}\\,\\%$, ce serait multiplier par $${num((100 + t) / 100)}$.`,
  },
  pIn: 'l’affiche',
  pOut: 'imprimée',
  // the two tanks
  tGoal: (k) =>
    `La cuve A est vide et reçoit $${k.f[0]}$ L par minute. La cuve B contient déjà $${k.g[1]}$ L et reçoit $${k.g[0]}$ L par minute. À quel moment contiennent-elles autant ?`,
  tApart: (x, fa, gb) =>
    `Au bout de $${x}$ min : $${fa}$ L dans la cuve A, $${gb}$ L dans la cuve B. Les deux points ne sont pas au même endroit.`,
  tWin: (k, x, v) =>
    `$f(${x}) = g(${x}) = ${v}$ : les deux droites se coupent au point $(${x}\\,;${v})$. C’est la solution de l’équation $${affTex(...k.f)} = ${affTex(...k.g)}$.`,
  tX: 'durée (min)',
  tY: 'volume (L)',
  tA: 'A',
  tB: 'B',
});

// ───────────────────────── PURE: the numbers of the four manipulations ─────────────────────────

/** A number in TeX: a decimal comma. */
export function num(v) {
  return String(Math.round(v * 100) / 100).replace('.', '{,}');
}
/** « ax + b » as it is written: no « 1x », no « + 0 », a real subtraction. */
export function affTex(a, b) {
  const ax = a === 0 ? '' : a === 1 ? 'x' : a === -1 ? '-x' : `${num(a)}x`;
  if (!ax) return num(b);
  return b === 0 ? ax : `${ax} ${b > 0 ? '+' : '-'} ${num(Math.abs(b))}`;
}
/** The piece of the line y = ax + b that lies in the box 0 ⩽ x ⩽ xMax, 0 ⩽ y ⩽ yMax: its two ends, or null. */
export function segOf(a, b, xMax, yMax) {
  let x0 = 0;
  let x1 = xMax;
  if (a > 0) {
    x0 = Math.max(x0, -b / a);
    x1 = Math.min(x1, (yMax - b) / a);
  } else if (a < 0) {
    x0 = Math.max(x0, (yMax - b) / a);
    x1 = Math.min(x1, -b / a);
  } else if (b < 0 || b > yMax) return null;
  return x1 > x0
    ? [
        [x0, a * x0 + b],
        [x1, a * x1 + b],
      ]
    : null;
}

/** The points a line through the origin must pass through: a fountain, a walker. */
export const ORIGIN = [
  {
    x: 3,
    y: 12,
    units: ['min', 'L'],
    say: 'Une fontaine verse $12$ L en $3$ min.',
    xLabel: 'durée (min)',
    yLabel: 'volume (L)',
  },
  {
    x: 4,
    y: 10,
    units: ['h', 'km'],
    say: 'Un marcheur parcourt $10$ km en $4$ h.',
    xLabel: 'durée (h)',
    yLabel: 'distance (km)',
  },
];
export const A_MIN = 0.5;
export const A_MAX = 6;
export const A_STEP = 0.5;
/** What his coefficient gives at the point's abscissa: right, or the value HIS line announces there. */
export function originVerdict(p, a) {
  const at = a * p.x;
  return at === p.y ? { kind: 'right' } : { kind: 'off', at };
}

/** The lifts whose line is given: h(x) = ax + b. */
export const LIFTS = [
  { a: 2, b: 4 },
  { a: -1, b: 9 },
];
export const HIS_A = [-3, 3];
export const HIS_B = [0, 12];
/** His line against the lift's: the start first, then the slope. */
export function liftVerdict(lift, his) {
  if (his.b !== lift.b) return { kind: 'start' };
  if (his.a !== lift.a) return { kind: 'slope' };
  return { kind: 'right' };
}

/** The machines: `t` the percentage of the first one (its multiplier is asked), `c` the multiplier of the second. */
export const MACHINES = [
  { t: 30, c: 85 },
  { t: -8, c: 106 },
];
/** The three multipliers offered for a machine of t % (hundredths): the right one and two known slips. */
export function coefsOf(t) {
  const size = Math.abs(t);
  return [
    { kind: 'right', c: 100 + t },
    { kind: 'part', c: size },
    { kind: 'comma', c: 100 + Math.sign(t) * (size >= 10 ? size / 10 : size * 10) },
  ];
}
/** The three labels offered for a multiplier c (hundredths): the right one and two known slips. */
export function ratesOf(c) {
  return c < 100
    ? [
        { kind: 'right', t: c - 100 },
        { kind: 'rest', t: -c },
        { kind: 'sign', t: 100 - c },
      ]
    : [
        { kind: 'right', t: c - 100 },
        { kind: 'whole', t: c },
        { kind: 'tens', t: (c - 100) * 10 },
      ];
}

/** Two tanks: A is `f = [a, b]`, B is `g = [a, b]` (litres after x minutes: ax + b). */
export const TANKS = [
  { f: [3, 0], g: [1, 8] },
  { f: [2, 0], g: [1, 5] },
];
export const T_MAX = 8;
export const at = ([a, b], x) => a * x + b;
export function meetVerdict(k, x) {
  const [fa, gb] = [at(k.f, x), at(k.g, x)];
  return fa === gb ? { kind: 'right', v: fa } : { kind: 'apart', fa, gb };
}

/** The two hikers of the second solved exercise (its picture is drawn from them). */
export const HIKE = { f: [4, 0], g: [2, 6], meet: 3 };

/** The order in which `n` things are shown, dealt anew (the right one never sits at a place he can learn). */
const deal = (n) =>
  Array.from({ length: n }, (_, i) => [Math.random(), i])
    .sort((u, w) => u[0] - w[0])
    .map((p) => p[1]);

// ───────────────────────── a graph: a grid, two axes, what the board draws in it ─────────────────────────
const GW = 560;
const GH = 280;
const O = { x: 52, y: 240 };
const scaleOf = (xMax, yMax) => ({
  px: (x) => O.x + (x * 470) / xMax,
  py: (y) => O.y - (y * 212) / yMax,
});
function Graph({ xMax, yMax, yStep, xLabel, yLabel, children, ...rest }) {
  const { px, py } = scaleOf(xMax, yMax);
  return (
    <svg className="fl-graph" viewBox={`0 0 ${GW} ${GH}`} role="img" {...rest}>
      {Array.from({ length: yMax / yStep + 1 }, (_, i) => i * yStep).map((v) => (
        <g key={`y${v}`}>
          <line className="fl-grid" x1={O.x} x2={px(xMax)} y1={py(v)} y2={py(v)} />
          <text className="fl-tick" x={O.x - 8} y={py(v) + 5} textAnchor="end">
            {v}
          </text>
        </g>
      ))}
      {Array.from({ length: xMax + 1 }, (_, v) => v).map((v) => (
        <g key={`x${v}`}>
          <line className="fl-grid" x1={px(v)} x2={px(v)} y1={py(0)} y2={py(yMax)} />
          <text className="fl-tick" x={px(v)} y={O.y + 20} textAnchor="middle">
            {v}
          </text>
        </g>
      ))}
      <line className="fl-axis" x1={O.x} x2={px(xMax) + 14} y1={O.y} y2={O.y} />
      <line className="fl-axis" x1={O.x} x2={O.x} y1={O.y} y2={py(yMax) - 10} />
      <text className="fl-axis__name" x={px(xMax) + 14} y={O.y + 38} textAnchor="end">
        {xLabel}
      </text>
      <text className="fl-axis__name" x={O.x + 8} y={py(yMax) - 12}>
        {yLabel}
      </text>
      {children}
    </svg>
  );
}
/** The line y = ax + b, cut to the box of the graph. */
function Line({ a, b, xMax, yMax, className, ...rest }) {
  const seg = segOf(a, b, xMax, yMax);
  if (!seg) return null;
  const { px, py } = scaleOf(xMax, yMax);
  return (
    <line className={className} x1={px(seg[0][0])} y1={py(seg[0][1])} x2={px(seg[1][0])} y2={py(seg[1][1])} {...rest} />
  );
}

// ───────────────────────── the line through the origin: one point gives the coefficient ─────────────────────────
const OX = 6;
const OY = 24;
export function OriginManip({ tell, win }) {
  const [r, setR] = useState(0);
  const p = ORIGIN[r % ORIGIN.length];
  const [a, setA] = useState(1);
  const [tested, setTested] = useState(null); // { kind, at } of his last claim, while his coefficient has not moved
  const { px, py } = scaleOf(OX, OY);
  const step = (d) => {
    const v = Math.max(A_MIN, Math.min(A_MAX, a + d * A_STEP));
    if (v === a) return;
    setA(v);
    setTested(null);
  };
  const check = () => {
    const v = originVerdict(p, a);
    setTested(v);
    if (v.kind === 'right') win(T.oWin(p, a));
    else tell(T.oWrong(p, v.at), 'oops', 'bad');
  };
  const again = () => {
    const next = ORIGIN[(r + 1) % ORIGIN.length];
    setR(r + 1);
    setA(1);
    setTested(null);
    tell(T.oGoal(next));
  };
  const done = tested?.kind === 'right';
  const shown = Math.min(a * p.x, OY);
  return (
    <div className="vb-manip fl-board" data-fl-board="origin">
      <p className="fl-sign">
        <Rich>{`$f(x) = ${affTex(a, 0)}$`}</Rich>
      </p>
      <p className="fl-goal">
        <Rich>{T.oGoal(p)}</Rich>
      </p>
      <Graph
        xMax={OX}
        yMax={OY}
        yStep={4}
        xLabel={p.xLabel}
        yLabel={p.yLabel}
        aria-label="ta droite et le point de la situation"
        data-fl-a={a}
        data-fl-verdict={tested?.kind ?? ''}
      >
        <Line a={a} b={0} xMax={OX} yMax={OY} className="fl-path" />
        {tested && !done && (
          <>
            <path className="fl-read" d={`M${px(p.x)} ${O.y}V${py(shown)}`} />
            <circle className="fl-dot fl-dot--off" cx={px(p.x)} cy={py(shown)} r="7" />
          </>
        )}
        <circle className={`fl-dot fl-dot--goal${done ? ' is-ok' : ''}`} cx={px(p.x)} cy={py(p.y)} r="8" />
        <text className="fl-point" x={px(p.x) + 12} y={py(p.y) + 5}>
          {`(${p.x} ; ${p.y})`}
        </text>
      </Graph>
      <div className="vb-keys">
        {done ? (
          <Key kind="go" data-fl-key="again" onClick={again}>
            {T.again}
          </Key>
        ) : (
          <>
            <Key kind="mini" data-fl-key="less" aria-label="un coefficient plus petit" onClick={() => step(-1)}>
              −
            </Key>
            <span className="fl-count">
              <Rich>{`$a = ${num(a)}$`}</Rich>
            </span>
            <Key kind="mini" data-fl-key="more" aria-label="un coefficient plus grand" onClick={() => step(1)}>
              +
            </Key>
            <Key kind="go" data-fl-key="check" onClick={check}>
              {T.check}
            </Key>
          </>
        )}
      </div>
    </div>
  );
}

// ───────────────────────── the lift: b is where the line starts, a how it climbs ─────────────────────────
const LX = 6;
const LY = 16;
export function LiftManip({ tell, win }) {
  const [r, setR] = useState(0);
  const lift = LIFTS[r % LIFTS.length];
  const [his, setHis] = useState({ a: 1, b: 0 });
  const [verdict, setVerdict] = useState(null);
  const move = (name, d, [lo, hi]) => {
    const v = Math.max(lo, Math.min(hi, his[name] + d));
    if (v === his[name]) return;
    setHis({ ...his, [name]: v });
    setVerdict(null);
  };
  const test = () => {
    const v = liftVerdict(lift, his);
    setVerdict(v.kind);
    if (v.kind === 'right') win(T.lWin(his.a, his.b));
    else tell(v.kind === 'start' ? T.lStart(his.b) : T.lSlope, 'oops', 'bad');
  };
  const again = () => {
    setR(r + 1);
    setHis({ a: 1, b: 0 });
    setVerdict(null);
    tell(T.lGoal);
  };
  const done = verdict === 'right';
  return (
    <div className="vb-manip fl-board" data-fl-board="lift">
      <p className="fl-sign">
        <Rich>{`$h(x) = ${affTex(his.a, his.b)}$`}</Rich>
      </p>
      <p className="fl-goal">
        <Rich>{T.lGoal}</Rich>
      </p>
      <Graph
        xMax={LX}
        yMax={LY}
        yStep={2}
        xLabel={T.lX}
        yLabel={T.lY}
        aria-label="la droite de l’ascenseur et la tienne"
        data-fl-his={`${his.a},${his.b}`}
        data-fl-verdict={verdict ?? ''}
      >
        <Line a={lift.a} b={lift.b} xMax={LX} yMax={LY} className="fl-path" />
        <Line a={his.a} b={his.b} xMax={LX} yMax={LY} className={`fl-his${done ? ' is-ok' : ''}`} />
      </Graph>
      <div className="vb-keys fl-keys--row">
        {done ? (
          <Key kind="go" data-fl-key="again" onClick={again}>
            {T.again}
          </Key>
        ) : (
          <>
            <Key kind="mini" data-fl-key="a-less" aria-label="a plus petit" onClick={() => move('a', -1, HIS_A)}>
              −
            </Key>
            <span className="fl-count">
              <Rich>{`$a = ${num(his.a)}$`}</Rich>
            </span>
            <Key kind="mini" data-fl-key="a-more" aria-label="a plus grand" onClick={() => move('a', 1, HIS_A)}>
              +
            </Key>
            <Key kind="mini" data-fl-key="b-less" aria-label="b plus petit" onClick={() => move('b', -1, HIS_B)}>
              −
            </Key>
            <span className="fl-count">
              <Rich>{`$b = ${num(his.b)}$`}</Rich>
            </span>
            <Key kind="mini" data-fl-key="b-more" aria-label="b plus grand" onClick={() => move('b', 1, HIS_B)}>
              +
            </Key>
            <Key kind="go" data-fl-key="test" onClick={test}>
              {T.lTest}
            </Key>
          </>
        )}
      </div>
    </div>
  );
}

// ───────────────────────── the printing machine: a percentage, a multiplier, and back ─────────────────────────
const CM = 1.5; // screen pixels per centimetre of poster
const rateTex = (t) => `${t > 0 ? '+' : '-'}\\,${Math.abs(t)}\\,\\%`;
export function PercentManip({ tell, win }) {
  const [r, setR] = useState(0);
  const m = MACHINES[r % MACHINES.length];
  const [phase, setPhase] = useState('coef'); // coef · rate · done
  const [picked, setPicked] = useState(null); // the option he chose in this phase (its kind)
  const [refused, setRefused] = useState([]);
  const options = phase === 'coef' ? coefsOf(m.t) : ratesOf(m.c);
  // eslint-disable-next-line react-hooks/exhaustive-deps -- dealt once per question
  const order = useMemo(() => deal(3), [r, phase === 'coef']);
  const why = (o) => {
    if (phase === 'coef') return o.kind === 'part' ? T.pWhy.part(o.c, m.t) : T.pWhy.comma(o.c);
    return T.pWhy[o.kind](o.t);
  };
  const pick = (o) => {
    setPicked(o.kind);
    if (o.kind !== 'right') {
      setRefused((s) => (s.includes(o.kind) ? s : [...s, o.kind]));
      tell(why(o), 'oops', 'bad');
      return;
    }
    setRefused([]);
    if (phase === 'coef') {
      setPhase('rate');
      setPicked(null);
      tell(fr(`${T.pCoefWin(m.t, o.c)} ${T.pRateGoal(m.c)}`), 'idle', 'good');
      return;
    }
    setPhase('done');
    win(T.pRateWin(m.c));
  };
  const again = () => {
    const next = MACHINES[(r + 1) % MACHINES.length];
    setR(r + 1);
    setPhase('coef');
    setPicked(null);
    setRefused([]);
    tell(T.pCoefGoal(next.t));
  };
  const coefPhase = phase === 'coef';
  const chosen = options.find((o) => o.kind === picked) ?? null;
  // what HIS choice makes of a poster of 100 cm (the board shows what he sets)
  const out = chosen ? (coefPhase ? chosen.c : 100 + chosen.t) : phase === 'done' ? m.c : null;
  const off = chosen && chosen.kind !== 'right';
  const screen = coefPhase ? `$${rateTex(m.t)}$` : `$\\times\\,${num(m.c / 100)}$`;
  return (
    <div className="vb-manip fl-board" data-fl-board="percent" data-fl-phase={phase}>
      <p className="fl-sign">
        <Rich>
          {coefPhase
            ? `$${rateTex(m.t)} \\quad\\longrightarrow\\quad \\times\\,?$`
            : `$\\times\\,${num(m.c / 100)} \\quad\\longrightarrow\\quad ?\\,\\%$`}
        </Rich>
      </p>
      <p className="fl-goal">
        <Rich>{coefPhase ? T.pCoefGoal(m.t) : T.pRateGoal(m.c)}</Rich>
      </p>
      <div className="fl-machine" aria-label="la machine et ses affiches">
        <span className="fl-print">
          <small>{T.pIn}</small>
          <span className="fl-poster" style={{ width: 100 * CM }} />
          <span>
            <Rich>{'$100$ cm'}</Rich>
          </span>
        </span>
        <span className="fl-arrow">→</span>
        <span className="fl-screen" data-fl-screen={coefPhase ? m.t : m.c}>
          <Rich>{screen}</Rich>
        </span>
        <span className="fl-arrow">→</span>
        <span className="fl-print">
          <small>{T.pOut}</small>
          <span
            className={`fl-poster fl-poster--out${out === null ? ' is-empty' : ''}${off ? ' is-refused' : ''}${out !== null && !off ? ' is-ok' : ''}`}
            style={{ width: Math.max(10, Math.min(140, out ?? 100) * CM) }}
            data-fl-out={out ?? ''}
          />
          <span>
            <Rich>{out === null ? '?' : `$${num(out)}$ cm`}</Rich>
          </span>
        </span>
      </div>
      <div className="vb-keys">
        {phase === 'done' ? (
          <Key kind="go" data-fl-key="again" onClick={again}>
            {T.again}
          </Key>
        ) : (
          order.map((i) => {
            const o = options[i];
            return (
              <Key
                key={`${phase}-${o.kind}`}
                kind="mini"
                className={`vb-key vb-key--mini fl-option${refused.includes(o.kind) ? ' is-refused' : ''}`}
                data-fl-pick={o.kind}
                aria-pressed={picked === o.kind}
                onClick={() => pick(o)}
              >
                <Rich>{coefPhase ? `$\\times\\,${num(o.c / 100)}$` : `$${rateTex(o.t)}$`}</Rich>
              </Key>
            );
          })
        )}
      </div>
    </div>
  );
}

// ───────────────────────── two tanks: where two lines cross, two images are equal ─────────────────────────
const TY = 24;
export function TanksManip({ tell, win }) {
  const [r, setR] = useState(0);
  const k = TANKS[r % TANKS.length];
  const [x, setX] = useState(0);
  const [verdict, setVerdict] = useState(null);
  const { px, py } = scaleOf(T_MAX, TY);
  const move = (d) => {
    const v = Math.max(0, Math.min(T_MAX, x + d));
    if (v === x) return;
    setX(v);
    setVerdict(null);
  };
  const check = () => {
    const v = meetVerdict(k, x);
    setVerdict(v.kind);
    if (v.kind === 'right') win(T.tWin(k, x, v.v));
    else tell(T.tApart(x, v.fa, v.gb), 'oops', 'bad');
  };
  const again = () => {
    setR(r + 1);
    setX(0);
    setVerdict(null);
    tell(T.tGoal(TANKS[(r + 1) % TANKS.length]));
  };
  const done = verdict === 'right';
  const [fa, gb] = [at(k.f, x), at(k.g, x)];
  return (
    <div className="vb-manip fl-board" data-fl-board="tanks">
      <p className="fl-sign">
        <Rich>{`$f(x) = ${affTex(...k.f)} \\qquad g(x) = ${affTex(...k.g)}$`}</Rich>
      </p>
      <p className="fl-goal">
        <Rich>{T.tGoal(k)}</Rich>
      </p>
      <Graph
        xMax={T_MAX}
        yMax={TY}
        yStep={4}
        xLabel={T.tX}
        yLabel={T.tY}
        aria-label="les droites des deux cuves"
        data-fl-cursor={x}
        data-fl-verdict={verdict ?? ''}
      >
        <Line a={k.f[0]} b={k.f[1]} xMax={T_MAX} yMax={TY} className="fl-path" />
        <Line a={k.g[0]} b={k.g[1]} xMax={T_MAX} yMax={TY} className="fl-path fl-path--b" />
        <text className="fl-name" x={px(T_MAX) + 8} y={py(Math.min(TY, at(k.f, T_MAX))) + 5}>
          {T.tA}
        </text>
        <text className="fl-name fl-name--b" x={px(T_MAX) + 8} y={py(at(k.g, T_MAX)) + 5}>
          {T.tB}
        </text>
        <line className="fl-cursor" x1={px(x)} x2={px(x)} y1={O.y} y2={py(Math.max(fa, gb))} />
        <circle className={`fl-dot${done ? ' is-ok' : ''}`} cx={px(x)} cy={py(fa)} r="7" data-fl-a-at={fa} />
        <circle className={`fl-dot fl-dot--b${done ? ' is-ok' : ''}`} cx={px(x)} cy={py(gb)} r="7" data-fl-b-at={gb} />
      </Graph>
      <div className="vb-keys">
        {done ? (
          <Key kind="go" data-fl-key="again" onClick={again}>
            {T.again}
          </Key>
        ) : (
          <>
            <Key kind="mini" data-fl-key="left" aria-label="une minute plus tôt" onClick={() => move(-1)}>
              ◀
            </Key>
            <span className="fl-count">
              <Rich>{`$x = ${x}$`}</Rich>
            </span>
            <Key kind="mini" data-fl-key="right" aria-label="une minute plus tard" onClick={() => move(1)}>
              ▶
            </Key>
            <Key kind="go" data-fl-key="check" onClick={check}>
              {T.check}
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

const HX = 5;
const HY = 20;
/**
 * The two hikers' lines. What is drawn follows the lines written (`shown`): 1 — the origin is marked on the linear
 * one; 2 — the reading of the meeting point down to the axis; 3 — the point itself, checked by the calculation.
 */
export function MeetPicture({ shown, xLabel, yLabel }) {
  const { px, py } = scaleOf(HX, HY);
  const v = at(HIKE.f, HIKE.meet);
  return (
    <Graph
      xMax={HX}
      yMax={HY}
      yStep={4}
      xLabel={xLabel}
      yLabel={yLabel}
      aria-label="les droites des deux randonneurs"
      data-fl-shown={shown}
    >
      <Line a={HIKE.f[0]} b={HIKE.f[1]} xMax={HX} yMax={HY} className="fl-path" />
      <Line a={HIKE.g[0]} b={HIKE.g[1]} xMax={HX} yMax={HY} className="fl-path fl-path--b" />
      <text className="fl-name" x={px(HX) + 8} y={py(at(HIKE.f, HX)) + 6}>
        f
      </text>
      <text className="fl-name fl-name--b" x={px(HX) + 8} y={py(at(HIKE.g, HX)) + 6}>
        g
      </text>
      {shown >= 1 && <circle className="fl-dot" cx={px(0)} cy={py(0)} r="7" data-fl-read="origin" />}
      {shown >= 2 && <path className="fl-read" d={`M${px(HIKE.meet)} ${py(v)}V${O.y}`} data-fl-read="meet" />}
      {shown >= 3 && <circle className="fl-dot is-ok" cx={px(HIKE.meet)} cy={py(v)} r="8" />}
    </Graph>
  );
}
