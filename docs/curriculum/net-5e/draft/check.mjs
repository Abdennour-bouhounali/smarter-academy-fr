#!/usr/bin/env node
// Checks the 5e draft (units, lessons, programme, links) against the rules of
// packages/core/curriculum/fr/catalogue.test.js and net/learningNet.test.js, plus the rules of the 5e brief.
// Plain node, no dependency. Run: node docs/curriculum/net-5e/draft/check.mjs
import { readFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '../../../..');
const FR = join(ROOT, 'packages/core/curriculum/fr');
const load = (p) => JSON.parse(readFileSync(p, 'utf8'));
const GRADE = '5e';

// DRAFT_DIR (optional) points the checker at a copy of the draft — used to see that its rules bite.
const DRAFT = process.env.DRAFT_DIR ?? HERE;
const items = load(join(DRAFT, 'items.json'));
const lessonsFile = load(join(DRAFT, 'lessons.json'));
const unitsFile = load(join(DRAFT, 'units.json'));
const programme = load(join(DRAFT, 'programme.json'));
const netDraft = load(join(DRAFT, 'links.json'));
const items6e = load(join(ROOT, 'docs/curriculum/net-6e/draft/items.json'));
const liveNet = load(join(FR, 'net/learning_net_college.json'));
const live3e = load(join(FR, 'lessons_3e_2026_2027.json'));
const liveUnits3e = load(join(FR, 'units_3e_2026_2027.json'));

const errors = [];
const warnings = [];
const err = (m) => errors.push(m);
const warn = (m) => warnings.push(m);

// ── Items ────────────────────────────────────────────────────────────────────
const item5 = new Map(items.items.map((i) => [i.id, i]));
const item6 = new Map(items6e.items.map((i) => [i.id, i]));
const segs = new Map([...items.segments, ...items6e.segments].map((s) => [s.id, s]));
const GRADE_ORDER = { '6e': 1, '5e': 2, '4e': 3, '3e': 4 };
const known = (id) => item5.get(id) ?? item6.get(id) ?? null;
const rank = (id) => {
  const i = known(id);
  return GRADE_ORDER[i.grade] * 10000 + segs.get(i.segment).number * 100 + i.number;
};
if (item5.size !== 99) err(`items.json holds ${item5.size} items, not 99`);

// ── Lessons & units: the catalogue rules (catalogue.test.js) ───────────────
const lessons = lessonsFile.lessons;
const units = unitsFile.units;
const byCode = new Map(lessons.map((l) => [l.code, l]));
if (lessonsFile.grade !== GRADE || unitsFile.grade !== GRADE) err('lessons/units files must say grade 5e');

// codes distinct, format, no `units`, no grade suffix
{
  const codes = [...units.map((u) => u.code), ...lessons.map((l) => l.code)];
  if (new Set(codes).size !== codes.length) err('unit and lesson codes are not distinct');
  for (const c of codes) {
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(c)) err(`${c}: code format`);
    if (c === 'units') err('code `units` is reserved');
    if (/-(3e|4e|5e|6e)$/.test(c)) err(`${c}: ends in a grade`);
  }
}

// codes unique across ALL grades (live files + other drafts)
{
  const other = new Map();
  const add = (codes, where) => codes.forEach((c) => other.set(c, where));
  for (const g of ['6e', '4e', '3e']) {
    const lf = join(FR, `lessons_${g}_2026_2027.json`);
    const uf = join(FR, `units_${g}_2026_2027.json`);
    if (existsSync(lf)) add(load(lf).lessons.map((l) => l.code), `live lessons ${g}`);
    if (existsSync(uf)) add(load(uf).units.map((u) => u.code), `live units ${g}`);
    for (const f of ['lessons.json', 'units.json']) {
      const p = join(ROOT, `docs/curriculum/net-${g}/draft/${f}`);
      if (existsSync(p)) {
        const d = load(p);
        add((d.lessons ?? d.units ?? []).map((x) => x.code), `draft ${g} ${f}`);
      }
    }
  }
  for (const c of [...units.map((u) => u.code), ...lessons.map((l) => l.code)]) {
    if (other.has(c)) err(`${c}: code already used (${other.get(c)})`);
  }
}

