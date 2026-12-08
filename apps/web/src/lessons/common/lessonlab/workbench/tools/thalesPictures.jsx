/**
 * The drawings of « L’atelier de Thalès » (ThalesAtelier.jsx): the rail's thirteen pictures and the scenes of the
 * bench « Mesurer ». A scene is the situation's own Thalès figure (`thalesAtelier.js › pointsOf`, every point computed)
 * dressed with the real things standing on its points — the tree on [BC], the stick on [MN], the river between the
 * banks… The small triangle stands where the student's numbers put it (its ratio k, kept readable: between 0,18 and
 * 0,85 — the scene says when it is not to scale). Shapes in the brand blue, never black; the decor is pale.
 */
import { approx, read } from '../../../gameworld/kit/exact';
import { frameOf, pointsOf } from '../thalesAtelier';

const BLUE = '#3b6fd4';
const INK = '#16203d';
const GOLD = '#f2b84b';
const BRASS = '#8d6a22';

// ───────────────────────── the rail's pictures ─────────────────────────

const ICON = {
  free: (
    <>
      <path d="M20 5 L6 33 H34 Z" fill="#eef3ff" stroke={BLUE} strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M13 19 H27" stroke={GOLD} strokeWidth="3" strokeLinecap="round" />
    </>
  ),
  tree: (
    <>
      <circle cx="27" cy="13" r="9" fill="#9fd8a8" stroke="#2f8a54" strokeWidth="1.5" />
      <rect x="25.5" y="18" width="3" height="16" fill="#8a5a33" />
      <path d="M2 34 H38" stroke="#9aa6c4" strokeWidth="2" />
      <path d="M2 34 L27 9" stroke={GOLD} strokeWidth="1.5" strokeDasharray="3 2" />
      <path d="M10 34 V27" stroke="#8a5a33" strokeWidth="2.5" />
    </>
  ),
  eiffel: (
    <>
      <path d="M20 3 L23 16 L29 35 H25 Q20 26 15 35 H11 L17 16 Z" fill="#c9a77a" stroke={BRASS} strokeWidth="1.5" />
      <path d="M17 16 H23 M15 24 H25" stroke={BRASS} strokeWidth="1.5" />
    </>
  ),
  river: (
    <>
      <rect x="2" y="10" width="36" height="14" fill="#cfe4ff" />
      <path d="M4 16 q4 -3 8 0 t8 0 t8 0 t8 0" fill="none" stroke={BLUE} strokeWidth="1.2" />
      <circle cx="30" cy="6" r="4" fill="#9fd8a8" stroke="#2f8a54" />
      <path d="M12 24 V31 M20 24 V31" stroke="#8a5a33" strokeWidth="2.5" />
    </>
  ),
  pinhole: (
    <>
      <rect x="3" y="9" width="16" height="22" fill="#e9dcc6" stroke={BRASS} strokeWidth="1.5" />
      <path d="M19 18 V22" stroke="#fff" strokeWidth="2" />
      <path d="M33 8 V30 M30 14 H36" stroke={BLUE} strokeWidth="2.5" strokeLinecap="round" />
      <circle cx="33" cy="6" r="3" fill={BLUE} />
      <path d="M6 14 V26" stroke={BLUE} strokeWidth="1.5" opacity=".6" />
    </>
  ),
  projector: (
    <>
      <rect x="2" y="22" width="12" height="9" rx="2" fill="#dbe2f3" stroke={INK} strokeWidth="1.2" />
      <path d="M14 25 L36 8 V34 Z" fill="#fff3cf" />
      <rect x="34" y="8" width="4" height="26" fill="#cfe4ff" stroke={BLUE} />
    </>
  ),
  ladder: (
    <>
      <path d="M8 3 V36 M3 36 H37" stroke="#9aa6c4" strokeWidth="2.5" />
      <path d="M9 5 L30 36 M13 4 L34 35" stroke={BRASS} strokeWidth="2" />
      <path d="M9 13 H17" stroke={GOLD} strokeWidth="4" strokeLinecap="round" />
    </>
  ),
  ironing: (
    <>
      <rect x="4" y="10" width="32" height="5" rx="2.5" fill="#cfe4ff" stroke={BLUE} />
      <path d="M12 15 L28 36 M28 15 L12 36" stroke="#52608a" strokeWidth="2.5" />
      <path d="M2 36 H38" stroke="#9aa6c4" strokeWidth="1.5" />
    </>
  ),
  scissors: (
    <>
      <path d="M17 20 L37 12 L18 18 Z M17 20 L37 28 L18 22 Z" fill="#dbe2f3" stroke="#52608a" strokeWidth="1.2" />
      <circle cx="8" cy="12" r="5" fill="none" stroke="#e0524f" strokeWidth="3" />
      <circle cx="8" cy="28" r="5" fill="none" stroke={BLUE} strokeWidth="3" />
      <path d="M12 15 L18 20 L12 25" fill="none" stroke="#52608a" strokeWidth="2" />
    </>
  ),
  ski: (
    <>
      <path d="M2 8 L38 34 H2 Z" fill="#f4f8ff" stroke={BLUE} strokeWidth="1.5" />
      <circle cx="17" cy="14" r="2.5" fill="#e0524f" />
      <path d="M17 17 V22 M13 24 L22 20" stroke={INK} strokeWidth="1.8" />
    </>
  ),
  skate: (
    <>
      <path d="M3 34 L36 12 V34 Z" fill="#f1dcb9" stroke={BRASS} strokeWidth="1.5" />
      <path d="M20 23 V34" stroke="#8a5a33" strokeWidth="2.5" />
      <rect x="22" y="13" width="10" height="2.5" rx="1" fill="#e0524f" transform="rotate(-34 27 14)" />
    </>
  ),
  map: (
    <>
      <rect x="9" y="2" width="22" height="36" rx="4" fill="#fff" stroke={INK} strokeWidth="1.5" />
      <path d="M12 14 H28 M12 24 H28 M17 6 V34" stroke="#dbe2f3" strokeWidth="2" />
      <circle cx="16" cy="20" r="2" fill="#9aa6c4" />
      <circle cx="25" cy="29" r="3" fill={BLUE} />
      <path d="M17 21 L23 27" stroke={GOLD} strokeWidth="1.5" />
    </>
  ),
  thumb: (
    <>
      <rect x="2" y="24" width="36" height="14" fill="#cfe4ff" />
      <path d="M26 24 h10 l-2 4 h-7 Z" fill="#fff" stroke={BLUE} />
      <rect x="10" y="10" width="7" height="14" rx="3.5" fill="#f2c9a4" stroke={BRASS} />
      <path d="M2 14 L36 25" stroke={GOLD} strokeWidth="1.2" strokeDasharray="2 2" />
    </>
  ),
};
/** A picture of the rail, sized by itself (an unsized SVG collapses or explodes in the rail). */
export const Icon = ({ id }) => (
  <svg width="28" height="28" viewBox="0 0 40 40" aria-hidden="true">
    {ICON[id] ?? ICON.free}
  </svg>
);

