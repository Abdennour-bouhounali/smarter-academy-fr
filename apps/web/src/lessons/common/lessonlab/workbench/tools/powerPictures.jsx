/**
 * The little pictures of « Le grand zoom libre » (`PowerAtelier.jsx`): one hand-drawn inline SVG per true thing of the
 * zoom (`powerAtelier.js › LANDMARKS`), in a 100 × 100 box, standing on its bottom edge. Pale decor, no text.
 */
const P = {
  atom: (
    <>
      <ellipse cx="50" cy="55" rx="40" ry="14" className="pp-line" />
      <ellipse cx="50" cy="55" rx="40" ry="14" className="pp-line" transform="rotate(60 50 55)" />
      <ellipse cx="50" cy="55" rx="40" ry="14" className="pp-line" transform="rotate(-60 50 55)" />
      <circle cx="50" cy="55" r="8" fill="#e0524f" />
      <circle cx="88" cy="52" r="4" fill="#3b6fd4" />
    </>
  ),
  dna: (
    <>
      <path d="M30 0 C 70 20, 70 30, 30 50 S 70 80, 30 100" className="pp-line" stroke="#3b6fd4" />
      <path d="M70 0 C 30 20, 30 30, 70 50 S 30 80, 70 100" className="pp-line" stroke="#e0763a" />
      {[12, 25, 38, 62, 75, 88].map((y) => (
        <line key={y} x1="38" x2="62" y1={y} y2={y} stroke="#9aa6c6" strokeWidth="3" />
      ))}
    </>
  ),
  virus: (
    <>
      {Array.from({ length: 12 }, (_, i) => {
        const t = (i * Math.PI) / 6;
        return (
          <g key={i}>
            <line
              x1={50 + 26 * Math.cos(t)}
              y1={55 + 26 * Math.sin(t)}
              x2={50 + 40 * Math.cos(t)}
              y2={55 + 40 * Math.sin(t)}
              stroke="#7a4fc4"
              strokeWidth="3"
            />
            <circle cx={50 + 42 * Math.cos(t)} cy={55 + 42 * Math.sin(t)} r="4" fill="#e0763a" />
          </g>
        );
      })}
      <circle cx="50" cy="55" r="27" fill="#c9b6f2" stroke="#7a4fc4" strokeWidth="3" />
    </>
  ),
  bacterium: (
    <>
      <path d="M18 60 q -10 10 -16 4 M82 50 q 12 -6 16 4" className="pp-line" stroke="#2fae6b" />
      <rect x="18" y="40" width="64" height="30" rx="15" fill="#bfe9cf" stroke="#2fae6b" strokeWidth="3" />
      <circle cx="40" cy="55" r="3" fill="#2fae6b" />
      <circle cx="58" cy="52" r="3" fill="#2fae6b" />
    </>
  ),
  redcell: (
    <>
      <ellipse cx="50" cy="60" rx="42" ry="34" fill="#e0524f" />
      <ellipse cx="50" cy="60" rx="20" ry="15" fill="#f08a86" />
    </>
  ),
  pollen: (
    <>
      <circle cx="50" cy="58" r="34" fill="#f6d36b" stroke="#c99a1e" strokeWidth="3" />
      {[
        [38, 46],
        [62, 46],
        [50, 72],
        [50, 52],
        [34, 64],
        [66, 64],
      ].map(([x, y]) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r="4" fill="#c99a1e" />
      ))}
    </>
  ),
  hair: (
    <>
      <path d="M8 96 C 30 40, 60 90, 92 10" fill="none" stroke="#7a4b24" strokeWidth="10" strokeLinecap="round" />
    </>
  ),
  pen: (
    <>
      <path d="M38 0 h24 v58 l-12 30 l-12 -30 z" fill="#dfe6f7" stroke="#3b6fd4" strokeWidth="3" />
      <circle cx="50" cy="90" r="6" fill="#16203d" />
    </>
  ),
  ant: (
    <>
      <g stroke="#3a2a1e" strokeWidth="3" fill="none">
        <path d="M40 66 l-12 20 M50 66 l0 24 M60 66 l12 20 M40 62 l-14 -10 M60 62 l14 -10 M22 52 l-8 -16 M24 50 l-2 -18" />
      </g>
      <ellipse cx="22" cy="58" rx="10" ry="9" fill="#5b3a22" />
      <ellipse cx="46" cy="64" rx="12" ry="8" fill="#5b3a22" />
      <ellipse cx="74" cy="66" rx="18" ry="12" fill="#5b3a22" />
    </>
  ),
  phone: (
    <>
      <rect x="28" y="4" width="44" height="92" rx="8" fill="#16203d" />
      <rect x="32" y="12" width="36" height="72" rx="3" fill="#8fd3f4" />
      <circle cx="50" cy="90" r="3" fill="#dfe6f7" />
    </>
  ),
  teen: (
    <>
      <circle cx="50" cy="14" r="11" fill="#f2c39b" />
      <path d="M50 4 q -12 0 -12 10 q 6 -6 24 -2 q -2 -8 -12 -8" fill="#3a2a1e" />
      <rect x="34" y="27" width="32" height="36" rx="9" fill="#3b6fd4" />
      <rect x="36" y="60" width="11" height="38" rx="5" fill="#16203d" />
      <rect x="53" y="60" width="11" height="38" rx="5" fill="#16203d" />
    </>
  ),
  bus: (
    <>
      <rect x="4" y="38" width="92" height="46" rx="8" fill="#f2b84b" stroke="#8d6a22" strokeWidth="3" />
      {[12, 30, 48, 66].map((x) => (
        <rect key={x} x={x} y="45" width="14" height="14" rx="2" fill="#dff3ff" />
      ))}
      <rect x="82" y="45" width="10" height="28" rx="2" fill="#dff3ff" />
      <circle cx="24" cy="86" r="8" fill="#16203d" />
      <circle cx="76" cy="86" r="8" fill="#16203d" />
    </>
  ),
  pitch: (
    <>
      <rect x="4" y="36" width="92" height="60" rx="3" fill="#59b86a" />
      <g stroke="#fff" strokeWidth="2" fill="none">
        <rect x="8" y="40" width="84" height="52" />
        <line x1="50" y1="40" x2="50" y2="92" />
        <circle cx="50" cy="66" r="9" />
        <rect x="8" y="56" width="10" height="20" />
        <rect x="82" y="56" width="10" height="20" />
      </g>
    </>
  ),
  eiffel: (
    <>
      <path d="M50 2 L56 30 L64 58 L84 98 H66 Q50 76 34 98 H16 L36 58 L44 30 Z" fill="#a37a4c" />
      <rect x="34" y="56" width="32" height="5" fill="#7a5530" />
      <rect x="42" y="30" width="16" height="4" fill="#7a5530" />
    </>
  ),
  montblanc: (
    <>
      <path d="M2 98 L42 22 L54 40 L64 30 L98 98 Z" fill="#8ea0bf" />
      <path d="M42 22 L52 40 L46 36 L40 44 L34 38 Z M64 30 L72 44 L66 42 L60 46 L58 40 Z" fill="#fff" />
    </>
  ),
  plane: (
    <>
      <path d="M8 56 h70 q14 0 16 6 q-2 6 -16 6 h-70 l-6 -6 z" fill="#dfe6f7" stroke="#52608a" strokeWidth="2" />
      <path d="M40 58 L60 30 h8 L58 58 Z M42 66 L58 90 h8 L56 66 Z M10 56 L4 40 h8 L20 56 Z" fill="#3b6fd4" />
    </>
  ),
  parislyon: (
    <>
      <path d="M30 18 C 20 50, 70 50, 62 86" fill="none" stroke="#3b6fd4" strokeWidth="3" strokeDasharray="5 5" />
      <path d="M30 4 a9 9 0 0 1 9 9 c0 8 -9 16 -9 16 s-9 -8 -9 -16 a9 9 0 0 1 9 -9z" fill="#e0524f" />
      <path d="M62 72 a9 9 0 0 1 9 9 c0 8 -9 16 -9 16 s-9 -8 -9 -16 a9 9 0 0 1 9 -9z" fill="#e0763a" />
    </>
  ),
  france: (
    <path
      d="M38 6 L62 12 L84 30 L78 52 L90 70 L70 92 L46 86 L24 94 L22 66 L8 52 L4 34 L24 28 Z"
      fill="#cfe0ff"
      stroke="#3b6fd4"
      strokeWidth="3"
      strokeLinejoin="round"
    />
  ),
  earth: (
    <>
      <circle cx="50" cy="54" r="44" fill="#4f8fe0" />
      <path
        d="M22 30 q14 -6 22 6 q-4 12 -16 10 q-10 0 -6 -16z M56 56 q16 -6 24 8 q-4 18 -18 16 q-10 -10 -6 -24z"
        fill="#59b86a"
      />
    </>
  ),
  moon: (
    <>
      <circle cx="22" cy="70" r="18" fill="#4f8fe0" />
      <path d="M40 66 Q 64 40 82 40" fill="none" stroke="#9aa6c6" strokeWidth="2" strokeDasharray="4 4" />
      <circle cx="86" cy="36" r="7" fill="#d9dde6" stroke="#9aa6c6" strokeWidth="2" />
    </>
  ),
  sun: (
    <>
      {Array.from({ length: 12 }, (_, i) => (
        <line
          key={i}
          x1="50"
          y1="6"
          x2="50"
          y2="16"
          stroke="#f2b84b"
          strokeWidth="4"
          strokeLinecap="round"
          transform={`rotate(${i * 30} 50 54)`}
        />
      ))}
      <circle cx="50" cy="54" r="32" fill="#ffc93c" stroke="#e0963a" strokeWidth="3" />
    </>
  ),
  earthsun: (
    <>
      <circle cx="12" cy="60" r="20" fill="#ffc93c" />
      <path d="M12 20 A 80 40 0 0 1 96 60" fill="none" stroke="#9aa6c6" strokeWidth="2" strokeDasharray="4 4" />
      <circle cx="92" cy="58" r="4" fill="#4f8fe0" />
    </>
  ),
  saturn: (
    <>
      <circle cx="10" cy="60" r="8" fill="#ffc93c" />
      <circle cx="68" cy="56" r="18" fill="#e7c98b" />
      <ellipse
        cx="68"
        cy="56"
        rx="30"
        ry="8"
        fill="none"
        stroke="#b9862a"
        strokeWidth="3"
        transform="rotate(-15 68 56)"
      />
    </>
  ),
  solar: (
    <>
      {[12, 20, 30, 42].map((r) => (
        <circle key={r} cx="50" cy="56" r={r} fill="none" stroke="#c9d3ea" strokeWidth="1.5" />
      ))}
      <circle cx="50" cy="56" r="6" fill="#ffc93c" />
      <circle cx="62" cy="56" r="2.5" fill="#4f8fe0" />
      <circle cx="35" cy="42" r="4" fill="#e7c98b" />
      <circle cx="80" cy="84" r="3" fill="#7aa6e8" />
    </>
  ),
  lightyear: (
    <>
      <path d="M4 62 H 80" stroke="#f2b84b" strokeWidth="5" strokeLinecap="round" />
      <path d="M4 62 H 80" stroke="#fff6d6" strokeWidth="2" />
      <path d="M86 46 l4 10 l10 2 l-8 6 l2 10 l-8 -5 l-8 5 l2 -10 l-8 -6 l10 -2 z" fill="#ffc93c" />
    </>
  ),
  galaxy: (
    <>
      <ellipse cx="50" cy="56" rx="44" ry="22" fill="#e9e4fb" />
      <path
        d="M50 56 C 50 30, 90 40, 86 58 M50 56 C 50 82, 10 72, 14 54"
        fill="none"
        stroke="#7a4fc4"
        strokeWidth="4"
        strokeLinecap="round"
      />
      <circle cx="50" cy="56" r="7" fill="#fff6d6" stroke="#f2b84b" strokeWidth="2" />
    </>
  ),
  andromeda: (
    <>
      <ellipse cx="22" cy="70" rx="18" ry="8" fill="#e9e4fb" stroke="#7a4fc4" strokeWidth="2" />
      <path d="M40 66 L 64 44" stroke="#9aa6c6" strokeWidth="2" strokeDasharray="4 4" />
      <ellipse
        cx="78"
        cy="36"
        rx="20"
        ry="9"
        fill="#f3e4fb"
        stroke="#a04fc4"
        strokeWidth="2"
        transform="rotate(-25 78 36)"
      />
    </>
  ),
};

