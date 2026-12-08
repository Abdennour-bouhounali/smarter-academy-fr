import { useState } from 'react';
import { Key, Rich } from '../../../../../../features/versLeBrevet/parts';
import { fr, frAll } from '../../../../../../features/versLeBrevet/text';
import './brevet.css';

/**
 * « Vers le brevet — Puissances et racine carrée » — what the unit DRAWS: its three twenty-second manipulations, one per
 * lesson, and the picture of its solved exercises. `brevet.js` hands each lesson its `Manip`; the feature
 * (`features/versLeBrevet`) mounts them and names none of them. A manipulation is not an exercise: nothing is counted.
 * It lets the student DO the rule once more — `tell` gives the robot its sentence (and its face, and a sound), `win` is
 * the moment the rule shows itself. What he sets is what the picture shows, and it stays; a wrong claim never gives the
 * answer. Own numbers, away from the three lessons' yards; the numbers are computed by the PURE functions below, which
 * `brevet.test.js` checks.
 */
const T = frAll({
  steps: 'Les étapes de la rédaction',
  again: 'Encore',
  // the lift
  liftGoal: (tex) => `Amène la cabine à $${tex}$.`,
  liftUp: (a) => `Une roue $\\times ${a}$ : l’exposant gagne 1.`,
  liftDown: (a) => `Une roue $\\div ${a}$ : l’exposant perd 1.`,
  liftWin: (a, n) =>
    `$${a}^{-${n}} = \\dfrac{1}{${a}^{${n}}}$ : ${n} étages sous $1$. Tout petit, mais jamais négatif.`,
  liftStop: 'La cabine ne va pas plus loin sur cette colonne.',
  // the comma
  sciClaim: 'C’est la notation scientifique',
  sciLeft: 'virgule ←',
  sciRight: 'virgule →',
  sciMove: (n) => `La virgule a bougé : l’exposant de dix vaut maintenant $${n}$. Le nombre, lui, n’a pas changé.`,
  sciMany: 'Pas encore : il y a plusieurs chiffres avant la virgule.',
  sciZero: 'Pas encore : le chiffre avant la virgule est un zéro.',
  sciWin: (tex) => `$${tex}$ : un seul chiffre non nul avant la virgule. L’exposant a compté les rangs.`,
  // the square
  sqClaim: 'Au dixième près, c’est ce côté',
  sqSmall: (x2, a) => `Son carré vaut $${x2}$ : plus petit que $${a}$. Le côté est trop court.`,
  sqBig: (x2, a) => `Son carré vaut $${x2}$ : plus grand que $${a}$. Le côté est trop long.`,
  sqNear: (a) => `Ce côté est proche, mais un autre dixième a un carré plus près de $${a}$.`,
  sqWin: (a, x) =>
    `Le côté mesure exactement $\\sqrt{${a}}$ ; au dixième près, $${x}$. Aucun nombre à virgule n’a pour carré $${a}$.`,
  sqAim: (a) => `aire à atteindre : $${a}$`,
});

const tex = (v) => String(v).replace('.', '{,}');
const r = (v, p = 1) => Math.round(v * 10 ** p) / 10 ** p;

// ───────────────────────── PURE: the numbers of the three manipulations ─────────────────────────

/** The lifts: base `a`, from floor `from` down to floor `to` (a negative exponent). */
export const LIFTS = [
  { a: 2, from: 2, to: -3 },
  { a: 10, from: 1, to: -2 },
  { a: 5, from: 0, to: -2 },
];
/** a^e as the student reads it: a whole number, or a fraction under 1. */
export const powerTex = (a, e) => (e >= 0 ? String(a ** e) : `\\dfrac{1}{${a ** -e}}`);

