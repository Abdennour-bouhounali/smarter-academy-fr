/**
 * THE SCENE KIND `plot` — ITS DRAWING: the plan of a plot, on the big board of a shared garden, pale, across the
 * whole screen. The old plot is a square of side x; the new one is (x + a) wide and (cx + d) deep: its beds are the
 * products of the terms, each in its own tint — or, when a path takes width away, the part removed is hatched. While
 * x is not measured the plan says « x »; a launch unrolls THE TAPE along the old side, the plan is drawn again to
 * scale with its squares of one metre, and each bed shows how many squares it counts — beside what HE announced.
 * On the far right WHAT HE KEEPS: the table of his answers, equal or not. ZÉRO stands by the board, on foot; the host
 * (a person) stands under the table. Canvas: 478 units high; Zéro is one and a half times his size.
 */
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import KidFigure from '../../../components/KidFigure';
import MathText from '../../../components/MathText';
import { ZeroRider } from '../parts';
import { director } from './director';
import { boardTex, isSide } from './plot';

const Tex = ({ children }) => <MathText>{`$${children}$`}</MathText>;
const H = 478;
const PANEL = 300;
const FLOOR = 418;
const BOARD = { x: 244, y: 34, h: 372 }; // the board of the plan
const PAD = { left: 78, top: 46, right: 26, bottom: 18 }; // room for the lengths written along the sides
const NB = ' ';
const SQ = '²';

