import units from 'virtual:site-programme';
import { describe, it, expect } from 'vitest';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { lessonPackFlags, lessonsWithPack, loadLessonPack, getBuiltLessons } from './registry';
import { hasPackPart, loadPackPart } from './lessonPack';
import { isFlatWorld } from './common/gameworld/worldKinds';

const FLAGS = ['phone', 'world', 'knowledge', 'coach', 'board', 'revision', 'training'];
const WITH_PACK = getBuiltLessons()
  .map((l) => l.id)
  .filter((id) => Object.keys(lessonPackFlags(id)).length > 0);

describe('the pack of a lesson — the ONE place where it says what it gives the platform', () => {
  it('a lesson without a pack has no flag and no part: nothing is loaded for it', async () => {
    expect(lessonPackFlags('muadalat-x-murabba')).toEqual({});
    expect(lessonPackFlags('no-such-lesson')).toEqual({});
    expect(await loadLessonPack('muadalat-x-murabba')).toBe(null);
    expect(hasPackPart('muadalat-x-murabba', 'script')).toBe(false);
    expect(await loadPackPart('muadalat-x-murabba', 'world')).toBe(null);
  });

  it('the generated flags say exactly what each pack holds, and every part named really loads', async () => {
    // no lesson has a pack before the first French lesson: the loop below checks every pack the index lists
    for (const id of WITH_PACK) {
      const flags = lessonPackFlags(id);
      const pack = await loadLessonPack(id);
      expect(pack.id, id).toBe(id);
      expect(Object.keys(flags).sort(), id).toEqual(FLAGS.filter((f) => pack[f]).sort());
      for (const f of FLAGS) expect(lessonsWithPack(f).includes(id), `${id} ${f}`).toBe(Boolean(pack[f]));
      if (flags.world) {
        expect(flags.world, id).toBe(pack.world.id);
        const lesson = await loadPackPart(id, 'world');
        // a unit's last lesson is not a lesson of keys: its island asks missions and a bank, no ladder and no trainer
        // a lesson BEING BUILT says which doors of the kit it has not got yet (`notYet`): until that list is empty it owes
        // only its story and its forges — every part it does not name there is owed in full
        // a FLAT world (`slab-yard`, worldKinds.js) has no ladder, trainer or sittings: its content is its yard
        // … unless its pack says `training`: it then carries the kit's training space too (a ladder, sittings, a journey)
        // … and in « Le monde réglable » (`tunable-world`) the content is a ROAD of places (`tunable/rules.js ›
        // checkRoad`): its frame reads no yard, no rules and no keysFromModules, so a lesson there owes its road instead
        const parts = isFlatWorld(flags.world)
          ? [
              // … and a lesson of the 3D family rebuilt on kit2d (`honey-harvest`, 2026-12-11) writes its content by
              // hand: no yard — the world plays its `story`, the training space its own `trainer`
              ...(flags.world === 'tunable-world'
                ? ['road']
                : lesson.yard
                  ? ['yard', 'rules', 'keysFromModules']
                  : ['story', 'trainer', 'rules', 'keysFromModules']),
              'keys',
              'evidence',
              'text',
              ...(flags.training ? ['ladder', 'practiceMap', 'sittings', 'journey'] : []),
            ]
          : flags.world === 'mission-isle'
            ? ['keys', 'missions', 'bank', 'recap', 'sittings', 'journey', 'evidence', 'text']
            : lesson.notYet?.length
              ? ['keys', 'rules', 'story', 'forges']
              : ['keys', 'ladder', 'trainer', 'sittings', 'journey', 'evidence', 'knowledge', 'text'];
        for (const key of parts) expect(lesson[key], `${id} world.${key}`).toBeTruthy();
      }
      if (flags.knowledge)
        expect(Object.keys((await loadPackPart(id, 'knowledge')).modules).length, id).toBeGreaterThan(0);
      if (flags.board) {
        expect((await loadPackPart(id, 'script')).steps.length, id).toBeGreaterThan(0);
        expect((await loadPackPart(id, 'memo')).glance, id).toBeTruthy();
      }
    }
    // every pack's world, knowledge and board are imported one after the other: 1 s alone, but over the default 5 s
    // when the whole suite imports beside it (measured 2026-11-19, seven packs) — so this test has its own limit
  }, 60_000);

  it('the exam coach finds a knowledge sheet behind every learning point (savoir-faire) the pack names', async () => {
    for (const id of lessonsWithPack('coach')) {
      const coach = await loadPackPart(id, 'coach');
      const items = Object.values((await loadPackPart(id, 'knowledge')).modules)
        .flat()
        .map((it) => it.id);
      for (const [point, item] of Object.entries(coach)) expect(items, `${id} ${point}`).toContain(item);
    }
  });

  it('shared code names no lesson that has a pack — a lesson is reached through its pack, never by its id', () => {
    const SRC = fileURLToPath(new URL('..', import.meta.url));
    const SHARED = ['lessons/common', 'features', 'components', 'services', 'utils', 'hooks', 'contexts'];
    // an instrument of « Mon labo » is tagged with the lesson that introduces it: shared CODE that belongs to a lesson
    // (`registry.js`, and the workbench's own list of tools, `workbench/tools.js`, 2026-12-01)
    const ALLOWED = ['lessons/common/lessonlab/registry.js', 'lessons/common/lessonlab/workbench/tools.js'];
    const files = [];
    const walk = (dir) => {
      for (const name of readdirSync(dir)) {
        const path = `${dir}/${name}`;
        if (statSync(path).isDirectory()) walk(path);
        else if (/\.(js|jsx)$/.test(name) && !/\.test\./.test(name)) files.push(path);
      }
    };
    for (const dir of SHARED) {
      try {
        walk(`${SRC}${dir}`);
      } catch {
        /* a folder that does not exist in this tree */
      }
    }
    expect(files.length).toBeGreaterThan(500);
    // an id made of ONE ordinary word (`histogramme`, 2026-12-05) is also a word of the French sentences and comments of
    // the statistics tools: it names the lesson only when it is written as an id — a string of its own or a path segment
    const names = (text, id) =>
      id.includes('-') ? text.includes(id) : new RegExp(`(['"\`/])${id}(['"\`/])`).test(text);
    // a one-word id that is also the name of a geometric transformation (`rotation`, a lesson since 2026-12-12) is the
    // transformation's own id in the code that moves figures — the maths lab's transformations tool and the tile
    // workshop's motions — and names the lesson nowhere there; everywhere else it still names the lesson
    const TRANSFORMATION_WORDS = {
      rotation: ['features/mathlab/tools/transformations/', 'lessons/common/gameworld/tileWorkshop/'],
    };
    const isTransformationWord = (rel, id) => (TRANSFORMATION_WORDS[id] ?? []).some((dir) => rel.startsWith(dir));
    // the code of a CHAPTER may hold the id of one of its lessons (« thales-et-triangles-semblables »): the free pages
    // name chapters (2026-12-16), which is not naming a lesson; nor is the address of a free page (`/3e/fonction-affine`)
    const chapters = units.map((u) => u.code).filter((code) => !WITH_PACK.includes(code));
    const named = [];
    for (const file of files) {
      const rel = file.slice(SRC.length);
      if (ALLOWED.includes(rel)) continue;
      const source = readFileSync(file, 'utf8').replace(/'\/3e\/[a-z-]+'/g, '');
      const text = chapters.reduce((s, code) => s.replaceAll(code, ''), source);
      for (const id of WITH_PACK)
        if (!isTransformationWord(rel, id) && names(text, id)) named.push(`${rel} names ${id}`);
    }
    expect(named).toEqual([]);
  });
});
