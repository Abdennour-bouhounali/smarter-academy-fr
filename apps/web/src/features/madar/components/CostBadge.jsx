import { HEART_PATH } from './HeartsRow';

/** « −1 ❤ » : ce que coûte un geste. */
export default function CostBadge({ className = '' }) {
  return (
    <span className={`inline-flex items-center gap-1 rounded-full bg-white px-2 py-0.5 text-[14px] font-black leading-tight text-[#14384a] ${className}`} style={{ border: '2px solid #14384a' }}>
      <span>−1</span>
      <svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true"><path d={HEART_PATH} fill="#f2708a" stroke="#14384a" strokeWidth="2" /></svg>
    </span>
  );
}
