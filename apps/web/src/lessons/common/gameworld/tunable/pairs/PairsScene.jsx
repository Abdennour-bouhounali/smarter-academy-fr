/**
 * THE SCENE KIND `pairs` — ITS DRAWING: a stand of the school fair, pale, across the whole screen, where two things
 * are drawn at random. On the left THE TWO EXPERIMENTS, one above the other (a wheel of equal parts, or a die): the
 * first is ringed in violet — it gives the ROWS —, the second in teal — it gives the COLUMNS. Beside them, on an
 * easel, THE TABLE: while he draws it (`lines`, `table`) it is HIS grid, empty, that grows with his handles, and a
 * launch puts the faces on its headers and fills its cells; otherwise it stands whole, and a launch ticks, numbers
 * or greys its cells. On the far right WHAT HE KEEPS: the table of his answers. ZÉRO stands by the stand, on foot; the
 * host (a person) stands under the answers. Canvas: 478 units high.
 */
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import KidFigure from '../../../components/KidFigure';
import MathText from '../../../components/MathText';
import { ZeroRider } from '../parts';
import { STAR } from '../chance/chance';
import { cellsOf, holdsOf, neverOf } from './pairs';
import { director } from './director';

const Tex = ({ children }) => <MathText>{`$${children}$`}</MathText>;
const H = 478;
const PANEL = 300;
const FLOOR = 418;
const X0 = 256; // where the stand starts
const R = 52; // an experiment's wheel
const rad = (deg) => (deg * Math.PI) / 180;
const PIPS = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] };
const LABEL = { r: 'Lignes', c: 'Colonnes', n: 'Issues', a: 'Cases favorables' };

/** One face, drawn small: a number, a coloured disc — or, at the costume stand, a hat (first) or a scarf (second). */
function Token({ E, v, x, y, s = 9, skin, which }) {
  if (E.num)
    return (
      <text x={x} y={y + s * 0.6} textAnchor="middle" className={`pa-digit${s < 9 ? ' pa-digit--small' : ''}`}>
        {v}
      </text>
    );
  if (skin === 'costume') {
    const k = s / 9;
    return which === 0 ? (
      <g transform={`translate(${x} ${y}) scale(${k})`}>
        <path d="M-6 4 v-9 q6 -5 12 0 v9 Z" className={`pa-token pa-fill--${v}`} />
        <path d="M-11 4 h22 v3 h-22 Z" className={`pa-token pa-fill--${v}`} />
      </g>
    ) : (
      <g transform={`translate(${x} ${y}) scale(${k})`}>
        <path d="M0 0 l5 -1 l3 10 l-5 1 Z" className={`pa-token pa-fill--${v}`} />
        <path d="M-9 -6 q9 5 18 0 v5 q-9 6 -18 0 Z" className={`pa-token pa-fill--${v}`} />
      </g>
    );
  }
  return (
    <g>
      <circle cx={x} cy={y} r={s} className={`pa-token pa-fill--${v}`} />
      {v === STAR ? (
        <text x={x} y={y + s * 0.55} textAnchor="middle" className="pa-star" style={{ fontSize: s * 1.5 }}>
          ★
        </text>
      ) : null}
    </g>
  );
}

