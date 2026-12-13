/**
 * The countdown to the brevet, drawn: a tear-off calendar whose top sheet is the brevet's day (the sheets already torn lie
 * behind it), and the words beside it — « Le brevet de maths · lundi 28 juin · dans 28 semaines ». Calm on purpose: the
 * hub's blue and cream, no red, nothing that ticks. Drawn only when the server gave a date (`useExamDate`).
 */
import { countdownOf } from './countdown';
import './brevet.css';

function calendar(sheet) {
  const esc = (s) => String(s).replace(/[&<>"]/g, '');
  const ring = (x) =>
    `<rect x="${x - 3}" y="2" width="6" height="16" rx="3" fill="#fff" stroke="#3b6cf6" stroke-width="2.5"/>`;
  return `<svg viewBox="0 0 110 120" aria-hidden="true">
    <rect x="12" y="14" width="88" height="98" rx="10" fill="#e7ecff" stroke="#3b6cf6" stroke-width="3" transform="rotate(-6 56 63)"/>
    <rect x="10" y="12" width="88" height="98" rx="10" fill="#f3f5fd" stroke="#3b6cf6" stroke-width="3" transform="rotate(4 54 61)"/>
    <rect x="8" y="10" width="92" height="102" rx="10" fill="#fff" stroke="#3b6cf6" stroke-width="3.5"/>
    <path d="M8 20a10 10 0 0 1 10-10h72a10 10 0 0 1 10 10v14H8z" fill="#3b6cf6"/>
    <text x="54" y="29" text-anchor="middle" font-size="13" font-weight="700" fill="#fff" letter-spacing="1.2">${esc(sheet.month).toUpperCase()}</text>
    <text x="54" y="80" text-anchor="middle" font-size="44" font-weight="700" fill="#16203d">${esc(sheet.day)}</text>
    <text x="54" y="100" text-anchor="middle" font-size="13" font-weight="700" fill="#3a4567">${esc(sheet.weekday)}</text>
    ${ring(30)}${ring(54)}${ring(78)}
  </svg>`;
}

/** @param {{ exam: {date: string, daysLeft: number}|null, className?: string, children?: React.ReactNode }} props */
export default function Countdown({ exam, className = '', children = null }) {
  const c = countdownOf(exam);
  // no date from the server: no countdown is drawn (never a date of our own) — what it carries stays
  if (!c) return children ? <div className={`bb-count bb-count-bare ${className}`}>{children}</div> : null;
  return (
    <div className={`bb-count ${className}`} data-brevet-countdown={exam.daysLeft}>
      <span className="bb-cal" dangerouslySetInnerHTML={{ __html: calendar(c.sheet) }} />
      <p className="bb-count-words">
        <small>{c.title}</small>
        <b>{c.day}</b>
        <em data-brevet-far>{c.far}</em>
      </p>
      {children}
    </div>
  );
}
