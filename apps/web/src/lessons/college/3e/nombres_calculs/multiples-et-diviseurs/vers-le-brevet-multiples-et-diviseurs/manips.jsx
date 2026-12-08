import { useState } from 'react';
import { Key } from '../../../../../../features/versLeBrevet/parts';
import { frAll } from '../../../../../../features/versLeBrevet/text';
import { deal, gcd, lcm, meetings, powerForm } from './logic';

/**
 * « Vers le brevet — Multiples et diviseurs » — what the unit DRAWS: its four quick manipulations, one per lesson, about
 * twenty seconds each, and the two pictures of its solved exercises. `brevet.js` hands each lesson its `Manip` and each
 * solved exercise its `picture.draw`; the feature (`features/versLeBrevet`) mounts them and names none of them.
 * A manipulation is not an exercise: nothing is counted. It lets the student DO the rule once more — `tell` gives the
 * robot its sentence (and its face, and a sound), `win` is the moment the rule shows itself. Their look (`.vb-big`,
 * `.vb-chain`, `.vb-trays`, `.vb-tl` …) is the feature's stylesheet.
 */
const T = frAll({
  decNo: (p, n) => `${p} ne divise pas ${n}. Essaie un autre nombre premier.`,
  decGo: (n) => `Bien. Il reste ${n} à casser.`,
  decDone: (n, form) => `${n} = ${form}. Il ne reste que des nombres premiers.`,
  decAgain: 'Un autre nombre',
  lotsLeft: (n, r1, A, r2, B) =>
    `Avec ${n} bouquets, il reste ${r1} ${A} et ${r2} ${B}. ${n} n’est pas un diviseur commun.`,
  lotsMore: (n) => `${n} est un diviseur commun : rien ne reste. Y en a-t-il un plus grand ?`,
  lotsBest: (n) => `${n} divise 24 et 36, et aucun nombre plus grand ne le fait : PGCD(24 ; 36) = ${n}.`,
  rest: (r1, A, r2, B) => `Il reste ${r1} ${A} et ${r2} ${B}`,
  irrNo: (d, n) => `${d} ne divise pas ${n}. Il faut un diviseur du haut ET du bas.`,
  irrGo: 'La fraction a rapetissé, sa valeur est la même. Encore un diviseur commun ?',
  irrDone: (n, d) => `${n}/${d} est irréductible : le haut et le bas n’ont plus de diviseur commun.`,
  irrAgain: 'Une autre fraction',
  rdvStep: 'Avancer',
  rdvOne: (at, which) => `À ${at} s, seul le ${which} phare s’allume.`,
  rdvBoth: (at) => `À ${at} s, les deux s’allument ensemble : ${at} est leur plus petit multiple commun.`,
  rdvWhich: ['premier', 'second'],
  rdvAgain: 'Recommencer',
});

const tokens = (m, f, from = 0) =>
  Array.from({ length: m + f }, (_, i) => (
    <i key={i} className={`vb-tk${i >= m ? ' vb-tk--b' : ''}`} style={{ '--i': from + i }} />
  ));

/** Two stocks dealt into `n` lots; what does not fit stays on the red mat. `n` null: the two stocks, undealt. */
function LotsScene({ a, b, A, B, n }) {
  if (!n) {
    return (
      <div className="vb-trays" style={{ gridTemplateColumns: '1fr' }}>
        <div className="vb-tray vb-tray--stock">{tokens(a, b)}</div>
      </div>
    );
  }
  if (n > Math.min(a, b)) {
    // more lots than things: nothing can be dealt. The caller says why, once.
    return (
      <div className="vb-trays" style={{ gridTemplateColumns: '1fr' }}>
        <div className="vb-tray vb-tray--stock is-stuck">{tokens(a, b)}</div>
      </div>
    );
  }
  const d = deal(a, b, n);
  const cols = n <= 6 ? 3 : n <= 12 ? 4 : n <= 24 ? 6 : 9;
  return (
    <>
      <div className="vb-trays" style={{ gridTemplateColumns: `repeat(${cols}, 1fr)` }} key={n}>
        {Array.from({ length: Math.min(n, 63) }, (_, k) => (
          <div className="vb-tray" key={k}>
            {tokens(d.q1, d.q2, k * 3)}
          </div>
        ))}
      </div>
      {d.r1 + d.r2 > 0 && (
        <div className="vb-rest is-bad" key={`r${n}`}>
          {tokens(d.r1, d.r2, 50)}
          <span>{T.rest(d.r1, A, d.r2, B)}</span>
        </div>
      )}
    </>
  );
}

