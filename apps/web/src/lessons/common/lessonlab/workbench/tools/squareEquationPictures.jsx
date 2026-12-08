/**
 * The drawings of « Les nombres qui ont le même carré » (`SquareEquationAtelier.jsx`): a small icon per situation for the
 * wall, and the SCENE of the « Vraie vie » view, drawn to scale with what he sets (a bigger area, a bigger square; a
 * higher bridge, a longer fall). Pale decor; the unknown in red, what he handles in blue. No text inside an SVG here:
 * every number is written beside it, in the page.
 */
const INK = '#16203d';
const SOFT = '#9aa6c4';
const BLUE = '#3b6fd4';
const RED = '#e0524f';
const GOLD = '#f2b84b';
const GREEN = '#2fae6b';

// ───────────────────────── the icons of the wall ─────────────────────────

const ICONS = {
  own: (
    <>
      <path d="M4 26 H28 M16 4 V28" stroke={SOFT} strokeWidth="2" />
      <circle cx="9" cy="16" r="3.5" fill={RED} />
      <circle cx="23" cy="16" r="3.5" fill={BLUE} />
      <path d="M9 12 Q16 2 23 12" fill="none" stroke={INK} strokeWidth="1.8" />
    </>
  ),
  terrace: (
    <>
      <rect x="5" y="5" width="22" height="22" fill="#f4e6cf" stroke="#b08a4c" strokeWidth="2" />
      <path d="M5 12 H27 M5 19 H27 M12 5 V27 M19 5 V27" stroke="#b08a4c" strokeWidth="1" />
    </>
  ),
  room: (
    <>
      <rect x="4" y="4" width="24" height="24" fill="#fbeedd" stroke={INK} strokeWidth="2" />
      <rect x="6" y="6" width="10" height="14" rx="2" fill="#cfe0ff" stroke={BLUE} strokeWidth="1.5" />
      <path d="M28 18 A8 8 0 0 0 20 26" fill="none" stroke={SOFT} strokeWidth="1.5" />
    </>
  ),
  garden: (
    <>
      <rect x="5" y="5" width="22" height="22" fill="#e3f4e8" stroke="#8a5a2b" strokeWidth="2" strokeDasharray="3 2" />
      <circle cx="11" cy="12" r="3" fill={GREEN} />
      <circle cx="21" cy="12" r="3" fill={GREEN} />
      <circle cx="16" cy="21" r="3" fill="#e0763a" />
    </>
  ),
  tile: (
    <>
      <rect x="4" y="4" width="24" height="24" fill="#fff" stroke={SOFT} strokeWidth="2" />
      <rect x="7" y="7" width="8" height="8" fill="#19a3a8" />
      <rect x="17" y="17" width="8" height="8" fill="#19a3a8" />
      <rect x="17" y="7" width="8" height="8" fill="#bfe8ea" />
      <rect x="7" y="17" width="8" height="8" fill="#bfe8ea" />
    </>
  ),
  panel: (
    <>
      <path d="M3 22 L16 8 L29 22 Z" fill="#f1d9c8" stroke="#a8501f" strokeWidth="1.5" />
      <rect x="10" y="13" width="12" height="12" fill="#2a54a8" stroke={INK} strokeWidth="1.2" />
      <path d="M14 13 V25 M18 13 V25 M10 17 H22 M10 21 H22" stroke="#9fc0ff" strokeWidth="0.8" />
      <circle cx="26" cy="6" r="3" fill={GOLD} />
    </>
  ),
  field: (
    <>
      <rect x="3" y="7" width="26" height="20" fill="#d9efc0" stroke="#7aa84a" strokeWidth="2" />
      <path d="M3 12 H29 M3 17 H29 M3 22 H29" stroke="#a9cf7f" strokeWidth="1.5" />
      <circle cx="24" cy="8" r="4" fill={GREEN} />
    </>
  ),
  fall: (
    <>
      <rect x="2" y="5" width="16" height="4" fill="#9aa6c4" />
      <path d="M0 27 Q8 24 16 27 T32 27" fill="none" stroke={BLUE} strokeWidth="2.5" />
      <circle cx="14" cy="12" r="2.2" fill="#7a6a58" />
      <circle cx="14" cy="22" r="2.5" fill="#7a6a58" />
      <path d="M14 15 V19" stroke={RED} strokeWidth="1.5" strokeDasharray="2 1.5" />
    </>
  ),
  dive: (
    <>
      <rect x="2" y="6" width="14" height="3" fill="#9aa6c4" />
      <rect x="2" y="9" width="3" height="20" fill="#c9d3ea" />
      <circle cx="20" cy="12" r="2.5" fill="#e0763a" />
      <path d="M20 15 L22 22" stroke="#e0763a" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M10 28 Q18 25 30 28" fill="none" stroke={BLUE} strokeWidth="2.5" />
    </>
  ),
  pizza: (
    <>
      <circle cx="16" cy="16" r="12" fill={GOLD} stroke="#a8501f" strokeWidth="2" />
      <circle cx="16" cy="16" r="9" fill="#f7d27a" />
      <circle cx="12" cy="13" r="2" fill={RED} />
      <circle cx="20" cy="19" r="2" fill={RED} />
      <path d="M16 16 H28" stroke={INK} strokeWidth="1.6" />
    </>
  ),
  brake: (
    <>
      <path d="M2 24 H30" stroke={SOFT} strokeWidth="2" />
      <rect x="3" y="14" width="14" height="7" rx="2" fill={BLUE} />
      <circle cx="7" cy="22" r="2.4" fill={INK} />
      <circle cx="14" cy="22" r="2.4" fill={INK} />
      <path d="M17 18 H28" stroke={RED} strokeWidth="2" strokeDasharray="3 2" />
      <path d="M28 12 V24" stroke={RED} strokeWidth="2" />
    </>
  ),
  table: (
    <>
      <rect x="6" y="6" width="20" height="20" fill="#f4e6cf" stroke="#8a5a2b" strokeWidth="2" />
      <path d="M6 26 L26 6" stroke={RED} strokeWidth="2" />
    </>
  ),
  bike: (
    <>
      <circle cx="8" cy="22" r="6" fill="none" stroke={INK} strokeWidth="2" />
      <circle cx="24" cy="22" r="6" fill="none" stroke={INK} strokeWidth="2" />
      <path d="M8 22 L14 12 L22 12 L24 22 M14 12 L18 22 L22 12" fill="none" stroke={BLUE} strokeWidth="2" />
      <path d="M2 8 H8 M0 12 H6" stroke={SOFT} strokeWidth="1.5" />
    </>
  ),
};
/** The icon of a card of the wall: sized, so it neither collapses nor explodes. */
export const SitIcon = ({ id }) => (
  <svg width="28" height="28" viewBox="0 0 32 32" aria-hidden="true">
    {ICONS[id] ?? ICONS.own}
  </svg>
);

