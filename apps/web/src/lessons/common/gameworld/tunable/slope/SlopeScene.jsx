/**
 * THE SCENE KIND `slope` — ITS DRAWING: a place of a treetop adventure park, pale, across the whole screen, where
 * something leans: a zip-line from a platform in a tree to its anchor (`skin: 'zip'`), a ladder against a hut
 * (`'ladder'`), a slide from a tower (`'slide'`), a mast held by two guy-wires (`'mast'`). The thing that leans, the
 * thing that stands and the ground are a right triangle ABC (B the foot); its known lengths and angles are written on
 * it, what he looks for carries « ? ». A launch plays HIS answer: the sides he named are tried, the sides his tool
 * links are lit, the calculator shows his calculation, the side or the ray is drawn at his value. On the far right
 * WHAT HE KEEPS: the table of his answers. ZÉRO stands in the park, on foot; the host (a person) stands under the
 * table. Canvas: 478 units high.
 */
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import KidFigure from '../../../components/KidFigure';
import MathText from '../../../components/MathText';
import { ZeroRider } from '../parts';
import { director } from './director';
import { cut, opsOf, plainDec, ROLE_NAMES, SIDES, TOOLS, triangleName } from './slope';

const Tex = ({ children }) => <MathText>{`$${children}$`}</MathText>;
const H = 478;
const PANEL = 300;
const GY = 404; // the ground
const TOP = 96; // the highest a triangle goes
const LEFT = 268; // where the figures start
const NB = '\u00a0';
const rad = (deg) => (deg * Math.PI) / 180;
const LETTERS = [
  { A: 'A', B: 'B', C: 'C', d: 'AB', h: 'BC', L: 'AC' },
  { A: 'D', B: 'B', C: 'C', d: 'BD', h: 'BC', L: 'CD' },
];

/** Where the triangles of a question stand: [{ X, A, B, C, sx, s }] — sx: −1 the anchor is on the left of the foot. */
function layoutOf(kind, n, WW) {
  const right = WW - 30;
  const high = GY - TOP;
  if (!n?.T) return [];
  const [X, Y] = n.T;
  if (kind === 'same') {
    const k = n.k;
    const s = Math.min((right - LEFT - 150) / (X.d * (1 + k)), high / (k * X.h));
    const b1 = LEFT + 8 + X.d * s;
    const b2 = right - 64;
    const big = { d: k * X.d, h: k * X.h, L: k * X.L, a: X.a, c: X.c, known: ['L'] };
    return [
      { X, A: [b1 - X.d * s, GY], B: [b1, GY], C: [b1, GY - X.h * s], sx: -1, s },
      { X: big, A: [b2 - big.d * s, GY], B: [b2, GY], C: [b2, GY - big.h * s], sx: -1, s },
    ];
  }
  if (Y) {
    const wide = right - LEFT - 24;
    const s = Math.min(wide / (X.d + Y.d), high / X.h);
    const bx = LEFT + 12 + X.d * s + (wide - (X.d + Y.d) * s) / 2;
    const C = [bx, GY - X.h * s];
    return [
      { X, A: [bx - X.d * s, GY], B: [bx, GY], C, sx: -1, s },
      { X: Y, A: [bx + Y.d * s, GY], B: [bx, GY], C, sx: 1, s },
    ];
  }
  const bx = right - 104;
  const s = Math.min((bx - LEFT - 8) / X.d, high / X.h);
  return [{ X, A: [bx - X.d * s, GY], B: [bx, GY], C: [bx, GY - X.h * s], sx: -1, s }];
}
const mid = (P, Q) => [(P[0] + Q[0]) / 2, (P[1] + Q[1]) / 2];
const ends = (P, item) => (item === 'd' ? [P.A, P.B] : item === 'h' ? [P.B, P.C] : [P.A, P.C]);

/** A small label on the figure: a pill and its text. */
function Tag({ x, y, text, tone = '', ...rest }) {
  const w = Math.max(String(text).length * 8.6 + 14, 26);
  return (
    <g className={`sl-tag${tone ? ` sl-tag--${tone}` : ''}`} {...rest}>
      <rect x={x - w / 2} y={y - 12} width={w} height="23" rx="8" />
      <text x={x} y={y + 5} textAnchor="middle">
        {text}
      </text>
    </g>
  );
}

