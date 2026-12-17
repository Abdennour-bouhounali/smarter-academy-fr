/**
 * THE STUDY PLAN, PURE (owner, 2026-12-13: « the diagnostic must also be practical: helping the student planning his
 * studies, know every time what to do »; the validated mockup `docs/reports/mockups/boussole-jeu.html`, tabs 7, 8, 10).
 * No React, no storage, no request: the server's payload (`GET /plan`) in, the words and the positions of the page out. The server decides WHAT is planned; this file only says it.
 *
 * Dates are the server's `YYYY-MM-DD` strings (the school's days); they are counted in UTC so that no time zone and no
 * change of hour moves a day. A weekday is ISO: 1 = Monday … 7 = Sunday.
 */
import { T, bare } from './text';

const DAY_MS = 86400000;
const parse = (iso) => {
  const [y, m, d] = String(iso).split('-').map(Number);
  return Date.UTC(y, m - 1, d);
};

/** How many days from `from` to `to` (negative when `to` is before). */
export const diffDays = (from, to) => Math.round((parse(to) - parse(from)) / DAY_MS);
/** The date `n` days after `date`. */
const addDays = (date, n) => new Date(parse(date) + n * DAY_MS).toISOString().slice(0, 10);
/** The ISO weekday of a date: 1 = Monday … 7 = Sunday. */
export const weekdayOf = (date) => ((new Date(parse(date)).getUTCDay() + 6) % 7) + 1;
/** « lundi » … « dimanche ». */
export const weekdayName = (date) => T.weekdays[weekdayOf(date) - 1];
const cap = (s) => (s ? s[0].toUpperCase() + s.slice(1) : s);

/** « aujourd’hui », « demain », « dans 3 jours », « hier », « il y a 2 jours ». */
export function relDay(date, today) {
  const n = diffDays(today, date);
  if (n === 0) return T.rel.today;
  if (n === 1) return T.rel.tomorrow;
  if (n === -1) return T.rel.yesterday;
  return n > 0 ? T.rel.inDays(n) : T.rel.daysAgo(-n);
}

/** The name a departure carries: « Aujourd’hui », else its weekday (« Samedi »). */
export const dayTitle = (date, today) => (date === today ? cap(T.rel.today) : cap(weekdayName(date)));

/** « 1 séance sur 3 ». */
export const sessionsLine = (done, total) => T.sessions(done, total);

/** Is the test (a « contrôle ») ahead of this date and about this chapter? */
export const beforeTest = (date, unitCode, test) =>
  Boolean(test?.on && test.unit?.code && test.unit.code === unitCode && diffDays(date, test.on) > 0);

/**
 * One departure of « PROCHAINS DÉPARTS » / « Cette semaine »: `day` (its title), `chip` (its state in words), `tone`
 * (`now`, `done`, `missed`, `ctrl` or ''). A session of the week: `{ date, state, unit }`.
 */
export function departure(session, today, test = null) {
  const day = dayTitle(session.date, today);
  if (session.state === 'done') return { day, chip: T.chip.done, tone: 'done' };
  if (session.state === 'missed') return { day, chip: T.chip.missed, tone: 'missed' };
  if (session.state === 'today' || session.date === today) return { day, chip: T.chip.now, tone: 'now' };
  if (beforeTest(session.date, session.unit?.code, test)) return { day, chip: T.chip.beforeTest, tone: 'ctrl' };
  return { day, chip: relDay(session.date, today), tone: '' };
}

/** Why this chapter today, in one line. */
export function whyLine(why, { test = null } = {}) {
  if (why === 'test' && test?.on) return T.why.test(weekdayName(test.on));
  return T.why[why] ?? '';
}

/** What a step of the session is, in words (the board's lines). */
export function stepLabel(step) {
  switch (step?.kind) {
    case 'lesson':
      return T.step.lesson;
    case 'revision':
      return T.step.revision;
    case 'practice':
      return T.step.practice(step.count ?? 0);
    case 'point':
      return T.step.point(step.count ?? 0);
    case 'game':
      return T.step.game;
    default:
      return '';
  }
}

