/**
 * « LA RUE DU CHAPITRE » — the student's chapter summary (owner, 2026-12-10: proposition C, « the title of the lesson is
 * more important » than its story name; REVISION_PAGE.md §5). PURE: what the street shows and what its games deal,
 * tested by street.test.js. The screen is `ChapterStreet.jsx`.
 *
 * The street is the chapter seen whole: ONE SHOP PER LESSON in the chapter's order, its sign the lesson's title, its
 * windows the lesson's ideas (its knowledge sheets, `memo.rule` items), each window bordered by what HIS deck's trays
 * say of that idea. A lesson he may not open, or not written yet, is a shop with its shutter down: its title, no idea.
 */

/** The stage the street is drawn on (HubStage) and the street's own frame on it. */
const STAGE_W = 1366;
const SIDE = 30;
const GAP = 16;
const TOP = 84; // the shops' top, under the head
const GROUND = 560; // the pavement: the shops stand on it
const SIGN = 96; // the sign's height (the lesson's title on two lines, its story under it)
const DOOR = 120; // what the door and its plates take at the bottom of a shop

/**
 * The street's drawing for shops holding `counts[i]` ideas each: every shop's left edge and width, and its windows
 * (in the shop's own frame). ONE window a row, the shop's whole width, so a window's formula holds on one line (two
 * windows a row left most formulas too narrow to read, 2026-12-10); `narrow` (five shops or more): smaller plates.
 * @returns {{ shops: { x:number, w:number, narrow:boolean, windows: { x:number, y:number, w:number, h:number }[] }[] }}
 */
export function streetLayout(counts) {
  const n = Math.max(1, counts.length);
  const w = Math.min(320, Math.floor((STAGE_W - 2 * SIDE - (n - 1) * GAP) / n));
  const left = Math.round((STAGE_W - (n * w + (n - 1) * GAP)) / 2);
  const narrow = w < 280;
  const cols = 1;
  const room = { top: SIGN + 8, bottom: GROUND - TOP - DOOR };
  const shops = counts.map((count, i) => {
    const rows = Math.max(1, Math.ceil(count / cols));
    const ww = Math.floor((w - 24 - (cols - 1) * 12) / cols);
    const h = Math.min(96, Math.floor((room.bottom - room.top - (rows - 1) * 10) / rows));
    const windows = Array.from({ length: count }, (_, k) => ({
      x: 12 + (k % cols) * (ww + 12),
      y: room.top + Math.floor(k / cols) * (h + 10),
      w: ww,
      h,
    }));
    return { x: left + i * (w + GAP), w, narrow, windows };
  });
  return { shops, top: TOP, ground: GROUND, height: GROUND - TOP };
}

/**
 * What a lesson's shop is: `open` (its windows show), `soon` (not written yet: no world or no sheets), `hidden` (his
 * teacher hid it, or it is closed to him), `legacy` (an old « leçon complète »: playable, no sheets, no windows).
 */
export function shopKind(lesson, { written, open, hidden }) {
  if (lesson.kind === 'legacy') return open ? 'legacy' : hidden ? 'hidden' : 'soon';
  if (!written) return 'soon';
  if (hidden) return 'hidden';
  return open ? 'open' : 'soon';
}

/**
 * What HIS deck says of each idea of a lesson: `k` « Je sais » (every card of its stop in « Je sais »), `a` « À revoir »
 * (a card of its stop in « À revoir »), `u` not yet (the rest). A stop is the idea's when it names it (`stop.idea`, an
 * own deck may), else by its place, when the deck has one stop per idea (a deck read from the revision page always does).
 * @param {string[]} ideaIds  the ids of the lesson's ideas, in order
 * @param {{ stops: { idea?: string, cards: { id: string }[] }[] }|null} deck  the deck ready to play (`prepareDeck`)
 * @param {{ known: string[], again: string[] }} piles  his trays (`readDeck`)
 * @returns {('k'|'a'|'u')[]}
 */
export function ideaStates(ideaIds, deck, piles) {
  const stops = deck?.stops ?? [];
  const byPlace = stops.length === ideaIds.length;
  return ideaIds.map((id, k) => {
    const stop = stops.find((s) => s.idea === id) ?? (byPlace ? stops[k] : null);
    const ids = stop?.cards.map((c) => c.id) ?? [];
    if (!ids.length) return 'u';
    if (ids.some((c) => piles.again.includes(c))) return 'a';
    return ids.every((c) => piles.known.includes(c)) ? 'k' : 'u';
  });
}