// ───────────────────────── the scenes ─────────────────────────

const W = 260;
const H = 220;

/** A square seen from above, its side in proportion `k` (0…1) of the largest; `skin` paints its inside. */
function SquareTop({ k, skin, fill, stroke }) {
  const s = Math.max(24, 168 * k);
  const x = (W - s) / 2;
  const y = 18 + (176 - s) / 2;
  return (
    <g className="xq-scene__grow">
      <rect x={x} y={y} width={s} height={s} fill={fill} stroke={stroke} strokeWidth="3" />
      {skin(x, y, s)}
      <path d={`M${x} ${y + s + 12} H${x + s}`} stroke={RED} strokeWidth="3" />
      <path
        d={`M${x} ${y + s + 6} V${y + s + 18} M${x + s} ${y + s + 6} V${y + s + 18}`}
        stroke={RED}
        strokeWidth="2"
      />
    </g>
  );
}
const grid = (x, y, s, n, color, width = 1) =>
  Array.from({ length: n - 1 }, (_, i) => (
    <path
      key={i}
      d={`M${x + ((i + 1) * s) / n} ${y} V${y + s} M${x} ${y + ((i + 1) * s) / n} H${x + s}`}
      stroke={color}
      strokeWidth={width}
    />
  ));

const SKINS = {
  terrace: (x, y, s) => (
    <>
      {grid(x, y, s, 7, '#c9a46a')}
      <circle cx={x + s * 0.7} cy={y + s * 0.32} r={s * 0.09} fill="#fff" stroke={SOFT} strokeWidth="2" />
    </>
  ),
  room: (x, y, s) => (
    <>
      {Array.from({ length: 7 }, (_, i) => (
        <path key={i} d={`M${x} ${y + ((i + 1) * s) / 8} H${x + s}`} stroke="#ead2b3" strokeWidth="2" />
      ))}
      <rect x={x + 6} y={y + 6} width={s * 0.34} height={s * 0.5} rx="4" fill="#cfe0ff" stroke={BLUE} strokeWidth="2" />
      <path
        d={`M${x + s} ${y + s * 0.62} A${s * 0.3} ${s * 0.3} 0 0 0 ${x + s * 0.7} ${y + s}`}
        fill="none"
        stroke={SOFT}
        strokeWidth="2"
        strokeDasharray="4 3"
      />
    </>
  ),
  garden: (x, y, s) => (
    <>
      {Array.from({ length: 3 }, (_, r) =>
        Array.from({ length: 4 }, (_, c) => (
          <circle
            key={`${r}${c}`}
            cx={x + ((c + 0.5) * s) / 4}
            cy={y + ((r + 0.5) * s) / 3}
            r={Math.max(3, s * 0.06)}
            fill={r === 1 ? '#e0763a' : GREEN}
          />
        )),
      )}
      <rect
        x={x - 5}
        y={y - 5}
        width={s + 10}
        height={s + 10}
        fill="none"
        stroke="#8a5a2b"
        strokeWidth="2"
        strokeDasharray="6 4"
      />
    </>
  ),
  tile: (x, y, s) => (
    <>
      <rect x={x + s * 0.12} y={y + s * 0.12} width={s * 0.76} height={s * 0.76} fill="#bfe8ea" />
      <path
        d={`M${x + s / 2} ${y + s * 0.18} L${x + s * 0.82} ${y + s / 2} L${x + s / 2} ${y + s * 0.82} L${x + s * 0.18} ${y + s / 2} Z`}
        fill="#19a3a8"
      />
    </>
  ),
  panel: (x, y, s) => <>{grid(x, y, s, 6, '#9fc0ff', 1.5)}</>,
  field: (x, y, s) => (
    <>
      {Array.from({ length: 9 }, (_, i) => (
        <path key={i} d={`M${x} ${y + ((i + 1) * s) / 10} H${x + s}`} stroke="#a9cf7f" strokeWidth="2" />
      ))}
      <circle cx={x + s * 0.85} cy={y + s * 0.18} r={Math.max(4, s * 0.08)} fill={GREEN} />
    </>
  ),
  own: () => null,
};
const FILLS = {
  terrace: ['#f4e6cf', '#b08a4c'],
  room: ['#fbeedd', INK],
  garden: ['#e3f4e8', '#2f7a4b'],
  tile: ['#ffffff', SOFT],
  panel: ['#2a54a8', INK],
  field: ['#d9efc0', '#7aa84a'],
  own: ['#eef3ff', BLUE],
};

