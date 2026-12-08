/**
 * KIT2D — WHAT HE KNOWS, kept through a 2D lesson game and after it. PURE, names no lesson and no world (GAME_WORLD.md
 * §0 A18, « kit2d »). Born in « Ligne Express » (owner, 2026-12-07: « execute the plan » —
 * `docs/reports/ligne-express-lesson-structure-plan.html`); moved here on 2026-12-08 for every flat world.
 * `OUTING_NAMES` are the default names of the later outings; a world may show its own.
 *
 * Three things the lesson remembers, saved under `learn`:
 *   - SKILLS: for each key of the lesson (its four windows), the FORMS he succeeded in at his first try — `choose` (a
 *     parcel), `predict` (a number he typed, then the world ran it), `reverse` (the x that gives a value), `decide`
 *     (linear or not), `explain` (« parce que »), `write` (a brevet copy), `read` (the same thing read in another
 *     representation: the coefficient on the line at the abscissa 1). A level 0–3: à découvrir, découvert (he lived
 *     the place), réussi (two different forms), solide (an outing on a later day — never the same evening).
 *   - MISTAKE FAMILIES: a wrong answer belongs to a family (he adds instead of multiplying, he divides upside down…).
 *     The first of a family gets its reason, as before; the SECOND since the last repair opens a repair gesture.
 *   - THE EVENING: the opening question's answer before and after, the day he finished, the outings done since.
 * Nothing here ever goes down: a level reached stays, a form succeeded stays (owner, 2026-12-07: « score only goes up »).
 */

export const FORMS = ['choose', 'predict', 'reverse', 'read', 'decide', 'explain', 'write'];
export const LEVELS = ['À découvrir', 'Découvert', 'Réussi', 'Solide'];
/** The outings' names, in order (`OUTING_DAYS`). */
export const OUTING_NAMES = [
  'La tournée du lendemain',
  'La tournée des trois jours',
  'La tournée de la semaine',
  'Avant le brevet',
];
/** The outings after the evening: days after the day he finished. */
export const OUTING_DAYS = [1, 3, 7, 21];
/** A day number from a date (local days since 1970): what « tomorrow » is counted with. */
export const dayOf = (date = new Date()) => Math.floor((date.getTime() - date.getTimezoneOffset() * 60000) / 86400000);

/** The saved state made whole: every skill and every family of the lesson has its entry. */
export function learningOf(old, skillKeys, familyIds) {
  const skills = {};
  skillKeys.forEach((k) => {
    const o = old?.skills?.[k];
    skills[k] = {
      seen: Boolean(o?.seen),
      forms: Array.isArray(o?.forms) ? FORMS.filter((f) => o.forms.includes(f)) : [],
      solid: Boolean(o?.solid),
    };
  });
  const families = {};
  familyIds.forEach((id) => {
    const o = old?.families?.[id];
    const met = Math.max(0, Math.floor(o?.met ?? 0));
    families[id] = {
      met,
      since: Math.min(met, Math.max(0, Math.floor(o?.since ?? 0))),
      repaired: Math.max(0, Math.floor(o?.repaired ?? 0)),
    };
  });
  const answer = (v) => (['yes', 'no', 'unsure'].includes(v) ? v : null);
  return {
    skills,
    families,
    opening: answer(old?.opening),
    closing: answer(old?.closing),
    done: Number.isFinite(old?.done) ? old.done : null,
    outings: Array.isArray(old?.outings) ? old.outings.filter(Number.isFinite).slice(0, OUTING_DAYS.length) : [],
  };
}

/** 0 à découvrir · 1 découvert · 2 réussi (two forms) · 3 solide (an outing). */
export function levelOf(L, key) {
  const s = L.skills[key];
  if (!s) return 0;
  if (s.solid) return 3;
  if (s.forms.length >= 2) return 2;
  return s.seen || s.forms.length ? 1 : 0;
}

/**
 * A level as three bars (découvert · réussi · solide) and its word: the map's and the end card's drawing of it.
 * `prefix`: the world's class prefix (Ligne Express, the first user: `lx`, the default).
 */