export default function PlotScene({ spec, ctx, bridge }) {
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
  const kind = G?.kind ?? 'sum';
  const run = M.run;
  const his = M.his;
  const focus = d.handles()[M.handle] ?? null;
  const WW = W - PANEL - 16; // the world's width
  const n = M.nums.length ? M.nums : [1, 1, 1, 3];
  const side = isSide(kind); // a square plot of side cx: [b, c, X]
  const pond = kind === 'pond';
  const b = side ? n[0] : 0;
  const [a, c, dd] =
    kind === 'check' ? [n[0], 1, n[1]] : pond ? [0, n[1], 0] : side ? [-n[0], n[1], n[0]] : [n[0], n[1], n[2]];
  // —— the plan, in metres: the old plot [0, wx] × [0, cx], the new one [0, wx + a] × [0, cx + d] ——
  const xv = M.xdraw;
  const cw = side ? c : 1;
  const wx = cw * xv; // the old plot's width
  const wide = wx + a;
  const deep = c * xv + dd;
  // the rectangle HE orders, beside a plot with a pond: (cx + p) wide, (cx − q) deep
  const hx = wx + 2.8;
  const hw = wx + (his.p ?? 0);
  const hd = Math.max(0.12, wx - (his.q ?? 0));
  const span = pond ? hx + wx + Math.max(his.p ?? 0, 4) : Math.max(wx, wide);
  const boardW = WW - BOARD.x - 10;
  const u = Math.min(
    (boardW - PAD.left - PAD.right) / span,
    // under a plot with a pond: the line of the two counts
    (BOARD.h - PAD.top - PAD.bottom - (pond ? 40 : 0)) / Math.max(c * xv, deep),
    kind === 'check' ? 40 : 54,
  );
  // a signboard stands on the left of the plan: the plot moves to the right
  const shift = kind === 'check' ? 100 : 0;
  const ox = shift + BOARD.x + PAD.left + (boardW - PAD.left - PAD.right - span * u) / 2;
  const oy = BOARD.y + PAD.top;
  const px = (t) => ox + t * u;
  const py = (t) => oy + t * u;
  const rect = (x0, y0, x1, y1) => ({ x: px(x0), y: py(y0), width: (x1 - x0) * u, height: (y1 - y0) * u });
  const scaled = M.measured !== null && Math.abs(xv - M.measured) < 1e-6;
  const counted = M.counted && run;
  const bed = (id) => run?.beds.find((q) => q.id === id) ?? null;
  const four = a > 0 && dd > 0 && kind !== 'bands';
  const cx2 = `${c === 1 ? '' : c}x${SQ}`;
  /** What a bed says: his expression while he sets it, the squares counted once the tape has spoken. */
  const tag = (id, expr, x0, y0, x1, y1) => {
    const q = counted ? bed(id) : null;
    return (
      <text
        key={id}
        x={px((x0 + x1) / 2)}
        y={py((y0 + y1) / 2) + 6}
        textAnchor="middle"
        className={`pl-tag${q ? (q.fits ? ' is-fit' : ' is-off') : ''}`}
        data-pl-bed={id}
        data-pl-count={q ? q.count : ''}
      >
        {q ? q.count : expr}
      </text>
    );
  };

  const stepper = (name, label) => (
    <span key={name} className={`mt-num${focus === name ? ' is-focus' : ''}`} data-pl-num={name}>
      <button type="button" aria-label="moins" onClick={() => (d.focus(name), d.setHis(name, his[name] - 1))}>
        −
      </button>
      <b onPointerDown={() => d.focus(name)}>
        <Tex>{String(his[name] ?? 0)}</Tex>
      </b>
      <button type="button" aria-label="plus" onClick={() => (d.focus(name), d.setHis(name, his[name] + 1))}>
        +
      </button>
      {label ? (
        <i>
          <Tex>{label}</Tex>
        </i>
      ) : null}
    </span>
  );
  /** The sign of a term. */
  const sign = (name) => (
    <span className={`pl-choice${focus === name ? ' is-focus' : ''}`} data-pl-num={name}>
      {[
        [0, '+', 'plus'],
        [1, '−', 'moins'],
      ].map(([value, glyph, label]) => (
        <button
          key={value}
          type="button"
          aria-label={label}
          aria-pressed={his[name] === value}
          className={his[name] === value ? 'is-on' : ''}
          data-pl-pick={value}
          onClick={() => (d.focus(name), d.setHis(name, value))}
        >
          {glyph}
        </button>
      ))}
    </span>
  );
  const say = (t) => <span className="mt-bar__say">{t}</span>;
  const math = (t) => (
    <span className="mt-bar__say">
      <Tex>{t}</Tex>
    </span>
  );
  const whole = bed('all');

  return (
    <div
      ref={root}
      className={`mt-root pl-root${M.running ? ' is-running' : ''}${run && !run.live ? (run.ok ? ' is-ok' : ' is-off') : ''}`}
      data-pl-goal={G?.kind ?? ''}
    >
      <div className="mt-canvas" style={{ width: W, height: H, transform: `scale(${scale})` }}>
        <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} className="mt-svg" aria-hidden="true">
          <defs>
            <pattern id="pl-hatch" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
              <rect width="9" height="9" className="pl-hatch__back" />
              <path d="M0 0 V9" className="pl-hatch__line" />
            </pattern>
          </defs>
          <rect width={W} height={H} className="pl-sky" />
          <rect y={FLOOR} width={W} height={H - FLOOR} className="pl-grass" />
          {/* the garden's hedge behind the board */}
          <path
            d={`M0 ${FLOOR} V${FLOOR - 46} ${Array.from({ length: Math.floor(W / 64) }, () => 'q16 -22 32 0 q16 22 32 0').join(' ')} H${W} V${FLOOR} Z`}
            className="pl-hedge"
          />
          <path d={`M0 ${FLOOR} H${W}`} className="pl-ground" />
          {/* the board of the plan, on its two posts */}
          <rect
            x={BOARD.x + 30}
            y={BOARD.y + BOARD.h}
            width="12"
            height={FLOOR - BOARD.y - BOARD.h}
            className="pl-post"
          />
          <rect
            x={BOARD.x + boardW - 42}
            y={BOARD.y + BOARD.h}
            width="12"
            height={FLOOR - BOARD.y - BOARD.h}
            className="pl-post"
          />
          <rect x={BOARD.x} y={BOARD.y} width={boardW} height={BOARD.h} rx="12" className="pl-board" />
          <g
            style={{ opacity: M.fade }}
            className="mt-fade"
            data-pl-plot
            data-pl-a={a}
            data-pl-c={c}
            data-pl-d={dd}
            data-pl-pond={pond ? b * b : ''}
            data-pl-w1={kind === 'check' ? n[2] : ''}
            data-pl-w0={kind === 'check' ? n[3] : ''}
            data-pl-x={M.measured ?? ''}
          >
            {/* what a path takes away: hatched, inside the old plot */}
            {a < 0 ? <rect {...rect(wide, 0, wx, c * xv)} fill="url(#pl-hatch)" /> : null}
            {dd < 0 ? <rect {...rect(0, deep, wx, c * xv)} fill="url(#pl-hatch)" /> : null}
            {/* the plot and its beds */}
            <rect {...rect(0, 0, wide, deep)} className="pl-plot" />
            {four ? (
              <>
                <rect {...rect(0, 0, xv, c * xv)} className="pl-bed pl-bed--a" />
                <rect {...rect(xv, 0, wide, c * xv)} className="pl-bed pl-bed--c" />
                <rect {...rect(0, c * xv, xv, deep)} className="pl-bed pl-bed--b" />
                <rect {...rect(xv, c * xv, wide, deep)} className="pl-bed pl-bed--d" />
              </>
            ) : null}
            {kind === 'bands' ? (
              <>
                <rect {...rect(0, 0, xv, deep)} className="pl-bed pl-bed--a" />
                <rect {...rect(xv, 0, wide, deep)} className="pl-bed pl-bed--c" />
              </>
            ) : null}
            {/* the squares of one metre, once x is measured */}
            {scaled
              ? [
                  ...Array.from({ length: Math.max(0, Math.round(wide) - 1) }, (_, i) => (
                    <path key={`v${i}`} d={`M${px(i + 1)} ${py(0)} V${py(deep)}`} className="pl-grid" />
                  )),
                  ...Array.from({ length: Math.max(0, Math.round(deep) - 1) }, (_, i) => (
                    <path key={`h${i}`} d={`M${px(0)} ${py(i + 1)} H${px(wide)}`} className="pl-grid" />
                  )),
                ]
              : null}
            {a < 0 || dd < 0 ? <rect {...rect(0, 0, wx, c * xv)} className="pl-old" /> : null}
            <rect {...rect(0, 0, wide, deep)} className="pl-edge" />
            {/* the pond in the corner of the plot, and the rectangle he orders beside it */}
            {pond ? (
              <>
                <rect {...rect(wx - Math.min(b, wx - 0.4), wx - Math.min(b, wx - 0.4), wx, wx)} className="pl-pond" />
                <text
                  x={px(wx - Math.min(b, wx - 0.4) / 2)}
                  y={py(wx - Math.min(b, wx - 0.4) / 2) + 6}
                  textAnchor="middle"
                  className="pl-len pl-len--pond"
                >
                  {`${b * b}${NB}m${SQ}`}
                </text>
                <rect {...rect(hx, 0, hx + hw, hd)} className="pl-order" data-pl-order />
                {scaled
                  ? [
                      ...Array.from({ length: Math.max(0, Math.round(hw) - 1) }, (_, i) => (
                        <path key={`ov${i}`} d={`M${px(hx + i + 1)} ${py(0)} V${py(hd)}`} className="pl-grid" />
                      )),
                      ...Array.from({ length: Math.max(0, Math.round(hd) - 1) }, (_, i) => (
                        <path key={`oh${i}`} d={`M${px(hx)} ${py(i + 1)} H${px(hx + hw)}`} className="pl-grid" />
                      )),
                    ]
                  : null}
                <text x={px(hx + hw / 2)} y={oy - 18} textAnchor="middle" className="pl-len pl-len--his">
                  {`${c === 1 ? '' : c}x + ${his.p ?? 0}`}
                </text>
                <text x={px(hx) - 10} y={py(Math.max(hd, 1) / 2) + 6} textAnchor="end" className="pl-len pl-len--his">
                  {`${c === 1 ? '' : c}x − ${his.q ?? 0}`}
                </text>
              </>
            ) : null}
            {/* the exchange, once it is understood: the corner the band given back does not cover */}
            {(kind === 'swap' || kind === 'swapx') && counted && run.ok ? (
              <>
                <rect {...rect(wide, wx, wx, wx + b)} className="pl-corner" data-pl-corner />
                <text x={px(wide + b / 2)} y={py(wx + b / 2) + 6} textAnchor="middle" className="pl-len">
                  {b * b}
                </text>
              </>
            ) : null}
            {four ? (
              <path d={`M${px(wx)} ${py(0)} V${py(deep)} M${px(0)} ${py(c * xv)} H${px(wide)}`} className="pl-cut" />
            ) : null}
            {kind === 'bands' ? <path d={`M${px(xv)} ${py(-0.25)} V${py(deep + 0.25)}`} className="pl-string" /> : null}
            {/* the lengths along the sides, in metres; the tape along the old side */}
            {M.measured !== null ? (
              <rect x={px(0)} y={oy - 12} width={xv * u} height="7" rx="3" className="pl-tape" />
            ) : null}
            <text
              x={a < 0 && scaled ? px(0) : px(xv / 2)}
              y={oy - 18}
              textAnchor={a < 0 && scaled ? 'start' : 'middle'}
              className="pl-len pl-len--x"
              data-pl-tape
            >
              {scaled ? `x = ${M.measured}${NB}m` : 'x'}
            </text>
            {/* a side cx: the other lengths x along the top */}
            {Array.from({ length: cw - 1 }, (_, i) => (
              <g key={`x${i}`}>
                <path d={`M${px((i + 1) * xv)} ${oy - 14} V${oy - 2}`} className="pl-cut" />
                <text x={px((i + 1.5) * xv)} y={oy - 18} textAnchor="middle" className="pl-len pl-len--x">
                  x
                </text>
              </g>
            ))}
            {a !== 0 ? (
              <text x={px(wx + a / 2)} y={oy - 18} textAnchor="middle" className="pl-len">
                {`${Math.abs(a)}${NB}m`}
              </text>
            ) : null}
            <text x={ox - 10} y={py((c * xv) / 2) + 6} textAnchor="end" className="pl-len pl-len--x">
              {`${c === 1 ? '' : c}x`}
            </text>
            {dd !== 0 ? (
              <text x={ox - 10} y={py(c * xv + dd / 2) + 6} textAnchor="end" className="pl-len">
                {`${Math.abs(dd)}${NB}m`}
              </text>
            ) : null}
            {/* what each bed says */}
            {kind === 'parts'
              ? [
                  tag('a', cx2, 0, 0, xv, c * xv),
                  tag('droite', `${his.c}x`, xv, 0, wide, c * xv),
                  tag('bas', `${his.b}x`, 0, c * xv, xv, deep),
                  tag('coin', `${his.k}`, xv, c * xv, wide, deep),
                ]
              : null}
            {kind === 'bands'
              ? [
                  tag('gauche', `${cx2} + ${his.l1}x`, 0, 0, xv, deep),
                  tag('droite', `${his.r1}x + ${his.r0}`, xv, 0, wide, deep),
                ]
              : null}
            {counted && whole && pond ? (
              <>
                <text x={px(wx + 1.4)} y={py(wx) + 34} textAnchor="middle" className="pl-eq">
                  {whole.fits ? '=' : '≠'}
                </text>
                <text
                  x={px(hx + hw / 2)}
                  y={py(wx) + 30}
                  textAnchor="middle"
                  className={`pl-tag pl-tag--all${whole.fits ? ' is-fit' : ' is-off'}`}
                  data-pl-bed="his"
                  data-pl-count={whole.mine}
                >
                  {`${whole.mine}${NB}carrés`}
                </text>
              </>
            ) : null}
            {counted && whole && kind !== 'parts' && kind !== 'bands' ? (
              <text
                x={px(wide / 2)}
                y={pond ? py(wx) + 30 : py(deep / 2) + 8}
                textAnchor="middle"
                className={`pl-tag pl-tag--all${whole.fits || pond ? ' is-fit' : ' is-off'}`}
                data-pl-bed="all"
                data-pl-count={whole.count}
              >
                {`${whole.count}${NB}carrés`}
              </text>
            ) : null}
          </g>
          <g key={M.pull} className={M.pull ? 'mt-zero is-pulling' : 'mt-zero'}>
            <ZeroRider post mount="foot" x={112} y={FLOOR} scale={1.5} />
          </g>
          <KidFigure
            cx={WW + 246}
            top={FLOOR - 172}
            foot={FLOOR}
            skin="light"
            hair="brown"
            hairStyle="short"
            outfit="green"
            mood={M.met ? 'proud' : 'happy'}
            data-pl-host=""
          />
          {M.gems.map((g) => (
            <text
              key={g.id}
              x={ox + (wide * u) / 2}
              y={oy + 60 - (1.4 - g.t) * 40}
              textAnchor="middle"
              className="mt-gem"
            >
              ★
            </text>
          ))}
        </svg>

        {/* —— THE TABLE of his answers —— */}
        <div className="mt-table pl-table" style={{ left: WW + 16, top: 6, width: PANEL - 8 }} data-pl-table>
          <div className="mt-table__head">
            <span className="mt-tint--blue">{kind === 'check' ? 'tes valeurs' : 'tes réponses'}</span>
          </div>
          {M.rows.length ? (
            M.rows.map((r) => (
              <div key={r.id} className={`mt-table__row${r.ok ? '' : ' is-off'}`} data-pl-row={r.ok ? 'ok' : 'off'}>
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
          <div className="mt-bar" style={{ left: WW / 2, top: 422 }} data-pl-bar={kind}>
            {kind === 'parts' ? (
              <>
                {say('Bande du bas')}
                {stepper('b', 'x')}
                {say('Bande de droite')}
                {stepper('c', 'x')}
                {say('Coin')}
                {stepper('k')}
              </>
            ) : kind === 'sum' ? (
              <>
                {say('Aire')}
                {math(`= ${c === 1 ? '' : c}x^2 +`)}
                {stepper('c1', 'x\\; +')}
                {stepper('c0')}
              </>
            ) : kind === 'bands' ? (
              <>
                {say('Gauche')}
                {math(`${c === 1 ? '' : c}x^2 +`)}
                {stepper('l1', 'x')}
                {say('Droite')}
                {stepper('r1', 'x\\; +')}
                {stepper('r0')}
              </>
            ) : kind === 'swap' ? (
              <>
                {say('Aire')}
                {math('= x^2 -')}
                {stepper('k')}
              </>
            ) : kind === 'swapx' ? (
              <>
                {say('Aire')}
                {math('=')}
                {stepper('m', 'x^2\\; -')}
                {stepper('k')}
              </>
            ) : pond ? (
              <>
                {say('Largeur')}
                {math(`${c === 1 ? '' : c}x +`)}
                {stepper('p')}
                {say('Profondeur')}
                {math(`${c === 1 ? '' : c}x -`)}
                {stepper('q')}
              </>
            ) : kind === 'signs' ? (
              <>
                {say('Aire')}
                {math('= x^2')}
                {sign('s1')}
                {stepper('n1', 'x')}
                {sign('s0')}
                {stepper('n0')}
              </>
            ) : (
              <>
                {math('x =')}
                {stepper('x')}
                {say('Parcelle')}
                {stepper('l')}
                {say('Panneau')}
                {stepper('r')}
              </>
            )}
          </div>
        ) : null}
        {kind === 'check' && G ? (
          <div className="pl-sign" style={{ left: BOARD.x + 22, top: BOARD.y + 26 }} data-pl-sign>
            <small>le panneau</small>
            <Tex>{boardTex(G, n)}</Tex>
          </div>
        ) : null}
        {M.ask ? (
          <div className="mt-ask" style={{ left: 8, top: 8, width: 212 }} data-pl-ask>
            <small>{spec.host}</small>
            <MathText>{M.ask}</MathText>
          </div>
        ) : null}
      </div>
    </div>
  );
}
