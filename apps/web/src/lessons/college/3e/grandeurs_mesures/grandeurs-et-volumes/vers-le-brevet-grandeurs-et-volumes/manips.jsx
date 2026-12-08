import { useState } from 'react';
import { Key, Rich } from '../../../../../../features/versLeBrevet/parts';
import { frAll } from '../../../../../../features/versLeBrevet/text';
import './brevet.css';

/**
 * « Vers le brevet — Vitesses, débits et volumes » — what the unit DRAWS: its three twenty-second manipulations, one
 * per lesson (the volume of a ball assembled from HIS radius and HIS power; a calculation with two measures whose
 * units tell whether it answers the question; a rate said in another unit, the upper measure and the duration each
 * converted), and the pictures of its two solved exercises. `brevet.js` hands each lesson its `Manip`; the feature
 * (`features/versLeBrevet`) mounts them and names none of them. A manipulation is not an exercise: nothing is counted.
 * `tell` gives the robot its sentence (its face, a sound), `win` is the moment the rule shows itself. What he sets is
 * what the board shows, and it stays; after a wrong claim the board says what is wrong with HIS setting and never
 * states the right one. Own numbers (a ball, a marble, a garden pump, a cyclist, a block of metal, a train, a rain
 * tank), away from the three lessons' swimming pool, no money; computed by the PURE functions below, which
 * `brevet.test.js` re-computes independently.
 */
const T = frAll({
  again: 'Encore',
  check: 'Valider',
  // the volume of a ball
  bGoal: (b) => `${b.say} Assemble son volume : choisis le rayon, puis sa puissance.`,
  bMore: (r) => `Ton rayon de $${num(r)}$ cm dépasse de la boule : regarde le dessin.`,
  bLess: (r) => `Ton rayon de $${num(r)}$ cm n’atteint pas le bord de la boule : regarde le dessin.`,
  bPower: 'Avec un carré, tu multiplies deux longueurs : tu obtiens des cm², une aire, pas un volume.',
  bWin: (b) =>
    `$V = \\dfrac{4}{3} \\times \\pi \\times ${num(b.r)}^3 = ${num(coefOf(b.r, 3))}\\pi \\approx ${num(Math.round(ballOf(b.r, 3)))}$ cm³ : le rayon au cube, pour les trois directions.`,
  bRadiusKey: 'changer de rayon',
  bPowerKey: 'changer de puissance',
  // a calculation and its unit
  qGoal: (q) => `${q.say} Assemble le calcul : l’opération, et l’ordre des deux mesures.`,
  qUnit: (q, unit) =>
    `Ton calcul donne ${unit === '1/h' ? 'des « par heure »' : `des ${unit}`} : ce n’est pas ${WHAT[q.unit]}.`,
  qWin: (q, a, op, b) =>
    `$${num(a.v)} ${OPS[op]} ${num(b.v)} = ${num(valueOf(a, op, b))}$ ${q.unit} : les unités se calculent comme les nombres.`,
  qOpKey: 'changer d’opération',
  qSwapKey: 'échanger les deux mesures',
  // a rate said in another unit
  cGoal: (c) => `${c.say} Règle les deux conversions : la mesure du haut, puis la durée.`,
  cTop: (c, his) => `$1$ ${c.from[0]} ne vaut pas $${num(his)}$ ${c.to[0]}.`,
  cBottom: (c, his) => `$1$ ${c.from[1]} ne dure pas $${num(his)}$ ${c.to[1]}.`,
  cWin: (c) =>
    `$${num(c.v)}$ ${c.from.join('/')} $= \\dfrac{${num(c.v * c.k)} \\text{ ${c.to[0]}}}{${num(c.f)} \\text{ ${c.to[1]}}} = ${num((c.v * c.k) / c.f)}$ ${c.to.join('/')} : la mesure du haut, puis la durée.`,
  cTopKey: 'changer la mesure du haut',
  cBottomKey: 'changer la durée',
});
const OPS = ['\\times', '\\div'];
const WHAT = {
  L: 'un volume en litres',
  h: 'une durée en heures',
  'g/cm³': 'une masse volumique en grammes par centimètre cube',
};

// ───────────────────────── PURE: the numbers of the three manipulations ─────────────────────────

