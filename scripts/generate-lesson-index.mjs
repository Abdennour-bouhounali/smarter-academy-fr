#!/usr/bin/env node
/**
 * generate-lesson-index — l'INDEX LÉGER des leçons construites (BUNDLE_BOUNDARIES.md §3, « Lesson index »).
 *
 *   node scripts/generate-lesson-index.mjs           # (ré)écrit apps/web/src/lessons/lessonIndex.generated.json
 *   node scripts/generate-lesson-index.mjs --check   # échoue si le fichier n'est plus à jour (npm run check:lessons)
 *
 * Pourquoi : `lessons/registry.js` répond À LA VOLÉE (synchrone) à des questions posées par du code du lot
 * d'entrée — « cette leçon est-elle construite ? combien de modules ? quel est le premier ? quel est le chemin du
 * module n ? ». Il lisait pour cela TOUS les lesson.config.js par un glob EAGER : 775 Ko de configuration dans
 * le premier téléchargement de chaque visiteur. Ce fichier ne garde que ce que ces questions exigent — rien
 * d'arabe, rien de pédagogique — et la configuration complète se charge avec la leçon (registry.loadLessonConfig).
 *
 * Depuis le 2026-11-17 la ligne d'une leçon porte aussi les DRAPEAUX de son paquet (`lesson.pack.js`, LESSON_V2.md) :
 * `pack: { phone?, world?, knowledge?, coach?, board?, revision? }` — voir `packFlags` plus bas.
 *
 * Source : chaque `lesson.config.js` sous apps/web/src/lessons/<niveau>/<classe>/… (modules de données sans
 * import, lisibles par Node). Seules les classes ACTIVES (activeGrades.js) sont indexées.
 */
import { readdirSync, statSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join, relative, dirname, basename } from 'node:path';
import { pathToFileURL, fileURLToPath } from 'node:url';
import { ACTIVE_GRADE_IDS } from '../packages/core/curriculum/activeGrades.js';
import { LEGACY_CATALOGUE, PORTED_LEGACY_CODES, legacyLessonPath } from '../packages/core/curriculum/legacyLessons.js';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const LESSONS = join(ROOT, 'apps/web/src/lessons');
const OUT = join(LESSONS, 'lessonIndex.generated.json');
const check = process.argv.includes('--check');

const LEGACY = join(LESSONS, 'legacy');
const walk = (dir, out = []) => {
  if (!existsSync(dir)) return out;
  for (const e of readdirSync(dir).sort()) {
    const p = join(dir, e);
    // The legacy root (old lessons, docs/architecture/LEGACY_LESSONS.md) is indexed apart, below.
    if (p === LEGACY) continue;
    if (statSync(p).isDirectory()) walk(p, out);
    else if (e === 'lesson.config.js') out.push(p);
  }
  return out;
};

const problems = [];
const lessons = [];
for (const file of walk(LESSONS)) {
  const rel = relative(LESSONS, file); // <niveau>/<classe>/…/<leçon>/lesson.config.js
  const [level, grade] = rel.split('/');
  if (!ACTIVE_GRADE_IDS.includes(grade)) continue;
  const { LESSON_CONFIG: c, LESSON_BASE_PATH: base } = await import(pathToFileURL(file).href);
  const dir = basename(dirname(file));
  if (!c?.id) { problems.push(`${rel} : pas de LESSON_CONFIG.id`); continue; }
  // Le chargeur paresseux (lessonLoaders.js) retrouve une leçon par son DOSSIER : il doit porter son id.
  if (dir !== c.id) problems.push(`${rel} : le dossier « ${dir} » ne porte pas l'id « ${c.id} »`);
  if (!existsSync(join(dirname(file), 'routes.jsx'))) problems.push(`${rel} : pas de routes.jsx à côté`);
  if (c.level !== level || c.grade !== grade) problems.push(`${rel} : level/grade (${c.level}/${c.grade}) ≠ dossier (${level}/${grade})`);
  const path = `/courses/${c.level}/${c.grade}/${c.chapter}/${c.id}`;
  // Le chemin est RECONSTRUIT ici, jamais stocké deux fois : il doit être celui que la leçon déclare.
  if (base !== path) problems.push(`${rel} : LESSON_BASE_PATH « ${base} » ≠ « ${path} »`);
  const modules = (c.modules ?? []).map((m) => {
    if (m.path !== `${path}/${m.slug}`) problems.push(`${rel} : module ${m.number} — path « ${m.path} » ≠ « ${path}/${m.slug} »`);
    return [Number(m.number), m.slug];
  });
  const pack = await packFlags(dirname(file), c.id, rel);
  lessons.push({ id: c.id, level: c.level, grade: c.grade, chapter: c.chapter, modules, ...(pack ? { pack } : {}) });
}