const LESSON_KEYS = Object.keys(live3e.lessons.find((l) => !l.beyondProgramme)).sort().join(',');
const UNIT_KEYS = Object.keys(liveUnits3e.units[0]).sort().join(',');
const SEG_IDS = new Set(items.segments.map((s) => s.id));
const POINT_RE = /^(?:Se [a-zé]|[A-ZÉÈÀÂ])[a-zéèêàâîôûç’]*(er|ir|re)\b/;
const BILAN_DESC =
  'Une révision rapide de tout le chapitre : les idées, les règles, les pièges et les mots de ses leçons, une manipulation pour chacune, deux exercices résolus et un quiz.';

for (const l of lessons) {
  const keys = Object.keys(l).filter((k) => k !== 'beyondProgramme').sort().join(',');
  if (keys !== LESSON_KEYS) err(`${l.code}: field set differs from 3e's (${keys})`);
  if (l.titleSource !== 'editorial') err(`${l.code}: titleSource`);
  if (!(l.title?.trim().length > 3)) err(`${l.code}: title`);
  if (l.status !== 'coming_soon') err(`${l.code}: status must be coming_soon`);
  if (l.decisionStatus !== 'draft') err(`${l.code}: decisionStatus must be draft`);
  for (const f of ['durationMinutes', 'difficulty', 'icon', 'textbookRef']) if (f in l) err(`${l.code}: dropped field ${f}`);
  const u = units.find((x) => x.code === l.unitId);
  if (!u) err(`${l.code}: unit ${l.unitId} missing`);
  else if (l.chapterId !== u.chapterId) err(`${l.code}: chapterId ${l.chapterId} ≠ unit's ${u.chapterId}`);
  if (!Array.isArray(l.prerequisites) || l.prerequisites.length) err(`${l.code}: prerequisites must be []`);

  if (l.kind === 'synthesis') {
    const ul = lessons.filter((x) => x.unitId === l.unitId && x.kind === 'lesson').sort((a, b) => a.order - b.order);
    const title = u?.title;
    if (l.code !== `bilan-${l.unitId}`) err(`${l.code}: synthesis code must be bilan-${l.unitId}`);
    if (l.title !== `Bilan — ${title}`) err(`${l.code}: synthesis title`);
    if (l.decompositionType !== 'editorial_synthesis') err(`${l.code}: decompositionType`);
    if (l.sourceTopicId !== null) err(`${l.code}: sourceTopicId must be null`);
    if (l.description !== BILAN_DESC) err(`${l.code}: synthesis description`);
    if (JSON.stringify(l.programmeItems) !== '[]') err(`${l.code}: a synthesis declares no item`);
    if (l.pointsToLearn.length !== 1 || l.pointsToLearn[0] !== `Résoudre un problème qui mobilise les capacités de l’unité « ${title} »`)
      err(`${l.code}: synthesis point`);
    if (JSON.stringify(l.prerequisiteLessonCodes) !== JSON.stringify(ul.map((x) => x.code))) err(`${l.code}: prerequisites must be the unit's lessons`);
    const want = ul.map((x) => `${GRADE}_${x.code}_P${x.pointsToLearn.length}`);
    if (JSON.stringify(l.pointPrerequisites) !== JSON.stringify({ P1: want })) err(`${l.code}: P1 must be the last point of each lesson`);
    if ('beyondProgramme' in l) err(`${l.code}: a synthesis carries no beyondProgramme`);
  } else {
    if (l.kind !== 'lesson') err(`${l.code}: kind`);
    if (l.decompositionType !== 'editorial_lesson') err(`${l.code}: decompositionType`);
    if (!(l.description?.trim().length > 20)) err(`${l.code}: description`);
    if (!l.programmeItems.length) err(`${l.code}: no programme item`);
    for (const id of l.programmeItems) if (item5.get(id)?.grade !== GRADE) err(`${l.code} › ${id}: not a 5e item`);
    if (new Set(l.programmeItems).size !== l.programmeItems.length) err(`${l.code}: duplicate item`);
    const main = l.programmeItems[0];
    if (main && l.sourceTopicId !== item5.get(main)?.segment) err(`${l.code}: sourceTopicId must be the segment of its main item`);
    if (!SEG_IDS.has(l.sourceTopicId)) err(`${l.code}: sourceTopicId ${l.sourceTopicId} unknown`);
    if (l.pointsToLearn.length < 2 || l.pointsToLearn.length > 5) err(`${l.code}: ${l.pointsToLearn.length} points`);
  }
  for (const p of l.pointsToLearn) {
    if (/savoir que|comprendre/i.test(p)) err(`${l.code}: « savoir que / comprendre » in « ${p} »`);
    if (!POINT_RE.test(p)) err(`${l.code}: not a capability: « ${p} »`);
  }
  if (new Set(l.pointsToLearn).size !== l.pointsToLearn.length) err(`${l.code}: duplicate point`);

  // prerequisites: earlier lessons only; point prerequisites earlier and named at the lesson grain
  for (const c of l.prerequisiteLessonCodes) {
    if (!byCode.has(c)) err(`${l.code} ← ${c}: unknown lesson`);
    else if (byCode.get(c).order >= l.order) err(`${l.code} ← ${c}: not earlier`);
  }
  if (new Set(l.prerequisiteLessonCodes).size !== l.prerequisiteLessonCodes.length) err(`${l.code}: duplicate prerequisite`);
  for (const [key, ids] of Object.entries(l.pointPrerequisites ?? {})) {
    const n = Number(key.slice(1));
    if (!/^P\d+$/.test(key) || !(n >= 1 && n <= l.pointsToLearn.length)) err(`${l.code}.${key}: bad key`);
    for (const id of ids) {
      const m = new RegExp(`^${GRADE}_([a-z0-9-]+)_P(\\d+)$`).exec(id);
      const target = m && byCode.get(m[1]);
      if (!target) { err(`${l.code}.${key} ← ${id}: unknown`); continue; }
      if (!(Number(m[2]) >= 1 && Number(m[2]) <= target.pointsToLearn.length)) err(`${l.code}.${key} ← ${id}: out of range`);
      const earlier = target.order < l.order || (target.code === l.code && Number(m[2]) < n);
      if (!earlier) err(`${l.code}.${key} ← ${id}: not earlier`);
      if (target.code !== l.code && l.kind !== 'synthesis' && !l.prerequisiteLessonCodes.includes(target.code))
        err(`${l.code}.${key} ← ${id}: ${target.code} not in prerequisiteLessonCodes`);
    }
  }

  // beyondProgramme
  if ('beyondProgramme' in l) {
    const b = l.beyondProgramme;
    if (l.kind !== 'lesson') err(`${l.code}: beyondProgramme on a synthesis`);
    if (Object.keys(b).sort().join(',') !== 'decidedBy,decidedOn,note,points') err(`${l.code}: beyondProgramme keys`);
    if (!(b.points?.length >= 1) || new Set(b.points).size !== b.points.length) err(`${l.code}: beyondProgramme points`);
    for (const p of b.points ?? []) if (!/^P\d+$/.test(p) || Number(p.slice(1)) > l.pointsToLearn.length) err(`${l.code}: beyondProgramme ${p}`);
    // the extra points are the LAST points of the lesson
    const nums = (b.points ?? []).map((p) => Number(p.slice(1))).sort((x, y) => x - y);
    const tail = nums.map((_, i) => l.pointsToLearn.length - nums.length + 1 + i);
    if (JSON.stringify(nums) !== JSON.stringify(tail)) err(`${l.code}: beyond points must be the last points`);
    if (nums.length >= l.pointsToLearn.length) warn(`${l.code}: every point is beyond the programme`);
    if (b.decidedBy !== 'owner') err(`${l.code}: decidedBy`);
    if (b.decidedOn !== '2026-11-30') err(`${l.code}: decidedOn must be 2026-11-30`);
    if (!(b.note?.trim().length > 20)) err(`${l.code}: note`);
    if (/[àéèêç«»]/.test(b.note.replace(/«[^»]*»/g, ''))) warn(`${l.code}: note has French outside quotes (should be English)`);
  }
}