/** The picture of a landmark (its `id`), in a 100 × 100 box. */
export function Pic({ id, className = '' }) {
  return (
    <svg viewBox="0 0 100 100" className={`pp-pic ${className}`} aria-hidden="true" focusable="false">
      {P[id] ?? null}
    </svg>
  );
}

// ───────────────────────── the pictures of the situations (540 × 300) ─────────────────────────

const range = (n) => Array.from({ length: n }, (_, i) => i);
const W = 540;
const H = 300;

/** The crans from 1: ×a hops to the right, ÷a hops to the left (« À moi », the table). */
function Crans({ n, lo = -6, hi = 10 }) {
  const step = (W - 60) / (hi - lo);
  const x = (k) => 30 + (k - lo) * step;
  const base = 200;
  const tall = (k) => 24 + (k - lo) * (150 / (hi - lo));
  const lit = (k) => (n > 0 ? k > 0 && k <= n : n < 0 ? k < 0 && k >= n : false);
  const hops = range(Math.abs(n)).map((i) => (n > 0 ? i : -i - 1));
  return (
    <g>
      {range(hi - lo + 1).map((i) => {
        const k = lo + i;
        return (
          <g key={k}>
            <rect
              x={x(k) - step * 0.36}
              y={base - tall(k)}
              width={step * 0.72}
              height={tall(k)}
              rx="5"
              className={`pp-step${k === 0 ? ' is-one' : ''}${lit(k) ? (n > 0 ? ' is-up' : ' is-down') : ''}${k === n ? ' is-here' : ''}`}
              style={{ animationDelay: `${Math.abs(k) * 50}ms` }}
            />
            <text x={x(k)} y={base + 22} textAnchor="middle" className="pp-grad">
              {k < 0 ? `−${-k}` : k}
            </text>
          </g>
        );
      })}
      <line x1="16" x2={W - 16} y1={base} y2={base} stroke="#16203d" strokeWidth="3" />
      {hops.map((k) => {
        const [a, b] = [x(k), x(k + 1)];
        const up = n > 0;
        return (
          <path
            key={k}
            d={`M${up ? a : b} ${base + 34} Q ${(a + b) / 2} ${base + 80} ${up ? b : a} ${base + 34}`}
            className={`pp-hop ${up ? 'is-up' : 'is-down'}`}
            style={{ animationDelay: `${Math.abs(k) * 60}ms` }}
          />
        );
      })}
      <circle cx={x(n)} cy={base - tall(n) - 18} r="11" className="pp-here" />
    </g>
  );
}

