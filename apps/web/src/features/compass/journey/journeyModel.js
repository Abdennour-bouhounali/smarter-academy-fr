/**
 * « Ma boussole » as a JOURNEY — the PURE part (tested in journeyModel.test.js). Mockup validated by the owner:
 * `docs/reports/mockups/boussole-jeu.html` (tabs 1–6). Contract: docs/architecture/YEAR_COMPASS.md §2 (France, 2026-12-13).
 *
 * Nothing here decides whether an answer is right: the SERVER serves, corrects and keeps the answers; the engine
 * (`packages/core/compass/engine.js`) replayed on them says what to ask next; the chapter states of the map are the
 * server's (`GET /student/parents/readiness`). What is decided here: which items a class makes the targets, where the
 * journey resumes, a round of eight stops, how a question is met (a shelter's screen or parcels on balloons), the order
 * the parcels are dealt in, the plan of the tram line.
 */
import { replay } from '@smarter-academy/core/compass/engine.js';
import { prereqsOf } from '@smarter-academy/core/compass/scope.js';
import { ITEMS, UNITS, LESSONS, homeLessonOf } from '@smarter-academy/core/curriculum/fr/net/learningNet.js';

/** A round has eight stops (owner's mockup: « a real round has 8 »). */
export const ROUND = 8;
/** The server's cap on the targets of one check (`config/compass.php › max_targets`). */
const MAX_TARGETS = 24;
/** The play stars: never sent anywhere. Honesty is not punished relative to guessing (« Pas sûr » > a wrong guess). */
export const STARS = { right: 3, wrong: 0, unsure: 1 };

const lessonByCode = new Map(LESSONS.map((l) => [l.code, l]));

/** The units of a grade, in the platform's order. */
export function unitsOf(grade, units = UNITS) {
  return units.filter((u) => u.grade === grade).sort((a, b) => a.order - b.order);
}

/** The unit an item is taught in (its home lesson's unit), or null. */
export function unitOfItem(itemId, { home = homeLessonOf, lessons = lessonByCode } = {}) {
  const h = home(itemId);
  if (!h) return null;
  return lessons.get(h.code)?.unit ?? h.unit ?? null;
}

/**
 * THE TARGETS of a check: the compass items whose home lesson belongs to the units he tapped (every unit of his grade
 * when he said « Je ne sais plus »: `units === null`), in chapter order, capped by the server's max. An item with no
 * question in `availability` is left out: its chapter stays tappable (it is about his class) but is never asked.
 * `net` = { items, units, home, lessons } — the delivered net by default, a test passes its own.
 */
export function targetsFor({ units, grade, availability, max = MAX_TARGETS, net = {} }) {
  const items = net.items ?? ITEMS;
  const allUnits = unitsOf(grade, net.units ?? UNITS);
  const lessons = net.lessons ?? lessonByCode;
  const home = net.home ?? homeLessonOf;
  const wanted = units === null || units === undefined ? new Set(allUnits.map((u) => u.code)) : new Set(units);
  const unitRank = new Map(allUnits.map((u, i) => [u.code, i]));
  const rows = [];
  items.forEach((it, rank) => {
    if (it.grade !== grade || !(availability?.[it.id]?.length > 0)) return;
    const h = home(it.id);
    const lesson = h ? lessons.get(h.code) : null;
    const unit = lesson?.unit ?? null;
    if (!unit || !wanted.has(unit) || !unitRank.has(unit)) return;
    rows.push({ id: it.id, u: unitRank.get(unit), l: lesson.order ?? 0, rank });
  });
  rows.sort((a, b) => a.u - b.u || a.l - b.l || a.rank - b.rank);
  return rows.slice(0, max).map((r) => r.id);
}

/** The items of ONE unit (« Le point »), in chapter order. */
export const pointTargets = ({ unit, grade, availability, net }) =>
  targetsFor({ units: [unit], grade, availability, net });

