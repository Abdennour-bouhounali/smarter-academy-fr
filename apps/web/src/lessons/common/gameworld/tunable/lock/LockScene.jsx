/**
 * THE SCENE KIND `lock` — ITS DRAWING: a canal lock seen from the side, pale. Two basins and the gate between them;
 * each basin has its tap (it fills) or its sluice (it empties), its ruler and its PLATE (the expression of its level);
 * ZÉRO IS ON HIS BARGE in the left basin — it rises and falls with the water —, the lock keeper stands on the quay and
 * speaks from there. Under the basins, ONE clock line (minutes) with HIS FLAG (dragged, ◂ ▸, keys, digits).
 * « Lancer »: time runs, the water moves; at his flag time HOLDS: equal levels → a gold line across both basins, the
 * gate slides down and the barge sails through; else each level keeps its violet line and the gap between them is
 * measured on the gate, which stays shut. In a `write` goal the plates are HIS (two numbers each, − +): while the water
 * runs a violet mark follows what his plates announce, and parts from the water where they do not say it. In a `try`
 * goal (free exploration) each minute he runs becomes a row of HIS TABLE on the quay, under the keeper's words.
 * Canvas: 478 units high, as wide as the scene's element at that scale (never 1080 assumed).
 */
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import KidFigure from '../../../components/KidFigure';
import MathText from '../../../components/MathText';
import { frTex } from '../../numberGallery/rules';
import { Barge, ZeroRider } from '../parts';
import { director } from './director';
import { exprTex, leftOf, levelOf, PLATES, rightOf } from './lock';

const Tex = ({ children }) => <MathText>{`$${children}$`}</MathText>;
const H = 478;
/** The basins: their floor, the top of their walls, where the left one starts. */
const FLOOR = 352;
const RIM = 120;
const XL = 150;
/** The clock line. */
const LINE = 430;
const NB = ' ';
const PLATE_LABEL = { a: 'dm par minute', b: 'dm au départ' };

