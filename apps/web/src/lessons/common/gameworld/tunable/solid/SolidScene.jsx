/**
 * THE SCENE KIND `solid` — ITS DRAWING: the equipment room of a swimming pool, pale, across the whole screen. In the
 * middle a glass BASIN full to the brim; above it the solid of the question hangs from a rail (a ball, a float, a
 * buoy: pieces stacked, their lengths written beside them); on the right of the basin a graduated JAR that receives
 * the water the solid pushes out. A launch plays HIS answer: the calculator shows his calculation, his volume is
 * marked on the jar, the solid goes down, the water it chases fills the jar — up to his mark, or not. A solid he
 * names is taken apart piece by piece; a rounding is checked on a ruler. On the far right WHAT HE KEEPS: the table of
 * his answers. ZÉRO stands in the room, on foot; the host (a person) stands under the table. Canvas: 478 units high.
 */
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import KidFigure from '../../../components/KidFigure';
import MathText from '../../../components/MathText';
import { ZeroRider } from '../parts';
import { director } from './director';
import { COEFS, coefTex, cut, jarTop, placeOf, plainDec, rangeOf, SHAPE_NAMES, totalOf } from './solid';

const Tex = ({ children }) => <MathText>{`$${children}$`}</MathText>;
const H = 478;
const PANEL = 300;
const GY = 404; // the floor
const NB = '\u00a0';
// the basin and the jar
const BX0 = 330;
const BX1 = 600;
const RIM = 214;
const CX = (BX0 + BX1) / 2;
const JX = 668;
const JW = 28;
const JTOP = 246;
const JBOT = 398;
const HANG = RIM - 8; // the bottom of the solid when it hangs
const DOWN = GY - 12; // … and when it is in the water
const BADGE = ['①', '②', '③'];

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

/** The size of a piece, in decimetres: its width and its height. */
const wide = (p) => (p.r ? 2 * p.r : p.a);
const high = (p) => (p.s === 'ball' ? 2 * p.r : p.s === 'half' ? p.r : p.h);
/** The lengths written beside a piece. */
function dimsOf(p, diam) {
  const dm = `${NB}dm`;
  if (p.s === 'ball' || p.s === 'half') return [diam ? `diamètre ${2 * p.r}${dm}` : `r = ${p.r}${dm}`];
  if (p.s === 'cyl' || p.s === 'cone') return [`r = ${p.r}${dm}`, `h = ${p.h}${dm}`];
  return [`${p.a}${dm} × ${p.b}${dm}`, `h = ${p.h}${dm}`];
}