// ── LEGACY lessons (docs/architecture/LEGACY_LESSONS.md) ──────────────────────
// An old chapter of the old site, copied verbatim under lessons/legacy/college/<grade>/<old theme>/<code>/ by
// scripts/legacy/port-lesson.mjs. Its line carries `"legacy": true` and is checked against the legacy catalogue
// (packages/core/curriculum/fr/legacy_lessons_2026_2027.json, whose live `lessons` are all ported): same id, grade, old
// theme, base path and module count, and every live entry has its folder. A legacy lesson has no pack.
const legacyByCode = new Map(LEGACY_CATALOGUE.lessons.map((l) => [l.code, l]));
const legacySeen = new Set();
for (const file of walk(join(LEGACY, 'college'))) {
  const rel = relative(LESSONS, file); // legacy/college/<classe>/<thème>/<code>/lesson.config.js
  const [, level, grade, theme] = rel.split('/');
  if (!ACTIVE_GRADE_IDS.includes(grade)) continue;
  const { LESSON_CONFIG: c, LESSON_BASE_PATH: base } = await import(pathToFileURL(file).href);
  const dir = basename(dirname(file));
  if (!c?.id) { problems.push(`${rel} : pas de LESSON_CONFIG.id`); continue; }
  const entry = legacyByCode.get(c.id);
  if (!entry) { problems.push(`${rel} : « ${c.id} » n'est pas dans le catalogue des leçons legacy (fr/legacy_lessons_2026_2027.json)`); continue; }
  legacySeen.add(c.id);
  if (dir !== c.id) problems.push(`${rel} : le dossier « ${dir} » ne porte pas l'id « ${c.id} »`);
  if (!existsSync(join(dirname(file), 'routes.jsx'))) problems.push(`${rel} : pas de routes.jsx à côté`);
  if (level !== 'college' || c.level !== 'college' || c.grade !== grade || entry.grade !== grade) problems.push(`${rel} : level/grade (${c.level}/${c.grade}, catalogue ${entry.grade}) ≠ dossier (${level}/${grade})`);
  if (c.chapter !== theme || entry.theme !== theme) problems.push(`${rel} : thème (${c.chapter}, catalogue ${entry.theme}) ≠ dossier (${theme})`);
  const path = legacyLessonPath(entry);
  if (base !== path) problems.push(`${rel} : LESSON_BASE_PATH « ${base} » ≠ « ${path} »`);
  if ((c.modules ?? []).length !== entry.moduleCount) problems.push(`${rel} : ${(c.modules ?? []).length} modules, le catalogue legacy en dit ${entry.moduleCount}`);
  const modules = (c.modules ?? []).map((m) => {
    if (m.path !== `${path}/${m.slug}`) problems.push(`${rel} : module ${m.number} — path « ${m.path} » ≠ « ${path}/${m.slug} »`);
    return [Number(m.number), m.slug];
  });
  if (existsSync(join(dirname(file), 'lesson.pack.js'))) problems.push(`${rel} : une leçon legacy n'a pas de lesson.pack.js`);
  lessons.push({ id: c.id, level: c.level, grade: c.grade, chapter: c.chapter, modules, legacy: true });
}
for (const code of PORTED_LEGACY_CODES) {
  const entry = legacyByCode.get(code);
  if (ACTIVE_GRADE_IDS.includes(entry.grade) && !legacySeen.has(code)) problems.push(`fr/legacy_lessons_2026_2027.json : « ${code} » est vivant mais n'a pas de dossier sous lessons/legacy/college/${entry.grade}/${entry.theme}/${code}/ — node scripts/legacy/port-lesson.mjs ${code}, ou retire-lesson.mjs`);
}

