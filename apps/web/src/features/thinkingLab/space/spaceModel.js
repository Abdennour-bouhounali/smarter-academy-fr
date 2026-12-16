/**
 * « LE LABO DES ÉNIGMES » — what its four student screens compute (the hall, the lessons of method, the ladder, the
 * programme's challenges), pure: no request, no sentence. The validated mockup is
 * `docs/reports/mockups/labo-des-enigmes-espace.html`; the data is `GET /thinking-lab` (`fetchLadder`).
 */

/** The six doors of the method, in order: the five steps of SMART and the eye of « J'observe ». */
export const PHASES = ['S', 'M', 'A', 'R', 'T', 'O'];

/** A step's colour (the mockup's). */
export const PHASE_COLOR = { S: '#19a3a8', M: '#3b6cf6', A: '#f2a93b', R: '#e86fa3', T: '#2fbf71', O: '#7a6ff0' };

const SMART = new Set(['S', 'M', 'A', 'R', 'T']);

/** The door a lesson's letter opens: S, M, A, R, T — anything else is the eye (« J'observe »). */
export const doorKey = (letter) => {
  const up = String(letter ?? '').trim().toUpperCase();
  return SMART.has(up) ? up : 'O';
};

/** Where he is in a lesson of method: `soon` (it does not exist yet), `paid` (full access only), `start`, `resume`, `done`. */
export function lessonState(lesson) {
  if (!lesson) return 'soon';
  if (lesson.closed) return 'paid'; // its page explains how to open it
  if (lesson.done) return 'done';
  return (lesson.stage ?? 0) > 0 ? 'resume' : 'start';
}

/** The six doors, each with the lesson behind it (or null: the door is drawn closed, « Bientôt »). */
export function doorsOf(lessons = []) {
  return PHASES.map((key) => {
    const lesson = (lessons ?? []).find((l) => doorKey(l.letter) === key) ?? null;
    return { key, color: PHASE_COLOR[key], lesson, state: lessonState(lesson) };
  });
}

const DONE = new Set(['solved', 'learned']);
/** Is a challenge behind him (solved, or learned through its solution)? */
export const isDone = (status) => DONE.has(status);

/** What the hall writes under its three places. */
export function hallCounts(home) {
  const lessons = home?.lessons ?? [];
  const trail = home?.trail ?? [];
  const programme = home?.programme ?? [];
  return {
    lessons: { done: lessons.filter((l) => l.done).length, total: PHASES.length },
    stones: { done: trail.filter((s) => isDone(s.status)).length, total: trail.length },
    problems: { done: programme.filter((p) => isDone(p.status)).length, total: programme.length },
  };
}

/** How many pages a list of `n` items takes, `per` a page (one at least). */
const pageCount = (n, per) => Math.max(1, Math.ceil((n ?? 0) / per));

/** The items of page `page` (clamped to the pages there are). */
export function pageOf(items = [], page = 0, per = 6) {
  const last = pageCount(items.length, per) - 1;
  const at = Math.min(Math.max(0, page), last);
  return { page: at, pages: last + 1, items: items.slice(at * per, at * per + per) };
}

// ---------------------------------------------------------------------------------------------------------------
// The ladder as an ARCHIPELAGO (owner, 2026-12-15): one island a level, from the easiest (left) to the hardest; every
// challenge open. A level is a band of 100 points of difficulty, computed by the server (`level`, never the rating
// itself), and `rank` is a challenge's place from the easiest (1) to the hardest.

/** Easiest first: by `rank` (the server's), then by number. */
const byRank = (a, b) => (a.rank ?? Infinity) - (b.rank ?? Infinity) || (a.number ?? 0) - (b.number ?? 0);

/** A stone's level (1 when the server sent none). */
export const levelOfStone = (stone) => Math.max(1, Math.floor(Number(stone?.level) || 1));

/**
 * The islands: `[{ level, stones, total, done, seals }]`, levels ascending, each one's stones easiest first; `seals` —
 * the countries of its world puzzles, once each, in that order. A level with no challenge is never there.
 */
export function levels(trail = []) {
  const byLevel = new Map();
  for (const stone of [...(trail ?? [])].sort(byRank)) {
    const level = levelOfStone(stone);
    if (!byLevel.has(level)) byLevel.set(level, []);
    byLevel.get(level).push(stone);
  }
  return [...byLevel.entries()]
    .sort(([a], [b]) => a - b)
    .map(([level, stones]) => ({
      level,
      stones,
      total: stones.length,
      done: stones.filter((s) => isDone(s.status)).length,
      seals: [...new Set(stones.filter((s) => s.world?.country).map((s) => String(s.world.country).toLowerCase()))],
    }));
}