/** One piece seen from the side, standing on y0, cx its axis; `hole`: carved DOWN from y0 instead. */
function Piece({ p, cx, y0, s, state = '' }) {
  const cls = `so-piece so-piece--${p.s}${p.hole ? ' so-piece--hole' : ''}${state}`;
  const R = (p.r ?? 0) * s;
  const h = high(p) * s;
  if (p.hole) {
    // a hole opens at y0 (the top of the piece it is carved from) and goes down
    if (p.s === 'half')
      return (
        <g className={cls}>
          <path d={`M${cx - R} ${y0} A${R} ${R} 0 0 0 ${cx + R} ${y0} Z`} />
          <ellipse cx={cx} cy={y0} rx={R} ry={R * 0.2} />
        </g>
      );
    if (p.s === 'cone')
      return (
        <g className={cls}>
          <path d={`M${cx - R} ${y0} L${cx} ${y0 + h} L${cx + R} ${y0} Z`} />
          <ellipse cx={cx} cy={y0} rx={R} ry={R * 0.2} />
        </g>
      );
    const w = wide(p) * s;
    return (
      <g className={cls}>
        <rect x={cx - w / 2} y={y0} width={w} height={h} />
        {p.r ? <ellipse cx={cx} cy={y0} rx={R} ry={R * 0.2} /> : null}
      </g>
    );
  }
  if (p.s === 'ball')
    return (
      <g className={cls}>
        <circle cx={cx} cy={y0 - R} r={R} />
        <ellipse cx={cx} cy={y0 - R} rx={R} ry={R * 0.26} className="so-piece__line" />
      </g>
    );
  if (p.s === 'half') {
    const flat = p.flip ? y0 - R : y0;
    return (
      <g className={cls}>
        <path d={`M${cx - R} ${flat} A${R} ${R} 0 0 ${p.flip ? 0 : 1} ${cx + R} ${flat} Z`} />
        <ellipse cx={cx} cy={flat} rx={R} ry={R * 0.2} className="so-piece__line" />
      </g>
    );
  }
  if (p.s === 'cyl')
    return (
      <g className={cls}>
        <path
          d={`M${cx - R} ${y0 - h} V${y0} A${R} ${R * 0.2} 0 0 0 ${cx + R} ${y0} V${y0 - h} A${R} ${R * 0.2} 0 0 0 ${cx - R} ${y0 - h} Z`}
        />
        <ellipse cx={cx} cy={y0 - h} rx={R} ry={R * 0.2} />
      </g>
    );
  if (p.s === 'cone') {
    const base = p.flip ? y0 - h : y0;
    const tip = p.flip ? y0 : y0 - h;
    return (
      <g className={cls}>
        <path d={`M${cx - R} ${base} L${cx} ${tip} L${cx + R} ${base} Z`} />
        <ellipse cx={cx} cy={base} rx={R} ry={R * 0.2} className={p.flip ? '' : 'so-piece__line'} />
      </g>
    );
  }
  // straight pieces show a little of their depth
  const w = p.a * s;
  const ox = Math.min(p.b * s * 0.3, 20);
  const oy = ox * 0.55;
  const x0 = cx - w / 2;
  const x1 = cx + w / 2;
  if (p.s === 'box')
    return (
      <g className={cls}>
        <path d={`M${x1} ${y0 - h} l${ox} ${-oy} V${y0 - oy} L${x1} ${y0} Z`} className="so-piece__side" />
        <path d={`M${x0} ${y0 - h} l${ox} ${-oy} H${x1 + ox} L${x1} ${y0 - h} Z`} className="so-piece__side" />
        <rect x={x0} y={y0 - h} width={w} height={h} />
      </g>
    );
  const ax = cx + ox / 2;
  const ay = y0 - h - oy / 2;
  return (
    <g className={cls}>
      <path d={`M${x1} ${y0} l${ox} ${-oy} L${ax} ${ay} Z`} className="so-piece__side" />
      <path d={`M${x0} ${y0} H${x1} L${ax} ${ay} Z`} />
    </g>
  );
}

