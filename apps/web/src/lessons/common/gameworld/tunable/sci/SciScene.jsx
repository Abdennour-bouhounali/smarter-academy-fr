/**
 * THE SCENE KIND `sci` — ITS DRAWING: the science lab of the kind `lens` (the same wall, the same floor, the same
 * host), across the whole screen. On the wall THE BOARD: the measure or the calculation, then HIS writing unfolded
 * line after line. On the long table A RULER OF POWERS OF TEN: when a launch is played, a pin lands where the number
 * of the board is, and another where HIS number is — one above the other, or ranks apart. On the far right WHAT HE
 * KEEPS: the table of his answers. ZÉRO stands in the room, on foot. Canvas: 478 units high. It borrows the shell of
 * the kind `meter` (`.mt-…`), the small parts of `solid` (`.so-tag`, `.so-choice`) and the board of `convert`.
 */
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import KidFigure from '../../../components/KidFigure';
import MathText from '../../../components/MathText';
import { ZeroRider } from '../parts';
import { director } from '../rate/director';
import * as RULES from './sci';

const { OPS, SIGNS, frontText, frontsOf, hisOf, linesOf, placeOf, startTex, targetOf } = RULES;
const Tex = ({ children }) => <MathText>{`$${children}$`}</MathText>;
const H = 478;
const PANEL = 300;
const GY = 404; // the floor
const TY = 336; // the table's top
const RY = 308; // the ruler's top
const NB = ' ';
const X0 = 292;

/** A small label: a pill and its text. */
function Tag({ x, y, text, tone = '', ...rest }) {
  const w = Math.max(String(text).length * 8.2 + 14, 26);
  return (
    <g className={`so-tag${tone ? ` so-tag--${tone}` : ''}`} {...rest}>
      <rect x={x - w / 2} y={y - 12} width={w} height="23" rx="8" />
      <text x={x} y={y + 5} textAnchor="middle">
        {text}
      </text>
    </g>
  );
}