/**
 * THE PACK of a lesson (`lesson.pack.js` beside its config; docs/architecture/LESSON_V2.md): the ONE place where a lesson
 * says what it gives the platform beyond its modules. The index keeps only its FLAGS — what the entry bundle may ask
 * without loading anything (« does it open on a phone? has it a board? which world? »); the content stays behind the
 * pack's own `() => import()`. A pack is a data module without a static import, so Node reads it here.
 */
async function packFlags(dir, lessonId, rel) {
  const file = join(dir, 'lesson.pack.js');
  if (!existsSync(file)) return null;
  const where = rel.replace('lesson.config.js', 'lesson.pack.js');
  const { LESSON_PACK: p } = await import(pathToFileURL(file).href);
  if (!p) { problems.push(`${where} : no LESSON_PACK export`); return null; }
  if (p.id !== lessonId) problems.push(`${where} : id « ${p.id} » ≠ the lesson « ${lessonId} »`);
  const KNOWN = ['id', 'phone', 'world', 'knowledge', 'coach', 'board', 'revision', 'training'];
  for (const k of Object.keys(p)) if (!KNOWN.includes(k)) problems.push(`${where} : unknown key « ${k} » (known: ${KNOWN.join(', ')})`);
  const fn = (v) => typeof v === 'function';
  if (p.world && !(typeof p.world.id === 'string' && fn(p.world.content))) problems.push(`${where} : world = { id, content: () => import() }`);
  if (p.knowledge && !fn(p.knowledge)) problems.push(`${where} : knowledge = () => import()`);
  if (p.coach && !(p.knowledge && Object.values(p.coach).every((v) => typeof v === 'string'))) problems.push(`${where} : coach = { <الكفاءة>: <knowledge item id> } and needs « knowledge »`);
  if (p.board && !(fn(p.board.script) && fn(p.board.memo))) problems.push(`${where} : board = { script: () => import(), memo: () => import() }`);
  if (p.revision && !fn(p.revision)) problems.push(`${where} : revision = () => import()`);
  if (p.phone != null && typeof p.phone !== 'boolean') problems.push(`${where} : phone = true | false`);
  const flags = {};
  if (p.phone) flags.phone = true;
  if (p.world) flags.world = p.world.id;
  if (p.knowledge) flags.knowledge = true;
  if (p.coach) flags.coach = true;
  if (p.board) flags.board = true;
  if (p.revision) flags.revision = true;
  // a FLAT world whose lesson declares the kit's training space (a 3D world always has it)
  if (p.training === true) flags.training = true;
  return flags;
}

if (problems.length) {
  console.error(`✗ Index des leçons — ${problems.length} problème(s) :\n${problems.map((p) => `  ${p}`).join('\n')}`);
  process.exit(1);
}
const ids = new Set();
for (const l of lessons) { if (ids.has(l.id)) { console.error(`✗ id en double : ${l.id}`); process.exit(1); } ids.add(l.id); }

// Une leçon par ligne : un diff lisible quand une leçon est publiée.
const body = lessons.map((l) => `    ${JSON.stringify(l)}`).join(',\n');
// No lesson yet (the empty catalogue): `"lessons": []`, not an array holding a blank line.
const list = lessons.length ? `[\n${body}\n  ]` : '[]';
const text = `{\n  "$generated": "scripts/generate-lesson-index.mjs — do not edit; npm run check:lessons checks it",\n  "modulesFormat": "[number, slug]",\n  "lessons": ${list}\n}\n`;

if (check) {
  const current = existsSync(OUT) ? readFileSync(OUT, 'utf8') : '';
  if (current !== text) {
    console.error('✗ apps/web/src/lessons/lessonIndex.generated.json n\'est plus à jour : node scripts/generate-lesson-index.mjs');
    process.exit(1);
  }
  console.log(`✅ Index des leçons à jour (${lessons.length} leçons).`);
} else {
  writeFileSync(OUT, text);
  console.log(`✅ ${relative(ROOT, OUT)} — ${lessons.length} leçons.`);
}