/** A number in TeX: a decimal comma (two decimals at most), thousands set apart. */
export function num(v) {
  const [whole, frac] = String(Math.round(v * 100) / 100).split('.');
  const grouped = whole.replace(/\B(?=(\d{3})+(?!\d))/g, '\\,');
  return frac ? `${grouped}{,}${frac}` : grouped;
}
/** The same number in a drawing's text: a comma, a no-break space between thousands (the display font draws no U+202F). */
const plain = (v) => num(v).replace('{,}', ',').replace(/\\,/g, '\u00a0');

/** The balls: what the statement gives, the radii he may choose (the first one is where the board starts). */
export const BALLS = [
  { say: 'Un ballon a un diamètre de $12$ cm.', given: 'd', r: 6, radii: [12, 6, 3] },
  { say: 'Une bille a un rayon de $3$ cm.', given: 'r', r: 3, radii: [3, 6, 1.5] },
];
export const POWERS = [2, 3];
/** 4/3 × r^e — what multiplies π — and the whole product. */
export const coefOf = (r, e) => (4 * r ** e) / 3;
export const ballOf = (r, e) => coefOf(r, e) * Math.PI;
/** His radius and his power against the ball: a radius too long or too short, a square, right. */
export function ballVerdict(b, r, e) {
  if (r !== b.r) return { kind: 'radius', more: r > b.r };
  return e === 3 ? { kind: 'right' } : { kind: 'power' };
}

/** A unit as two lists: what stands above the bar, what stands under it. */
const parse = (u) => {
  const [top, bottom] = u.split('/');
  return { top: [top], bottom: bottom ? [bottom] : [] };
};
const side = (names) =>
  [...new Set(names)].map((u) => (names.filter((x) => x === u).length === 2 ? `${u}²` : u)).join('·');
/** The unit of « a op b », worked as fractions: what stands on both sides is struck out. */
export function unitOf(a, op, b) {
  const [A, B] = [parse(a), parse(b)];
  const top = [...A.top, ...(op === 0 ? B.top : B.bottom)];
  const bottom = [...A.bottom, ...(op === 0 ? B.bottom : B.top)];
  for (const u of [...top]) {
    const at = bottom.indexOf(u);
    if (at < 0) continue;
    bottom.splice(at, 1);
    top.splice(top.indexOf(u), 1);
  }
  return bottom.length ? `${side(top) || '1'}/${side(bottom)}` : side(top);
}
/** The questions: two measures, the unit of what is asked, and where the board starts (never on the answer). */
export const QUESTS = [
  {
    say: 'Une pompe de jardin a un débit de $12$ L/min. Quel volume verse-t-elle en $15$ min ?',
    x: { v: 12, u: 'L/min' },
    y: { v: 15, u: 'min' },
    unit: 'L',
    start: { op: 1, swap: false },
  },
  {
    say: 'Une cycliste roule à $18$ km/h. Combien de temps met-elle pour parcourir $45$ km ?',
    x: { v: 18, u: 'km/h' },
    y: { v: 45, u: 'km' },
    unit: 'h',
    start: { op: 0, swap: false },
  },
  {
    say: 'Un bloc de métal de $400$ cm³ pèse $3\\,200$ g. Quelle est sa masse volumique ?',
    x: { v: 400, u: 'cm³' },
    y: { v: 3200, u: 'g' },
    unit: 'g/cm³',
    start: { op: 1, swap: false },
  },
];
/** The two measures in HIS order. */
export const orderOf = (q, swap) => (swap ? [q.y, q.x] : [q.x, q.y]);
export const valueOf = (a, op, b) => (op === 0 ? a.v * b.v : a.v / b.v);
/** His calculation against the question: its unit is the one asked, or it is another one. */
export function questVerdict(q, op, swap) {
  const [a, b] = orderOf(q, swap);
  const unit = unitOf(a.u, op, b.u);
  return unit === q.unit ? { kind: 'right' } : { kind: 'unit', unit };
}

/**
 * The rates to convert: `k` of the new upper unit in one of the old, `f` of the new duration in one of the old; the
 * numbers he may set for each (`startB` is where the duration starts — never both right at the start).
 */
