/**
 * The drawings of « L’atelier des triangles semblables » (SimilarAtelier.jsx): one small picture per real situation,
 * hand-drawn in inline SVG (viewBox 96 × 72), always sized explicitly. In each, the two triangles of the story wear the
 * atelier's two colours: ABC blue, the big one gold.
 */
const B = '#3b6fd4';
const B2 = '#2a54a8';
const G = '#f2b84b';
const G2 = '#8d6a22';
const SOFT = '#9aa6c4';

const ART = {
  free: (
    <>
      <path d="M12 58 L40 58 L22 34 Z" fill="#dfe8ff" stroke={B} strokeWidth="3" strokeLinejoin="round" />
      <path d="M44 62 L86 62 L59 26 Z" fill="#fff1c9" stroke={G2} strokeWidth="3" strokeLinejoin="round" />
      <path d="M64 14 L80 6 L84 12 L68 20 Z" fill={G} stroke={G2} strokeWidth="2" />
      <path d="M62 16 l-4 6 l7 -2" fill="#16203d" />
    </>
  ),
  shadow: (
    <>
      <circle cx="80" cy="12" r="7" fill={G} />
      <path d="M8 62 L88 62" stroke={SOFT} strokeWidth="2" />
      <path d="M14 62 L40 24 L66 62 Z" fill="#fff1c9" stroke={G2} strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M40 24 L40 62 L88 62 Z" fill="none" stroke={G2} strokeWidth="1.5" strokeDasharray="4 3" />
      <path d="M70 46 L70 62 L82 62 Z" fill="#dfe8ff" stroke={B} strokeWidth="2.5" strokeLinejoin="round" />
    </>
  ),
  kheops: (
    <>
      <path d="M6 62 L36 18 L66 62 Z" fill="#fff1c9" stroke={G2} strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M36 18 L66 62 L82 54 Z" fill="#f6e2ae" stroke={G2} strokeWidth="2" strokeLinejoin="round" />
      <path d="M16 48 h40 M24 36 h24" stroke={G2} strokeOpacity=".4" strokeWidth="1.5" />
      <rect x="66" y="58" width="26" height="6" rx="2" fill="#e9edf7" />
      <path d="M70 58 L79 44 L88 58 Z" fill="#dfe8ff" stroke={B} strokeWidth="2" strokeLinejoin="round" />
    </>
  ),
  map: (
    <>
      <path d="M8 12 L34 6 L62 12 L88 6 V62 L62 68 L34 62 L8 68 Z" fill="#eef7ea" stroke={SOFT} strokeWidth="2" />
      <path d="M34 6 V62 M62 12 V68" stroke={SOFT} strokeOpacity=".6" />
      <ellipse cx="70" cy="22" rx="10" ry="6" fill="#bfe0f7" />
      <path d="M22 54 L46 50 L70 22 Z" fill="#dfe8ff" fillOpacity=".7" stroke={B} strokeWidth="2.5" />
      <circle cx="22" cy="54" r="3.5" fill="#e0524f" />
      <circle cx="46" cy="50" r="3.5" fill="#2fae6b" />
      <circle cx="70" cy="22" r="3.5" fill={B2} />
    </>
  ),
  photo: (
    <>
      <rect x="6" y="14" width="26" height="46" rx="5" fill="#16203d" />
      <rect x="9" y="19" width="20" height="34" rx="1" fill="#cfe4ff" />
      <path d="M11 50 L19 32 L27 50 Z" fill="#dfe8ff" stroke={B} strokeWidth="2" />
      <rect x="42" y="8" width="46" height="58" rx="2" fill="#fff" stroke={SOFT} strokeWidth="2" />
      <rect x="46" y="12" width="38" height="50" fill="#cfe4ff" />
      <path d="M50 56 L65 22 L80 56 Z" fill="#fff1c9" stroke={G2} strokeWidth="2.5" strokeLinejoin="round" />
    </>
  ),
  plane: (
    <>
      <path d="M6 40 L58 20 L40 58 Z" fill="#fff1c9" stroke={G2} strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M58 20 L32 44" stroke={G2} strokeWidth="1.5" />
      <path d="M60 48 L88 38 L78 62 Z" fill="#dfe8ff" stroke={B} strokeWidth="2" strokeLinejoin="round" />
      <path d="M10 16 q10 -8 20 0" fill="none" stroke={SOFT} strokeWidth="2" strokeDasharray="3 4" />
    </>
  ),
  truss: (
    <>
      <path d="M6 44 L36 18 L66 44 Z" fill="#fff1c9" stroke={G2} strokeWidth="3" strokeLinejoin="round" />
      <path d="M36 18 V44 M21 31 L36 44 L51 31" stroke={G2} strokeWidth="2" />
      <rect x="10" y="44" width="52" height="20" fill="#f3f5fb" stroke={SOFT} strokeWidth="2" />
      <rect x="66" y="40" width="26" height="24" fill="#fff" stroke={SOFT} strokeWidth="1.5" />
      <path d="M70 58 L79 46 L88 58 Z" fill="#dfe8ff" stroke={B} strokeWidth="2" strokeLinejoin="round" />
    </>
  ),
  sail: (
    <>
      <path d="M8 60 q30 10 60 0 l-6 6 h-48 Z" fill="#cfe4ff" />
      <path d="M12 56 h52 l-6 8 h-40 Z" fill="#e0763a" stroke="#a8501f" strokeWidth="2" />
      <path d="M38 6 V56" stroke="#52608a" strokeWidth="2.5" />
      <path d="M40 8 L62 52 L40 52 Z" fill="#fff1c9" stroke={G2} strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M78 46 L78 30 L88 46 Z" fill="#dfe8ff" stroke={B} strokeWidth="2" strokeLinejoin="round" />
    </>
  ),
  pizza: (
    <>
      <circle cx="30" cy="38" r="24" fill="#f6d28a" stroke="#c98a2b" strokeWidth="2.5" />
      <circle cx="30" cy="38" r="19" fill="#e0524f" fillOpacity=".75" />
      <circle cx="24" cy="32" r="3" fill="#fff" />
      <circle cx="36" cy="44" r="3" fill="#fff" />
      <path d="M58 18 L88 26 L76 60 Z" fill="#fff1c9" stroke={G2} strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M62 22 L84 28" stroke="#c98a2b" strokeWidth="4" strokeLinecap="round" />
      <circle cx="76" cy="36" r="3" fill="#e0524f" />
    </>
  ),
  sign: (
    <>
      <path d="M8 60 L32 18 L56 60 Z" fill="#fff" stroke="#e0524f" strokeWidth="6" strokeLinejoin="round" />
      <path d="M32 32 v14 M32 52 v1" stroke="#16203d" strokeWidth="4" strokeLinecap="round" />
      <path d="M64 60 L76 40 L88 60 Z" fill="#fff" stroke="#e0524f" strokeWidth="4" strokeLinejoin="round" />
      <path d="M76 66 v-6" stroke={SOFT} strokeWidth="2" />
    </>
  ),
  tent: (
    <>
      <path d="M4 62 L32 20 L60 62 Z" fill="#fff1c9" stroke={G2} strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M32 20 L32 62 M26 62 L32 44 L38 62" stroke={G2} strokeWidth="2" fill="#f6e2ae" />
      <path d="M64 62 L76 42 L88 62 Z" fill="#dfe8ff" stroke={B} strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M4 64 h86" stroke="#2fae6b" strokeWidth="3" />
    </>
  ),
  ramp: (
    <>
      <path d="M4 62 L52 62 L52 30 Z" fill="#fff1c9" stroke={G2} strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M58 62 L82 62 L82 46 Z" fill="#dfe8ff" stroke={B} strokeWidth="2.5" strokeLinejoin="round" />
      <rect x="20" y="14" width="22" height="5" rx="2.5" fill="#52608a" />
      <circle cx="24" cy="22" r="2.5" fill="#16203d" />
      <circle cx="38" cy="22" r="2.5" fill="#16203d" />
    </>
  ),
  copier: (
    <>
      <rect x="6" y="30" width="56" height="30" rx="5" fill="#e9edf7" stroke={SOFT} strokeWidth="2" />
      <rect x="10" y="24" width="48" height="8" rx="2" fill="#cfd8ee" />
      <rect x="14" y="40" width="40" height="12" rx="2" fill="#fff" stroke={SOFT} />
      <rect x="66" y="10" width="24" height="34" fill="#fff" stroke={SOFT} strokeWidth="1.5" />
      <path d="M70 38 L84 38 L70 16 Z" fill="#fff1c9" stroke={G2} strokeWidth="2" strokeLinejoin="round" />
      <path d="M20 50 L30 50 L20 42 Z" fill="#dfe8ff" stroke={B} strokeWidth="1.5" />
      <path d="M60 58 L80 50 M80 50 l-7 -1 M80 50 l-4 6" stroke={B2} strokeWidth="2.5" strokeLinecap="round" />
    </>
  ),
};

/** A situation's picture, `w` px wide (its height ¾ of that). */
export const Pic = ({ id, w = 30 }) => (
  <svg width={w} height={Math.round((w * 3) / 4)} viewBox="0 0 96 72" aria-hidden="true" className="sa-pic">
    {ART[id] ?? ART.free}
  </svg>
);