function Paper({ n, marks }) {
  const y = (k) => 280 - (k / 42) * 260;
  return (
    <g>
      <line x1="120" x2="120" y1="20" y2="280" stroke="#9aa6c6" strokeWidth="2" />
      {range(8).map((i) => (
        <g key={i}>
          <line x1="114" x2="126" y1={y(i * 6)} y2={y(i * 6)} stroke="#9aa6c6" strokeWidth="2" />
          <text x="108" y={y(i * 6) + 5} textAnchor="end" className="pp-grad">
            {i * 6}
          </text>
        </g>
      ))}
      {marks.map((m, i) => {
        const cx = 400 + (i % 2) * 74;
        return (
          <g key={m.n} className={n >= m.n ? 'pp-reached' : 'pp-far'}>
            <line x1="126" x2={cx} y1={y(m.n)} y2={y(m.n)} stroke="#c9d3ea" strokeDasharray="5 6" />
            <svg x={cx} y={Math.max(0, y(m.n) - 34)} width="64" height="64" viewBox="0 0 100 100">
              {P[m.icon]}
            </svg>
          </g>
        );
      })}
      <rect x="150" y={y(n)} width="170" height={280 - y(n)} rx="3" className="pp-stack" />
      {range(Math.min(n, 42)).map((k) => (
        <line key={k} x1="150" x2="320" y1={y(k + 1)} y2={y(k + 1)} stroke="#fff" strokeWidth="1.5" />
      ))}
      <path
        d={`M140 ${y(n) - 4} l12 -16 h146 l12 16 z`}
        fill="#fff"
        stroke="#3b6fd4"
        strokeWidth="2"
        className="pp-sheet"
      />
    </g>
  );
}