// units
{
  const sorted = units.slice().sort((a, b) => a.order - b.order);
  if (JSON.stringify(sorted.map((u) => u.order)) !== JSON.stringify(sorted.map((_, i) => i))) err('unit orders must be 0..n-1');
  const first = sorted.map((u) => Math.min(...lessons.filter((l) => l.unitId === u.code).map((l) => l.order)));
  if (JSON.stringify(first) !== JSON.stringify([...first].sort((a, b) => a - b))) err('units do not follow the lessons’ order');
  for (const u of units) {
    if (Object.keys(u).sort().join(',') !== UNIT_KEYS) err(`${u.code}: unit field set differs from 3e's`);
    const ls = lessons.filter((l) => l.unitId === u.code).sort((a, b) => a.order - b.order);
    const syn = ls.filter((l) => l.kind === 'synthesis');
    if (syn.length !== 1) err(`${u.code}: ${syn.length} syntheses`);
    if (ls.at(-1)?.kind !== 'synthesis' || ls.at(-1)?.code !== u.synthesisLessonCode) err(`${u.code}: the synthesis must come last`);
    const n = ls.length - 1;
    if (n < 3 || n > 6) err(`${u.code}: ${n} lessons (3 to 6 wanted)`);
    if (u.objectives.length < 3 || u.objectives.length > 5) err(`${u.code}: ${u.objectives.length} objectives`);
    if (!(u.title && u.subtitle)) err(`${u.code}: title/subtitle`);
    const orders = ls.map((l) => l.order);
    if (JSON.stringify(orders) !== JSON.stringify(orders.map((_, i) => orders[0] + i))) err(`${u.code}: lessons not contiguous`);
    if (JSON.stringify(u.lessonCodes) !== JSON.stringify(ls.filter((l) => l.kind === 'lesson').map((l) => l.code))) err(`${u.code}: lessonCodes`);
    const segsOf = [...new Set(ls.flatMap((l) => l.programmeItems.map((id) => item5.get(id)?.segment)))].sort();
    if (JSON.stringify([...u.sourceTopicIds].sort()) !== JSON.stringify(segsOf)) err(`${u.code}: sourceTopicIds ${u.sourceTopicIds} ≠ ${segsOf}`);
    if (u.textbook !== null || u.challenge !== null) err(`${u.code}: textbook/challenge must be null`);
  }
  const lo = lessons.map((l) => l.order).sort((a, b) => a - b);
  if (JSON.stringify(lo) !== JSON.stringify(lo.map((_, i) => i))) err('lesson orders must be 0..n-1');
}

