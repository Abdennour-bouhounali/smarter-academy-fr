#!/usr/bin/env node
/**
 * Checker of the 6e net DRAFT (docs/curriculum/net-6e/draft/). Plain node, no dependency:
 *   node docs/curriculum/net-6e/draft/check.mjs
 *
 * It applies to the draft the rules that the live files must satisfy once merged:
 *  - every rule of packages/core/curriculum/fr/catalogue.test.js, for grade 6e;
 *  - the rules of packages/core/curriculum/fr/net/learningNet.test.js on the 6e items, threads and links (ids exist,
 *    one thread per item, types and texts, at most one base per item, never backwards in segment, `extends` /
 *    `consolidates` strictly earlier, no cycle, never from an item whose home lesson comes later, every lesson pair
 *    declared in the catalogue explained by the links, weights);
 *  - the brief of the 6e draft: the 107 items covered, unit sizes, the synthesis template, `coming_soon`, codes unique
 *    across grades (live 3e / 4e / 5e files, and the 4e / 5e drafts when they exist), the programme file, the threads
 *    reused from the live net.
 * Prints every error and the count; exits 1 when there is one.
 */
import { readFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '..', '..', '..', '..');
const FR = join(ROOT, 'packages/core/curriculum/fr');
const read = (p) => JSON.parse(readFileSync(p, 'utf8'));
const readIf = (p) => (existsSync(p) ? read(p) : null);

const GRADE = '6e';
const itemsFile = read(join(HERE, 'items.json'));
const unitsFile = read(join(HERE, 'units.json'));
const lessonsFile = read(join(HERE, 'lessons.json'));
const programmeFile = read(join(HERE, 'programme.json'));
const netFile = read(join(HERE, 'links.json'));
const liveNet = read(join(FR, 'net/learning_net_college.json'));
const otherGrades = [
  ['3e (live)', readIf(join(FR, 'lessons_3e_2026_2027.json')), readIf(join(FR, 'units_3e_2026_2027.json'))],
  ['4e (live)', readIf(join(FR, 'lessons_4e_2026_2027.json')), readIf(join(FR, 'units_4e_2026_2027.json'))],
  ['5e (live)', readIf(join(FR, 'lessons_5e_2026_2027.json')), readIf(join(FR, 'units_5e_2026_2027.json'))],
  ['4e (draft)', readIf(join(ROOT, 'docs/curriculum/net-4e/draft/lessons.json')), readIf(join(ROOT, 'docs/curriculum/net-4e/draft/units.json'))],
  ['5e (draft)', readIf(join(ROOT, 'docs/curriculum/net-5e/draft/lessons.json')), readIf(join(ROOT, 'docs/curriculum/net-5e/draft/units.json'))],
];

const errors = [];
const err = (rule, msg) => errors.push(`[${rule}] ${msg}`);
const check = (cond, rule, msg) => { if (!cond) err(rule, msg); };

const ITEMS = itemsFile.items;
const itemById = new Map(ITEMS.map((i) => [i.id, i]));
const segById = new Map(itemsFile.segments.map((s) => [s.id, s]));
const lessons = lessonsFile.lessons;
const units = unitsFile.units;
const byCode = new Map(lessons.map((l) => [l.code, l]));