// ───────────────────────── the scenes of the bench ─────────────────────────

const SCENE_W = 540;
const SCENE_H = 280;
const line = (p, q, { key, ...props } = {}) => <line key={key} x1={p[0]} y1={p[1]} x2={q[0]} y2={q[1]} {...props} />;
const mid = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
const away = (p, q, d) => {
  const L = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
  return [p[0] + ((p[0] - q[0]) / L) * d, p[1] + ((p[1] - q[1]) / L) * d];
};
const along = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
const Person = ({ at, h, color = BLUE }) => {
  // a standing person whose feet are at `at`, `h` px tall
  const [x, y] = at;
  const r = h * 0.11;
  return (
    <g stroke={color} strokeWidth={Math.max(2, h * 0.05)} strokeLinecap="round" fill="none">
      <circle cx={x} cy={y - h + r} r={r} fill="#fff" />
      <path
        d={`M${x} ${y - h + 2 * r} V${y - h * 0.42} M${x} ${y - h * 0.42} L${x - h * 0.12} ${y} M${x} ${y - h * 0.42} L${x + h * 0.12} ${y}`}
      />
      <path d={`M${x - h * 0.16} ${y - h * 0.62} L${x} ${y - h * 0.72} L${x + h * 0.16} ${y - h * 0.62}`} />
    </g>
  );
};