/** The numbers whose comma is moved: their digits, and the exponent of their scientific notation. */
export const COMMAS = [
  { digits: '625', e: 4 }, // 62 500
  { digits: '48', e: -4 }, // 0,000 48
  { digits: '907', e: 6 }, // 9 070 000
];
/** The number as written when the power of ten is 10ⁿ: its digits with the comma `e − n` ranks after the first one. */
export function writtenWith({ digits, e }, n) {
  const shift = e - n; // how many ranks after the first digit the comma stands
  let s;
  if (shift < 0) s = `0,${'0'.repeat(-shift - 1)}${digits}`;
  else if (shift >= digits.length - 1) s = digits + '0'.repeat(shift - digits.length + 1);
  else s = `${digits.slice(0, shift + 1)},${digits.slice(shift + 1)}`;
  const [whole, dec] = s.split(',');
  const spaced = whole.replace(/\B(?=(\d{3})+$)/g, '\\,');
  return dec ? `${spaced}{,}${dec.replace(/(\d{3})(?=\d)/g, '$1\\,')}` : spaced;
}
/** What is wrong with the writing at exponent `n`: null (it is scientific), 'many' digits in front, or a 'zero'. */
export const sciFault = ({ e }, n) => (n === e ? null : n < e ? 'many' : 'zero');

/** The squares whose side is approached: their area. */
export const AREAS = [70, 10];
export const nearestTenth = (a) => r(Math.sqrt(a));
/** What a claimed side `x` is, for the area `a`: 'right' | 'near' (the other neighbouring tenth) | 'small' | 'big'. */
export function sideVerdict(a, x) {
  const root = Math.sqrt(a);
  if (x === nearestTenth(a)) return 'right';
  if (Math.abs(x - root) < 0.1) return 'near';
  return x < root ? 'small' : 'big';
}

// ───────────────────────── the lift: a negative exponent ─────────────────────────
export function LiftManip({ tell, win }) {
  const [k, setK] = useState(0);
  const lift = LIFTS[k % LIFTS.length];
  const [e, setE] = useState(lift.from);
  const done = e === lift.to;
  const floors = Array.from({ length: 7 }, (_, i) => 3 - i);
  const turn = (d) => {
    const n = e + d;
    if (n > 3 || n < -3) {
      tell(T.liftStop, 'oops', 'bad');
      return;
    }
    setE(n);
    if (n === lift.to) win(T.liftWin(lift.a, -n));
    else tell(d > 0 ? T.liftUp(lift.a) : T.liftDown(lift.a), 'idle', 'good');
  };
  return (
    <div className="vb-manip pr-lift">
      <p className="pr-goal">
        <Rich>{T.liftGoal(powerTex(lift.a, lift.to))}</Rich>
      </p>
      <div className="pr-shaft">
        {floors.map((f) => (
          <div key={f} className={`pr-floor${f === 0 ? ' is-one' : ''}${f === e ? ' is-here' : ''}`}>
            <span className="pr-floor__pow">
              <Rich>{`$${lift.a}^{${f}}$`}</Rich>
            </span>
            <span className="pr-floor__val">
              <Rich>{`$${powerTex(lift.a, f).replace('\\dfrac', '\\tfrac')}$`}</Rich>
            </span>
          </div>
        ))}
      </div>
      <div className="vb-keys">
        {done ? (
          <Key
            kind="go"
            onClick={() => {
              const next = LIFTS[(k + 1) % LIFTS.length];
              setK(k + 1);
              setE(next.from);
              tell(T.liftGoal(powerTex(next.a, next.to)));
            }}
          >
            {T.again}
          </Key>
        ) : (
          <>
            <Key kind="mini" onClick={() => turn(-1)}>
              <Rich>{`$\\div ${lift.a}$`}</Rich>
            </Key>
            <Key kind="mini" onClick={() => turn(1)}>
              <Rich>{`$\\times ${lift.a}$`}</Rich>
            </Key>
          </>
        )}
      </div>
    </div>
  );
}