// ── catalogue.test.js — lesson files (6e) ───────────────────────────────────────────────────────────────────────
check(lessonsFile.grade === GRADE && unitsFile.grade === GRADE, 'files', 'grade must be 6e in units.json and lessons.json');
{
  const codes = [...units.map((u) => u.code), ...lessons.map((l) => l.code)];
  check(new Set(codes).size === codes.length, 'codes', 'lessons and units must have distinct codes');
  for (const l of lessons) {
    check(/^[a-z0-9]+(-[a-z0-9]+)*$/.test(l.code), 'codes', `${l.code}: not lowercase-hyphen`);
    check(l.code !== 'units', 'codes', 'the code `units` is reserved');
    check(!/-(3e|4e|5e|6e)$/.test(l.code), 'codes', `${l.code}: ends with a grade`);
  }
  for (const u of units) check(/^[a-z0-9]+(-[a-z0-9]+)*$/.test(u.code) && !/-(3e|4e|5e|6e)$/.test(u.code), 'codes', `unit ${u.code}: bad code`);
}
for (const l of lessons) {
  check(l.titleSource === 'editorial', 'title', `${l.code}: titleSource must be editorial`);
  check((l.title ?? '').trim().length > 3, 'title', `${l.code}: title too short`);
  check(['coming_soon', 'available'].includes(l.status), 'status', `${l.code}: bad status`);
  for (const f of ['durationMinutes', 'difficulty', 'icon', 'textbookRef']) check(!(f in l), 'fields', `${l.code}: dropped field ${f}`);
  const u = units.find((x) => x.code === l.unitId);
  check(Boolean(u), 'unit', `${l.code}: unit ${l.unitId} does not exist`);
  if (u) check(l.chapterId === u.chapterId, 'unit', `${l.code}: chapterId ${l.chapterId} ≠ unit's ${u.chapterId}`);
}
for (const l of lessons) {
  if (l.kind === 'synthesis') {
    check(Array.isArray(l.programmeItems) && l.programmeItems.length === 0, 'points', `${l.code}: a synthesis declares no item`);
    check(l.pointsToLearn.length === 1, 'points', `${l.code}: a synthesis has exactly one point`);
    continue;
  }
  check(l.kind === 'lesson', 'kind', `${l.code}: kind must be lesson or synthesis`);
  check(l.programmeItems.length >= 1, 'points', `${l.code}: declares no item`);
  for (const id of l.programmeItems) check(itemById.get(id)?.grade === GRADE, 'items', `${l.code} › ${id}: not a 6e item`);
  check(l.pointsToLearn.length >= 2 && l.pointsToLearn.length <= 5, 'points', `${l.code}: ${l.pointsToLearn.length} points (2 to 5)`);
}
const POINT = /^(?:Se [a-zé]|[A-ZÉÈÀÂ])[a-zéèêàâîôûç’]*(er|ir|re)\b/;
for (const l of lessons) {
  for (const p of l.pointsToLearn) {
    check(!/savoir que|comprendre/i.test(p), 'points', `${l.code}: « savoir que / comprendre » in « ${p} »`);
    check(POINT.test(p), 'points', `${l.code}: not an infinitive first: « ${p} »`);
  }
}
for (const l of lessons) {
  for (const c of l.prerequisiteLessonCodes) {
    check(byCode.has(c), 'prereq', `${l.code} ← ${c}: unknown lesson`);
    if (byCode.has(c)) check(byCode.get(c).order < l.order, 'prereq', `${l.code} ← ${c}: not earlier`);
  }
  for (const [key, ids] of Object.entries(l.pointPrerequisites ?? {})) {
    const n = Number(key.slice(1));
    check(/^P\d+$/.test(key), 'prereq', `${l.code}: bad key ${key}`);
    check(n >= 1 && n <= l.pointsToLearn.length, 'prereq', `${l.code}.${key}: no such point`);
    for (const id of ids) {
      const m = new RegExp(`^${GRADE}_([a-z0-9-]+)_P(\\d+)$`).exec(id);
      const target = m && byCode.get(m[1]);
      check(Boolean(target), 'prereq', `${l.code}.${key} ← ${id}: unknown point`);
      if (!target) continue;
      check(Number(m[2]) >= 1 && Number(m[2]) <= target.pointsToLearn.length, 'prereq', `${l.code}.${key} ← ${id}: no such point`);
      const earlier = target.order < l.order || (target.code === l.code && Number(m[2]) < n);
      check(earlier, 'prereq', `${l.code}.${key} ← ${id}: not earlier`);
      if (target.code !== l.code && l.kind !== 'synthesis') {
        check(l.prerequisiteLessonCodes.includes(target.code), 'prereq', `${l.code} ← ${target.code}: named by a point, missing at the lesson grain`);
      }
    }
  }
}
for (const l of lessons.filter((x) => 'beyondProgramme' in x)) {
  const b = l.beyondProgramme;
  check(l.kind === 'lesson', 'beyond', `${l.code}: only a lesson goes beyond`);
  check(JSON.stringify(Object.keys(b).sort()) === JSON.stringify(['decidedBy', 'decidedOn', 'note', 'points']), 'beyond', `${l.code}: keys`);
  check(Array.isArray(b.points) && b.points.length >= 1 && new Set(b.points).size === b.points.length, 'beyond', `${l.code}: points`);
  for (const p of b.points ?? []) check(/^P\d+$/.test(p) && Number(p.slice(1)) <= l.pointsToLearn.length, 'beyond', `${l.code}.${p}: no such point`);
  check(b.decidedBy === 'owner', 'beyond', `${l.code}: decidedBy`);
  check(/^\d{4}-\d{2}-\d{2}$/.test(b.decidedOn), 'beyond', `${l.code}: decidedOn`);
  check((b.note ?? '').trim().length > 20, 'beyond', `${l.code}: note`);
  // brief: the owner's decision of 2026-11-30; the beyond points come last in the lesson
  check(b.decidedOn === '2026-11-30', 'beyond', `${l.code}: decidedOn must be 2026-11-30`);
  const nums = (b.points ?? []).map((p) => Number(p.slice(1))).sort((a, c) => a - c);
  check(nums.every((x, i) => x === l.pointsToLearn.length - nums.length + 1 + i), 'beyond', `${l.code}: beyond points must be the last ones`);
}
for (const u of units) {
  const ls = lessons.filter((l) => l.unitId === u.code).sort((a, b) => a.order - b.order);
  check(ls.filter((l) => l.kind === 'synthesis').length === 1, 'unit', `${u.code}: exactly one synthesis`);
  check(ls.at(-1)?.kind === 'synthesis' && ls.at(-1)?.code === u.synthesisLessonCode, 'unit', `${u.code}: the synthesis comes last`);
  check(ls.length >= 4 && ls.length <= 7, 'unit', `${u.code}: ${ls.length} lessons with the synthesis (4 to 7)`);
  check(u.objectives.length >= 3 && u.objectives.length <= 5, 'unit', `${u.code}: 3 to 5 objectives`);
  check(Boolean(u.title && u.subtitle), 'unit', `${u.code}: title and subtitle`);
  const orders = ls.map((l) => l.order);
  check(orders.every((o, i) => o === orders[0] + i), 'unit', `${u.code}: lessons not contiguous in the year`);
  // brief
  check(JSON.stringify(u.lessonCodes) === JSON.stringify(ls.filter((l) => l.kind === 'lesson').map((l) => l.code)), 'unit', `${u.code}: lessonCodes`);
  check(u.number === u.order + 1 && u.textbook === null && u.challenge === null, 'unit', `${u.code}: number / textbook / challenge`);
}
{
  const us = units.slice().sort((a, b) => a.order - b.order);
  check(us.every((u, i) => u.order === i), 'order', 'unit orders must run 0..n-1');
  const first = us.map((u) => Math.min(...lessons.filter((l) => l.unitId === u.code).map((l) => l.order)));
  check(first.every((x, i) => i === 0 || first[i - 1] < x), 'order', 'units must follow the lessons’ order');
  const orders = lessons.map((l) => l.order).sort((a, b) => a - b);
  check(orders.every((o, i) => o === i), 'order', 'lesson orders must run 0..n-1');
}

