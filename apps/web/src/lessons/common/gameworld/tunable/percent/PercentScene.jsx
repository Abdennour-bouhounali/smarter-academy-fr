/**
 * THE SCENE KIND `percent` — ITS DRAWING: a print workshop, pale, across the whole screen. On the wall, left of the
 * machine, THE POSTER HE FEEDS (its ruler under it, in cm); in the middle THE MACHINE, its screen showing what it does
 * (« + 20 % », or its multiplier « × 1,35 » when its label is lost); right of it THE PRINT that comes out, growing or
 * shrinking from the width fed to the width printed, its ruler counting. A test lays HIS number over the print, as a
 * dashed frame. When he ANNOUNCES the width that comes out (`result`), HIS OUTLINE hangs right of the machine before
 * the print, its right edge on THE WALL'S RULER: he pulls that edge (or presses on the ruler), ← → move it by 1 cm,
 * digits type it; the machine prints the real poster over it. On the right WHAT HE KEEPS: the table of his prints. ZÉRO stands by the machine, on foot — he is
 * indoors; the printer (a person) stands under the table, by the rolls of paper.
 * Canvas: 478 units high, as wide as the scene's element at that scale.
 */
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import KidFigure from '../../../components/KidFigure';
import MathText from '../../../components/MathText';
import { frTex } from '../../numberGallery/rules';
import { handOf } from '../hand';
import { ZeroRider } from '../parts';
import { director } from './director';
import { coefOf, coefTex, labelTex, WALL, widthAt } from './percent';

const Tex = ({ children }) => <MathText>{`$${children}$`}</MathText>;
const H = 478;
const PANEL = 300;
const FLOOR = 418;
const TOP = 134; // the top edge of the posters
const NB = ' ';
/** A number written on a thing of the world (a ruler, a screen): plain text, a decimal comma. */
const plain = (v) => String(v).replace('.', ',');

/** A poster `w` wide hung with its top-left corner at (x, TOP): a pale landscape that scales with it. */
function Poster({ x, w, cls = '' }) {
  const h = w * 0.62;
  return (
    <g transform={`translate(${x} ${TOP})`} className={`pc-poster ${cls}`}>
      <rect width={w} height={h} rx={Math.min(8, w / 12)} className="pc-poster__paper" />
      <circle cx={w * 0.74} cy={h * 0.3} r={w * 0.09} className="pc-poster__sun" />
      <path
        d={`M${w * 0.06} ${h * 0.88} L${w * 0.34} ${h * 0.36} L${w * 0.52} ${h * 0.66} L${w * 0.66} ${h * 0.48} L${w * 0.94} ${h * 0.88} Z`}
        className="pc-poster__hill"
      />
    </g>
  );
}
/**
 * THE WALL'S RULER, over the place where the print comes out: 0 at the machine's edge `x0`, a tick every 10 cm
 * (`data-pc-tick`), a number every 20 cm. A press on it moves the edge of his outline there.
 */
function WallRuler({ x0, px, onPress }) {
  const y = TOP - 10;
  const ticks = Array.from({ length: WALL / 10 + 1 }, (_, i) => i * 10);
  return (
    <g className="pc-wallruler" onPointerDown={onPress} data-pc-wallruler="">
      <rect x={x0 - 6} y={y - 24} width={WALL * px + 12} height={34} className="pc-wallruler__band" />
      <path d={`M${x0} ${y} H${x0 + WALL * px}`} />
      {ticks.map((v) => (
        <g key={v} data-pc-tick={v}>
          <path d={`M${x0 + v * px} ${y} v${v % 20 ? 5 : 9}`} />
          {v % 20 ? null : (
            <text x={x0 + v * px} y={y - 5} textAnchor="middle">
              {v}
            </text>
          )}
        </g>
      ))}
    </g>
  );
}

/** The ruler under a poster: its width, in cm. */
function Ruler({ x, w, y, label, attr }) {
  return (
    <g className="pc-ruler">
      <path d={`M${x} ${y - 6} v12 M${x + w} ${y - 6} v12 M${x} ${y} H${x + w}`} />
      <text x={x + w / 2} y={y + 22} textAnchor="middle" {...attr}>
        {label}
      </text>
    </g>
  );
}

