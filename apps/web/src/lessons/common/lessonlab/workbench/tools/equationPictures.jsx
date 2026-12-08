/**
 * The drawings of « L’atelier des équations » (EquationAtelier.jsx): one small hand-drawn picture per situation, the
 * same in the wall of situations (28 × 21) and beside the statement (96 × 72). Pale, a few saturated strokes.
 */
const ART = {
  free: (
    <>
      <rect x="14" y="40" width="22" height="22" rx="4" fill="#3b6fd4" stroke="#2a54a8" strokeWidth="2" />
      <path d="M20 46 l10 10 M30 46 l-10 10" stroke="#fff" strokeWidth="3" strokeLinecap="round" />
      <path d="M44 51 h10 M44 57 h10" stroke="#16203d" strokeWidth="3" />
      <circle cx="70" cy="52" r="10" fill="#f2b84b" stroke="#8d6a22" strokeWidth="2" />
      <path d="M30 14 L66 30 M48 6 v18" stroke="#52608a" strokeWidth="3" strokeLinecap="round" />
      <path d="M62 16 L82 6 L86 12 L66 22 Z" fill="#f2b84b" stroke="#8d6a22" strokeWidth="1.5" />
    </>
  ),
  cinema: (
    <>
      <rect x="8" y="14" width="60" height="40" rx="4" fill="#eef3ff" stroke="#52608a" strokeWidth="2" />
      <path d="M14 20 h48 v28 h-48 Z" fill="#cfe0ff" />
      <path d="M30 26 l14 8 l-14 8 Z" fill="#e0524f" />
      <rect x="60" y="34" width="30" height="20" rx="3" fill="#f2b84b" stroke="#8d6a22" strokeWidth="2" />
      <path d="M66 40 h18 M66 46 h12" stroke="#8d6a22" strokeWidth="2" />
      <path d="M18 62 h40" stroke="#9aa6c4" strokeWidth="3" strokeLinecap="round" />
    </>
  ),
  phone: (
    <>
      <rect x="14" y="6" width="28" height="56" rx="6" fill="#16203d" />
      <rect x="18" y="12" width="20" height="40" rx="2" fill="#eef3ff" />
      <path d="M22 44 v-6 M28 44 v-12 M34 44 v-18" stroke="#3b6fd4" strokeWidth="3" />
      <rect x="54" y="6" width="28" height="56" rx="6" fill="#16203d" />
      <rect x="58" y="12" width="20" height="40" rx="2" fill="#fff1c9" />
      <path d="M62 44 v-14 M68 44 v-10 M74 44 v-6" stroke="#e0763a" strokeWidth="3" />
    </>
  ),
  taxi: (
    <>
      <path d="M6 46 v-8 q0 -5 5 -6 l8 -10 h22 l9 10 q5 1 5 6 v8 Z" fill="#3b6fd4" stroke="#2a54a8" strokeWidth="2" />
      <path d="M48 58 v-8 q0 -5 5 -6 l8 -10 h18 l8 10 q5 1 5 6 v8 Z" fill="#2fae6b" stroke="#1d7a49" strokeWidth="2" />
      <circle cx="18" cy="48" r="5" fill="#16203d" />
      <circle cx="44" cy="48" r="5" fill="#16203d" />
      <circle cx="60" cy="60" r="5" fill="#16203d" />
      <circle cx="84" cy="60" r="5" fill="#16203d" />
      <rect x="24" y="14" width="12" height="5" rx="2" fill="#f2b84b" />
    </>
  ),
  gym: (
    <>
      <rect x="22" y="33" width="52" height="6" rx="3" fill="#9aa6c4" />
      <rect x="12" y="20" width="10" height="32" rx="3" fill="#e0524f" stroke="#a8501f" strokeWidth="2" />
      <rect x="74" y="20" width="10" height="32" rx="3" fill="#e0524f" stroke="#a8501f" strokeWidth="2" />
      <rect x="4" y="26" width="8" height="20" rx="3" fill="#3b6fd4" />
      <rect x="84" y="26" width="8" height="20" rx="3" fill="#3b6fd4" />
      <path d="M30 62 h36" stroke="#9aa6c4" strokeWidth="3" strokeLinecap="round" />
    </>
  ),
  ages: (
    <>
      <rect x="18" y="20" width="60" height="38" rx="4" fill="#fde7ef" stroke="#c0607d" strokeWidth="2" />
      <path d="M18 34 q10 6 20 0 q10 -6 20 0 q10 6 20 0" fill="none" stroke="#fff" strokeWidth="3" />
      <path d="M34 8 v12 M48 6 v14 M62 8 v12" stroke="#3b6fd4" strokeWidth="3" />
      <path d="M34 4 q2 3 0 5 M48 2 q2 3 0 5 M62 4 q2 3 0 5" stroke="#f2b84b" strokeWidth="3" fill="none" />
      <path d="M40 50 h16" stroke="#c0607d" strokeWidth="3" strokeLinecap="round" />
    </>
  ),
  garden: (
    <>
      <rect x="10" y="14" width="76" height="44" fill="#e7f7ee" stroke="#2fae6b" strokeWidth="3" />
      <path
        d="M22 26 v24 M36 26 v24 M50 26 v24 M64 26 v24 M78 26 v24"
        stroke="#2fae6b"
        strokeWidth="2"
        strokeDasharray="3 4"
      />
      <path d="M10 66 h76 M10 62 v8 M86 62 v8" stroke="#e0524f" strokeWidth="2" />
      <circle cx="29" cy="20" r="3" fill="#e0524f" />
      <circle cx="57" cy="20" r="3" fill="#e0524f" />
    </>
  ),
  bill: (
    <>
      <path
        d="M26 6 h44 v60 l-6 -4 l-6 4 l-6 -4 l-6 4 l-6 -4 l-6 4 l-8 -4 Z"
        fill="#fff"
        stroke="#52608a"
        strokeWidth="2"
      />
      <path d="M34 18 h28 M34 26 h20 M34 34 h24" stroke="#9aa6c4" strokeWidth="2" />
      <path d="M34 46 h28" stroke="#16203d" strokeWidth="3" />
      <circle cx="80" cy="48" r="9" fill="#f2b84b" stroke="#8d6a22" strokeWidth="2" />
      <circle cx="14" cy="46" r="7" fill="#f2b84b" stroke="#8d6a22" strokeWidth="2" />
    </>
  ),
  three: (
    <>
      <rect x="6" y="22" width="24" height="28" rx="5" fill="#eef3ff" stroke="#3b6fd4" strokeWidth="2" />
      <rect x="36" y="22" width="24" height="28" rx="5" fill="#eef3ff" stroke="#3b6fd4" strokeWidth="2" />
      <rect x="66" y="22" width="24" height="28" rx="5" fill="#eef3ff" stroke="#3b6fd4" strokeWidth="2" />
      <path d="M22 16 q12 -10 24 0 M52 16 q12 -10 24 0" fill="none" stroke="#e0763a" strokeWidth="2.5" />
      <circle cx="18" cy="36" r="4" fill="#2a54a8" />
      <circle cx="44" cy="36" r="4" fill="#2a54a8" />
      <circle cx="52" cy="36" r="4" fill="#2a54a8" />
      <circle cx="70" cy="36" r="4" fill="#2a54a8" />
      <circle cx="78" cy="36" r="4" fill="#2a54a8" />
      <circle cx="78" cy="44" r="4" fill="#2a54a8" />
    </>
  ),
  films: (
    <>
      <rect x="10" y="10" width="76" height="48" rx="5" fill="#16203d" />
      <rect x="15" y="15" width="66" height="38" rx="2" fill="#cfe0ff" />
      <path d="M42 24 l14 10 l-14 10 Z" fill="#e0524f" />
      <path d="M38 64 h20" stroke="#52608a" strokeWidth="4" strokeLinecap="round" />
    </>
  ),
  savings: (
    <>
      <ellipse cx="30" cy="42" rx="20" ry="15" fill="#f7b6c8" stroke="#c0607d" strokeWidth="2" />
      <ellipse cx="68" cy="42" rx="20" ry="15" fill="#cfe0ff" stroke="#3b6fd4" strokeWidth="2" />
      <rect x="24" y="28" width="12" height="3" rx="1.5" fill="#c0607d" />
      <rect x="62" y="28" width="12" height="3" rx="1.5" fill="#3b6fd4" />
      <circle cx="30" cy="12" r="6" fill="#f2b84b" stroke="#8d6a22" strokeWidth="2" />
      <circle cx="68" cy="10" r="6" fill="#f2b84b" stroke="#8d6a22" strokeWidth="2" />
      <circle cx="68" cy="20" r="5" fill="#f2b84b" stroke="#8d6a22" strokeWidth="1.5" />
    </>
  ),
  photos: (
    <>
      <rect
        x="10"
        y="16"
        width="44"
        height="36"
        rx="3"
        fill="#fff"
        stroke="#9aa6c4"
        strokeWidth="2"
        transform="rotate(-8 32 34)"
      />
      <rect x="34" y="14" width="50" height="40" rx="3" fill="#fff" stroke="#52608a" strokeWidth="2" />
      <rect x="38" y="18" width="42" height="28" fill="#cfe4ff" />
      <path d="M38 46 l12 -14 l9 9 l6 -6 l15 11 Z" fill="#2fae6b" />
      <circle cx="72" cy="25" r="4" fill="#f2b84b" />
    </>
  ),
  concert: (
    <>
      <rect x="22" y="8" width="18" height="26" rx="9" fill="#52608a" stroke="#16203d" strokeWidth="2" />
      <path d="M18 28 q13 16 26 0 M31 40 v14 M23 56 h16" fill="none" stroke="#16203d" strokeWidth="3" />
      <rect x="54" y="20" width="34" height="18" rx="3" fill="#f2b84b" stroke="#8d6a22" strokeWidth="2" />
      <path d="M60 26 h20 M60 31 h14" stroke="#8d6a22" strokeWidth="2" />
      <rect x="54" y="44" width="34" height="16" rx="5" fill="#2fae6b" stroke="#1d7a49" strokeWidth="2" />
    </>
  ),
};

/** The picture of a situation, at an explicit size (an unsized SVG collapses or explodes in a rail). */
export const SitPicture = ({ id, w = 96, h = 72, className }) => (
  <svg width={w} height={h} viewBox="0 0 96 72" className={className} aria-hidden="true">
    {ART[id] ?? ART.free}
  </svg>
);