export const CHAINS = [
  {
    say: 'Un train roule à $90$ km/h. Dis sa vitesse en m/s.',
    v: 90,
    from: ['km', 'h'],
    to: ['m', 's'],
    k: 1000,
    f: 3600,
    tops: [100, 1000, 10],
    bottoms: [60, 3600, 100],
    startB: 0,
  },
  {
    say: 'Une pompe a un débit de $6$ m³/h. Dis-le en L/min.',
    v: 6,
    from: ['m³', 'h'],
    to: ['L', 'min'],
    k: 1000,
    f: 60,
    tops: [100, 1000, 10],
    bottoms: [60, 3600, 100],
    startB: 2,
  },
];
/** What his two settings give. */
export const chainOf = (c, top, bottom) => (c.v * top) / bottom;
/** His settings against the conversion: the upper measure first, then the duration, right. */
export function chainVerdict(c, top, bottom) {
  if (top !== c.k) return { kind: 'top' };
  return bottom === c.f ? { kind: 'right' } : { kind: 'bottom' };
}

/** The rain tank of the first solved exercise and the train of the second, as their texts give them. */
export const TANK = { r: 3, h: 10, flow: 15 };
export const TRAIN = { km: 270, h: 1.5, tunnel: 2 };

// ───────────────────────── lesson 1: the volume of a ball ─────────────────────────
export function BallManip({ tell, win }) {
  const [n, setN] = useState(0);
  const b = BALLS[n % BALLS.length];
  const [ri, setRi] = useState(0);
  const [pi, setPi] = useState(0);
  const [verdict, setVerdict] = useState(null);
  const done = verdict === 'right';
  const r = b.radii[ri];
  const e = POWERS[pi];
  const check = () => {
    const v = ballVerdict(b, r, e);
    setVerdict(v.kind);
    if (v.kind === 'right') win(T.bWin(b));
    else tell(v.kind === 'power' ? T.bPower : v.more ? T.bMore(r) : T.bLess(r), 'oops', 'bad');
  };
  const again = () => {
    setN(n + 1);
    setRi(0);
    setPi(0);
    setVerdict(null);
    tell(T.bGoal(BALLS[(n + 1) % BALLS.length]));
  };
  const C = [280, 116];
  const R = 84;
  const reach = (r / b.r) * R;
  return (
    <div className="vb-manip gv-board" data-gv-board="ball">
      <p className="gv-sign">
        <Rich>{`$V = \\dfrac{4}{3} \\times \\pi \\times ${num(r)}^{${e}}$`}</Rich>
      </p>
      <p className="gv-goal">
        <Rich>{T.bGoal(b)}</Rich>
      </p>
      <svg
        className="gv-draw"
        viewBox="0 0 560 236"
        role="img"
        aria-label="la boule et ton rayon"
        data-gv-r={r}
        data-gv-e={e}
        data-gv-verdict={verdict ?? ''}
      >
        <circle className={`gv-ball${done ? ' is-ok' : ''}`} cx={C[0]} cy={C[1]} r={R} />
        <ellipse className="gv-belt" cx={C[0]} cy={C[1]} rx={R} ry={R / 4} />
        {b.given === 'd' ? (
          <>
            <path
              className="gv-rule"
              d={`M${C[0] - R} ${C[1] + R + 14}H${C[0] + R}M${C[0] - R} ${C[1] + R + 8}v12M${C[0] + R} ${C[1] + R + 8}v12`}
            />
            <text className="gv-len" x={C[0]} y={C[1] + R + 32} textAnchor="middle">
              {`${plain(b.r * 2)} cm`}
            </text>
          </>
        ) : null}
        <line className={`gv-radius${done ? ' is-ok' : ''}`} x1={C[0]} y1={C[1]} x2={C[0] + reach} y2={C[1]} />
        <circle className="gv-dot" cx={C[0]} cy={C[1]} r="5" />
        <text className="gv-len gv-len--his" x={C[0] + reach / 2} y={C[1] - 12} textAnchor="middle">
          {`${plain(r)} cm`}
        </text>
      </svg>
      <div className="vb-keys">
        {done ? (
          <Key kind="go" data-gv-key="again" onClick={again}>
            {T.again}
          </Key>
        ) : (
          <>
            <Key
              kind="mini"
              data-gv-key="radius"
              aria-label={T.bRadiusKey}
              onClick={() => {
                setRi((ri + 1) % b.radii.length);
                setVerdict(null);
              }}
            >
              {`r = ${plain(r)}`}
            </Key>
            <Key
              kind="mini"
              data-gv-key="power"
              aria-label={T.bPowerKey}
              onClick={() => {
                setPi(1 - pi);
                setVerdict(null);
              }}
            >
              {e === 2 ? 'r²' : 'r³'}
            </Key>
            <Key kind="go" data-gv-key="check" onClick={check}>
              {T.check}
            </Key>
          </>
        )}
      </div>
    </div>
  );
}