/** A fall: the bridge (or the platform), the water, the stone at every half second. `h` the height, `hMax` the largest. */
function Fall({ h, hMax, diver }) {
  const top = 26;
  const span = 168 * (h / hMax);
  const water = top + Math.max(20, span);
  const dots = [];
  for (let t = 0; 5 * t * t <= h + 1e-9; t += 0.5) dots.push(top + Math.max(20, span) * ((5 * t * t) / h));
  return (
    <g>
      {diver ? (
        <>
          <rect x="36" y={top - 6} width="60" height="6" fill={SOFT} />
          <rect x="36" y={top} width="10" height={water - top} fill="#e3e8f5" />
        </>
      ) : (
        <>
          <rect x="20" y={top - 10} width="110" height="10" rx="2" fill={SOFT} />
          <path d={`M30 ${top} V${water} M120 ${top} V${water}`} stroke="#c9d3ea" strokeWidth="8" />
        </>
      )}
      <path d={`M0 ${water} Q40 ${water - 6} 80 ${water} T160 ${water} T260 ${water} V${H} H0 Z`} fill="#cfe4ff" />
      <path d={`M190 ${top} V${water}`} stroke={RED} strokeWidth="3" />
      <path d={`M182 ${top} H198 M182 ${water} H198`} stroke={RED} strokeWidth="3" />
      {dots.map((y, i) => (
        <circle
          key={y}
          cx={diver ? 110 : 96}
          cy={y}
          r={diver ? 7 : 6}
          fill={diver ? '#e0763a' : '#7a6a58'}
          opacity={0.3 + (0.7 * (i + 1)) / dots.length}
        />
      ))}
    </g>
  );
}

