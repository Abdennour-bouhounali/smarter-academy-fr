/**
 * THE SCENE KIND `meter` — ITS DRAWING. On the left THE WORLD, pale: a street and its taxi(s) riding from A along a
 * road marked in kilometres, the meter over each taxi counting as it goes — or a kitchen counter, its scale, the bowl
 * that fills ladle after ladle. On the right WHAT HE KEEPS: the table of his rides and the graph where each ride is a
 * point (two points of a line draw the line; once the two lines have met, the axis says which one is under the other).
 * His handles are on a bar at the bottom of the world (− +, keys, digits). ZÉRO rides the taxi (one line), watches
 * from the pavement (two lines), stands at the counter (kitchen). A `tool` goal: the table and the graph are GIVEN —
 * he taps a row, drags the reading point along the line (its fine gridlines say where it is exact), or types on the
 * calculation line of the bar; the tool in his hand lights its object.
 * Canvas: 478 units high, as wide as the scene's element at that scale.
 */
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import KidFigure from '../../../components/KidFigure';
import MathText from '../../../components/MathText';
import { frTex, frText } from '../../numberGallery/rules';
import { handOf } from '../hand';
import { Taxi, TAXI_ZERO, ZeroRider } from '../parts';
import { director } from './director';
import { bestOf, chipOf, eqTex, fourOf, isTwo, onGrid, priceOf, quotientOf, rangeOf, SETTINGS, TWO } from './meter';
import Tower from './Tower';

const Tex = ({ children }) => <MathText>{`$${children}$`}</MathText>;
const H = 478;
const PANEL = 372;
const GROUND = 440;
const COUNTER = 356;
const NB = '\u00a0';
/** A number written on a thing of the world (a screen, an axis): plain text, a decimal comma. */
const plain = (v) =>
  String(v)
    .replace(/\B(?=(\d{3})+(?!\d))/g, '\u202f')
    .replace('.', ',')
    .replace('-', '\u2212');

/** Half the width of a meter's screen for what it shows. */
const half = (text) => Math.max(40, String(text).length * 5 + 8);
/** What a meter shows: a whole number grouped by thousands, a decimal one with four decimals at most, by threes. */
const shownOf = (v) =>
  Number.isInteger(v) ? plain(v) : frText(fourOf(v).v).replace(/,(\d{3})(\d+)$/, (_, a, b) => `,${a}\u202f${b}`);

/** A taxi (`parts.jsx › Taxi`), its wheels on (0, 0), the meter over it. Zéro sits in it when `rider` — no scooter. */
function Car({ x, y, tint, shown, rider, walker = false, step = 0 }) {
  return (
    <g transform={`translate(${x} ${y})`} className={`mt-car mt-tint--${tint}`} data-mt-car={tint}>
      {walker ? (
        // a trail: no car — HE walks, his pedometer over his head
        <ZeroRider post mount="foot" x={0} y={-3} scale={0.62} spin={step} />
      ) : (
        <>
          {rider ? <ZeroRider post mount="seat" x={-12} y={-15} scale={TAXI_ZERO} /> : null}
          <Taxi tint={tint} />
        </>
      )}
      <g transform={`translate(0 ${walker ? -98 : -84})`} className="mt-meter">
        {/* a pace that is not a whole number shows decimals: the screen widens to hold them */}
        <rect x={-half(shown)} y="-15" width={2 * half(shown)} height="30" rx="8" />
        <text y="7" textAnchor="middle">
          {shown}
        </text>
      </g>
    </g>
  );
}