// ───────────────────────── lesson 2: a calculation and its unit ─────────────────────────
function Tag({ x, y, w = 150, cls = '', children, ...rest }) {
  return (
    <g {...rest}>
      <rect className={`gv-tag ${cls}`} x={x - w / 2} y={y - 30} width={w} height="60" rx="12" />
      <text className="gv-tag__text" x={x} y={y + 7} textAnchor="middle">
        {children}
      </text>
    </g>
  );
}
export function QuestManip({ tell, win }) {
  const [n, setN] = useState(0);
  const q = QUESTS[n % QUESTS.length];
  const [op, setOp] = useState(q.start.op);
  const [swap, setSwap] = useState(q.start.swap);
  const [verdict, setVerdict] = useState(null);
  const done = verdict === 'right';
  const [a, b] = orderOf(q, swap);
  const check = () => {
    const v = questVerdict(q, op, swap);
    setVerdict(v.kind);
    if (v.kind === 'right') win(T.qWin(q, a, op, b));
    else tell(T.qUnit(q, v.unit), 'oops', 'bad');
  };
  const again = () => {
    const next = QUESTS[(n + 1) % QUESTS.length];
    setN(n + 1);
    setOp(next.start.op);
    setSwap(next.start.swap);
    setVerdict(null);
    tell(T.qGoal(next));
  };
  return (
    <div className="vb-manip gv-board" data-gv-board="quest">
      <p className="gv-sign">
        <Rich>{`$${num(a.v)}\\text{ ${a.u}} ${OPS[op]} ${num(b.v)}\\text{ ${b.u}}$`}</Rich>
      </p>
      <p className="gv-goal">
        <Rich>{T.qGoal(q)}</Rich>
      </p>
      <svg
        className="gv-draw"
        viewBox="0 0 560 150"
        role="img"
        aria-label="ton calcul et ses deux mesures"
        data-gv-op={op}
        data-gv-swap={swap ? 1 : 0}
        data-gv-verdict={verdict ?? ''}
      >
        <Tag x={95} y={75} cls="is-lit">{`${plain(a.v)} ${a.u}`}</Tag>
        <circle className="gv-op" cx={205} cy={75} r="24" />
        <text className="gv-op__text" x={205} y={84} textAnchor="middle">
          {op === 0 ? '×' : '÷'}
        </text>
        <Tag x={315} y={75} cls="is-lit">{`${plain(b.v)} ${b.u}`}</Tag>
        <path className="gv-arrow" d="M398 75h34m-10 -8l10 8l-10 8" />
        <Tag x={495} y={75} w={116} cls={done ? 'is-ok' : 'is-asked'} data-gv-result>
          {done ? `${plain(valueOf(a, op, b))} ${q.unit}` : '?'}
        </Tag>
      </svg>
      <div className="vb-keys">
        {done ? (
          <Key kind="go" data-gv-key="again" onClick={again}>
            {T.again}
          </Key>
        ) : (
          <>
            <Key
              kind="mini"
              data-gv-key="op"
              aria-label={T.qOpKey}
              onClick={() => {
                setOp(1 - op);
                setVerdict(null);
              }}
            >
              {op === 0 ? '×' : '÷'}
            </Key>
            <Key
              kind="mini"
              data-gv-key="swap"
              aria-label={T.qSwapKey}
              onClick={() => {
                setSwap(!swap);
                setVerdict(null);
              }}
            >
              ⇄
            </Key>
            <Key kind="go" data-gv-key="check" onClick={check}>
              {T.check}
            </Key>
          </>
        )}
      </div>
    </div>
  );
}

