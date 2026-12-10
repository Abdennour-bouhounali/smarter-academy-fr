import { HEART_PATH } from './HeartsRow';

/** « −1 ❤ » : ce que coûte un geste. */
export default function CostBadge({ className = '' }) {
  return (
    <span className={`inline-flex items-center gap-1 rounded-full bg-white px-2 py-0.5 text-[13px] font-black leading-tight text-[#16203d] ${className}`} style={{ border: '2px solid #2a50c8' }}>
      <span>−1</span>
      <svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true"><path d={HEART_PATH} fill="#e86fa3" stroke="#3b6cf6" strokeWidth="2" /></svg>
    </span>
  );
}
