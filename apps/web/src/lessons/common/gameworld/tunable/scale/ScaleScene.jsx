/**
 * THE SCENE KIND `scale` — ITS DRAWING: a market stall, pale, and its two-pan balance in the middle. On each pan the
 * SACKS (each marked x: they all weigh the same) and ONE brass weight that carries its kilograms; what is taken off a
 * pan lies on the table under it. ZÉRO stands at the stall on the left, the seller on the right speaks from there.
 * His handles are on the front of the table (− +, keys, digits). The launch: the beam is let go — level, or it tips to
 * the heavier pan; a `solve` goal first clears the pans and weighs ONE sack against HIS kilograms; a `check` goal marks
 * every sack with the customer's kilograms and each pan shows what it carries.
 * Canvas: 478 units high, as wide as the scene's element at that scale.
 */
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import KidFigure from '../../../components/KidFigure';
import MathText from '../../../components/MathText';
import { frTex } from '../../numberGallery/rules';
import { ZeroRider } from '../parts';
import { director } from './director';
import { pansOf, takenOf } from './scale';

const Tex = ({ children }) => <MathText>{`$${children}$`}</MathText>;
const H = 478;
const GROUND = 440;
const TABLE = 372;
/** The beam: its pivot, its half length, how far a pan's plate hangs under its end, the most it tips (degrees). */
const PIVOT = 116;
const ARM = 226;
const HANG = 150;
const TIP = 8;
const NB = ' ';
const LABEL = {
  sacs: ['sac', 'sacs'],
  kg: ['kg', 'kg'],
};

