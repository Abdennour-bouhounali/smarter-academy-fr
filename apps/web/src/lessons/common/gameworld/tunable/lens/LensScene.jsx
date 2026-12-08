/**
 * THE SCENE KIND `lens` — ITS DRAWING: a science lab across the whole screen, and on its long table THE OPTICS BENCH:
 * a lamp, a slide of 1 cm, the lenses (« × a » convex, « ÷ a » concave) — or, when they are too many, their boxes —,
 * and the screen where the image falls. A launch plays HIS announcement: the pairs leave the bench one after the
 * other, the lamp is lit, the image takes its size. On the far right WHAT HE KEEPS: the table of his answers. ZÉRO
 * stands in the room, on foot. Canvas: 478 units high. It borrows the shell of the kind `meter` (`.mt-…`) and the
 * small parts of the kind `solid` (`.so-tag`, `.so-choice`).
 */
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import KidFigure from '../../../components/KidFigure';
import MathText from '../../../components/MathText';
import { ZeroRider } from '../parts';
import { director } from '../rate/director';
import * as RULES from './lens';

const { lotsOf, orderTex, sideLabel, sizeText, tallyOf } = RULES;
/** A whole number as the screen writes it: thousands set apart. */
const grouped = (v, sep) => String(v).replace(/\B(?=(\d{3})+(?!\d))/g, sep);
const Tex = ({ children }) => <MathText>{`$${children}$`}</MathText>;
const H = 478;
const PANEL = 300;
const GY = 404; // the floor
const TY = 300; // the table's top
const AXIS = 246; // the height of the light
const NB = ' ';
const X0 = 300; // the lamp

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

/** One lens on its stand: convex when it enlarges, concave when it reduces. */
function Lens({ x, div, a, gone }) {
  const t = AXIS - 36;
  const b = AXIS + 36;
  const glass = div
    ? `M${x - 9} ${t} H${x + 9} Q${x + 1} ${AXIS} ${x + 9} ${b} H${x - 9} Q${x - 1} ${AXIS} ${x - 9} ${t} Z`
    : `M${x} ${t} Q${x + 17} ${AXIS} ${x} ${b} Q${x - 17} ${AXIS} ${x} ${t} Z`;
  return (
    <g className={`ln-lens${div ? ' ln-lens--div' : ''}${gone ? ' is-gone' : ''}`} data-ln-lens={div ? 'div' : 'mul'}>
      <path d={`M${x} ${b} V${TY - 6} M${x - 9} ${TY - 6} H${x + 9}`} className="ln-stand" />
      <path d={glass} className="ln-glass" />
      <text x={x} y={t - 9} textAnchor="middle" className="ln-mark">
        {div ? '÷' : '×'}
        {NB}
        {a}
      </text>
    </g>
  );
}

