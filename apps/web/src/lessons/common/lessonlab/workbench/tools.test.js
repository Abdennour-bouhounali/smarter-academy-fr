// The workbench's registry: what each lesson's lab shows (`tools.js`).
import { describe, expect, it } from 'vitest';
import { getLessonById } from '@smarter-academy/core';
import { BENCH_TOOLS, benchToolsFor, hasBench, isOwnTool, lessonTitleOf } from './tools';

describe('the workbench’s tools', () => {
  it('every tool has a unique id, a real lesson, a loader and its words', () => {
    expect(new Set(BENCH_TOOLS.map((t) => t.id)).size).toBe(BENCH_TOOLS.length);
    for (const t of BENCH_TOOLS) {
      expect(getLessonById(t.lesson), t.id).toBeTruthy();
      for (const code of t.serves) expect(getLessonById(code), `${t.id} serves ${code}`).toBeTruthy();
      expect(typeof t.load, t.id).toBe('function');
      expect(t.name && t.hint && t.icon, t.id).toBeTruthy();
    }
  });
  it('a lesson has at most one atelier of its own, open on arrival — the one it introduces, or one it shares (`also`)', () => {
    const lessons = BENCH_TOOLS.flatMap((t) => [t.lesson, ...(t.also ?? [])]);
    expect(new Set(lessons).size).toBe(lessons.length);
    for (const t of BENCH_TOOLS)
      for (const code of [t.lesson, ...(t.also ?? [])]) {
        expect(getLessonById(code), `${t.id} is also ${code}'s`).toBeTruthy();
        expect(
          benchToolsFor(code).mine.map((m) => m.id),
          code,
        ).toEqual([t.id]);
        expect(isOwnTool(t, code)).toBe(true);
      }
  });
  it('an atelier shared by two lessons is introduced by the first: its domain and its title are that lesson’s', () => {
    const expand = BENCH_TOOLS.find((t) => t.id === 'expand-atelier');
    expect(expand.lesson).toBe('oppose-d-une-expression');
    expect(expand.also).toEqual(['double-distributivite']);
    expect(lessonTitleOf(expand)).toBe(getLessonById('oppose-d-une-expression').title);
    // not the own tool of the lessons it only serves
    expect(isOwnTool(expand, 'difference-de-deux-carres')).toBe(false);
    expect(benchToolsFor('difference-de-deux-carres').useful.map((t) => t.id)).toContain('expand-atelier');
  });
  it('a lesson sees its own tool first, the tools that serve it, and the cabinet by domain — never a later lesson’s', () => {
    expect(hasBench('oppose-d-une-expression')).toBe(true);
    expect(hasBench('double-distributivite')).toBe(true);
    expect(hasBench('trouver-le-pgcd')).toBe(true);
    const one = benchToolsFor('oppose-d-une-expression');
    expect(one.mine.map((t) => t.id)).toEqual(['expand-atelier']);
    // the unit before it (« Multiples et diviseurs ») is in its cabinet, under its domain
    expect(one.gallery.map((g) => g.domain)).toContain('Nombres et calculs');
    expect(one.all.some((t) => t.lesson === 'trouver-le-pgcd')).toBe(true);
    // the atelier of the parentheses is double-distributivite's own too (its rectangle cut in four): first, not « useful »
    const two = benchToolsFor('double-distributivite');
    expect(two.mine.map((t) => t.id)).toEqual(['expand-atelier']);
    expect(two.useful.map((t) => t.id)).not.toContain('expand-atelier');
    // the first lesson of the first unit has reached nothing of unit 2
    expect(benchToolsFor('decomposer-en-facteurs-premiers').all.some((t) => t.id === 'expand-atelier')).toBe(false);
  });
  it('each lesson of « Résoudre des équations » opens ITS atelier, and meets the earlier ones again', () => {
    expect(benchToolsFor('calculer-avec-des-fractions').mine.map((t) => t.id)).toEqual(['share-atelier']);
    const last = benchToolsFor('equation-x-carre-egal-a');
    expect(last.mine.map((t) => t.id)).toEqual(['square-equation-atelier']);
    expect(last.useful.map((t) => t.id)).toEqual(
      expect.arrayContaining(['share-atelier', 'equation-atelier', 'zero-product-atelier']),
    );
  });
  it('the end-of-unit lessons meet their unit’s ateliers again', () => {
    expect(benchToolsFor('vers-le-brevet-multiples-et-diviseurs').useful.length).toBe(4);
    expect(benchToolsFor('vers-le-brevet-la-notion-de-fonction').useful.length).toBe(3);
  });
  it('« Comparer des séries » opens « L’atelier des séries », under its chapter’s domain; its « Vers le brevet » meets it again', () => {
    expect(benchToolsFor('etendue-d-une-serie').mine.map((t) => t.id)).toEqual(['series-atelier']);
    expect(hasBench('vers-le-brevet-statistiques-et-probabilites')).toBe(true);
    expect(benchToolsFor('vers-le-brevet-statistiques-et-probabilites').useful.map((t) => t.id)).toContain(
      'series-atelier',
    );
    const own = benchToolsFor('etendue-d-une-serie').gallery.find((g) =>
      g.tools.some((t) => t.id === 'series-atelier'),
    );
    expect(own.domain).toBe('Organisation et gestion de données, fonctions');
  });
});