/** What stands at the foot B, up to C: a tree and its platform, a hut, a tower, a mast. */
function Upright({ skin, P }) {
  const [bx] = P.B;
  const cy = P.C[1];
  if (skin === 'mast')
    return (
      <g>
        <rect x={bx - 5} y={cy - 26} width="10" height={GY - cy + 26} rx="3" className="sl-pole" />
        <path d={`M${bx + 5} ${cy - 24} h34 l-9 9 l9 9 h-34 Z`} className="sl-flag" />
        <circle cx={bx} cy={cy} r="7" className="sl-ring" />
      </g>
    );
  if (skin === 'ladder')
    return (
      <g>
        <rect x={bx} y={cy - 34} width="118" height={GY - cy + 34} className="sl-hut" />
        <path d={`M${bx - 12} ${cy - 34} L${bx + 59} ${cy - 78} L${bx + 130} ${cy - 34} Z`} className="sl-roof" />
        <rect x={bx + 44} y={cy - 6} width="40" height="40" rx="4" className="sl-window" />
        <path d={`M${bx} ${cy} h18`} className="sl-sill" />
      </g>
    );
  if (skin === 'slide')
    return (
      <g>
        <rect x={bx} y={cy} width="74" height={GY - cy} className="sl-tower" />
        <path d={`M${bx} ${cy} h74 M${bx} ${cy - 30} h74 M${bx + 74} ${cy - 30} V${GY}`} className="sl-rail" />
        <path d={`M${bx + 14} ${cy + 26} V${GY} M${bx + 60} ${cy + 26} V${GY}`} className="sl-rail" />
      </g>
    );
  return (
    <g>
      <rect x={bx} y={cy - 40} width="26" height={GY - cy + 40} rx="5" className="sl-trunk" />
      <ellipse cx={bx + 14} cy={Math.max(cy - 74, 62)} rx="84" ry="56" className="sl-crown" />
      <ellipse cx={bx + 58} cy={Math.max(cy - 50, 44)} rx="48" ry="34" className="sl-crown" />
      <rect x={bx - 22} y={cy - 4} width="74" height="9" rx="3" className="sl-deck" />
      <path d={`M${bx + 50} ${cy - 4} v-30 M${bx + 26} ${cy - 34} h26`} className="sl-rail" />
    </g>
  );
}