// ───────────────────────── lesson 3: a rate said in another unit ─────────────────────────
export function ChainManip({ tell, win }) {
  const [n, setN] = useState(0);
  const c = CHAINS[n % CHAINS.length];
  const [ti, setTi] = useState(0);
  const [bi, setBi] = useState(c.startB);
  const [verdict, setVerdict] = useState(null);
  const done = verdict === 'right';
  const top = c.tops[ti];
  const bottom = c.bottoms[bi];
  const his = chainOf(c, top, bottom);
  const whole = Math.abs(his - Math.round(his * 100) / 100) < 1e-9;
  const check = () => {
    const v = chainVerdict(c, top, bottom);
    setVerdict(v.kind);
    if (v.kind === 'right') win(T.cWin(c));
    else tell(v.kind === 'top' ? T.cTop(c, top) : T.cBottom(c, bottom), 'oops', 'bad');
  };
  const again = () => {
    const next = CHAINS[(n + 1) % CHAINS.length];
    setN(n + 1);
    setTi(0);
    setBi(next.startB);
    setVerdict(null);
    tell(T.cGoal(next));
  };
  return (
    <div className="vb-manip gv-board" data-gv-board="chain">
      <p className="gv-sign">
        <Rich>{`$${num(c.v)}\\text{ ${c.from.join('/')}} = \\dfrac{${num(c.v)} \\times ${num(top)}\\text{ ${c.to[0]}}}{${num(bottom)}\\text{ ${c.to[1]}}} ${whole ? '=' : '\\approx'} ${num(his)}\\text{ ${c.to.join('/')}}$`}</Rich>
      </p>
      <p className="gv-goal">
        <Rich>{T.cGoal(c)}</Rich>
      </p>
      <svg
        className="gv-draw"
        viewBox="0 0 560 150"
        role="img"
        aria-label="tes deux conversions"
        data-gv-top={top}
        data-gv-bottom={bottom}
        data-gv-verdict={verdict ?? ''}
      >
        <Tag x={150} y={75} w={230} cls={done ? 'is-ok' : 'is-lit'}>
          {`1 ${c.from[0]} = ${plain(top)} ${c.to[0]}`}
        </Tag>
        <Tag x={410} y={75} w={230} cls={done ? 'is-ok' : 'is-lit'}>
          {`1 ${c.from[1]} = ${plain(bottom)} ${c.to[1]}`}
        </Tag>
      </svg>
      <div className="vb-keys">
        {done ? (
          <Key kind="go" data-gv-key="again" onClick={again}>
            {T.again}
          </Key>
        ) : (
          <>
            <Key
              kind="mini"
              data-gv-key="top"
              aria-label={T.cTopKey}
              onClick={() => {
                setTi((ti + 1) % c.tops.length);
                setVerdict(null);
              }}
            >
              {`1 ${c.from[0]}`}
            </Key>
            <Key
              kind="mini"
              data-gv-key="bottom"
              aria-label={T.cBottomKey}
              onClick={() => {
                setBi((bi + 1) % c.bottoms.length);
                setVerdict(null);
              }}
            >
              {`1 ${c.from[1]}`}
            </Key>
            <Key kind="go" data-gv-key="check" onClick={check}>
              {T.check}
            </Key>
          </>
        )}
      </div>
    </div>
  );
}

// ───────────────────────── the pictures of the two solved exercises ─────────────────────────
/**
 * The rain tank: a cylinder (radius 3 dm, height 10 dm) under a half-ball of the same radius, seen from the side.
 * What is drawn follows the lines written (`shown`): 1 — the cylinder is lit and takes its volume; 2 — the half-ball
 * too; 3 — the whole tank takes its litres; 4 — the time it takes to empty.
 */