export default function SciScene({ spec, ctx, bridge }) {
  const [, setTick] = useState(0);
  const ref = useRef(null);
  if (!ref.current) ref.current = director(spec, ctx, () => setTick((n) => n + 1), RULES);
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
        const W = Math.max(1080, Math.round(w / k));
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
  const kind = G?.kind ?? 'write';
  const n = M.nums;
  const run = M.run;
  const his = M.his;
  const F = M.frame;
  const focus = d.handles()[M.handle] ?? null;
  const WW = W - PANEL - 16; // the world's width
  const X1 = WW - 44;
  const centre = (X0 + X1) / 2;
  const look = { skin: 'tan', hair: 'brown', hairStyle: 'long', outfit: 'teal', ...(spec.look ?? {}) };
  const shown = F?.line ?? 0;
  const lines = G && n && shown && run ? linesOf(G, n, his, run).slice(0, shown) : [];

  // —— the ruler of powers of ten ——
  const [lo, hi] = spec.rail;
  const px = (p) => X0 + ((Math.max(lo, Math.min(p, hi)) - lo) / (hi - lo)) * (X1 - X0);
  const every = (X1 - X0) / (hi - lo) >= 44 ? 1 : (X1 - X0) / (hi - lo) >= 22 ? 2 : 3;
  const ticks = Array.from({ length: hi - lo + 1 }, (_, i) => lo + i);
  const landed = Boolean(F?.run && run && G && n);
  const T = G && n ? targetOf(G, n) : null;
  const mine = landed ? hisOf(G, n, his) : null;
  const same = landed && run.gap === 0;
  const name = n?.name ?? (kind === 'write' ? 'la mesure' : 'le résultat');

  const picks = (name_, options) => (
    <span key={name_} className={`so-choice${focus === name_ ? ' is-focus' : ''}`} data-sn-num={name_}>
      {options.map(([v, label]) => (
        <button
          key={v}
          type="button"
          aria-pressed={his[name_] === v}
          className={his[name_] === v ? 'is-on' : ''}
          data-sn-pick={v}
          onClick={() => (d.focus(name_), d.setHis(name_, v))}
        >
          {label}
        </button>
      ))}
    </span>
  );
  const stepper = (name_) => (
    <span key={name_} className={`mt-num${focus === name_ ? ' is-focus' : ''}`} data-sn-num={name_}>
      <button type="button" aria-label="moins" onClick={() => (d.focus(name_), d.setHis(name_, his[name_] - 1))}>
        −
      </button>
      <b onPointerDown={() => d.focus(name_)}>
        <Tex>{String(his[name_] ?? 0)}</Tex>
      </b>
      <button type="button" aria-label="plus" onClick={() => (d.focus(name_), d.setHis(name_, his[name_] + 1))}>
        +
      </button>
    </span>
  );
  const say = (t, key = t) => (
    <span key={key} className="mt-bar__say">
      {t}
    </span>
  );

  return (
    <div
      ref={root}
      className={`mt-root so-root ln-root sn-root${M.running ? ' is-running' : ''}${run && !run.live ? (run.ok ? ' is-ok' : ' is-off') : ''}`}
      data-sn-goal={G?.kind ?? ''}
    >
      <div className="mt-canvas" style={{ width: W, height: H, transform: `scale(${scale})` }}>
        <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} className="mt-svg" aria-hidden="true">
          <rect width={W} height={H} className="ln-wall" />
          <path d={`M0 ${GY - 64} H${W}`} className="ln-skirt" />
          <rect y={GY} width={W} height={H - GY} className="ln-floor" />
          <path d={`M0 ${GY} H${W}`} className="ln-edge" />

          {/* the board, hung on the wall */}
          <rect x={centre - 282} y={38} width="564" height="206" rx="14" className="so-calc" />
          <rect x={centre - 270} y={50} width="540" height="182" rx="8" className="rt-board__face" />

          {/* the table and, on it, the ruler of powers of ten */}
          <path d={`M${X0 - 30} ${TY + 12} V${GY} M${X1 + 30} ${TY + 12} V${GY}`} className="ln-leg" />
          <rect x={X0 - 56} y={TY} width={X1 - X0 + 112} height="14" rx="5" className="ln-table" />
          <g data-sn-rail={`${lo}:${hi}`}>
            <rect x={X0 - 24} y={RY} width={X1 - X0 + 48} height={TY - RY} rx="5" className="sn-ruler" />
            {ticks.map((k) => (
              <g key={k}>
                <path d={`M${px(k)} ${RY} v${k % every === 0 ? 9 : 5}`} className="sn-tick" />
                {k % every === 0 ? (
                  <text x={px(k)} y={TY - 5} textAnchor="middle" className={`sn-mark${k === 0 ? ' sn-mark--one' : ''}`}>
                    {k === 0 ? (
                      '1'
                    ) : (
                      <>
                        10
                        <tspan dy="-6" className="sn-sup">
                          {k < 0 ? `−${-k}` : k}
                        </tspan>
                      </>
                    )}
                  </text>
                ) : null}
              </g>
            ))}
          </g>

          <g style={{ opacity: M.fade }} className="mt-fade" data-sn-view={kind}>
            {landed ? (
              <g data-sn-pins={run.gap}>
                <path d={`M${px(placeOf(T.c, T.e))} ${RY} v-14`} className="sn-stem" />
                <Tag
                  x={px(placeOf(T.c, T.e))}
                  y={RY - 26}
                  text={same ? `${name} = toi` : name}
                  tone={same ? 'ok' : 'head'}
                  data-sn-pin="target"
                />
                {same ? null : (
                  <>
                    <path d={`M${px(placeOf(mine.c, mine.e))} ${RY} v-40`} className="sn-stem sn-stem--his" />
                    <Tag x={px(placeOf(mine.c, mine.e))} y={RY - 52} text="toi" tone="his" data-sn-pin="his" />
                  </>
                )}
              </g>
            ) : null}
          </g>

          <g key={M.pull} className={M.pull ? 'mt-zero is-pulling' : 'mt-zero'}>
            <ZeroRider post mount="foot" x={112} y={GY} scale={1.5} />
          </g>
          <KidFigure
            cx={WW + 150}
            top={GY - 172}
            foot={GY}
            skin={look.skin}
            hair={look.hair}
            hairStyle={look.hairStyle}
            outfit={look.outfit}
            mood={M.met ? 'proud' : 'happy'}
            data-sn-host=""
          />
          {M.gems.map((g) => (
            <text key={g.id} x={centre + 310} y={150 - (1.4 - g.t) * 40} textAnchor="middle" className="mt-gem">
              ★
            </text>
          ))}
        </svg>

        {/* —— the board: the measure or the calculation, then HIS writing unfolded —— */}
        {G && n ? (
          <div
            className="cv-board sn-board"
            style={{ left: centre - 264, top: 54, width: 528, opacity: M.fade }}
            data-sn-board={shown}
          >
            <div className="cv-board__start">
              <Tex>{startTex(G, n)}</Tex>
            </div>
            {lines.map((t, i) => (
              <div
                key={i}
                className={`cv-board__line${i === shown - 1 && !run.ok ? ' is-his' : ''}`}
                data-sn-line={i + 1}
              >
                <Tex>{t}</Tex>
              </div>
            ))}
          </div>
        ) : null}

        {/* —— THE TABLE of his answers —— */}
        <div className="mt-table so-table" style={{ left: WW + 16, top: 6, width: PANEL - 8 }} data-sn-table>
          <div className="mt-table__head">
            <span className="mt-tint--blue">tes réponses</span>
          </div>
          {M.rows.length ? (
            M.rows.map((r) => (
              <div key={r.id} className={`mt-table__row${r.ok ? '' : ' is-off'}`} data-sn-row={r.ok ? 'ok' : 'off'}>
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
        {G && n && !M.done ? (
          <div className="mt-bar so-bar ln-bar" style={{ left: WW / 2 + 60, top: 426 }} data-sn-bar={kind}>
            {kind === 'times'
              ? picks(
                  'op',
                  (M.order.op ?? []).map((v) => [v, OPS[v]]),
                )
              : null}
            {picks(
              'a',
              (M.order.a ?? []).map((v) => [v, frontText(frontsOf(G, n)[v])]),
            )}
            {say(`×${NB}10`, 'ten')}
            {picks(
              'sign',
              (M.order.sign ?? []).map((v) => [v, SIGNS[v]]),
            )}
            {stepper('k')}
          </div>
        ) : null}
        {M.ask ? (
          <div className="mt-ask" style={{ left: 8, top: 8, width: 222 }} data-sn-ask>
            <small>{spec.host}</small>
            <MathText>{M.ask}</MathText>
          </div>
        ) : null}
      </div>
    </div>
  );
}
