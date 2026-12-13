/**
 * THE COUNTDOWN TO THE BREVET (owner's map, 2026-12-13: « a countdown to 28 June »), written the hub's way and calm: the
 * day by its name, then how far — in weeks while it is far, in days in the last fortnight. Never a « J-197 », never
 * seconds. PURE: the date comes from the server (`BrevetReadinessService::exam()`, config `family.brevet_date`), never
 * from here.
 */
import { LOCALE, TIME_ZONE } from '../../locale';

const NB = ' ';

/** « lundi 28 juin » from « 2027-06-28 ». */
function dayLabel(iso) {
  const d = new Date(`${iso}T12:00:00Z`);
  if (Number.isNaN(d.getTime())) return '';
  return new Intl.DateTimeFormat(LOCALE, { weekday: 'long', day: 'numeric', month: 'long', timeZone: TIME_ZONE }).format(d);
}

/** « juin », « 28 » — what the calendar sheet shows. */
function sheetOf(iso) {
  const d = new Date(`${iso}T12:00:00Z`);
  if (Number.isNaN(d.getTime())) return null;
  const f = (o) => new Intl.DateTimeFormat(LOCALE, { ...o, timeZone: TIME_ZONE }).format(d);
  return { month: f({ month: 'long' }), day: f({ day: 'numeric' }), weekday: f({ weekday: 'long' }) };
}

/** « dans 28 semaines », « dans 9 jours », « demain », « aujourd’hui ». */
export function howFar(daysLeft) {
  const d = Math.max(0, Math.floor(Number(daysLeft) || 0));
  if (d === 0) return 'c’est aujourd’hui';
  if (d === 1) return 'demain';
  if (d < 14) return `dans ${d}${NB}jours`;
  const w = Math.floor(d / 7);
  return `dans ${w}${NB}semaines`;
}

/**
 * What the countdown says, or null without a date: `{ title, day, far, sheet }` —
 * « Le brevet de maths », « lundi 28 juin », « dans 28 semaines ».
 */
export function countdownOf(exam) {
  if (!exam?.date) return null;
  const sheet = sheetOf(exam.date);
  if (!sheet) return null;
  return { title: 'Le brevet de maths', day: dayLabel(exam.date), far: howFar(exam.daysLeft), sheet };
}
