/**
 * THE SCENE KIND `convert` — ITS DRAWING: the room of the swimming pool of the kind `rate` (the same wall, the same
 * floor, the same host), across the whole screen. In the middle THE BOARD: the conversion written line after line
 * with HIS choices. Under it, what the lines are about:
 *   a `chain`   two LANES side by side — the measure in its first unit, and HIS result in the new one: two buoys
 *               carried by the current (a speed), two gutters that fill (a flow). A launch runs both for the same
 *               time: they stay together, or his goes ahead or falls behind;
 *   a `power`   ONE square (an area) or ONE cube (a volume) of the big unit, its sides read in the small one.
 * On the far right WHAT HE KEEPS: the table of his answers. ZÉRO stands in the room, on foot. Canvas: 478 units high.
 */
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import KidFigure from '../../../components/KidFigure';
import MathText from '../../../components/MathText';
import { ZeroRider } from '../parts';
import { director } from '../rate/director';
import * as RULES from './convert';

const { linesOf, numText, planOf, sideExp, sizeLabel, startTex, timeLabel, toUnit } = RULES;
const Tex = ({ children }) => <MathText>{`$${children}$`}</MathText>;
const H = 478;
const PANEL = 300;
const GY = 404; // the floor
const NB = '\u00a0';
const X0 = 276;
const LANE = [262, 318]; // the top of each lane
const TALL = 40;
const SIDE = 104; // the side of the square, on the canvas

/** A small label: a pill and its text. `anchor`: where x is (its middle, its start, its end). */
function Tag({ x, y, text, tone = '', anchor = 'middle', ...rest }) {
  const w = Math.max(String(text).length * 8.4 + 14, 26);
  const x0 = anchor === 'start' ? x : anchor === 'end' ? x - w : x - w / 2;
  return (
    <g className={`so-tag${tone ? ` so-tag--${tone}` : ''}`} {...rest}>
      <rect x={x0} y={y - 12} width={w} height="23" rx="8" />
      <text x={x0 + w / 2} y={y + 5} textAnchor="middle">
        {text}
      </text>
    </g>
  );
}