/** What a step of the session is, in a word or two (on its crate). */
export const stepName = (step) => (T.crate[step?.kind] ?? T.crate.lesson)(step?.count ?? 0);

/** The button of a station of the session. */
export const stepGo = (step) => T.go[step?.kind] ?? T.go.lesson;

/** « 15 minutes : la leçon-jeu, 8 questions, puis le point. » — the session in one sentence. */
export function stepsSummary(steps, minutes) {
  const bits = (steps ?? []).map((s) => T.bit[s.kind]?.(s.count ?? 0)).filter(Boolean);
  if (!bits.length) return T.minutesOnly(minutes);
  const list = bits.length === 1 ? bits[0] : `${bits.slice(0, -1).join(', ')}, ${T.then} ${bits[bits.length - 1]}`;
  return T.summary(minutes, list);
}

/** The minutes of the whole session (the steps', else the plan's). */
export const sessionMinutes = (steps, fallback) => {
  const sum = (steps ?? []).reduce((n, s) => n + (Number(s.minutes) || 0), 0);
  return sum > 0 ? sum : fallback;
};

/**
 * What « Aujourd'hui » shows first: `off` (no board: the flag, the grade, the request failed), `notReady` (his boussole
 * is not finished), `session`, `done`, `missed`, `rest` (nothing today).
 */
export function homeState(plan) {
  if (!plan || plan.enabled === false) return 'off';
  if (plan.ready === false) return 'notReady';
  const s = plan.now?.state;
  if (s === 'session' || s === 'done' || s === 'missed') return s;
  return 'rest';
}

/** The next departure after today: `{ date, unit }` or null — from `next`, else the week's planned sessions. */
export function nextDeparture(plan) {
  const today = plan?.today;
  const fromNext = (plan?.next ?? []).find((d) => !today || diffDays(today, d.date) > 0);
  if (fromNext) return fromNext;
  const s = (plan?.week?.sessions ?? []).find((x) => x.state === 'planned' && (!today || diffDays(today, x.date) > 0));
  if (s) return s;
  return plan?.now?.nextOn ? { date: plan.now.nextOn, unit: null } : null;
}

/**
 * « PROCHAINS DÉPARTS »: today's session (while it is one), then the next planned days — three at most, in order.
 * Each as a session of the week: `{ date, state, unit }`.
 */
export function upcoming(plan) {
  const today = plan?.today;
  const out = [];
  const s = plan?.now?.state;
  if (today && (s === 'session' || s === 'done'))
    out.push({ date: today, state: s === 'done' ? 'done' : 'today', unit: plan.now.unit });
  for (const d of plan?.next ?? []) {
    if (today && diffDays(today, d.date) <= 0) continue;
    if (!out.some((o) => o.date === d.date)) out.push({ date: d.date, state: 'planned', unit: d.unit });
  }
  return out.sort((a, b) => diffDays(b.date, a.date)).slice(0, 3);
}

/**
 * The day a missed session can move to (« Plutôt samedi »): the server takes a day from today to the end of the week
 * that has no session planned and no session row (409 / 422 otherwise) — the first free day after today, else null.
 */
export function deferDay(plan) {
  const today = plan?.today;
  const end = plan?.week?.to;
  if (!today) return null;
  const taken = new Set((plan.week?.sessions ?? []).map((x) => x.date));
  const free = (plan.days ?? []).find(
    (d) =>
      diffDays(today, d.date) > 0 &&
      (!end || diffDays(d.date, end) >= 0) &&
      !d.planned &&
      !d.done &&
      !taken.has(d.date),
  );
  return free?.date ?? null;
}

/** « samedi, Thalès » or « samedi ». */
export const departureWords = (dep) =>
  dep ? (dep.unit?.title ? `${weekdayName(dep.date)}, ${dep.unit.title}` : weekdayName(dep.date)) : '';

/* ---------- his week on the water, Monday to Sunday ---------- */

