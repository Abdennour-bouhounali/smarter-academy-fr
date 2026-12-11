/**
 * The chapter « Puissances et racine carrée » at the model's level (GAME_WORLD.md « The great zoom »): each lesson's
 * warm-up says what is wrong with HIS portal and never the right answer, has another question on the same idea and a
 * lesson to revise; each key is followed by its lesson window.
 */
import { describe, it, expect } from 'vitest';
import * as negatif from './puissances-d-exposant-negatif/world/yard';
import * as scientifique from './notation-scientifique-en-probleme/world/yard';
import * as racine from './racine-carree-en-probleme/world/yard';

const LABELS = ['Définition', 'Propriété', 'Méthode', 'Vocabulaire', 'Attention', 'À retenir'];

describe.each(Object.entries({ negatif, scientifique, racine }))(
  'the warm-up and the lesson windows of « %s »',
  (_, m) => {
    it('every question has its idea, a sentence per wrong portal and none for the right one', () => {
      for (const q of m.QUIZ) {
        const sk = m.SKILLS[q.skill];
        expect(sk, q.q).toBeTruthy();
        expect(q.no, q.q).toHaveLength(q.o.length);
        q.no.forEach((s, n) => {
          if (n === q.a) return expect(s, q.q).toBe(null);
          expect(s.length, q.q).toBeGreaterThan(20);
          // the sentence about HIS choice never carries the right answer
          expect(s.includes(q.o[q.a]), `${q.q} › ${s}`).toBe(false);
        });
        expect(sk.more.filter((x) => x.q !== q.q).length, q.q).toBeGreaterThanOrEqual(2);
        if (sk.lesson) expect(sk.lesson.path, q.q).toMatch(/^\/courses\/college\//);
      }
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
  },
);
