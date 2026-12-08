/**
 * The pictures of « L’atelier des séries »'s wall (SeriesAtelier.jsx): one small hand-drawn object per real series —
 * inline SVG, the lab's colours, nothing generated.
 */
const Svg = ({ children }) => (
  <svg viewBox="0 0 34 34" width="30" height="30" aria-hidden="true">
    {children}
  </svg>
);

export const PICTURES = {
  free: (
    <Svg>
      <rect x="5" y="20" width="5" height="9" rx="1.5" fill="#19a3a8" />
      <rect x="12" y="12" width="5" height="17" rx="1.5" fill="#19a3a8" />
      <rect x="19" y="16" width="5" height="13" rx="1.5" fill="#19a3a8" />
      <path d="M23 9 L29 3 L31 5 L25 11 L22 12 Z" fill="#f2b84b" stroke="#8d6a22" strokeWidth="1.2" />
    </Svg>
  ),
  temps: (
    <Svg>
      <rect x="14" y="3" width="7" height="20" rx="3.5" fill="#fff" stroke="#52608a" strokeWidth="1.6" />
      <rect x="16" y="10" width="3" height="14" rx="1.5" fill="#e0524f" />
      <circle cx="17.5" cy="26" r="5" fill="#e0524f" stroke="#52608a" strokeWidth="1.6" />
      <path d="M23 8 h4 M23 12 h3 M23 16 h4" stroke="#52608a" strokeWidth="1.4" />
    </Svg>
  ),
  marks: (
    <Svg>
      <path d="M8 3 h14 l5 5 v23 h-19 Z" fill="#fff" stroke="#52608a" strokeWidth="1.6" />
      <path d="M11 12 h11 M11 16 h9 M11 20 h11" stroke="#dbe2f3" strokeWidth="1.6" />
      <circle cx="21" cy="25" r="5" fill="none" stroke="#e0524f" strokeWidth="1.6" />
      <path d="M19 25.5 l1.6 1.6 3-3.4" fill="none" stroke="#e0524f" strokeWidth="1.6" />
    </Svg>
  ),
  school: (
    <Svg>
      <circle cx="9" cy="24" r="5.5" fill="none" stroke="#3b6fd4" strokeWidth="2" />
      <circle cx="26" cy="24" r="5.5" fill="none" stroke="#3b6fd4" strokeWidth="2" />
      <path d="M9 24 L15 14 L23 14 L26 24 M15 14 L18 24 L23 14" fill="none" stroke="#e0763a" strokeWidth="2" />
      <path d="M13 11 h5" stroke="#16203d" strokeWidth="2" strokeLinecap="round" />
    </Svg>
  ),
  plants: (
    <Svg>
      <path d="M17 30 V10" stroke="#2fae6b" strokeWidth="2.4" />
      <path d="M17 18 q-8 -2 -9 -8 q7 0 9 6 M17 14 q6 -4 10 -2 q-4 5 -10 4" fill="#7fd3a0" stroke="#2fae6b" />
      <circle cx="11" cy="23" r="4" fill="#e0524f" />
      <circle cx="23" cy="21" r="3.4" fill="#e0524f" />
      <rect x="9" y="29" width="16" height="4" rx="1" fill="#a8501f" />
    </Svg>
  ),
  basket: (
    <Svg>
      <circle cx="17" cy="17" r="12" fill="#f08a3c" stroke="#8a4b2a" strokeWidth="1.4" />
      <path
        d="M5 17 h24 M17 5 v24 M8.5 8.5 q6 8.5 0 17 M25.5 8.5 q-6 8.5 0 17"
        fill="none"
        stroke="#8a4b2a"
        strokeWidth="1.3"
      />
    </Svg>
  ),
  siblings: (
    <Svg>
      <circle cx="10" cy="11" r="4" fill="#f2b84b" />
      <circle cx="24" cy="11" r="4" fill="#19a3a8" />
      <circle cx="17" cy="19" r="3.2" fill="#7b5bd6" />
      <path d="M4 29 q6 -10 12 0 Z M18 29 q6 -10 12 0 Z" fill="#dbe2f3" stroke="#52608a" strokeWidth="1.2" />
      <path d="M12 31 q5 -8 10 0 Z" fill="#eef3ff" stroke="#52608a" strokeWidth="1.2" />
    </Svg>
  ),
  steps: (
    <Svg>
      <path d="M6 22 q0 -9 6 -9 q4 0 4 6 q0 6 -5 8 q-5 1 -5 -5 Z" fill="#3b6fd4" />
      <path d="M18 14 q0 -9 6 -9 q4 0 4 6 q0 6 -5 8 q-5 1 -5 -5 Z" fill="#19a3a8" />
      <circle cx="9" cy="30" r="2" fill="#3b6fd4" />
      <circle cx="21" cy="22" r="2" fill="#19a3a8" />
    </Svg>
  ),
  sprint: (
    <Svg>
      <circle cx="17" cy="19" r="11" fill="#fff" stroke="#52608a" strokeWidth="1.8" />
      <rect x="14" y="3" width="6" height="4" rx="1" fill="#52608a" />
      <path d="M17 19 L17 11 M17 19 L23 22" stroke="#e0524f" strokeWidth="2" strokeLinecap="round" />
      <circle cx="17" cy="19" r="1.6" fill="#16203d" />
    </Svg>
  ),
  sleep: (
    <Svg>
      <path d="M22 5 a11 11 0 1 0 8 17 a9 9 0 0 1 -8 -17 Z" fill="#f2b84b" stroke="#8d6a22" strokeWidth="1.2" />
      <path d="M6 6 h5 l-5 5 h5" fill="none" stroke="#7b5bd6" strokeWidth="1.6" />
    </Svg>
  ),
};