// programme.json
{
  if (programme.grade !== GRADE) err('programme.json: grade');
  const topics = programme.domains.flatMap((d) => d.topics.map((t) => ({ ...t, domain: d.id })));
  for (const s of items.segments) {
    const t = topics.find((x) => x.id === s.id);
    if (!t) err(`programme.json: no topic ${s.id}`);
    else {
      if (t.title !== s.title) err(`programme.json: title of ${s.id}`);
      if (t.domain !== s.domain) err(`programme.json: domain of ${s.id}`);
    }
  }
  if (topics.length !== items.segments.length) err('programme.json: one topic per segment');
}

// coverage: every item declared by at least one lesson; home lessons
const home = new Map();
for (const l of lessons.slice().sort((a, b) => a.order - b.order)) {
  if (l.kind === 'synthesis') continue;
  for (const id of l.programmeItems) if (!home.has(id)) home.set(id, l);
}
for (const id of item5.keys()) if (!home.has(id)) err(`${id}: declared by no lesson`);

// ── The net: threads ─────────────────────────────────────────────────────────
{
  const liveThreads = new Map(liveNet.threads.map((t) => [t.id, t]));
  const p6 = join(ROOT, 'docs/curriculum/net-6e/draft/links.json');
  const draft6eThreads = new Map(existsSync(p6) ? load(p6).threads.map((t) => [t.id, t]) : []);
  const ids = netDraft.threads.map((t) => t.id);
  if (new Set(ids).size !== ids.length) err('thread ids not unique');
  const all = netDraft.threads.flatMap((t) => t.items);
  if (new Set(all).size !== all.length) err('an item is in two threads');
  for (const id of item5.keys()) if (!all.includes(id)) err(`${id}: in no thread`);
  for (const id of all) if (!item5.has(id)) err(`thread member ${id}: not a 5e item`);
  for (const t of netDraft.threads) {
    if (!t.id || !t.title || !t.domain || !Array.isArray(t.items)) err(`thread ${t.id}: shape {id,title,domain,items}`);
    const lt = liveThreads.get(t.id);
    if (lt && (lt.title !== t.title || lt.domain !== t.domain)) err(`thread ${t.id}: reused id but title/domain differ from the live thread`);
    const st = draft6eThreads.get(t.id);
    if (st && (st.title !== t.title || st.domain !== t.domain)) err(`thread ${t.id}: shared with the 6e draft but title/domain differ`);
    if (!lt && !st) warn(`thread ${t.id}: new (neither live nor in the 6e draft)`);
    // the live 5e items keep their thread
    for (const lt2 of liveNet.threads) for (const id of lt2.items.filter((x) => x.startsWith('5e.')))
      if (t.items.includes(id) && t.id !== lt2.id) err(`${id}: live thread ${lt2.id}, draft thread ${t.id}`);
  }
  for (const id of items.items.filter((i) => i.replacesStub).map((i) => i.id)) {
    if (!liveNet.threads.some((t) => t.items.includes(id))) warn(`${id}: replacesStub but in no live thread`);
  }
}