/** availability minus what the server said it has no more of (`compass_no_question` for an item and a level). */
export function hasQuestionIn(availability, missing = new Set()) {
  return (id, level) => Boolean(availability?.[id]?.includes(level)) && !missing.has(`${id}:${level}`);
}

/** The engine replayed on the server's answers, in rounds of eight. */
export function journeyView(session, availability, missing = new Set(), { prereqs = prereqsOf } = {}) {
  return replay({
    targets: session?.targets ?? [],
    prereqsOf: prereqs,
    answers: (session?.answers ?? []).map((a) => ({ ...a })),
    hasQuestion: hasQuestionIn(availability, missing),
    options: { roundSize: ROUND },
  });
}

/** What an answer was, for the petals and the feedback: right, wrong or unsure (« Pas sûr »). */
export const kindOf = (a) => (a.unsure ? 'unsure' : a.correct ? 'right' : 'wrong');

/**
 * WHERE THE JOURNEY RESUMES, from the answers alone (`asked`) and the engine's verdict: the round, the stop in it, the
 * petals already won in this round, and whether the round has just ended (he chose nothing yet: « Fin de manche »).
 */
export function positionOf(answers = [], { finished = false } = {}) {
  const asked = answers.length;
  const roundEnded = asked > 0 && asked % ROUND === 0 && !finished;
  const round = roundEnded ? asked / ROUND : Math.floor(asked / ROUND) + 1;
  const start = roundEnded ? asked - ROUND : (round - 1) * ROUND;
  return { asked, round, stop: asked - start, petals: answers.slice(start).map(kindOf), roundEnded };
}

/**
 * The first screen: « Le point » when the page is opened for one unit (or a point is running), the ride when a check is
 * active, the map when a check is finished, else the arrival (then « Ta classe »).
 */
export function entryOf(state, point = null) {
  if (!state?.enabled) return 'disabled';
  if (point || state.active?.kind === 'point') return 'point';
  if (state.active) return 'ride';
  if (state.last) return 'map';
  return 'intro';
}

/** The units he said were seen in class, as saved (null: « Je ne sais plus » or never said). */
export const savedUnits = (state) => (Array.isArray(state?.profile?.units) ? state.profile.units : null);

// ───────────────────────── how a question is met ─────────────────────────

/** A label's length as READ (a formula counts its symbols, not its LaTeX). */
export function readLength(s) {
  return String(s ?? '')
    .replace(/\$([^$]*)\$/g, (_, m) =>
      m
        .replace(/\\(?:d?frac)\{([^}]*)\}\{([^}]*)\}/g, '$1/$2')
        .replace(/\\[a-zA-Z]+/g, 'x')
        .replace(/[{}\\^_ ]/g, ''),
    )
    .replace(/\*\*/g, '').length;
}

/** The longest choice a parcel can carry, read (two lines in its box). */
const PARCEL_MAX = 26;
/** The longest question the shelter's screen can carry above its parcels. */
const ZONE_ASK_MAX = 150;

/**
 * How a question is met — ALWAYS at a stop, Zéro standing at a shelter (owner, 2026-12-13: « the robot-velo must always
 * stops in every question »): `typed` — the screen with a field in its own shape; `parcels` — a choice on balloon parcels
 * hung in the screen; `buttons` — a choice too long for a parcel (or one that needs its figure, its table) as big keys.
 */
export function modeOf(content) {
  const q = content?.question;
  if (!q) return 'typed';
  if (q.answerType !== 'choice') return q.answerType === 'rational' ? 'typed' : 'buttons';
  const st = content.statement ?? {};
  const choices = q.choices ?? [];
  const ask = readLength(st.content) + readLength(q.lead) + readLength(q.statement);
  const fits =
    choices.length >= 2 &&
    choices.length <= 4 &&
    choices.every((c) => readLength(c.content) <= PARCEL_MAX) &&
    !st.figure &&
    !st.table &&
    !st.visual &&
    !(st.formulas?.length > 0) &&
    ask <= ZONE_ASK_MAX;
  return fits ? 'parcels' : 'buttons';
}

