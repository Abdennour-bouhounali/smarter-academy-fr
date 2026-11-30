import { describe, it, expect } from 'vitest';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { rewriteRoutes, SEAMS, REPLACED, OLD_COMMIT } from './port-lesson.mjs';
import { planRetire, serverSteps } from './retire-lesson.mjs';

const ROOT = join(import.meta.dirname, '../..');
const old = (path) => execFileSync('git', ['-C', ROOT, 'show', `${OLD_COMMIT}:${path}`], { encoding: 'utf8' });
const DEST = join(ROOT, 'apps/web/src/lessons/legacy/college/6e/nombres_calculs/fractions');

describe('port-lesson › rewriteRoutes — the two shapes of the old routes.jsx', () => {
  it('keeps an explicit MODULE_COMPONENTS map, module by module, with the knowledge map and its print titles', () => {
    const src = old('apps/web/src/lessons/college/6e/nombres_calculs/fractions/routes.jsx');
    const out = rewriteRoutes(src, [], { code: 'fractions', dest: DEST });
    expect(out).toContain("import { buildLegacyLessonRoutes } from '../../../../legacyRoutes';");
    expect(out).toContain("0: () => import('./modules/Module00Diagnostic.jsx'),");
    expect(out).toContain("10: () => import('./modules/Module10BossFinal.jsx'),");
    expect(out).toContain("loadKnowledge: () => import('./knowledge'),");
    expect(out).toContain("printTitle: 'LES FRACTIONS',");
    expect(out).toMatch(/export default function fractionsRoutes\(\) {\n {2}return buildLegacyLessonRoutes\(/);
    expect(out).not.toContain('import.meta.glob');
  });

  it('turns the Module*.jsx glob into literal imports keyed by the number of each file', () => {
    const src = old('apps/web/src/lessons/college/3e/espace_geometrie/thales-3e/routes.jsx');
    const out = rewriteRoutes(src, ['Module00Diagnostic.jsx', 'Module08MissionFinale.jsx'], { code: 'thales-3e', dest: DEST });
    expect(out).toContain("0: () => import('./modules/Module00Diagnostic.jsx'),");
    expect(out).toContain("8: () => import('./modules/Module08MissionFinale.jsx'),");
    expect(out).toContain("printSubject: 'Mathématiques · 3e',");
    expect(out).not.toContain('import.meta.glob');
  });

  it('refuses a routes.jsx it does not recognise rather than guessing', () => {
    expect(() => rewriteRoutes('export default function x() { return []; }', [], { code: 'x', dest: DEST })).toThrow(/LessonHome/);
  });

  it('has a seam file for every old module it re-points, and a stub for every replaced one', () => {
    const seams = join(ROOT, 'apps/web/src/lessons/legacy/seams');
    for (const file of new Set(Object.values(SEAMS))) expect(() => readFileSync(join(seams, file))).not.toThrow();
    for (const [path, stub] of Object.entries(REPLACED)) {
      expect(readFileSync(join(ROOT, 'apps/web/src/lessons/legacy', path), 'utf8')).toContain(stub);
    }
  });
});

describe('retire-lesson › planRetire', () => {
  it('refuses to retire an old chapter while a lesson it stands for is not available, unless a reason is given', () => {
    // thales-3e stands for thales-configuration-papillon (available) and reciproque-de-thales (not yet)
    expect(() => planRetire('thales-3e')).toThrow(/reciproque-de-thales not available yet/);
    const plan = planRetire('thales-3e', { reason: 'test', today: '2026-11-30' });
    expect(plan.catalogue.lessons.some((l) => l.code === 'thales-3e')).toBe(false);
    expect(plan.catalogue.retired.at(-1)).toEqual({ code: 'thales-3e', grade: '3e', reason: 'test', retiredOn: '2026-11-30' });
    expect(plan.dir.endsWith('legacy/college/3e/espace_geometrie/thales-3e')).toBe(true);
  });

  it('says what the server must do: re-import, then ARCHIVE the row (never delete the history)', () => {
    const steps = serverSteps('thales-3e').join('\n');
    expect(steps).toMatch(/smarter:import-curriculum/);
    expect(steps).toMatch(/archived/);
    expect(steps).toMatch(/--retire-lesson=thales-3e/);
  });

  it('refuses an unknown or an already retired code', () => {
    expect(() => planRetire('nimporte')).toThrow(/not in the legacy catalogue/);
    expect(() => planRetire('multiples-diviseurs')).toThrow(/already retired/);
  });
});