// ── The net: links ───────────────────────────────────────────────────────────
const links = netDraft.links;
{
  const seen = new Set();
  const based = new Map();
  for (const k of links) {
    const tag = `${k.from} → ${k.to}`;
    if (seen.has(`${k.from}|${k.to}`)) err(`${tag}: duplicate link`);
    seen.add(`${k.from}|${k.to}`);
    const f = known(k.from);
    const t = item5.get(k.to);
    if (!f) { err(`${tag}: unknown source`); continue; }
    if (!t) { err(`${tag}: a link must end on a 5e item`); continue; }
    if (k.from === k.to) err(`${tag}: self link`);
    if (!['requires', 'extends', 'consolidates'].includes(k.type)) err(`${tag}: type ${k.type}`);
    if (k.type === 'extends' && !(k.addedValue?.trim().length > 5)) err(`${tag}: addedValue`);
    if (k.type === 'consolidates' && !(k.note?.trim().length > 5)) err(`${tag}: note`);
    if (k.type !== 'extends' && 'addedValue' in k) err(`${tag}: addedValue on a ${k.type}`);
    if (k.type !== 'consolidates' && 'note' in k) err(`${tag}: note on a ${k.type}`);
    if (!['core', 'support'].includes(k.weight)) err(`${tag}: weight`);
    if (k.weight === 'support' && !((k.weightNote ?? '').length > 20)) err(`${tag}: a support link says why`);
    if (k.weight === 'core' && k.weightNote !== undefined) err(`${tag}: a core link has no weightNote`);
    // never backwards in time
    if (GRADE_ORDER[f.grade] > GRADE_ORDER[t.grade]) err(`${tag}: from a later grade`);
    if (f.grade === t.grade && segs.get(f.segment).number > segs.get(t.segment).number) err(`${tag}: from a higher segment`);
    if (k.type !== 'requires' && !(rank(k.from) < rank(k.to))) err(`${tag}: ${k.type} must start from a strictly earlier item`);
    if (k.type !== 'requires') {
      if (based.has(k.to)) err(`${k.to}: two bases (${based.get(k.to)}, ${k.from})`);
      based.set(k.to, k.from);
    }
    // home-lesson order inside 5e
    if (f.grade === GRADE) {
      const a = home.get(k.from);
      const b = home.get(k.to);
      if (a && b && a.order > b.order) err(`${tag}: from ${a.code} (order ${a.order}) to ${b.code} (order ${b.order}) — a later home lesson`);
    }
  }
  // live links into 5e items also count as bases
  for (const k of liveNet.links.filter((x) => x.to.startsWith('5e.') && x.type !== 'requires'))
    if (based.has(k.to)) err(`${k.to}: a live base and a draft base`);
  // live links that start from a 5e item: the item must exist in the draft
  for (const k of liveNet.links.filter((x) => x.from.startsWith('5e.'))) if (!item5.has(k.from)) err(`live link ${k.from} → ${k.to}: ${k.from} missing`);
}