/** The decor standing on the points P (px) of each scene. */
const DECOR = {
  figure: () => null,
  tree: (P) => {
    const h = P.B[1] - P.C[1];
    return (
      <>
        <rect x="0" y={P.A[1]} width={SCENE_W} height={SCENE_H - P.A[1]} fill="#eef7ea" />
        {line([0, P.A[1]], [SCENE_W, P.A[1]], { stroke: '#9fc59a', strokeWidth: 2 })}
        <circle cx={Math.min(SCENE_W - 22, P.C[0] + 40)} cy={22} r="15" fill="#ffe08a" stroke={GOLD} strokeWidth="3" />
        {line(P.A, P.B, { stroke: '#7d8597', strokeWidth: 7, strokeOpacity: 0.35 })}
        <rect x={P.B[0] - h * 0.04} y={P.C[1] + h * 0.25} width={h * 0.08} height={h * 0.75} fill="#a0703f" />
        <ellipse
          cx={P.C[0]}
          cy={P.C[1] + h * 0.22}
          rx={h * 0.24}
          ry={h * 0.26}
          fill="#9fd8a8"
          stroke="#2f8a54"
          strokeWidth="2"
        />
        {line(P.M, P.N, { stroke: '#a0703f', strokeWidth: 5, strokeLinecap: 'round' })}
        <Person at={[P.M[0] - 16, P.M[1]]} h={Math.max(26, (P.M[1] - P.N[1]) * 1.3)} color="#c0607d" />
      </>
    );
  },
  eiffel: (P) => {
    const h = P.B[1] - P.C[1];
    const w = h * 0.36;
    const [x, y] = P.B;
    return (
      <>
        <rect x="0" y={P.A[1]} width={SCENE_W} height={SCENE_H - P.A[1]} fill="#eef7ea" />
        {line([0, P.A[1]], [SCENE_W, P.A[1]], { stroke: '#9fc59a', strokeWidth: 2 })}
        <circle cx={Math.min(SCENE_W - 22, P.C[0] + 44)} cy={22} r="15" fill="#ffe08a" stroke={GOLD} strokeWidth="3" />
        {line(P.A, P.B, { stroke: '#7d8597', strokeWidth: 7, strokeOpacity: 0.35 })}
        <path
          d={`M${x} ${y - h} L${x + w * 0.12} ${y - h * 0.55} L${x + w * 0.5} ${y} H${x + w * 0.3} Q${x} ${y - h * 0.22} ${x - w * 0.3} ${y} H${x - w * 0.5} L${x - w * 0.12} ${y - h * 0.55} Z`}
          fill="#d8bf98"
          stroke={BRASS}
          strokeWidth="2"
        />
        {line([x - w * 0.24, y - h * 0.28], [x + w * 0.24, y - h * 0.28], { stroke: BRASS, strokeWidth: 2 })}
        {line([x - w * 0.1, y - h * 0.6], [x + w * 0.1, y - h * 0.6], { stroke: BRASS, strokeWidth: 2 })}
        {line(P.M, P.N, { stroke: '#a0703f', strokeWidth: 5, strokeLinecap: 'round' })}
      </>
    );
  },
  river: (P) => {
    const top = P.C[1] - 26;
    return (
      <>
        <rect x="0" y={top} width={SCENE_W} height={P.A[1] - top - 6} fill="#d9eaff" />
        {[0.3, 0.6].map((t) => (
          <path
            key={t}
            d={`M10 ${top + (P.A[1] - top) * t} q20 -6 40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0`}
            fill="none"
            stroke="#9cc0f0"
            strokeWidth="2"
          />
        ))}
        <rect x="0" y={P.A[1] - 6} width={SCENE_W} height={SCENE_H - P.A[1] + 6} fill="#eef7ea" />
        <rect x="0" y="0" width={SCENE_W} height={top} fill="#eef7ea" />
        <circle cx={P.C[0]} cy={P.C[1] - 14} r="13" fill="#9fd8a8" stroke="#2f8a54" strokeWidth="2" />
        <rect x={P.C[0] - 2} y={P.C[1] - 4} width="4" height="8" fill="#a0703f" />
        {[P.A, P.M].map((p) => (
          <rect key={p[0]} x={p[0] - 3} y={p[1] - 18} width="6" height="20" rx="2" fill="#a0703f" />
        ))}
        {line(P.N, P.C, { stroke: GOLD, strokeWidth: 2, strokeDasharray: '6 5' })}
        <Person at={[P.N[0], P.N[1] + 30]} h={32} color="#2f8a54" />
      </>
    );
  },
  pinhole: (P) => {
    const top = P.A[1] - (P.N[1] - P.A[1]) * 0.6;
    const bottom = P.N[1] + 10;
    const h = P.B[1] - P.C[1];
    return (
      <>
        <rect
          x={P.M[0] - 6}
          y={top}
          width={P.A[0] - P.M[0] + 6}
          height={bottom - top}
          fill="#f1e6d2"
          stroke={BRASS}
          strokeWidth="3"
        />
        <rect x={P.A[0] - 4} y={P.A[1] - 3} width="8" height="6" fill="#fff" />
        <polygon points={`${P.A.join(',')} ${P.C.join(',')} ${P.B.join(',')}`} fill="#fff3cf" opacity=".7" />
        <polygon points={`${P.A.join(',')} ${P.M.join(',')} ${P.N.join(',')}`} fill="#fff3cf" />
        <g transform={`translate(${P.M[0] + 6} ${P.M[1]}) scale(1 -1)`}>
          <Person at={[0, 0]} h={P.N[1] - P.M[1]} color="#c0607d" />
        </g>
        <Person at={[P.B[0] + 16, P.B[1]]} h={h} color="#c0607d" />
        {line([P.B[0] - 30, P.B[1]], [SCENE_W, P.B[1]], { stroke: '#9fc59a', strokeWidth: 2 })}
      </>
    );
  },
  projector: (P) => (
    <>
      <polygon points={`${P.A.join(',')} ${P.B.join(',')} ${P.C.join(',')}`} fill="#fff6d8" />
      {line([P.B[0] + 6, 10], [P.B[0] + 6, SCENE_H - 10], { stroke: '#c5cde0', strokeWidth: 10 })}
      <rect x={P.B[0] - 2} y={P.C[1]} width="8" height={P.B[1] - P.C[1]} fill="#cfe4ff" stroke={BLUE} strokeWidth="2" />
      {line([P.M[0], 18], [P.M[0], SCENE_H - 10], { stroke: '#c5cde0', strokeWidth: 3, strokeDasharray: '8 6' })}
      <rect
        x={P.A[0] - 46}
        y={P.A[1] - 12}
        width="44"
        height="26"
        rx="5"
        fill="#dbe2f3"
        stroke="#52608a"
        strokeWidth="2"
      />
      <circle cx={P.A[0] - 4} cy={P.A[1]} r="6" fill="#fff" stroke="#52608a" strokeWidth="2" />
    </>
  ),
  ladder: (P) => {
    const rails = [-5, 5].map((d) => {
      const L = Math.hypot(P.B[0] - P.A[0], P.B[1] - P.A[1]);
      const nx = (-(P.B[1] - P.A[1]) / L) * d;
      const ny = ((P.B[0] - P.A[0]) / L) * d;
      return [
        [P.A[0] + nx, P.A[1] + ny],
        [P.B[0] + nx, P.B[1] + ny],
      ];
    });
    return (
      <>
        <rect x={P.C[0] - 26} y="8" width="26" height={P.C[1] - 8} fill="#eceff6" stroke="#c5cde0" />
        {line([P.C[0] - 26, P.C[1]], [SCENE_W, P.C[1]], { stroke: '#9aa6c4', strokeWidth: 3 })}
        {rails.map(([p, q]) => line(p, q, { key: p[0], stroke: BRASS, strokeWidth: 3 }))}
        {Array.from({ length: 9 }, (_, i) =>
          line(along(rails[0][0], rails[0][1], (i + 0.5) / 9), along(rails[1][0], rails[1][1], (i + 0.5) / 9), {
            key: i,
            stroke: BRASS,
            strokeWidth: 2,
          }),
        )}
        <rect x={P.N[0]} y={P.N[1] - 4} width={P.M[0] - P.N[0] + 12} height="8" rx="2" fill={GOLD} stroke={BRASS} />
      </>
    );
  },
  ironing: (P) => (
    <>
      {line([0, P.B[1]], [SCENE_W, P.B[1]], { stroke: '#9aa6c4', strokeWidth: 3 })}
      {line(P.B, P.M, { stroke: '#52608a', strokeWidth: 6, strokeLinecap: 'round' })}
      {line(P.C, P.N, { stroke: '#7d8597', strokeWidth: 6, strokeLinecap: 'round' })}
      <rect
        x={P.N[0] - 70}
        y={P.M[1] - 18}
        width={P.M[0] - P.N[0] + 170}
        height="14"
        rx="7"
        fill="#cfe4ff"
        stroke={BLUE}
        strokeWidth="2"
      />
      <path d={`M${P.M[0] + 40} ${P.M[1] - 18} q4 -16 30 -16 h14 v16 Z`} fill="#e0524f" opacity=".85" />
    </>
  ),
  scissors: (P) => (
    <>
      <polygon
        points={`${P.A[0]},${P.A[1] - 5} ${P.B.join(',')} ${P.A[0] + 6},${P.A[1] + 4}`}
        fill="#e3e8f3"
        stroke="#52608a"
        strokeWidth="2"
      />
      <polygon
        points={`${P.A[0]},${P.A[1] + 5} ${P.C.join(',')} ${P.A[0] + 6},${P.A[1] - 4}`}
        fill="#eef1f8"
        stroke="#52608a"
        strokeWidth="2"
      />
      {line(P.A, P.M, { stroke: '#e0524f', strokeWidth: 6, strokeLinecap: 'round' })}
      {line(P.A, P.N, { stroke: BLUE, strokeWidth: 6, strokeLinecap: 'round' })}
      <circle cx={P.M[0]} cy={P.M[1]} r="16" fill="none" stroke="#e0524f" strokeWidth="6" />
      <circle cx={P.N[0]} cy={P.N[1]} r="16" fill="none" stroke={BLUE} strokeWidth="6" />
      <circle cx={P.A[0]} cy={P.A[1]} r="5" fill="#fff" stroke={INK} strokeWidth="2" />
    </>
  ),
  ski: (P) => (
    <>
      <polygon
        points={`0,${P.A[1]} ${P.A.join(',')} ${P.B.join(',')} ${SCENE_W},${P.B[1]} ${SCENE_W},${SCENE_H} 0,${SCENE_H}`}
        fill="#f4f8ff"
        stroke="#b9c9ea"
        strokeWidth="2"
      />
      {line(P.A, P.B, { stroke: '#9cc0f0', strokeWidth: 4 })}
      {line(P.A, [P.C[0] + 20, P.C[1]], { stroke: '#9aa6c4', strokeWidth: 2, strokeDasharray: '6 6' })}
      <path d={`M${P.B[0]} ${P.B[1]} v-26 l14 6 l-14 6`} fill="#e0524f" stroke="#e0524f" strokeWidth="2" />
      <Person at={[P.M[0], P.M[1] - 2]} h={30} color="#e0524f" />
    </>
  ),
  skate: (P) => (
    <>
      {line([0, P.A[1]], [SCENE_W, P.A[1]], { stroke: '#9aa6c4', strokeWidth: 3 })}
      <polygon
        points={`${P.A.join(',')} ${P.B.join(',')} ${P.C.join(',')}`}
        fill="#f6e7cc"
        stroke={BRASS}
        strokeWidth="2"
      />
      {line(P.B, P.C, { stroke: '#a0703f', strokeWidth: 7 })}
      {line(P.M, P.N, { stroke: '#a0703f', strokeWidth: 7 })}
      <g
        transform={`rotate(${(Math.atan2(P.B[1] - P.A[1], P.B[0] - P.A[0]) * 180) / Math.PI} ${along(P.A, P.B, 0.75).join(' ')})`}
      >
        <rect
          x={along(P.A, P.B, 0.75)[0] - 22}
          y={along(P.A, P.B, 0.75)[1] - 10}
          width="44"
          height="6"
          rx="3"
          fill="#e0524f"
        />
      </g>
      <Person at={[along(P.A, P.B, 0.75)[0], along(P.A, P.B, 0.75)[1] - 10]} h={40} color={BLUE} />
    </>
  ),
  map: (P) => {
    const xs = [P.A, P.B, P.C].map((p) => p[0]);
    const ys = [P.A, P.B, P.C].map((p) => p[1]);
    const [x0, x1, y0, y1] = [Math.min(...xs) - 24, Math.max(...xs) + 24, Math.min(...ys) - 24, Math.max(...ys) + 24];
    return (
      <>
        <rect x={x0} y={y0} width={x1 - x0} height={y1 - y0} rx="18" fill="#fbfcff" stroke={INK} strokeWidth="3" />
        {[0.25, 0.5, 0.75].map((t) => (
          <g key={t} stroke="#e4e9f5" strokeWidth="6">
            {line([x0 + 6, y0 + (y1 - y0) * t], [x1 - 6, y0 + (y1 - y0) * t])}
            {line([x0 + (x1 - x0) * t, y0 + 6], [x0 + (x1 - x0) * t, y1 - 6])}
          </g>
        ))}
        {[
          [P.M, P.B],
          [P.N, P.C],
        ].map(([p, q]) => line(p, q, { key: p[0], stroke: GOLD, strokeWidth: 2, strokeDasharray: '4 4' }))}
        <circle cx={P.A[0] - 9} cy={P.A[1] + 4} r="8" fill="#f2c9a4" stroke={BRASS} />
        <circle cx={P.A[0] + 9} cy={P.A[1] - 4} r="8" fill="#f2c9a4" stroke={BRASS} />
      </>
    );
  },
  thumb: (P) => {
    const sea = Math.min(P.C[1], P.B[1]) - 30;
    return (
      <>
        <rect x={P.A[0] + 30} y={sea} width={SCENE_W} height={SCENE_H - sea} fill="#e3f0ff" />
        <path
          d={`M${P.B[0] - 12} ${P.C[1] - 6} L${P.B[0] + 12} ${P.C[1] - 6} L${P.B[0] + 6} ${P.B[1] + 6} L${P.B[0] - 6} ${P.B[1] + 6} Z`}
          fill="#fff"
          stroke={BLUE}
          strokeWidth="2"
        />
        <rect
          x={P.M[0] - 7}
          y={P.N[1] - 4}
          width="14"
          height={P.M[1] - P.N[1] + 8}
          rx="7"
          fill="#f2c9a4"
          stroke={BRASS}
          strokeWidth="2"
        />
        <path d={`M${P.A[0] - 14} ${P.A[1]} q14 -12 28 0 q-14 12 -28 0 Z`} fill="#fff" stroke={INK} strokeWidth="2" />
        <circle cx={P.A[0] + 2} cy={P.A[1]} r="4" fill={BLUE} />
      </>
    );
  },
};