function Phone({ n }) {
  const cells = 2 ** (n - 3);
  return (
    <g>
      <rect x="40" y="20" width="140" height="264" rx="20" fill="#16203d" />
      <rect x="50" y="40" width="120" height="216" rx="6" fill="#8fd3f4" />
      <rect x="210" y="40" width="300" height="168" rx="10" fill="#f6f8fd" stroke="#dbe2f3" strokeWidth="2" />
      {range(cells).map((i) => (
        <rect
          key={i}
          x={218 + (i % 16) * 18}
          y={48 + Math.floor(i / 16) * 19}
          width="15"
          height="16"
          rx="2"
          className="pp-cell"
          style={{ animationDelay: `${(i % 32) * 12}ms` }}
        />
      ))}
      <rect x="210" y="226" width="300" height="18" rx="9" fill="#eef3ff" />
      <rect x="210" y="226" width={(300 * cells) / 128} height="18" rx="9" fill="#3b6fd4" />
    </g>
  );
}

function Bacteria({ n }) {
  const count = Math.min(2 ** n, 600);
  const minutes = 480 + 20 * n;
  const h = ((minutes / 60) % 12) * 30;
  const m = (minutes % 60) * 6;
  return (
    <g>
      <circle cx="190" cy="150" r="132" fill="#f3fbf6" stroke="#9fd8b5" strokeWidth="4" />
      {range(count).map((i) => {
        const r = 6.4 * Math.sqrt(i + 0.5);
        const t = i * 2.39996;
        return <circle key={i} cx={190 + r * Math.cos(t)} cy={150 + r * Math.sin(t)} r="3.4" className="pp-germ" />;
      })}
      <circle cx="440" cy="110" r="70" fill="#fff" stroke="#52608a" strokeWidth="4" />
      {range(12).map((i) => (
        <line
          key={i}
          x1="440"
          y1="46"
          x2="440"
          y2="54"
          stroke="#9aa6c6"
          strokeWidth="3"
          transform={`rotate(${i * 30} 440 110)`}
        />
      ))}
      <line
        x1="440"
        y1="110"
        x2="440"
        y2="72"
        stroke="#16203d"
        strokeWidth="6"
        strokeLinecap="round"
        transform={`rotate(${h} 440 110)`}
        className="pp-hand"
      />
      <line
        x1="440"
        y1="110"
        x2="440"
        y2="56"
        stroke="#3b6fd4"
        strokeWidth="4"
        strokeLinecap="round"
        transform={`rotate(${m} 440 110)`}
        className="pp-hand"
      />
    </g>
  );
}

