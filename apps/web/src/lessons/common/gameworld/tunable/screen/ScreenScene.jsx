/**
 * THE SCENE KIND `screen` — ITS DRAWING: the projection room of a film club, pale, across the whole screen. On the wall
 * THE SCREEN in its frame (8 m by 5 m): two curtains close it from the sides, the white canvas rolls down from the
 * top; the image is what both leave — as wide as the opening, as high as the canvas. A negative size (the remote can
 * ask for one) turns the image over. Right of the frame THE CONSOLE: what each motor reads (a size in metres, or its
 * plate « x − 4 » and its value), and the area. On the far right WHAT HE KEEPS: the table of his tries. ZÉRO stands
 * by the screen, on foot — he is indoors; the projectionist (a person) stands under the table. A `plates` goal: the
 * two motors' plate HOLDERS on the console are empty; the RACK of plate shapes (x, x − ☐, x + ☐) is on the bar — his
 * hand carries a shape onto a motor (`hand.js`), the keyboard types the number of its ☐. An `isolate` goal: THE WALL OF
 * PHOTOS stands where the console was — k identical square photos and the title strip, the area they must cover; he
 * taps a photo and types its area, every photo of the wall shows HIS area, the launch covers the wall with them.
 * Canvas: 478 units high, as wide as the scene's element at that scale; in a wide window (`ROOM.wide`) the screen is
 * drawn at 62 units a metre and Zéro one and a half times his size — the room is the whole screen, nobody is tiny.
 */
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import KidFigure from '../../../components/KidFigure';
import MathText from '../../../components/MathText';
import { handOf } from '../hand';
import { ZeroRider } from '../parts';
import { director } from './director';
import {
  cardTex,
  coverTex,
  eqTex,
  factorsOf,
  HIGH,
  isSquare,
  linTex,
  polyTex,
  RANGE,
  SHAPES,
  shapeTex,
  solutionsOf,
  SQUARE,
  targetOf,
  WIDE,
} from './screen';

const Tex = ({ children }) => <MathText>{`$${children}$`}</MathText>;
const H = 478;
const PANEL = 300;
const FLOOR = 418;
/** The room at its two sizes: a wide window (the usual one) draws the screen, Zéro and the people BIG. */
const ROOM = {
  wide: { U: 62, SQ: 34, TOP: 44, zero: 1.5, host: 172, seat: [52, 84, 62], say: 204 },
  narrow: { U: 46, SQ: 25, TOP: 86, zero: 0.95, host: 112, seat: [34, 58, 42], say: 150 },
};
const NB = ' ';
/** A number written on a thing of the world: plain text, a real minus sign. */
const plain = (v) => String(v).replace('-', '−');

const HEADS = {
  try: ['largeur (m)', 'hauteur (m)', 'aire (m²)'],
  dark: ['largeur (m)', 'hauteur (m)', 'aire (m²)'],
  area: ['largeur (m)', 'hauteur (m)', 'aire (m²)'],
  zero: ['x', 'largeur', 'hauteur', 'produit'],
  solve: ['x', 'largeur', 'hauteur', 'produit'],
  plates: ['x', 'la carte', 'tes plaques'],
};
/** The table of the square screen: a setting and the area of its image. */
const SQUARE_HEADS = ['x', 'aire (m²)'];

