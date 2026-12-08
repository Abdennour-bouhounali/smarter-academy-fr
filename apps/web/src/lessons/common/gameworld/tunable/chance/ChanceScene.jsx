/**
 * THE SCENE KIND `chance` — ITS DRAWING: a stand of the school fair, pale, across the whole screen, where one thing is
 * drawn at random. `skin: 'wheel'`: a big wheel on its post, a pointer at the top, a tick on the rim at every equal
 * part; neighbours of the same colour are one sector until a film cuts the wheel; beside it a board where the film
 * writes the parts of every colour, or lays one turn of the wheel. `skin: 'pond'`: a basin under an awning, one duck
 * for every outcome. A launch plays HIS answer: colours are flagged, favourable outcomes ticked, possible ones
 * numbered. On the far right WHAT HE KEEPS: the table of his answers. ZÉRO stands by the stand, on foot; the host (a
 * person) stands under the table. Canvas: 478 units high.
 */
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import KidFigure from '../../../components/KidFigure';
import MathText from '../../../components/MathText';
import { ZeroRider } from '../parts';
import { fairWord, NAMES, runsOf, STAR, talliesOf } from './chance';
import { director } from './director';

const Tex = ({ children }) => <MathText>{`$${children}$`}</MathText>;
const H = 478;
const PANEL = 300;
const FLOOR = 418;
const X0 = 256; // where the stand starts
const R = 132; // the wheel
const CY = 236;
const NB = ' ';
const rad = (deg) => (deg * Math.PI) / 180;