/**
 * The seven days of THIS week: `{ weekday, name, date, today, tone, unit, planned, test }`. `tone`: `done`, `missed`,
 * `today`, `planned`, `later` (nothing left on that day this week, a session on it from the next one) or `free`.
 * `planned`: the day is one of his session days (the server's `days`, which run from today). `unit`: what the day holds.
 */
export function weekLine(plan) {
  const today = plan?.today;
  if (!today) return [];
  const from = plan.week?.from ?? addDays(today, 1 - weekdayOf(today));
  return T.weekdays.map((name, k) => {
    const weekday = k + 1;
    const date = addDays(from, k);
    const day = (plan.days ?? []).find((d) => d.weekday === weekday) ?? null;
    const here = day?.date === date;
    const session = (plan.week?.sessions ?? []).find((s) => s.date === date) ?? null;
    const planned = Boolean(day?.planned);
    const done = session?.state === 'done' || Boolean(here && day.today && day.done);
    let tone = 'free';
    if (done) tone = 'done';
    else if (session?.state === 'missed') tone = 'missed';
    else if (session || (here && planned)) tone = date === today ? 'today' : 'planned';
    else if (planned) tone = 'later';
    const unit = session?.unit ?? (plan.next ?? []).find((d) => d.date === day?.date)?.unit ?? null;
    return { weekday, name: cap(name), date, today: date === today, tone, unit, planned, test: Boolean(here && day.test) };
  });
}

/** What a day of the week holds, in one line: « Samedi : Thalès, dans 3 jours. » */
export function dayHolds(day, today) {
  const name = dayTitle(day.date, today);
  if (day.tone === 'free') return `${T.holds(name, T.free)}.`;
  const title = day.unit?.title ?? T.oneSession;
  if (day.tone === 'later') return `${T.holds(name, title)}, ${relDay(addDays(day.date, 7), today)}.`;
  const state = day.tone === 'done' || day.tone === 'missed' ? bare(T.chip[day.tone]) : day.today ? '' : relDay(day.date, today);
  return `${T.holds(name, title)}${state ? `, ${state}` : ''}.`;
}

/* ---------- his session days: moving a session ---------- */

/** Can this day's session be moved? Today's own cannot, once started or done. */
export const canMoveDay = (day, { started = false } = {}) =>
  Boolean(day?.planned) && !(day.today && (started || day.done));

/**
 * The weekdays after moving the session of `from` to `to` (ISO weekdays), sorted — or null when the move is not one
 * (same day, `from` not planned, `to` already planned, not three distinct days after).
 */
export function moveWeekday(weekdays, from, to) {
  const set = new Set(weekdays ?? []);
  if (from === to || !set.has(from) || set.has(to) || to < 1 || to > 7) return null;
  set.delete(from);
  set.add(to);
  const out = [...set].sort((a, b) => a - b);
  return out.length === 3 ? out : null;
}

/**
 * The next tap on a day of the week: `{ selected, weekdays, say }` — `weekdays` set only when a move is made, `say` the
 * key of Zéro's line (`pickFree`, `cannotMove`, `moved`, `picked`, '' when a selection is undone).
 */
export function tapDay(days, selected, weekday, { started = false, weekdays = [] } = {}) {
  const day = (days ?? []).find((d) => d.weekday === weekday);
  if (!day) return { selected, weekdays: null, say: '' };
  if (selected === weekday) return { selected: null, weekdays: null, say: '' };
  if (day.planned) {
    if (!canMoveDay(day, { started })) return { selected: null, weekdays: null, say: 'cannotMove' };
    return { selected: weekday, weekdays: null, say: 'picked' };
  }
  if (selected == null) return { selected: null, weekdays: null, say: 'pickFree' };
  const next = moveWeekday(weekdays, selected, weekday);
  return next ? { selected: null, weekdays: next, say: 'moved' } : { selected: null, weekdays: null, say: '' };
}

/* ---------- « Contrôle demain ? 15 minutes. » ---------- */

/** The three answers of « C'est pour quand ? », in the order of time (not a question with a right answer). */
export const WHEN = ['tomorrow', 'soon', 'next_week'];

