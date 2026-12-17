/**
 * The countdown to the brevet, a thing of the scene (founder, 2026-12-17: the look « Le port »): a tear-off calendar whose
 * top sheet is the brevet's day, and its plate — « Le brevet de maths, lundi 28 juin, dans 28 semaines ». Calm on
 * purpose: no red, nothing that ticks. Drawn only when the server gave a date (`useExamDate`), never a date of our own.
 */
import { countdownOf } from './countdown';
import './countdown.css';

const esc = (s) => String(s).replace(/[&<>"]/g, '');
const ring = (x) => `<path d="M${x} 4V20" stroke-width="6"/>`;
const calendar = (sheet) =>
  '<g stroke="var(--on)" stroke-width="3" stroke-linejoin="round" stroke-linecap="round" fill="none">' +
  '<rect x="10" y="14" width="92" height="100" rx="10" fill="var(--c5)" transform="rotate(4 56 64)"/>' +
  '<rect x="8" y="12" width="92" height="102" rx="10" fill="var(--card)"/>' +
  '<path d="M8 42V22Q8 12 18 12H90Q100 12 100 22V42Z" fill="var(--k1)"/>' +
  `${ring(34)}${ring(74)}</g>` +
  `<text class="pt-u" x="54" y="36" font-size="16" text-anchor="middle" style="fill:#fff">${esc(sheet.month)}</text>` +
  `<text class="pt-u" x="54" y="85" font-size="44" text-anchor="middle">${esc(sheet.day)}</text>` +
  `<text class="pt-v" x="54" y="105" font-size="16" text-anchor="middle">${esc(sheet.weekday)}</text>`;

/** @param {{ exam: {date: string, daysLeft: number}|null, className?: string }} props */
export default function Countdown({ exam, className = '' }) {
  const c = countdownOf(exam);
  if (!c) return null;
  return (
    <div className={`pt-cd ${className}`} data-brevet-countdown={exam.daysLeft}>
      <svg viewBox="0 0 110 118" aria-hidden="true" dangerouslySetInnerHTML={{ __html: calendar(c.sheet) }} />
      <p className="pt-card">
        <small>{c.title}</small>
        <b>{c.day}</b>
        <em data-brevet-far>{c.far}</em>
      </p>
    </div>
  );
}
