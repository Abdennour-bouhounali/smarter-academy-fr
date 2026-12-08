/**
 * The drawings of « L’atelier des parts » (ShareAtelier.jsx): one small hand-drawn picture per situation, inline SVG,
 * always sized (a card's icon is 30 px, the stage's story picture 46 px). Pale decor, saturated colour on the object.
 */
const ART = {
  free: (
    <>
      <rect x="4" y="12" width="40" height="12" rx="3" fill="#eef3ff" stroke="#3b6fd4" strokeWidth="2" />
      <rect x="4" y="12" width="20" height="12" rx="3" fill="#3b6fd4" />
      <path d="M14 12 v12 M24 12 v12 M34 12 v12" stroke="#2a54a8" strokeWidth="1.5" />
      <rect x="4" y="30" width="40" height="12" rx="3" fill="#fdeee4" stroke="#e0763a" strokeWidth="2" />
      <rect x="4" y="30" width="27" height="12" rx="3" fill="#e0763a" />
      <path d="M17.3 30 v12 M30.6 30 v12" stroke="#a8501f" strokeWidth="1.5" />
    </>
  ),
  hike: (
    <>
      <path d="M2 42 L16 16 L26 30 L34 20 L46 42 Z" fill="#cfe8d6" stroke="#2fae6b" strokeWidth="2" />
      <path d="M16 16 l-4 8 h8 Z" fill="#fff" />
      <path d="M8 42 q10 -8 16 -4 t18 -6" fill="none" stroke="#e0763a" strokeWidth="2.5" strokeDasharray="3 3" />
      <circle cx="38" cy="9" r="5" fill="#f2b84b" />
    </>
  ),
  storage: (
    <>
      <rect x="13" y="3" width="22" height="42" rx="5" fill="#16203d" />
      <rect x="16" y="8" width="16" height="31" rx="2" fill="#eef3ff" />
      <rect x="16" y="27" width="16" height="12" fill="#3b6fd4" />
      <rect x="16" y="19" width="16" height="8" fill="#e0763a" />
      <circle cx="24" cy="42" r="1.5" fill="#dbe2f3" />
    </>
  ),
  relay: (
    <>
      <rect
        x="6"
        y="20"
        width="26"
        height="8"
        rx="4"
        fill="#f2b84b"
        stroke="#8d6a22"
        strokeWidth="2"
        transform="rotate(-25 19 24)"
      />
      <path d="M4 40 h40" stroke="#e0524f" strokeWidth="3" />
      <path d="M4 44 h40" stroke="#dbe2f3" strokeWidth="2" />
      <path d="M34 8 v14 M34 8 l9 3 l-9 3" fill="#e0524f" stroke="#16203d" strokeWidth="1.5" />
    </>
  ),
  recipe: (
    <>
      <ellipse cx="22" cy="30" rx="18" ry="8" fill="#9aa6c4" />
      <ellipse cx="22" cy="27" rx="16" ry="6" fill="#f2c46b" stroke="#c08a1e" strokeWidth="2" />
      <circle cx="17" cy="26" r="1.6" fill="#c08a1e" />
      <circle cx="26" cy="28" r="1.4" fill="#c08a1e" />
      <path d="M38 30 l8 -16" stroke="#52608a" strokeWidth="3" strokeLinecap="round" />
      <rect x="31" y="4" width="11" height="14" rx="2" fill="#fff" stroke="#3b6fd4" strokeWidth="2" />
      <rect x="32" y="11" width="9" height="6" fill="#cfe0ff" />
    </>
  ),
  pizza: (
    <>
      <circle cx="24" cy="24" r="19" fill="#f2c46b" stroke="#c08a1e" strokeWidth="2" />
      <circle cx="24" cy="24" r="15" fill="#e0763a" />
      <path d="M24 24 L24 5 A19 19 0 0 1 43 24 Z" fill="#fff" stroke="#dbe2f3" strokeWidth="1.5" />
      <path d="M24 24 L5 24 M24 24 L24 43" stroke="#c08a1e" strokeWidth="1.5" />
      <circle cx="16" cy="18" r="2.5" fill="#e0524f" />
      <circle cx="17" cy="31" r="2.5" fill="#e0524f" />
      <circle cx="30" cy="33" r="2.5" fill="#e0524f" />
    </>
  ),
  vote: (
    <>
      <rect x="8" y="22" width="32" height="22" rx="3" fill="#eef3ff" stroke="#3b6fd4" strokeWidth="2" />
      <rect x="16" y="20" width="16" height="4" rx="1" fill="#16203d" />
      <rect
        x="18"
        y="4"
        width="13"
        height="18"
        rx="1.5"
        fill="#fff"
        stroke="#52608a"
        strokeWidth="1.5"
        transform="rotate(8 24 13)"
      />
      <path d="M21 12 l3 3 l5 -6" fill="none" stroke="#2fae6b" strokeWidth="2.5" />
    </>
  ),
  pocket: (
    <>
      <rect x="5" y="14" width="38" height="26" rx="5" fill="#2fae6b" stroke="#1d7a49" strokeWidth="2" />
      <rect x="29" y="22" width="14" height="10" rx="3" fill="#cfe8d6" stroke="#1d7a49" strokeWidth="1.5" />
      <circle cx="34" cy="27" r="2" fill="#1d7a49" />
      <circle cx="14" cy="10" r="6" fill="#f2b84b" stroke="#8d6a22" strokeWidth="1.5" />
    </>
  ),
  battery: (
    <>
      <rect x="4" y="14" width="36" height="20" rx="4" fill="#fff" stroke="#16203d" strokeWidth="2.5" />
      <rect x="40" y="20" width="4" height="8" rx="1" fill="#16203d" />
      <rect x="7" y="17" width="10" height="14" rx="1.5" fill="#2fae6b" />
      <path d="M25 16 l-5 9 h5 l-3 8 l8 -11 h-5 l3 -6 Z" fill="#f2b84b" stroke="#8d6a22" strokeWidth="1" />
    </>
  ),
  tank: (
    <>
      <rect x="8" y="10" width="22" height="34" rx="3" fill="#e0524f" stroke="#a8501f" strokeWidth="2" />
      <rect x="12" y="14" width="14" height="10" rx="1.5" fill="#fff" />
      <path d="M30 18 h6 l4 6 v14 q0 4 -4 4" fill="none" stroke="#16203d" strokeWidth="2.5" />
      <rect x="4" y="42" width="30" height="4" rx="1" fill="#52608a" />
    </>
  ),
  playlist: (
    <>
      <path d="M10 28 V20 a14 14 0 0 1 28 0 v8" fill="none" stroke="#16203d" strokeWidth="3.5" />
      <rect x="6" y="26" width="9" height="15" rx="4" fill="#3b6fd4" />
      <rect x="33" y="26" width="9" height="15" rx="4" fill="#3b6fd4" />
      <path d="M20 26 v10 M24 22 v18 M28 28 v6" stroke="#e0524f" strokeWidth="2.5" strokeLinecap="round" />
    </>
  ),
  bottles: (
    <>
      <rect x="4" y="12" width="20" height="32" rx="4" fill="#cfe4ff" stroke="#3b6fd4" strokeWidth="2" />
      <rect x="9" y="6" width="10" height="7" rx="2" fill="#3b6fd4" />
      <rect x="4" y="24" width="20" height="20" rx="4" fill="#3b6fd4" opacity=".55" />
      <rect x="30" y="20" width="12" height="24" rx="4" fill="#fff" stroke="#19a3a8" strokeWidth="2" />
      <rect x="33" y="15" width="6" height="6" rx="1.5" fill="#19a3a8" />
      <rect x="30" y="28" width="12" height="16" rx="4" fill="#19a3a8" opacity=".6" />
    </>
  ),
  paint: (
    <>
      <path d="M8 16 h24 v24 q0 4 -4 4 h-16 q-4 0 -4 -4 Z" fill="#fff" stroke="#52608a" strokeWidth="2" />
      <path d="M8 16 h24 v8 h-24 Z" fill="#7b5bd6" />
      <path d="M14 24 v6 q0 3 2 3 q2 0 2 -3 v-6" fill="#7b5bd6" />
      <rect
        x="32"
        y="4"
        width="8"
        height="18"
        rx="2"
        fill="#f2b84b"
        stroke="#8d6a22"
        strokeWidth="1.5"
        transform="rotate(20 36 13)"
      />
    </>
  ),
  cup: (
    <>
      <path d="M10 8 h24 l-3 34 q0 2 -2 2 h-14 q-2 0 -2 -2 Z" fill="#fff" stroke="#3b6fd4" strokeWidth="2" />
      <path d="M12 26 h20 l-1.5 16 q0 2 -2 2 h-13 q-2 0 -2 -2 Z" fill="#cfe4ff" />
      <path d="M26 14 h6 M26 20 h6 M26 26 h6 M26 32 h6" stroke="#2a54a8" strokeWidth="1.5" />
      <path d="M34 14 q8 2 6 10 q-2 6 -7 6" fill="none" stroke="#3b6fd4" strokeWidth="2" />
    </>
  ),
  cake: (
    <>
      <rect x="6" y="20" width="36" height="22" rx="3" fill="#f7b6c8" stroke="#c0607d" strokeWidth="2" />
      <path d="M6 28 h36" stroke="#fff" strokeWidth="3" />
      <path d="M24 20 v22" stroke="#c0607d" strokeWidth="1.5" strokeDasharray="2 2" />
      <rect x="22" y="10" width="4" height="10" rx="1" fill="#3b6fd4" />
      <path d="M24 4 q3 3 0 6 q-3 -3 0 -6 Z" fill="#f2b84b" />
    </>
  ),
  download: (
    <>
      <rect x="4" y="30" width="40" height="10" rx="5" fill="#eef3ff" stroke="#3b6fd4" strokeWidth="2" />
      <rect x="4" y="30" width="30" height="10" rx="5" fill="#3b6fd4" />
      <path d="M24 4 v18 M16 15 l8 8 l8 -8" fill="none" stroke="#16203d" strokeWidth="3" strokeLinecap="round" />
    </>
  ),
  screen: (
    <>
      <rect x="4" y="8" width="40" height="26" rx="3" fill="#16203d" />
      <rect x="7" y="11" width="34" height="20" rx="1.5" fill="#cfe0ff" />
      <circle cx="24" cy="21" r="7" fill="#fff" stroke="#e0763a" strokeWidth="2" />
      <path d="M24 16 v5 h4" fill="none" stroke="#e0763a" strokeWidth="2" />
      <rect x="16" y="36" width="16" height="4" rx="1" fill="#52608a" />
    </>
  ),
};

/** The picture of a situation, at `size` px. */
export const Picture = ({ id, size = 30 }) => (
  <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true" className="sh-pic">
    {ART[id] ?? ART.free}
  </svg>
);