// no cycle (draft + live links together)
const allLinks = [...links, ...liveNet.links];
{
  const out = new Map();
  for (const k of allLinks) {
    if (!out.has(k.from)) out.set(k.from, []);
    out.get(k.from).push(k.to);
  }
  const state = new Map();
  const visit = (id, path) => {
    if (state.get(id) === 'done') return;
    if (state.get(id) === 'open') { err(`cycle: ${[...path, id].join(' → ')}`); return; }
    state.set(id, 'open');
    for (const n of out.get(id) ?? []) visit(n, [...path, id]);
    state.set(id, 'done');
  };
  for (const id of out.keys()) visit(id, []);
}

// core prerequisites
{
  const noCore = [...item5.keys()].filter((id) => !links.some((k) => k.to === id && k.weight === 'core'));
  const none = [...item5.keys()].filter((id) => !links.some((k) => k.to === id));
  if (none.length) warn(`items with no incoming link at all: ${none.join(', ')}`);
  if (noCore.length) warn(`items with no core prerequisite (support only or none): ${noCore.join(', ')}`);
}

// every lesson pair declared in the catalogue is explained by the net
{
  const into = new Map();
  for (const k of allLinks) {
    if (!into.has(k.to)) into.set(k.to, []);
    into.get(k.to).push(k.from);
  }
  const ancestors = (ids) => {
    const seenA = new Set(ids);
    const todo = [...ids];
    while (todo.length) for (const f of into.get(todo.pop()) ?? []) if (!seenA.has(f)) { seenA.add(f); todo.push(f); }
    return seenA;
  };
  const pairs = new Set();
  for (const l of lessons) {
    if (l.kind === 'synthesis') continue;
    for (const b of l.prerequisiteLessonCodes) pairs.add(`${l.code}<${b}`);
    for (const list of Object.values(l.pointPrerequisites ?? {}))
      for (const lp of list) {
        const b = /^5e_([a-z0-9-]+)_P\d+$/.exec(lp)?.[1];
        if (b && b !== l.code) pairs.add(`${l.code}<${b}`);
      }
  }
  let n = 0;
  for (const p of pairs) {
    const [a, b] = p.split('<');
    const ia = byCode.get(a).programmeItems;
    const ib = byCode.get(b).programmeItems;
    const up = ancestors(ia);
    n += 1;
    if (!ib.some((id) => up.has(id))) err(`lesson pair not explained by the net: ${a} needs ${b}`);
  }
  console.log(`lesson pairs checked against the net: ${n}`);
}

// ── Report ───────────────────────────────────────────────────────────────────
const nLessons = lessons.filter((l) => l.kind === 'lesson').length;
const nPoints = lessons.reduce((s, l) => s + l.pointsToLearn.length, 0);
const beyond = lessons.filter((l) => l.beyondProgramme).map((l) => `${l.code} ${l.beyondProgramme.points.join('+')}`);
const w = (x) => links.filter((k) => k.weight === x).length;
const ty = (x) => links.filter((k) => k.type === x).length;
console.log(`units ${units.length} · lessons ${lessons.length} (${nLessons} + ${lessons.length - nLessons} syntheses) · points ${nPoints}`);
console.log(`items ${item5.size}, all declared: ${[...item5.keys()].every((id) => home.has(id))} · threads ${netDraft.threads.length}`);
console.log(`links ${links.length}: requires ${ty('requires')}, extends ${ty('extends')}, consolidates ${ty('consolidates')} · core ${w('core')}, support ${w('support')}`);
console.log(`beyond the programme: ${beyond.join(' · ')}`);
for (const m of warnings) console.log(`warning: ${m}`);
for (const m of errors) console.log(`ERROR: ${m}`);
console.log(`${errors.length} errors, ${warnings.length} warnings`);
process.exit(errors.length ? 1 : 0);