// ── the brief of the 6e draft ───────────────────────────────────────────────────────────────────────────────────
const SYNTH_DESC = 'Une révision rapide de tout le chapitre : les idées, les règles, les pièges et les mots de ses leçons, une manipulation pour chacune, deux exercices résolus et un quiz.';
for (const u of units) {
  const s = byCode.get(u.synthesisLessonCode);
  if (!s) { err('synthesis', `${u.code}: no synthesis lesson`); continue; }
  const own = lessons.filter((l) => l.unitId === u.code && l.kind === 'lesson').sort((a, b) => a.order - b.order);
  check(s.code === `bilan-${u.code}`, 'synthesis', `${u.code}: synthesis code must be bilan-${u.code}`);
  check(s.title === `Bilan — ${u.title}`, 'synthesis', `${s.code}: title`);
  check(s.decompositionType === 'editorial_synthesis' && s.sourceTopicId === null, 'synthesis', `${s.code}: decompositionType / sourceTopicId`);
  check(s.description === SYNTH_DESC, 'synthesis', `${s.code}: description`);
  check(s.pointsToLearn[0] === `Résoudre un problème qui mobilise les capacités de l’unité « ${u.title} »`, 'synthesis', `${s.code}: point`);
  check(JSON.stringify(s.prerequisiteLessonCodes) === JSON.stringify(own.map((l) => l.code)), 'synthesis', `${s.code}: prerequisites = the unit's lessons`);
  check(JSON.stringify(s.pointPrerequisites) === JSON.stringify({ P1: own.map((l) => `${GRADE}_${l.code}_P${l.pointsToLearn.length}`) }), 'synthesis', `${s.code}: P1 = the last point of each lesson`);
  check(own.length >= 3 && own.length <= 6, 'unit', `${u.code}: ${own.length} lessons before the synthesis (3 to 6)`);
}
for (const l of lessons.filter((x) => x.kind === 'lesson')) {
  check(l.status === 'coming_soon', 'brief', `${l.code}: status must be coming_soon`);
  check(l.decisionStatus === 'draft' && l.decompositionType === 'editorial_lesson', 'brief', `${l.code}: decisionStatus / decompositionType`);
  check(l.programmeItems.some((id) => itemById.get(id)?.segment === l.sourceTopicId), 'brief', `${l.code}: sourceTopicId ${l.sourceTopicId} is the segment of none of its items`);
  check((l.description ?? '').length > 20, 'brief', `${l.code}: description`);
}
for (const id of itemById.keys()) {
  check(lessons.some((l) => l.kind === 'lesson' && l.programmeItems.includes(id)), 'coverage', `${id}: declared by no lesson`);
}
check(ITEMS.length === 107, 'coverage', `items.json holds ${ITEMS.length} items, not 107`);
// codes unique across grades
for (const [name, lf, uf] of otherGrades) {
  const theirs = new Set([...(lf?.lessons ?? []).map((l) => l.code), ...(uf?.units ?? []).map((u) => u.code)]);
  for (const c of [...units.map((u) => u.code), ...lessons.map((l) => l.code)]) check(!theirs.has(c), 'codes', `${c}: already used in ${name}`);
}
// programme.json
{
  const topics = programmeFile.domains.flatMap((d) => d.topics.map((t) => ({ ...t, domain: d.id })));
  check(programmeFile.grade === GRADE, 'programme', 'grade');
  for (const s of itemsFile.segments) {
    const t = topics.filter((x) => x.id === s.id);
    check(t.length === 1, 'programme', `${s.id}: exactly one topic`);
    if (t[0]) check(t[0].title === s.title && t[0].domain === s.domain, 'programme', `${s.id}: title / domain of the segment`);
  }
  check(topics.length === itemsFile.segments.length, 'programme', 'one topic per segment, no other');
  for (const l of lessons.filter((x) => x.kind === 'lesson')) check(topics.some((t) => t.id === l.sourceTopicId), 'programme', `${l.code}: sourceTopicId not a topic`);
}