/** An experiment: a wheel cut in its equal parts, or a die with its six faces written under it. */
function Experiment({ E, which, cx, cy, name, skin }) {
  const N = E.faces.length;
  const at = (deg, r) => [cx + r * Math.cos(rad(deg)), cy + r * Math.sin(rad(deg))];
  const angle = (i) => -90 + (i * 360) / N;
  return (
    <g data-pa-exp={which} data-pa-faces={N} data-pa-num={E.num ? '1' : '0'}>
      {E.look === 'die' ? (
        <g>
          <rect x={cx - 36} y={cy - 44} width="72" height="72" rx="14" className="pa-die" />
          <rect x={cx - 41} y={cy - 49} width="82" height="82" rx="18" className={`pa-ring pa-ring--${which}`} />
          {PIPS[5].map((p) => (
            <circle
              key={p}
              cx={cx - 18 + (p % 3) * 18}
              cy={cy - 26 + Math.floor(p / 3) * 18}
              r="5"
              className="pa-pip"
            />
          ))}
          {E.faces.map((v, i) => (
            <text
              key={i}
              x={cx + (i - (N - 1) / 2) * 17}
              y={cy + 52}
              textAnchor="middle"
              className="pa-digit pa-digit--small"
              data-pa-face={i}
              data-pa-v={v}
            >
              {v}
            </text>
          ))}
        </g>
      ) : (
        <g>
          <circle cx={cx} cy={cy} r={R + 6} className={`pa-ring pa-ring--${which}`} />
          {E.faces.map((v, i) => {
            const [x1, y1] = at(angle(i), R);
            const [x2, y2] = at(angle(i + 1), R);
            const [tx, ty] = at(angle(i + 0.5), R * 0.62);
            return (
              <g key={i} data-pa-face={i} data-pa-v={v}>
                <path
                  d={`M${cx} ${cy} L${x1} ${y1} A${R} ${R} 0 ${N === 1 ? 1 : 0} 1 ${x2} ${y2} Z`}
                  className={`pa-part ${E.num ? 'pa-fill--6' : `pa-fill--${v}`}`}
                />
                {E.num ? (
                  <text x={tx} y={ty + 6} textAnchor="middle" className="pa-digit">
                    {v}
                  </text>
                ) : v === STAR ? (
                  <text x={tx} y={ty + 6} textAnchor="middle" className="pa-star" style={{ fontSize: 16 }}>
                    ★
                  </text>
                ) : null}
              </g>
            );
          })}
          <circle cx={cx} cy={cy} r="7" className="pa-hub" />
          <path d={`M${cx - 9} ${cy - R - 16} h18 l-9 16 Z`} className="pa-pointer" />
        </g>
      )}
      <text x={cx} y={cy + R + 26} textAnchor="middle" className="pa-caption">
        {name}
      </text>
      {/* which line of the table it gives */}
      <g transform={`translate(${cx - R - 26} ${cy - R + 4})`}>
        <circle r="12" className={`pa-mark pa-ring--${which}`} />
        <text y="5" textAnchor="middle" className="pa-mark__text">
          {which + 1}
        </text>
      </g>
      {skin === 'costume' ? (
        <Token E={{ num: false }} v={6} x={cx + R + 22} y={cy - R + 6} skin={skin} which={which} />
      ) : null}
    </g>
  );
}