function Pizza({ k }) {
  const r = Math.max(22, 92 * k);
  const cx = 130;
  const cy = 112;
  return (
    <g className="xq-scene__grow">
      <circle cx={cx} cy={cy} r={r} fill={GOLD} stroke="#a8501f" strokeWidth="3" />
      <circle cx={cx} cy={cy} r={r * 0.84} fill="#f7d27a" />
      {[0, 60, 120].map((d) => (
        <path
          key={d}
          d={`M${cx - r * Math.cos((d * Math.PI) / 180)} ${cy - r * Math.sin((d * Math.PI) / 180)} L${cx + r * Math.cos((d * Math.PI) / 180)} ${cy + r * Math.sin((d * Math.PI) / 180)}`}
          stroke="#e8b85a"
          strokeWidth="2"
        />
      ))}
      {[
        [-0.4, -0.3],
        [0.3, -0.45],
        [-0.2, 0.4],
        [0.45, 0.25],
        [0, -0.05],
      ].map(([u, v]) => (
        <circle key={`${u}${v}`} cx={cx + u * r} cy={cy + v * r} r={r * 0.1} fill={RED} />
      ))}
      <path d={`M${cx} ${cy} H${cx + r}`} stroke={RED} strokeWidth="4" />
      <circle cx={cx} cy={cy} r="4" fill={INK} />
    </g>
  );
}

function Brake({ k }) {
  const len = 30 + 170 * k;
  return (
    <g>
      <rect x="0" y="120" width={W} height="60" fill="#e9ecf3" />
      <path d={`M0 150 H${W}`} stroke="#fff" strokeWidth="4" strokeDasharray="16 12" />
      <path d={`M40 162 H${40 + len}`} stroke="#9aa6c4" strokeWidth="5" opacity="0.6" />
      <g transform={`translate(${len - 30} 0)`} className="xq-scene__car">
        <path
          d="M20 160 v-14 q0 -6 6 -7 l10 -12 h30 l12 12 q8 1 8 7 v14 Z"
          fill={BLUE}
          stroke="#2a54a8"
          strokeWidth="2"
        />
        <path d="M40 130 h10 v9 h-16 Z M54 130 h10 l8 9 h-18 Z" fill="#eef3ff" />
        <circle cx="34" cy="162" r="7" fill={INK} />
        <circle cx="74" cy="162" r="7" fill={INK} />
      </g>
      <path d={`M40 104 H${40 + len + 56}`} stroke={RED} strokeWidth="3" />
      <path d={`M40 96 V112 M${96 + len} 96 V112`} stroke={RED} strokeWidth="3" />
    </g>
  );
}

function Table({ k }) {
  const s = 60 + 110 * k;
  const x = (W - s) / 2;
  const y = (H - s) / 2;
  return (
    <g className="xq-scene__grow">
      {[
        [x + s / 2 - 14, y - 26],
        [x + s / 2 - 14, y + s + 6],
        [x - 26, y + s / 2 - 14],
        [x + s + 6, y + s / 2 - 14],
      ].map(([cx, cy]) => (
        <rect
          key={`${cx}${cy}`}
          x={cx}
          y={cy}
          width="28"
          height="20"
          rx="6"
          fill="#e9ecf3"
          stroke={SOFT}
          strokeWidth="2"
        />
      ))}
      <rect x={x} y={y} width={s} height={s} rx="4" fill="#f4e6cf" stroke="#8a5a2b" strokeWidth="3" />
      <path d={`M${x} ${y + s} L${x + s} ${y}`} stroke={RED} strokeWidth="4" />
      <path d={`M${x} ${y + s - 14} h14 v14`} fill="none" stroke={INK} strokeWidth="1.5" />
    </g>
  );
}