// ── learningNet.test.js — items, threads, links ─────────────────────────────────────────────────────────────────
const LINKS = netFile.links;
const THREADS = netFile.threads;
const LINK_TYPES = Object.keys(liveNet.linkTypes);
const segNumber = (id) => segById.get(itemById.get(id).segment).number;
const itemRank = (id) => segNumber(id) * 100 + itemById.get(id).number;
const homeOf = (id) => lessons.filter((l) => l.kind !== 'synthesis' && l.programmeItems.includes(id)).sort((a, b) => a.order - b.order)[0] ?? null;

{
  const all = THREADS.flatMap((t) => t.items);
  check(new Set(all).size === all.length, 'threads', 'an item is in two threads');
  for (const id of all) check(itemById.has(id), 'threads', `${id}: not a 6e item`);
  for (const id of itemById.keys()) check(all.includes(id), 'threads', `${id}: in no thread`);
  const live = new Map(liveNet.threads.map((t) => [t.id, t]));
  for (const t of THREADS) {
    check(/^[a-z0-9]+(-[a-z0-9]+)*$/.test(t.id) && t.title && t.domain, 'threads', `${t.id}: id / title / domain`);
    if (live.has(t.id)) check(live.get(t.id).title === t.title && live.get(t.id).domain === t.domain, 'threads', `${t.id}: reused thread must keep the live title and domain`);
  }
}
for (const k of LINKS) {
  const tag = `${k.from} → ${k.to}`;
  if (!itemById.has(k.from) || !itemById.has(k.to)) { err('links', `${tag}: unknown item`); continue; }
  check(k.from !== k.to, 'links', `${tag}: to itself`);
  check(LINK_TYPES.includes(k.type), 'links', `${tag}: type ${k.type}`);
  check(segNumber(k.from) <= segNumber(k.to), 'links', `${tag}: from a higher segment to a lower one`);
  if (k.type !== 'requires') check(itemRank(k.from) < itemRank(k.to), 'links', `${tag}: ${k.type} must come back to a strictly earlier item`);
  if (k.type === 'extends') check((k.addedValue ?? '').trim().length > 5, 'links', `${tag}: addedValue`);
  if (k.type === 'consolidates') check((k.note ?? '').trim().length > 5, 'links', `${tag}: note`);
  check(['core', 'support'].includes(k.weight), 'weights', `${tag}: weight`);
  if (k.weight === 'support') check((k.weightNote ?? '').length > 20, 'weights', `${tag}: a support says why`);
  if (k.weight === 'core') check(k.weightNote === undefined, 'weights', `${tag}: a core link has no weightNote`);
  const a = homeOf(k.from);
  const b = homeOf(k.to);
  check(Boolean(a && b), 'links', `${tag}: an end has no home lesson`);
  if (a && b) check(a.order <= b.order, 'links', `${tag}: from ${a.code} (home, order ${a.order}) to ${b.code} (order ${b.order}) — a home lesson later in the year`);
}
{
  const pairs = LINKS.map((k) => `${k.from}>${k.to}`);
  check(new Set(pairs).size === pairs.length, 'links', 'a link is written twice');
  const based = LINKS.filter((l) => l.type !== 'requires').map((l) => l.to);
  check(new Set(based).size === based.length, 'links', `an item has two bases: ${based.filter((x, i) => based.indexOf(x) !== i).join(', ')}`);
  const out = new Map([...itemById.keys()].map((id) => [id, []]));
  for (const k of LINKS) out.get(k.from)?.push(k.to);
  const state = new Map();
  const visit = (id, path) => {
    if (state.get(id) === 'done') return;
    if (state.get(id) === 'open') { err('links', `cycle: ${[...path, id].join(' → ')}`); return; }
    state.set(id, 'open');
    for (const next of out.get(id)) visit(next, [...path, id]);
    state.set(id, 'done');
  };
  for (const id of itemById.keys()) visit(id, []);
}
// every lesson pair declared in the catalogue (lesson grain or through a point) is explained by the links
{
  const into = new Map();
  for (const k of LINKS) (into.get(k.to) ?? into.set(k.to, []).get(k.to)).push(k.from);
  const ancestors = (ids) => {
    const seen = new Set(ids);
    const todo = [...ids];
    while (todo.length) for (const f of into.get(todo.pop()) ?? []) if (!seen.has(f)) { seen.add(f); todo.push(f); }
    return seen;
  };
  const pairs = new Set();
  for (const l of lessons.filter((x) => x.kind !== 'synthesis')) {
    for (const b of l.prerequisiteLessonCodes) pairs.add(`${l.code}<${b}`);
    for (const list of Object.values(l.pointPrerequisites ?? {})) {
      for (const lp of list) {
        const m = /^6e_([a-z0-9-]+)_P\d+$/.exec(lp);
        if (m && m[1] !== l.code) pairs.add(`${l.code}<${m[1]}`);
      }
    }
  }
  for (const p of pairs) {
    const [a, b] = p.split('<');
    if (!byCode.has(a) || !byCode.has(b)) continue;
    const up = ancestors(byCode.get(a).programmeItems);
    check(byCode.get(b).programmeItems.some((id) => up.has(id)), 'explained', `${a} ← ${b}: no item of ${b} is an ancestor of, or the same as, an item of ${a}`);
  }
}

// ── report ───────────────────────────────────────────────────────────────────────────────────────────────────────
const lessonCount = lessons.filter((l) => l.kind === 'lesson').length;
const beyond = lessons.filter((l) => l.beyondProgramme).reduce((n, l) => n + l.beyondProgramme.points.length, 0);
console.log(
  `6e draft: ${units.length} units, ${lessons.length} lessons (${lessonCount} + ${lessons.length - lessonCount} syntheses), ` +
    `${lessons.reduce((n, l) => n + l.pointsToLearn.length, 0)} learning points (${beyond} beyond the programme), ` +
    `${ITEMS.length} items, ${THREADS.length} threads, ${LINKS.length} links ` +
    `(${LINKS.filter((k) => k.weight === 'core').length} core, ${LINKS.filter((k) => k.weight === 'support').length} support).`,
);
for (const e of errors) console.log(`  ✗ ${e}`);
console.log(`${errors.length} error${errors.length === 1 ? '' : 's'}.`);
process.exit(errors.length ? 1 : 0);