/** The stop of the deck an idea opens on (`?arret=`, 1-based), or null when the deck does not say. */
export function stopOfIdea(ideaIds, deck, k) {
  const stops = deck?.stops ?? [];
  const named = stops.findIndex((s) => s.idea === ideaIds[k]);
  if (named >= 0) return named + 1;
  return stops.length === ideaIds.length ? k + 1 : null;
}

/** A formula's plain text, to compare two windows (« f(x) = ax + b » in two lessons is not a clue to find an intruder). */
const bare = (tex) =>
  String(tex ?? '')
    .replace(/\\textcolor\{[^}]*\}/g, '')
    .replace(/[\s{}]/g, '');

/**
 * « Trouve les intrus » — in every open shop of two ideas or more, one window is replaced by an idea of ANOTHER such
 * shop, dealt anew at each game. The shops are taken in a ring (a new order each game): each one's intruder is the
 * idea the next one LOSES, so no idea is ever shown twice (a twin would be a clue that is not mathematics). An idea
 * whose formula is one its host already shows is never its intruder there. Needs two such shops; {} when no deal holds.
 * @param {{ id: string, ideas: { id: string, chip: string }[] }[]} shops  the OPEN shops, in the street's order
 * @returns {{ [shopId: string]: { at: number, from: string, idea: object } }}
 */
export function dealIntruders(shops, random = Math.random) {
  const hosts = shops.filter((s) => s.ideas.length >= 2);
  if (hosts.length < 2) return {};
  const own = new Map(hosts.map((h) => [h.id, new Set(h.ideas.map((idea) => bare(idea.chip)))]));
  for (let attempt = 0; attempt < 60; attempt++) {
    const ring = shuffled(hosts, random).map((o) => o.item);
    const slots = ring.map((h) => Math.floor(random() * h.ideas.length));
    const deal = {};
    const holds = ring.every((host, j) => {
      const k = (j + 1) % ring.length;
      const idea = ring[k].ideas[slots[k]];
      deal[host.id] = { at: slots[j], from: ring[k].id, idea };
      return !own.get(host.id).has(bare(idea.chip));
    });
    if (holds) return deal;
  }
  return {};
}

/**
 * The steps of an idea's method, cut from the sentence the lesson writes for the brevet (`memo.exam`) at its commas
 * and its « puis » — never inside a quotation « … » or a formula $…$. It is a game only when every piece is a step he
 * does (« je … », « j’… »: « au numérateur ou au dénominateur » completes a step, it is not one) and there are three
 * at least (two would be a coin toss); else null, and the sentence is shown whole.
 */
export function methodSteps(exam) {
  const kept = [];
  const hidden = String(exam ?? '').replace(/«[^»]*»|\$[^$]*\$/g, (run) => `\uE000${kept.push(run) - 1}\uE000`);
  const steps = hidden
    // a comma followed by a quotation or a formula lists them: it cuts no step
    .split(/,\s*(?:puis\s+)?(?!\s*\uE000)|\s+puis\s+/)
    .map((s) => s.replace(/\uE000(\d+)\uE000/g, (_, k) => kept[Number(k)]).trim())
    .filter(Boolean);
  if (steps.length < 3 || !steps.every((s) => /^j(?:e\s|[’'])/i.test(s))) return null;
  return steps.map((s) => s[0].toUpperCase() + s.slice(1));
}

/** Things dealt in a new order (choices, the steps of a method): `[{ item, index }]`. */
export function shuffled(list, random = Math.random) {
  const order = list.map((item, index) => ({ item, index }));
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  // a « mixed » order that is the right one is no game: turn it once more
  if (order.length > 1 && order.every((o, k) => o.index === k)) order.push(order.shift());
  return order;
}

/**
 * The chapter « Je m'entraîne » opens: among the chapters of his class that have a summary, the one of the lesson he
 * played last; else the first one of the year. `units`: his class's chapters in the year's order, each with
 * `{ unit, summary, last }` — `last` the most recent visit of any of its lessons (0: never).
 */
export function chapterToRevise(units) {
  const withSummary = units.filter((u) => u.summary);
  if (!withSummary.length) return null;
  const recent = withSummary.filter((u) => u.last > 0).sort((a, b) => b.last - a.last)[0];
  return (recent ?? withSummary[0]).unit;
}
