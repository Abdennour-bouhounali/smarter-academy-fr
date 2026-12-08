/**
 * THE SCENE KIND `rate` — ITS DRAWING: a room of the swimming pool, pale, across the whole screen (it borrows the
 * look of the kind `solid`: its wall, its water, its labels). What stands in the middle depends on the quantity of
 * the question: the RIVER and its buoy carried by the current (a speed), the PUMP and the tank it fills (a flow), the
 * SCALE and the block put on it (a mass per volume), or the BOARD where the units of a calculation are worked as
 * fractions. A launch plays HIS answer: the buoy drifts for the duration, the tank fills, the needle turns — up to
 * what he announced, or not. On the far right WHAT HE KEEPS: the table of his answers. ZÉRO stands in the room, on
 * foot; the host (a person) stands under the table. Canvas: 478 units high.
 */
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import KidFigure from '../../../components/KidFigure';
import MathText from '../../../components/MathText';
import { ZeroRider } from '../parts';
import { director } from './director';
import { boardTex, calcTex, gaugeAt, numText, unitsOf, unitText } from './rate';

const Tex = ({ children }) => <MathText>{`$${children}$`}</MathText>;
const H = 478;
const PANEL = 300;
const GY = 404; // the floor
const NB = '\u00a0';
const X0 = 276;
const LABEL = { speed: 'chrono', flow: 'chrono', dens: 'volume' };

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

/** The counter on the wall: a duration (a stopwatch) or a volume. */
function Counter({ x, y, label, text, mine }) {
  return (
    <g data-rt-count={text}>
      <rect x={x - 66} y={y - 34} width="132" height="64" rx="12" className="so-calc" />
      <rect x={x - 56} y={y - 12} width="112" height="34" rx="6" className="so-calc__screen" />
      <text x={x} y={y - 18} textAnchor="middle" className="rt-count__label">
        {label}
      </text>
      <text x={x} y={y + 13} textAnchor="middle" className={`rt-count__digits${mine ? ' is-mine' : ''}`}>
        {text}
      </text>
    </g>
  );
}