function Bracket({ n }) {
  const lines = [];
  for (let r = 0; r <= n; r += 1) {
    const k = 2 ** (n - r);
    const gap = 280 / k;
    const x = 30 + (r * 400) / n;
    for (let i = 0; i < k; i += 1) {
      const yy = 10 + gap * (i + 0.5);
      if (r < n) {
        const nx = 30 + ((r + 1) * 400) / n;
        const ny = 10 + 2 * gap * (Math.floor(i / 2) + 0.5);
        lines.push(<path key={`${r}-${i}`} d={`M${x} ${yy} H${(x + nx) / 2} V${ny} H${nx}`} className="pp-tree" />);
      }
      if (r === 0) lines.push(<circle key={`p${i}`} cx={x} cy={yy} r={Math.min(6, gap / 3)} className="pp-player" />);
    }
  }
  return (
    <g>
      {lines}
      <path
        d="M450 130 h40 v-10 q0 30 -20 34 v16 h10 v8 h-30 v-8 h10 v-16 q-20 -4 -20 -34 z"
        fill="#f2b84b"
        stroke="#8d6a22"
        strokeWidth="2"
        transform="translate(0 -10)"
      />
    </g>
  );
}

function Video({ n }) {
  const rings = Math.min(n, 5);
  return (
    <g>
      {range(rings + 1).map((k) => {
        const count = 3 ** k;
        const r = k * 26;
        return (
          <g key={k} className="pp-ring" style={{ animationDelay: `${k * 90}ms` }}>
            {k > 0 && <circle cx="270" cy="150" r={r} fill="none" stroke="#eef3ff" strokeWidth="2" />}
            {range(count).map((i) => {
              const t = (2 * Math.PI * i) / count;
              return (
                <circle
                  key={i}
                  cx={270 + r * Math.cos(t)}
                  cy={150 + r * Math.sin(t)}
                  r={k === 0 ? 10 : Math.max(1.6, 6 - k)}
                  className={k === rings ? 'pp-viewer is-new' : 'pp-viewer'}
                />
              );
            })}
          </g>
        );
      })}
      {n > 5 && (
        <circle
          cx="270"
          cy="150"
          r="146"
          fill="none"
          stroke="#e0763a"
          strokeWidth={Math.min(14, (n - 5) * 1.4)}
          opacity="0.5"
        />
      )}
    </g>
  );
}

