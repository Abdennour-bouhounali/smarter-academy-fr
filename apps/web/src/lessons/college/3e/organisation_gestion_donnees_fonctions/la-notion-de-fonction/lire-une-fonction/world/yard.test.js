// Lesson `lire-une-fonction` in « La galerie des nombres » (`number-gallery`): every number the student reads or must
// find is COMPUTED — checked here against values computed independently, by plain arithmetic; every level of the wall
// goes through the world's own checkers (they throw on data the machine cannot play).
import { describe, it, expect } from 'vitest';
import { answerOf, acceptHoles, curveOf } from '../../../../../../common/gameworld/numberGallery';
import { gateOf, layout } from '../../../../../../common/gameworld/numberGallery/rules';
import {
  antecedentsOf,
  flagsMiss,
  imageMiss,
  meaningOf,
  namesNumber,
  traceMiss,
  traceOf,
} from '../../../../../../common/gameworld/numberGallery/functions';
import {
  ANTECEDENTS,
  BATTERY,
  BREVET,
  GATES,
  HIKE,
  IMAGES,
  MEANINGS,
  QUIZ,
  ROCKET,
  SKILLS,
  TRACES,
  W1,
  W2,
  W3,
  W4,
  WRITTEN,
  YARD,
} from './yard';
import { GENERATORS, isRight } from './waves';
import { lesson } from './index';
import { LESSON_CONFIG } from '../lesson.config';

const curveIn = (lv) => lv.curve ?? BATTERY;
const HOURS = [0, 1, 2, 3, 4, 5, 6, 7, 8];

describe('the two curves of the wall', () => {
  it('the battery 5x(8 − x): 0, 35, 60, 75, 80, 75, 60, 35, 0 %', () => {
    const want = HOURS.map((x) => 5 * x * (8 - x));
    expect(want).toEqual([0, 35, 60, 75, 80, 75, 60, 35, 0]);
    expect(curveOf(BATTERY).pts).toEqual(want);
  });
  it('the hike x(10 − x): 0, 9, 16, 21, 24, 25, 24, 21, 16 °C', () => {
    expect(curveOf(HIKE).pts).toEqual([0, 9, 16, 21, 24, 25, 24, 21, 16]);
    expect(HOURS.map((x) => 10 * x - x * x)).toEqual(curveOf(HIKE).pts);
  });
});

describe('the levels of the wall, through the world’s checkers', () => {
  it('trace: the asked hours are his to compute, and the calculation shown never gives its value away', () => {
    expect(TRACES.map((lv) => traceOf(curveIn(lv), lv.ask).ask)).toEqual([
      [1, 3, 6],
      [2, 5, 7],
    ]);
    // what he computes: 5 × 1 × 7, 5 × 3 × 5, 5 × 6 × 2; then 2 × 8, 5 × 5, 7 × 3
    expect([35, 75, 60]).toEqual([5 * 1 * 7, 5 * 3 * 5, 5 * 6 * 2]);
    expect(TRACES[1].ask.map((x) => x * (10 - x))).toEqual([16, 25, 21]);
    // a wrong height is answered with HIS height, never the value
    for (const lv of TRACES)
      for (const x of lv.ask) {
        const c = curveOf(curveIn(lv));
        for (let h = 0; h <= c.yMax; h += c.snap)
          if (h !== c.value(x)) expect(namesNumber(traceMiss(curveIn(lv), x, h), c.value(x)), `${x}, ${h}`).toBe(false);
      }
  });
  it('image: f(2) = 60, T(3) = 21, f(7) = 35 — a wrong line never names the point', () => {
    expect(IMAGES.map((lv) => curveOf(curveIn(lv)).value(lv.x))).toEqual([60, 21, 35]);
    expect([5 * 2 * 6, 3 * 7, 5 * 7 * 1]).toEqual([60, 21, 35]);
    for (const lv of IMAGES) {
      const c = curveOf(curveIn(lv));
      for (let h = 0; h <= c.yMax; h += c.snap)
        if (h !== c.value(lv.x)) expect(namesNumber(imageMiss(curveIn(lv), lv.x, h), c.value(lv.x))).toBe(false);
    }
  });
  it('antecedents: 60 → 2 and 6, 75 → 3 and 5, 80 → 4 alone; a wrong flag never names a right hour', () => {
    expect(ANTECEDENTS.map((lv) => antecedentsOf(curveIn(lv), lv.y))).toEqual([[2, 6], [3, 5], [4]]);
    expect(HOURS.filter((x) => 5 * x * (8 - x) === 60)).toEqual([2, 6]);
    expect(HOURS.filter((x) => 5 * x * (8 - x) === 75)).toEqual([3, 5]);
    expect(HOURS.filter((x) => 5 * x * (8 - x) === 80)).toEqual([4]);
    for (const lv of ANTECEDENTS) {
      const good = antecedentsOf(curveIn(lv), lv.y);
      for (const bad of HOURS.filter((x) => !good.includes(x))) {
        const s = flagsMiss(curveIn(lv), lv.y, [bad]);
        expect(s).toBeTruthy();
        for (const g of good) expect(namesNumber(s, g), `${lv.y}: flag ${bad}`).toBe(false);
      }
      expect(flagsMiss(curveIn(lv), lv.y, good)).toBeNull();
      if (good.length > 1) expect(flagsMiss(curveIn(lv), lv.y, [good[0]])).toMatch(/ailleurs aussi/);
    }
  });
  it('meaning: f(2) = 60, f(4) = 80, T(3) = 21, T(5) = 25 — four different labels each', () => {
    const read = MEANINGS.map((lv) => meaningOf(curveIn(lv), lv));
    expect(read.map((m) => [m.x, m.y])).toEqual([
      [2, 60],
      [4, 80],
      [3, 21],
      [5, 25],
    ]);
    for (const m of read) expect(new Set(m.toks.map((t) => t.tex)).size).toBe(4);
  });
  it('every level has a title and Zéro’s sentence, and no sentence names the answer before he finds it', () => {
    const answer = (lv) =>
      lv.mode === 'image'
        ? [curveOf(curveIn(lv)).value(lv.x)]
        : lv.mode === 'antecedents'
          ? antecedentsOf(curveIn(lv), lv.y)
          : [];
    for (const lv of [...TRACES, ...IMAGES, ...ANTECEDENTS, ...MEANINGS]) {
      expect(typeof lv.cap).toBe('string');
      expect(lv.intro.length).toBeGreaterThan(20);
      for (const v of answer(lv)) expect(namesNumber(lv.intro, v), lv.intro).toBe(false);
    }
  });
});

