/**
 * The chapter « Développer et factoriser » at the model's level (GAME_WORLD.md « The slab yard » › warm-up, lesson
 * window): each lesson's warm-up names the idea behind every question, says what is wrong with HIS choice and never the
 * right answer, has another question on the same idea and a lesson to revise; each key is followed by its lesson window.
 */
import { describe, it, expect } from 'vitest';
import * as oppose from '../oppose-d-une-expression/world/yard';
import * as double from '../double-distributivite/world/yard';
import * as carres from '../difference-de-deux-carres/world/yard';
import * as prouver from '../prouver-avec-le-calcul-litteral/world/yard';

const LESSONS = { oppose, double, carres, prouver };
const LABELS = ['Propriété', 'Méthode', 'Vocabulaire', 'Attention', 'À retenir'];

describe.each(Object.entries(LESSONS))('the warm-up and the lesson windows of « %s »', (_, m) => {
  it('every question has its idea, a sentence per wrong answer and none for the right one', () => {
    expect(m.QUIZ).toHaveLength(6);
    for (const q of m.QUIZ) {
      const sk = m.SKILLS[q.skill];
      expect(sk, q.q).toBeTruthy();
      expect(q.no, q.q).toHaveLength(q.o.length);
      q.no.forEach((s, n) => {
        if (n === q.a) return expect(s, q.q).toBe(null);
        expect(s.length, q.q).toBeGreaterThan(20);
        // the sentence about HIS choice never carries the right answer
        if (q.o[q.a].length > 3) expect(s.includes(q.o[q.a]), `${q.q} › ${s}`).toBe(false);
      });
      expect(sk.more.filter((x) => x.q !== q.q).length, q.q).toBeGreaterThanOrEqual(2);
      if (sk.lesson) expect(sk.lesson.path, q.q).toMatch(/^\/courses\/college\//);
      expect(sk.recall.length, q.q).toBeGreaterThan(20);
    }
    for (const sk of Object.values(m.SKILLS))
      for (const x of sk.more) {
        expect(new Set(x.o).size, x.q).toBe(3);
        expect(x.a, x.q).toBe(0);
      }
  });
  it('the warm-up step hands its skills to the run, so that the report can be shown', () => {
    expect(String(m.YARD.steps[0].rounds[0])).toMatch(/skills: SKILLS/);
  });
  it('each key is followed by its lesson window: blocks, and an example with its formulas marked', () => {
    for (const s of m.YARD.steps) {
      expect(Boolean(s.lesson), s.id).toBe(Boolean(s.key));
      if (!s.lesson) continue;
      expect(s.lesson.blocks.length, s.id).toBeGreaterThanOrEqual(1);
      expect(s.lesson.blocks.length, s.id).toBeLessThanOrEqual(3);
      for (const [label, text] of s.lesson.blocks) {
        expect(LABELS, s.id).toContain(label);
        expect(text.length, s.id).toBeGreaterThan(30);
      }
      expect(s.lesson.example, s.id).toMatch(/\$[^$]+\$/);
      expect((s.lesson.example.match(/\$/g) ?? []).length % 2, s.id).toBe(0);
    }
  });
});