/**
 * The chapters of the door, in the year's order, those with a built lesson first: `{ id, title, number, open }` —
 * `isOpen(unit)` says whether a lesson of the chapter is playable (else « Bientôt », not pickable).
 */
export function eveChapters(units, isOpen) {
  const all = (units ?? []).map((u) => ({
    id: u.id,
    title: u.title,
    number: u.number ?? null,
    open: Boolean(isOpen(u)),
  }));
  return [...all.filter((u) => u.open), ...all.filter((u) => !u.open)];
}

/** Is today's session the eve of his test (the test is tomorrow, on this session's chapter)? */
export const isTestEve = (plan) =>
  Boolean(
    plan?.test?.on &&
      plan.today &&
      plan.now?.unit?.code &&
      plan.test.unit?.code === plan.now.unit.code &&
      diffDays(plan.today, plan.test.on) === 1,
  );

/* ---------- the session, step by step ---------- */

/** The key of a day's ticks in the session storage. */
export const sessionKey = (date) => `sa_plan_session_${date}`;
/** The first step not yet gone to, or `steps.length` when every one was. */
export const currentStep = (steps, ticked) => {
  const done = new Set(ticked ?? []);
  const k = (steps ?? []).findIndex((_, i) => !done.has(i));
  return k === -1 ? (steps ?? []).length : k;
};
export const hasPoint = (steps) => (steps ?? []).some((s) => s.kind === 'point');

/* ---------- « D'ici le brevet » ---------- */

/**
 * The way to the brevet, laid on `width` px: the months (a tick at each 1st), the periods as bars, « Tu es ici » at
 * today, the flag at the exam. Positions are fractions of [today, exam] times `width`.
 */
export function brevetStrip(periods, today, exam, width) {
  if (!exam?.date || !today) return null;
  const span = Math.max(1, diffDays(today, exam.date));
  const at = (date) => Math.max(0, Math.min(1, diffDays(today, date) / span)) * width;
  const months = [];
  let [y, m] = today.split('-').map(Number);
  // the label of a month sits in the middle of its part of the strip
  for (let guard = 0; guard < 24; guard++) {
    const first = `${y}-${String(m).padStart(2, '0')}-01`;
    const next = m === 12 ? `${y + 1}-01-01` : `${y}-${String(m + 1).padStart(2, '0')}-01`;
    const a = at(diffDays(today, first) < 0 ? today : first);
    const b = at(diffDays(next, exam.date) < 0 ? exam.date : next);
    if (b - a > 1) months.push({ x: (a + b) / 2, label: T.months[m - 1] });
    if (diffDays(next, exam.date) <= 0) break;
    m += 1;
    if (m > 12) {
      m = 1;
      y += 1;
    }
  }
  const bars = (periods ?? [])
    .map((p) => ({
      key: p.key,
      x: at(p.from),
      w: Math.max(0, at(p.to) - at(p.from)),
      label: T.period[p.key]?.(p.count ?? 0) ?? '',
    }))
    .filter((p) => p.w > 0);
  return { months, bars, weeks: exam.weeks ?? Math.round(span / 7) };
}

/* ---------- « Ce que voit ton parent » ---------- */

/** Every answer of every check, newest check first: `{ key, when, kind, unit, lesson, content, result }`. */
export function detailRows(checks) {
  const sorted = [...(checks ?? [])].sort((a, b) =>
    String(b.finishedAt ?? '').localeCompare(String(a.finishedAt ?? '')),
  );
  return sorted.flatMap((c) =>
    (c.answers ?? []).map((a, k) => ({
      key: `${c.uuid}:${k}`,
      when: c.finishedAt ?? null,
      kind: c.kind,
      unit: a.unit,
      lesson: a.lesson,
      content: a.content,
      result: a.result,
    })),
  );
}

/** A result's words and tone: réussi / à revoir / pas sûr. */
export const resultChip = (result) => ({
  label: T.result[result] ?? T.result.unsure,
  tone: T.result[result] ? result : 'unsure',
});