export default function RateScene({ spec, ctx, bridge }) {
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
  const kind = G?.kind ?? 'find';
  const n = M.nums;
  const run = M.run;
  const his = M.his;
  const F = M.frame;
  const focus = d.handles()[M.handle] ?? null;
  const WW = W - PANEL - 16; // the world's width
  const X1 = WW - 36;
  const look = { skin: 'tan', hair: 'black', hairStyle: 'short', outfit: 'red', ...(spec.look ?? {}) };
  const view = !G || !n ? '' : kind === 'check' ? 'board' : n.q;
  const centre = (X0 + X1) / 2;

  // —— what the gauge shows (fractions of its length; the reference amount stands at 0.7) ——
  const uA = n?.uA ?? '';
  const uB = n?.uB ?? '';
  const amount = (v) => `${numText(v)}${NB}${uA}`;
  const target = !n || kind === 'check' ? null : kind === 'find' ? n.a : n.known === 'A' ? n.val : null;
  const fReach = F?.run && run ? gaugeAt(run.reached, run.ref) : 0;
  const hisAt = run && run.mark !== null && run.mark !== undefined ? gaugeAt(run.mark, run.ref) : null;
  const fMark = F?.mark ? hisAt : null;
  const fGhost = F?.ghost ? hisAt : null;
  const hisTag = fMark !== null || fGhost !== null ? amount(run.mark) : null;
  const fHis = fMark ?? fGhost;
  // the measure is written only when it tells nothing he was asked to find
  const reachTag = !F?.run || !run || kind !== 'use' ? null : n.known === 'A' || run.ok ? amount(run.reached) : null;
  const reachTone = run?.ok ? 'ok' : 'his';
  const count = !n || kind === 'check' ? 0 : kind === 'find' ? n.b : n.known === 'B' ? n.val : his.v;
  const countMine = kind === 'use' && n?.known === 'A';
  const countText = `${count ? numText(count) : '…'}${NB}${uB}`;

  // —— the river (a speed) ——
  const px = (f) => X0 + f * (X1 - X0);
  // —— the tank (a flow) ——
  const TX = centre - 10;
  const TTOP = 128;
  const TBOT = GY - 6;
  const ly = (f) => TBOT - f * (TBOT - TTOP);
  // —— the scale (a mass per volume) ——
  const SX = centre - 70;
  const DX = SX + 236;
  const DY = 236;
  const angle = (f) => -120 + f * 240;
  const around = (f, r) => {
    const a = (angle(f) * Math.PI) / 180;
    return [DX + r * Math.sin(a), DY - r * Math.cos(a)];
  };
  const tick = (f, r0, r1) => {
    const [xa, ya] = around(f, r0);
    const [xb, yb] = around(f, r1);
    return `M${xa} ${ya} L${xb} ${yb}`;
  };
  const blockH = 44 + 7 * Math.min(count || 4, 10);

  const picks = (name, options) => (
    <span key={name} className={`so-choice${focus === name ? ' is-focus' : ''}`} data-rt-num={name}>
      {options.map(([v, label]) => (
        <button
          key={v}
          type="button"
          aria-pressed={his[name] === v}
          className={his[name] === v ? 'is-on' : ''}
          data-rt-pick={v}
          onClick={() => (d.focus(name), d.setHis(name, v))}
        >
          {label}
        </button>
      ))}
    </span>
  );
  const stepper = (name, big = 0) => (
    <span key={name} className={`mt-num${focus === name ? ' is-focus' : ''}`} data-rt-num={name}>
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
  const unitPicks = () =>
    picks(
      'unit',
      (M.order.unit ?? []).map((v) => [v, unitText(unitsOf(G, n)[v])]),
    );

  return (
    <div
      ref={root}
      className={`mt-root so-root rt-root${M.running ? ' is-running' : ''}${run && !run.live ? (run.ok ? ' is-ok' : ' is-off') : ''}`}
      data-rt-goal={G?.kind ?? ''}
    >
      <div className="mt-canvas" style={{ width: W, height: H, transform: `scale(${scale})` }}>
        <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} className="mt-svg" aria-hidden="true">
          <rect width={W} height={H} className="so-wall" />
          {/* the room: a tiled wall, a row of lockers' hooks, the floor */}
          {Array.from({ length: Math.floor(W / 90) + 1 }, (_, i) => (
            <path key={i} d={`M${i * 90} 0 V${GY}`} className="so-tile" />
          ))}
          <path d={`M0 96 H${W} M0 232 H${W}`} className="so-tile" />
          <rect y={GY} width={W} height={H - GY} className="so-floor" />
          <path d={`M0 ${GY} H${W}`} className="so-edge" />

          <g style={{ opacity: M.fade }} className="mt-fade" data-rt-view={view}>
            {view === 'speed' ? (
              <g>
                {/* the river: a channel whose current carries the buoy from the start line */}
                <rect x={X0 - 30} y={262} width={X1 - X0 + 52} height="88" rx="14" className="so-pool" />
                <rect x={X0 - 22} y={270} width={X1 - X0 + 36} height="72" rx="8" className="so-water" />
                <path d={`M${X0 - 10} 306 H${X1 + 4}`} className="rt-flow" />
                <path d={`M${px(0)} 262 V350`} className="rt-line" />
                <Tag x={px(0)} y={246} text="départ" />
                {target !== null ? (
                  <g data-rt-target={target}>
                    <path d={`M${px(0.7)} 350 V236 l26 9 l-26 9`} className="rt-post" />
                    <path d={`M${px(0)} 366 H${px(0.7)} M${px(0)} 359 v14 M${px(0.7)} 359 v14`} className="rt-dim" />
                    <Tag x={(px(0) + px(0.7)) / 2} y={382} text={amount(target)} />
                  </g>
                ) : null}
                {fHis !== null ? (
                  <g data-rt-his={run.mark} data-rt-at={fHis.toFixed(3)}>
                    {fMark !== null ? (
                      <path d={`M${px(fHis)} 350 V232 l22 8 l-22 8`} className="so-his rt-his" />
                    ) : (
                      <circle cx={px(fHis)} cy={306} r="19" className="so-his rt-his rt-his--ghost" />
                    )}
                    <Tag x={px(fHis)} y={fMark !== null ? 216 : 246} text={hisTag} tone="his" />
                  </g>
                ) : null}
                <g
                  className="rt-buoy"
                  style={{ transform: `translate(${px(fReach)}px, 306px)` }}
                  data-rt-reach={fReach.toFixed(3)}
                >
                  <circle r="19" className="rt-buoy__ring" />
                  <circle r="8" className="so-water" />
                  <path d="M-19 0 h11 M8 0 h11 M0 -19 v11 M0 8 v11" className="rt-buoy__band" />
                </g>
                {reachTag ? <Tag x={px(fReach)} y={246} text={reachTag} tone={reachTone} data-rt-read="" /> : null}
                <Counter x={centre + 20} y={150} label={LABEL.speed} text={countText} mine={countMine} />
              </g>
            ) : null}

            {view === 'flow' ? (
              <g>
                {/* the pump on the floor, its pipe along the wall, the tank it fills */}
                <rect x={X0 - 16} y={GY - 78} width="92" height="78" rx="10" className="rt-pump" />
                <circle cx={X0 + 30} cy={GY - 40} r="22" className="rt-pump__wheel" />
                <path d={`M${X0 + 30} ${GY - 58} v36 M${X0 + 12} ${GY - 40} h36`} className="rt-pump__wheel" />
                <path d={`M${X0 + 30} ${GY - 78} V104 H${TX - 34} V${TTOP - 6}`} className="so-spout" />
                <rect
                  x={TX - 68}
                  y={TTOP}
                  width="136"
                  height={TBOT - TTOP}
                  className="so-water rt-fill"
                  style={{ transform: `scaleY(${fReach})` }}
                  data-rt-reach={fReach.toFixed(3)}
                />
                {F?.run && run?.live ? <path d={`M${TX - 34} ${TTOP - 6} V${TBOT - 4}`} className="so-drip" /> : null}
                <path d={`M${TX - 70} ${TTOP - 8} V${TBOT} H${TX + 70} V${TTOP - 8}`} className="so-glass" />
                {target !== null ? (
                  <g data-rt-target={target}>
                    <path d={`M${TX - 70} ${ly(0.7)} H${TX + 82}`} className="rt-dim rt-dim--dash" />
                    <Tag x={TX + 86} y={ly(0.7)} anchor="start" text={amount(target)} />
                  </g>
                ) : null}
                {fHis !== null ? (
                  <g data-rt-his={run.mark} data-rt-at={fHis.toFixed(3)}>
                    <path
                      d={`M${TX - 82} ${ly(fHis)} H${TX + 70}`}
                      className={`so-his rt-his${fGhost !== null ? ' rt-his--ghost' : ''}`}
                    />
                    <Tag x={TX - 86} y={ly(fHis)} anchor="end" text={hisTag} tone="his" />
                  </g>
                ) : null}
                {reachTag ? (
                  <Tag
                    x={TX + 86}
                    y={ly(fReach) + (target !== null && Math.abs(fReach - 0.7) < 0.1 ? (fReach < 0.7 ? 26 : -26) : 0)}
                    anchor="start"
                    text={reachTag}
                    tone={reachTone}
                    data-rt-read=""
                  />
                ) : null}
                <Counter x={X1 - 46} y={150} label={LABEL.flow} text={countText} mine={countMine} />
              </g>
            ) : null}

            {view === 'dens' ? (
              <g>
                {/* the scale: its plate, its dial; the block waits above the plate, hung on its hook */}
                <path
                  d={`M${SX - 70} ${GY} L${SX - 40} ${GY - 44} H${SX + 40} L${SX + 70} ${GY} Z`}
                  className="rt-pump"
                />
                <path d={`M${SX} ${GY - 44} V342 M${SX + 40} ${GY - 22} H${DX} V${DY + 74}`} className="rt-stalk" />
                <rect x={SX - 112} y={332} width="224" height="12" rx="5" className="so-bench" />
                <g
                  className="rt-block"
                  style={{ transform: `translateY(${F?.run ? 0 : -46}px)` }}
                  data-rt-block={F?.run ? 'down' : 'up'}
                >
                  {F?.run ? null : <path d={`M${SX} 78 V${332 - blockH}`} className="rt-hook" />}
                  <rect
                    x={SX - 62}
                    y={332 - blockH}
                    width="124"
                    height={blockH}
                    rx="8"
                    className={`rt-block__body rt-block__body--${n.look ?? 'plain'}`}
                  />
                  <Tag
                    x={SX}
                    y={332 - blockH / 2}
                    text={countText}
                    tone={countMine ? 'his' : ''}
                    data-rt-count={countText}
                  />
                </g>
                <circle cx={DX} cy={DY} r="78" className="so-calc" />
                {Array.from({ length: 11 }, (_, i) => (
                  <path key={i} d={tick(i / 10, i % 5 ? 66 : 60, 74)} className="so-grad" />
                ))}
                {target !== null ? (
                  <g data-rt-target={target}>
                    <path d={tick(0.7, 54, 78)} className="rt-post" />
                    <Tag x={around(0.7, 108)[0] + 8} y={around(0.7, 108)[1]} text={amount(target)} />
                  </g>
                ) : null}
                {fHis !== null ? (
                  <g data-rt-his={run.mark} data-rt-at={fHis.toFixed(3)}>
                    <path
                      d={tick(fHis, 50, 80)}
                      className={`so-his rt-his${fGhost !== null ? ' rt-his--ghost' : ''}`}
                    />
                    <Tag
                      x={around(fHis, 112)[0] + (fHis < 0.5 ? -14 : 14)}
                      y={
                        around(fHis, 112)[1] +
                        (target !== null && Math.abs(fHis - 0.7) < 0.12 ? (fHis < 0.7 ? -16 : 18) : 0)
                      }
                      text={hisTag}
                      tone="his"
                    />
                  </g>
                ) : null}
                <g
                  className="rt-needle"
                  style={{ transform: `translate(${DX}px, ${DY}px) rotate(${angle(fReach)}deg)` }}
                  data-rt-reach={fReach.toFixed(3)}
                >
                  <path d="M0 10 V-60" className="rt-needle__arm" />
                  <circle r="7" className="rt-needle__hub" />
                </g>
                <text x={DX} y={DY + 40} textAnchor="middle" className="so-grad__text">
                  {uA}
                </text>
                {reachTag ? <Tag x={DX} y={DY + 104} text={reachTag} tone={reachTone} data-rt-read="" /> : null}
              </g>
            ) : null}

            {view === 'board' ? (
              <g>
                {/* the board on its feet */}
                <rect x={centre - 262} y={64} width="524" height="262" rx="14" className="so-calc" />
                <rect x={centre - 248} y={78} width="496" height="234" rx="8" className="rt-board__face" />
                <path d={`M${centre - 200} 326 V${GY} M${centre + 200} 326 V${GY}`} className="so-bench__leg" />
                <rect x={centre - 120} y={318} width="240" height="10" rx="4" className="so-bench" />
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
            data-rt-host=""
          />
          {/* beside the host: the lifeguard's chair */}
          <g transform={`translate(${WW + 108} ${GY})`}>
            <path d="M-22 0 L-10 -104 M22 0 L10 -104 M-17 -36 H17 M-13 -70 H13" className="so-chair" />
            <rect x="-22" y="-116" width="44" height="12" rx="4" className="so-bench" />
          </g>
          {M.gems.map((g) => (
            <text key={g.id} x={centre} y={110 - (1.4 - g.t) * 40} textAnchor="middle" className="mt-gem">
              ★
            </text>
          ))}
        </svg>

        {/* —— the board of units: the calculation, then its units worked as fractions —— */}
        {view === 'board' ? (
          <div
            className="rt-board"
            style={{ left: centre - 240, top: 86, width: 480, opacity: M.fade }}
            data-rt-board={F?.step ?? 0}
          >
            <small>le calcul</small>
            <div className="rt-board__calc">
              <Tex>{calcTex(n)}</Tex>
            </div>
            <small>ses unités</small>
            <div className="rt-board__units">
              <Tex>{boardTex(n, F?.step ?? 0)}</Tex>
            </div>
          </div>
        ) : null}

        {/* —— THE TABLE of his answers —— */}
        <div className="mt-table so-table" style={{ left: WW + 16, top: 6, width: PANEL - 8 }} data-rt-table>
          <div className="mt-table__head">
            <span className="mt-tint--blue">tes réponses</span>
          </div>
          {M.rows.length ? (
            M.rows.map((r) => (
              <div key={r.id} className={`mt-table__row${r.ok ? '' : ' is-off'}`} data-rt-row={r.ok ? 'ok' : 'off'}>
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
          <div className="mt-bar so-bar" style={{ left: WW / 2 + 60, top: 426 }} data-rt-bar={kind}>
            {kind === 'find' ? (
              <>
                {say('Résultat')}
                {stepper('v', 10)}
                {say('Unité')}
                {unitPicks()}
              </>
            ) : null}
            {kind === 'use' ? (
              <>
                {say('Opération')}
                {picks('op', [
                  [0, <Tex key="m">{'\\times'}</Tex>],
                  [1, <Tex key="d">{'\\div'}</Tex>],
                ])}
                {say('Résultat')}
                {stepper('v', 10)}
                {say(n.known === 'B' ? uA : uB)}
              </>
            ) : null}
            {kind === 'check' ? (
              <>
                {say('Unité du résultat')}
                {unitPicks()}
              </>
            ) : null}
          </div>
        ) : null}
        {M.ask ? (
          <div className="mt-ask" style={{ left: 8, top: 8, width: 222 }} data-rt-ask>
            <small>{spec.host}</small>
            <MathText>{M.ask}</MathText>
          </div>
        ) : null}
      </div>
    </div>
  );
}
