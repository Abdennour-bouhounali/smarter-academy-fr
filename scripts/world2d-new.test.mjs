// world2d:new — the skeleton of a flat world on kit2d, written into a TEMPORARY tree that copies the three registries
// and holds one fake lesson folder (never this repository's own files).
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import {
  camelOf,
  GAMEWORLD,
  GLUE,
  pascalOf,
  registerFlat,
  registerFlatTest,
  registerGlue,
  registerWorlds,
  retargetBlueprint,
  run,
} from './world2d-new.mjs';

const REPO = path.resolve(import.meta.dirname, '..');
const LESSON = 'apps/web/src/lessons/college/3e/un_theme/une-unite/ma-lecon';
let root;

beforeAll(() => {
  root = mkdtempSync(path.join(tmpdir(), 'world2d-new-'));
  for (const f of ['worlds.js', 'worldKinds.js', 'worldKinds.test.js'])
    cpSync(path.join(REPO, GAMEWORLD, f), path.join(root, GAMEWORLD, f));
  mkdirSync(path.join(root, LESSON), { recursive: true });
  writeFileSync(path.join(root, LESSON, 'lesson.pack.js'), "export default { world: { id: 'tunable-world' } };\n");
  cpSync(path.join(REPO, GLUE), path.join(root, GLUE));
  writeFileSync(path.join(root, LESSON, 'lesson.blueprint.mjs'), BLUEPRINT);
});
afterAll(() => rmSync(root, { recursive: true, force: true }));

const read = (rel) => readFileSync(path.join(root, rel), 'utf8');
const BLUEPRINT = `export const BLUEPRINT = {
  id: 'ma-lecon',
  flat: {
    world: 'tunable-world',
    keep: { zoom: 'grand-zoom' },
    worldName: 'Le vieux nom',
    emoji: '📐',
  },
};
`;
const ARGS = ['--lesson', 'ma-lecon', '--world', 'le-port-du-soir', '--name', 'Le port du soir'];

