#!/usr/bin/env node
/**
 * port-lesson — copies ONE old collège lesson of the old French site (commit 0ddfb987) into the legacy root of this tree,
 * VERBATIM, and rewrites only what cannot work here (docs/architecture/LEGACY_LESSONS.md; owner, 2026-11-30: « keep the
 * old code of the lesson, when i create a new version of the lesson as game v2 we replace it »).
 *
 *   node scripts/legacy/port-lesson.mjs <code>            # port one lesson of the legacy catalogue
 *   node scripts/legacy/port-lesson.mjs --common           # (re)copy the old shared code every collège lesson reaches
 *   node scripts/legacy/port-lesson.mjs <code> --dry-run   # say what would be written, write nothing
 *
 * What it does, for `<code>` (an entry of packages/core/curriculum/fr/legacy_lessons_2026_2027.json):
 *   1. reads the old folder apps/web/src/lessons/college/<grade>/<theme>/<folder>/ from git (0ddfb987) — never the
 *      old checkout on disk — and writes it to apps/web/src/lessons/legacy/college/<grade>/<theme>/<code>/ (the folder
 *      is named by the CODE: the lazy loaders find a lesson by its folder; only `racines-carrees-4e` / `-3e` differ);
 *      old tests (`*.test.*`) are not copied — they guarded the old tree;
 *   2. copies every file of the old `lessons/common/` the lesson reaches and that is not there yet, under
 *      apps/web/src/lessons/legacy/common/ (same tree shape, so the relative imports resolve unchanged);
 *   3. re-points every import that leaves `lessons/` to its SEAM (apps/web/src/lessons/legacy/seams/, table SEAMS
 *      below), and an `@smarter-academy/core` import that names a function this tree's core no longer has to
 *      seams/core.js; four old common files are REPLACED by a one-line re-export of their seam (REPLACED below);
 *   4. REWRITES the lesson's routes.jsx (and only it) into a call of `buildLegacyLessonRoutes`
 *      (apps/web/src/lessons/legacy/legacyRoutes.jsx), keeping its modules, its knowledge map and its print titles;
 *   5. regenerates the lesson index. (Every live entry of the legacy catalogue is ported since 2026-11-30: there is no
 *      separate « ported » list — the index generator refuses a live entry without its folder.)
 *
 * It refuses (and writes nothing) when the lesson imports another old lesson that is not ported yet, or reaches a file
 * outside `lessons/` that has no seam: the message names what to do.
 */
import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join, posix, relative } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

export const OLD_COMMIT = '0ddfb987';
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '../..');
const OLD_SRC = 'apps/web/src'; // inside the old commit
const OLD_LESSONS = `${OLD_SRC}/lessons`;
const LEGACY = join(ROOT, 'apps/web/src/lessons/legacy');

/** Old module (path under the old apps/web/src) → the seam that stands for it here (under lessons/legacy/seams/). */
export const SEAMS = {
  'context/AuthContext.jsx': 'auth.js',
  'context/WorkspaceLayoutContext.jsx': 'workspaceLayout.js',
  'context/ContentAvailabilityContext.jsx': 'contentAvailability.js',
  'utils/storage.js': 'storage.js',
  'services/learningEvidenceService.js': 'evidenceService.js',
  'services/finalTestAttemptService.js': 'finalTestAttemptService.js',
  'features/reports/ReportButton.jsx': 'reports.js',
  'features/practice/practiceCapability.js': 'practice.jsx',
  'features/practice/PracticeEntryCard.jsx': 'practice.jsx',
};

/** Old common files that are NOT copied: each becomes a one-line re-export of its seam. */
export const REPLACED = {
  'common/hooks/useProgress.js': "export { useProgress } from '../../seams/progress';\n",
  'common/hooks/useEvidenceSubmission.js': "export { useEvidenceSubmission } from '../../seams/evidence';\n",
  'common/hooks/useFinalTestAttempt.js': "export { useFinalTestAttempt } from '../../seams/finalTestAttempt';\n",
};
// The old progressQueue.js is reached only through the old useProgress: replaced with it, never copied.
const NEVER_COPIED = new Set(['common/progressQueue.js']);
// Old common files a SEAM itself imports (seams/evidence.js keeps the old offline queue): always copied by --common.
const NEEDED_BY_SEAMS = ['common/evidenceQueue.js'];

const REPLACED_HEADER =
  '// LEGACY STUB (scripts/legacy/port-lesson.mjs): the old file is replaced by its seam — docs/architecture/LEGACY_LESSONS.md.\n';