export default function LensScene({ spec, ctx, bridge }) {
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
  const kind = G?.kind ?? 'pairs';
  const n = M.nums;
  const run = M.run;
  const his = M.his;
  const F = M.frame;
  const focus = d.handles()[M.handle] ?? null;
  const WW = W - PANEL - 16; // the world's width
  const XS = WW - 96; // the screen
  const XL = X0 + 118; // the first lens
  const look = { skin: 'tan', hair: 'brown', hairStyle: 'long', outfit: 'teal', ...(spec.look ?? {}) };

  // —— the lenses on the bench: the question's, or the ones HE lays (`unfold`) ——
  const up = !n || kind === 'count' ? 0 : kind === 'unfold' ? his.up : n.m;
  const down = !n || kind === 'count' ? 0 : kind === 'unfold' ? his.down : n.n;
  const step = Math.min(58, (XS - 70 - XL) / 8);
  const gone = F?.pairs ?? 0; // the pairs that have left: the last « × » with the first « ÷ », then outwards
  const lensList = [
    ...Array.from({ length: up }, (_, i) => ({ div: false, gone: up - 1 - i < gone })),
    ...Array.from({ length: down }, (_, i) => ({ div: true, gone: i < gone })),
  ].map((l, i) => ({ ...l, x: XL + i * step }));
  const lots = n && kind === 'count' ? lotsOf(n) : [];
  const tally = n && kind === 'count' ? tallyOf(n) : null;

  // —— the image on the screen ——
  const lit = Boolean(F?.run && run);
  const e = run?.e ?? 0;
  const tall = Math.max(5, Math.min(46 * 1.42 ** Math.max(-7, Math.min(e, 4)), 150));
  const said = !G || !n ? '' : kind === 'under' ? (his.d ? `1/${grouped(his.d, '\u202f')}${NB}cm` : '') : announce();
  function announce() {
    if (his.side < 0 || !his.k) return '';
    return `${his.k} lentille${his.k > 1 ? 's' : ''} ${his.side === 1 ? '÷' : '×'}${NB}${n.a}`;
  }

  const picks = (name, options) => (
    <span key={name} className={`so-choice${focus === name ? ' is-focus' : ''}`} data-ln-num={name}>
      {options.map(([v, label]) => (
        <button
          key={v}
          type="button"
          aria-pressed={his[name] === v}
          className={his[name] === v ? 'is-on' : ''}
          data-ln-pick={v}
          onClick={() => (d.focus(name), d.setHis(name, v))}
        >
          {label}
        </button>
      ))}
    </span>
  );
  const stepper = (name) => (
    <span key={name} className={`mt-num${focus === name ? ' is-focus' : ''}`} data-ln-num={name}>
      <button type="button" aria-label="moins" onClick={() => (d.focus(name), d.setHis(name, his[name] - 1))}>
        −
      </button>
      <b onPointerDown={() => d.focus(name)}>
        <Tex>{grouped(his[name] ?? 0, '\\,')}</Tex>
      </b>
      <button type="button" aria-label="plus" onClick={() => (d.focus(name), d.setHis(name, his[name] + 1))}>
        +
      </button>
    </span>
  );
  const say = (t, key = t) => (
    <span key={key} className="mt-bar__say">
      {t}
    </span>
  );
  const sides = (short) =>
    picks(
      'side',
      (M.order.side ?? []).map((v) => [v, short ? `${v === 1 ? '÷' : '×'}${NB}${n.a}` : sideLabel(n.a, v)]),
    );

  return (
    <div
      ref={root}
      className={`mt-root so-root ln-root${M.running ? ' is-running' : ''}${run && !run.live ? (run.ok ? ' is-ok' : ' is-off') : ''}`}
      data-ln-goal={G?.kind ?? ''}
    >
      <div className="mt-canvas" style={{ width: W, height: H, transform: `scale(${scale})` }}>
        <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} className="mt-svg" aria-hidden="true">
          {/* the lab: a wall, a window, a shelf of flasks, a long floor */}
          <rect width={W} height={H} className="ln-wall" />
          <path d={`M0 ${GY - 64} H${W}`} className="ln-skirt" />
          <g className="ln-decor">
            <rect x={WW - 250} y="24" width="150" height="96" rx="6" />
            <path d={`M${WW - 175} 24 V120 M${WW - 250} 72 H${WW - 100}`} />
            <path d={`M250 96 H470`} />
            <path d="M276 96 v-26 h-6 v-10 h24 v10 h-6 v26 M330 96 l-14 -30 v-12 h28 v12 Z M392 96 a16 16 0 1 1 20 0 M430 96 v-34 h18 v34" />
          </g>
          <rect y={GY} width={W} height={H - GY} className="ln-floor" />
          <path d={`M0 ${GY} H${W}`} className="ln-edge" />

          {/* the table and its rail */}
          <path d={`M${X0 - 46} ${TY + 12} V${GY} M${WW - 28} ${TY + 12} V${GY}`} className="ln-leg" />
          <rect x={X0 - 70} y={TY} width={WW - X0 + 62} height="14" rx="5" className="ln-table" />
          <rect x={X0 - 36} y={TY - 8} width={XS - X0 + 86} height="8" rx="3" className="ln-rail" />

          <g style={{ opacity: M.fade }} className="mt-fade" data-ln-view={kind}>
            {/* the light, from the lamp to the screen */}
            {lit ? (
              <path
                d={`M${X0 + 14} ${AXIS - 8} L${XS - 6} ${AXIS - tall / 2} V${AXIS + tall / 2} L${X0 + 14} ${AXIS + 8} Z`}
                className="ln-beam"
              />
            ) : null}
            {/* the lamp and the slide of 1 cm */}
            <g className={`ln-lamp${lit ? ' is-lit' : ''}`} data-ln-lamp={lit ? 'on' : 'off'}>
              <path d={`M${X0 - 8} ${AXIS + 22} V${TY - 8}`} className="ln-stand" />
              <rect x={X0 - 30} y={AXIS - 22} width="44" height="44" rx="10" className="ln-lamp__box" />
              <circle cx={X0 + 14} cy={AXIS} r="9" className="ln-lamp__bulb" />
            </g>
            <g>
              <path d={`M${X0 + 58} ${AXIS + 30} V${TY - 8}`} className="ln-stand" />
              <rect x={X0 + 44} y={AXIS - 30} width="28" height="60" rx="5" className="ln-slide" />
              <path d={`M${X0 + 58} ${AXIS + 14} V${AXIS - 14} m-6 8 l6 -8 l6 8`} className="ln-arrow" />
              <Tag x={X0 + 58} y={AXIS - 46} text={`1${NB}cm`} />
            </g>

            {lensList.map((l, i) => (
              <Lens key={i} x={l.x} div={l.div} a={n.a} gone={l.gone} />
            ))}
            {/* a pair that has left: an arc from its « × » to its « ÷ » */}
            {Array.from({ length: gone }, (_, i) => {
              const a = lensList[up - 1 - i];
              const b = lensList[up + i];
              if (!a || !b) return null;
              const top = AXIS + 52 + i * 7;
              return (
                <path
                  key={i}
                  d={`M${a.x} ${AXIS + 40} V${top} H${b.x} V${AXIS + 40}`}
                  className="ln-pair"
                  data-ln-pair={i + 1}
                />
              );
            })}

            {/* too many lenses to lay: their boxes */}
            {lots.map((l, i) => {
              const cx = XL + 70 + i * 250;
              const boxes = Math.min(l.times, 9);
              const bw = l.times > 1 ? 34 : 150;
              return (
                <g key={i} className={`ln-lot${l.div ? ' ln-lot--div' : ''}`} data-ln-lot={l.div ? 'div' : 'mul'}>
                  {Array.from({ length: boxes }, (_, b) => (
                    <rect
                      key={b}
                      x={cx - (boxes * (bw + 4)) / 2 + b * (bw + 4)}
                      y={TY - 78}
                      width={bw}
                      height="70"
                      rx="6"
                      className="ln-box"
                    />
                  ))}
                  <Tag
                    x={cx}
                    y={TY - 96}
                    text={`${l.times > 1 ? `${l.times} boîtes de ` : ''}${l.count} lentille${l.count > 1 ? 's' : ''} ${l.div ? '÷' : '×'}${NB}${n.a}`}
                    tone={l.div ? 'his' : 'head'}
                  />
                </g>
              );
            })}
            {tally && F?.tally ? (
              <g data-ln-tally={`${tally.up}:${tally.down}`}>
                <Tag x={XL + 110} y={148} text={`compteur${NB}: ${tally.up} lentilles ×${NB}${n.a}`} tone="head" />
                <Tag x={XL + 390} y={148} text={`${tally.down} lentilles ÷${NB}${n.a}`} tone="his" />
              </g>
            ) : null}

            {/* the screen and the image */}
            <path d={`M${XS + 6} ${AXIS + 84} V${TY - 8}`} className="ln-stand" />
            <rect x={XS - 6} y={AXIS - 84} width="24" height="168" rx="5" className="ln-screen" />
            {lit ? (
              <g data-ln-image={e}>
                <path
                  d={`M${XS - 14} ${AXIS + tall / 2} V${AXIS - tall / 2}${tall > 16 ? ' m-6 8 l6 -8 l6 8' : ''}`}
                  className="ln-arrow ln-arrow--image"
                />
                <Tag x={XS - 6} y={AXIS - 104} text={sizeText(n.a, e)} tone={run.ok ? 'ok' : 'off'} />
              </g>
            ) : (
              <Tag x={XS - 6} y={AXIS - 104} text="écran" />
            )}
            {said ? <Tag x={XS - 6} y={AXIS + 112} text={`toi${NB}: ${said}`} tone="his" data-ln-said={said} /> : null}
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
            data-ln-host=""
          />
          {M.gems.map((g) => (
            <text key={g.id} x={XS - 60} y={150 - (1.4 - g.t) * 40} textAnchor="middle" className="mt-gem">
              ★
            </text>
          ))}
        </svg>

        {/* —— the order: what is written for this bench —— */}
        {G && n ? (
          <div className="ln-order" style={{ left: X0 - 60, top: 118, opacity: M.fade }} data-ln-order>
            <Tex>{orderTex(G, n)}</Tex>
          </div>
        ) : null}

        {/* —— THE TABLE of his answers —— */}
        <div className="mt-table so-table" style={{ left: WW + 16, top: 6, width: PANEL - 8 }} data-ln-table>
          <div className="mt-table__head">
            <span className="mt-tint--blue">tes réponses</span>
          </div>
          {M.rows.length ? (
            M.rows.map((r) => (
              <div key={r.id} className={`mt-table__row${r.ok ? '' : ' is-off'}`} data-ln-row={r.ok ? 'ok' : 'off'}>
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
          <div className="mt-bar so-bar ln-bar" style={{ left: WW / 2 + 60, top: 426 }} data-ln-bar={kind}>
            {kind === 'unfold' ? (
              <>
                {say(`Je pose`, 'lay')}
                {stepper('up')}
                {say(`×${NB}${n.a}`, 'mul')}
                {stepper('down')}
                {say(`÷${NB}${n.a}`, 'div')}
              </>
            ) : null}
            {kind === 'under' ? (
              <>
                {say('Exposant −', 'exp')}
                {stepper('k')}
                {say('Image : 1 /', 'img')}
                {stepper('d')}
                {say('cm', 'cm')}
              </>
            ) : (
              <>
                {say(kind === 'unfold' ? '→ il reste' : 'Il reste', 'left')}
                {stepper('k')}
                {say(kind === 'unfold' ? 'lentilles' : 'lentilles qui', 'what')}
                {sides(kind === 'unfold')}
              </>
            )}
          </div>
        ) : null}
        {M.ask ? (
          <div className="mt-ask" style={{ left: 8, top: 8, width: 222 }} data-ln-ask>
            <small>{spec.host}</small>
            <MathText>{M.ask}</MathText>
          </div>
        ) : null}
      </div>
    </div>
  );
}