export default function ConvertScene({ spec, ctx, bridge }) {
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
  const kind = G?.kind ?? 'chain';
  const n = M.nums;
  const run = M.run;
  const his = M.his;
  const F = M.frame;
  const focus = d.handles()[M.handle] ?? null;
  const WW = W - PANEL - 16; // the world's width
  const X1 = WW - 36;
  const look = { skin: 'tan', hair: 'black', hairStyle: 'short', outfit: 'red', ...(spec.look ?? {}) };
  const view = !G || !n ? '' : kind === 'power' ? `power${n.dim}` : n.q;
  const centre = (X0 + X1) / 2;
  const px = (f) => X0 + f * (X1 - X0);
  const shown = F?.line ?? 0;
  const lines = G && n && shown ? linesOf(G, n, his, run?.why === 'value').slice(0, shown) : [];
  const P = G && n && kind === 'chain' ? planOf(n) : null;

  // —— the two lanes of a chain: where the measure and HIS result stand (fractions of the lane) ——
  const going = Boolean(F?.run && run);
  const reach = going ? [0.7, run.mine ?? 0.7] : [0, 0];
  const laneTags =
    n && kind === 'chain'
      ? [`${numText(n.v)}${NB}${n.from.join('/')}`, `${his.v ? numText(his.v) : '…'}${NB}${n.to.join('/')}`]
      : [];

  // —— the square or the cube of a power ——
  const SX = centre - SIDE / 2;
  const SY = 268;
  const small = n && kind === 'power' ? `${numText(10 ** sideExp(n))}${NB}${n.small}` : '';
  const sideText = n && kind === 'power' ? (shown ? small : `1${NB}${n.big}`) : '';
  const cells = n && kind === 'power' ? (sideExp(n) === 1 ? 10 : 20) : 0;

  const picks = (name, options) => (
    <span key={name} className={`so-choice${focus === name ? ' is-focus' : ''}`} data-cv-num={name}>
      {options.map(([v, label]) => (
        <button
          key={v}
          type="button"
          aria-pressed={his[name] === v}
          className={his[name] === v ? 'is-on' : ''}
          data-cv-pick={v}
          onClick={() => (d.focus(name), d.setHis(name, v))}
        >
          {label}
        </button>
      ))}
    </span>
  );
  const stepper = (name, big = 0) => (
    <span key={name} className={`mt-num${focus === name ? ' is-focus' : ''}`} data-cv-num={name}>
      {big ? (
        <button
          type="button"
          className="so-big"
          aria-label={`moins ${big}`}
          onClick={() => (d.focus(name), d.setHis(name, his[name] - big))}
        >
          −{big}
        </button>
      ) : null}
      <button type="button" aria-label="moins" onClick={() => (d.focus(name), d.setHis(name, his[name] - 1))}>
        −
      </button>
      <b onPointerDown={() => d.focus(name)}>
        <Tex>{String(his[name] ?? 0)}</Tex>
      </b>
      <button type="button" aria-label="plus" onClick={() => (d.focus(name), d.setHis(name, his[name] + 1))}>
        +
      </button>
      {big ? (
        <button
          type="button"
          className="so-big"
          aria-label={`plus ${big}`}
          onClick={() => (d.focus(name), d.setHis(name, his[name] + big))}
        >
          +{big}
        </button>
      ) : null}
    </span>
  );
  const say = (t) => (
    <span key={t} className="mt-bar__say">
      {t}
    </span>
  );
  const handleOf = {
    size: () => [
      say(`${n.from[0]} → ${n.to[0]}`),
      picks(
        'size',
        (M.order.size ?? []).map((v) => [v, sizeLabel(n, v)]),
      ),
    ],
    time: () => [
      say(`1${NB}${P.bigT} =`),
      picks(
        'time',
        (M.order.time ?? []).map((v) => [v, timeLabel(n, v)]),
      ),
    ],
    v: () => [stepper('v', 10), say(n.to.join('/'))],
  };

  return (
    <div
      ref={root}
      className={`mt-root so-root rt-root cv-root${M.running ? ' is-running' : ''}${run && !run.live ? (run.ok ? ' is-ok' : ' is-off') : ''}`}
      data-cv-goal={G?.kind ?? ''}
    >
      <div className="mt-canvas" style={{ width: W, height: H, transform: `scale(${scale})` }}>
        <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} className="mt-svg" aria-hidden="true">
          <rect width={W} height={H} className="so-wall" />
          {Array.from({ length: Math.floor(W / 90) + 1 }, (_, i) => (
            <path key={i} d={`M${i * 90} 0 V${GY}`} className="so-tile" />
          ))}
          <path d={`M0 96 H${W} M0 232 H${W}`} className="so-tile" />
          <rect y={GY} width={W} height={H - GY} className="so-floor" />
          <path d={`M0 ${GY} H${W}`} className="so-edge" />

          <g style={{ opacity: M.fade }} className="mt-fade" data-cv-view={view}>
            {/* the board, hung on the wall */}
            <rect x={centre - 262} y={38} width="524" height="206" rx="14" className="so-calc" />
            <rect x={centre - 250} y={50} width="500" height="182" rx="8" className="rt-board__face" />

            {kind === 'chain' && n
              ? LANE.map((y, i) => (
                  <g key={y} data-cv-lane={i ? 'his' : 'measure'} data-cv-reach={reach[i].toFixed(3)}>
                    <rect x={X0 - 30} y={y} width={X1 - X0 + 52} height={TALL} rx="12" className="so-pool" />
                    {n.q === 'speed' ? (
                      <>
                        <rect
                          x={X0 - 24}
                          y={y + 6}
                          width={X1 - X0 + 40}
                          height={TALL - 12}
                          rx="7"
                          className="so-water"
                        />
                        <path d={`M${X0 - 10} ${y + TALL / 2} H${X1 + 4}`} className="rt-flow" />
                        <g className="rt-buoy" style={{ transform: `translate(${px(reach[i])}px, ${y + TALL / 2}px)` }}>
                          <circle r="14" className={`rt-buoy__ring${i ? ' cv-mine' : ''}`} />
                          <circle r="6" className="so-water" />
                        </g>
                      </>
                    ) : (
                      <rect
                        x={X0}
                        y={y + 6}
                        width={X1 - X0}
                        height={TALL - 12}
                        rx="5"
                        className={`so-water cv-fill${i ? ' cv-mine' : ''}`}
                        style={{ transform: `scaleX(${reach[i]})` }}
                      />
                    )}
                    <Tag x={X0 - 38} y={y + TALL / 2} anchor="end" text={laneTags[i]} tone={i ? 'his' : ''} />
                  </g>
                ))
              : null}
            {kind === 'chain' && n ? (
              <>
                <path d={`M${px(0)} ${LANE[0] - 4} V${LANE[1] + TALL + 4}`} className="rt-line" />
                {going ? (
                  <path d={`M${px(0.7)} ${LANE[0] - 6} V${LANE[1] + TALL + 6}`} className="rt-dim rt-dim--dash" />
                ) : null}
                <Tag x={px(0.86)} y={LANE[1] + TALL + 22} text={`pendant 1${NB}${P.bigT}`} />
              </>
            ) : null}

            {kind === 'power' && n ? (
              <g data-cv-shape={n.dim === 2 ? 'square' : 'cube'}>
                {n.dim === 3 ? (
                  <path
                    d={`M${SX} ${SY} l26 -18 h${SIDE} l-26 18 M${SX + SIDE} ${SY + SIDE} l26 -18 v${-SIDE}`}
                    className="cv-shape cv-shape--side"
                  />
                ) : null}
                <rect x={SX} y={SY} width={SIDE} height={SIDE} className="cv-shape" />
                {Array.from({ length: cells - 1 }, (_, i) => {
                  const at = ((i + 1) * SIDE) / cells;
                  return (
                    <path key={i} d={`M${SX + at} ${SY} v${SIDE} M${SX} ${SY + at} h${SIDE}`} className="cv-grid" />
                  );
                })}
                <Tag
                  x={SX + SIDE / 2}
                  y={SY + SIDE + 16}
                  text={sideText}
                  tone={shown ? 'ok' : ''}
                  data-cv-side={sideText}
                />
                <Tag x={SX - 10} y={SY + SIDE / 2} anchor="end" text={sideText} tone={shown ? 'ok' : ''} />
                {n.dim === 3 ? (
                  <Tag x={SX + SIDE + 36} y={SY + SIDE - 26} anchor="start" text={sideText} tone={shown ? 'ok' : ''} />
                ) : null}
                <Tag
                  x={SX + SIDE + 150}
                  y={SY + 20}
                  text={`${n.dim === 2 ? 'une aire' : 'un volume'}${NB}: en ${toUnit(n)}`}
                />
              </g>
            ) : null}
          </g>
          <g key={M.pull} className={M.pull ? 'mt-zero is-pulling' : 'mt-zero'}>
            <ZeroRider post mount="foot" x={112} y={GY} scale={1.5} />
          </g>
          <KidFigure
            cx={WW + 246}
            top={GY - 172}
            foot={GY}
            skin={look.skin}
            hair={look.hair}
            hairStyle={look.hairStyle}
            outfit={look.outfit}
            mood={M.met ? 'proud' : 'happy'}
            data-cv-host=""
          />
          <g transform={`translate(${WW + 108} ${GY})`}>
            <path d="M-22 0 L-10 -104 M22 0 L10 -104 M-17 -36 H17 M-13 -70 H13" className="so-chair" />
            <rect x="-22" y="-116" width="44" height="12" rx="4" className="so-bench" />
          </g>
          {M.gems.map((g) => (
            <text key={g.id} x={centre + 300} y={150 - (1.4 - g.t) * 40} textAnchor="middle" className="mt-gem">
              ★
            </text>
          ))}
        </svg>

        {/* —— the board: the conversion, one line after the other —— */}
        {G && n ? (
          <div
            className="cv-board"
            style={{ left: centre - 244, top: 54, width: 488, opacity: M.fade }}
            data-cv-board={shown}
          >
            <div className="cv-board__start">
              <Tex>{startTex(G, n)}</Tex>
            </div>
            {lines.map((t, i) => (
              <div
                key={i}
                className={`cv-board__line${i === shown - 1 && run && !run.ok && !going ? ' is-his' : ''}`}
                data-cv-line={i + 1}
              >
                <Tex>{t}</Tex>
              </div>
            ))}
          </div>
        ) : null}

        {/* —— THE TABLE of his answers —— */}
        <div className="mt-table so-table" style={{ left: WW + 16, top: 6, width: PANEL - 8 }} data-cv-table>
          <div className="mt-table__head">
            <span className="mt-tint--blue">tes réponses</span>
          </div>
          {M.rows.length ? (
            M.rows.map((r) => (
              <div key={r.id} className={`mt-table__row${r.ok ? '' : ' is-off'}`} data-cv-row={r.ok ? 'ok' : 'off'}>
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
          <div className="mt-bar so-bar cv-bar" style={{ left: WW / 2 + 60, top: 426 }} data-cv-bar={kind}>
            {kind === 'chain' ? d.handles().flatMap((h) => handleOf[h]()) : null}
            {kind === 'power' ? (
              <>
                {say('Opération')}
                {picks('op', [
                  [0, <Tex key="m">{'\\times'}</Tex>],
                  [1, <Tex key="d">{'\\div'}</Tex>],
                ])}
                {say('Exposant de 10')}
                {stepper('n')}
              </>
            ) : null}
          </div>
        ) : null}
        {M.ask ? (
          <div className="mt-ask" style={{ left: 8, top: 8, width: 222 }} data-cv-ask>
            <small>{spec.host}</small>
            <MathText>{M.ask}</MathText>
          </div>
        ) : null}
      </div>
    </div>
  );
}