function Rice({ n }) {
  const s = 34;
  const heap = Math.min(15, 2 + n * 0.25);
  return (
    <g transform="translate(130 14)">
      {range(64).map((i) => {
        const r = Math.floor(i / 8);
        const c = r % 2 ? 7 - (i % 8) : i % 8;
        const dark = (r + c) % 2 === 1;
        return (
          <g key={i}>
            <rect x={c * s} y={(7 - r) * s} width={s} height={s} fill={dark ? '#e9dcc0' : '#fbf6ea'} />
            {i <= n && (
              <circle
                cx={c * s + s / 2}
                cy={(7 - r) * s + s / 2}
                r={Math.min(15, 2 + i * 0.25)}
                className={i === n ? 'pp-rice is-now' : 'pp-rice'}
              />
            )}
          </g>
        );
      })}
      <rect x="0" y="0" width={8 * s} height={8 * s} fill="none" stroke="#8d6a22" strokeWidth="3" />
      <circle cx={8 * s + 60} cy="140" r={heap * 3} className="pp-rice is-now" />
    </g>
  );
}

function Pizza({ n }) {
  const parts = 2 ** -n;
  const cut = Math.min(parts, 64);
  const a = (2 * Math.PI) / parts;
  const cx = 230;
  const cy = 150;
  const r = 128;
  const end = [cx + r * Math.cos(-Math.PI / 2 + a), cy + r * Math.sin(-Math.PI / 2 + a)];
  return (
    <g>
      <circle cx={cx} cy={cy} r={r + 10} fill="#e9b872" />
      <circle cx={cx} cy={cy} r={r} fill="#f6d36b" />
      {[
        [190, 100],
        [270, 120],
        [210, 200],
        [280, 190],
        [160, 160],
        [240, 60],
      ].map(([x, y]) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r="11" fill="#e0524f" opacity="0.85" />
      ))}
      {range(cut).map((i) => {
        const t = -Math.PI / 2 + (2 * Math.PI * i) / cut;
        return (
          <line
            key={i}
            x1={cx}
            y1={cy}
            x2={cx + r * Math.cos(t)}
            y2={cy + r * Math.sin(t)}
            stroke="#b07a2a"
            strokeWidth="1.5"
          />
        );
      })}
      {parts === 1 ? (
        <circle cx={cx} cy={cy} r={r} className="pp-part" />
      ) : (
        <path
          d={`M${cx} ${cy} L${cx} ${cy - r} A ${r} ${r} 0 ${a > Math.PI ? 1 : 0} 1 ${end[0]} ${end[1]} Z`}
          className="pp-part"
        />
      )}
      <rect x="400" y={280 - 240 / parts} width="70" height={240 / parts} rx="4" className="pp-bar" />
      <rect x="400" y="40" width="70" height="240" rx="4" fill="none" stroke="#c9d3ea" strokeWidth="2" />
    </g>
  );
}

