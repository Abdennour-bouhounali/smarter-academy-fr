/**
 * THE SCENE KIND `bands` — ITS DRAWING: a stand of the school fair whose lawn is cut in BANDS, pale, across the whole
 * screen. Above every band stands its PILE: one cell for every throw that fell there — the piles are a histogram, its
 * scale on the left, the bounds of the classes written under the lawn. A launch plays HIS answer on it: the ball flies
 * to where it lands, the cells of a group are ticked up to his number, the values of the list (a sheet pinned on the
 * left) fall under the bars he raised. On the far right WHAT HE KEEPS: the table of his answers. ZÉRO stands by the
 * lawn, on foot; the host (a person) stands under the table. Canvas: 478 units high.
 */
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import KidFigure from '../../../components/KidFigure';
import MathText from '../../../components/MathText';
import { ZeroRider } from '../parts';
import { boundsOf, classOf, classTex, TOP } from './bands';
import { director } from './director';

const Tex = ({ children }) => <MathText>{`$${children}$`}</MathText>;
const H = 478;
const PANEL = 300;
const FLOOR = 418;
const BASE = 372; // the lawn: the piles stand on it
const X0 = 256; // where the stand starts
const STEP = 28; // the height of one cell
const NB = ' ';
const yOf = (n) => BASE - n * STEP;
const fr = (v) => String(v / 10).replace('.', ',');