/** Two rhythms on one line: where each comes back, and a marker at the number the student's card produced. */
function TimelineScene({ a, b, at, unit }) {
  const end = lcm(a, b);
  const x = (v) => 40 + (v / end) * 560;
  const row = (step, y, cls) =>
    Array.from({ length: end / step + 1 }, (_, k) => k * step).map((v) => (
      <g key={v}>
        <circle
          className={`vb-tl__dot ${cls}${v === end && at === end ? ' is-meet' : ''}`}
          cx={x(v)}
          cy={y}
          r={v === end && at === end ? 13 : 9}
        />
        <text className="vb-tl__num" x={x(v)} y={y + 32} textAnchor="middle">
          {v}
        </text>
      </g>
    ));
  return (
    <svg className="vb-tl" viewBox="0 0 640 210" role="img" aria-label={`${a} et ${b}`}>
      <path className="vb-tl__axis" d="M40 60H600M40 140H600" />
      {row(a, 60, 'vb-tl__dot--a')}
      {row(b, 140, 'vb-tl__dot--b')}
      {at != null && (
        <g className={`vb-tl__at${at === end ? ' is-ok' : ' is-bad'}`} key={at}>
          <path d={`M${x(at)} 22V186`} />
          <text x={x(at)} y="16" textAnchor="middle">
            {at}
            {unit ? ` ${unit}` : ''}
          </text>
        </g>
      )}
    </svg>
  );
}

const PRIMES = [2, 3, 5, 7];

/** Break a number into primes, one tap per factor. */
function DecManip({ tell, win }) {
  const NUMBERS = [60, 84, 126];
  const [k, setK] = useState(0);
  const [factors, setFactors] = useState([]);
  const n = NUMBERS[k % NUMBERS.length];
  const rest = factors.reduce((v, p) => v / p, n);

  const tap = (p) => {
    if (rest % p !== 0) {
      tell(T.decNo(p, rest), 'oops', 'bad');
      return;
    }
    const all = [...factors, p];
    setFactors(all);
    if (rest / p === 1) win(T.decDone(n, powerForm(all)));
    else tell(T.decGo(rest / p), 'idle', 'good');
  };

  return (
    <div className="vb-manip">
      <p className="vb-big">
        {n} = {factors.join(' × ')}
        {factors.length > 0 && rest > 1 && ' × '}
        {rest > 1 && <b className="vb-big__rest">{rest}</b>}
      </p>
      {rest === 1 && <p className="vb-big vb-big--done">= {powerForm(factors)}</p>}
      <div className="vb-keys">
        {rest > 1 ? (
          PRIMES.map((p) => (
            <Key key={p} kind="mini" onClick={() => tap(p)}>
              {p}
            </Key>
          ))
        ) : (
          <Key
            kind="go"
            onClick={() => {
              setK(k + 1);
              setFactors([]);
            }}
          >
            {T.decAgain}
          </Key>
        )}
      </div>
    </div>
  );
}