export default function LockScene({ spec, ctx, bridge }) {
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
  const write = G?.kind === 'write';
  const unit = spec.unit;
  // —— the lay-out: the two basins, the gate, the quay on the right ——
  const XR = W - 262;
  const GX = (XL + XR) / 2;
  const Y = (level) => FLOOR - (Math.max(0, Math.min(M.top, level)) / M.top) * (FLOOR - RIM - 14);
  const X = (t) => XL + (Math.max(0, Math.min(M.span, t)) / M.span) * (XR - XL);
  const L = levelOf(leftOf(M.nums), M.t);
  const R = levelOf(rightOf(M.nums), M.t);
  const yL = Y(L);
  const yR = Y(R);
  const hold = M.hold;
  const focus = d.handles()[M.handle] ?? null;
  const sides = [
    { id: 'left', x0: XL, x1: GX - 9, y: yL, nums: leftOf(M.nums), his: leftOf(M.his), names: ['a1', 'b1'] },
    { id: 'right', x0: GX + 9, x1: XR, y: yR, nums: rightOf(M.nums), his: rightOf(M.his), names: ['a2', 'b2'] },
  ];
  // the barge: in the left basin, then through the open gate
  const bargeX = XL + 158 + M.sail * (GX - XL + 40);
  const bargeY = M.sail > 0.5 ? yR : yL;
  // the rulers' graduations
  const step = M.top <= 20 ? 2 : M.top <= 50 ? 5 : 10;
  const marks = Array.from({ length: Math.floor(M.top / step) + 1 }, (_, i) => i * step);
  const tstep = M.span <= 12 ? 1 : M.span <= 24 ? 2 : 5;
  const ticks = Array.from({ length: Math.floor(M.span / tstep) + 1 }, (_, i) => i * tstep);
  const showMarks = write && (M.running || hold);
  // the gate's top: at the rim when shut, at the floor when open
  const gateTop = RIM - 16 + M.open * (FLOOR - RIM + 16);

  // —— the pointer: the flag follows it ——
  const toT = (e) => {
    const r = root.current.getBoundingClientRect();
    const x = ((e.clientX - r.left) * W) / r.width;
    return ((x - XL) / (XR - XL)) * M.span;
  };
  const dragFlag = (e) => {
    if (M.running || write) return;
    e.preventDefault();
    d.setFlag(toT(e));
    const move = (ev) => d.setFlag(toT(ev));
    const up = () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', up);
      ctx.sound('pencil');
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', up);
  };

  return (
    <div
      className={`lk-root${M.running ? ' is-running' : ''}${hold ? (hold.same ? ' is-same' : ' is-apart') : ''}`}
      ref={root}
      data-lk-goal={G?.kind ?? ''}
    >
      <div className="lk-canvas" style={{ width: W, height: H, transform: `scale(${scale})` }}>
        <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} className="lk-svg" aria-hidden="true">
          {/* the place: the sky, the far bank and its poplars, the towpath */}
          <rect width={W} height={H} className="lk-sky" />
          <rect y="74" width={W} height="34" className="lk-bank" />
          {Array.from({ length: Math.floor((W - 60) / 96) }, (_, i) => (
            <g key={i} transform={`translate(${40 + i * 96} 76)`}>
              <rect x="-2" y="-8" width="4" height="12" className="lk-trunk" />
              <ellipse cx="0" cy="-30" rx={11 + (i % 3) * 2} ry={26 + (i % 2) * 6} className="lk-tree" />
            </g>
          ))}
          <rect y="108" width={W} height={H - 108} className="lk-ground" />
          {/* the masonry of the lock and the quay on the right, where the keeper stands */}
          <rect x={XL - 26} y={RIM - 8} width={XR - XL + 52} height={FLOOR - RIM + 30} rx="8" className="lk-stone" />
          <rect x={XR + 26} y={RIM - 8} width={W - XR - 26} height={H - RIM} className="lk-quay" />
          {sides.map((s) => (
            <g key={s.id} className={`lk-basin lk-basin--${s.id}`} data-lk-basin={s.id}>
              <rect x={s.x0} y={RIM} width={s.x1 - s.x0} height={FLOOR - RIM} className="lk-void" />
              <g style={{ opacity: M.fade }} className="lk-fade">
                <rect x={s.x0} y={s.y} width={s.x1 - s.x0} height={FLOOR - s.y} className="lk-water" />
                <path
                  d={`M${s.x0} ${s.y} ${'q10 -5 20 0 t20 0 '.repeat(Math.floor((s.x1 - s.x0) / 40))}`}
                  className="lk-wave"
                />
              </g>
              {/* its tap (it fills) or its sluice (it empties) */}
              {s.nums[0] >= 0 || write ? (
                <g transform={`translate(${s.x0 + 34} ${RIM})`} className="lk-tap">
                  <path d="M-22 -34 H10 V0" />
                  {M.running && s.nums[0] > 0 ? (
                    <rect x="5" y="2" width="10" height={Math.max(0, s.y - RIM - 2)} className="lk-pour" />
                  ) : null}
                </g>
              ) : null}
              {s.nums[0] < 0 ? (
                <g transform={`translate(${s.id === 'left' ? s.x0 : s.x1} ${FLOOR - 18})`} className="lk-sluice">
                  <rect x="-10" y="-8" width="20" height="20" rx="4" />
                  {M.running ? <path d={s.id === 'left' ? 'M-14 2 h-22' : 'M14 2 h22'} className="lk-drain" /> : null}
                </g>
              ) : null}
              {/* its ruler, on its outer wall */}
              <g className="lk-ruler">
                {marks.map((m) => (
                  <g key={m} transform={`translate(${s.id === 'left' ? s.x0 : s.x1} ${Y(m)})`}>
                    <path d={s.id === 'left' ? 'M0 0 h10' : 'M0 0 h-10'} />
                    <text x={s.id === 'left' ? -8 : 8} y="4" textAnchor={s.id === 'left' ? 'end' : 'start'}>
                      {m}
                    </text>
                  </g>
                ))}
              </g>
              {/* in a `write` goal: what HIS plate announces, a violet mark that follows the water — or leaves it */}
              {showMarks ? (
                <g
                  transform={`translate(0 ${Y(levelOf(s.his, hold?.part ? hold.T : M.t))})`}
                  className="lk-mine"
                  data-lk-mine={s.id}
                >
                  <path d={`M${s.x0 + 6} 0 H${s.x1 - 6}`} />
                  <text x={s.x1 - 12} y="-6" textAnchor="end">
                    ta plaque
                  </text>
                </g>
              ) : null}
              {/* at the hold of a `meet` run: this basin's level, kept as a line */}
              {hold && !write ? <path d={`M${s.x0} ${s.y} H${s.x1}`} className="lk-level" /> : null}
            </g>
          ))}

          {/* the gate — it sinks into the floor when the levels are equal */}
          <g transform={`translate(${GX} 0)`} data-lk-gate={M.open > 0.5 ? 'open' : 'shut'}>
            <g className={`lk-gate${hold && !hold.same && !write ? ' is-stuck' : ''}`}>
              <rect x="-9" y={gateTop} width="18" height={Math.max(0, FLOOR - gateTop)} rx="4" />
              <path
                d={[40, 110, 180]
                  .filter((dy) => gateTop + dy < FLOOR - 8)
                  .map((dy) => `M-9 ${gateTop + dy} h18`)
                  .join(' ')}
              />
            </g>
          </g>
          {/* the gap between the two levels, measured on the gate (a `meet` run that is not the meeting) */}
          {hold && !hold.same && !write ? (
            <g className="lk-gap" data-lk-gap>
              <path d={`M${GX + 22} ${yL} V${yR} M${GX + 16} ${yL} h12 M${GX + 16} ${yR} h12`} />
            </g>
          ) : null}

          {/* ZÉRO ON HIS BARGE: it floats on the water of the basin it is in */}
          <g
            transform={`translate(${bargeX} ${bargeY})`}
            className="lk-barge"
            style={{ opacity: Math.max(0.25, M.fade) }}
          >
            <Barge />
            <g key={M.pull} className={M.pull ? 'lk-zero is-pulling' : 'lk-zero'}>
              <ZeroRider post mount="foot" x={-14} y={-13} scale={0.52} flip />
            </g>
          </g>

          {/* the clock line: minutes, the time that has run, HIS flag */}
          <g className="lk-clock">
            <path d={`M${XL} ${LINE} H${XR}`} className="lk-clock__line" />
            <path d={`M${XL} ${LINE} H${X(M.t)}`} className="lk-clock__run" />
            {ticks.map((t) => (
              <g key={t} transform={`translate(${X(t)} ${LINE})`}>
                <path d="M0 -6 v12" />
                <text y="24" textAnchor="middle">
                  {t}
                </text>
              </g>
            ))}
            <text x={XR + 14} y={LINE + 5} className="lk-clock__unit">
              minutes
            </text>
            <circle cx={X(M.t)} cy={LINE} r="6" className="lk-clock__now" />
          </g>
          {!write ? (
            <g
              transform={`translate(${X(M.flag)} ${LINE})`}
              className={`lk-flag${focus === 'flag' ? ' is-focus' : ''}`}
              onPointerDown={dragFlag}
              data-lk-flag={M.flag}
            >
              <rect x="-22" y="-52" width="58" height="62" fill="transparent" />
              <path d="M0 6 V-48" className="lk-flag__pole" />
              <path d="M0 -48 L32 -39 L0 -30 Z" className="lk-flag__cloth" />
            </g>
          ) : null}
          {/* the gem of a gate that opened */}
          {M.gems.map((g) => (
            <text
              key={g.id}
              x={GX}
              y={RIM - 30 - (1.4 - g.t) * 40}
              textAnchor="middle"
              className="lk-gem"
              opacity={Math.min(1, g.t)}
            >
              ★
            </text>
          ))}
          {/* the keeper, on the quay */}
          <KidFigure
            cx={W - 118}
            top={292}
            foot={412}
            skin="wheat"
            hair="dark"
            outfit="teal"
            mood={M.met ? 'proud' : 'happy'}
          />
        </svg>

        {/* —— what is written: the plates, the levels, the flag's minute, the keeper's words —— */}
        {sides.map((s) => (
          <div
            key={s.id}
            className={`lk-plate lk-plate--${s.id}${write ? ' is-mine' : ''}`}
            style={{ left: (s.x0 + s.x1) / 2, top: RIM - 52 }}
            data-lk-plate={s.id}
          >
            {write ? (
              s.names.map((name, j) => (
                <span key={name} className={`lk-num${focus === name ? ' is-focus' : ''}`} data-lk-num={name}>
                  <button
                    type="button"
                    aria-label="moins"
                    onClick={() => (d.focus(name), d.setHis(name, M.his[PLATES.indexOf(name)] - 1))}
                  >
                    −
                  </button>
                  <b onPointerDown={() => d.focus(name)}>
                    <Tex>{frTex(M.his[PLATES.indexOf(name)])}</Tex>
                  </b>
                  <button
                    type="button"
                    aria-label="plus"
                    onClick={() => (d.focus(name), d.setHis(name, M.his[PLATES.indexOf(name)] + 1))}
                  >
                    +
                  </button>
                  <small>{PLATE_LABEL[name[0]]}</small>
                  {j === 0 ? <i>et</i> : null}
                </span>
              ))
            ) : (
              <Tex>{exprTex(s.nums)}</Tex>
            )}
          </div>
        ))}
        {(M.running || hold) && !write
          ? sides.map((s) => (
              <div
                key={s.id}
                className="lk-read"
                style={{ left: (s.x0 + s.x1) / 2, top: Math.min(FLOOR - 34, s.y + 12) }}
                data-lk-read={s.id}
              >
                <Tex>{frTex(Math.round(levelOf(s.nums, M.t) * 10) / 10)}</Tex>
                {NB}
                {unit}
              </div>
            ))
          : null}
        {hold && !hold.same && !write ? (
          <div className="lk-gapword" style={{ left: GX + 34, top: (yL + yR) / 2 - 13 }}>
            écart{NB}: <Tex>{frTex(Math.round(Math.abs(L - R) * 10) / 10)}</Tex>
            {NB}
            {unit}
          </div>
        ) : null}
        {!write ? (
          <div
            className={`lk-mine-flag${focus === 'flag' ? ' is-focus' : ''}`}
            style={{ left: X(M.flag) + 96, top: LINE - 48 }}
          >
            <button type="button" aria-label="plus tôt" onClick={() => d.setFlag(M.flag - M.step)}>
              ◂
            </button>
            <b data-lk-minute>
              <Tex>{`x = ${frTex(M.flag)}`}</Tex>
            </b>
            <button type="button" aria-label="plus tard" onClick={() => d.setFlag(M.flag + M.step)}>
              ▸
            </button>
          </div>
        ) : null}
        <div className="lk-quayside" style={{ right: 6, top: 8, width: 228 }}>
          {M.ask ? (
            <div className="lk-ask" data-lk-ask>
              <small>{spec.keeper}</small>
              {M.ask.split('\n').map((line) => (
                <p key={line}>
                  <MathText>{line}</MathText>
                </p>
              ))}
            </div>
          ) : null}
          {G?.kind === 'try' ? (
            <table className="lk-table" data-lk-table>
              <thead>
                <tr>
                  <th>minute</th>
                  <th>à gauche</th>
                  <th>à droite</th>
                </tr>
              </thead>
              <tbody>
                {M.rows.map((r) => (
                  <tr key={r.T} className={hold && hold.T === r.T ? 'is-fresh' : ''} data-lk-row={r.T}>
                    <td>
                      <Tex>{frTex(r.T)}</Tex>
                    </td>
                    <td>
                      <Tex>{frTex(r.left)}</Tex>
                      {NB}
                      {unit}
                    </td>
                    <td>
                      <Tex>{frTex(r.right)}</Tex>
                      {NB}
                      {unit}
                    </td>
                  </tr>
                ))}
                {M.rows.length ? null : (
                  <tr>
                    <td colSpan={3} className="lk-table__empty">
                      Tes essais s’écriront ici.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          ) : null}
        </div>
      </div>
    </div>
  );
}