describe('world2d:new', () => {
  it('names the folder and the component from the id', () => {
    expect(camelOf('le-port-du-soir')).toBe('lePortDuSoir');
    expect(pascalOf('le-port-du-soir')).toBe('LePortDuSoir');
  });

  it('a dry run writes nothing', () => {
    const r = run([...ARGS, '--dry-run'], root);
    expect(r.files).toHaveLength(8);
    expect(r.files.some((f) => existsSync(path.join(root, f)))).toBe(false);
    expect(read(`${GAMEWORLD}/worlds.js`)).not.toContain('le-port-du-soir');
  });

  it('writes the world, the lesson files and the walk, and registers the world three times', () => {
    const r = run(ARGS, root);
    const W = `${GAMEWORLD}/lePortDuSoir`;
    expect(r.files).toEqual([
      `${W}/LePortDuSoir.jsx`,
      `${W}/engine.js`,
      `${W}/art.js`,
      `${W}/places/example.js`,
      `${W}/lePortDuSoir.css`,
      `${LESSON}/world/story.js`,
      `${LESSON}/world/voice.js`,
      'apps/web/e2e/le-port-du-soir.mjs',
    ]);
    for (const f of r.files) expect(existsSync(path.join(root, f)), f).toBe(true);
    expect(r.oldWorld).toBe('tunable-world');

    const jsx = read(`${W}/LePortDuSoir.jsx`);
    expect(jsx).toContain(
      '<SlabYard {...props} mount={mountLePortDuSoir} world="le-port-du-soir" slot="le-port-du-soir" />',
    );
    // a lesson has ONE world (founder, 2026-12-10): the world opens no former version behind another address
    expect(jsx).not.toMatch(/keep|worldVersion|WORLDS/);
    const engine = read(`${W}/engine.js`);
    expect(engine).toContain("import { mountWorld2d } from '../kit2d';");
    expect(engine).toContain("import '../kit2d/kit2d.css';");
    expect(engine).toContain('export function mountLePortDuSoir(host, lesson, opts)');
    expect(read(`${W}/art.js`)).toMatch(/TO DRAW/);
    // the ride and the parcel run are kit2d's, Ligne Express's exactly (A20): no ride or run art in a new world
    expect(read(`${W}/art.js`)).not.toMatch(/export const (runner|carrier|obstacle|decor)\b/);
    expect(read(`${W}/places/example.js`)).toContain('unit:');
    expect(read(`${W}/places/example.js`)).toMatch(/TO DRAW/);

    const walk = read('apps/web/e2e/le-port-du-soir.mjs');
    expect(walk).toContain("createWalk('le-port-du-soir')");
    expect(walk).toContain("const CHAPTER = 'un_theme';");
    for (const rule of [
      'covers no control',
      'no sentence of the voice was cut',
      'the right one',
      'map(false)',
      'map(true)',
      'data-wb-close',
      'light up',
      'data-k2-parcel',
      'data-k2-arrive',
      'pure play',
      'no stale clip',
      'page.mouse.down',
      'mouseDrag',
    ])
      expect(walk, rule).toContain(rule);

    expect(read(`${GAMEWORLD}/worlds.js`)).toContain("'le-port-du-soir': () => import('./lePortDuSoir/LePortDuSoir'),");
    expect(read(`${GAMEWORLD}/worldKinds.js`)).toMatch(/FLAT_WORLDS = new Set\(\[[^\]]*'le-port-du-soir'\]\)/);
    expect(read(`${GAMEWORLD}/worldKinds.test.js`)).toMatch(/const FLAT = \[[^\]]*'le-port-du-soir'\];/);
    // the compiler's glue knows the world (a lesson carrying its `story`, no road), and the blueprint names it; the
    // `keep` line a former version left is REMOVED: nothing is kept behind `?monde=<word>`
    expect(read(GLUE)).toContain(
      "'le-port-du-soir': {\n    dir: 'kit2d/lesson',\n    lessonFn: 'storyLesson',\n    story: true,",
    );
    const bp = read(`${LESSON}/lesson.blueprint.mjs`);
    expect(bp).toContain("world: 'le-port-du-soir',\n    worldName: 'Le port du soir',");
    expect(bp).not.toContain('keep');
    expect(walk).not.toContain('?monde=${word}');
    expect(r.changed).toHaveLength(5);
  });

  it('refuses to overwrite without --force, and registers once only', () => {
    expect(() => run(ARGS, root)).toThrow(/refused — these exist/);
    const r = run([...ARGS, '--force'], root);
    expect(r.changed).toEqual([]);
    expect(read(`${GAMEWORLD}/worlds.js`).match(/'le-port-du-soir'/g)).toHaveLength(1);
  });

  it('the story it writes has every key kit2d reads: storyErrors finds nothing missing', async () => {
    const { storyErrors } = await import(pathToFileURL(path.join(REPO, GAMEWORLD, 'kit2d/world2d.js')).href);
    const { STORY } = await import(pathToFileURL(path.join(root, LESSON, 'world/story.js')).href);
    expect(storyErrors(STORY)).toEqual([]);
    expect(STORY.voice.dir).toBe('ma-lecon');
    expect(Object.keys(STORY.voice.lines)).toEqual(['hello', 'hook']);
    expect(JSON.stringify(STORY)).toContain('TODO');
  });

  it('the glue and the blueprint are edited once, and a blueprint written otherwise is refused', () => {
    const glue = read(GLUE);
    expect(registerGlue(glue, 'le-port-du-soir', 'X')).toBe(glue);
    const once = retargetBlueprint(BLUEPRINT, 'b-c');
    expect(once.oldWorld).toBe('tunable-world');
    expect(once.text).not.toContain('keep');
    expect(retargetBlueprint(once.text, 'b-c').text).toBe(once.text);
    expect(retargetBlueprint("\n  flat: {\n    world: 'a',\n  },", 'b').text).toContain("world: 'b',");
    expect(() => retargetBlueprint('export const X = {};', 'b')).toThrow(/no `flat: \{` part/);
    expect(() => retargetBlueprint("\n  flat: {\n    keep: { a: 'b' },\n", 'b')).toThrow(/world/);
  });

  it('refuses an unknown lesson and a world id that is not kebab-case', () => {
    expect(() => run(['--lesson', 'nulle-part', '--world', 'a-b', '--name', 'X'], root)).toThrow(/no folder/);
    expect(() => run(['--lesson', 'ma-lecon', '--world', 'PortDuSoir', '--name', 'X'], root)).toThrow(/kebab-case/);
    expect(() => run(['--lesson', 'ma-lecon'], root)).toThrow(/usage/);
  });

  it('the registries are edited without touching the other entries', () => {
    const worlds = "export const WORLDS = {\n  a: () => import('./a/A'),\n};\n";
    expect(registerWorlds(worlds, 'b-c', 'bC', 'BC')).toBe(
      "export const WORLDS = {\n  a: () => import('./a/A'),\n  'b-c': () => import('./bC/BC'),\n};\n",
    );
    expect(registerFlat("const FLAT_WORLDS = new Set(['a']);", 'b')).toBe("const FLAT_WORLDS = new Set(['a', 'b']);");
    expect(registerFlatTest("const FLAT = ['a'];", 'b')).toBe("const FLAT = ['a', 'b'];");
    expect(registerFlatTest("const FLAT = [\n  'a',\n];", 'b')).toBe("const FLAT = [\n  'a', 'b'];");
    // a list prettier laid on several lines keeps valid code
    expect(registerFlat("const FLAT_WORLDS = new Set([\n  'a',\n]);", 'b')).toBe(
      "const FLAT_WORLDS = new Set([\n  'a', 'b']);",
    );
  });
});
