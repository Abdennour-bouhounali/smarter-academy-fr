#!/usr/bin/env node
/**
 * COMPILES A LESSON'S SPEC — the files a program can write alone (scripts/lib/lessonBuild.mjs), with no model:
 *
 *   npm run lesson:build -- <code>                    everything the lesson's specs give
 *   npm run lesson:build -- <code> --only knowledge,revision,bank
 *   npm run lesson:build -- <code> --check            writes nothing; exits 1 if a spec is incomplete or a file is stale
 *   npm run lesson:build -- <code> --force            also replaces a file that was written by hand
 *
 * It reads, in the lesson's folder: `lesson.blueprint.mjs` (default export: the rules, ONCE) and, if there, `bank.blueprint.mjs`
 * (default export: the exercise families). It writes `world/knowledge.js`, `world/knowledge.test.js`, `revision.js` and
 * the sheets of `content/practice/<grade>/<code>/`, prints the `coach` line of the pack, and names what to run next.
 * A file that does not carry the GENERATED header is a hand-written one: it is left alone unless --force.
 * With a `flat` part it also writes the glue (scripts/lib/lessonGlue.mjs); the pack names `board` when the lesson's
 * `board/script.js` and `board/memo.js` both exist — after a changed pack, `npm run generate:lesson-index`.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { findLesson, formatted, lessonDir } from './lib/lessonScaffold.mjs';
import {
  HEADER,
  bankFiles,
  coachOf,
  knowledgeFile,
  knowledgeTestFile,
  revisionErrors,
  revisionFile,
  specErrors,
} from './lib/lessonBuild.mjs';
import { glueErrors, glueFiles } from './lib/lessonGlue.mjs';

const args = process.argv.slice(2);
const opt = (k) => (args.includes(k) ? args[args.indexOf(k) + 1] : null);
const code = args.find((a, i) => !a.startsWith('--') && !['--only', '--root'].includes(args[i - 1]));
const root = path.resolve(opt('--root') ?? path.join(path.dirname(fileURLToPath(import.meta.url)), '..'));
const only = (opt('--only') ?? 'knowledge,revision,bank,glue').split(',');
const [check, force] = [args.includes('--check'), args.includes('--force')];

const fail = (message) => {
  console.error(`lesson:build — ${message}`);
  process.exit(1);
};
if (!code) fail('usage: npm run lesson:build -- <lesson code> [--only knowledge,revision,bank] [--check] [--force]');
const info = findLesson(root, code);
if (!info) fail(`no lesson « ${code} » in the catalogue (packages/core/curriculum/fr)`);
const dir = lessonDir(info);
const load = async (name) => {
  const file = path.join(root, dir, name);
  return fs.existsSync(file) ? (await import(`${pathToFileURL(file).href}?t=${Date.now()}`)).default : null;
};
const spec = await load('lesson.blueprint.mjs');
if (!spec) fail(`${dir}/lesson.blueprint.mjs is not written — its shape: the head of scripts/lib/lessonBuild.mjs`);
if (spec.id !== code) fail(`the spec's id is « ${spec.id} », not « ${code} »`);
const errors = [...specErrors(spec), ...(only.includes('revision') ? revisionErrors(spec) : [])];
if (errors.length) fail(`the spec is incomplete:\n  - ${errors.join('\n  - ')}`);

const files = [];
if (only.includes('knowledge')) {
  files.push({ path: `${dir}/world/knowledge.js`, text: knowledgeFile(spec) });
  files.push({ path: `${dir}/world/knowledge.test.js`, text: knowledgeTestFile(spec) });
}
if (only.includes('revision')) files.push({ path: `${dir}/revision.js`, text: revisionFile(spec) });
// the glue of a FLAT lesson (scripts/lib/lessonGlue.mjs), when the blueprint has a `flat` part
if (only.includes('glue') && spec.flat) {
  const record = JSON.parse(fs.readFileSync(path.join(root, info.catalogueFile), 'utf8')).lessons.find(
    (l) => l.code === code,
  );
  const missing = glueErrors(spec, record);
  if (missing.length) fail(`the spec's flat part is incomplete:\n  - ${missing.join('\n  - ')}`);
  // the pack names the board only when both of its files are on disk (written by hand: board.md)
  const board = ['script.js', 'memo.js'].every((f) => fs.existsSync(path.join(root, dir, 'board', f)));
  for (const f of glueFiles(spec, info, record, { board })) files.push({ path: `${dir}/${f.path}`, text: f.text });
}
const bank = only.includes('bank') ? await load('bank.blueprint.mjs') : null;
if (bank)
  for (const f of bankFiles(spec, bank, { grade: info.grade })) files.push({ path: f.path, text: f.json, bank: true });

let [written, same, packWritten] = [0, 0, false];
const kept = [];
for (const f of files) {
  const file = path.join(root, f.path);
  const text = f.bank ? f.text : await formatted(file, f.text);
  const old = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : null;
  if (old === text) {
    same += 1;
    continue;
  }
  // a sheet of the bank is data the generator owns by its folder; a code file by its header
  if (old !== null && !f.bank && !old.includes(HEADER) && !force) {
    kept.push(f.path);
    continue;
  }
  written += 1;
  if (f.path.endsWith('/lesson.pack.js')) packWritten = true;
  if (check) console.log(`stale  ${f.path}`);
  else {
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, text);
  }
}
console.log(
  `${check ? 'Would write' : 'Wrote'} ${written} file(s), ${same} already up to date${kept.length ? `, ${kept.length} written by hand left alone (--force replaces them):\n  ${kept.join('\n  ')}` : ''}.`,
);
const coach = coachOf(spec);
if (Object.keys(coach).length) console.log(`pack: coach: ${JSON.stringify(coach)}`);
if (!bank && only.includes('bank')) console.log(`no ${dir}/bank.blueprint.mjs: no exercise sheet generated.`);
if (check) process.exit(written ? 1 : 0);
console.log(`Next:${
  packWritten
    ? `
  npm run generate:lesson-index   (the pack changed: its flags in lessons/lessonIndex.generated.json)`
    : ''
}
  cd apps/web && npx vitest run ${dir.replace(/^apps\/web\//, '')} src/features/revision --maxWorkers=2${bank ? `\n  add « ${code} » to content/practice/active.json, then: npm run validate:exercises -- --strict` : ''}`);