function Bike({ v, vMax }) {
  const turn = -120 + 240 * Math.min(1, v / vMax);
  return (
    <g>
      {Array.from({ length: Math.round(2 + 5 * (v / vMax)) }, (_, i) => (
        <path
          key={i}
          d={`M${8 + (i % 2) * 10} ${70 + i * 14} h${24 + 10 * (v / vMax)}`}
          stroke={SOFT}
          strokeWidth="3"
          strokeLinecap="round"
        />
      ))}
      <circle cx="88" cy="160" r="34" fill="none" stroke={INK} strokeWidth="5" />
      <circle cx="198" cy="160" r="34" fill="none" stroke={INK} strokeWidth="5" />
      <path
        d="M88 160 L124 104 L184 104 L198 160 M124 104 L150 160 L184 104 M150 160 L88 160"
        fill="none"
        stroke={BLUE}
        strokeWidth="6"
        strokeLinejoin="round"
      />
      <path d="M118 94 h20 M184 104 l-6 -20 h16" stroke={INK} strokeWidth="5" strokeLinecap="round" />
      <g transform="translate(206 52)">
        <circle r="30" fill="#fff" stroke={SOFT} strokeWidth="3" />
        <path d="M-22 14 A26 26 0 1 1 22 14" fill="none" stroke="#dbe2f3" strokeWidth="5" />
        <g style={{ transform: `rotate(${turn}deg)` }} className="xq-scene__needle">
          <path d="M0 0 V-24" stroke={RED} strokeWidth="4" strokeLinecap="round" />
        </g>
        <circle r="4" fill={INK} />
      </g>
    </g>
  );
}

/** An equation without a story: a square of area a, or a dashed one when a < 0 (no square has that area). */
function Own({ a }) {
  const k = Math.min(1, Math.sqrt(Math.abs(a)) / 8);
  if (a >= 0) return <SquareTop k={k} skin={SKINS.own} fill={FILLS.own[0]} stroke={FILLS.own[1]} />;
  const s = Math.max(24, 168 * k);
  return (
    <rect
      x={(W - s) / 2}
      y={18 + (176 - s) / 2}
      width={s}
      height={s}
      fill="none"
      stroke={SOFT}
      strokeWidth="3"
      strokeDasharray="8 6"
    />
  );
}

/** The scene of a situation, to scale. `p` his number, `r` the positive solution (null when there is none). */
export function Scene({ sit, p, a, r }) {
  const k = (v) => Math.sqrt(v / sit.p.max);
  let body;
  if (sit.art === 'own') body = <Own a={a} />;
  else if (SKINS[sit.art])
    body = <SquareTop k={k(p)} skin={SKINS[sit.art]} fill={FILLS[sit.art][0]} stroke={FILLS[sit.art][1]} />;
  else if (sit.art === 'fall' || sit.art === 'dive') body = <Fall h={p} hMax={sit.p.max} diver={sit.art === 'dive'} />;
  else if (sit.art === 'pizza') body = <Pizza k={k(p)} />;
  else if (sit.art === 'brake') body = <Brake k={(r ?? 0) / 130} />;
  else if (sit.art === 'table') body = <Table k={(p - sit.p.min) / (sit.p.max - sit.p.min)} />;
  else body = <Bike v={r ?? 0} vMax={Math.sqrt(sit.toA(sit.p.max))} />;
  return (
    <svg
      className="xq-scene"
      viewBox={`0 0 ${W} ${H}`}
      width={W}
      height={H}
      aria-hidden="true"
      data-lab-scene={sit.art}
    >
      {body}
    </svg>
  );
}