// ───────────────────────── the comma: the scientific notation ─────────────────────────
export function CommaManip({ tell, win }) {
  const [k, setK] = useState(0);
  const item = COMMAS[k % COMMAS.length];
  const [n, setN] = useState(0);
  const [done, setDone] = useState(false);
  const lo = Math.min(0, item.e) - 1;
  const hi = Math.max(0, item.e) + 1;
  const move = (d) => {
    const v = Math.max(lo, Math.min(hi, n + d));
    if (v === n) return;
    setN(v);
    tell(T.sciMove(v), 'idle', 'good');
  };
  const claim = () => {
    const fault = sciFault(item, n);
    if (fault) {
      tell(fault === 'many' ? T.sciMany : T.sciZero, 'oops', 'bad');
      return;
    }
    setDone(true);
    win(T.sciWin(`${writtenWith(item, 0)} = ${writtenWith(item, n)} \\times 10^{${n}}`));
  };
  return (
    <div className="vb-manip pr-comma">
      <p className="vb-big pr-sci" data-pr-sci={n}>
        <Rich>{`$${writtenWith(item, 0)} = ${writtenWith(item, n)} \\times 10^{${n}}$`}</Rich>
      </p>
      <div className="vb-keys">
        {done ? (
          <Key
            kind="go"
            onClick={() => {
              setK(k + 1);
              setN(0);
              setDone(false);
            }}
          >
            {T.again}
          </Key>
        ) : (
          <>
            <Key kind="mini" onClick={() => move(1)}>
              {T.sciLeft}
            </Key>
            <Key kind="mini" onClick={() => move(-1)}>
              {T.sciRight}
            </Key>
            <Key kind="go" onClick={claim}>
              {T.sciClaim}
            </Key>
          </>
        )}
      </div>
    </div>
  );
}

// ───────────────────────── the square: a root between two tenths ─────────────────────────
export function SquareManip({ tell, win }) {
  const [k, setK] = useState(0);
  const a = AREAS[k % AREAS.length];
  const [x, setX] = useState(Math.floor(Math.sqrt(a)) - 1);
  const [done, setDone] = useState(false);
  const root = Math.sqrt(a);
  const u = 150 / root; // the square to reach is always drawn 150 wide
  const step = (d) => setX(r(Math.max(0.5, Math.min(root + 2, x + d))));
  const claim = () => {
    const v = sideVerdict(a, x);
    const x2 = tex(r(x * x, 2));
    if (v === 'right') {
      setDone(true);
      win(T.sqWin(a, tex(x)));
      return;
    }
    tell(v === 'near' ? T.sqNear(a) : v === 'small' ? T.sqSmall(x2, a) : T.sqBig(x2, a), 'oops', 'bad');
  };
  return (
    <div className="vb-manip pr-square">
      <div className="pr-square__row">
        <svg className="pr-square__pic" viewBox="0 0 240 240" role="img" aria-label={`un carré d’aire ${a}`}>
          <rect className="pr-square__goal" x="20" y={220 - 150} width="150" height="150" />
          <rect className="pr-square__mine" x="20" y={220 - x * u} width={x * u} height={x * u} />
        </svg>
        <p className="vb-big pr-square__num" data-pr-side={x}>
          <Rich>{`$x = ${tex(x)}$`}</Rich>
          <br />
          <Rich>{`$x^{2} = ${tex(r(x * x, 2))}$`}</Rich>
          <br />
          <small>
            <Rich>{T.sqAim(a)}</Rich>
          </small>
        </p>
      </div>
      <div className="vb-keys">
        {done ? (
          <Key
            kind="go"
            onClick={() => {
              const next = AREAS[(k + 1) % AREAS.length];
              setK(k + 1);
              setX(Math.floor(Math.sqrt(next)) - 1);
              setDone(false);
            }}
          >
            {T.again}
          </Key>
        ) : (
          <>
            {[-1, -0.1, 0.1, 1].map((d) => (
              <Key key={d} kind="mini" onClick={() => step(d)}>
                <Rich>{`$${d > 0 ? '+' : '-'}\\,${tex(Math.abs(d))}$`}</Rich>
              </Key>
            ))}
            <Key kind="go" onClick={claim}>
              {T.sqClaim}
            </Key>
          </>
        )}
      </div>
    </div>
  );
}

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