// ── git access to the old tree ──────────────────────────────────────────────

const git = (...args) => execFileSync('git', ['-C', ROOT, ...args], { encoding: 'utf8', maxBuffer: 256 * 1024 * 1024 });
let oldFiles = null;
/** Every file path of the old commit under apps/web/src. */
function oldTree() {
  oldFiles ??= new Set(git('ls-tree', '-r', '--name-only', OLD_COMMIT, '--', OLD_SRC).split('\n').filter(Boolean));
  return oldFiles;
}
const blobCache = new Map();
/** Reads many old files in ONE git call (cat-file --batch). */
function readOld(paths) {
  const wanted = paths.filter((p) => !blobCache.has(p));
  if (wanted.length) {
    const out = spawnSync('git', ['-C', ROOT, 'cat-file', '--batch'], {
      input: wanted.map((p) => `${OLD_COMMIT}:${p}`).join('\n') + '\n',
      maxBuffer: 512 * 1024 * 1024,
    }).stdout;
    let at = 0;
    for (const p of wanted) {
      const nl = out.indexOf(10, at);
      const header = out.subarray(at, nl).toString();
      const size = Number(header.split(' ')[2]);
      if (!Number.isFinite(size)) throw new Error(`git cat-file: ${header} (${p})`);
      blobCache.set(p, out.subarray(nl + 1, nl + 1 + size).toString('utf8'));
      at = nl + 1 + size + 1;
    }
  }
  return paths.map((p) => blobCache.get(p));
}
const readOne = (p) => readOld([p])[0];

// ── imports ─────────────────────────────────────────────────────────────────

