/**
 * THE SCENE KIND `trials` — ITS DRAWING: the maths club's stand at the school fair, pale, across the whole screen. On
 * the left THE EXPERIMENT (a die, a wheel, a coin) on its post and, under it, THE MACHINE that repeats it: its
 * counter of throws. Beside them, on an easel, THE BOARD, one of three views:
 *   the SHEET (`bounds`, `code`) — the random function with HIS numbers, the pieces of the experiment in a row, the
 *     numbers his formula can give laid under them by a launch, then ten cells the sheet fills;
 *   the CURVE (`point`, `settle`) — the frequency of the event against the number of throws: the points he got
 *     right and his point, or the curve of a long series drawn over HIS line;
 *   the BARS (`expect`, `judge`) — the count of every face against HIS line, and the band around the expected count.
 * On the far right WHAT HE KEEPS: the table of his answers. ZÉRO stands by the stand, on foot; the host (a person)
 * stands under the answers. Canvas: 478 units high.
 */
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import KidFigure from '../../../components/KidFigure';
import MathText from '../../../components/MathText';
import { ZeroRider } from '../parts';
import { FAR, LONG, NEAR, STEPS, countsOf, curveOf, drawsOf, eventName, hitsOf, wordOf } from './trials';
import { director } from './director';

const Tex = ({ children }) => <MathText>{`$${children}$`}</MathText>;
const H = 478;
const PANEL = 300;
const FLOOR = 418;
const X0 = 256; // where the stand starts
const R = 52; // the experiment's wheel
const NB = '\u00a0';
const rad = (deg) => (deg * Math.PI) / 180;
/** A whole number as the screen writes it: grouped by thousands. */
const nb = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '\u202f');
const PIPS = [0, 2, 4, 6, 8];
const VIEW = { bounds: 'sheet', code: 'sheet', point: 'curve', settle: 'curve', expect: 'bars', judge: 'bars' };
/** Is the part i of a wheel of n parts one of its k coloured parts? (they are spread around the wheel) */
const tinted = (X, i) => Math.floor(((i + 1) * X.k) / X.n) > Math.floor((i * X.k) / X.n);

/** The experiment: a die, a wheel of numbered or coloured equal parts, a coin. */
function Experiment({ X, cx, cy }) {
  const at = (deg, r) => [cx + r * Math.cos(rad(deg)), cy + r * Math.sin(rad(deg))];
  const angle = (i) => -90 + (i * 360) / X.n;
  const name = { die: 'le dé', spinner: 'la roue', wheel: 'la roue', coin: 'la pièce' }[X.look];
  return (
    <g data-tr-exp={X.look} data-tr-n={X.n} data-tr-k={X.k ?? ''} data-tr-c={X.c ?? ''}>
      {X.look === 'die' ? (
        <g>
          <rect x={cx - 38} y={cy - 46} width="76" height="76" rx="15" className="tr-die" />
          {PIPS.map((p) => (
            <circle
              key={p}
              cx={cx - 19 + (p % 3) * 19}
              cy={cy - 27 + Math.floor(p / 3) * 19}
              r="5.5"
              className="tr-pip"
            />
          ))}
          {Array.from({ length: X.n }, (_, i) => (
            <text
              key={i}
              x={cx + (i - (X.n - 1) / 2) * 17}
              y={cy + 52}
              textAnchor="middle"
              className="tr-digit tr-digit--small"
            >
              {i + 1}
            </text>
          ))}
        </g>
      ) : X.look === 'coin' ? (
        <g>
          <circle cx={cx} cy={cy} r={R - 6} className="tr-coin" />
          <circle cx={cx} cy={cy} r={R - 14} className="tr-coin__rim" />
          <text x={cx} y={cy + 7} textAnchor="middle" className="tr-coin__text">
            pile
          </text>
        </g>
      ) : (
        <g>
          <circle cx={cx} cy={cy} r={R + 5} className="tr-rim" />
          {Array.from({ length: X.n }, (_, i) => {
            const [x1, y1] = at(angle(i), R);
            const [x2, y2] = at(angle(i + 1), R);
            const [tx, ty] = at(angle(i + 0.5), R * 0.64);
            const on = X.look === 'wheel' && tinted(X, i);
            return (
              <g key={i}>
                <path
                  d={`M${cx} ${cy} L${x1} ${y1} A${R} ${R} 0 0 1 ${x2} ${y2} Z`}
                  className={`tr-part ${on ? `tr-fill--${X.c}` : 'tr-fill--blank'}`}
                />
                {X.look === 'spinner' ? (
                  <text x={tx} y={ty + 5} textAnchor="middle" className="tr-digit tr-digit--small">
                    {i + 1}
                  </text>
                ) : null}
              </g>
            );
          })}
          <circle cx={cx} cy={cy} r="7" className="tr-hub" />
          <path d={`M${cx - 9} ${cy - R - 15} h18 l-9 16 Z`} className="tr-pointer" />
        </g>
      )}
      <text x={cx} y={cy + R + 26} textAnchor="middle" className="tr-caption">
        {name}
      </text>
    </g>
  );
}

