#!/usr/bin/env node
/**
 * retire-lesson — removes ONE legacy lesson (an old chapter of the old site, docs/architecture/LEGACY_LESSONS.md) once the
 * v2 lessons it stands for are published (owner, 2026-11-30: « when i create a new version of the lesson as game v2 we
 * replace it »). packages/core/curriculum/fr/legacy.test.js FAILS, naming the lesson and this command, as soon as every
 * lesson of its `covers` is `available`.
 *
 *   node scripts/legacy/retire-lesson.mjs <code>                      # the reason is written from its `covers`
 *   node scripts/legacy/retire-lesson.mjs <code> --reason "<text>"    # required while a covering lesson is not available
 *   node scripts/legacy/retire-lesson.mjs <code> --dry-run
 *
 * It deletes apps/web/src/lessons/legacy/college/<grade>/<theme>/<code>/, moves the catalogue entry to `retired`
 * (with the date and the reason), and regenerates the lesson index. The old common files the lesson reached stay (other
 * legacy lessons may use them): `legacy/common` goes as a whole with the last legacy lesson.
 *
 * THE SERVER (it prints this, SERVER_STEPS): the curriculum importer only walks the lessons it is given — a lesson that
 * LEFT the export keeps its row, its `published` status and its live learning points (CurriculumImporter); the content
 * registry import retires only inside the lessons its export mentions, so the lesson's modules and boss items stay too
 * (ContentRegistryImporter). The only server act is to ARCHIVE the row, never delete it: student progress, evidence and
 * final-test attempts stay readable, and ContentAccess, which reads the lesson's state, stops serving it.
 */
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '../..');
const FR = join(ROOT, 'packages/core/curriculum/fr');
const CATALOGUE = join(FR, 'legacy_lessons_2026_2027.json');

const readJson = (file) => JSON.parse(readFileSync(file, 'utf8'));
const writeJson = (file, data) => writeFileSync(file, `${JSON.stringify(data, null, 2)}\n`);

/** The net lessons of a grade, by code (the files the catalogue is built from). */
const netLessons = (grade) =>
  new Map(readJson(join(FR, `lessons_${grade}_2026_2027.json`)).lessons.map((l) => [l.code, l]));

/** What must be done on each server once a legacy lesson is retired (verified on CurriculumImporter, 2026-11-30). */
export function serverSteps(code) {
  return [
    `Server (local, then production) — nothing of a student's history is deleted:`,
    `  1. php8.4 artisan smarter:import-curriculum && php8.4 artisan smarter:import-content-registry`,
    `     — « ${code} » left both exports, and NEITHER importer touches it: its row stays published, its points, modules`,
    `       and boss items stay live (each importer only walks/retires inside the lessons its export names);`,
    `  2. ARCHIVE the row (publication_status = archived; progress, evidence, attempts stay): the admin's « Contenu »`,
    `     (PATCH /api/admin/content/lesson/{id}/status archived), or the SQL of`,
    `     php8.4 artisan smarter:curriculum-sql --retire-lesson=${code} (a base without artisan). Never prune it with`,
    `     smarter:prune-retired-learning-points --with-history / --delete-lesson: those delete the students' history.`,
  ];
}

/** Plans the retirement: what is removed and the new content of both files. Pure apart from the reads. */
export function planRetire(code, { reason = null, today = new Date().toISOString().slice(0, 10) } = {}) {
  const catalogue = readJson(CATALOGUE);
  const entry = catalogue.lessons.find((l) => l.code === code);
  if (!entry) {
    const retired = (catalogue.retired ?? []).find((l) => l.code === code);
    throw new Error(retired ? `« ${code} » is already retired` : `« ${code} » is not in the legacy catalogue`);
  }
  const net = netLessons(entry.grade);
  const covers = entry.covers ?? [];
  const allAvailable = covers.length > 0 && covers.every((c) => net.get(c)?.status === 'available');
  if (!reason && !allAvailable) {
    const waiting = covers.filter((c) => net.get(c)?.status !== 'available');
    throw new Error(
      `« ${code} »: ${covers.length ? `${waiting.join(', ')} not available yet` : 'it covers no lesson'} — give the owner's reason with --reason "<text>"`,
    );
  }
  const why = reason ?? `Replaced: every lesson it stood for is available (${covers.join(', ')}).`;
  return {
    entry,
    dir: join(ROOT, 'apps/web/src/lessons/legacy/college', entry.grade, entry.theme, entry.code),
    catalogue: {
      ...catalogue,
      lessons: catalogue.lessons.filter((l) => l.code !== code),
      retired: [...(catalogue.retired ?? []), { code, grade: entry.grade, reason: why, retiredOn: today }],
    },
  };
}

function main() {
  const args = process.argv.slice(2);
  const code = args.find((a, i) => !a.startsWith('--') && args[i - 1] !== '--reason');
  const reasonAt = args.indexOf('--reason');
  const reason = reasonAt >= 0 ? args[reasonAt + 1] : null;
  if (!code) {
    console.error('usage: node scripts/legacy/retire-lesson.mjs <code> [--reason "<text>"] [--dry-run]');
    process.exit(2);
  }
  let plan;
  try {
    plan = planRetire(code, { reason });
  } catch (error) {
    console.error(`✗ ${error.message}`);
    process.exit(1);
  }
  if (args.includes('--dry-run')) {
    console.log(`would delete ${relative(ROOT, plan.dir)}${existsSync(plan.dir) ? '' : ' (absent)'}`);
    console.log(`would move « ${code} » to retired: ${plan.catalogue.retired.at(-1).reason}`);
    console.log(serverSteps(code).join('\n'));
    return;
  }
  rmSync(plan.dir, { recursive: true, force: true });
  writeJson(CATALOGUE, plan.catalogue);
  execFileSync('node', [join(ROOT, 'scripts/generate-lesson-index.mjs')], { stdio: 'inherit' });
  console.log(`✅ « ${code} » retired: its folder is deleted, its entry is in « retired ».`);
  console.log(serverSteps(code).join('\n'));
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) main();