function Medicine({ n }) {
  return (
    <g>
      {range(9).map((k) => {
        const h = 250 * 2 ** -k;
        return (
          <rect
            key={k}
            x={40 + k * 54}
            y={280 - h}
            width="40"
            height={Math.max(h, 1)}
            rx="4"
            className={k === -n ? 'pp-bar is-now' : k < -n ? 'pp-bar is-past' : 'pp-bar is-later'}
          />
        );
      })}
      <path
        d={`M${40 + -n * 54 + 20} 10 q -14 18 -14 28 a14 14 0 0 0 28 0 q0 -10 -14 -28z`}
        fill="#e0524f"
        className="pp-drop"
      />
    </g>
  );
}

function Pixels({ n }) {
  const side = 2 ** n;
  const size = 270;
  const shown = Math.min(side, 64);
  const cell = size / shown;
  return (
    <g transform="translate(135 15)">
      <rect x="0" y="0" width={size} height={size} fill="#1c2a52" />
      {side <= 64 ? (
        range(side * side).map((i) => (
          <rect
            key={i}
            x={(i % side) * cell + 0.5}
            y={Math.floor(i / side) * cell + 0.5}
            width={Math.max(cell - 1, 0.5)}
            height={Math.max(cell - 1, 0.5)}
            fill={`hsl(${200 + ((i % side) * 80) / side} 70% ${45 + (Math.floor(i / side) * 30) / side}%)`}
          />
        ))
      ) : (
        <rect x="0" y="0" width={size} height={size} fill="url(#pp-fine)" />
      )}
      <defs>
        <linearGradient id="pp-fine" x1="0" x2="1" y1="0" y2="1">
          <stop offset="0" stopColor="#3b6fd4" />
          <stop offset="1" stopColor="#7bd3c9" />
        </linearGradient>
      </defs>
    </g>
  );
}

function Sound({ n }) {
  const y = (k) => 280 - (k / 12) * 260;
  return (
    <g>
      <path d="M40 120 h40 l50 -44 v148 l-50 -44 h-40 z" fill="#16203d" />
      {range(Math.min(n, 12)).map((k) => (
        <path
          key={k}
          d={`M${150 + k * 14} ${110 - k * 6} q ${18} ${40 + k * 6} 0 ${80 + k * 12}`}
          fill="none"
          stroke={k >= 8 ? '#e0524f' : '#3b6fd4'}
          strokeWidth="4"
          strokeLinecap="round"
          className="pp-wave"
          style={{ animationDelay: `${k * 50}ms` }}
        />
      ))}
      <rect x="400" y="20" width="44" height="260" rx="22" fill="#eef3ff" stroke="#c9d3ea" strokeWidth="2" />
      <rect
        x="400"
        y={y(n)}
        width="44"
        height={280 - y(n)}
        rx="22"
        fill={n >= 9 ? '#e0524f' : '#3b6fd4'}
        className="pp-level"
      />
      <line x1="392" x2="452" y1={y(8.5)} y2={y(8.5)} stroke="#e0524f" strokeWidth="2" strokeDasharray="4 4" />
    </g>
  );
}

const LIFE = {
  paper: Paper,
  phone: Phone,
  bacteria: Bacteria,
  bracket: Bracket,
  video: Video,
  rice: Rice,
  pizza: Pizza,
  medicine: Medicine,
  pixels: Pixels,
  sound: Sound,
};

/** The picture of a situation at exponent n (the free mode and the table: the crans from 1). */
export function LifePic({ sit, n, lo, hi }) {
  const Draw = LIFE[sit.id];
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="pp-life" aria-hidden="true" focusable="false" data-lab-picture={sit.id}>
      {Draw ? <Draw n={n} marks={sit.marks} /> : <Crans n={n} lo={lo} hi={hi} />}
    </svg>
  );
}