export default function TrialsScene({ spec, ctx, bridge }) {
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
  const kind = G?.kind ?? 'bounds';
  const view = VIEW[kind];
  const run = M.run;
  const his = M.his;
  const focus = d.handles()[M.handle] ?? null;
  const WW = W - PANEL - 16; // the world's width
  const [X, second, third] = M.nums;
  const F = M.frame;
  const mid = (X0 + WW - 8) / 2;
  const ex = X0 + 96;
  const bx = ex + R + 64;
  const bw = Math.max(WW - 22 - bx, 300);
  const key = JSON.stringify(M.nums);
  // —— the series of the question, computed once ——
  const series = useMemo(() => {
    if (!X) return {};
    if (kind === 'point') return { hits: hitsOf(X, second, third)[third], total: third };
    if (kind === 'settle') return { curve: curveOf(X, second), total: LONG };
    if (kind === 'expect') return { counts: countsOf(X, second, third), total: third };
    if (kind === 'judge') return { counts: second, total: second.reduce((t, v) => t + v, 0) };
    return {};
    // the question is its numbers
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [kind, key]);
  const event = X && (X.look === 'wheel' || X.look === 'coin') ? eventName(X) : '';
  const piece = X?.look === 'die' ? 'face' : 'part';
  const block = G?.tool === 'block';

  // ───────────────────────── the sheet ─────────────────────────
  const px = bx + 18;
  const iw = bw - 36;
  const v0 = kind === 'bounds' ? 0 : 1; // the first column of the strips
  const cwid = Math.min(34, (iw - 104) / 13);
  const colX = (v) => px + 104 + (v - v0) * cwid;
  const hisValues =
    kind === 'bounds'
      ? Array.from({ length: Math.max(0, his.hi - his.lo + 1) }, (_, i) => his.lo + i)
      : Array.from({ length: his.n ?? 0 }, (_, i) => i + 1);
  const shown = F?.strip ?? 0;
  const whole = Boolean(F) && shown >= hisValues.length; // his whole strip is laid
  const draws = F?.draws
    ? drawsOf(kind === 'bounds' ? his.lo : 1, kind === 'bounds' ? his.hi : his.n, 7 + M.idx + 10 * M.g)
    : [];
  const cellW = Math.min(38, (iw - 104) / 10);
  const fx = block
    ? kind === 'bounds'
      ? `nombre aléatoire entre ${his.lo} et ${his.hi}`
      : `nombre aléatoire entre 1 et ${his.n}`
    : kind === 'bounds'
      ? `=ALEA.ENTRE.BORNES(${his.lo};${his.hi})`
      : `=ALEA.ENTRE.BORNES(1;${his.n})`;

  // ───────────────────────── the charts ─────────────────────────
  const cl = bx + 62;
  const cr = bx + bw - 44;
  const ct = view === 'bars' ? 108 : 100;
  const cb = view === 'bars' ? 340 : 336;
  const yOf = (f) => cb - ((cb - ct) * f) / 100;
  const stepX = (n) => cl + ((STEPS.indexOf(n) + 0.5) * (cr - cl)) / STEPS.length;
  const longX = (t) => cl + ((cr - cl) * t) / LONG;
  const marks = M.rows.filter((r) => r.ok && r.mark).map((r) => r.mark);
  const upto = F?.upto ?? 0;
  const counts = series.counts ?? [];
  const expected = counts.length ? series.total / counts.length : 0;
  const top = expected * 1.7;
  const barY = (v) => cb - ((cb - ct) * Math.min(v, top)) / (top || 1);
  const slot = counts.length ? (cr - cl) / counts.length : 0;
  const barsOn = kind === 'judge' || Boolean(F?.bars);

  const stepper = (name) => (
    <span key={name} className={`mt-num${focus === name ? ' is-focus' : ''}`} data-tr-num={name}>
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
  const look = { skin: 'light', hair: 'black', hairStyle: 'short', outfit: 'teal', ...(spec.look ?? {}) };

  return (
    <div
      ref={root}
      className={`mt-root tr-root${M.running ? ' is-running' : ''}${run && !run.live ? (run.ok ? ' is-ok' : ' is-off') : ''}`}
      data-tr-goal={G?.kind ?? ''}
      data-tr-view={view}
    >
      <div className="mt-canvas" style={{ width: W, height: H, transform: `scale(${scale})` }}>
        <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} className="mt-svg" aria-hidden="true">
          <rect width={W} height={H} className="tr-wall" />
          <rect y={FLOOR} width={W} height={H - FLOOR} className="tr-floor" />
          {/* the fair: a garland of flags */}
          <path d={`M0 22 Q${WW / 2} 62 ${WW} 22`} className="tr-string" />
          {Array.from({ length: Math.floor(WW / 46) }, (_, i) => {
            const x = 20 + i * 46;
            const t = x / WW;
            const y = 22 + 80 * t * (1 - t);
            return <path key={i} d={`M${x - 9} ${y} h18 l-9 17 Z`} className={`tr-flag tr-flag--${i % 3}`} />;
          })}
          <path d={`M0 ${FLOOR} H${W}`} className="tr-skirting" />
          {/* the post of the experiment, the machine under it, the board on its easel */}
          <rect x={ex - 5} y={150} width="10" height={FLOOR - 150} className="tr-post" />
          <path d={`M${ex - 46} ${FLOOR} q46 -22 92 0 Z`} className="tr-foot" />
          <path
            d={`M${bx + 24} 392 L${bx + 6} ${FLOOR} M${bx + bw - 24} 392 L${bx + bw - 6} ${FLOOR}`}
            className="tr-leg"
          />
          <rect x={bx} y={70} width={bw} height={324} rx="8" className="tr-board" />
          <g style={{ opacity: M.fade }} className="mt-fade" data-tr-stand="">
            {X ? <Experiment X={X} cx={ex} cy={142} /> : null}
            {/* —— the machine: what it repeats, how many times —— */}
            {X ? (
              <g
                data-tr-counter=""
                data-tr-total={series.total ?? ''}
                data-tr-hits={series.hits ?? ''}
                transform={`translate(${ex} 304)`}
              >
                <rect x="-78" y="-34" width="156" height="78" rx="12" className="tr-machine" />
                {view === 'sheet' ? (
                  <>
                    <rect x="-24" y="-24" width="48" height="30" rx="4" className="tr-screen" />
                    <path d="M-34 10 h68 l-6 8 h-56 Z" className="tr-screen" />
                    <text y="36" textAnchor="middle" className="tr-machine__small">
                      {block ? 'le programme' : 'le tableur'}
                    </text>
                  </>
                ) : (
                  <>
                    <text y="-6" textAnchor="middle" className="tr-machine__big">
                      {nb(series.total)}
                    </text>
                    <text y="12" textAnchor="middle" className="tr-machine__small">
                      lancers
                    </text>
                    {kind === 'point' ? (
                      <text y="33" textAnchor="middle" className="tr-machine__hits">
                        {`${series.hits} fois «${NB}${event}${NB}»`}
                      </text>
                    ) : null}
                  </>
                )}
              </g>
            ) : null}

            {/* —— the sheet —— */}
            {X && view === 'sheet' ? (
              <g data-tr-sheet="">
                <rect
                  x={px}
                  y={84}
                  width={iw}
                  height={38}
                  rx={block ? 19 : 6}
                  className={block ? 'tr-block' : 'tr-fx'}
                />
                <text x={px + 16} y={109} className={block ? 'tr-block__text' : 'tr-fx__text'} data-tr-formula="">
                  {fx}
                </text>
                {kind === 'code' ? (
                  <text x={px + iw - 14} y={109} textAnchor="end" className={block ? 'tr-block__text' : 'tr-fx__text'}>
                    {`«${NB}${event}${NB}» jusqu’à ${his.k}`}
                  </text>
                ) : null}
                {/* the pieces of the experiment */}
                <text x={px} y={164} className="tr-label">
                  {X.look === 'die' ? 'le dé' : 'la roue'}
                </text>
                {Array.from({ length: X.n }, (_, i) => {
                  const v = i + 1;
                  const lone = whole && !hisValues.includes(v); // no number of his formula stands for it
                  return (
                    <g key={v} data-tr-piece={v} data-tr-state={lone ? 'lone' : ''}>
                      <rect
                        x={colX(v)}
                        y={144}
                        width={cwid - 4}
                        height={30}
                        rx="5"
                        className={`tr-cell ${kind === 'code' && v <= X.k ? `tr-fill--${X.c}` : 'tr-fill--blank'}${lone ? ' is-lone' : ''}`}
                      />
                      {kind === 'bounds' ? (
                        <text x={colX(v) + (cwid - 4) / 2} y={165} textAnchor="middle" className="tr-digit">
                          {v}
                        </text>
                      ) : null}
                    </g>
                  );
                })}
                {/* the numbers his formula can give */}
                <text x={px} y={212} className="tr-label">
                  ta formule
                </text>
                {hisValues.slice(0, shown).map((v, i) => {
                  const off = v < 1 || v > X.n;
                  const tint = kind === 'code' && i < (F?.tint ?? 0);
                  return (
                    <g key={v} data-tr-his={v} data-tr-state={off ? 'off' : 'in'} data-tr-tint={tint ? '1' : '0'}>
                      <rect
                        x={colX(v)}
                        y={192}
                        width={cwid - 4}
                        height={30}
                        rx="5"
                        className={`tr-cell tr-cell--his ${tint ? `tr-fill--${X.c}` : ''}${off ? ' is-off' : ''}`}
                      />
                      <text x={colX(v) + (cwid - 4) / 2} y={213} textAnchor="middle" className="tr-digit">
                        {v}
                      </text>
                    </g>
                  );
                })}
                {/* ten cells of the sheet */}
                <text x={px} y={284} className="tr-label">
                  la feuille
                </text>
                {Array.from({ length: 10 }, (_, i) => {
                  const on = i < (F?.draws ?? 0);
                  const v = draws[i];
                  return (
                    <g key={i} data-tr-draw={on ? v : ''}>
                      <rect
                        x={px + 104 + i * cellW}
                        y={262}
                        width={cellW}
                        height={34}
                        className={`tr-sheetcell${on && kind === 'code' && v <= his.k ? ` tr-fill--${X.c}` : ''}`}
                      />
                      {on ? (
                        <text x={px + 104 + (i + 0.5) * cellW} y={285} textAnchor="middle" className="tr-digit">
                          {v}
                        </text>
                      ) : null}
                    </g>
                  );
                })}
                <text x={px + 104} y={322} className="tr-note">
                  {F?.draws ? 'Chaque recalcul tire dix nouveaux nombres.' : 'Dix cellules attendent la formule.'}
                </text>
              </g>
            ) : null}

            {/* —— the curve of the frequency —— */}
            {X && view === 'curve' ? (
              <g data-tr-chart="curve">
                {[0, 25, 50, 75, 100].map((f) => (
                  <g key={f}>
                    <path d={`M${cl} ${yOf(f)} H${cr}`} className={f ? 'tr-grid' : 'tr-axis'} />
                    <text x={cl - 8} y={yOf(f) + 4} textAnchor="end" className="tr-tick">
                      {`${f}${NB}%`}
                    </text>
                  </g>
                ))}
                <path d={`M${cl} ${ct} V${cb}`} className="tr-axis" />
                <text x={cl - 44} y={ct - 12} className="tr-label">
                  {`fréquence de «${NB}${event}${NB}»`}
                </text>
                <text x={(cl + cr) / 2} y={cb + 40} textAnchor="middle" className="tr-label">
                  nombre de lancers
                </text>
                {kind === 'point' ? (
                  <>
                    {STEPS.map((n) => (
                      <text key={n} x={stepX(n)} y={cb + 18} textAnchor="middle" className="tr-tick">
                        {nb(n)}
                      </text>
                    ))}
                    <path d={`M${stepX(third)} ${ct} V${cb}`} className="tr-guide" />
                    {marks.length > 1 ? (
                      <polyline points={marks.map((m) => `${stepX(m.n)},${yOf(m.f)}`).join(' ')} className="tr-curve" />
                    ) : null}
                    {marks.map((m) => (
                      <g key={m.n} data-tr-dot="ok" data-tr-n={m.n} data-tr-f={m.f}>
                        <circle cx={stepX(m.n)} cy={yOf(m.f)} r="6" className="tr-dot" />
                        <text x={stepX(m.n)} y={yOf(m.f) - 11} textAnchor="middle" className="tr-tick tr-tick--strong">
                          {`${m.f}${NB}%`}
                        </text>
                      </g>
                    ))}
                    {marks.some((m) => m.n === third) ? null : (
                      <g data-tr-dot="his" data-tr-n={third} data-tr-f={his.f}>
                        <circle
                          cx={stepX(third)}
                          cy={yOf(his.f ?? 0)}
                          r="7"
                          className={`tr-dot tr-dot--his${F?.dot ? ' is-set' : ''}`}
                        />
                        <text x={stepX(third) + 12} y={yOf(his.f ?? 0) + 4} className="tr-tick tr-tick--his">
                          {`${his.f ?? 0}${NB}%`}
                        </text>
                      </g>
                    )}
                  </>
                ) : (
                  <>
                    {[0, 250, 500, 750, 1000].map((t) => (
                      <text key={t} x={longX(t)} y={cb + 18} textAnchor="middle" className="tr-tick">
                        {nb(t)}
                      </text>
                    ))}
                    {upto ? (
                      <polyline
                        points={series.curve
                          .filter(([t]) => t <= upto)
                          .map(([t, f]) => `${longX(t)},${yOf(f)}`)
                          .join(' ')}
                        className="tr-curve"
                        data-tr-curve=""
                        data-tr-upto={upto}
                      />
                    ) : null}
                    <g data-tr-line="" data-tr-v={his.f}>
                      <path d={`M${cl} ${yOf(his.f ?? 0)} H${cr}`} className="tr-his" />
                      <text x={cr + 4} y={yOf(his.f ?? 0) + 4} className="tr-tick tr-tick--his">
                        {`${his.f ?? 0}${NB}%`}
                      </text>
                    </g>
                  </>
                )}
              </g>
            ) : null}

            {/* —— the bars of the counts —— */}
            {X && view === 'bars' ? (
              <g data-tr-chart="bars">
                <path d={`M${cl} ${ct} V${cb} H${cr}`} className="tr-axis" />
                <text x={cl - 44} y={ct - 14} className="tr-label">
                  {`effectif de chaque ${piece}`}
                </text>
                {F?.band ? (
                  <rect
                    x={cl}
                    y={barY(expected * (1 + NEAR))}
                    width={cr - cl}
                    height={barY(expected * (1 - NEAR)) - barY(expected * (1 + NEAR))}
                    className="tr-band"
                    data-tr-band=""
                  />
                ) : null}
                {counts.map((c, i) => {
                  const far = Boolean(F?.band) && Math.abs(c - expected) >= FAR * expected;
                  const w = Math.min(46, slot * 0.6);
                  const x = cl + (i + 0.5) * slot - w / 2;
                  return (
                    <g key={i} data-tr-bar={i + 1} data-tr-count={barsOn ? c : ''} data-tr-state={far ? 'far' : ''}>
                      {barsOn ? (
                        <>
                          <rect
                            x={x}
                            y={barY(c)}
                            width={w}
                            height={cb - barY(c)}
                            className={`tr-bar${far ? ' is-far' : ''}`}
                          />
                          <text x={x + w / 2} y={barY(c) - 6} textAnchor="middle" className="tr-tick tr-tick--strong">
                            {c}
                          </text>
                        </>
                      ) : (
                        <rect x={x} y={cb - 6} width={w} height="6" className="tr-bar tr-bar--idle" />
                      )}
                      <text x={x + w / 2} y={cb + 19} textAnchor="middle" className="tr-digit tr-digit--small">
                        {i + 1}
                      </text>
                    </g>
                  );
                })}
                <g data-tr-line="" data-tr-v={his.e}>
                  <path d={`M${cl} ${barY(his.e ?? 0)} H${cr}`} className="tr-his" />
                  <text x={cr + 4} y={barY(his.e ?? 0) + 4} className="tr-tick tr-tick--his">
                    {(his.e ?? 0) > top ? `${his.e} ▲` : (his.e ?? 0)}
                  </text>
                </g>
              </g>
            ) : null}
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
            data-tr-host=""
          />
          <g transform={`translate(${WW + 128} 0)`}>
            <rect x="-3" y="236" width="6" height={FLOOR - 236} className="tr-post" />
            <path d="M3 240 h44 l-12 14 l12 14 h-44 Z" className="tr-pennant" />
          </g>
          {M.gems.map((g) => (
            <text key={g.id} x={mid} y={60 - (1.4 - g.t) * 30} textAnchor="middle" className="mt-gem">
              ★
            </text>
          ))}
        </svg>

        {/* —— THE TABLE of his answers —— */}
        <div className="mt-table tr-table" style={{ left: WW + 16, top: 6, width: PANEL - 8 }} data-tr-table>
          <div className="mt-table__head">
            <span className="mt-tint--blue">tes réponses</span>
          </div>
          {M.rows.length ? (
            M.rows.map((r) => (
              <div key={r.id} className={`mt-table__row${r.ok ? '' : ' is-off'}`} data-tr-row={r.ok ? 'ok' : 'off'}>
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
          <div className="mt-bar" style={{ left: WW / 2, top: 422 }} data-tr-handles={kind}>
            {kind === 'bounds' ? (
              <>
                {say(block ? 'nombre aléatoire entre' : 'Du nombre')}
                {stepper('lo')}
                {say(block ? 'et' : 'au nombre')}
                {stepper('hi')}
              </>
            ) : null}
            {kind === 'code' ? (
              <>
                {say('Nombres de 1 à')}
                {stepper('n')}
                {say(`«${NB}${event}${NB}» jusqu’à`)}
                {stepper('k')}
              </>
            ) : null}
            {view === 'curve' ? (
              <>
                {say('Fréquence')}
                {stepper('f')}
                {say('%')}
              </>
            ) : null}
            {view === 'bars' ? (
              <>
                {say(`Par ${piece}`)}
                {stepper('e')}
                {say('fois')}
              </>
            ) : null}
            {kind === 'judge' ? (
              <span className={`tr-choice${focus === 'w' ? ' is-focus' : ''}`} data-tr-num="w">
                {[1, 0].map((w) => (
                  <button
                    key={w}
                    type="button"
                    aria-pressed={his.w === w}
                    className={his.w === w ? 'is-on' : ''}
                    data-tr-pick={w}
                    onClick={() => (d.focus('w'), d.setHis('w', w))}
                  >
                    {wordOf(w)}
                  </button>
                ))}
              </span>
            ) : null}
          </div>
        ) : null}
        {M.ask ? (
          <div className="mt-ask" style={{ left: 8, top: 8, width: 212 }} data-tr-ask>
            <small>{spec.host}</small>
            <MathText>{M.ask}</MathText>
          </div>
        ) : null}
      </div>
    </div>
  );
}