const IMPORT_RE =
  /((?:import|export)\s[^'"`;]*?from\s*)(['"])([^'"]+)\2|(import\s*\(\s*)(['"])([^'"]+)\5(\s*\))|(import\s+)(['"])([^'"]+)\9/g;

/** Each import specifier of a source, with a function to rewrite them all. */
function specifiers(src) {
  return [...src.matchAll(IMPORT_RE)].map((m) => m[3] ?? m[6] ?? m[10]);
}
function rewriteSpecifiers(src, rewrite) {
  return src.replace(IMPORT_RE, (whole, a1, q1, s1, a2, q2, s2, c2, a3, q3, s3, offset) => {
    // An import quoted in a COMMENT (« * import { X } from './knowledge'; ») is text: left as it is.
    const lineStart = src.lastIndexOf('\n', offset) + 1;
    if (/^\s*(\*|\/\/)/.test(src.slice(lineStart, offset))) return whole;
    if (s1 !== undefined) return `${a1}${q1}${rewrite(s1, whole)}${q1}`;
    if (s2 !== undefined) return `${a2}${q2}${rewrite(s2, whole)}${q2}${c2}`;
    return `${a3}${q3}${rewrite(s3, whole)}${q3}`;
  });
}

/** Resolves a relative import of an old file in the old tree (the extensions Vite tries). */
function resolveOld(fromFile, spec) {
  const base = posix.normalize(posix.join(posix.dirname(fromFile), spec));
  for (const c of [base, `${base}.js`, `${base}.jsx`, `${base}.mjs`, `${base}/index.js`, `${base}/index.jsx`]) {
    if (oldTree().has(c)) return c;
  }
  return null;
}

let coreNames = null;
/** The names this tree's `@smarter-academy/core` still exports. */
async function thisTreeCoreNames() {
  coreNames ??= new Set(Object.keys(await import(pathToFileURL(join(ROOT, 'packages/core/index.js')).href)));
  return coreNames;
}

/** `<grade>/<theme>/<folder>` of an old lesson file, or null. */
const oldLessonOf = (oldPath) => oldPath.match(/^apps\/web\/src\/lessons\/college\/([^/]+\/[^/]+\/[^/]+)\//)?.[1] ?? null;

// ── the walk ────────────────────────────────────────────────────────────────

/**
 * Plans the copy of an old lesson folder (or of the common files only): every file to write, with its new content.
 * @param {{ lessonDir?: string, destDir?: string, catalogue: object[], extraCommon?: string[] }} opts
 * @returns {{ writes: Map<string,string>, problems: string[], commonReached: Set<string> }}
 */
export async function planPort({ lessonDir, destDir, catalogue, extraCommon = [] }) {
  const names = await thisTreeCoreNames();
  const writes = new Map(); // absolute destination → content
  const problems = [];
  const commonReached = new Set();
  const ownLesson = lessonDir ? oldLessonOf(`${lessonDir}/x`) : null;
  const portedFolders = new Map(
    catalogue.map((e) => [`${e.grade}/${e.theme}/${e.folder}`, e]),
  );

  const queue = [];
  if (lessonDir) {
    for (const p of oldTree()) {
      if (p.startsWith(`${lessonDir}/`) && /\.(jsx?|mjs)$/.test(p) && !/\.test\./.test(p)) queue.push(p);
    }
  }
  queue.push(...extraCommon);
  readOld(queue);
  const seen = new Set();

  const destOf = (oldPath) => {
    if (lessonDir && oldPath.startsWith(`${lessonDir}/`)) return join(destDir, oldPath.slice(lessonDir.length + 1));
    return join(LEGACY, oldPath.slice(`${OLD_LESSONS}/`.length)); // common/…
  };

  while (queue.length) {
    const file = queue.shift();
    if (seen.has(file)) continue;
    seen.add(file);
    const inLessons = file.slice(`${OLD_LESSONS}/`.length);
    if (REPLACED[inLessons]) {
      writes.set(destOf(file), REPLACED_HEADER + REPLACED[inLessons]);
      continue;
    }
    if (NEVER_COPIED.has(inLessons)) {
      problems.push(`${file}: reached, but the old progress queue is never copied (it must only be reached through the old useProgress)`);
      continue;
    }
    if (inLessons.startsWith('common/')) commonReached.add(inLessons);
    const dest = destOf(file);
    if (inLessons.startsWith('common/') && existsSync(dest) && !extraCommon.includes(file)) {
      // Already copied by an earlier port: its imports were followed then.
      continue;
    }
    const src = readOne(file);
    if (src === undefined) {
      problems.push(`${file}: not in ${OLD_COMMIT}`);
      continue;
    }
    // ROUTES.JSX of the lesson itself: rewritten whole, below.
    if (lessonDir && file === `${lessonDir}/routes.jsx`) continue;

    const missingCore = [];
    for (const m of src.matchAll(/import\s*\{([^}]+)\}\s*from\s*'@smarter-academy\/core'/g)) {
      for (const n of m[1].split(',').map((x) => x.trim().split(/\s+as\s+/)[0]).filter(Boolean)) {
        if (!names.has(n)) missingCore.push(n);
      }
    }

    const out = rewriteSpecifiers(src, (spec, whole) => {
      if (spec === '@smarter-academy/core') {
        const imported = whole.match(/\{([^}]+)\}/)?.[1]?.split(',').map((x) => x.trim().split(/\s+as\s+/)[0]) ?? [];
        if (!imported.some((n) => n && !names.has(n))) return spec;
        return relPosix(dirname(dest), join(LEGACY, 'seams/core'));
      }
      if (!spec.startsWith('.')) return spec;
      const target = resolveOld(file, spec);
      if (!target) {
        problems.push(`${file}: import « ${spec} » resolves to nothing in ${OLD_COMMIT}`);
        return spec;
      }
      if (!target.startsWith(`${OLD_LESSONS}/`)) {
        const seam = SEAMS[target.slice(`${OLD_SRC}/`.length)];
        if (!seam) {
          problems.push(`${file}: imports « ${target} », outside lessons/, which has no seam — add one to SEAMS (scripts/legacy/port-lesson.mjs) and to apps/web/src/lessons/legacy/seams/`);
          return spec;
        }
        return relPosix(dirname(dest), join(LEGACY, 'seams', seam)).replace(/\.(js|jsx)$/, '');
      }
      const targetLesson = oldLessonOf(target);
      if (targetLesson && targetLesson !== ownLesson) {
        // A CROSS-LESSON import (6e constructions-geometriques → parallelisme-perpendicularite): the other lesson must
        // be ported first; its folder here is named by its code.
        const entry = portedFolders.get(targetLesson);
        const [g, t] = targetLesson.split('/');
        const there = entry && join(LEGACY, 'college', g, t, entry.code);
        if (!entry || !existsSync(join(there, 'lesson.config.js'))) {
          problems.push(`${file}: imports « ${target} » of the old lesson ${targetLesson}, not ported yet — port it first (node scripts/legacy/port-lesson.mjs ${entry?.code ?? '<its code>'})`);
          return spec;
        }
        const rest = target.slice(`${OLD_LESSONS}/college/${targetLesson}/`.length);
        return relPosix(dirname(dest), join(there, rest)).replace(/\.(js|jsx)$/, (ext) => (spec.endsWith(ext) ? ext : ''));
      }
      if (!seen.has(target)) queue.push(target);
      readOld([target]);
      return spec;
    });
    void missingCore;
    writes.set(dest, out);
  }
  return { writes, problems, commonReached };
}

function relPosix(fromDir, to) {
  let r = relative(fromDir, to).split('\\').join('/');
  if (!r.startsWith('.')) r = `./${r}`;
  return r;
}

// ── routes.jsx ──────────────────────────────────────────────────────────────

/**
 * The new routes.jsx of a legacy lesson: the same modules (by number), the same knowledge map and print titles as the
 * old one, mounted by `buildLegacyLessonRoutes`. Two old shapes exist: an explicit MODULE_COMPONENTS map (41 lessons)
 * and an `import.meta.glob('./modules/Module*.jsx')` keyed by the number in the file name (41 lessons).
 */
export function rewriteRoutes(oldRoutes, moduleFilesOnDisk, { code, dest }) {
  const fn = oldRoutes.match(/export default function (\w+)/)?.[1];
  if (!fn) throw new Error(`${code}: the old routes.jsx has no named default export`);
  const printTitle = oldRoutes.match(/printTitle=(?:"([^"]*)"|\{'([^']*)'\})/);
  const printSubject = oldRoutes.match(/printSubject=(?:"([^"]*)"|\{'([^']*)'\})/);
  const knowledge = oldRoutes.match(/loadKnowledge\s*=\s*\(\)\s*=>\s*import\('([^']+)'\)/)?.[1] ?? null;
  const home = oldRoutes.match(/LessonHome\s*=\s*lazy\(\(\)\s*=>\s*import\('([^']+)'\)\)/)?.[1];
  if (!home) throw new Error(`${code}: the old routes.jsx has no LessonHome = lazy(() => import(…))`);

  const modules = new Map();
  for (const m of oldRoutes.matchAll(/(\d+)\s*:\s*lazy\(\(\)\s*=>\s*import\('(\.\/modules\/[^']+)'\)\)/g)) modules.set(Number(m[1]), m[2]);
  if (modules.size === 0) {
    if (!/import\.meta\.glob\('\.\/modules\/Module\*\.jsx'\)/.test(oldRoutes)) {
      throw new Error(`${code}: the old routes.jsx has neither a MODULE_COMPONENTS map nor the Module*.jsx glob`);
    }
    for (const f of moduleFilesOnDisk) {
      const n = f.match(/^Module(\d+)/)?.[1];
      if (n != null) modules.set(Number(n), `./modules/${f}`);
    }
  }
  const builder = relPosix(dest, join(LEGACY, 'legacyRoutes.jsx')).replace(/\.jsx$/, '');
  const lines = [...modules.entries()]
    .sort(([a], [b]) => a - b)
    .map(([n, p]) => `  ${n}: () => import('${p}'),`);
  const q = (v) => (v == null ? 'null' : `'${v.replace(/\\/g, '\\\\').replace(/'/g, "\\'")}'`);
  return `// LEGACY LESSON « ${code} » — GENERATED by scripts/legacy/port-lesson.mjs from the old site's routes.jsx (${OLD_COMMIT}).
// The lesson's own code is the old code, copied verbatim (docs/architecture/LEGACY_LESSONS.md); only this file is rewritten:
// the same home, modules and knowledge map, mounted by buildLegacyLessonRoutes inside this tree's lesson frame.
import { LESSON_CONFIG, LESSON_BASE_PATH } from './lesson.config';
import { buildLegacyLessonRoutes } from '${builder}';

/** The old modules, by their number. */
const MODULES = {
${lines.join('\n')}
};

export default function ${fn}() {
  return buildLegacyLessonRoutes({
    config: LESSON_CONFIG,
    basePath: LESSON_BASE_PATH,
    loadIndex: () => import('${home}'),
    loadModule: (number) => MODULES[number],
    loadKnowledge: ${knowledge ? `() => import('${knowledge}')` : 'null'},
    printTitle: ${q(printTitle?.[1] ?? printTitle?.[2] ?? null)},
    printSubject: ${q(printSubject?.[1] ?? printSubject?.[2] ?? null)},
  });
}
`;
}

// ── catalogue ───────────────────────────────────────────────────────────────

async function legacyCatalogue() {
  const mod = await import(pathToFileURL(join(ROOT, 'packages/core/curriculum/legacyLessons.js')).href);
  return mod.LEGACY_CATALOGUE;
}

/** Every common file reached by the 82 old collège lessons (the old site's own graph). */
function commonReachedByAllOldLessons() {
  const roots = [...oldTree()].filter((p) => /^apps\/web\/src\/lessons\/college\//.test(p) && /\.(jsx?|mjs)$/.test(p) && !/\.test\./.test(p));
  readOld(roots);
  const seen = new Set();
  const common = new Set();
  const queue = [...roots];
  while (queue.length) {
    const f = queue.pop();
    if (seen.has(f)) continue;
    seen.add(f);
    const inLessons = f.slice(`${OLD_LESSONS}/`.length);
    if (REPLACED[inLessons]) continue; // a seam stands for it: its own imports are not followed
    const src = readOne(f) ?? '';
    for (const spec of specifiers(src)) {
      if (!spec.startsWith('.')) continue;
      const t = resolveOld(f, spec);
      if (!t || !t.startsWith(`${OLD_LESSONS}/`)) continue;
      if (t.startsWith(`${OLD_LESSONS}/common/`)) common.add(t);
      if (!seen.has(t)) {
        readOld([t]);
        queue.push(t);
      }
    }
  }
  return [...common].sort();
}

function writeAll(writes, dryRun) {
  for (const [dest, content] of writes) {
    if (dryRun) {
      console.log(`  would write ${relative(ROOT, dest)}`);
      continue;
    }
    mkdirSync(dirname(dest), { recursive: true });
    writeFileSync(dest, content);
  }
}

async function main() {
  const args = process.argv.slice(2);
  const dryRun = args.includes('--dry-run');
  const catalogue = await legacyCatalogue();

  if (args.includes('--common')) {
    const all = [...new Set([...commonReachedByAllOldLessons(), ...NEEDED_BY_SEAMS.map((p) => `${OLD_LESSONS}/${p}`)])].sort();
    const { writes, problems } = await planPort({ catalogue: catalogue.lessons, extraCommon: all });
    if (problems.length) {
      console.error(`✗ ${problems.length} problem(s):\n${problems.map((p) => `  ${p}`).join('\n')}`);
      process.exit(1);
    }
    writeAll(writes, dryRun);
    console.log(`✅ legacy common: ${all.length} old files reached by the collège lessons → ${writes.size} written (${Object.keys(REPLACED).length} as seam stubs).`);
    return;
  }

  const code = args.find((a) => !a.startsWith('--'));
  if (!code) {
    console.error('usage: node scripts/legacy/port-lesson.mjs <code> [--dry-run] | --common');
    process.exit(2);
  }
  const entry = catalogue.lessons.find((l) => l.code === code);
  if (!entry) {
    const retired = (catalogue.retired ?? []).find((l) => l.code === code);
    console.error(retired ? `✗ « ${code} » is RETIRED: ${retired.reason}` : `✗ « ${code} » is not in the legacy catalogue`);
    process.exit(1);
  }
  const lessonDir = `${OLD_LESSONS}/college/${entry.grade}/${entry.theme}/${entry.folder}`;
  const dest = join(LEGACY, 'college', entry.grade, entry.theme, entry.code);
  const files = [...oldTree()].filter((p) => p.startsWith(`${lessonDir}/`));
  if (!files.length) {
    console.error(`✗ no old folder ${lessonDir} in ${OLD_COMMIT}`);
    process.exit(1);
  }

  const { writes, problems } = await planPort({ lessonDir, destDir: dest, catalogue: catalogue.lessons });
  const oldRoutes = readOne(`${lessonDir}/routes.jsx`);
  const moduleFiles = files.filter((p) => p.startsWith(`${lessonDir}/modules/`)).map((p) => p.split('/').pop());
  try {
    writes.set(join(dest, 'routes.jsx'), rewriteRoutes(oldRoutes, moduleFiles, { code, dest }));
  } catch (error) {
    problems.push(error.message);
  }
  // The config must be the catalogue's: id, grade, module count.
  const config = readOne(`${lessonDir}/lesson.config.js`) ?? '';
  const id = config.match(/^\s*id:\s*'([^']+)'/m)?.[1];
  if (id !== code) problems.push(`${lessonDir}/lesson.config.js: id « ${id} » ≠ the catalogue's code « ${code} »`);

  if (problems.length) {
    console.error(`✗ ${code}: ${problems.length} problem(s) — nothing written:\n${problems.map((p) => `  ${p}`).join('\n')}`);
    process.exit(1);
  }
  writeAll(writes, dryRun);
  if (dryRun) return;

  execFileSync('node', [join(ROOT, 'scripts/generate-lesson-index.mjs')], { stdio: 'inherit' });
  console.log(`✅ ${code} ported to ${relative(ROOT, dest)} (${writes.size} files written) — it shows FIRST in the unit « ${entry.unitId} ».`);
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  await main();
}