export function TankPicture({ shown }) {
  const k = 12;
  const [x0, yTop] = [200, 66];
  const w = 2 * TANK.r * k;
  const h = TANK.h * k;
  const cyl = Math.PI * TANK.r ** 2 * TANK.h;
  const dome = ballOf(TANK.r, 3) / 2;
  const litres = Math.round(cyl + dome);
  return (
    <div className="gv-picture" data-gv-shown={shown}>
      <svg className="gv-draw" viewBox="0 0 520 230" role="img" aria-label="le récupérateur d’eau de pluie">
        <path
          className={`gv-solid${shown >= 2 ? ' is-lit' : ''}`}
          d={`M${x0} ${yTop}a${w / 2} ${w / 2} 0 0 1 ${w} 0Z`}
        />
        <rect className={`gv-solid${shown >= 1 ? ' is-lit' : ''}`} x={x0} y={yTop} width={w} height={h} />
        <path className="gv-rule" d={`M${x0 + w / 2} ${yTop + h + 14}h${w / 2}m0 -6v12m${-w / 2} -12v12`} />
        <text className="gv-len" x={x0 + (3 * w) / 4} y={yTop + h + 34} textAnchor="middle">
          {`${TANK.r} dm`}
        </text>
        <path className="gv-rule" d={`M${x0 - 16} ${yTop}v${h}m-6 0h12m-12 ${-h}h12`} />
        <text className="gv-len" x={x0 - 28} y={yTop + h / 2 + 6} textAnchor="end">
          {`${TANK.h} dm`}
        </text>
        {shown >= 1 && (
          <text className="gv-len gv-len--asked" data-gv-note="cyl" x={x0 + w + 18} y={yTop + h / 2 + 6}>
            {`${plain(cyl / Math.PI)}π dm³`}
          </text>
        )}
        {shown >= 2 && (
          <text className="gv-len gv-len--asked" data-gv-note="dome" x={x0 + w + 18} y={yTop - 14}>
            {`${plain(dome / Math.PI)}π dm³`}
          </text>
        )}
        {shown >= 3 && (
          <text className="gv-len gv-len--asked" data-gv-note="all" x={x0 + w + 18} y={yTop + h / 2 + 36}>
            {`en tout ≈ ${plain(litres)} L`}
          </text>
        )}
        {shown >= 4 && (
          <text className="gv-len gv-len--asked" data-gv-note="time" x={x0 + w + 18} y={yTop + h / 2 + 66}>
            {`vide en ≈ ${plain(Math.round(litres / TANK.flow))} min`}
          </text>
        )}
      </svg>
    </div>
  );
}

/**
 * The train: a straight track of 270 km run in 1 h 30 min, and a tunnel of 2 km on it. `shown`: 1 — the duration in
 * hours; 2 — the speed in km/h; 3 — the speed in m/s; 4 — the tunnel is lit and takes its seconds.
 */
export function TrainPicture({ shown }) {
  const [x0, x1, y] = [40, 480, 130];
  const kmh = TRAIN.km / TRAIN.h;
  const ms = (kmh * 1000) / 3600;
  return (
    <div className="gv-picture" data-gv-shown={shown}>
      <svg className="gv-draw" viewBox="0 0 520 230" role="img" aria-label="la ligne du train et son tunnel">
        <line className="gv-track" x1={x0} y1={y} x2={x1} y2={y} />
        <path className={`gv-solid${shown >= 4 ? ' is-lit' : ''}`} d={`M300 ${y}v-26a30 30 0 0 1 60 0v26Z`} />
        <rect className="gv-train" x={x0 + 40} y={y - 22} width="92" height="20" rx="8" />
        <path className="gv-rule" d={`M${x0} ${y + 20}H${x1}M${x0} ${y + 14}v12M${x1} ${y + 14}v12`} />
        <text className="gv-len" x={(x0 + x1) / 2} y={y + 44} textAnchor="middle">
          {`${TRAIN.km} km`}
        </text>
        <text className="gv-len" x={330} y={y - 66} textAnchor="middle">
          {`tunnel\u00a0: ${TRAIN.tunnel} km`}
        </text>
        {shown >= 1 && (
          <text className="gv-len gv-len--asked" data-gv-note="time" x={(x0 + x1) / 2} y={y + 70} textAnchor="middle">
            {`en ${plain(TRAIN.h)} h`}
          </text>
        )}
        {shown >= 2 && (
          <text className="gv-len gv-len--asked" data-gv-note="kmh" x={x0 + 86} y={y - 36} textAnchor="middle">
            {`${plain(kmh)} km/h`}
          </text>
        )}
        {shown >= 3 && (
          <text className="gv-len gv-len--asked" data-gv-note="ms" x={x0 + 86} y={y - 60} textAnchor="middle">
            {`${plain(ms)} m/s`}
          </text>
        )}
        {shown >= 4 && (
          <text className="gv-len gv-len--asked" data-gv-note="tunnel" x={330} y={y - 90} textAnchor="middle">
            {`traversé en ${plain((TRAIN.tunnel * 1000) / ms)} s`}
          </text>
        )}
      </svg>
    </div>
  );
}
