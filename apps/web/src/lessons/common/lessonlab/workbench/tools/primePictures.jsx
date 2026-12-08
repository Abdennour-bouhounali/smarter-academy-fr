/**
 * The drawings of « L’atelier des premiers » (PrimeAtelier.jsx): one hand-drawn inline SVG per situation (viewBox
 * 96 × 72), used small on the wall of situations and larger in the side panel. Always sized by `size` (an unsized SVG
 * in the rail collapses or explodes). Pale decor, saturated colour for the objects themselves.
 */
const ART = {
  free: (
    <>
      <circle cx="30" cy="22" r="11" fill="#eef3ff" stroke="#3b6fd4" strokeWidth="3" />
      <path d="M30 33 L18 52 M30 33 L42 52" stroke="#3b6fd4" strokeWidth="3" />
      <circle cx="18" cy="56" r="7" fill="#2fae6b" />
      <circle cx="42" cy="56" r="7" fill="#2fae6b" />
      <path d="M60 58 L80 18 L86 21 L66 61 L59 64 Z" fill="#f2b84b" stroke="#8d6a22" strokeWidth="2" />
      <path d="M80 18 L86 21" stroke="#e0524f" strokeWidth="5" />
    </>
  ),
  eggs: (
    <>
      <path d="M8 40 h80 l-6 20 h-68 Z" fill="#c9b28d" stroke="#8d6a22" strokeWidth="2" />
      {[18, 34, 50, 66, 80].map((x) => (
        <ellipse key={x} cx={x} cy="34" rx="7" ry="9" fill="#f7e3bf" stroke="#a8501f" strokeWidth="1.5" />
      ))}
      <path d="M8 40 q8 6 16 0 q8 6 16 0 q8 6 16 0 q8 6 16 0 q8 6 16 0" fill="none" stroke="#8d6a22" strokeWidth="2" />
    </>
  ),
  class: (
    <>
      {[16, 36, 56, 76].map((x, i) => (
        <g key={x}>
          <circle cx={x} cy="24" r="7" fill="#f7d2b5" stroke="#a8501f" strokeWidth="1.5" />
          <path d={`M${x - 9} 54 q0 -20 9 -20 q9 0 9 20 Z`} fill={i < 2 ? '#e0763a' : '#3b6fd4'} />
        </g>
      ))}
      <path d="M8 60 h80" stroke="#9aa6c4" strokeWidth="3" />
    </>
  ),
  chocolate: (
    <>
      <rect x="14" y="10" width="62" height="52" rx="4" fill="#7a4a2a" stroke="#4a2a14" strokeWidth="2" />
      {[0, 1, 2, 3].map((r) =>
        [0, 1, 2, 3, 4, 5].map((c) => (
          <rect key={`${r}${c}`} x={17 + c * 10} y={13 + r * 12} width="8" height="10" rx="1.5" fill="#9a6440" />
        )),
      )}
      <path d="M70 10 l12 -4 l4 50 l-10 6 Z" fill="#e0524f" opacity=".85" />
    </>
  ),
  tiles: (
    <>
      <rect x="10" y="8" width="76" height="56" fill="#f6f8fd" stroke="#9aa6c4" strokeWidth="2" />
      {[0, 1, 2, 3].map((r) =>
        [0, 1, 2, 3, 4].map((c) => (
          <rect
            key={`${r}${c}`}
            x={13 + c * 14.6}
            y={11 + r * 13}
            width="13"
            height="11.5"
            fill={(r + c) % 2 ? '#7fb6e8' : '#cfe4ff'}
          />
        )),
      )}
    </>
  ),
  concert: (
    <>
      <path d="M10 8 h76 v14 h-76 Z" fill="#7b5bd6" />
      <circle cx="48" cy="15" r="4" fill="#f2b84b" />
      {[0, 1, 2].map((r) =>
        [0, 1, 2, 3, 4, 5, 6].map((c) => (
          <rect
            key={`${r}${c}`}
            x={12 + c * 10.6 + r * 1}
            y={32 + r * 12}
            width="8"
            height="8"
            rx="2"
            fill="#e0524f"
            stroke="#a8501f"
          />
        )),
      )}
    </>
  ),
  playlist: (
    <>
      <path d="M20 44 V36 a28 28 0 0 1 56 0 v8" fill="none" stroke="#16203d" strokeWidth="5" />
      <rect x="14" y="40" width="14" height="22" rx="6" fill="#7b5bd6" />
      <rect x="68" y="40" width="14" height="22" rx="6" fill="#7b5bd6" />
      <path d="M40 30 v18 M46 24 v30 M52 32 v14 M58 28 v22" stroke="#e0524f" strokeWidth="3" strokeLinecap="round" />
    </>
  ),
  code: (
    <>
      <rect x="26" y="32" width="44" height="32" rx="5" fill="#f2b84b" stroke="#8d6a22" strokeWidth="2" />
      <path d="M34 32 v-8 a14 14 0 0 1 28 0 v8" fill="none" stroke="#52608a" strokeWidth="5" />
      <circle cx="48" cy="45" r="5" fill="#16203d" />
      <path d="M48 48 v9" stroke="#16203d" strokeWidth="4" />
      <path d="M8 14 h14 M15 7 v14" stroke="#3b6fd4" strokeWidth="4" strokeLinecap="round" />
      <path d="M76 9 l10 10 M86 9 l-10 10" stroke="#e0524f" strokeWidth="4" strokeLinecap="round" />
    </>
  ),
  cicadas: (
    <>
      <path d="M6 64 q20 -10 42 0 q22 10 42 0" fill="none" stroke="#8d6a22" strokeWidth="3" />
      <ellipse cx="48" cy="38" rx="8" ry="16" fill="#2fae6b" stroke="#1d7a48" strokeWidth="2" />
      <circle cx="48" cy="20" r="6" fill="#1d7a48" />
      <circle cx="45" cy="18" r="2" fill="#e0524f" />
      <circle cx="51" cy="18" r="2" fill="#e0524f" />
      <path d="M40 30 q-26 -2 -30 18 q16 2 30 -10 Z" fill="#dff3ff" stroke="#7fb6e8" strokeWidth="1.5" />
      <path d="M56 30 q26 -2 30 18 q-16 2 -30 -10 Z" fill="#dff3ff" stroke="#7fb6e8" strokeWidth="1.5" />
    </>
  ),
  gears: (
    <>
      <circle cx="34" cy="38" r="22" fill="#dbe2f3" stroke="#52608a" strokeWidth="6" strokeDasharray="5 4" />
      <circle cx="34" cy="38" r="6" fill="#52608a" />
      <circle cx="72" cy="30" r="12" fill="#f6dca6" stroke="#8d6a22" strokeWidth="6" strokeDasharray="4 3.5" />
      <circle cx="72" cy="30" r="4" fill="#8d6a22" />
    </>
  ),
  calendar: (
    <>
      <rect x="14" y="12" width="68" height="54" rx="6" fill="#fff" stroke="#52608a" strokeWidth="2" />
      <rect x="14" y="12" width="68" height="14" rx="6" fill="#e0524f" />
      <path d="M30 6 v12 M66 6 v12" stroke="#16203d" strokeWidth="4" strokeLinecap="round" />
      {[0, 1, 2].map((r) =>
        [0, 1, 2, 3, 4, 5, 6].map((c) => (
          <rect
            key={`${r}${c}`}
            x={18 + c * 8.8}
            y={31 + r * 11}
            width="7"
            height="8"
            rx="1.5"
            fill={r === 2 && c === 6 ? '#f2b84b' : '#eef3ff'}
          />
        )),
      )}
    </>
  ),
  screen: (
    <>
      <rect x="8" y="8" width="80" height="48" rx="4" fill="#16203d" />
      <rect x="12" y="12" width="72" height="40" fill="#cfe4ff" />
      {[1, 2, 3, 4, 5].map((c) => (
        <path key={c} d={`M${12 + c * 12} 12 v40`} stroke="#19a3a8" strokeWidth="1.5" />
      ))}
      <path d="M40 56 l-4 10 h24 l-4 -10" fill="#9aa6c4" />
    </>
  ),
  hour: (
    <>
      <circle cx="48" cy="36" r="28" fill="#fff" stroke="#52608a" strokeWidth="3" />
      {Array.from({ length: 12 }, (_, i) => {
        const a = (i * Math.PI) / 6;
        return (
          <path
            key={i}
            d={`M${48 + 23 * Math.sin(a)} ${36 - 23 * Math.cos(a)} L${48 + 27 * Math.sin(a)} ${36 - 27 * Math.cos(a)}`}
            stroke="#16203d"
            strokeWidth={i % 3 ? 1.5 : 3}
          />
        );
      })}
      <path d="M48 36 V16 M48 36 L62 44" stroke="#e0524f" strokeWidth="3" strokeLinecap="round" />
      <path d="M48 36 L48 8 A28 28 0 0 1 76 36 Z" fill="#3b6fd4" opacity=".18" />
    </>
  ),
};

/** A situation's drawing, `size` px wide (3 ∶ 4 tall). `beat` replays its little pop when it changes. */
export function Pic({ id, size = 34, beat }) {
  return (
    <svg
      key={beat}
      className="pa-pic"
      width={size}
      height={Math.round((size * 72) / 96)}
      viewBox="0 0 96 72"
      aria-hidden="true"
    >
      {ART[id] ?? ART.free}
    </svg>
  );
}