/** Share two stocks into a chosen number of bouquets: the picture deals them, what does not fit stays. */
function PgcdManip({ tell, win }) {
  const [a, b, A, B] = [24, 36, 'roses', 'tulipes'];
  const [n, setN] = useState(null);

  const tap = (v) => {
    setN(v);
    const d = deal(a, b, v);
    if (d.r1 || d.r2) tell(T.lotsLeft(v, d.r1, A, d.r2, B), 'oops', 'bad');
    else if (v === gcd(a, b)) win(T.lotsBest(v));
    else tell(T.lotsMore(v), 'think', 'good');
  };

  return (
    <div className="vb-manip">
      <LotsScene a={a} b={b} A={A} B={B} n={n} />
      <div className="vb-keys">
        {[2, 4, 6, 10, 12, 16].map((v) => (
          <Key key={v} kind="mini" aria-pressed={n === v} onClick={() => tap(v)}>
            {v}
          </Key>
        ))}
      </div>
    </div>
  );
}

/** Two lighthouses: step through time until both light together. */
function PpcmManip({ tell, win }) {
  const [a, b] = [12, 18];
  const events = meetings(a, b);
  const [i, setI] = useState(-1);
  const over = i === events.length - 1;

  const step = () => {
    const e = events[i + 1];
    setI(i + 1);
    if (e.who === 'both') win(T.rdvBoth(e.at));
    else tell(T.rdvOne(e.at, T.rdvWhich[e.who === 'a' ? 0 : 1]), 'idle', 'tap');
  };

  return (
    <div className="vb-manip">
      <TimelineScene a={a} b={b} at={i < 0 ? null : events[i].at} unit="s" />
      <div className="vb-keys">
        {over ? (
          <Key kind="go" onClick={() => setI(-1)}>
            {T.rdvAgain}
          </Key>
        ) : (
          <Key onClick={step}>{T.rdvStep}</Key>
        )}
      </div>
    </div>
  );
}

/** Shrink a fraction by a common divisor, tap after tap, until nothing divides both. */
function IrrManip({ tell, win }) {
  const FRACTIONS = [
    [42, 70],
    [36, 60],
    [45, 75],
  ];
  const [k, setK] = useState(0);
  const [chain, setChain] = useState([FRACTIONS[0]]);
  const [num, den] = chain[chain.length - 1];
  const done = gcd(num, den) === 1;

  const tap = (d) => {
    if (num % d !== 0 || den % d !== 0) {
      tell(T.irrNo(d, num % d !== 0 ? num : den), 'oops', 'bad');
      return;
    }
    const next = [num / d, den / d];
    setChain([...chain, next]);
    if (gcd(...next) === 1) win(T.irrDone(...next));
    else tell(T.irrGo, 'think', 'good');
  };

  return (
    <div className="vb-manip">
      <p className="vb-chain">
        {chain.map(([x, y], j) => (
          <span key={j} className="vb-chain__item">
            {j > 0 && <i>=</i>}
            <span className={`vb-frac${j === chain.length - 1 ? ' is-now' : ''}`}>
              <b>{x}</b>
              <b>{y}</b>
            </span>
          </span>
        ))}
      </p>
      <div className="vb-keys">
        {done ? (
          <Key
            kind="go"
            onClick={() => {
              setK(k + 1);
              setChain([FRACTIONS[(k + 1) % FRACTIONS.length]]);
            }}
          >
            {T.irrAgain}
          </Key>
        ) : (
          PRIMES.map((d) => (
            <Key key={d} kind="mini" onClick={() => tap(d)}>
              ÷ {d}
            </Key>
          ))
        )}
      </div>
    </div>
  );
}

export { DecManip, PgcdManip, PpcmManip, IrrManip };

/** The pictures of the solved exercises: bare at first, then with the number the copy has just found (`shown`). */
export function LotsPicture({ a, b, A, B, n, from, shown }) {
  return <LotsScene a={a} b={b} A={A} B={B} n={shown >= from ? n : null} />;
}
export function RdvPicture({ a, b, at, unit, from, shown }) {
  return <TimelineScene a={a} b={b} at={shown >= from ? at : null} unit={unit} />;
}