export default function BandsScene({ spec, ctx, bridge }) {
  const [, setTick] = useState(0);
  const ref = useRef(null);
  if (!ref.current) ref.current = director(spec, ctx, () => setTick((n) => n + 1));
  const d = ref.current;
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
        const W = Math.max(960, Math.round(w / k));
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
  const A = spec.axis;
  const G = M.goal;
  const kind = G?.kind ?? 'sort';
  const run = M.run;
  const his = M.his;
  const focus = d.handles()[M.handle] ?? null;
  const WW = W - PANEL - 16; // the world's width
  const build = kind === 'build';
  const sort = kind === 'sort';
  const bounds = boundsOf(A);
  const classes = Array.from({ length: A.count }, (_, i) => i);
  // —— what stands on the lawn: the film's frame, or the question as it is found ——
  const F = M.frame;
  const piles = F?.piles ?? (sort ? M.pile : build ? [] : (M.nums[0] ?? []));
  const bars = build ? (F?.bars ?? classes.map((i) => his[`b${i}`] ?? 0)) : null;
  const lit = F?.lit ?? null;
  const band = sort ? (his.k ?? -1) : -1; // his band, on the lawn
  const values = build && Array.isArray(M.nums[0]) ? M.nums[0] : [];
  const fallen = build && F ? piles.reduce((s, c) => s + c, 0) : 0;
  // a value of the sheet is struck once it fell — up to the bar that stops the count, never further
  const struck = (v, i) => (F?.upto != null ? classOf(A, v) < F.upto : i < fallen);
  // the chart: a sheet of values takes the left of the stand when he raises the bars himself
  const left = X0 + 54 + (build ? 182 : 0);
  const right = WW - 34;
  const bw = (right - left) / A.count;
  const xOf = (v) => left + ((v / 10 - A.start) / A.step) * bw;
  const mid = (X0 + WW - 8) / 2;
  const stripes = Math.max(Math.round((WW + 8 - X0) / 46), 1);
  const stripe = (WW + 8 - X0) / stripes;
  const ball = sort && M.nums.length ? (F?.ball ?? { v: M.nums[0], landed: false }) : null;
  let seen = 0; // the cells of the lit bars met so far, from the first bar up

  const stepper = (name, label) => (
    <span key={name} className={`mt-num${focus === name ? ' is-focus' : ''}`} data-bd-num={name}>
      <button type="button" aria-label="moins" onClick={() => (d.focus(name), d.setHis(name, his[name] - 1))}>
        −
      </button>
      <b onPointerDown={() => d.focus(name)}>
        <Tex>{String(his[name] ?? 0)}</Tex>
      </b>
      <button type="button" aria-label="plus" onClick={() => (d.focus(name), d.setHis(name, his[name] + 1))}>
        +
      </button>
      {label ? <i>{label}</i> : null}
    </span>
  );
  const say = (t) => <span className="mt-bar__say">{t}</span>;

  return (
    <div
      ref={root}
      className={`mt-root bd-root${M.running ? ' is-running' : ''}${run && !run.live ? (run.ok ? ' is-ok' : ' is-off') : ''}`}
      data-bd-goal={G?.kind ?? ''}
    >
      <div className="mt-canvas" style={{ width: W, height: H, transform: `scale(${scale})` }}>
        <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} className="mt-svg" aria-hidden="true">
          <rect width={W} height={H} className="bd-wall" />
          <rect y={FLOOR} width={W} height={H - FLOOR} className="bd-floor" />
          {/* the fair: a garland of flags */}
          <path d={`M0 22 Q${WW / 2} 62 ${WW} 22`} className="bd-string" />
          {Array.from({ length: Math.floor(WW / 46) }, (_, i) => {
            const x = 20 + i * 46;
            const t = x / WW;
            const y = 22 + 80 * t * (1 - t);
            return <path key={i} d={`M${x - 9} ${y} h18 l-9 17 Z`} className={`bd-flag bd-flag--${i % 3}`} />;
          })}
          <path d={`M0 ${FLOOR} H${W}`} className="bd-skirting" />
          {/* the stand: two posts, a striped awning */}
          <rect x={X0 + 4} y={78} width="7" height={FLOOR - 78} className="bd-post" />
          <rect x={WW - 19} y={78} width="7" height={FLOOR - 78} className="bd-post" />
          {Array.from({ length: stripes }, (_, i) => (
            <path
              key={i}
              d={`M${X0 - 8 + i * stripe} 64 h${stripe} v24 q${-stripe / 2} 16 ${-stripe} 0 Z`}
              className={`bd-awning bd-awning--${i % 2}`}
            />
          ))}
          <g
            style={{ opacity: M.fade }}
            className="mt-fade"
            data-bd-chart=""
            data-bd-start={A.start}
            data-bd-step={A.step}
            data-bd-count={A.count}
            data-bd-unit={A.unit}
          >
            {/* the scale: a cell, a throw */}
            {Array.from({ length: TOP + 1 }, (_, i) => (
              <g key={i}>
                <path d={`M${left - 8} ${yOf(i)} H${right + 8}`} className="bd-grid" />
                <text x={left - 14} y={yOf(i) + 4} textAnchor="end" className="bd-tick">
                  {i}
                </text>
              </g>
            ))}
            <text x={left - 6} y={yOf(TOP) - 12} textAnchor="end" className="bd-axis">
              effectif
            </text>
            {/* the lawn, cut in bands */}
            <rect x={left - 10} y={BASE} width={right - left + 20} height="20" rx="4" className="bd-lawn" />
            {band >= 0 ? (
              <g data-bd-band={band}>
                <rect x={left + band * bw} y={yOf(TOP)} width={bw} height={TOP * STEP} className="bd-band__column" />
                <rect x={left + band * bw} y={BASE} width={bw} height="20" className="bd-band" />
              </g>
            ) : null}
            {bounds.map((b, i) => (
              <g key={b}>
                <path d={`M${left + i * bw} ${BASE - 3} v26`} className="bd-bound" />
                <text x={left + i * bw} y={BASE + 40} textAnchor="middle" className="bd-label">
                  {b}
                </text>
              </g>
            ))}
            <text x={right + 16} y={BASE + 40} className="bd-axis">
              {A.unit}
            </text>
            {/* the piles: one cell for every value of the class */}
            {classes.map((k) => {
              const n = piles[k] ?? 0;
              const on = lit ? k >= lit[0] && k <= lit[1] : true;
              const from = seen;
              if (lit && on && !sort) seen += n;
              return (
                <g
                  key={k}
                  className={`bd-pile${on || sort ? '' : ' is-dim'}`}
                  data-bd-pile={k}
                  data-bd-height={n}
                  data-bd-lo={bounds[k]}
                  data-bd-hi={bounds[k + 1]}
                >
                  {Array.from({ length: n }, (_, c) => {
                    const ticked = !sort && lit && on && from + c < (F?.ticked ?? 0);
                    return (
                      <g key={c} data-bd-cell={ticked ? 'ticked' : ''}>
                        <rect
                          x={left + k * bw + 3}
                          y={yOf(c + 1) + 2}
                          width={bw - 6}
                          height={STEP - 3}
                          rx="4"
                          className={`bd-cell${ticked ? ' is-ticked' : ''}`}
                        />
                        {ticked ? (
                          <path
                            d={`M${left + (k + 0.5) * bw - 7} ${yOf(c + 0.5) + 1} l5 5 l9 -11`}
                            className="bd-check"
                          />
                        ) : null}
                      </g>
                    );
                  })}
                </g>
              );
            })}
            {/* the bars he raises */}
            {bars
              ? bars.map((h, k) => {
                  const flag = F?.flag === k;
                  return (
                    <g key={k} data-bd-his={k} data-bd-height={h} className={flag ? 'is-flag' : ''}>
                      <rect
                        x={left + k * bw + 1}
                        y={yOf(h) - (h ? 0 : 3)}
                        width={bw - 2}
                        height={h ? h * STEP : 3}
                        rx="3"
                        className={`bd-his${focus === `b${k}` && !F ? ' is-focus' : ''}`}
                      />
                      {flag && (F.hole || F.spare) ? (
                        <rect
                          x={left + k * bw + 3}
                          y={yOf(F.hole ? h : h + 1) + 2}
                          width={bw - 6}
                          height={STEP - 3}
                          rx="4"
                          className={`bd-gap${F.spare ? ' is-over' : ''}`}
                          data-bd-gap={F.spare ? 'over' : 'hole'}
                        />
                      ) : null}
                      {flag ? (
                        <text
                          x={left + (k + 0.5) * bw}
                          y={yOf(Math.max(h, piles[k] ?? 0)) - 8}
                          textAnchor="middle"
                          className="bd-note"
                        >
                          ta barre
                        </text>
                      ) : null}
                    </g>
                  );
                })
              : null}
            {/* the sheet of the values he sorts */}
            {build && values.length ? (
              <g transform={`translate(${X0 + 22} 116)`} data-bd-sheet={values.length}>
                <rect width="168" height={48 + Math.ceil(values.length / 4) * 27} rx="6" className="bd-sheet" />
                <circle cx="84" cy="7" r="4" className="bd-pin" />
                <text x="84" y="30" textAnchor="middle" className="bd-sheet__title">
                  {`Relevé (en${NB}${A.unit})`}
                </text>
                {values.map((v, i) => (
                  <text
                    key={i}
                    x={24 + (i % 4) * 40}
                    y={58 + Math.floor(i / 4) * 27}
                    textAnchor="middle"
                    className={`bd-value${build && F && struck(v, i) ? ' is-done' : ''}`}
                    data-bd-value={v}
                  >
                    {fr(v)}
                  </text>
                ))}
              </g>
            ) : null}
            {/* the throw: in Zéro's hand, then where it lands */}
            {ball ? (
              <g
                key={`${M.g}-${M.idx}-${M.tries}`}
                className="bd-ball"
                style={{
                  transform: ball.landed ? `translate(${xOf(ball.v)}px, ${BASE + 10}px)` : `translate(190px, 286px)`,
                }}
                data-bd-ball={ball.landed ? 'landed' : 'hand'}
                data-bd-v={ball.v}
              >
                <circle r="9" className="bd-ball__dot" />
                <rect x="-36" y="-40" width="72" height="24" rx="8" className="bd-ball__tag" />
                <text y="-23" textAnchor="middle" className="bd-ball__text">
                  {`${fr(ball.v)}${NB}${A.unit}`}
                </text>
              </g>
            ) : null}
          </g>
          <g key={M.pull} className={M.pull ? 'mt-zero is-pulling' : 'mt-zero'}>
            <ZeroRider post mount="foot" x={112} y={FLOOR} scale={1.5} />
          </g>
          <KidFigure
            cx={WW + 246}
            top={FLOOR - 172}
            foot={FLOOR}
            skin="brown"
            hair="black"
            hairStyle="short"
            outfit="green"
            mood={M.met ? 'proud' : 'happy'}
            data-bd-host=""
          />
          {/* beside the host: a pennant, a crate of balls */}
          <g transform={`translate(${WW + 128} 0)`}>
            <rect x="-3" y="236" width="6" height={FLOOR - 236} className="bd-post" />
            <path d="M3 240 h44 l-12 14 l12 14 h-44 Z" className="bd-pennant" />
          </g>
          <g transform={`translate(${WW + 36} ${FLOOR})`}>
            <circle cx="16" cy="-36" r="9" className="bd-ball__dot" />
            <circle cx="36" cy="-39" r="9" className="bd-ball__dot" />
            <circle cx="54" cy="-35" r="9" className="bd-ball__dot" />
            <path d="M0 -32 H70 L64 0 H6 Z" className="bd-crate" />
            <path d="M3 -18 H67" className="bd-crate__slat" />
          </g>
          {M.gems.map((g) => (
            <text key={g.id} x={mid} y={110 - (1.4 - g.t) * 40} textAnchor="middle" className="mt-gem">
              ★
            </text>
          ))}
        </svg>

        {/* —— THE TABLE of his answers —— */}
        <div className="mt-table bd-table" style={{ left: WW + 16, top: 6, width: PANEL - 8 }} data-bd-table>
          <div className="mt-table__head">
            <span className="mt-tint--blue">tes réponses</span>
          </div>
          {M.rows.length ? (
            M.rows.map((r) => (
              <div key={r.id} className={`mt-table__row${r.ok ? '' : ' is-off'}`} data-bd-row={r.ok ? 'ok' : 'off'}>
                <span>
                  <Tex>{String(r.cells[0])}</Tex>
                </span>
              </div>
            ))
          ) : (
            <div className="mt-table__empty">Tes réponses s’écriront ici.</div>
          )}
        </div>

        {/* —— his handles, on a bar at the bottom of the world —— */}
        {G && !M.done ? (
          <div className="mt-bar" style={{ left: WW / 2, top: 422 }} data-bd-bar={kind}>
            {sort ? (
              <>
                {say('Ta bande')}
                <span className={`bd-choice${focus === 'k' ? ' is-focus' : ''}`} data-bd-num="k">
                  {classes.map((k) => (
                    <button
                      key={k}
                      type="button"
                      aria-pressed={his.k === k}
                      className={his.k === k ? 'is-on' : ''}
                      data-bd-pick={k}
                      onClick={() => d.setHis('k', k)}
                    >
                      <Tex>{classTex(A, k)}</Tex>
                    </button>
                  ))}
                </span>
              </>
            ) : build ? (
              <>
                {say('Hauteurs')}
                {classes.map((k) => stepper(`b${k}`, <Tex>{classTex(A, k)}</Tex>))}
              </>
            ) : kind === 'share' ? (
              <>
                {say('Effectif')}
                {stepper('n')}
                {say('Fréquence')}
                {stepper('p', '%')}
              </>
            ) : (
              <>
                {say('Effectif')}
                {stepper('n', spec.noun.many)}
              </>
            )}
          </div>
        ) : null}
        {M.ask ? (
          <div className="mt-ask" style={{ left: 8, top: 8, width: 212 }} data-bd-ask>
            <small>{spec.host}</small>
            <MathText>{M.ask}</MathText>
          </div>
        ) : null}
      </div>
    </div>
  );
}