export default function SlopeScene({ spec, ctx, bridge }) {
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
  const kind = G?.kind ?? 'step';
  const n = M.nums;
  const run = M.run;
  const his = M.his;
  const F = M.frame;
  const focus = d.handles()[M.handle] ?? null;
  const WW = W - PANEL - 16; // the world's width
  const unit = spec.unit;
  const skin = spec.skin;
  const P = layoutOf(kind, n, WW);
  const centre = (LEFT + WW - 30) / 2;
  const wantT = n?.t ?? 0;
  const duo = (n?.T?.length ?? 1) > 1;
  const look = { skin: 'light', hair: 'chestnut', hairStyle: 'short', outfit: 'teal', ...(spec.look ?? {}) };

  // —— what a side or an angle of triangle t shows ——
  const sideState = (item, t) => {
    if (F?.test && F.item === item && t === 0) return F.pass ? ' is-pass' : ' is-fail';
    if (F?.lit && (F.t ?? 0) === t && F.lit.includes(item)) return ' is-lit';
    return '';
  };
  const sideText = (X, item, t) => {
    if (kind === 'step' && t === wantT && item === n.want) return '?';
    if (kind === 'same' && t === 1 && item === n.want) return '?';
    return X.known.includes(item) ? `${plainDec(X[item])}${NB}${unit}` : null;
  };
  const angleText = (X, item, t) => {
    if (kind === 'step' && t === wantT && item === n.want) return '?';
    if (kind === 'seek' && item === n.corner) return '?';
    if (kind === 'same') return item === 'a' ? '' : null;
    if ((kind === 'sides' || kind === 'ratio') && item === n.corner) return '';
    return X.known.includes(item) ? `${plainDec(X[item], 0)}°` : null;
  };

  /** The angle the question is about: the one asked in a step, the one marked for a naming, a quotient, a search. */
  const marked = (item, t) =>
    kind === 'step' ? t === wantT && n.want === item : kind !== 'same' && kind !== 'round' && n.corner === item;

  const drawTriangle = (p, t) => {
    const { X, A, B, C, sx } = p;
    const names = LETTERS[t];
    const a = rad(X.a);
    const c = rad(X.c);
    const ra = 34;
    const rc = 30;
    const [mx, my] = mid(A, C);
    const lean = Math.hypot(C[0] - A[0], C[1] - A[1]);
    // the normal of AC that points away from the triangle
    const nx = ((A[1] - C[1]) / lean) * sx;
    const ny = -Math.abs(C[0] - A[0]) / lean;
    const texts = {
      d: sideText(X, 'd', t),
      h: t === 0 || !duo ? sideText(X, 'h', t) : null,
      L: sideText(X, 'L', t),
      a: angleText(X, 'a', t),
      c: angleText(X, 'c', t),
    };
    const rungs = Math.max(Math.round(lean / 34), 3);
    return (
      <g key={t} data-sl-tri={t}>
        {/* the ground under the triangle and the right angle at the foot */}
        <path d={`M${B[0]} ${B[1] - 14} h${sx * 14} v14`} className="sl-square" />
        {['d', 'h', 'L'].map((item) => {
          const [[x1, y1], [x2, y2]] = ends(p, item);
          if (item === 'h' && t === 1 && duo) return null;
          return (
            <path
              key={item}
              d={`M${x1} ${y1} L${x2} ${y2}`}
              className={`sl-side sl-side--${item} sl-side--${skin}${sideState(item, t)}`}
              data-sl-side={names[item]}
              data-sl-len={X.known.includes(item) ? plainDec(X[item]) : ''}
              data-sl-state={sideState(item, t).trim()}
            />
          );
        })}
        {skin === 'ladder'
          ? Array.from({ length: rungs }, (_, i) => {
              const f = (i + 0.6) / (rungs + 0.2);
              const x = A[0] + (C[0] - A[0]) * f;
              const y = A[1] + (C[1] - A[1]) * f;
              return <path key={i} d={`M${x} ${y} l${nx * 12} ${ny * 12}`} className="sl-rung" />;
            })
          : null}
        {/* the anchor on the ground */}
        <path d={`M${A[0] + sx * 12} ${GY} l${-sx * 12} -14 l${-sx * 6} 14 Z`} className="sl-stake" />
        {/* the acute angles */}
        {texts.a !== null ? (
          <g data-sl-angle={t ? 'BDC' : 'BAC'} data-sl-deg={X.known.includes('a') ? plainDec(X.a, 0) : ''}>
            <path
              d={`M${A[0] - sx * ra} ${GY} A${ra} ${ra} 0 0 ${sx < 0 ? 0 : 1} ${A[0] - sx * ra * Math.cos(a)} ${GY - ra * Math.sin(a)}`}
              className={`sl-arc${marked('a', t) ? ' is-want' : ''}`}
            />
            {texts.a ? (
              <Tag
                x={A[0] - sx * (ra + 30) * Math.cos(a / 2)}
                y={GY - (ra + 30) * Math.sin(a / 2) + 2}
                text={texts.a}
                tone={texts.a === '?' ? 'want' : 'angle'}
              />
            ) : null}
          </g>
        ) : null}
        {texts.c !== null ? (
          <g data-sl-angle={t ? 'BCD' : 'ACB'} data-sl-deg={X.known.includes('c') ? plainDec(X.c, 0) : ''}>
            <path
              d={`M${C[0]} ${C[1] + rc} A${rc} ${rc} 0 0 ${sx < 0 ? 1 : 0} ${C[0] + sx * rc * Math.sin(c)} ${C[1] + rc * Math.cos(c)}`}
              className={`sl-arc${marked('c', t) ? ' is-want' : ''}`}
            />
            {texts.c ? (
              <Tag
                x={C[0] + sx * (rc + 28) * Math.sin(c / 2)}
                y={C[1] + (rc + 28) * Math.cos(c / 2)}
                text={texts.c}
                tone={texts.c === '?' ? 'want' : 'angle'}
              />
            ) : null}
          </g>
        ) : null}
        {/* the lengths */}
        {texts.d ? (
          <Tag
            x={(A[0] + B[0]) / 2}
            y={GY - 16}
            text={texts.d}
            tone={texts.d === '?' ? 'want' : ''}
            data-sl-label={names.d}
          />
        ) : null}
        {texts.h ? (
          <Tag
            x={B[0] + (duo ? 0 : 40)}
            y={(B[1] + C[1]) / 2}
            text={texts.h}
            tone={texts.h === '?' ? 'want' : ''}
            data-sl-label={names.h}
          />
        ) : null}
        {texts.L ? (
          <Tag
            x={mx + nx * 26}
            y={my + ny * 20}
            text={texts.L}
            tone={texts.L === '?' ? 'want' : ''}
            data-sl-label={names.L}
          />
        ) : null}
        {/* the letters of the vertices */}
        <text x={A[0] + sx * 16} y={GY + 19} textAnchor="middle" className="sl-letter">
          {names.A}
        </text>
        {t === 0 ? (
          <>
            <text x={B[0] + (duo ? 0 : 13)} y={GY + 19} textAnchor="middle" className="sl-letter">
              B
            </text>
            <text x={C[0] + (duo ? 0 : 13)} y={C[1] - 12} textAnchor="middle" className="sl-letter">
              C
            </text>
          </>
        ) : null}
      </g>
    );
  };

  // —— what the film draws at HIS value ——
  const hisDrawing = () => {
    if (!P.length) return null;
    if (F?.cable && kind === 'same' && run?.angle != null) {
      const p = P[1];
      const far = Math.sqrt(Math.max(p.X.L * p.X.L - F.cable.n * F.cable.n, 0));
      const [high, wide] = n.want === 'h' ? [F.cable.n, far] : [far, F.cable.n];
      const A = [p.B[0] - wide * p.s, GY];
      const C = [p.B[0], GY - high * p.s];
      return (
        <g data-sl-his="cable" data-sl-deg={Math.round(run.angle)}>
          <path d={`M${A[0]} ${A[1]} L${C[0]} ${C[1]}`} className="sl-his" />
          <circle cx={A[0]} cy={A[1]} r="6" className="sl-his__dot" />
          <circle cx={C[0]} cy={C[1]} r="6" className="sl-his__dot" />
          <Tag x={A[0] + 62} y={GY - 16} text={`${Math.round(run.angle)}°`} tone="his" />
        </g>
      );
    }
    const ray = (p, corner, degrees) => {
      const t = rad(degrees);
      // the ray stops where it meets the other side's line — or at the edge of the scene
      const reach = Math.min(
        corner === 'a' ? (p.X.d * p.s) / Math.cos(t) : (p.X.h * p.s) / Math.cos(t),
        corner === 'a' ? (p.A[1] - 22) / Math.sin(t) : (p.sx < 0 ? p.C[0] - 24 : WW - 24 - p.C[0]) / Math.sin(t),
      );
      const from = corner === 'a' ? p.A : p.C;
      const to =
        corner === 'a'
          ? [from[0] - p.sx * reach * Math.cos(t), from[1] - reach * Math.sin(t)]
          : [from[0] + p.sx * reach * Math.sin(t), from[1] + reach * Math.cos(t)];
      return (
        <g data-sl-his="ray" data-sl-deg={Math.round(degrees)}>
          <path d={`M${from[0]} ${from[1]} L${to[0]} ${to[1]}`} className="sl-his" />
          <circle cx={to[0]} cy={to[1]} r="6" className="sl-his__dot" />
          <Tag
            x={to[0] + (corner === 'a' ? -p.sx * 34 : p.sx * 30)}
            y={to[1] + (corner === 'a' ? 6 : -18)}
            text={`${plainDec(degrees, 0)}°`}
            tone="his"
          />
        </g>
      );
    };
    if (F?.ray != null && kind === 'seek') return ray(P[0], n.corner, F.ray);
    if (!F?.draw) return null;
    const p = P[F.draw.t];
    const { item, value } = F.draw;
    if (item === 'a' || item === 'c') return ray(p, item, Math.max(Math.min(value, 88), 1));
    const [from, toward] = item === 'L' ? [p.C, p.A] : [p.B, item === 'h' ? p.C : p.A];
    const full = Math.hypot(toward[0] - from[0], toward[1] - from[1]);
    const ux = (toward[0] - from[0]) / full;
    const uy = (toward[1] - from[1]) / full;
    // a length that would leave the scene stops at its edge, with an arrow: it goes on
    const room = Math.min(
      ux < 0 ? (from[0] - 24) / -ux : ux > 0 ? (WW - 24 - from[0]) / ux : Infinity,
      uy < 0 ? (from[1] - 22) / -uy : uy > 0 ? (GY - from[1]) / uy : Infinity,
    );
    const beyond = value * p.s > room;
    const len = Math.min(value * p.s, room);
    const to = [from[0] + ux * len, from[1] + uy * len];
    return (
      <g data-sl-his="side" data-sl-value={plainDec(value)} data-sl-beyond={beyond ? '' : undefined}>
        <path d={`M${from[0]} ${from[1]} L${to[0]} ${to[1]}`} className="sl-his" />
        {beyond ? (
          <path
            d={`M${to[0] - ux * 16 - uy * 9} ${to[1] - uy * 16 + ux * 9} L${to[0]} ${to[1]} L${to[0] - ux * 16 + uy * 9} ${to[1] - uy * 16 - ux * 9}`}
            className="sl-his sl-his--arrow"
          />
        ) : (
          <circle cx={to[0]} cy={to[1]} r="6" className="sl-his__dot" />
        )}
      </g>
    );
  };

  // —— Zéro: at his post, or going down the cable ——
  const riding = M.ride !== null && P[0];
  const zero = riding
    ? [P[0].C[0] + (P[0].A[0] - P[0].C[0]) * M.ride, P[0].C[1] + (P[0].A[1] - P[0].C[1]) * M.ride + 58 * (1 - M.ride)]
    : [112, GY];

  // —— the ruler of a rounding ——
  const zoom = kind === 'round' && n ? { lo: Math.floor(n.value * 10 ** n.digits) / 10 ** n.digits } : null;
  const zx = (v) => LEFT + 60 + (v - zoom.lo) * 10 ** n.digits * (WW - LEFT - 150);

  const picks = (name, options) => (
    <span key={name} className={`sl-choice${focus === name ? ' is-focus' : ''}`} data-sl-num={name}>
      {options.map(([v, label]) => (
        <button
          key={v}
          type="button"
          aria-pressed={his[name] === v}
          className={his[name] === v ? 'is-on' : ''}
          data-sl-pick={v}
          onClick={() => (d.focus(name), d.setHis(name, v))}
        >
          {label}
        </button>
      ))}
    </span>
  );
  const stepper = (name) => (
    <span key={name} className={`mt-num${focus === name ? ' is-focus' : ''}`} data-sl-num={name}>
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
  const toolLabel = (t) =>
    t === 3 ? 'Pythagore' : t === 4 ? <Tex>{'90^\\circ - \\ldots'}</Tex> : <Tex>{`\\${TOOLS[t]}`}</Tex>;
  const ops = G && n && kind === 'step' ? opsOf(G, n, his) : null;

  return (
    <div
      ref={root}
      className={`mt-root sl-root${M.running ? ' is-running' : ''}${run && !run.live ? (run.ok ? ' is-ok' : ' is-off') : ''}`}
      data-sl-goal={G?.kind ?? ''}
      data-sl-skin={skin}
    >
      <div className="mt-canvas" style={{ width: W, height: H, transform: `scale(${scale})` }}>
        <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} className="mt-svg" aria-hidden="true">
          <rect width={W} height={H} className="sl-sky" />
          {/* the park: far trees, a rope bridge between two of them, the ground */}
          {Array.from({ length: Math.floor((W - 140) / 150) + 1 }, (_, i) => (
            <g key={i} transform={`translate(${70 + i * 150} 0)`}>
              <rect x="-6" y={GY - 130 - (i % 3) * 26} width="12" height={130 + (i % 3) * 26} className="sl-far" />
              <ellipse
                cx="0"
                cy={GY - 150 - (i % 3) * 26}
                rx={46 + (i % 2) * 12}
                ry={50 + (i % 3) * 8}
                className="sl-far"
              />
            </g>
          ))}
          <path d={`M70 ${GY - 150} q75 34 150 -26`} className="sl-bridge" />
          <rect y={GY} width={W} height={H - GY} className="sl-ground" />
          <path d={`M0 ${GY} H${W}`} className="sl-edge" />
          <g style={{ opacity: M.fade }} className="mt-fade" data-sl-figure={kind}>
            {kind === 'round' && zoom ? (
              <g data-sl-screen={plainDec(cut(n.value, 6), 6)}>
                {/* the calculator on its bench */}
                <rect x={centre - 190} y={104} width="380" height="112" rx="16" className="sl-calc" />
                <rect x={centre - 168} y={122} width="336" height="58" rx="8" className="sl-calc__screen" />
                <text x={centre + 154} y={162} textAnchor="end" className="sl-calc__digits">
                  {`${plainDec(cut(n.value, 6), 6)}…`}
                </text>
                {[0, 1, 2, 3, 4, 5].map((i) => (
                  <rect
                    key={i}
                    x={centre - 164 + i * 58}
                    y={190}
                    width="42"
                    height="14"
                    rx="5"
                    className="sl-calc__key"
                  />
                ))}
                <rect x={centre - 230} y={216} width="460" height="12" rx="4" className="sl-bench" />
                <path d={`M${centre - 200} 228 V${GY} M${centre + 200} 228 V${GY}`} className="sl-bench__leg" />
                {F?.zoom ? (
                  <g data-sl-zoom="">
                    <path d={`M${zx(zoom.lo)} 330 H${zx(run.hi)}`} className="sl-rule" />
                    {Array.from({ length: 11 }, (_, i) => {
                      const x = zx(zoom.lo) + (i * (zx(run.hi) - zx(zoom.lo))) / 10;
                      return <path key={i} d={`M${x} ${i % 5 ? 322 : 314} V338`} className="sl-rule" />;
                    })}
                    <Tag x={zx(zoom.lo)} y={362} text={plainDec(run.lo, 1)} />
                    <Tag x={zx(run.hi)} y={362} text={plainDec(run.hi, 1)} />
                    <path d={`M${zx(n.value)} 300 v30`} className="sl-rule sl-rule--value" />
                    <circle cx={zx(n.value)} cy={296} r="7" className="sl-rule__value" data-sl-mark="value" />
                    {run.why !== 'out' ? (
                      <circle cx={zx(run.said)} cy={330} r="9" className="sl-his__dot" data-sl-mark="his" />
                    ) : null}
                  </g>
                ) : null}
              </g>
            ) : (
              <g>
                {P.map((p, t) => (t === 0 || kind === 'same' ? <Upright key={t} skin={skin} P={p} /> : null))}
                {P.map(drawTriangle)}
                {hisDrawing()}
              </g>
            )}
          </g>
          <g key={M.pull} className={M.pull && !riding ? 'mt-zero is-pulling' : 'mt-zero'}>
            {riding ? <path d={`M${zero[0]} ${zero[1] - 92} v-22`} className="sl-pulley" /> : null}
            <ZeroRider post mount="foot" x={zero[0]} y={zero[1]} scale={riding ? 1.05 : 1.5} lean={riding ? -8 : 0} />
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
            data-sl-host=""
          />
          {/* beside the host: a rack of helmets */}
          <g transform={`translate(${WW + 108} ${GY})`}>
            <path d="M0 0 v-96 M-26 -96 h52" className="sl-rack" />
            <path d="M-26 -96 q0 -24 20 -24 q20 0 20 24 Z" className="sl-helmet" />
            <path d="M8 -64 q0 -22 18 -22 q18 0 18 22 Z" className="sl-helmet sl-helmet--b" />
          </g>
          {M.gems.map((g) => (
            <text key={g.id} x={centre} y={110 - (1.4 - g.t) * 40} textAnchor="middle" className="mt-gem">
              ★
            </text>
          ))}
        </svg>

        {/* —— the calculator's screen: what HIS tool computes —— */}
        {F?.calc ? (
          <div className="sl-screen" style={{ left: centre, top: 8 }} data-sl-calc>
            <small>calculatrice</small>
            <Tex>{F.calc}</Tex>
          </div>
        ) : null}

        {/* —— THE TABLE of his answers —— */}
        <div className="mt-table sl-table" style={{ left: WW + 16, top: 6, width: PANEL - 8 }} data-sl-table>
          <div className="mt-table__head">
            <span className="mt-tint--blue">tes réponses</span>
          </div>
          {M.rows.length ? (
            M.rows.map((r) => (
              <div key={r.id} className={`mt-table__row${r.ok ? '' : ' is-off'}`} data-sl-row={r.ok ? 'ok' : 'off'}>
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
          <div className="mt-bar sl-bar" style={{ left: WW / 2 + 60, top: 426 }} data-sl-bar={kind}>
            {kind === 'sides'
              ? SIDES.map((s) => (
                  <span key={s} className="sl-group">
                    <Tex>{LETTERS[0][s]}</Tex>
                    {picks(
                      s,
                      ROLE_NAMES.map((name, i) => [i, name.replace('côté ', '')]),
                    )}
                  </span>
                ))
              : null}
            {kind === 'ratio' ? (
              <>
                {say('En haut')}
                {picks(
                  'top',
                  SIDES.map((s, i) => [i, <Tex key={s}>{LETTERS[0][s]}</Tex>]),
                )}
                {say('En bas')}
                {picks(
                  'bottom',
                  SIDES.map((s, i) => [i, <Tex key={s}>{LETTERS[0][s]}</Tex>]),
                )}
              </>
            ) : null}
            {kind === 'same' ? (
              <>
                {say(n.want === 'h' ? 'Hauteur de la plateforme' : 'Distance de l’ancrage')}
                {stepper('n')}
                {say(unit)}
              </>
            ) : null}
            {kind === 'seek' ? (
              <>
                {say('Angle')}
                {stepper('deg')}
                {say('degrés')}
              </>
            ) : null}
            {kind === 'round' ? (
              <>
                {say(n.digits ? 'Arrondi au dixième' : 'Arrondi à l’unité')}
                {stepper('u')}
                {n.digits ? (
                  <>
                    <span className="sl-comma">,</span>
                    {stepper('t')}
                  </>
                ) : null}
              </>
            ) : null}
            {kind === 'step' ? (
              <>
                {duo
                  ? picks(
                      'tri',
                      [0, 1].map((t) => [t, <Tex key={t}>{triangleName(t)}</Tex>]),
                    )
                  : null}
                {say('Outil')}
                {picks(
                  'tool',
                  (G.tools ?? [0, 1, 2]).map((t) => [t, toolLabel(t)]),
                )}
                {ops ? (
                  <>
                    {say('puis')}
                    {picks(
                      'op',
                      ops.map((o, i) => [i, <Tex key={o}>{o}</Tex>]),
                    )}
                  </>
                ) : null}
              </>
            ) : null}
          </div>
        ) : null}
        {M.ask ? (
          <div className="mt-ask" style={{ left: 8, top: 8, width: 222 }} data-sl-ask>
            <small>{spec.host}</small>
            <MathText>{M.ask}</MathText>
          </div>
        ) : null}
      </div>
    </div>
  );
}