export default function MeterScene({ spec, ctx, bridge }) {
  const [, setTick] = useState(0);
  const bump = () => setTick((t) => (t + 1) % 1e9);
  const D = useRef(null);
  if (!D.current) D.current = director(spec, ctx, bump);
  const d = D.current;
  const M = d.M;
  const root = useRef(null);
  const canvas = useRef(null);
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
  // a `ratio` goal: the chips the person said are carried by HIS hand into the holes of his line
  const hand = handOf(canvas, M, bump, W);
  const G = M.goal;
  const kind = G?.kind ?? 'try';
  // a `ratio` goal on TWO readings: four chips, « a = (☐ − ☐) ÷ (☐ − ☐) », then his b typed
  const two = isTwo(G);
  const Wd = SETTINGS[spec.setting];
  const bench = Wd.layout === 'bench';
  const tower = Wd.layout === 'tower';
  const fountain = spec.setting === 'fountain';
  const trail = spec.setting === 'trail';
  const span = spec.span;
  const T = M.T;
  const run = M.run;
  const focus = d.handles()[M.handle] ?? null;
  const line = G?.line ?? 0;
  // a `tool` goal: the tool in his hand (1 the table, 2 the graph, 3 the calculation)
  const toolGoal = kind === 'tool';
  const tool = toolGoal ? M.his.tool : 0;
  const poured = Boolean(run && !run.still);
  const WW = W - PANEL - 16; // the world's width
  // —— where the ride goes ——
  const dest = run
    ? run.x
    : toolGoal
      ? 0
      : kind === 'price' || kind === 'best'
        ? (M.nums[0] ?? 0)
        : kind === 'ratio'
          ? (M.said?.[two ? 2 : 0] ?? 0)
          : kind === 'write' || kind === 'signs'
            ? (G?.until ?? 4)
            : (M.his.x ?? 0);
  const done = Math.floor(M.at + 1e-6);
  // a `ratio` walk: the pedometer counts at HIS pace (his quotient), not the person's — from HIS start (`base`)
  const paced = (x) => (run.base ?? 0) + run.q * x;
  const valueAt = (i) => (run?.q != null && i === line ? paced(done) : priceOf(T[i], done));
  const shown = (i) => (poured ? `${shownOf(valueAt(i))}${NB}${Wd.unitY}` : '– –');
  const XA = 96;
  const XB = WW - 64;
  const X = (km) => XA + (km / span) * (XB - XA);
  const lanes = T.length === 1 ? [318] : [236, 356];
  const tick = span <= 10 ? 1 : span <= 20 ? 2 : 5;

  // —— the graph ——
  const range = rangeOf(T, span);
  const { lo, top } = range;
  const GX0 = WW + 16 + 46;
  const GW = PANEL - 74;
  const GY0 = 442;
  const GH = 196;
  const gx = (x) => GX0 + (x / span) * GW;
  const gy = (y) => GY0 - ((Math.max(lo, Math.min(y, top)) - lo) / (top - lo)) * GH;
  const xStep = span <= 10 ? 2 : span <= 20 ? 5 : 10;
  // a scene where he PLACES points (`draw` goals): the meter's line is not given by his first tries — it is drawn once he
  // has placed, rightly, a point other than the origin
  const untraced = spec.goals.some((g) => g.draw) && !M.traced;
  // a `signs` goal: the line is what he is GIVEN to read
  const drawn = T.map(
    (_, i) => kind === 'signs' || (!untraced && M.rows.length >= 2 && i < (M.rows[0]?.ys.length ?? 0)),
  );
  const meeting = T.length === 2 && M.cross != null ? { x: M.cross } : null;
  // a `draw` goal: the straight line from the meter's start (0 ; b) — the origin of a linear one — through HIS
  // point, as far as the graph goes
  const b0 = priceOf(T[line] ?? [0, 0], 0);
  const slope = G?.draw && M.nums[0] > 0 && M.his.y > 0 ? (M.his.y - b0) / M.nums[0] : null;
  const hisEnd = (() => {
    if (slope == null) return null;
    const y = b0 + slope * span;
    if (y > top) return { x: (top - b0) / slope, y: top };
    if (y < lo) return { x: (lo - b0) / slope, y: lo };
    return { x: span, y };
  })();

  const stepper = (name, label) => (
    <span key={name} className={`mt-num${focus === name ? ' is-focus' : ''}`} data-mt-num={name}>
      <button type="button" aria-label="moins" onClick={() => (d.focus(name), d.setHis(name, M.his[name] - 1))}>
        −
      </button>
      <b onPointerDown={() => d.focus(name)}>
        <Tex>{frTex(M.his[name] ?? 0)}</Tex>
      </b>
      <button type="button" aria-label="plus" onClick={() => (d.focus(name), d.setHis(name, M.his[name] + 1))}>
        +
      </button>
      {label ? <i>{label}</i> : null}
    </span>
  );
  /** One of the two announcements of a `signs` goal: two words, one chosen. */
  const choice = (name, labels) => (
    <span key={name} className={`mt-choice${focus === name ? ' is-focus' : ''}`} data-mt-choice={name}>
      {labels.map((label, i) => (
        <button
          key={label}
          type="button"
          className={`mt-pick${M.his[name] === i + 1 ? ' is-on' : ''}`}
          data-mt-sign={`${name}${i + 1}`}
          onClick={() => (d.focus(name), d.setHis(name, i + 1))}
        >
          {label}
        </button>
      ))}
    </span>
  );
  // —— a `ratio` goal: the numbers said are chips; his line « a = ☐ ÷ ☐ » has two holes (four on two readings) ——
  const said = M.said ?? [0, 0, 0, 0];
  const chipValue = (c) => chipOf(said, c);
  const holeNames = two ? TWO : ['in', 'out'];
  const free = !M.running && !M.done && M.stage !== 'b';
  const grab = (e, which, from = null) => {
    if (!free) return;
    ctx.sound('hop', which === 'x' ? 3 : 7);
    hand.follow(e, { chip: which }, (q, moved, ev) => {
      const into = moved ? hand.under(ev, 'data-mt-hole') : null;
      if (into) d.setChip(into, which);
      else if (moved && from) d.setChip(from, null);
      // a chip tapped in the bubble goes to the first empty hole
      else if (!moved && !from) d.setChip(holeNames.find((h) => !M.his[h]) ?? holeNames[0], which);
    });
  };
  // a `tool` goal: the reading point is carried along the line, the nearest whole unit under his hand
  const freeTool = toolGoal && !M.running && !M.done;
  const grabPoint = (e) => {
    if (!freeTool) return;
    ctx.sound('hop', 5);
    const toX = (q) => ((q.x - GX0) / GW) * span;
    d.setPt(toX(hand.toScene(e)));
    hand.follow(
      e,
      { pt: true },
      () => undefined,
      (q) => d.setPt(toX(q)),
    );
  };
  const placed = (c) => holeNames.some((h) => M.his[h] === c) || M.drag?.chip === c;
  const chip = (c) => (
    <b
      key={c}
      className={`mt-chip${placed(c) ? ' is-gone' : ''}`}
      onPointerDown={placed(c) ? undefined : (e) => grab(e, c)}
      data-lab-drag
      data-mt-chip={c}
    >
      <Tex>{frTex(chipValue(c))}</Tex>
    </b>
  );
  const hole = (h) => {
    const c = M.his[h];
    return (
      <i
        className={`mt-hole${c ? ' is-full' : ''}${M.drag?.chip ? ' is-target' : ''}${focus === h ? ' is-focus' : ''}`}
        data-mt-hole={h}
        onPointerDown={free ? (e) => (d.focus(h), c ? grab(e, c, h) : undefined) : undefined}
      >
        {c ? <Tex>{frTex(chipValue(c))}</Tex> : null}
      </i>
    );
  };
  const quotient = kind === 'ratio' ? quotientOf(M.his, said) : null;
  /** The person's words: in a `ratio` goal `{x}` `{y}` (or `{x1}` `{y1}` `{x2}` `{y2}`) are the chips of the numbers said. */
  const words = (text) =>
    kind === 'ratio'
      ? text.split(/(\{[xy][12]?\})/).map((part, i) => {
          const c = part.match(/^\{([xy][12]?)\}$/)?.[1];
          return c ? chip(c) : part ? <MathText key={i}>{part}</MathText> : null;
        })
      : [<MathText key="t">{text}</MathText>];
  /** His b, typed (a two-pair `ratio` goal): the field shows what he types, a comma may end it; − + beside it. */
  const bShown = M.bText ?? (M.his.b == null ? '' : frText(M.his.b));
  const bField = () => (
    <span key="b" className={`mt-num${focus === 'b' ? ' is-focus' : ''}`} data-mt-num="b">
      <button type="button" aria-label="moins" onClick={() => (d.focus('b'), d.setHis('b', (M.his.b ?? 0) - 1))}>
        −
      </button>
      <b onPointerDown={() => d.focus('b')} data-mt-b={M.his.b ?? ''}>
        {bShown ? <Tex>{bShown.replace(',', '{,}')}</Tex> : NB}
      </b>
      <button type="button" aria-label="plus" onClick={() => (d.focus('b'), d.setHis('b', (M.his.b ?? 0) + 1))}>
        +
      </button>
    </span>
  );
  const sayTex = (tex, extra = {}) => (
    <span className="mt-bar__say mt-bar__say--mine" {...extra}>
      <Tex>{tex}</Tex>
    </span>
  );
  const unitX = (n) => Wd.unitOf(n);
  const Reader = Wd.reader[0].toUpperCase() + Wd.reader.slice(1);
  const picks = T.length === 2 ? [spec.lines[0].label, spec.lines[1].label, Wd.words.same] : [];

  return (
    <div
      className={`mt-root mt-root--${spec.setting}${M.running ? ' is-running' : ''}${run && !run.live ? (run.ok ? ' is-ok' : ' is-off') : ''}`}
      ref={root}
      data-mt-goal={G?.kind ?? ''}
    >
      <div className="mt-canvas" ref={canvas} style={{ width: W, height: H, transform: `scale(${scale})` }}>
        <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} className="mt-svg" aria-hidden="true">
          <rect width={W} height={H} className="mt-sky" />
          {tower ? (
            <Tower
              W={W}
              WW={WW}
              range={range}
              height={(kind === 'signs' || two) && !run ? null : run?.q != null ? paced(M.at) : priceOf(T[0], M.at)}
              shown={shown(0)}
              count={run ? `${done}${NB}${unitX(done)}` : null}
              tint={spec.lines[0].tint ?? 'blue'}
              watch={kind === 'signs' || two}
              moving={Boolean(run?.live)}
              pull={M.pull}
              proud={M.met}
              fade={M.fade}
              plain={plain}
            />
          ) : bench ? (
            <g>
              {fountain ? (
                // the park: a hedge and its trees behind the fountain's stone rim
                <g className="mt-park">
                  <rect y="236" width={W} height={GROUND - 236} className="mt-hedge" />
                  {Array.from({ length: Math.floor((W - 120) / 150) + 1 }, (_, i) => (
                    <g key={i} transform={`translate(${70 + i * 150} 236)`} className="mt-tree">
                      <rect x="-4" y="-22" width="8" height="26" rx="3" />
                      <ellipse cx="0" cy={-70 - (i % 2) * 10} rx={30 + (i % 3) * 4} ry={52 + (i % 2) * 10} />
                    </g>
                  ))}
                </g>
              ) : (
                // the kitchen: tiles, a shelf and its jars
                <g>
                  <path d={`M0 150 H${W} M0 230 H${W}`} className="mt-tile" />
                  <rect x="300" y="96" width={WW - 420} height="10" rx="4" className="mt-shelf" />
                  {[0, 1, 2, 3].map((i) => (
                    <rect
                      key={i}
                      x={324 + i * 62}
                      y={56 + (i % 2) * 8}
                      width="36"
                      height={40 - (i % 2) * 8}
                      rx="8"
                      className="mt-jar"
                    />
                  ))}
                </g>
              )}
              <rect y={GROUND} width={W} height={H - GROUND} className="mt-floor" />
              <KidFigure
                cx={WW - 74}
                top={COUNTER - 150}
                foot={GROUND}
                skin="tan"
                hair="dark"
                hairStyle={fountain ? 'short' : 'curly'}
                outfit={fountain ? 'orange' : 'pink'}
                mood={M.met ? 'proud' : 'happy'}
              />
              <rect x="170" y={COUNTER} width={WW - 170} height={H - COUNTER} className="mt-counter" />
              <rect x="158" y={COUNTER - 8} width={WW - 158} height="14" rx="6" className="mt-counter__top" />
              {fountain ? null : (
                <g transform={`translate(${WW / 2 + 196} ${COUNTER - 8})`} className="mt-flour">
                  <path d="M-30 0 C-40 -26 -34 -52 -20 -62 L-24 -74 H24 L20 -62 C34 -52 40 -26 30 0 Z" />
                  <text y="-24" textAnchor="middle">
                    farine
                  </text>
                </g>
              )}
              {/* THE SCALE: its body and display, its plate, the bowl and the flour in it, the ladle */}
              <g
                transform={`translate(${WW / 2 + 30} ${COUNTER - 8})`}
                className={`mt-scale mt-tint--${spec.lines[0].tint ?? 'rose'}`}
              >
                <rect x="-112" y="-46" width="224" height="46" rx="12" className="mt-scale__body" />
                <rect x="-58" y="-37" width="116" height="28" rx="7" className="mt-scale__screen" />
                <text y="-16" textAnchor="middle" className="mt-scale__value" data-mt-screen>
                  {shown(0)}
                </text>
                <rect x="-96" y="-56" width="192" height="10" rx="5" className="mt-scale__plate" />
                <clipPath id="mt-bowl-in">
                  <path d="M-78 -132 Q-74 -58 -30 -58 H30 Q74 -58 78 -132 Z" />
                </clipPath>
                <g clipPath="url(#mt-bowl-in)" style={{ opacity: M.fade }}>
                  <ellipse
                    cx="0"
                    cy="-58"
                    rx="80"
                    ry={poured ? 10 + (M.at / span) * 62 : 0}
                    className={fountain ? 'mt-water-in' : 'mt-flour-in'}
                  />
                </g>
                <path d="M-84 -134 Q-80 -56 -30 -56 H30 Q80 -56 84 -134" className="mt-bowl" />
                {poured ? (
                  <text y="-150" textAnchor="middle" className="mt-count" data-mt-count>
                    {done}
                    {NB}
                    {unitX(done)}
                  </text>
                ) : null}
                {fountain ? (
                  // the fountain's tap over the can, and its water while it runs
                  <g className="mt-tap" data-mt-tap>
                    {run?.live ? <rect x="-4" y="-184" width="8" height="122" rx="4" className="mt-stream" /> : null}
                    <path d="M150 -10 V-170 Q150 -200 120 -200 H22 Q0 -200 0 -184" />
                    <rect x="-9" y="-190" width="18" height="10" rx="3" />
                  </g>
                ) : poured && run.live ? (
                  <g
                    transform={`translate(${-30} ${-176 + Math.abs(Math.sin(M.at * Math.PI)) * 30}) rotate(${-24})`}
                    className="mt-ladle"
                  >
                    <path d="M0 0 H70" />
                    <path d="M-22 -2 a12 12 0 0 0 24 0 z" />
                  </g>
                ) : null}
              </g>
              <g key={M.pull} className={M.pull ? 'mt-zero is-pulling' : 'mt-zero'}>
                <ZeroRider post mount="foot" x={84} y={GROUND} scale={0.86} />
              </g>
            </g>
          ) : (
            <g>
              {/* the street: far houses, the pavement, the road(s) marked in kilometres from A */}
              {trail
                ? Array.from({ length: Math.floor((W - 120) / 132) + 1 }, (_, i) => (
                    <g key={i} transform={`translate(${64 + i * 132} ${lanes[0] - 40})`} className="mt-tree">
                      <rect x="-4" y="-24" width="8" height="28" rx="3" />
                      <ellipse cx="0" cy={-78 - (i % 2) * 14} rx={28 + (i % 3) * 5} ry={56 + (i % 2) * 14} />
                    </g>
                  ))
                : Array.from({ length: Math.floor((W - 80) / 86) + 1 }, (_, i) => (
                    <g key={i} className="mt-house">
                      <rect
                        x={10 + i * 86}
                        y={96 + ((i * 37) % 50)}
                        width="70"
                        height={lanes[0] - 62 - ((i * 37) % 50)}
                        rx="4"
                      />
                      <path d={`M${24 + i * 86} ${126 + ((i * 37) % 50)} h14 m14 0 h14`} />
                    </g>
                  ))}
              <rect y={lanes[0] - 40} width={W} height={H - lanes[0] + 40} className="mt-pave" />
              {lanes.map((y, i) => (
                <g key={y} data-mt-lane={i}>
                  <rect y={y - 34} width={W} height="44" className="mt-road" />
                  <path d={`M0 ${y - 12} H${W}`} className="mt-road__dash" />
                </g>
              ))}
              <g className="mt-ruler">
                <path d={`M${X(0)} ${lanes.at(-1) + 22} H${X(span)}`} />
                {Array.from({ length: span + 1 }, (_, km) => (
                  <g key={km}>
                    <path d={`M${X(km)} ${lanes.at(-1) + 16} v${km % tick ? 8 : 13}`} />
                    {km % tick === 0 ? (
                      <text x={X(km)} y={lanes.at(-1) + 44} textAnchor="middle">
                        {km}
                      </text>
                    ) : null}
                  </g>
                ))}
                <text x={X(span) + 14} y={lanes.at(-1) + 44} className="mt-ruler__unit">
                  {Wd.unitX}
                </text>
              </g>
              <g transform={`translate(${X(0) - 26} ${lanes[0] - 36})`} className="mt-sign">
                <path d="M0 0 v-40" />
                <circle cy="-52" r="14" />
                <text y="-46" textAnchor="middle">
                  A
                </text>
              </g>
              <g
                transform={`translate(${X(dest)} ${lanes[0] - 36})`}
                className="mt-sign mt-sign--b"
                data-mt-dest={dest}
              >
                <path d="M0 0 v-40" />
                <path d="M0 -62 h30 l-8 11 l8 11 h-30 z" />
                <text x="12" y="-45" textAnchor="middle">
                  B
                </text>
              </g>
              {T.length === 2 ? (
                <g key={M.pull} className={M.pull ? 'mt-zero is-pulling' : 'mt-zero'}>
                  <ZeroRider post mount="foot" x={30} y={lanes[0] - 40} scale={0.62} />
                </g>
              ) : null}
              <g style={{ opacity: M.fade }} className="mt-fade">
                {trail ? (
                  // the person who speaks walks WITH him, one step behind: Lina, or the walker whose pace he tests
                  <KidFigure
                    cx={X(M.at) - 44}
                    top={lanes[0] - 92}
                    foot={lanes[0] + 4}
                    skin="tan"
                    hair="dark"
                    hairStyle={(spec.host ?? Wd.host) === Wd.host ? 'short' : 'curly'}
                    outfit={(spec.host ?? Wd.host) === Wd.host ? 'orange' : 'green'}
                    mood={M.met ? 'proud' : 'happy'}
                    data-mt-host=""
                  />
                ) : null}
                {T.map((_, i) => (
                  <Car
                    key={spec.lines[i].name}
                    x={X(M.at)}
                    y={lanes[i] + 4}
                    tint={spec.lines[i].tint ?? (i ? 'green' : 'blue')}
                    shown={shown(i)}
                    rider={T.length === 1}
                    walker={trail}
                    step={M.at * 300}
                  />
                ))}
              </g>
            </g>
          )}
          {M.gems.map((g) => (
            <text
              key={g.id}
              x={WW / 2}
              y={150 - (1.4 - g.t) * 34}
              textAnchor="middle"
              className="mt-gem"
              opacity={Math.min(1, g.t)}
            >
              ★
            </text>
          ))}

          {/* THE GRAPH: each ride a point; two points of a line draw it; where the lines met, the axis tells */}
          <g
            className={`mt-graph${tool === 2 ? ' is-lit' : ''}`}
            data-mt-graph
            data-mt-grid={toolGoal ? G.grid : undefined}
          >
            <rect x={WW + 16} y={GY0 - GH - 22} width={PANEL - 8} height={GH + 50} rx="12" className="mt-graph__bg" />
            {toolGoal ? (
              // a `tool` goal: the graph's fine graduations — one per unit, one per `grid` of values
              <g className="mt-graph__fine">
                {Array.from({ length: Math.round((top - lo) / G.grid) + 1 }, (_, i) => lo + i * G.grid).map((v) => (
                  <path key={`y${v}`} d={`M${GX0} ${gy(v)} h${GW}`} />
                ))}
                {Array.from({ length: span + 1 }, (_, x) => (
                  <path key={`x${x}`} d={`M${gx(x)} ${GY0} V${GY0 - GH}`} data-mt-xgrid={x} />
                ))}
              </g>
            ) : null}
            {range.ticks
              .filter((v) => v !== 0)
              .map((v) => (
                <g key={v}>
                  <path d={`M${GX0} ${gy(v)} h${GW}`} className="mt-graph__grid" />
                  <text x={GX0 - 7} y={gy(v) + 4} textAnchor="end">
                    {plain(v)}
                  </text>
                </g>
              ))}
            {Array.from({ length: Math.floor(span / xStep) + 1 }, (_, i) => (
              <text key={i} x={gx(i * xStep)} y={GY0 + 16} textAnchor="middle">
                {i * xStep}
              </text>
            ))}
            <path
              d={`M${GX0} ${GY0 - GH - 6} V${GY0} M${GX0} ${gy(0)} H${GX0 + GW + 8}`}
              className="mt-graph__axis"
              data-mt-zero={lo < 0 ? 'inside' : 'bottom'}
            />
            <text x={GX0 + GW + 10} y={gy(0) - 6} textAnchor="end" className="mt-graph__unit">
              {Wd.unitX}
            </text>
            <text x={GX0 + 8} y={GY0 - GH - 6} className="mt-graph__unit">
              {Wd.unitY}
            </text>
            {meeting ? (
              <g data-mt-zones>
                {[0, 1].map((side) => {
                  const from = side ? meeting.x : 0;
                  const to = side ? span : meeting.x;
                  if (to <= from) return null;
                  const win = bestOf(T, (from + to) / 2) - 1;
                  return (
                    <rect
                      key={side}
                      x={gx(from)}
                      y={GY0 + 1}
                      width={gx(to) - gx(from)}
                      height="5"
                      className={`mt-zone mt-tint--${spec.lines[win]?.tint ?? (win ? 'green' : 'blue')}`}
                    />
                  );
                })}
              </g>
            ) : null}
            {toolGoal && !poured ? null : <path d={`M${gx(dest)} ${GY0} V${GY0 - GH}`} className="mt-graph__at" />}
            {G?.draw && kind === 'price' && !M.done ? (
              <g className="mt-his" data-mt-his={M.his.y}>
                {hisEnd ? <path d={`M${gx(0)} ${gy(b0)} L${gx(hisEnd.x)} ${gy(hisEnd.y)}`} /> : null}
                <circle cx={gx(M.nums[0] ?? 0)} cy={gy(M.his.y ?? 0)} r="6.5" />
              </g>
            ) : null}
            {T.map((t, i) => {
              const tint = spec.lines[i].tint ?? (i ? 'green' : 'blue');
              return (
                <g key={spec.lines[i].name} className={`mt-line mt-tint--${tint}`} data-mt-line={spec.lines[i].name}>
                  {drawn[i] ? <path d={`M${gx(0)} ${gy(priceOf(t, 0))} L${gx(span)} ${gy(priceOf(t, span))}`} /> : null}
                  {M.rows.map((r) => (
                    <circle key={r.x} cx={gx(r.x)} cy={gy(r.ys[i])} r={run && !run.live && r.x === run.x ? 6 : 4.5} />
                  ))}
                </g>
              );
            })}
            {toolGoal && !M.done ? (
              // the READING POINT: it runs along the line, by whole units; on a gridline crossing it is exact
              <g
                className={`mt-pt${tool === 2 ? ' is-on' : ''}${onGrid(T[0], M.his.pt, G.grid) ? ' is-exact' : ''}`}
                data-mt-pt={M.his.pt}
              >
                {tool === 2 ? (
                  <path
                    d={`M${gx(M.his.pt)} ${GY0} V${gy(priceOf(T[0], M.his.pt))} H${GX0}`}
                    className="mt-pt__guide"
                  />
                ) : null}
                <circle cx={gx(M.his.pt)} cy={gy(priceOf(T[0], M.his.pt))} r="7" className="mt-pt__dot" />
                <circle
                  cx={gx(M.his.pt)}
                  cy={gy(priceOf(T[0], M.his.pt))}
                  r="17"
                  className="mt-pt__hit"
                  data-mt-pt-hit
                  onPointerDown={freeTool ? grabPoint : undefined}
                />
              </g>
            ) : null}
          </g>
        </svg>

        {/* —— THE TABLE of his rides —— */}
        <div
          className={`mt-table${toolGoal ? ' is-given' : ''}${tool === 1 ? ' is-lit' : ''}`}
          style={{ left: WW + 16, top: 6, width: PANEL - 8 }}
          data-mt-table
        >
          <div className="mt-table__head">
            <span>
              <Tex>x</Tex> ({Wd.unitX})
            </span>
            {spec.lines.map((l, i) => (
              <span key={l.name} className={`mt-tint--${l.tint ?? (i ? 'green' : 'blue')}`}>
                <Tex>{`${l.name}(x)`}</Tex> ({Wd.unitY})
              </span>
            ))}
          </div>
          {M.rows.length ? (
            M.rows.map((r) => (
              <div
                key={r.x}
                className={`mt-table__row${poured && !run.live && r.x === run.x ? ' is-fresh' : ''}${tool === 1 && M.his.row === r.x ? ' is-pick' : ''}`}
                data-mt-row={r.x}
                onClick={freeTool ? () => d.setRow(r.x) : undefined}
              >
                <span>
                  <Tex>{frTex(r.x)}</Tex>
                </span>
                {r.ys.map((y, i) => (
                  <span key={spec.lines[i].name} data-mt-y={y}>
                    <Tex>{frTex(y)}</Tex>
                  </span>
                ))}
              </div>
            ))
          ) : (
            <div className="mt-table__empty">{Wd.empty}</div>
          )}
        </div>

        {/* —— his handles, on a bar at the bottom of the world —— */}
        {G && !M.done ? (
          <div className={`mt-bar${two ? ' mt-bar--two' : ''}`} style={{ left: WW / 2, top: 426 }} data-mt-bar={kind}>
            {toolGoal ? (
              <>
                <span className="mt-bar__say">Je réponds avec</span>
                {['le tableau', 'le graphique', 'le calcul'].map((label, i) => (
                  <button
                    key={label}
                    type="button"
                    className={`mt-pick${tool === i + 1 ? ' is-on' : ''}`}
                    data-mt-tool={i + 1}
                    onClick={() => d.setTool(i + 1)}
                  >
                    {label}
                  </button>
                ))}
                {tool === 1 ? (
                  M.his.row == null ? (
                    <span className="mt-bar__say mt-bar__hint">touche une ligne</span>
                  ) : (
                    sayTex(`x = ${frTex(M.his.row)}`, { 'data-mt-answer': M.his.row })
                  )
                ) : tool === 2 ? (
                  sayTex(`x ${onGrid(T[0], M.his.pt, G.grid) ? '=' : '\\approx'} ${frTex(M.his.pt)}`, {
                    'data-mt-answer': M.his.pt,
                  })
                ) : tool === 3 ? (
                  <span className="mt-num is-focus mt-calc" data-mt-num="calc">
                    <Tex>x =</Tex>
                    <b data-mt-calc={M.his.calc ?? ''}>
                      {(M.calcText ?? (M.his.calc == null ? '' : frText(M.his.calc))) ? (
                        <Tex>{(M.calcText ?? frText(M.his.calc)).replace(',', '{,}')}</Tex>
                      ) : (
                        NB
                      )}
                    </b>
                  </span>
                ) : null}
                <small className="mt-bar__keys">{tool === 3 ? '↑ ↓' : tool ? '↑ ↓ ← →' : '↑ ↓'}</small>
              </>
            ) : kind === 'try' ? (
              <>
                <span className="mt-bar__say">{Wd.words.try}</span>
                {stepper('x', unitX(M.his.x))}
              </>
            ) : kind === 'write' ? (
              <>
                <span className="mt-bar__say mt-bar__say--mine">
                  <Tex>{`${spec.lines[line].name}(x) =`}</Tex>
                </span>
                {stepper('a')}
                <span className="mt-bar__say mt-bar__say--mine">
                  <Tex>{G.linear ? '\\times\\, x' : '\\times\\, x \\;+'}</Tex>
                </span>
                {G.linear ? null : stepper('b')}
              </>
            ) : two && M.stage === 'b' ? (
              <>
                {sayTex(`${spec.lines[line].name}(x) = ${quotient === 1 ? '' : frTex(quotient)}x \\;+`, {
                  'data-mt-quotient': quotient,
                })}
                {bField()}
              </>
            ) : two ? (
              <>
                {sayTex('a = (')}
                {hole('n1')}
                {sayTex('-')}
                {hole('n2')}
                {sayTex(') \\div (')}
                {hole('d1')}
                {sayTex('-')}
                {hole('d2')}
                {sayTex(')')}
                {quotient != null ? sayTex(eqTex(quotient), { 'data-mt-quotient': quotient }) : null}
                {M.stage === 'both' ? (
                  <>
                    {sayTex('b =', { className: 'mt-bar__say mt-bar__say--mine mt-bar__b' })}
                    {bField()}
                  </>
                ) : null}
                {focus === 'b' ? null : <small className="mt-bar__keys">← → ↑ ↓ ⌫</small>}
              </>
            ) : kind === 'ratio' ? (
              <>
                <span className="mt-bar__say mt-bar__say--mine">
                  <Tex>a =</Tex>
                </span>
                {hole('in')}
                <span className="mt-bar__say mt-bar__say--mine">
                  <Tex>\div</Tex>
                </span>
                {hole('out')}
                {quotient != null ? (
                  <span className="mt-bar__say mt-bar__say--mine" data-mt-quotient={quotient}>
                    <Tex>{eqTex(quotient)}</Tex>
                  </span>
                ) : null}
                <small className="mt-bar__keys">← → ⌫</small>
              </>
            ) : kind === 'price' ? (
              <>
                <span className="mt-bar__say">
                  {Wd.words.prep} <Tex>{frTex(M.nums[0] ?? 0)}</Tex>
                  {NB}
                  {unitX(M.nums[0] ?? 0)}, {Wd.reader} affichera
                </span>
                {stepper('y', Wd.unitY)}
              </>
            ) : kind === 'reverse' ? (
              <>
                <span className="mt-bar__say">
                  {Reader} affichera <Tex>{frTex(M.nums[0] ?? 0)}</Tex>
                  {NB}
                  {Wd.unitY} {Wd.words.after}
                </span>
                {stepper('x', unitX(M.his.x))}
              </>
            ) : kind === 'signs' ? (
              <>
                <span className="mt-bar__say">{Wd.words.signs.start}</span>
                {choice('sb', [Wd.words.signs.over, Wd.words.signs.under])}
                <span className="mt-bar__say">{Wd.words.signs.way}</span>
                {choice('sa', [Wd.words.signs.up, Wd.words.signs.down])}
              </>
            ) : kind === 'meet' ? (
              <>
                <span className="mt-bar__say">Les deux affichent la même chose {Wd.words.after}</span>
                {stepper('x', unitX(M.his.x))}
              </>
            ) : (
              <>
                <span className="mt-bar__say">
                  {Wd.words.prep} <Tex>{frTex(M.nums[0] ?? 0)}</Tex>
                  {NB}
                  {unitX(M.nums[0] ?? 0)}, le moins cher{NB}:
                </span>
                {picks.map((label, i) => (
                  <button
                    key={label}
                    type="button"
                    className={`mt-pick${M.his.pick === i + 1 ? ' is-on' : ''}`}
                    data-mt-pick={i + 1}
                    onClick={() => d.setHis('pick', i + 1)}
                  >
                    {label}
                  </button>
                ))}
              </>
            )}
          </div>
        ) : null}
        {run?.part && !run.live ? (
          <div
            className="mt-read"
            style={{
              left: tower ? WW / 2 + 286 : bench ? WW / 2 + 30 : X(run.x),
              top: tower ? 150 : bench ? COUNTER - 214 : lanes[line] - (trail ? 150 : 136),
            }}
            data-mt-read
          >
            ta formule{NB}: <Tex>{frTex(run.part.his)}</Tex>
            {NB}
            {Wd.unitY}
          </div>
        ) : null}
        {M.ask ? (
          <div
            className="mt-ask"
            style={{
              left: bench || tower ? 8 : 150,
              top: 8,
              width: bench || tower ? 262 : kind === 'ratio' ? 340 : 300,
            }}
            data-mt-ask
          >
            <small>{spec.host}</small>
            {words(M.ask)}
          </div>
        ) : null}
        {M.drag?.chip ? (
          <b className="mt-chip is-held fl-held" style={{ left: M.drag.x, top: M.drag.y }} data-fl-held>
            <Tex>{frTex(chipValue(M.drag.chip))}</Tex>
          </b>
        ) : null}
      </div>
    </div>
  );
}