describe('« Les portiques »', () => {
  it('three puzzles, each with exactly one path (counted by hand)', () => {
    const apply = ([k, n], v) => (k === 'times' ? v * n : k === 'plus' ? v + n : k === 'minus' ? v - n : v / n);
    for (const g of GATES) {
      let paths = 0;
      for (const a of g.banks[0]) for (const b of g.banks[1]) if (apply(b, apply(a, g.start)) === g.target) paths++;
      expect(paths).toBe(1);
      expect(() => gateOf(g)).not.toThrow();
    }
    expect(GATES.map((g) => gateOf(g).path)).toEqual([
      [0, 0],
      [1, 0],
      [1, 2],
    ]);
  });
});

describe('the written answers and the exam sheet', () => {
  it('k(x) = 2x² + 1: 3, 9, 19', () => {
    expect(answerOf(WRITTEN.tableau.template)).toEqual([2 * 1 + 1, 2 * 4 + 1, 2 * 9 + 1]);
    expect(W1.xs).toEqual([1, 2, 3]);
  });
  it('the gym: t(3) = 9, t(0) = 12', () => {
    expect(answerOf(WRITTEN.image.template)).toEqual([9 - 12 + 12, 12]);
    expect(W2.xs.map(W2.f)).toEqual([12, 9, 8, 9, 12]);
  });
  it('the wind: 30 km/h at 2 and at 5, nowhere else', () => {
    expect(answerOf(WRITTEN.antecedents.template)).toEqual([2, 5]);
    expect(W3.ys.filter((v) => v === 30)).toHaveLength(2);
  });
  it('the balloon: 6 min, 150 m', () => {
    expect(answerOf(WRITTEN.sens.template)).toEqual([W4.x, W4.y]);
  });
  it('the water rocket h(x) = x(12 − x): h(3) = 27, h(4) = 32, 20 at 2 and 10, the top 36 m at 6 s', () => {
    expect(BREVET.parts.map((p) => answerOf(p.template))).toEqual([[27], [32], [2, 10], [6, 36]]);
    expect([3 * 9, 4 * 8, 2 * 10, 10 * 2, 6 * 6]).toEqual([27, 32, 20, 20, 36]);
    for (let x = 0; x <= 12; x++) expect(x * (12 - x)).toBeLessThanOrEqual(36);
    expect(ROCKET.xs.map(ROCKET.f)).toEqual([0, 20, 32, 36, 32, 20, 0]);
    expect(BREVET.parts.map((p) => p.key)).toEqual(['tableau', 'image', 'antecedents', 'sens']);
  });
  it('every template accepts its answer, and every evidence claim reads it', () => {
    const all = [...Object.values(WRITTEN), ...BREVET.parts];
    for (const w of all) {
      expect(acceptHoles(w.template, answerOf(w.template))).toBe(true);
      expect(w.evidence(answerOf(w.template))).toBeTruthy();
    }
  });
});