export default function SolidScene({ spec, ctx, bridge }) {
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
  const kind = G?.kind ?? 'dip';
  const n = M.nums;
  const run = M.run;
  const his = M.his;
  const F = M.frame;
  const focus = d.handles()[M.handle] ?? null;
  const WW = W - PANEL - 16; // the world's width
  const look = { skin: 'tan', hair: 'black', hairStyle: 'short', outfit: 'red', ...(spec.look ?? {}) };

  // —— the solid of the question ——
  const P =
    !G || !n ? [] : kind === 'dip' ? [{ s: 'ball', r: his.r }] : kind === 'law' ? [{ s: 'ball', r: n.r }] : (n.P ?? []);
  const full = P.filter((p) => !p.hole);
  const tall = full.reduce((sum, p) => sum + high(p), 0);
  const broad = Math.max(...P.map(wide), 1);
  const naming = kind === 'parts';
  // a ball he sets keeps ONE scale, so that it grows under his eyes
  const s =
    kind === 'dip'
      ? 170 / (2 * rangeOf(G ?? {}, 'r')[1])
      : Math.min(170 / broad, (naming ? 132 : 166) / Math.max(tall, 1), 30);
  const down = Boolean(F?.down);
  const apart = F?.apart ?? 0;
  const edge = (broad * s) / 2;
  /** Where each piece stands (y0: its foot — or its opening, for a hole), once `apart` pieces are taken off. */
  const spots = [];
  {
    let y = 0;
    let rank = 0;
    P.forEach((p, i) => {
      if (p.hole) {
        // carved from the top of the first piece; taken apart, it is lifted out beside the solid
        const top = -high(P[0]) * s;
        spots.push(
          apart > i
            ? { p, i, y0: top + high(p) * s, dx: edge + 26 + (wide(p) * s) / 2, out: true }
            : { p, i, y0: top, dx: 0 },
        );
        return;
      }
      const lift = naming ? -14 * Math.min(rank, Math.max(apart - 1, 0)) : 0;
      spots.push({ p, i, y0: y + lift, dx: 0 });
      y -= high(p) * s;
      rank += 1;
    });
  }
  const top = -tall * s - (naming ? 14 * Math.max(Math.min(full.length, apart) - 1, 0) : 0);
  const pieceState = (i) => {
    if (!naming || !apart || i >= apart) return '';
    return i === apart - 1 && !F.pass ? ' is-fail' : ' is-pass';
  };

  // —— the jar ——
  const level = run?.level ?? null;
  const said = run?.said ?? null;
  const jar = kind !== 'approx' && kind !== 'parts';
  const topL = level === null ? 10 : jarTop(Math.max(level, Math.min(said ?? 0, 3 * level)));
  const jy = (v) => JBOT - (Math.min(v, topL) / topL) * (JBOT - JTOP - 8);
  const beyond = said !== null && said > topL;
  const exactPi = kind === 'exact' || (kind === 'total' && n?.P && totalOf(n.P).pi);
  const decimals = kind === 'total' && !exactPi ? 0 : 1;

  // —— the ruler of a rounding ——
  const centre = (250 + WW - 20) / 2;
  const zoom = kind === 'approx' && n && run ? run : null;
  const zx = (v) => 300 + ((v - zoom.lo) / (zoom.hi - zoom.lo)) * (WW - 380);
  const shown = kind === 'approx' && n ? n.k * Math.PI : 0;

  const picks = (name, options) => (
    <span key={name} className={`so-choice${focus === name ? ' is-focus' : ''}`} data-so-num={name}>
      {options.map(([v, label]) => (
        <button
          key={v}
          type="button"
          aria-pressed={his[name] === v}
          className={his[name] === v ? 'is-on' : ''}
          data-so-pick={v}
          onClick={() => (d.focus(name), d.setHis(name, v))}
        >
          {label}
        </button>
      ))}
    </span>
  );
  const stepper = (name, big = 0) => (
    <span key={name} className={`mt-num${focus === name ? ' is-focus' : ''}`} data-so-num={name}>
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

  return (
    <div
      ref={root}
      className={`mt-root so-root${M.running ? ' is-running' : ''}${run && !run.live ? (run.ok ? ' is-ok' : ' is-off') : ''}`}
      data-so-goal={G?.kind ?? ''}
    >
      <div className="mt-canvas" style={{ width: W, height: H, transform: `scale(${scale})` }}>
        <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} className="mt-svg" aria-hidden="true">
          <rect width={W} height={H} className="so-wall" />
          {/* the room: a tiled wall, a window on the pool and its lanes, buoys on their hooks, the floor */}
          {Array.from({ length: Math.floor(W / 90) + 1 }, (_, i) => (
            <path key={i} d={`M${i * 90} 0 V${GY}`} className="so-tile" />
          ))}
          <path d={`M0 110 H${W} M0 290 H${W}`} className="so-tile" />
          <rect x="40" y="250" width={WW - 60} height="96" rx="10" className="so-pool" />
          {[272, 296, 320].map((y) => (
            <path key={y} d={`M52 ${y} H${WW - 32}`} className="so-lane" />
          ))}
          {[WW - 150, WW - 84].map((x, i) => (
            <g key={x} transform={`translate(${x} ${152 + i * 8})`}>
              <circle r="24" className="so-buoy" />
              <circle r="11" className="so-wall" />
            </g>
          ))}
          <rect y={GY} width={W} height={H - GY} className="so-floor" />
          <path d={`M0 ${GY} H${W}`} className="so-edge" />
          <path d={`M250 26 H${WW - 30}`} className="so-rail" />

          <g style={{ opacity: M.fade }} className="mt-fade" data-so-figure={kind}>
            {kind === 'approx' && n ? (
              <g data-so-screen={plainDec(cut(shown, 6), 6)}>
                {/* the calculator on its bench */}
                <rect x={centre - 200} y={96} width="400" height="112" rx="16" className="so-calc" />
                <rect x={centre - 178} y={114} width="356" height="58" rx="8" className="so-calc__screen" />
                <text x={centre - 164} y={152} className="so-calc__input">
                  {`${n.k} × π =`}
                </text>
                <text x={centre + 164} y={154} textAnchor="end" className="so-calc__digits">
                  {`${plainDec(cut(shown, 6), 6)}…`}
                </text>
                {[0, 1, 2, 3, 4, 5].map((i) => (
                  <rect
                    key={i}
                    x={centre - 172 + i * 60}
                    y={182}
                    width="44"
                    height="14"
                    rx="5"
                    className="so-calc__key"
                  />
                ))}
                <rect x={centre - 240} y={208} width="480" height="12" rx="4" className="so-bench" />
                <path d={`M${centre - 210} 220 V${GY} M${centre + 210} 220 V${GY}`} className="so-bench__leg" />
                {F?.zoom && zoom ? (
                  <g data-so-zoom="">
                    <path d={`M${zx(zoom.lo)} 330 H${zx(zoom.hi)}`} className="so-rule" />
                    {Array.from({ length: 11 }, (_, i) => {
                      const x = zx(zoom.lo) + (i * (zx(zoom.hi) - zx(zoom.lo))) / 10;
                      return <path key={i} d={`M${x} ${i % 5 ? 322 : 314} V338`} className="so-rule" />;
                    })}
                    <Tag x={zx(zoom.lo)} y={362} text={plainDec(zoom.lo, 1)} />
                    <Tag x={zx(zoom.hi)} y={362} text={plainDec(zoom.hi, 1)} />
                    <path d={`M${zx(zoom.value)} 300 v30`} className="so-rule so-rule--value" />
                    <circle cx={zx(zoom.value)} cy={296} r="7" className="so-rule__value" data-so-mark="value" />
                    {zoom.said >= zoom.lo - 1e-9 && zoom.said <= zoom.hi + 1e-9 ? (
                      <circle cx={zx(zoom.said)} cy={330} r="9" className="so-his__dot" data-so-mark="his" />
                    ) : null}
                  </g>
                ) : null}
              </g>
            ) : (
              <g>
                {/* the basin, full to the brim, and its spout */}
                {naming ? (
                  <g>
                    <rect x={BX0 - 30} y={RIM + 4} width={BX1 - BX0 + 60} height="12" rx="4" className="so-bench" />
                    <path d={`M${BX0} ${RIM + 16} V${GY} M${BX1} ${RIM + 16} V${GY}`} className="so-bench__leg" />
                  </g>
                ) : (
                  <g data-so-basin="">
                    <rect x={BX0} y={RIM + 5} width={BX1 - BX0} height={GY - RIM - 5} className="so-water" />
                    <path d={`M${BX0} ${RIM} V${GY} H${BX1} V${RIM}`} className="so-glass" />
                    <path d={`M${BX1} ${RIM + 12} h26 q10 0 10 10 v6`} className="so-spout" />
                    {F?.pour ? <path d={`M${BX1 + 36} ${RIM + 28} V${JBOT - 4}`} className="so-drip" /> : null}
                  </g>
                )}
                {/* the solid, hanging from the rail — or down in the water */}
                {P.length ? (
                  <rect
                    x={CX - 1}
                    y={26}
                    width="2"
                    className="so-rope"
                    style={{ height: Math.max(top + (down ? DOWN : HANG) - 26, 0) }}
                  />
                ) : null}
                {P.length ? (
                  <g
                    className="so-hang"
                    style={{ transform: `translateY(${down ? DOWN : HANG}px)` }}
                    data-so-solid={down ? 'down' : 'up'}
                    data-so-pieces={P.length}
                  >
                    {spots.map(({ p, i, y0, dx, out }) => (
                      <g key={i} data-so-piece={p.s} data-so-state={pieceState(i).trim()}>
                        <Piece
                          p={out ? { ...p, hole: false, flip: true } : p}
                          cx={CX + dx}
                          y0={y0}
                          s={s}
                          state={pieceState(i)}
                        />
                      </g>
                    ))}
                    {spots.map(({ p, i, y0, dx, out }) => {
                      // odd pieces and holes carry their words on the right, the others on the left
                      const right = i % 2 === 1;
                      const x = right ? CX + Math.max(edge, dx + (wide(p) * s) / 2) + 12 : CX - edge - 12;
                      const mid = p.hole && !out ? y0 + (high(p) * s) / 2 : y0 - (high(p) * s) / 2;
                      const anchor = right ? 'start' : 'end';
                      if (naming) {
                        const mine = his[`p${i}`];
                        const text = apart > i && mine >= 0 ? `${BADGE[i]} ${SHAPE_NAMES[mine]}` : BADGE[i];
                        return (
                          <Tag
                            key={`t${i}`}
                            x={x}
                            y={mid}
                            anchor={anchor}
                            text={text}
                            tone={apart > i ? (pieceState(i) === ' is-fail' ? 'off' : 'ok') : ''}
                            data-so-name={i}
                          />
                        );
                      }
                      if (down && right) return null;
                      const lines = dimsOf(p, Boolean(n?.diam));
                      const head = kind === 'total' ? [`V${i ? '₂' : '₁'}`] : [];
                      return [...head, ...lines].map((text, j, all) => (
                        <Tag
                          key={`t${i}-${j}`}
                          x={x}
                          y={mid + (j - (all.length - 1) / 2) * 25}
                          anchor={anchor}
                          text={text}
                          tone={head.length && j === 0 ? 'head' : ''}
                          data-so-dim={i}
                        />
                      ));
                    })}
                  </g>
                ) : null}
                {/* the jar that receives the water pushed out */}
                {jar ? (
                  <g data-so-jar={topL}>
                    {F?.pour && level !== null ? (
                      <rect
                        x={JX - JW + 2}
                        y={jy(level)}
                        width={2 * JW - 4}
                        height={JBOT - jy(level)}
                        className="so-water"
                        data-so-level=""
                      />
                    ) : null}
                    <path d={`M${JX - JW} ${JTOP} V${JBOT} H${JX + JW} V${JTOP}`} className="so-glass" />
                    {[1, 2, 3, 4, 5].map((i) => (
                      <g key={i}>
                        <path d={`M${JX - JW} ${jy((topL * i) / 5)} h12`} className="so-grad" />
                        {/* after a miss the jar keeps its marks but not their numbers: his volume is judged by eye */}
                        {run && run.ok === false ? null : (
                          <text x={JX - JW - 4} y={jy((topL * i) / 5) + 4} textAnchor="end" className="so-grad__text">
                            {plainDec((topL * i) / 5, 1).replace(/\B(?=(\d{3})+(?!\d))/g, '\u202f')}
                          </text>
                        )}
                      </g>
                    ))}
                    <text x={JX} y={JTOP - 6} textAnchor="middle" className="so-grad__text">
                      litres
                    </text>
                    {F?.mark && said !== null ? (
                      <g data-so-his={plainDec(said, decimals)} data-so-beyond={beyond ? '' : undefined}>
                        <path d={`M${JX - JW - 6} ${jy(said)} H${JX + JW + 8}`} className="so-his" />
                        {beyond ? (
                          <path
                            d={`M${JX + JW + 20} ${JTOP + 16} v-22 m-7 8 l7 -8 l7 8`}
                            className="so-his so-his--arrow"
                          />
                        ) : null}
                        <Tag
                          x={JX + JW + 12}
                          y={jy(said) + (beyond ? 28 : 0)}
                          anchor="start"
                          text={`${plainDec(said, decimals)}${NB}L`}
                          tone="his"
                        />
                      </g>
                    ) : null}
                    {/* the measure is written only when it tells nothing he was asked to find */}
                    {F?.pour && level !== null && (kind === 'dip' || run?.ok) ? (
                      <Tag
                        x={JX + 14}
                        y={JTOP - 34}
                        text={`≈ ${plainDec(level, decimals)}${NB}L`}
                        tone="ok"
                        data-so-read={plainDec(level, decimals)}
                      />
                    ) : null}
                  </g>
                ) : null}
              </g>
            )}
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
            data-so-host=""
          />
          {/* beside the host: the lifeguard's chair */}
          <g transform={`translate(${WW + 108} ${GY})`}>
            <path d="M-22 0 L-10 -104 M22 0 L10 -104 M-17 -36 H17 M-13 -70 H13" className="so-chair" />
            <rect x="-22" y="-116" width="44" height="12" rx="4" className="so-bench" />
          </g>
          {M.gems.map((g) => (
            <text key={g.id} x={CX} y={110 - (1.4 - g.t) * 40} textAnchor="middle" className="mt-gem">
              ★
            </text>
          ))}
        </svg>

        {/* —— the calculator's screen: what HIS answer computes —— */}
        {F?.calc ? (
          <div className="so-screen" style={{ left: WW - 124, top: 34 }} data-so-calc>
            <small>calculatrice</small>
            <Tex>{F.calc}</Tex>
          </div>
        ) : null}

        {/* —— THE TABLE of his answers —— */}
        <div className="mt-table so-table" style={{ left: WW + 16, top: 6, width: PANEL - 8 }} data-so-table>
          <div className="mt-table__head">
            <span className="mt-tint--blue">{kind === 'dip' ? 'tes mesures' : 'tes réponses'}</span>
          </div>
          {M.rows.length ? (
            M.rows.map((r) => (
              <div key={r.id} className={`mt-table__row${r.ok ? '' : ' is-off'}`} data-so-row={r.ok ? 'ok' : 'off'}>
                <span>
                  <Tex>{String(r.cells[0])}</Tex>
                </span>
              </div>
            ))
          ) : (
            <div className="mt-table__empty">
              {kind === 'dip' ? 'Tes mesures s’écriront ici.' : 'Tes réponses s’écriront ici.'}
            </div>
          )}
        </div>

        {/* —— his handles, on a bar at the bottom of the world —— */}
        {G && n && !M.done ? (
          <div className="mt-bar so-bar" style={{ left: WW / 2 + 60, top: 426 }} data-so-bar={kind}>
            {kind === 'dip' ? (
              <>
                {say('Rayon du ballon')}
                {stepper('r')}
                {say('dm')}
              </>
            ) : null}
            {kind === 'law' ? (
              <>
                <Tex>{'V ='}</Tex>
                {picks(
                  'coef',
                  COEFS.map((c, i) => [i, <Tex key={i}>{coefTex(c, 't')}</Tex>]),
                )}
                <Tex>{'\\times \\pi \\times'}</Tex>
                {n.diam
                  ? picks('base', [
                      [0, <Tex key="r">{String(n.r)}</Tex>],
                      [1, <Tex key="d">{String(2 * n.r)}</Tex>],
                    ])
                  : null}
                {picks('exp', [
                  [0, <Tex key="2">{n.diam ? '\\square^{\\,2}' : 'r^2'}</Tex>],
                  [1, <Tex key="3">{n.diam ? '\\square^{\\,3}' : 'r^3'}</Tex>],
                ])}
              </>
            ) : null}
            {kind === 'exact' ? (
              <>
                <Tex>{'V ='}</Tex>
                {stepper('k', 10)}
                <Tex>{'\\pi'}</Tex>
                {say('litres')}
              </>
            ) : null}
            {kind === 'approx' ? (
              <>
                {say(n.digits ? 'Arrondi au dixième' : 'Arrondi à l’unité')}
                {stepper('u', 10)}
                {n.digits ? (
                  <>
                    <span className="so-comma">,</span>
                    {stepper('t')}
                  </>
                ) : null}
                {say('litres')}
              </>
            ) : null}
            {kind === 'parts' ? (
              <>
                {n.P.map((p, i) => {
                  const name = `p${i}`;
                  return (
                    <button
                      key={name}
                      type="button"
                      className={`so-chip${focus === name ? ' is-focus' : ''}`}
                      data-so-chip={name}
                      title={placeOf(n.P, i)}
                      onClick={() => d.focus(name)}
                    >
                      {BADGE[i]} {his[name] >= 0 ? SHAPE_NAMES[his[name]] : '…'}
                    </button>
                  );
                })}
                {focus
                  ? picks(
                      focus,
                      rangeOf(G, focus).map((v) => [v, SHAPE_NAMES[v]]),
                    )
                  : null}
              </>
            ) : null}
            {kind === 'total' ? (
              <>
                {picks('op', [
                  [0, <Tex key="a">{'V_1 + V_2'}</Tex>],
                  [1, <Tex key="s">{'V_1 - V_2'}</Tex>],
                ])}
                <Tex>{'V ='}</Tex>
                {stepper('k', 10)}
                {exactPi ? <Tex>{'\\pi'}</Tex> : null}
                {say('litres')}
              </>
            ) : null}
          </div>
        ) : null}
        {M.ask ? (
          <div className="mt-ask" style={{ left: 8, top: 8, width: 222 }} data-so-ask>
            <small>{spec.host}</small>
            <MathText>{M.ask}</MathText>
          </div>
        ) : null}
      </div>
    </div>
  );
}