export const barsOf = (level, prefix = 'lx') =>
  `<span class="${prefix}-mastery" data-${prefix}-mastery="${level}" title="${LEVELS[level]} — trois barres : découvert, réussi, solide">${[
    1, 2, 3,
  ]
    .map((k) => `<i class="${k <= level ? 'is-on' : ''}"></i>`)
    .join('')}<em>${LEVELS[level]}</em></span>`;

/** He lived the place of this skill. */
export function seen(L, key) {
  if (!L.skills[key] || L.skills[key].seen) return L;
  return { ...L, skills: { ...L.skills, [key]: { ...L.skills[key], seen: true } } };
}

/** A first-try success in a form: the form is kept (never taken back). */
export function succeeded(L, key, form) {
  const s = L.skills[key];
  if (!s || !FORMS.includes(form) || s.forms.includes(form)) return seen(L, key);
  return { ...L, skills: { ...L.skills, [key]: { ...s, seen: true, forms: [...s.forms, form] } } };
}

/** A mistake of a family: `repair` is true at the second one since the last repair. */
export function missed(L, family) {
  const f = L.families[family];
  if (!f) return { L, repair: false };
  const next = { ...f, met: f.met + 1, since: f.since + 1 };
  return { L: { ...L, families: { ...L.families, [family]: next } }, repair: next.since >= 2 };
}

/** The repair gesture done: the family's count starts again. */
export function repaired(L, family) {
  const f = L.families[family];
  if (!f) return L;
  return { ...L, families: { ...L.families, [family]: { ...f, since: 0, repaired: f.repaired + 1 } } };
}

/** His answer to the opening question, by instinct (kept the first time only), and his answer at the end. */
export const opened = (L, answer) => (L.opening === null ? { ...L, opening: answer } : L);
export const closed = (L, answer) => ({ ...L, closing: answer });

/** The families he met, the most met first: [{ id, met, repaired }]. */
export const familiesMet = (L) =>
  Object.entries(L.families)
    .filter(([, f]) => f.met > 0)
    .map(([id, f]) => ({ id, met: f.met, repaired: f.repaired }))
    .sort((a, b) => b.met - a.met);

/** The stars of the evening, from the skills: 3 when all are « réussi », 2 for half, 1 for an evening finished. */
export function starsOf(L, keys) {
  const good = keys.filter((k) => levelOf(L, k) >= 2).length;
  return good === keys.length ? 3 : good >= Math.ceil(keys.length / 2) ? 2 : 1;
}

/** The evening is finished today (kept the first time only: the outings count from it). */
export const finished = (L, today) => (L.done === null ? { ...L, done: today } : L);

/** The outing that waits today: its index in `OUTING_DAYS`, or -1 (none due, or all done). */
export function outingDue(L, today) {
  if (L.done === null) return -1;
  const k = L.outings.length;
  if (k >= OUTING_DAYS.length) return -1;
  return today - L.done >= OUTING_DAYS[k] ? k : -1;
}

/** The day the next outing opens, or null. */
export function nextOutingDay(L) {
  if (L.done === null || L.outings.length >= OUTING_DAYS.length) return null;
  return L.done + OUTING_DAYS[L.outings.length];
}

/**
 * An outing done today: it is kept, and every skill whose question he got right becomes solid; one he missed keeps
 * its level (nothing goes down).
 */
export function outingDone(L, today, rightKeys) {
  const skills = { ...L.skills };
  rightKeys.forEach((k) => {
    if (skills[k]) skills[k] = { ...skills[k], seen: true, solid: true };
  });
  return { ...L, skills, outings: [...L.outings, today].slice(0, OUTING_DAYS.length) };
}

/**
 * ONE advice at the end, the most useful: the weakest skill under « réussi » → its place again; else the next outing;
 * else the exam training.
 */
export function adviceOf(L, keys) {
  const weak = keys.map((k) => [k, levelOf(L, k)]).sort((a, b) => a[1] - b[1])[0];
  if (weak && weak[1] < 2) return { kind: 'redo', key: weak[0] };
  if (L.outings.length < OUTING_DAYS.length) return { kind: 'outing', day: nextOutingDay(L) };
  return { kind: 'train' };
}