describe('the warm-up and the waves', () => {
  it('each warm-up question: three different answers, a known skill, a sentence per wrong answer that does not give the right one', () => {
    for (const q of QUIZ) {
      expect(new Set(q.o).size, q.q).toBe(3);
      expect(SKILLS[q.skill], q.skill).toBeTruthy();
      expect(q.no).toHaveLength(3);
      const right = q.o[q.a].match(/^\$(\d+)\$$/);
      if (right) q.no.forEach((s, i) => i !== q.a && expect(namesNumber(s, Number(right[1])), s).toBe(false));
    }
    for (const s of Object.values(SKILLS)) for (const m of s.more) expect(new Set(m.o).size, m.q).toBe(3);
  });
  it('the warm-up’s numbers: 2 × 4 + 7 = 15, 4 × 3 × (7 − 3) = 48', () => {
    expect(QUIZ[0].o[QUIZ[0].a]).toBe(`$${2 * 4 + 7}$`);
    expect(QUIZ[3].o[QUIZ[3].a]).toBe(`$${4 * 3 * (7 - 3)}$`);
  });
  it('every generator gives fair waves: three different answers, one right', () => {
    let seed = 7;
    const rand = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
    for (const [kind, gen] of Object.entries(GENERATORS)) {
      let made = 0;
      for (let i = 0; i < 200; i++) {
        const w = gen(rand, { key: 'k' });
        if (!w) continue;
        made++;
        expect(new Set(w.o).size, `${kind}: ${w.q}`).toBe(3);
        expect(
          w.o.filter((_, n) => isRight(w, n)),
          kind,
        ).toHaveLength(1);
      }
      expect(made, kind).toBeGreaterThan(60);
    }
  });
  it('a computed value is the product, with its parenthesis', () => {
    let seed = 3;
    const rand = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
    for (let i = 0; i < 100; i++) {
      const w = GENERATORS.valeur(rand, { key: 'k' });
      if (!w) continue;
      const [, a, b] = w.q.match(/f\(x\) = (\d*)x\((\d+) - x\)/);
      const x = Number(w.q.match(/f\((\d+)\) =/)[1]);
      expect(w.o[w.good]).toBe(`$${(Number(a) || 1) * x * (Number(b) - x)}$`);
    }
  });
});

describe('the lesson the platform reads', () => {
  it('four keys, one per learning point, each on the battery wall; a place for each step', () => {
    const keys = YARD.steps.filter((s) => s.key);
    expect(keys.map((s) => s.key.id)).toEqual(['tableau', 'image', 'antecedents', 'sens']);
    expect(keys.every((s) => s.machine?.kind === 'battery')).toBe(true);
    expect(layout(YARD.steps, { gates: true }).steps).toHaveLength(YARD.steps.length);
    expect(lesson.yard).toBe(YARD);
    const modules = YARD.steps.map((s) => s.module).filter(Number.isInteger);
    expect(modules.every((n) => LESSON_CONFIG.modules.some((m) => m.number === n))).toBe(true);
  });
  it('French typography: no straight apostrophe, no plain space before « : ; ? ! » outside formulas', () => {
    const texts = [];
    const walk = (v) => {
      if (typeof v === 'string') texts.push(v);
      else if (Array.isArray(v)) v.forEach(walk);
      else if (v && typeof v === 'object') Object.values(v).forEach(walk);
    };
    walk([YARD.hello, YARD.method, YARD.goals, QUIZ, SKILLS, TRACES, IMAGES, ANTECEDENTS, MEANINGS]);
    walk(Object.values(WRITTEN).map((w) => [w.intro, w.prompt, w.help, w.bravo]));
    walk(BREVET.parts.map((p) => [p.q, p.help, p.ok]));
    walk(YARD.steps.map((s) => [s.text, s.bravo, s.name]));
    for (const t of texts) {
      const prose = t.split(/\$[^$]*\$/).join(' ');
      expect(prose, t).not.toMatch(/'/);
      expect(prose, t).not.toMatch(/ [:;?!]/);
      expect(t, t).not.toMatch(/\bfaux\b/);
    }
  });
});
