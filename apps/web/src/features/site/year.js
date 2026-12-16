/**
 * THE EXAMPLE YEAR of the parents' pages: twenty-eight Sundays up to the maths exam of the brevet 2027 (28 June, the
 * official calendar). Ines does not exist: the week's sessions and the chapters ready are invented, and the e-mail says
 * « Exemple ». Dates are computed in UTC: the page written at build time and the visitor's are the same.
 */
const DAY = 864e5;
const FIRST_SUNDAY = Date.UTC(2026, 11, 20);
const EXAM = Date.UTC(2027, 5, 28);
const SESSIONS = [3, 0, 1, 3, 3, 2, 3, 3, 0, 2, 3, 3, 3, 2, 3, 3, 1, 2, 3, 3, 3, 3, 2, 3, 3, 3, 3, 3];
const READY = [1, 1, 1, 2, 2, 3, 3, 4, 4, 4, 5, 5, 6, 6, 7, 7, 7, 8, 8, 9, 9, 10, 10, 11, 11, 12, 12, 12];
/** Which days of the week carry a session (0 = Monday), for 0 to 3 sessions. */
const ACTIVE = [[], [2], [1, 5], [1, 3, 5]];

const text = (time, options) =>
  new Date(time).toLocaleDateString('fr-FR', { ...options, timeZone: 'UTC' }).replace(/^1 /, '1er ');
const long = (time) => text(time, { day: 'numeric', month: 'long' }).replace(' ', ' ');

export const YEAR = SESSIONS.map((sessions, i) => {
  const sunday = FIRST_SUNDAY + i * 7 * DAY;
  return {
    sessions,
    active: ACTIVE[sessions],
    ready: READY[i],
    won: sessions > 0 && READY[i] > (READY[i - 1] ?? 0),
    day: long(sunday),
    from: long(sunday - 6 * DAY),
    daysLeft: Math.round((EXAM - sunday) / DAY),
    month: text(sunday, { month: 'short' }),
  };
});
/** The week the pages open on: an ordinary one, all its sessions done. */
export const FIRST_WEEK = 7;