export default function PairsScene({ spec, ctx, bridge }) {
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
  const G = M.goal;
  const kind = G?.kind ?? 'lines';
  const run = M.run;
  const his = M.his;
  const focus = d.handles()[M.handle] ?? null;
  const WW = W - PANEL - 16; // the world's width
  const [A, B, ev] = M.nums;
  const F = M.frame;
  const mid = (X0 + WW - 8) / 2;
  const skin = spec.skin;
  // —— the table: HIS grid while he draws it, the whole table otherwise ——
  const drawing = kind === 'lines' || kind === 'table';
  const rows = A ? (drawing ? (his.r ?? 1) : A.faces.length) : 0;
  const cols = B ? (drawing ? (his.c ?? 1) : B.faces.length) : 0;
  const headRows = drawing ? (F?.rows ?? 0) : rows; // the rows that carry their face
  const headCols = drawing ? (F?.cols ?? 0) : cols;
  const filled = drawing ? (F?.filled ?? 0) : rows;
  const ex = X0 + 96;
  const bx = ex + R + 64;
  const bw = Math.max(WW - 22 - bx, 300);
  const cw = Math.min(64, (bw - 28) / (cols + 1));
  const chh = Math.min(44, 300 / (rows + 1));
  const gx = bx + (bw - cw * (cols + 1)) / 2;
  const gy = 78 + (308 - chh * (rows + 1)) / 2;
  const ts = Math.max(6, Math.min(9, chh / 4.4, cw / 6.4)); // a token's size
  const all = A && B ? cellsOf(A, B) : [];
  const never = kind === 'least' && ev ? neverOf(ev) : null;
  const rank = (q, test) => all.filter((p) => (p.i < q.i || (p.i === q.i && p.j <= q.j)) && test(p)).length;
  const stateOf = (q) => {
    if (kind === 'chance' && ev && holdsOf(ev, q.x, q.y) && rank(q, (p) => holdsOf(ev, p.x, p.y)) <= (F?.ticked ?? 0))
      return 'ticked';
    if (never && F?.shade) {
      if (holdsOf(never, q.x, q.y)) return 'shade';
      if (rank(q, (p) => !holdsOf(never, p.x, p.y)) <= (F?.his ?? 0)) return 'his';
    }
    return '';
  };
  const over =
    kind === 'least' && run && F?.shade && run.why === 'rest' && run.side > 0
      ? Math.min(his.a - (run.total - run.never), 6)
      : 0;

  const stepper = (name) => (
    <span key={name} className={`mt-num${focus === name ? ' is-focus' : ''}`} data-pa-num={name}>
      <button type="button" aria-label="moins" onClick={() => (d.focus(name), d.setHis(name, his[name] - 1))}>
        −
      </button>
      <b onPointerDown={() => d.focus(name)}>
        <Tex>{String(his[name] ?? 0)}</Tex>
      </b>
      <button type="button" aria-label="plus" onClick={() => (d.focus(name), d.setHis(name, his[name] + 1))}>
        +
      </button>
    </span>
  );
  const say = (t) => (
    <span key={t} className="mt-bar__say">
      {t}
    </span>
  );
  const look = { skin: 'light', hair: 'black', hairStyle: 'curly', outfit: 'green', ...(spec.look ?? {}) };

  return (
    <div
      ref={root}
      className={`mt-root pa-root${M.running ? ' is-running' : ''}${run && !run.live ? (run.ok ? ' is-ok' : ' is-off') : ''}`}
      data-pa-goal={G?.kind ?? ''}
      data-pa-skin={skin}
    >
      <div className="mt-canvas" style={{ width: W, height: H, transform: `scale(${scale})` }}>
        <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} className="mt-svg" aria-hidden="true">
          <rect width={W} height={H} className="pa-wall" />
          <rect y={FLOOR} width={W} height={H - FLOOR} className="pa-floor" />
          {/* the fair: a garland of flags */}
          <path d={`M0 22 Q${WW / 2} 62 ${WW} 22`} className="pa-string" />
          {Array.from({ length: Math.floor(WW / 46) }, (_, i) => {
            const x = 20 + i * 46;
            const t = x / WW;
            const y = 22 + 80 * t * (1 - t);
            return <path key={i} d={`M${x - 9} ${y} h18 l-9 17 Z`} className={`pa-flag pa-flag--${i % 3}`} />;
          })}
          <path d={`M0 ${FLOOR} H${W}`} className="pa-skirting" />
          {/* the posts of the two experiments, the board on its easel */}
          <rect x={ex - 5} y={150} width="10" height={FLOOR - 150} className="pa-post" />
          <path d={`M${ex - 46} ${FLOOR} q46 -22 92 0 Z`} className="pa-foot" />
          <path
            d={`M${bx + 24} 392 L${bx + 6} ${FLOOR} M${bx + bw - 24} 392 L${bx + bw - 6} ${FLOOR}`}
            className="pa-leg"
          />
          <rect x={bx} y={70} width={bw} height={324} rx="8" className="pa-board" />
          <g style={{ opacity: M.fade }} className="mt-fade" data-pa-stand="">
            {A ? (
              <Experiment E={A} which={0} cx={ex} cy={142} name={spec.captions?.[0] ?? '1re épreuve'} skin={skin} />
            ) : null}
            {B ? (
              <Experiment E={B} which={1} cx={ex} cy={306} name={spec.captions?.[1] ?? '2e épreuve'} skin={skin} />
            ) : null}
            {/* —— the table —— */}
            <g data-pa-grid="" data-pa-rows={rows} data-pa-cols={cols}>
              {Array.from({ length: cols }, (_, j) => {
                const on = j < headCols && j < (B?.faces.length ?? 0);
                return (
                  <g key={`c${j}`} data-pa-head="col" data-pa-v={on ? B.faces[j] : ''}>
                    <rect
                      x={gx + cw * (j + 1)}
                      y={gy}
                      width={cw}
                      height={chh}
                      className={`pa-head pa-head--col${on ? '' : ' is-empty'}`}
                    />
                    {on ? (
                      <Token
                        E={B}
                        v={B.faces[j]}
                        x={gx + cw * (j + 1.5)}
                        y={gy + chh / 2}
                        s={ts + 1}
                        skin={skin}
                        which={1}
                      />
                    ) : null}
                  </g>
                );
              })}
              {Array.from({ length: rows }, (_, i) => {
                const on = i < headRows && i < (A?.faces.length ?? 0);
                return (
                  <g key={`r${i}`} data-pa-head="row" data-pa-v={on ? A.faces[i] : ''}>
                    <rect
                      x={gx}
                      y={gy + chh * (i + 1)}
                      width={cw}
                      height={chh}
                      className={`pa-head pa-head--row${on ? '' : ' is-empty'}`}
                    />
                    {on ? (
                      <Token
                        E={A}
                        v={A.faces[i]}
                        x={gx + cw / 2}
                        y={gy + chh * (i + 1.5)}
                        s={ts + 1}
                        skin={skin}
                        which={0}
                      />
                    ) : null}
                  </g>
                );
              })}
              {Array.from({ length: rows * cols }, (_, n) => {
                const i = Math.floor(n / cols);
                const j = n % cols;
                const x0 = gx + cw * (j + 1);
                const y0 = gy + chh * (i + 1);
                const q = all.find((p) => p.i === i && p.j === j);
                const on = Boolean(q) && i < filled && j < headCols;
                const state = on ? stateOf(q) : '';
                return (
                  <g
                    key={n}
                    data-pa-cell={n}
                    data-pa-filled={on ? '1' : '0'}
                    data-pa-x={on ? q.x : ''}
                    data-pa-y={on ? q.y : ''}
                    data-pa-state={state}
                  >
                    <rect
                      x={x0}
                      y={y0}
                      width={cw}
                      height={chh}
                      className={`pa-box${on ? '' : ' is-empty'}${state ? ` is-${state}` : ''}`}
                    />
                    {on ? (
                      <g className={state === 'shade' ? 'pa-dim' : ''}>
                        {G.show === 'sum' ? (
                          <text x={x0 + cw / 2} y={y0 + chh / 2 + 6} textAnchor="middle" className="pa-sum">
                            {q.x + q.y}
                          </text>
                        ) : (
                          <>
                            <Token
                              E={A}
                              v={q.x}
                              x={x0 + cw / 2 - ts - 2}
                              y={y0 + chh / 2}
                              s={ts}
                              skin={skin}
                              which={0}
                            />
                            <Token
                              E={B}
                              v={q.y}
                              x={x0 + cw / 2 + ts + 2}
                              y={y0 + chh / 2}
                              s={ts}
                              skin={skin}
                              which={1}
                            />
                          </>
                        )}
                      </g>
                    ) : null}
                    {state === 'ticked' || state === 'his' ? (
                      <path d={`M${x0 + cw - 15} ${y0 + 9} l3.5 3.5 l6.5 -8`} className="pa-tick" />
                    ) : null}
                    {n < (F?.counted ?? 0) ? (
                      <text x={x0 + 3} y={y0 + 12} className="pa-rank" data-pa-count={n + 1}>
                        {n + 1}
                      </text>
                    ) : null}
                  </g>
                );
              })}
              {Array.from({ length: over }, (_, i) => (
                <rect
                  key={i}
                  x={gx + cw + i * 22}
                  y={gy + chh * (rows + 1) + 6}
                  width="18"
                  height="12"
                  rx="3"
                  className="pa-over"
                  data-pa-over={i + 1}
                />
              ))}
            </g>
          </g>
          <g key={M.pull} className={M.pull ? 'mt-zero is-pulling' : 'mt-zero'}>
            <ZeroRider post mount="foot" x={112} y={FLOOR} scale={1.5} />
          </g>
          <KidFigure
            cx={WW + 246}
            top={FLOOR - 172}
            foot={FLOOR}
            skin={look.skin}
            hair={look.hair}
            hairStyle={look.hairStyle}
            outfit={look.outfit}
            mood={M.met ? 'proud' : 'happy'}
            data-pa-host=""
          />
          <g transform={`translate(${WW + 128} 0)`}>
            <rect x="-3" y="236" width="6" height={FLOOR - 236} className="pa-post" />
            <path d="M3 240 h44 l-12 14 l12 14 h-44 Z" className="pa-pennant" />
          </g>
          {M.gems.map((g) => (
            <text key={g.id} x={mid} y={60 - (1.4 - g.t) * 30} textAnchor="middle" className="mt-gem">
              ★
            </text>
          ))}
        </svg>

        {/* —— THE TABLE of his answers —— */}
        <div className="mt-table pa-table" style={{ left: WW + 16, top: 6, width: PANEL - 8 }} data-pa-table>
          <div className="mt-table__head">
            <span className="mt-tint--blue">tes réponses</span>
          </div>
          {M.rows.length ? (
            M.rows.map((r) => (
              <div key={r.id} className={`mt-table__row${r.ok ? '' : ' is-off'}`} data-pa-row={r.ok ? 'ok' : 'off'}>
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
          <div className="mt-bar" style={{ left: WW / 2, top: 422 }} data-pa-bar={kind}>
            {d
              .handles()
              .flatMap((h) => [
                say(h === 'n' && (kind === 'chance' || kind === 'least') ? 'Cases en tout' : LABEL[h]),
                stepper(h),
              ])}
          </div>
        ) : null}
        {M.ask ? (
          <div className="mt-ask" style={{ left: 8, top: 8, width: 212 }} data-pa-ask>
            <small>{spec.host}</small>
            <MathText>{M.ask}</MathText>
          </div>
        ) : null}
      </div>
    </div>
  );
}
