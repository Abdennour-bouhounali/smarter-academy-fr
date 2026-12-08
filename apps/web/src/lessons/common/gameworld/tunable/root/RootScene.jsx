/**
 * THE SCENE KIND `root` — ITS DRAWING: the workshop of the science club (the lab of the kinds `lens` and `sci`: the
 * same wall, the same floor, the same host), across the whole screen. On the wall THE PLAN: the square panel and its
 * area, or the mast and its guy-wire, and beside it the lines of the calculation, written with HIS numbers. On the
 * long table A RULER THAT ZOOMS: when a launch is played it shows the marks around the root, a pin lands where the
 * root is and another where HIS number is. Beside it A CALCULATOR that shows the root — in a triangle, the root of
 * HIS square. On the far right WHAT HE KEEPS: the table of his answers. ZÉRO stands in the room, on foot.
 * Canvas: 478 units high. It borrows the shell of the kind `meter` (`.mt-…`), the small parts of `solid`
 * (`.so-tag`, `.so-choice`), the board of `convert` and the ruler of `sci`.
 */
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import KidFigure from '../../../components/KidFigure';
import MathText from '../../../components/MathText';
import { ZeroRider } from '../parts';
import { director } from '../rate/director';
import * as RULES from './root';

const { MODES, calcOf, decText, hisOf, linesOf, radOf, spotOf, startTex, windowOf } = RULES;
const Tex = ({ children }) => <MathText>{`$${children}$`}</MathText>;
const H = 478;
const PANEL = 300;
const GY = 404; // the floor
const TY = 336; // the table's top
const RY = 308; // the ruler's top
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

/** A − or + button: one step at a press, then it repeats while it is held. */
function Hold({ label, onStep, children }) {
  const timers = useRef({ wait: null, loop: null });
  const step = useRef(onStep);
  step.current = onStep;
  const stop = () => {
    clearTimeout(timers.current.wait);
    clearInterval(timers.current.loop);
  };
  useEffect(() => stop, []);
  return (
    <button
      type="button"
      aria-label={label}
      onPointerDown={() => {
        stop();
        step.current();
        timers.current.wait = setTimeout(() => {
          timers.current.loop = setInterval(() => step.current(), 80);
        }, 380);
      }}
      onPointerUp={stop}
      onPointerLeave={stop}
      onPointerCancel={stop}
      // the keyboard's press (no pointer): one step
      onClick={(e) => (e.detail === 0 ? step.current() : null)}
    >
      {children}
    </button>
  );
}

/** The plan's figure: the square panel and the squares he frames it with, or the mast and its wire. */
function Figure({ n, his, kind, shown, x, y }) {
  const r = radOf(n);
  const root = Math.sqrt(r);
  if (n.area !== undefined) {
    const framing = kind === 'frame' && shown >= 1;
    const sc = framing ? Math.min(118 / root, 150 / (his.lo + 1)) : 118 / root;
    const side = root * sc;
    const mine = framing ? [his.lo, his.lo + 1].slice(0, Math.min(shown, 2)).filter((s) => s > 0) : [];
    return (
      <g data-rc-figure="square">
        <rect x={x} y={y - side} width={side} height={side} className="rc-area" />
        {side >= 64 ? (
          <text x={x + side / 2} y={y - side / 2 + 6} textAnchor="middle" className="rc-dim">
            {n.area}
            {n.unit ? ` ${n.unit}²` : ''}
          </text>
        ) : null}
        {framing ? null : (
          <text x={x + side / 2} y={y - side - 8} textAnchor="middle" className="rc-dim rc-dim--ask">
            {'côté\u202f?'}
          </text>
        )}
        {mine.map((s) => (
          <g key={s} data-rc-square={s}>
            <rect x={x} y={y - s * sc} width={s * sc} height={s * sc} className="rc-his" />
            <text x={x + s * sc + 6} y={y - s * sc + 5} className="rc-dim rc-dim--his">
              {s}
            </text>
          </g>
        ))}
      </g>
    );
  }
  const sc = Math.min(150 / n.dx, 118 / n.dy);
  const [bx, cy] = [x + 22 + n.dx * sc, y - n.dy * sc];
  const ax = x + 22;
  const unit = n.unit ? ` ${n.unit}` : '';
  return (
    <g data-rc-figure="triangle">
      <path d={`M${ax - 16} ${y} H${bx + 14}`} className="rc-ground" />
      <path d={`M${ax} ${y} V${cy}`} className="rc-mast" />
      <path d={`M${ax} ${cy} L${bx} ${y}`} className="rc-wire" />
      <path d={`M${ax} ${y - 12} h12 v12`} className="rc-corner" />
      <text x={(ax + bx) / 2} y={y + 17} textAnchor="middle" className="rc-dim">
        {n.dx}
        {unit}
      </text>
      <text x={ax - 8} y={(y + cy) / 2 + 5} textAnchor="end" className="rc-dim">
        {n.dy}
        {unit}
      </text>
      <text x={(ax + bx) / 2 + 12} y={(y + cy) / 2 - 8} className="rc-dim rc-dim--ask">
        {'x\u202f?'}
      </text>
    </g>
  );
}