export default function ScreenScene({ spec, ctx, bridge }) {
  const [, setTick] = useState(0);
  const bump = () => setTick((n) => n + 1);
  const ref = useRef(null);
  if (!ref.current) ref.current = director(spec, ctx, bump);
  const d = ref.current;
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
  // a `plates` goal: the plate shapes are carried by HIS hand onto the motors
  const hand = handOf(canvas, M, bump, W);
  const G = M.goal;
  const kind = G?.kind ?? 'try';
  const run = M.run;
  const focus = d.handles()[M.handle] ?? null;
  const WW = W - PANEL - 16; // the world's width
  const wide = WW >= 1000;
  const room = wide ? ROOM.wide : ROOM.narrow;
  const { TOP, zero: zeroScale, host: hostHigh, seat, say: sayWide } = room;
  const sq = Boolean(spec.square); // the square screen: the remote sets its side
  const U = sq ? room.SQ : room.U;
  const [MW, MH] = sq ? [SQUARE, SQUARE] : [WIDE, HIGH]; // the frame, in metres
  const CONSOLE = Math.min(230, Math.max(150, WW - 600));
  const FW = MW * U;
  const CX = wide ? 232 + (WIDE * room.U) / 2 : Math.round((WW - CONSOLE) / 2) + 34; // the middle of the frame
  const FH = MH * U;
  const left = CX - FW / 2;
  // —— the screen: what the curtains and the canvas leave ——
  const { A, B } = M.view;
  const w = Math.min(MW, Math.abs(A)) * U;
  const h = Math.min(MH, Math.abs(B)) * U;
  const image = M.lit && w > 0.5 && h > 0.5;
  const dark = M.lit && !image;
  const symbolic = kind !== 'try' && kind !== 'dark' && kind !== 'area';
  const hidden = kind === 'plates' || Boolean(G?.card); // the motors' plates are not shown (`plates`: his holders)
  const target = G && isSquare(G) && M.nums.length ? targetOf(G, M.nums) : null;
  const wanted = G && kind === 'zero' && M.nums.length ? solutionsOf(G, M.nums).length : 2;
  const [f1, f2] = G && symbolic && !hidden ? factorsOf(G, M.nums) : [null, null];
  const whole = Number.isInteger(A) && Number.isInteger(B);
  const area = whole ? A * B : null;
  const shownArea = M.lit && area !== null ? Math.round(area * M.count) : null;
  const heads = sq ? SQUARE_HEADS : HEADS[kind];
  // —— an `isolate` goal: the wall of photos, where the console stands ——
  const walled = kind === 'isolate' && M.nums.length === 3;
  const WALL_W = Math.min(380, WW - (left + FW + 26) - 12);

  const stepper = (name, { label, big } = {}) => (
    <span key={name} className={`mt-num${focus === name ? ' is-focus' : ''}`} data-sn-num={name}>
      {big ? (
        <button type="button" aria-label="moins dix" onClick={() => (d.focus(name), d.setHis(name, M.his[name] - big))}>
          −−
        </button>
      ) : null}
      <button type="button" aria-label="moins" onClick={() => (d.focus(name), d.setHis(name, M.his[name] - 1))}>
        −
      </button>
      <b onPointerDown={() => d.focus(name)}>
        <Tex>{String(M.his[name] ?? 0)}</Tex>
      </b>
      <button type="button" aria-label="plus" onClick={() => (d.focus(name), d.setHis(name, M.his[name] + 1))}>
        +
      </button>
      {big ? (
        <button type="button" aria-label="plus dix" onClick={() => (d.focus(name), d.setHis(name, M.his[name] + big))}>
          ++
        </button>
      ) : null}
      {label ? <i>{label}</i> : null}
    </span>
  );
  // —— a `plates` goal: a shape of the rack, or the plate of a motor, in his hand ——
  const free = kind === 'plates' && !M.running && !M.done;
  const hasBox = (m) => m === 'minus' || m === 'plus';
  const focusMotor = focus === 'k2' ? 2 : 1;
  const grabShape = (e, shape) => {
    if (!free) return;
    ctx.sound('hop', SHAPES.indexOf(shape) + 3);
    hand.follow(e, { shape }, (q, moved, ev) => {
      const into = moved ? Number(hand.under(ev, 'data-sn-holder')) : 0;
      // tapped: onto the motor in focus if it is empty, else the first empty one
      const motor =
        into || (!moved ? (!M.his[`m${focusMotor}`] ? focusMotor : !M.his.m1 ? 1 : !M.his.m2 ? 2 : focusMotor) : 0);
      if (!motor) return;
      d.lay(motor, shape);
      d.focus(`k${motor}`);
    });
  };
  const grabPlate = (e, n) => {
    if (!free) return;
    const m = M.his[`m${n}`];
    if (!m) return d.focus(`k${n}`);
    ctx.sound('hop', n + 4);
    return hand.follow(e, { shape: m, k: M.his[`k${n}`], from: n }, (q, moved, ev) => {
      const into = moved ? Number(hand.under(ev, 'data-sn-holder')) : 0;
      if (into) d.carry(n, into);
      else if (moved) d.lay(n, null);
      d.focus(`k${into || n}`);
    });
  };
  /** A motor's plate holder: empty (dashed), or the plate he laid, its ☐ a field he types. */
  const holder = (n) => {
    const m = M.his[`m${n}`];
    const k = M.his[`k${n}`];
    const name = `k${n}`;
    const away = M.drag?.from === n;
    return (
      <div className="sn-console__line" data-sn-motor={n}>
        <small>{n === 1 ? 'moteur des rideaux' : 'moteur de la toile'}</small>
        <span
          className={`sn-holder${m && !away ? ' is-full' : ''}${M.drag?.shape ? ' is-target' : ''}${focus === name ? ' is-focus' : ''}`}
          data-sn-holder={n}
          data-sn-holds={m ? (hasBox(m) ? `${m}:${k ?? ''}` : m) : ''}
          data-lab-drag
          onPointerDown={free ? (e) => grabPlate(e, n) : undefined}
        >
          {!m || away ? (
            <i>pose une plaque</i>
          ) : hasBox(m) ? (
            <>
              <Tex>{m === 'minus' ? 'x \\,-' : 'x \\,+'}</Tex>
              <span className={`mt-num${focus === name ? ' is-focus' : ''}`} data-sn-num={name}>
                {/* a tap on it (the holder's own pointerdown, not moved) puts it in focus: he types */}
                <b>{k == null ? NB : <Tex>{String(k)}</Tex>}</b>
              </span>
            </>
          ) : (
            <Tex>x</Tex>
          )}
        </span>
      </div>
    );
  };
  /**
   * THE WALL OF PHOTOS (`isolate`): k identical square photos and the title strip; the field of the area is ON the
   * photo he tapped (`M.photo`), every photo shows HIS area. A launch covers the wall with his photos one by one, then
   * the strip, and writes what they cover beside the area to cover.
   */
  const wallOf = () => {
    const [k, b, c] = M.nums;
    const a = M.his.a;
    const covered = run && !run.empty ? (run.live ? M.cover : 1) : 0;
    const lit = (i) => covered >= (i + 1) / (k + (b ? 1 : 0) + 0.5);
    const done = run && !run.live && !run.empty;
    const tile = Math.min(84, Math.floor((WALL_W - 36 - (k - 1) * 10) / k));
    const free = !M.running && !M.done;
    return (
      <div
        className={`sn-photos${done ? (run.ok ? ' is-ok' : ' is-off') : ''}`}
        style={{ left: left + FW + 26, top: TOP - 8, width: WALL_W, opacity: M.fade }}
        data-sn-card={eqTex(M.nums)}
        data-sn-wall={`${k},${b},${c}`}
      >
        <small className="sn-photos__head">le mur de photos</small>
        <div className="sn-photos__board">
          <div className="sn-photos__row">
            {Array.from({ length: k }, (_, i) => {
              const on = focus === 'a' && M.photo === i && free;
              return (
                <button
                  type="button"
                  key={i}
                  className={`sn-photo${lit(i) ? ' is-lit' : ''}${on ? ' is-focus' : ''}`}
                  style={{ width: tile, height: tile }}
                  data-sn-photo={i}
                  data-sn-shows={a ?? ''}
                  aria-label={`photo ${i + 1}`}
                  onPointerDown={() => (d.focus('a'), d.photo(i))}
                >
                  <svg viewBox="0 0 40 40" aria-hidden="true">
                    <circle cx="29" cy="11" r="5" className="sn-pic__sun" />
                    <path d="M3 37 L14 19 L22 29 L27 23 L37 37 Z" className="sn-pic__hill" />
                  </svg>
                  <span className={`mt-num${on ? ' is-focus' : ''}`} data-sn-num={i === M.photo ? 'a' : undefined}>
                    <b>{a == null ? <Tex>{'x^2'}</Tex> : <Tex>{String(a)}</Tex>}</b>
                  </span>
                  <i>m²</i>
                </button>
              );
            })}
          </div>
          {b ? (
            <div className={`sn-strip${lit(k) ? ' is-lit' : ''}`} data-sn-strip={b}>
              bandeau de titre{NB}: <Tex>{String(b)}</Tex>
              {NB}m²
            </div>
          ) : null}
        </div>
        <div className="sn-photos__sum">
          <small>à couvrir</small>
          <b>
            <Tex>{String(c)}</Tex>
            {NB}m²
          </b>
        </div>
        <div className="sn-photos__sum sn-photos__mine" data-sn-cover={done ? run.total : ''}>
          <small>tes photos couvrent</small>
          <b>{done ? <Tex>{coverTex(M.nums, run.a)}</Tex> : '?'}</b>
          {done ? <i>{NB}m²</i> : null}
        </div>
      </div>
    );
  };
  /** A line of the console: what a motor reads. */
  const motor = (n, name, f, value) => (
    <div className="sn-console__line" data-sn-motor={n}>
      <small>{name}</small>
      <b data-sn-plate={f ? linTex(f) : ''}>
        {f ? <Tex>{M.x === null ? linTex(f) : `${linTex(f)} = ${value}`}</Tex> : `${plain(value)}${NB}m`}
      </b>
    </div>
  );

  return (
    <div
      ref={root}
      className={`mt-root sn-root${M.running ? ' is-running' : ''}${run && !run.live ? (run.ok ? ' is-ok' : ' is-off') : ''}`}
      data-sn-goal={G?.kind ?? ''}
    >
      <div className="mt-canvas" ref={canvas} style={{ width: W, height: H, transform: `scale(${scale})` }}>
        <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} className="mt-svg" aria-hidden="true">
          <rect width={W} height={H} className="sn-wall" />
          <rect y={FLOOR} width={W} height={H - FLOOR} className="sn-floor" />
          <path d={`M0 ${FLOOR} H${W}`} className="sn-skirting" />
          {/* the room: wall lamps, the backs of the first row of seats at the far end */}
          {(kind === 'isolate' ? [] : wide ? [left + FW + CONSOLE + 46] : [left - 150, left + FW + CONSOLE + 60]).map(
            (x) => (
              <path key={x} d={`M${x} ${TOP + 20} h26 l-6 22 h-14 Z`} className="sn-lamp" />
            ),
          )}
          {Array.from({ length: wide ? 3 : 4 }, (_, i) => (
            <rect
              key={i}
              x={WW + 20 + i * seat[2]}
              y={FLOOR - seat[1]}
              width={seat[0]}
              height={seat[1]}
              rx="11"
              className="sn-seat"
            />
          ))}
          <g style={{ opacity: M.fade }} className="mt-fade">
            {/* the frame and what it holds */}
            <rect x={left - 8} y={TOP - 8} width={FW + 16} height={FH + 16} rx="8" className="sn-frame" />
            <rect x={left} y={TOP} width={FW} height={FH} className="sn-back" />
            {/* the canvas, rolled down from the top, as wide as the curtains leave */}
            <g
              data-sn-dims={whole ? `${A},${B}` : ''}
              data-sn-image={image ? (area < 0 ? 'turned' : 'on') : dark ? 'out' : 'idle'}
            >
              <rect x={CX - w / 2} y={TOP} width={w} height={h} className={`sn-canvas${image ? ' is-lit' : ''}`} />
              {image ? (
                <g transform={`translate(${CX} ${TOP + h / 2}) scale(${A < 0 ? -1 : 1} ${B < 0 ? -1 : 1})`}>
                  <circle cx={w * 0.24} cy={-h * 0.2} r={Math.min(w, h) * 0.12} className="sn-pic__sun" />
                  <path
                    d={`M${-w * 0.44} ${h * 0.4} L${-w * 0.16} ${-h * 0.14} L${w * 0.02} ${h * 0.16} L${w * 0.16} ${-h * 0.02} L${w * 0.44} ${h * 0.4} Z`}
                    className="sn-pic__hill"
                  />
                </g>
              ) : null}
            </g>
            {/* the two curtains */}
            <rect x={left} y={TOP} width={(FW - w) / 2} height={FH} className="sn-curtain" />
            <rect x={CX + w / 2} y={TOP} width={(FW - w) / 2} height={FH} className="sn-curtain" />
            {Array.from({ length: 6 }, (_, i) => {
              const side = i < 3 ? left + (((FW - w) / 2) * (i + 1)) / 4 : CX + w / 2 + (((FW - w) / 2) * (i - 2)) / 4;
              return <path key={i} d={`M${side} ${TOP} V${TOP + FH}`} className="sn-fold" />;
            })}
            <rect x={left - 14} y={TOP - 16} width={FW + 28} height="12" rx="6" className="sn-roller" />
            {dark ? (
              <text x={CX} y={TOP + FH / 2 + 8} textAnchor="middle" className="sn-out">
                pas d’image
              </text>
            ) : null}
            {/* the rulers of the frame, in metres */}
            <g className="sn-ruler">
              <path
                d={`M${CX - w / 2} ${TOP + FH + 20} H${CX + w / 2} m0 -6 v12 M${CX - w / 2} ${TOP + FH + 14} v12`}
              />
              <text x={CX} y={TOP + FH + 44} textAnchor="middle">
                {sq ? 'le côté' : symbolic ? 'la largeur' : `largeur${NB}: ${plain(A)}${NB}m`}
              </text>
            </g>
          </g>
          <g key={M.pull} className={M.pull ? 'mt-zero is-pulling' : 'mt-zero'}>
            <ZeroRider post mount="foot" x={wide ? 112 : Math.max(48, left - 78)} y={FLOOR} scale={zeroScale} />
          </g>
          <KidFigure
            cx={WW + (wide ? 246 : 226)}
            top={FLOOR - hostHigh}
            foot={FLOOR}
            skin="light"
            hair="brown"
            hairStyle="short"
            outfit="green"
            mood={M.met ? 'proud' : 'happy'}
            data-sn-host=""
          />
          {M.gems.map((g) => (
            <text key={g.id} x={CX} y={TOP + 60 - (1.4 - g.t) * 40} textAnchor="middle" className="mt-gem">
              ★
            </text>
          ))}
        </svg>

        {walled ? wallOf() : null}
        {/* —— THE CONSOLE: what each motor reads, and the area —— */}
        {walled ? null : (
          <div
            className="sn-console"
            style={{ left: left + FW + 26, top: TOP - 8, width: CONSOLE, opacity: M.fade }}
            data-sn-console
          >
            {G?.card || kind === 'plates' ? (
              <div className="sn-console__card" data-sn-card={cardTex(M.nums)}>
                <small>la carte du film</small>
                <b>
                  <Tex>{`\\text{aire} = ${cardTex(M.nums)}`}</Tex>
                </b>
              </div>
            ) : null}
            {target !== null ? (
              <div className="sn-console__card" data-sn-target={target}>
                <small>aire demandée</small>
                <b>{`${plain(target)}${NB}m²`}</b>
              </div>
            ) : null}
            {kind === 'plates' ? (
              <>
                {holder(1)}
                {holder(2)}
                <div className="sn-console__line sn-console__area" data-sn-mine={run?.poly ? polyTex(run.poly) : ''}>
                  <small>tes plaques donnent</small>
                  <b>{run?.poly ? <Tex>{polyTex(run.poly)}</Tex> : '?'}</b>
                </div>
              </>
            ) : hidden ? (
              <div className="sn-console__line">
                <small>les plaques des moteurs</small>
                <b>?</b>
              </div>
            ) : (
              <>
                {motor(1, symbolic ? 'moteur des rideaux' : 'largeur', f1, M.x ?? (whole ? A : '…'))}
                {motor(2, symbolic ? 'moteur de la toile' : 'hauteur', f2, whole ? B : '…')}
              </>
            )}
            {kind !== 'plates' ? (
              <div className={`sn-console__line sn-console__area${dark ? ' is-out' : ''}`}>
                <small>{symbolic && !sq ? 'produit' : 'aire'}</small>
                <b data-sn-area={M.lit && M.count === 1 && area !== null ? area : ''}>
                  {shownArea === null ? '?' : symbolic && !sq ? plain(shownArea) : `${plain(shownArea)}${NB}m²`}
                </b>
              </div>
            ) : null}
            {kind === 'zero' ? (
              <div className="sn-console__found" data-sn-found={M.found.join(',')}>
                {Array.from({ length: wanted }, (_, i) => i).map((i) => (
                  <span key={i} className={M.found.length > i ? 'is-on' : ''}>
                    {M.found.length > i ? `x = ${plain(M.found[i])}` : '?'}
                  </span>
                ))}
              </div>
            ) : null}
          </div>
        )}

        {/* —— THE TABLE of his tries —— */}
        <div className="mt-table sn-table" style={{ left: WW + 16, top: 6, width: PANEL - 8 }} data-sn-table>
          <div className="mt-table__head">
            {heads.map((t, i) => (
              <span key={t} className={i === heads.length - 1 ? 'mt-tint--blue' : undefined}>
                {t}
              </span>
            ))}
          </div>
          {M.rows.length ? (
            M.rows.map((r) => (
              <div key={r.id} className={`mt-table__row${r.off ? ' is-off' : ''}`} data-sn-row={r.cells.join(',')}>
                {r.cells.map((c, i) => (
                  <span key={i}>
                    <Tex>{String(c)}</Tex>
                  </span>
                ))}
              </div>
            ))
          ) : (
            <div className="mt-table__empty">Tes essais s’écriront ici.</div>
          )}
        </div>

        {/* —— his handles, on a bar at the bottom of the world —— */}
        {G && !M.done ? (
          <div className="mt-bar" style={{ left: WW / 2, top: 426 }} data-sn-bar={kind}>
            {kind === 'try' || kind === 'dark' ? (
              <>
                <span className="mt-bar__say">Les rideaux s’ouvrent de</span>
                {stepper('w', { label: 'm' })}
                <span className="mt-bar__say">la toile descend de</span>
                {stepper('h', { label: 'm' })}
              </>
            ) : kind === 'area' ? (
              <>
                <span className="mt-bar__say">L’image mesurera</span>
                {stepper('y', { label: 'm²', big: 10 })}
              </>
            ) : kind === 'zero' ? (
              <>
                <span className="mt-bar__say">Je règle la télécommande sur</span>
                <span className="mt-bar__say">
                  <Tex>x =</Tex>
                </span>
                {stepper('x')}
              </>
            ) : kind === 'count' ? (
              <>
                <span className="mt-bar__say">Nombre de réglages qui donnent cette aire</span>
                {stepper('n')}
              </>
            ) : kind === 'frame' ? (
              <>
                <span className="mt-bar__say">La solution positive est entre</span>
                {stepper('n')}
                <span className="mt-bar__say">
                  et <Tex>{String((M.his.n ?? 0) + 1)}</Tex>
                </span>
              </>
            ) : kind === 'isolate' ? (
              <>
                <span className="mt-bar__say">
                  L’aire d’une photo, <Tex>x^2</Tex>, s’écrit sur une photo du mur
                </span>
                <small className="mt-bar__keys">⌨ tape le nombre · ⌫ · ↑ ↓</small>
              </>
            ) : kind === 'solve' ? (
              <>
                <span className="mt-bar__say">
                  {sq ? `L’image mesure ${plain(target)}${NB}m² pour` : 'L’image s’éteint pour'} <Tex>x =</Tex>
                </span>
                {stepper('s1')}
                <span className="mt-bar__say">
                  ou <Tex>x =</Tex>
                </span>
                {stepper('s2')}
              </>
            ) : (
              <>
                <span className="mt-bar__say">Les plaques{NB}:</span>
                {SHAPES.map((shape) => (
                  <b
                    key={shape}
                    className="mt-chip sn-shape"
                    data-sn-shape={shape}
                    data-lab-drag
                    onPointerDown={(e) => grabShape(e, shape)}
                  >
                    <Tex>{shapeTex(shape, null)}</Tex>
                  </b>
                ))}
                <span className="mt-bar__say">glisse-les sur les moteurs</span>
                <small className="mt-bar__keys">← → ↑ ↓ ⌫</small>
                {hasBox(M.his[`m${focusMotor}`]) ? <small className="mt-bar__keys">⌨ tape le nombre</small> : null}
              </>
            )}
          </div>
        ) : null}
        {M.drag?.shape ? (
          <b className="mt-chip is-held fl-held" style={{ left: M.drag.x, top: M.drag.y }} data-fl-held>
            <Tex>{shapeTex(M.drag.shape, M.drag.k ?? null)}</Tex>
          </b>
        ) : null}
        {M.ask ? (
          <div
            className="mt-ask"
            style={{ left: 8, top: 8, width: wide ? sayWide : Math.max(sayWide, Math.min(262, left - 170)) }}
            data-sn-ask
          >
            <small>{spec.host}</small>
            <MathText>{M.ask}</MathText>
          </div>
        ) : null}
      </div>
    </div>
  );
}
// the limits of the handles are part of the drawing's contract (the frame is the widest screen he can set)
void RANGE;