/** A sack, its foot at (0, 0): a cloth bag tied at the neck, marked with what it weighs (x, or kilograms). */
function Sack({ x, y, mark, k = 1 }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${k})`} className="sc-sack">
      <path d="M-15 0 C-21 -14 -17 -27 -8 -32 L-10 -39 H10 L8 -32 C17 -27 21 -14 15 0 Z" />
      <path d="M-9 -32 H9" className="sc-sack__tie" />
      <text y="-10" textAnchor="middle" className={typeof mark === 'number' ? 'sc-sack__kg' : 'sc-sack__x'}>
        {mark}
      </text>
    </g>
  );
}
/** A brass weight, its foot at (0, 0), its kilograms written on it. */
function Weight({ x, y, kg, k = 1 }) {
  if (!kg) return null;
  const w = kg >= 100 ? 30 : kg >= 10 ? 26 : 22;
  return (
    <g transform={`translate(${x} ${y}) scale(${k})`} className="sc-weight">
      <path d={`M${-w} 0 L${-w + 6} -32 H${w - 6} L${w} 0 Z`} />
      <rect x="-7" y="-41" width="14" height="10" rx="4" />
      <text y="-10" textAnchor="middle">
        {kg}
      </text>
    </g>
  );
}
/** What stands on a plate or on the table: the sacks in rows of five, the weight to their right. */
function Load({ x, y, sacks, kg, mark, k = 1 }) {
  const cols = Math.min(5, Math.max(1, sacks));
  const span = (cols - 1) * 34 + (kg ? 56 : 0);
  return (
    <g transform={`translate(${x} ${y}) scale(${k})`}>
      {Array.from({ length: sacks }, (_, i) => (
        <Sack key={i} x={-span / 2 + (i % 5) * 34} y={-Math.floor(i / 5) * 38} mark={mark} />
      ))}
      <Weight x={sacks ? span / 2 - 4 : 0} y={0} kg={kg} />
    </g>
  );
}

export default function ScaleScene({ spec, ctx, bridge }) {
  const [, setTick] = useState(0);
  const D = useRef(null);
  if (!D.current) D.current = director(spec, ctx, () => setTick((t) => (t + 1) % 1e9));
  const d = D.current;
  const M = d.M;
  const root = useRef(null);
  const [box, setBox] = useState({ W: 1080, k: 1 });
  useLayoutEffect(() => {
    const el = root.current;
    const measure = () => {
      const w = el.offsetWidth;
      const h = el.offsetHeight;
      if (!w || !h) return;
      const k = h / H;
      setBox((b) => {
        const W = Math.max(900, Math.round(w / k));
        return b.W === W && b.k === k ? b : { W, k };
      });
    };
    measure();
    const ro = typeof ResizeObserver === 'function' ? new ResizeObserver(measure) : null;
    ro?.observe(el);
    return () => ro?.disconnect();
  }, []);
  useEffect(() => {
    bridge.solve = d.solve;
    bridge.onKey = d.onKey;
    bridge.state = d.state;
    d.start();
    return () => d.stop();
    // the director lives as long as the scene
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const { W, k: scale } = box;
  const G = M.goal;
  const kind = G?.kind ?? 'solve';
  const unit = spec.unit;
  const CX = W / 2;
  const weigh = M.weigh;
  const focus = d.handles()[M.handle] ?? null;
  // —— what is on the pans and on the table ——
  const set = G
    ? pansOf(kind, M.nums, M.his)
    : [
        [0, 0],
        [0, 0],
      ];
  const pans =
    weigh && kind === 'solve'
      ? [
          [1, 0],
          [0, weigh.right],
        ]
      : weigh && kind === 'check'
        ? [
            [M.nums[0], M.nums[1]],
            [M.nums[2], M.nums[3]],
          ]
        : set;
  const taken =
    G && !(weigh && kind !== 'even')
      ? takenOf(kind, M.nums, M.his)
      : [
          [0, 0],
          [0, 0],
        ];
  const mark = weigh && kind === 'check' ? M.nums[4] : 'x';
  // —— the beam ——
  const deg = M.lean * TIP;
  const rad = (deg * Math.PI) / 180;
  const ends = [-1, 1].map((s) => ({
    x: CX + s * ARM * Math.cos(rad),
    y: PIVOT - s * ARM * Math.sin(rad),
  }));
  const plates = ends.map((e) => ({ x: e.x, y: e.y + HANG }));
  const sides = ['left', 'right'];

  const stepper = (name, label) => (
    <span key={name} className={`sc-num${focus === name ? ' is-focus' : ''}`} data-sc-num={name}>
      <button type="button" aria-label="moins" onClick={() => (d.focus(name), d.setHis(name, M.his[name] - 1))}>
        −
      </button>
      <b onPointerDown={() => d.focus(name)}>
        <Tex>{frTex(M.his[name] ?? 0)}</Tex>
      </b>
      <button type="button" aria-label="plus" onClick={() => (d.focus(name), d.setHis(name, M.his[name] + 1))}>
        +
      </button>
      <i>{label}</i>
    </span>
  );
  const plural = (name) => LABEL[name][(M.his[name] ?? 0) > 1 ? 1 : 0];

  return (
    <div
      className={`sc-root${M.running ? ' is-running' : ''}${weigh ? (weigh.ok ? ' is-ok' : ' is-off') : ''}`}
      ref={root}
      data-sc-goal={G?.kind ?? ''}
    >
      <div className="sc-canvas" style={{ width: W, height: H, transform: `scale(${scale})` }}>
        <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} className="sc-svg" aria-hidden="true">
          {/* the place: the market's wall, the stall's awning and its two poles, crates, the ground */}
          <rect width={W} height={H} className="sc-wall" />
          <rect y={GROUND} width={W} height={H - GROUND} className="sc-ground" />
          <path d={`M150 60 V${GROUND} M${W - 150} 60 V${GROUND}`} className="sc-pole" />
          <path
            d={`M120 18 H${W - 120} V54 ${'q-20 18 -40 0 '.repeat(Math.floor((W - 240) / 40))} Z`}
            className="sc-awning"
          />
          {Array.from({ length: Math.floor((W - 240) / 80) }, (_, i) => (
            <rect key={i} x={120 + i * 80} y="18" width="40" height="36" className="sc-awning__stripe" />
          ))}
          {[0, 1].map((i) => (
            <g key={i} transform={`translate(${W - 330 + i * 92} ${GROUND})`} className="sc-crate">
              <rect x="-38" y="-46" width="76" height="46" rx="4" />
              <path d="M-38 -30 h76 M-38 -15 h76" />
              {[-22, 0, 22].map((x, n) => (
                <circle key={x} cx={x} cy="-52" r="12" className={`sc-fruit sc-fruit--${(i + n) % 3}`} />
              ))}
            </g>
          ))}
          {/* the table */}
          <rect x="196" y={TABLE} width={W - 392} height={GROUND - TABLE} rx="8" className="sc-table" />
          <rect x="184" y={TABLE - 8} width={W - 368} height="14" rx="6" className="sc-table__top" />

          {/* what has been taken off each pan lies on the table under it */}
          <g style={{ opacity: M.fade }} className="sc-fade">
            {sides.map((id, i) => (
              <g key={id} data-sc-taken={id}>
                <Load x={CX + (i ? 1 : -1) * ARM} y={TABLE - 8} sacks={taken[i][0]} kg={taken[i][1]} mark="x" k={0.8} />
              </g>
            ))}
          </g>

          {/* THE BALANCE: its foot and column, the beam on its pivot, the two pans hanging */}
          <g className="sc-balance">
            <path d={`M${CX - 54} ${TABLE - 8} h108 l-14 -16 h-80 z`} className="sc-foot" />
            <rect x={CX - 7} y={PIVOT} width="14" height={TABLE - 24 - PIVOT} className="sc-column" />
            <g transform={`rotate(${-deg} ${CX} ${PIVOT})`}>
              <rect x={CX - ARM - 10} y={PIVOT - 6} width={ARM * 2 + 20} height="12" rx="6" className="sc-beam" />
              <path d={`M${CX} ${PIVOT - 6} v-30`} className="sc-needle" />
            </g>
            <path d={`M${CX - 16} ${PIVOT - 44} h32`} className="sc-dial" />
            <circle cx={CX} cy={PIVOT} r="9" className="sc-pivot" />
            {/* the seller's hand on the beam: it does not move before the launch */}
            {M.held ? (
              <g transform={`translate(${CX + 70} ${PIVOT - 6})`} className="sc-pin" data-sc-held>
                <path d="M0 0 v-22 M-9 -22 h18" />
              </g>
            ) : null}
            {plates.map((p, i) => (
              <g key={sides[i]} className="sc-pan" data-sc-pan={sides[i]}>
                <path
                  d={`M${ends[i].x} ${ends[i].y} L${p.x - 108} ${p.y} M${ends[i].x} ${ends[i].y} L${p.x + 108} ${p.y}`}
                />
                <path d={`M${p.x - 118} ${p.y} h236 q-10 20 -44 22 h-148 q-34 -2 -44 -22 z`} className="sc-plate" />
                <g style={{ opacity: M.fade }} className="sc-fade">
                  <Load x={p.x} y={p.y} sacks={pans[i][0]} kg={pans[i][1]} mark={mark} />
                </g>
              </g>
            ))}
          </g>
          {M.gems.map((g) => (
            <text
              key={g.id}
              x={CX}
              y={PIVOT - 40 - (1.4 - g.t) * 34}
              textAnchor="middle"
              className="sc-gem"
              opacity={Math.min(1, g.t)}
            >
              ★
            </text>
          ))}

          {/* ZÉRO at the stall, the seller behind her crates */}
          <g key={M.pull} className={M.pull ? 'sc-zero is-pulling' : 'sc-zero'}>
            <ZeroRider post mount="foot" x={92} y={GROUND} scale={0.86} />
          </g>
          <KidFigure
            cx={W - 78}
            top={GROUND - 176}
            foot={GROUND}
            skin="tan"
            hair="dark"
            outfit="rose"
            mood={M.met ? 'proud' : 'happy'}
          />
        </svg>

        {/* —— what is written: his handles on the front of the table, what each pan carries, the seller's words —— */}
        {G && !weigh ? (
          <div className="sc-bar" style={{ left: CX, top: TABLE + 12 }} data-sc-bar={kind}>
            {kind === 'even' ? (
              <>
                <span className="sc-bar__say">Je retire du plateau de droite</span>
                {stepper('sacs', plural('sacs'))}
                {stepper('kg', unit)}
              </>
            ) : kind === 'solve' ? (
              <>
                <span className="sc-bar__say">Je retire de chaque plateau</span>
                {stepper('sacs', plural('sacs'))}
                {stepper('kg', unit)}
                <span className="sc-bar__say sc-bar__say--mine">Un sac pèse</span>
                {stepper('x', unit)}
              </>
            ) : (
              <>
                <span className="sc-bar__say">
                  Avec <Tex>{`x = ${frTex(M.nums[4])}`}</Tex>, le plateau de gauche porte
                </span>
                {stepper('left', unit)}
                <span className="sc-bar__say">celui de droite</span>
                {stepper('right', unit)}
              </>
            )}
          </div>
        ) : null}
        {weigh && kind !== 'even'
          ? plates.map((p, i) => (
              <div key={sides[i]} className="sc-read" style={{ left: p.x, top: p.y + 30 }} data-sc-read={sides[i]}>
                {kind === 'solve' && i === 0 ? (
                  'un sac'
                ) : (
                  <>
                    <Tex>{frTex(i ? weigh.right : weigh.left)}</Tex>
                    {NB}
                    {unit}
                  </>
                )}
              </div>
            ))
          : null}
        {M.ask ? (
          <div className="sc-ask" style={{ right: 8, top: 92, width: 212 }} data-sc-ask>
            <small>{spec.seller}</small>
            <MathText>{M.ask}</MathText>
          </div>
        ) : null}
      </div>
    </div>
  );
}