export default function RootScene({ spec, ctx, bridge }) {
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
  const kind = G?.kind ?? 'frame';
  const n = M.nums;
  const run = M.run;
  const his = M.his;
  const F = M.frame;
  const focus = d.handles()[M.handle] ?? null;
  const WW = W - PANEL - 16; // the world's width
  const X1 = WW - 44;
  const XR = X1 - 190; // the ruler's end; the calculator stands after it
  const centre = (X0 + X1) / 2;
  const look = { skin: 'tan', hair: 'brown', hairStyle: 'long', outfit: 'teal', ...(spec.look ?? {}) };
  const shown = F?.line ?? 0;
  const lines = G && n && shown && run ? linesOf(G, n, his, run).slice(0, shown) : [];
  const unit = n?.unit ?? '';

  // —— the ruler: whole numbers, or the marks a launch zooms on ——
  const landed = Boolean(F?.run && run && G && n);
  const mine = landed ? hisOf(G, his) : null;
  const win = landed ? windowOf(radOf(n), mine.p) : { from: 0, n: 12, p: 0 };
  const px = (t) => X0 + Math.max(-0.03, Math.min(t, 1.03)) * (XR - X0);
  const marks = Array.from({ length: win.n + 1 }, (_, i) => i);
  const named = (i) => win.p === 0 || i === 0 || i === win.n || i === win.n / 2;
  const at = (v) => (v - win.from) / win.n;
  const rootName = n ? `√${radOf(n)}` : '';
  const calc = G && n ? calcOf(G, n, his) : null;

  const picks = (name_, options) => (
    <span key={name_} className={`so-choice${focus === name_ ? ' is-focus' : ''}`} data-rc-num={name_}>
      {options.map(([v, label]) => (
        <button
          key={v}
          type="button"
          aria-pressed={his[name_] === v}
          className={his[name_] === v ? 'is-on' : ''}
          data-rc-pick={v}
          onClick={() => (d.focus(name_), d.setHis(name_, v))}
        >
          {label}
        </button>
      ))}
    </span>
  );
  const stepper = (name_, pad = 1) => (
    <span key={name_} className={`mt-num${focus === name_ ? ' is-focus' : ''}`} data-rc-num={name_}>
      <Hold label="moins" onStep={() => (d.focus(name_), d.setHis(name_, d.M.his[name_] - 1))}>
        −
      </Hold>
      <b onPointerDown={() => d.focus(name_)}>
        <Tex>{String(his[name_] ?? 0).padStart(pad, '0')}</Tex>
      </b>
      <Hold label="plus" onStep={() => (d.focus(name_), d.setHis(name_, d.M.his[name_] + 1))}>
        +
      </Hold>
    </span>
  );
  const say = (t, key = t) => (
    <span key={key} className="mt-bar__say">
      {t}
    </span>
  );
  const number = (decimals) => [
    stepper('u'),
    ...(decimals ? [say(',', 'comma'), stepper('d', decimals)] : []),
    ...(unit ? [say(unit, 'unit')] : []),
  ];

  return (
    <div
      ref={root}
      className={`mt-root so-root ln-root sn-root rc-root${M.running ? ' is-running' : ''}${run && !run.live ? (run.ok ? ' is-ok' : ' is-off') : ''}`}
      data-rc-goal={G?.kind ?? ''}
    >
      <div className="mt-canvas" style={{ width: W, height: H, transform: `scale(${scale})` }}>
        <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} className="mt-svg" aria-hidden="true">
          <rect width={W} height={H} className="ln-wall" />
          <path d={`M0 ${GY - 64} H${W}`} className="ln-skirt" />
          <rect y={GY} width={W} height={H - GY} className="ln-floor" />
          <path d={`M0 ${GY} H${W}`} className="ln-edge" />

          {/* the plan, pinned on the wall */}
          <rect x={centre - 282} y={38} width="564" height="206" rx="14" className="so-calc" />
          <rect x={centre - 270} y={50} width="540" height="182" rx="8" className="rt-board__face" />
          <path d={`M${centre - 62} 62 V220`} className="rc-fold" />

          {/* the table: the ruler, the calculator */}
          <path d={`M${X0 - 30} ${TY + 12} V${GY} M${X1 + 30} ${TY + 12} V${GY}`} className="ln-leg" />
          <rect x={X0 - 56} y={TY} width={X1 - X0 + 112} height="14" rx="5" className="ln-table" />
          <g data-rc-rail={`${win.from}:${win.p}`} key={`${win.from}:${win.p}`} className={landed ? 'rc-zoom' : ''}>
            <rect x={X0 - 24} y={RY} width={XR - X0 + 48} height={TY - RY} rx="5" className="sn-ruler" />
            {marks.map((i) => (
              <g key={i}>
                <path d={`M${px(i / win.n)} ${RY} v${named(i) ? 9 : 5}`} className="sn-tick" />
                {named(i) ? (
                  <text x={px(i / win.n)} y={TY - 5} textAnchor="middle" className="sn-mark">
                    {decText(win.from + i, win.p)}
                  </text>
                ) : null}
              </g>
            ))}
          </g>
          <g data-rc-calc={calc ?? ''}>
            <rect x={XR + 46} y={TY - 62} width="150" height="62" rx="9" className="rc-calc" />
            <rect x={XR + 54} y={TY - 54} width="134" height="28" rx="5" className="rc-calc__screen" />
            <text x={XR + 182} y={TY - 35} textAnchor="end" className="rc-calc__text">
              {calc ?? '—'}
            </text>
            {[0, 1, 2, 3, 4].map((i) => (
              <rect key={i} x={XR + 56 + i * 27} y={TY - 19} width="20" height="10" rx="3" className="rc-calc__key" />
            ))}
          </g>

          <g style={{ opacity: M.fade }} className="mt-fade" data-rc-view={kind}>
            {G && n ? <Figure n={n} his={his} kind={kind} shown={shown} x={centre - 246} y={212} /> : null}
            {landed ? (
              <g data-rc-pins={run.ok ? 'ok' : 'off'}>
                <path d={`M${px(spotOf(radOf(n), win))} ${RY} v-14`} className="sn-stem" />
                {kind === 'frame' ? (
                  <>
                    <Tag
                      x={px(spotOf(radOf(n), win))}
                      y={RY - 52}
                      text={rootName}
                      tone={run.ok ? 'ok' : 'head'}
                      data-rc-pin="root"
                    />
                    <path d={`M${px(spotOf(radOf(n), win))} ${RY - 14} v-26`} className="sn-stem" />
                    {his.lo + 1 <= win.n ? (
                      <>
                        <path d={`M${px(at(his.lo))} ${RY} v-14`} className="sn-stem sn-stem--his" />
                        <Tag
                          x={px(at(his.lo)) - 26}
                          y={RY - 26}
                          text={`${his.lo}² = ${his.lo ** 2}`}
                          tone={run.ok ? 'ok' : 'his'}
                          data-rc-pin="his"
                        />
                        <path d={`M${px(at(his.lo + 1))} ${RY} v-14`} className="sn-stem sn-stem--his" />
                        <Tag
                          x={px(at(his.lo + 1)) + 30}
                          y={RY - 26}
                          text={`${his.lo + 1}² = ${(his.lo + 1) ** 2}`}
                          tone={run.ok ? 'ok' : 'his'}
                        />
                      </>
                    ) : (
                      // his whole numbers are past the ruler's end: one label at the end, pointing beyond
                      <Tag
                        x={px(1) - 60}
                        y={RY - 26}
                        text={`${his.lo} et ${his.lo + 1}\u00a0: plus loin →`}
                        tone="his"
                        data-rc-pin="his"
                      />
                    )}
                  </>
                ) : run.ok ? (
                  <Tag
                    x={px(at(mine.v))}
                    y={RY - 26}
                    text={`${rootName} ≈ ${decText(mine.v, mine.p)}`}
                    tone="ok"
                    data-rc-pin="root"
                  />
                ) : (
                  <>
                    <Tag x={px(spotOf(radOf(n), win))} y={RY - 26} text={rootName} tone="head" data-rc-pin="root" />
                    <path d={`M${px(at(mine.v))} ${RY} v-40`} className="sn-stem sn-stem--his" />
                    <Tag
                      x={px(at(mine.v))}
                      y={RY - 52}
                      text={`toi\u00a0: ${decText(mine.v, mine.p)}`}
                      tone="his"
                      data-rc-pin="his"
                    />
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
            data-rc-host=""
          />
          {M.gems.map((g) => (
            <text key={g.id} x={centre + 310} y={150 - (1.4 - g.t) * 40} textAnchor="middle" className="mt-gem">
              ★
            </text>
          ))}
        </svg>

        {/* —— the plan's lines: what is known, then HIS answer worked out —— */}
        {G && n ? (
          <div
            className="cv-board sn-board rc-board"
            style={{ left: centre - 52, top: 58, width: 314, opacity: M.fade }}
            data-rc-board={shown}
          >
            <div className="cv-board__start">
              <Tex>{startTex(G, n)}</Tex>
            </div>
            {lines.map((t, i) => (
              <div
                key={i}
                className={`cv-board__line${i === shown - 1 && !run.ok ? ' is-his' : ''}`}
                data-rc-line={i + 1}
              >
                <Tex>{t}</Tex>
              </div>
            ))}
          </div>
        ) : null}

        {/* —— THE TABLE of his answers —— */}
        <div className="mt-table so-table" style={{ left: WW + 16, top: 6, width: PANEL - 8 }} data-rc-table>
          <div className="mt-table__head">
            <span className="mt-tint--blue">tes réponses</span>
          </div>
          {M.rows.length ? (
            M.rows.map((r) => (
              <div key={r.id} className={`mt-table__row${r.ok ? '' : ' is-off'}`} data-rc-row={r.ok ? 'ok' : 'off'}>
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
          <div className="mt-bar so-bar ln-bar" style={{ left: WW / 2 + 60, top: 426 }} data-rc-bar={kind}>
            {kind === 'frame'
              ? [
                  say(`${rootName} est entre`, 'in'),
                  stepper('lo'),
                  <span key="hi" className="mt-bar__say" data-rc-hi={his.lo + 1}>
                    et {his.lo + 1}
                  </span>,
                ]
              : null}
            {kind === 'side' ? [say(`${rootName} ≈`, 'about'), ...number(1)] : null}
            {kind === 'hyp' ? [say('x² =', 'sq'), stepper('q'), say('x ≈', 'about'), ...number(1)] : null}
            {kind === 'order'
              ? [
                  picks(
                    'mode',
                    (M.order.mode ?? []).map((v) => [v, MODES[v]]),
                  ),
                  ...(his.mode === 0 ? [say('x = √', 'rad'), stepper('u')] : []),
                  ...(his.mode >= 1 ? [say('x ≈', 'about'), ...number(his.mode - 1)] : []),
                ]
              : null}
          </div>
        ) : null}
        {M.ask ? (
          <div className="mt-ask" style={{ left: 8, top: 8, width: 222 }} data-rc-ask>
            <small>{spec.host}</small>
            <MathText>{M.ask}</MathText>
          </div>
        ) : null}
      </div>
    </div>
  );
}