/** The two ends of a segment named « AM », « BC »… */
const ends = (name) => [name[0], name[1]];

/**
 * A scene of the bench: the situation's figure at the student's ratio, its things, and the four lengths of the
 * proportion written on their segments (`texts`, French; the unknown in gold).
 */
export function Scene({ sit, all, texts, unknown, beat }) {
  const { fig, meas } = sit;
  const k = approx(read(all.s1)) / approx(read(all.b1));
  const kd = Math.min(0.85, Math.max(0.18, k));
  const sign = approx(read(fig.m)) < 0 ? -1 : 1;
  const ab = approx(read(fig.AB));
  const ac = approx(read(fig.AC));
  const U = pointsOf(fig, sign * kd * ab, sign * kd * ac);
  const fr = frameOf(Object.values(U), SCENE_W, SCENE_H, 40);
  const P = Object.fromEntries(Object.entries(U).map(([key, [x, y]]) => [key, [fr.ox + x * fr.s, fr.oy + y * fr.s]]));
  const centre = mid(P.B, P.C);
  const label = (key) => {
    const name = meas[key].name;
    const [p, q] = ends(name).map((c) => P[c]);
    const m = mid(p, q);
    const L = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
    let n = [-(q[1] - p[1]) / L, (q[0] - p[0]) / L];
    if ((m[0] - centre[0]) * n[0] + (m[1] - centre[1]) * n[1] < 0 && name !== 'BC') n = [-n[0], -n[1]];
    const at = [
      Math.min(SCENE_W - 50, Math.max(50, m[0] + n[0] * 20)),
      Math.min(SCENE_H - 8, Math.max(16, m[1] + n[1] * 20)),
    ];
    const v = texts[key];
    return (
      <text
        key={key}
        x={at[0]}
        y={at[1] + 5}
        textAnchor="middle"
        className={`th-len${key === unknown ? ' is-x' : ''}`}
        data-lab-len={name}
      >
        {key === unknown ? `${name} = ${v} ${meas.unit}` : `${v} ${meas.unit}`}
      </text>
    );
  };
  const Decor = DECOR[meas.scene] ?? DECOR.figure;
  const pts = ['A', 'M', 'N', 'B', 'C'];
  return (
    <svg
      className="th-scene"
      viewBox={`0 0 ${SCENE_W} ${SCENE_H}`}
      role="img"
      aria-label={sit.name}
      data-lab-scene={meas.scene}
    >
      <rect width={SCENE_W} height={SCENE_H} fill="#f8faff" />
      {Decor(P)}
      <g className="th-scene__fig">
        {line(P.A, P.B, { className: 'th-line' })}
        {line(P.A, P.C, { className: 'th-line' })}
        {line(P.B, P.C, { className: 'th-line is-big' })}
        {line(P.M, P.N, { className: 'th-line is-small' })}
      </g>
      {pts.map((c) => {
        const o = c === 'A' ? away(P.A, centre, 16) : away(P[c], P.A, 15);
        return (
          <g key={c}>
            <circle cx={P[c][0]} cy={P[c][1]} r="3.5" className="th-dot" />
            <text x={o[0]} y={o[1] + 5} textAnchor="middle" className="th-letter">
              {c}
            </text>
          </g>
        );
      })}
      <g key={beat} className="th-scene__lens">
        {['s1', 'b1', 's2', 'b2'].map(label)}
      </g>
      {k !== kd ? (
        <text x={SCENE_W - 10} y={SCENE_H - 10} textAnchor="end" className="th-note">
          dessin pas à l’échelle
        </text>
      ) : null}
    </svg>
  );
}