/** The words a level goes by: 1 easy, 2 medium, 3 hard, 4 harder, 5 and above expert (keys of `archipel.word`). */
export const levelWord = (level) => ['easy', 'medium', 'hard', 'harder'][level - 1] ?? 'expert';

/**
 * The level Zéro stands on: the one of the easiest challenge not behind him (solved or learned) — the last level
 * when all are behind him; null when there is none.
 */
export function zeroLevel(islands = []) {
  for (const island of islands) if (island.stones.some((s) => !isDone(s.status) && !s.closed)) return island.level;
  return islands.length ? islands[islands.length - 1].level : null;
}

/** The challenge he is on (« Reprendre l'énigme N »): the easiest in progress, else null. */
export const resumeStone = (trail = []) => [...(trail ?? [])].sort(byRank).find((s) => s.status === 'trying' && !s.closed) ?? null;

/** How a stone is drawn: `done`, `learned`, `trying`, `postponed`, else `open` (nothing is locked any more). */
export const stoneLook = (status) => ({ solved: 'done', learned: 'learned', trying: 'trying', postponed: 'postponed' })[status] ?? 'open';

/** The grid of a level's page: one row up to four challenges, then two rows (eight fit 1366 × 768 without a scroll). */
export function levelGrid(n) {
  const count = Math.max(0, n ?? 0);
  if (count <= 4) return { cols: Math.max(1, count), rows: 1 };
  return { cols: Math.ceil(count / 2), rows: 2 };
}

const SEAL_COLORS = ['#e86fa3', '#19a3a8', '#f2a93b', '#7a6ff0', '#2fbf71', '#3b6cf6'];
const KNOWN_SEALS = { sg: '#e86fa3', jp: '#19a3a8', cn: '#f2a93b' };

/** A country's seal colour: the mockup's for Singapore, Japan, China; a steady one of the palette for any other. */
export function sealColor(country) {
  const code = String(country ?? '').toLowerCase();
  if (KNOWN_SEALS[code]) return KNOWN_SEALS[code];
  let sum = 0;
  for (const ch of code) sum += ch.charCodeAt(0);
  return SEAL_COLORS[sum % SEAL_COLORS.length];
}

// ---------------------------------------------------------------------------------------------------------------
// The programme's challenges: cards grouped by chapter, four a row, two rows a page.

const PROBLEMS_PER_ROW = 4;
const PROBLEM_ROWS = 2;

/** The problems with those of one chapter together, chapters in the order they first come. */
export function groupByUnit(programme = []) {
  const groups = [];
  for (const problem of programme ?? []) {
    const key = `${problem.grade ?? ''}|${problem.unit ?? ''}`;
    let group = groups.find((g) => g.key === key);
    if (!group) {
      group = { key, grade: problem.grade ?? '', unit: problem.unit ?? '', problems: [] };
      groups.push(group);
    }
    group.problems.push(problem);
  }
  return groups;
}

/**
 * One page of the programme: its rows, each with its cards (`col` 0 → 3) and the runs of one chapter in it (a label
 * spans its run); `more` — the first empty place on the last page, where « D'autres défis arrivent » is told.
 */
export function programmePage(programme = [], page = 0) {
  const ordered = groupByUnit(programme).flatMap((g) => g.problems);
  const per = PROBLEMS_PER_ROW * PROBLEM_ROWS;
  const { page: at, pages, items } = pageOf(ordered, page, per);
  const rows = [];
  for (let r = 0; r < PROBLEM_ROWS; r += 1) {
    const cards = items.slice(r * PROBLEMS_PER_ROW, (r + 1) * PROBLEMS_PER_ROW).map((problem, col) => ({ ...problem, col }));
    if (cards.length === 0) break;
    const runs = [];
    for (const card of cards) {
      const last = runs[runs.length - 1];
      if (last && last.grade === (card.grade ?? '') && last.unit === (card.unit ?? '')) last.to = card.col;
      else runs.push({ grade: card.grade ?? '', unit: card.unit ?? '', from: card.col, to: card.col });
    }
    rows.push({ row: r, cards, runs });
  }
  let more = null;
  if (at === pages - 1 && items.length < per) {
    more = { row: Math.floor(items.length / PROBLEMS_PER_ROW), col: items.length % PROBLEMS_PER_ROW };
  }
  return { page: at, pages, rows, more };
}

/** Can a problem be opened? (A locked one is not a link.) */
export const isOpenable = (status) => status !== 'locked';