export default function PercentScene({ spec, ctx, bridge }) {
  const [, setTick] = useState(0);
  const ref = useRef(null);
  if (!ref.current) ref.current = director(spec, ctx, () => setTick((n) => n + 1));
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
  const G = M.goal;
  const kind = G?.kind ?? 'try';
  const run = M.run;
  const focus = d.handles()[M.handle] ?? null;
  const WW = W - PANEL - 16; // the world's width
  const CX = Math.round(WW / 2);
  const GAP = 112; // from the machine's middle to a poster's near edge
  // screen units per cm: the widest print the wall holds reaches the end of the world
  const px = Math.min(1.9, (CX - GAP - 20) / WALL);
  // —— what is fed, what comes out ——
  const waiting =
    kind === 'try'
      ? M.his.x
      : kind === 'coef'
        ? G?.pool
          ? M.nums[1]
          : (G?.at ?? 60)
        : kind === 'result'
          ? M.nums[1]
          : 100;
  const fed = run?.x ?? waiting ?? 100;
  // the poster drawn: the machine's print, or HIS width when it refuses a wrong announcement (`drawnOf`)
  const out = run ? fed + ((run.drawn ?? run.y) - fed) * M.at : null;
  const shown = run ? plain(run.live ? Math.round(out) : run.y) : null;
  const screen = kind === 'label' ? `× ${plain(coefOf(M.t) / 100)}` : `${M.t > 0 ? '+' : '−'} ${Math.abs(M.t)} %`;
  const announce = kind === 'result';
  const hisW = run?.part && !run.live && !announce ? run.part.his : null;
  const mine = kind === 'coef' ? 'ta multiplication' : 'avec ton annonce';
  // —— HIS OUTLINE (`result`): its right edge on the wall's ruler, pulled by his hand ——
  const x0 = CX + GAP;
  const hand = handOf(canvas, M, () => setTick((n) => n + 1), W);
  const free = () => announce && !M.running && !M.done;
  const pullEdge = (e) => {
    if (!free()) return;
    ctx.sound('hop', 3);
    d.focus('y');
    const to = (q) => d.setHis('y', widthAt(q.x - x0, px));
    to(hand.toScene(e));
    hand.follow(e, { edge: true }, () => {}, to);
  };
  const hisY = announce ? (M.his.y ?? 0) : 0;
  const missed = announce && run && !run.live && !run.ok;

  const stepper = (name, { label, big, tex }) => (
    <span key={name} className={`mt-num${focus === name ? ' is-focus' : ''}`} data-pc-num={name}>
      {big ? (
        <button type="button" aria-label="moins dix" onClick={() => (d.focus(name), d.setHis(name, M.his[name] - big))}>
          −−
        </button>
      ) : null}
      <button
        type="button"
        aria-label="moins"
        onClick={() => (d.focus(name), d.setHis(name, M.his[name] - (name === 'x' ? 10 : 1)))}
      >
        −
      </button>
      <b onPointerDown={() => d.focus(name)}>
        <Tex>{tex ? tex(M.his[name] ?? 0) : frTex(M.his[name] ?? 0)}</Tex>
      </b>
      <button
        type="button"
        aria-label="plus"
        onClick={() => (d.focus(name), d.setHis(name, M.his[name] + (name === 'x' ? 10 : 1)))}
      >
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

  return (
    <div
      ref={root}
      className={`mt-root pc-root${M.running ? ' is-running' : ''}${run && !run.live ? (run.ok ? ' is-ok' : ' is-off') : ''}`}
      data-pc-goal={G?.kind ?? ''}
    >
      <div ref={canvas} className="mt-canvas" style={{ width: W, height: H, transform: `scale(${scale})` }}>
        <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} className="mt-svg" aria-hidden="true">
          <rect width={W} height={H} className="pc-wall" />
          <rect y={FLOOR} width={W} height={H - FLOOR} className="pc-floor" />
          <path d={`M0 ${FLOOR} H${W}`} className="pc-skirting" />
          {/* the workshop: a rail under the ceiling, rolls of paper on the floor at the far end */}
          <path d={`M0 ${TOP - 26} H${W}`} className="pc-rail" />
          {Array.from({ length: 4 }, (_, i) => (
            <rect key={i} x={WW + 26 + i * 34} y={FLOOR - 64} width="24" height="64" rx="12" className="pc-roll" />
          ))}
          <g style={{ opacity: M.fade }} className="mt-fade">
            {/* the poster he feeds */}
            <Poster x={CX - GAP - fed * px} w={fed * px} />
            <Ruler x={CX - GAP - fed * px} w={fed * px} y={TOP + fed * px * 0.62 + 16} label={`${plain(fed)}${NB}cm`} />
            {/* the wall's ruler (`result`): where the poster that will come out is measured */}
            {announce ? <WallRuler x0={x0} px={px} onPress={pullEdge} /> : null}
            {/* the print */}
            {out != null && announce ? (
              <g data-pc-out={run.live || !run.ok ? '' : run.y} data-pc-print={run.live ? '' : run.drawn}>
                <Poster x={x0} w={out * px} cls="pc-poster--print pc-poster--over" />
              </g>
            ) : out != null ? (
              <>
                <Poster x={CX + GAP} w={out * px} cls="pc-poster--print" />
                <Ruler
                  x={CX + GAP}
                  w={out * px}
                  y={TOP + out * px * 0.62 + 16}
                  label={`${shown}${NB}cm`}
                  attr={{ 'data-pc-out': run.live ? '' : run.y, className: 'pc-ruler__out' }}
                />
              </>
            ) : announce ? null : (
              <text x={CX + GAP + 40} y={TOP + 56} className="pc-wait">
                ?
              </text>
            )}
            {/* HIS OUTLINE of the poster that will come out (`result`), over the machine's print */}
            {announce ? (
              <g
                className={`pc-mine${missed ? ' is-missed' : ''}`}
                data-pc-mine={hisY}
                {...(missed ? { 'data-pc-his': hisY } : {})}
              >
                <rect x={x0} y={TOP} width={hisY * px} height={hisY * px * 0.62} rx="6" />
                <text x={x0} y={TOP + Math.max(hisY, out ?? 0) * px * 0.62 + 24}>
                  {missed ? `ton annonce${NB}: ${plain(hisY)}${NB}cm` : `${plain(hisY)}${NB}cm`}
                </text>
              </g>
            ) : null}
            {/* the edge of his outline: the handle, over the print so that it can be taken again */}
            {announce && !M.done ? (
              <g
                className={`pc-edge${M.drag?.edge ? ' is-held' : ''}${free() ? '' : ' is-off'}`}
                transform={`translate(${x0 + hisY * px} ${TOP})`}
                onPointerDown={pullEdge}
                data-pc-edge={hisY}
                {...(M.drag?.edge ? { 'data-fl-held': '' } : {})}
              >
                <rect x="-14" y="-6" width="28" height={hisY * px * 0.62 + 12} className="pc-edge__hit" />
                <path d={`M0 0 V${hisY * px * 0.62}`} />
                <circle cy={(hisY * px * 0.62) / 2} r="12" />
                <text y={(hisY * px * 0.62) / 2 + 5} textAnchor="middle">
                  ↔
                </text>
              </g>
            ) : null}
            {hisW != null ? (
              <g className="pc-his" data-pc-his={hisW}>
                <rect x={CX + GAP} y={TOP} width={hisW * px} height={hisW * px * 0.62} rx="6" />
                <text x={CX + GAP} y={TOP + Math.max(hisW, run.y) * px * 0.62 + 66}>
                  {`${mine}${NB}: ${plain(hisW)}${NB}cm`}
                </text>
              </g>
            ) : null}
            {/* the machine */}
            <g transform={`translate(${CX} ${FLOOR}) scale(1.35)`} className="pc-machine">
              <g className={missed ? 'pc-machine__refuse' : undefined} data-pc-refused={missed ? '' : undefined}>
                <rect x="-62" y="-150" width="124" height="150" rx="12" className="pc-machine__body" />
                <rect x="-70" y="-176" width="140" height="30" rx="8" className="pc-machine__top" />
                <rect x="-50" y="-132" width="100" height="44" rx="8" className="pc-machine__screen" />
                <text
                  y="-102"
                  textAnchor="middle"
                  className="pc-machine__label"
                  data-pc-label={kind === 'label' ? 'coef' : 'percent'}
                >
                  {screen}
                </text>
                <path d="M-44 -66 H44 M-44 -48 H44" className="pc-machine__slot" />
                <circle
                  cx="38"
                  cy="-22"
                  r="7"
                  className={`pc-machine__lamp${M.running ? ' is-on' : ''}${missed ? ' is-refused' : ''}`}
                />
              </g>
            </g>
          </g>
          <g key={M.pull} className={M.pull ? 'mt-zero is-pulling' : 'mt-zero'}>
            <ZeroRider post mount="foot" x={CX - 150} y={FLOOR} scale={0.95} />
          </g>
          <KidFigure
            cx={WW + 216}
            top={FLOOR - 112}
            foot={FLOOR}
            skin="brown"
            hair="black"
            hairStyle="curly"
            outfit="orange"
            mood={M.met ? 'proud' : 'happy'}
            data-pc-host=""
          />
          {M.gems.map((g) => (
            <text key={g.id} x={CX} y={FLOOR - 250 - (1.4 - g.t) * 40} textAnchor="middle" className="mt-gem">
              ★
            </text>
          ))}
        </svg>

        {/* —— THE TABLE of his prints —— */}
        <div className="mt-table" style={{ left: WW + 16, top: 6, width: PANEL - 8 }} data-pc-table>
          <div className="mt-table__head">
            <span>départ (cm)</span>
            <span className="mt-tint--blue">imprimée (cm)</span>
          </div>
          {M.rows.length ? (
            M.rows.map((r) => (
              <div
                key={r.x}
                className={`mt-table__row${run && !run.live && r.x === run.x ? ' is-fresh' : ''}`}
                data-pc-row={r.x}
              >
                <span>
                  <Tex>{frTex(r.x)}</Tex>
                </span>
                <span data-pc-y={r.y}>
                  <Tex>{frTex(r.y)}</Tex>
                </span>
              </div>
            ))
          ) : (
            <div className="mt-table__empty">Tes impressions s’écriront ici.</div>
          )}
        </div>

        {/* —— his handles, on a bar at the bottom of the world —— */}
        {G && !M.done ? (
          <div className="mt-bar" style={{ left: WW / 2, top: 426 }} data-pc-bar={kind}>
            {kind === 'try' ? (
              <>
                <span className="mt-bar__say">Je glisse une affiche de</span>
                {stepper('x', { label: 'cm' })}
              </>
            ) : kind === 'coef' ? (
              <>
                <span className="mt-bar__say">
                  <Tex>{labelTex(M.t)}</Tex>
                  {NB}: la machine multiplie la largeur par
                </span>
                {stepper('c', { big: 10, tex: (c) => coefTex(c) })}
              </>
            ) : kind === 'result' ? (
              <>
                <span className="mt-bar__say">
                  L’affiche de <Tex>{frTex(M.nums[1] ?? 0)}</Tex>
                  {NB}cm sortira à
                </span>
                {stepper('y', { label: 'cm', big: 10 })}
                <span className="mt-bar__say pc-bar__hint">← → ou tire le bord ↔</span>
              </>
            ) : (
              <>
                <span className="mt-bar__say">La largeur</span>
                <span className={`mt-choice${focus === 'dir' ? ' is-focus' : ''}`} data-pc-choice="dir">
                  {['augmente', 'diminue'].map((label, i) => (
                    <button
                      key={label}
                      type="button"
                      className={`mt-pick${M.his.dir === i + 1 ? ' is-on' : ''}`}
                      data-pc-dir={i + 1}
                      onClick={() => (d.focus('dir'), d.setHis('dir', i + 1))}
                    >
                      {label}
                    </button>
                  ))}
                </span>
                <span className="mt-bar__say">de</span>
                {stepper('t', { label: '%', big: 10 })}
              </>
            )}
          </div>
        ) : null}
        {M.ask ? (
          <div className="mt-ask" style={{ left: 8, top: 8, width: 262 }} data-pc-ask>
            <small>{spec.host}</small>
            <MathText>{M.ask}</MathText>
          </div>
        ) : null}
      </div>
    </div>
  );
}