/**
 * The choices DEALT IN A NEW ORDER at each display (owner's rule « choices shuffled on screen »), never the order
 * of the last display of the same question when another exists. `last`: that order (ids) or null. PURE given `rand`.
 */
export function deal(choices, last = null, rand = Math.random) {
  const list = [...choices];
  const same = (a) => Array.isArray(last) && last.length === a.length && a.every((c, i) => c.id === last[i]);
  for (let tries = 0; tries < 12; tries += 1) {
    for (let i = list.length - 1; i > 0; i -= 1) {
      const j = Math.floor(rand() * (i + 1));
      [list[i], list[j]] = [list[j], list[i]];
    }
    if (list.length < 2 || !same(list)) return list;
  }
  // a stubborn random: rotate by one, which is always another order
  return [...list.slice(1), list[0]];
}

/** The verdict as the SERVER gave it → the feedback's kind (never which choice was right). */
export const verdictOf = (result) => (result?.unsure ? 'unsure' : result?.correct ? 'right' : 'wrong');

// ───────────────────────── the tram line ─────────────────────────

/**
 * THE PLAN OF THE LINE for n stops (10 to 16 and more): a top row left → right, a U-turn on the right, a bottom row
 * right → left — the mockup's layout for 13. → { stops: [{ x, y, up, frac }], track (an SVG path), spacing }.
 */
export function lineLayout(n, { x0 = 150, x1 = 1190, yTop = 300, yBot = 466 } = {}) {
  const top = Math.max(1, Math.ceil(n / 2));
  const sp = top > 1 ? (x1 - x0) / (top - 1) : 0;
  const r = (yBot - yTop) / 2;
  const bottom = n - top;
  const xLast = x1 - Math.max(0, bottom - 1) * sp;
  const topLen = x1 - x0;
  const turn = Math.PI * r;
  const len = topLen + (bottom > 0 ? turn + (x1 - xLast) : 0);
  const stops = Array.from({ length: n }, (_, i) => {
    if (i < top) return { x: x0 + i * sp, y: yTop, up: true, frac: len ? (i * sp) / len : 0 };
    const j = i - top;
    return { x: x1 - j * sp, y: yBot, up: false, frac: (topLen + turn + j * sp) / len };
  });
  const track =
    bottom > 0 ? `M${x0} ${yTop} H${x1} A${r} ${r} 0 0 1 ${x1} ${yBot} H${xLast}` : `M${x0} ${yTop} H${x1}`;
  return { stops, track, spacing: sp };
}

/** A stop's name in lines of at most `max` characters, three lines at most (the last one keeps the rest). */
export function wrapLabel(text, max) {
  const words = String(text).split(/\s+/).filter(Boolean);
  const lines = [];
  for (const w of words) {
    const cur = lines.at(-1);
    if (cur !== undefined && (cur + ' ' + w).length <= max) lines[lines.length - 1] = `${cur} ${w}`;
    else lines.push(w);
  }
  if (lines.length <= 3) return lines;
  return [lines[0], lines[1], lines.slice(2).join(' ')];
}

/** A unit's short name on a chip (« Thalès et triangles semblables » → « Thalès »). */
export const shortTitle = (t) => String(t).split(/ et | : |, /)[0];

/**
 * The map's next sessions as chips: the server's `next` first, then the chapters to work, not measured, almost — the
 * server's states, in the mockup's order; nothing is computed here.
 */
export function nextChapters(readiness, n = 3) {
  const units = readiness?.units ?? [];
  const order = ['to_work', 'not_measured', 'almost'];
  const first = readiness?.next?.unitCode ?? null;
  const rest = units
    .filter((u) => order.includes(u.state) && u.code !== first)
    .sort((a, b) => order.indexOf(a.state) - order.indexOf(b.state));
  const head = first ? units.filter((u) => u.code === first) : [];
  return [...head, ...rest].slice(0, n);
}