export default function ChanceScene({ spec, ctx, bridge }) {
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
  const kind = G?.kind ?? 'list';
  const run = M.run;
  const his = M.his;
  const focus = d.handles()[M.handle] ?? null;
  const WW = W - PANEL - 16; // the world's width
  const wheel = spec.skin === 'wheel';
  const parts = M.nums[0] ?? [];
  const event = M.nums[1] ?? [];
  const N = parts.length;
  const F = M.frame;
  const mid = (X0 + WW - 8) / 2;
  // —— the wheel: sectors until it is cut, then its equal parts ——
  const cx = X0 + (WW - X0) * 0.36;
  const whole = kind === 'list' || kind === 'fair' || Boolean(G?.merged);
  const cut = !whole || Boolean(F?.cut);
  const at = (deg, r) => [cx + r * Math.cos(rad(deg)), CY + r * Math.sin(rad(deg))];
  const angle = (i) => -90 + (i * 360) / (N || 1);
  const sector = (from, k) => {
    if (k >= N) return `M${cx - R} ${CY} a${R} ${R} 0 1 0 ${2 * R} 0 a${R} ${R} 0 1 0 ${-2 * R} 0 Z`;
    const [x1, y1] = at(angle(from), R);
    const [x2, y2] = at(angle(from + k), R);
    return `M${cx} ${CY} L${x1} ${y1} A${R} ${R} 0 ${(k * 360) / N > 180 ? 1 : 0} 1 ${x2} ${y2} Z`;
  };
  const runs = wheel && N ? [...runsOf(parts)].sort((a, b) => a.from - b.from) : [];
  const pieces = cut ? parts.map((c, i) => ({ c, from: i, parts: 1 })) : runs;
  const nth = (i) => parts.slice(0, i + 1).filter((c) => event.includes(c)).length; // its rank among the favourable
  const ticked = (i) => event.includes(parts[i]) && nth(i) <= (F?.ticked ?? 0);
  // —— the board beside the wheel ——
  const bx = cx + R + 58;
  const bw = Math.max(WW - 26 - bx, 200);
  const bar = F?.bar ?? null;
  const tallies = F?.tally ? talliesOf(parts) : null;
  const cell = Math.min(22, (bw - 28) / 12);
  const over = bar ? Math.min(Math.max(bar.have + bar.his - bar.total, 0), 6) : 0;
  // —— the pond ——
  const px = X0 + 26;
  const pw = WW - 26 - px;
  const rows = N <= 6 ? 1 : N <= 14 ? 2 : 3;
  const cols = Math.ceil((N || 1) / rows);
  const rowY = rows === 1 ? [292] : rows === 2 ? [250, 338] : [232, 292, 352];
  const small = cols > 7 ? 0.84 : 1;
  const duckAt = (i) => [
    px + 46 + ((i % cols) + 0.5) * ((pw - 92) / cols) + (((i * 37) % 9) - 4) * 1.5,
    rowY[Math.floor(i / cols)] + (((i * 53) % 7) - 3) * 2,
  ];
  const stripes = Math.max(Math.round((WW + 8 - X0) / 46), 1);
  const stripe = (WW + 8 - X0) / stripes;

  const stepper = (name) => (
    <span key={name} className={`mt-num${focus === name ? ' is-focus' : ''}`} data-ch-num={name}>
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
  const say = (t) => <span className="mt-bar__say">{t}</span>;
  const look = { skin: 'light', hair: 'chestnut', hairStyle: 'curly', outfit: 'orange', ...(spec.look ?? {}) };

  return (
    <div
      ref={root}
      className={`mt-root ch-root${M.running ? ' is-running' : ''}${run && !run.live ? (run.ok ? ' is-ok' : ' is-off') : ''}`}
      data-ch-goal={G?.kind ?? ''}
      data-ch-skin={spec.skin}
    >
      <div className="mt-canvas" style={{ width: W, height: H, transform: `scale(${scale})` }}>
        <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} className="mt-svg" aria-hidden="true">
          <rect width={W} height={H} className="ch-wall" />
          <rect y={FLOOR} width={W} height={H - FLOOR} className="ch-floor" />
          {/* the fair: a garland of flags */}
          <path d={`M0 22 Q${WW / 2} 62 ${WW} 22`} className="ch-string" />
          {Array.from({ length: Math.floor(WW / 46) }, (_, i) => {
            const x = 20 + i * 46;
            const t = x / WW;
            const y = 22 + 80 * t * (1 - t);
            return <path key={i} d={`M${x - 9} ${y} h18 l-9 17 Z`} className={`ch-flag ch-flag--${i % 3}`} />;
          })}
          <path d={`M0 ${FLOOR} H${W}`} className="ch-skirting" />
          {wheel ? (
            <g>
              {/* the wheel's post and foot, the board on its easel */}
              <rect x={cx - 7} y={CY} width="14" height={FLOOR - CY} className="ch-post" />
              <path d={`M${cx - 58} ${FLOOR} q58 -26 116 0 Z`} className="ch-foot" />
              <path
                d={`M${bx + 22} 348 L${bx + 4} ${FLOOR} M${bx + bw - 22} 348 L${bx + bw - 4} ${FLOOR}`}
                className="ch-leg"
              />
              <rect x={bx} y={112} width={bw} height={238} rx="8" className="ch-board" />
            </g>
          ) : (
            <g>
              {/* the pond's stand: two posts, a striped awning */}
              <rect x={X0 + 4} y={78} width="7" height={FLOOR - 78} className="ch-post" />
              <rect x={WW - 19} y={78} width="7" height={FLOOR - 78} className="ch-post" />
              {Array.from({ length: stripes }, (_, i) => (
                <path
                  key={i}
                  d={`M${X0 - 8 + i * stripe} 64 h${stripe} v24 q${-stripe / 2} 16 ${-stripe} 0 Z`}
                  className={`ch-awning ch-awning--${i % 2}`}
                />
              ))}
              <rect x={px} y={186} width={pw} height={204} rx="74" className="ch-basin" />
              <rect x={px + 12} y={198} width={pw - 24} height={180} rx="62" className="ch-water" />
            </g>
          )}
          <g style={{ opacity: M.fade }} className="mt-fade" data-ch-stand={spec.skin} data-ch-total={N}>
            {wheel ? (
              <g data-ch-wheel={cut ? 'cut' : 'whole'}>
                <circle cx={cx} cy={CY} r={R + 9} className="ch-rim" />
                {parts.map((_, i) => {
                  const [x1, y1] = at(angle(i), R);
                  const [x2, y2] = at(angle(i), R + 9);
                  return <path key={i} d={`M${x1} ${y1} L${x2} ${y2}`} className="ch-rimtick" />;
                })}
                {pieces.map((q) => {
                  const middle = angle(q.from + q.parts / 2);
                  const [sx, sy] = at(middle, R * 0.7);
                  const [tx, ty] = at(middle, R * 0.56);
                  const on = q.parts === 1 && cut && ticked(q.from);
                  return (
                    <g
                      key={`${cut}-${q.from}`}
                      data-ch-piece={q.from}
                      data-ch-colour={q.c}
                      data-ch-parts={q.parts}
                      data-ch-tick={on ? 'ticked' : ''}
                    >
                      <path d={sector(q.from, q.parts)} className={`ch-part ch-fill--${q.c}`} />
                      {q.c === STAR ? (
                        <text x={sx} y={sy + 7} textAnchor="middle" className="ch-star">
                          ★
                        </text>
                      ) : null}
                      {on ? <path d={`M${tx - 8} ${ty} l6 6 l10 -13`} className="ch-check" /> : null}
                    </g>
                  );
                })}
                {/* the colours flagged one after the other */}
                {runs.slice(0, F?.marked ?? 0).map((q, j) => {
                  const [fx, fy] = at(angle(q.from + q.parts / 2), R * 0.42);
                  return (
                    <g key={q.from} data-ch-mark={j + 1}>
                      <circle cx={fx} cy={fy} r="13" className="ch-mark" />
                      <text x={fx} y={fy + 5} textAnchor="middle" className="ch-mark__text">
                        {j + 1}
                      </text>
                    </g>
                  );
                })}
                {/* the parts numbered around the rim */}
                {parts.slice(0, F?.counted ?? 0).map((_, i) => {
                  const [nx, ny] = at(angle(i + 0.5), R + 24);
                  return (
                    <text key={i} x={nx} y={ny + 5} textAnchor="middle" className="ch-count" data-ch-count={i + 1}>
                      {i + 1}
                    </text>
                  );
                })}
                <circle cx={cx} cy={CY} r="11" className="ch-hub" />
                <path d={`M${cx - 12} ${CY - R - 24} h24 l-12 22 Z`} className="ch-pointer" />
                {/* the board: what the film writes */}
                <text x={bx + bw / 2} y={140} textAnchor="middle" className="ch-board__title" data-ch-board="">
                  {bar
                    ? `un tour de roue${NB}: ${bar.total} parts`
                    : tallies
                      ? 'les parts égales de chaque couleur'
                      : `1 lancer${NB}=${NB}1 issue`}
                </text>
                {tallies
                  ? tallies.map(([c, k], i) => (
                      <g key={c} transform={`translate(${bx + 26} ${160 + i * 30})`} data-ch-tally={c} data-ch-k={k}>
                        <rect width="24" height="20" rx="4" className={`ch-part ch-fill--${c}`} />
                        <text x="36" y="16" className="ch-board__text">
                          {`${NAMES[c]}${NB}: ${k} part${k > 1 ? 's' : ''}`}
                        </text>
                      </g>
                    ))
                  : null}
                {bar ? (
                  <g data-ch-turn={bar.have + bar.his}>
                    {Array.from({ length: bar.total }, (_, i) => {
                      const what = i < bar.have ? 'event' : i < bar.have + bar.his ? 'his' : 'empty';
                      return (
                        <rect
                          key={i}
                          x={bx + 14 + (i % 12) * cell}
                          y={160 + Math.floor(i / 12) * (cell + 8)}
                          width={cell - 3}
                          height={cell - 3}
                          rx="3"
                          className={`ch-cell is-${what}`}
                          data-ch-cell={what}
                        />
                      );
                    })}
                    {Array.from({ length: over }, (_, i) => (
                      <rect
                        key={i}
                        x={bx + 14 + i * cell}
                        y={160 + Math.ceil(bar.total / 12) * (cell + 8) + 10}
                        width={cell - 3}
                        height={cell - 3}
                        rx="3"
                        className="ch-cell is-over"
                        data-ch-cell="over"
                      />
                    ))}
                    <text x={bx + 14} y={300} className="ch-board__text">
                      {`${bar.have} + ${bar.his}`}
                    </text>
                  </g>
                ) : null}
              </g>
            ) : (
              <g data-ch-pond="">
                {parts.map((c, i) => {
                  const [x, y] = duckAt(i);
                  const on = ticked(i);
                  return (
                    <g
                      key={i}
                      transform={`translate(${x} ${y}) scale(${small})`}
                      data-ch-piece={i}
                      data-ch-colour={c}
                      data-ch-parts="1"
                      data-ch-tick={on ? 'ticked' : ''}
                    >
                      <ellipse cx="0" cy="18" rx="28" ry="4" className="ch-ripple" />
                      <path d="M-19 2 l-11 -9 l5 13 Z" className={`ch-duck ch-fill--${c}`} />
                      <ellipse cx="0" cy="5" rx="22" ry="13" className={`ch-duck ch-fill--${c}`} />
                      <circle cx="14" cy="-11" r="10" className={`ch-duck ch-fill--${c}`} />
                      <path d="M23 -12 l10 3 l-10 4 Z" className="ch-beak" />
                      <circle cx="17" cy="-13" r="1.9" className="ch-eye" />
                      {on ? <path d="M-10 -30 l6 6 l10 -13" className="ch-check" /> : null}
                      {i < (F?.counted ?? 0) ? (
                        <g data-ch-count={i + 1}>
                          <rect x="-13" y="24" width="26" height="18" rx="6" className="ch-tag" />
                          <text x="0" y="38" textAnchor="middle" className="ch-count">
                            {i + 1}
                          </text>
                        </g>
                      ) : null}
                    </g>
                  );
                })}
              </g>
            )}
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
            data-ch-host=""
          />
          {/* beside the host: a pennant; at the pond, a fishing rod */}
          <g transform={`translate(${WW + 128} 0)`}>
            <rect x="-3" y="236" width="6" height={FLOOR - 236} className="ch-post" />
            <path d="M3 240 h44 l-12 14 l12 14 h-44 Z" className="ch-pennant" />
          </g>
          {wheel ? null : (
            <g transform={`translate(${WW + 44} ${FLOOR})`}>
              <path d="M0 0 L46 -150" className="ch-rod" />
              <path d="M46 -150 q14 40 4 74" className="ch-line" />
              <circle cx="50" cy="-72" r="5" className="ch-hook" />
            </g>
          )}
          {M.gems.map((g) => (
            <text key={g.id} x={mid} y={110 - (1.4 - g.t) * 40} textAnchor="middle" className="mt-gem">
              ★
            </text>
          ))}
        </svg>

        {/* —— THE TABLE of his answers —— */}
        <div className="mt-table ch-table" style={{ left: WW + 16, top: 6, width: PANEL - 8 }} data-ch-table>
          <div className="mt-table__head">
            <span className="mt-tint--blue">tes réponses</span>
          </div>
          {M.rows.length ? (
            M.rows.map((r) => (
              <div key={r.id} className={`mt-table__row${r.ok ? '' : ' is-off'}`} data-ch-row={r.ok ? 'ok' : 'off'}>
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
          <div className="mt-bar" style={{ left: WW / 2, top: 422 }} data-ch-bar={kind}>
            {kind === 'list' || kind === 'fair' ? (
              <>
                {say('Issues')}
                {stepper('n')}
                {kind === 'fair' ? (
                  <span className={`ch-choice${focus === 'e' ? ' is-focus' : ''}`} data-ch-num="e">
                    {[1, 0].map((e) => (
                      <button
                        key={e}
                        type="button"
                        aria-pressed={his.e === e}
                        className={his.e === e ? 'is-on' : ''}
                        data-ch-pick={e}
                        onClick={() => (d.focus('e'), d.setHis('e', e))}
                      >
                        {fairWord(G, e)}
                      </button>
                    ))}
                  </span>
                ) : null}
              </>
            ) : (
              <>
                {say('Issues favorables')}
                {stepper('a')}
                {say('Issues possibles')}
                {stepper('n')}
              </>
            )}
          </div>
        ) : null}
        {M.ask ? (
          <div className="mt-ask" style={{ left: 8, top: 8, width: 212 }} data-ch-ask>
            <small>{spec.host}</small>
            <MathText>{M.ask}</MathText>
          </div>
        ) : null}
      </div>
    </div>
  );
}
