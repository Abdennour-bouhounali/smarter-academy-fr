import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { SCRIPT, BOARD, KEYS, FACTS, FIGURES, ISLAND, heightAt } from './script';
import { BALL } from '../world/yard';
import { MEMO, MEMO_BOARD } from './memo';
import { MOMENTS } from '../../../../../../../features/classSession/boardLessons';
import { openingFacts, partKeys } from '../../../../../../../features/classSession/lessonMemos';
import {
  askProof,
  askHeld,
  askWords,
  groupsOf,
  boardAskOf,
  situationProof,
} from '../../../../../../../features/classSession/lessonScripts';
import { validateGeoFigure } from '../../../../../../common/components/geoFigure';
import { boardFigure } from '../../../../../../../features/classSession/boardFigure';
import {
  typographyErrors,
  agreementErrors,
  stringsIn,
  readText,
} from '../../../../../../common/gameworld/kit/authoring/test/suites';
import { readBank, storiesOf, collisions } from '../../../../../../common/gameworld/kit/authoring/test/bank';

/** « La leçon au tableau » of lesson 3 of « Résoudre des équations »: every number the board says is computed here. */
const KINDS = ['situation', 'ask', 'name', 'trace'];
const steps = SCRIPT.steps;
const asks = steps.filter((s) => s.kind === 'ask');
const names = steps.filter((s) => s.kind === 'name');
const step = (id) => steps.find((s) => s.id === id);

/** Computed apart: the whole numbers from −200 to 200 that make a polynomial zero, found by trying each one. */
const zerosOf = (p) => {
  const out = [];
  for (let x = -200; x <= 200; x += 1) if (p(x) === 0) out.push(x);
  return out;
};
const product =
  ([a, b], [c, d]) =>
  (x) =>
    (a * x + b) * (c * x + d);
/** The length of a side of a figure (its points' distance). */
const side = (fig, p, q) => Math.hypot(fig.points[q][0] - fig.points[p][0], fig.points[q][1] - fig.points[p][1]);

/** The words of each key's NAME: none may stand on the board before its naming station. */
const FORBIDDEN = {
  'produit-nul': ['produit nul', 'au moins'],
  resoudre: ['deux solutions', 'petite équation'],
  factoriser: ['factoris'],
};

describe('Résoudre une équation produit nul — the script of the lesson on the board', () => {
  it('uses only the kinds of step the board draws, with unique ids, chapters, short cues and two copybook pages', () => {
    expect(steps.every((s) => KINDS.includes(s.kind))).toBe(true);
    expect(steps.length).toBeLessThanOrEqual(14);
    expect(new Set(steps.map((s) => s.id)).size).toBe(steps.length);
    for (const s of steps) {
      expect(s.chapter, s.id).toBeTruthy();
      expect(readText(s.cue).length, `${s.id}: « ${s.cue} »`).toBeLessThanOrEqual(70);
      // the cue goes through MathText (LessonBoard's footer): what it reads is measured, its formulas closed
      expect(s.cue.split('$').length % 2, s.id).toBe(1);
    }
    expect(steps.at(-1).kind).toBe('trace');
    expect(steps.filter((s) => s.kind === 'trace')).toHaveLength(2);
    expect(groupsOf(SCRIPT)).toHaveLength(KEYS.length + 1);
  });

  it('every ask carries its figure, so the board draws no plank bridge: its cards agree exactly when in `answer`', () => {
    for (const s of asks) {
      expect(askProof(s, undefined), s.id).toBe('none');
      expect(validateGeoFigure(s.figure), s.id).toEqual([]);
      expect(boardFigure(s.figure)?.kind, s.id).toBe('plane');
      expect(s.options.length, s.id).toBeLessThanOrEqual(6);
      expect(s.answer.length, s.id).toBeGreaterThan(0);
      expect(s.answer.length, s.id).toBeLessThan(s.options.length);
      for (const o of s.options) expect(askHeld(s, o, 'none'), `${s.id}: ${o}`).toBe(s.answer.includes(o));
      for (const o of s.options) expect(Number.isInteger(o) && o >= 0, `${s.id}: ${o}`).toBe(true);
      expect(s.after, s.id).toBeTruthy();
      expect(s.words?.card, `${s.id}: its own words (A10)`).toBeTruthy();
      expect(stringsIn(askWords(s)).join(' '), s.id).not.toMatch(/planche|tient|effondre/i);
    }
  });

  it('opens on the island’s own situation: the ball at 5t(2 − t) is on the ground at 0 and 2 seconds', () => {
    const s = steps[0];
    expect(s.kind).toBe('situation');
    expect(s.id).toBe('situation');
    expect(s.bridge).toBeUndefined();
    expect(situationProof(s, boardAskOf({}, 'tunable-world'))).toBe('none');
    // its numbers ARE the island's (world/yard.js › BALL)
    expect(ISLAND).toEqual(BALL);
    const h = product([5, 0], [-1, 2]); // 5t × (2 − t)
    expect(zerosOf(h)).toEqual([0, 2]);
    for (const t of [0, 1, 2]) expect(heightAt(t)).toBe(h(t));
    expect(FACTS.situation).toEqual({ roots: [0, 2], top: 5 });
    expect(s.after).toContain('$h = 5 \\times 0 \\times 2 = 0$');
    expect(s.after).toContain('$h = 10 \\times 0 = 0$');
    expect(s.after).toContain('= 5$ m');
    expect(s.facts.length).toBeLessThanOrEqual(4);
  });

  it('key 1 — the tarpaulin (x − 4)(9 − x): its area is 0 for 4 and 9 only; the figure is drawn for 7, a 3 by 2', () => {
    const s = step('bache');
    const area = product(BOARD.bache.f1, BOARD.bache.f2);
    expect(zerosOf(area)).toEqual([4, 9]);
    expect(s.answer).toEqual([4, 9]);
    expect(FACTS.bache.roots).toEqual([4, 9]);
    for (const o of s.options) expect(area(o) === 0, `${o}`).toBe(s.answer.includes(o));
    expect(s.after).toContain('= 0 \\times 5 = 0$');
    expect(s.after).toContain('= 5 \\times 0 = 0$');
    expect(s.after).toContain('= 1 \\times 4 = 4$');
    // drawn for x = 7: sides 3 and 2, the answer nowhere on the figure
    expect([side(FIGURES.bache, 'A', 'B'), side(FIGURES.bache, 'B', 'C')]).toEqual([3, 2]);
    expect(FACTS.bache.sides).toEqual([3, 2]);
    expect(area(7)).toBe(6);
  });

  it('key 2 — the board (2x − 6)(10 − x): 3 and 10; the card 6 reads the factor without solving, its area is 24', () => {
    const s = step('panneau');
    const area = product(BOARD.panneau.f1, BOARD.panneau.f2);
    expect(zerosOf(area)).toEqual([3, 10]);
    expect(s.answer).toEqual([3, 10]);
    expect(area(6)).toBe(24);
    expect(FACTS.panneau).toEqual({ roots: [3, 10], read: 6, readArea: 24 });
    expect(s.after).toContain('$2x = 6$, soit $x = 3$');
    expect(s.after).toContain('= 6 \\times 4 = 24$ dm²');
    expect([side(FIGURES.panneau, 'A', 'B'), side(FIGURES.panneau, 'B', 'C')]).toEqual([4, 5]);
  });

  it('key 3 — x² = 4x: 0 and 4 (dividing by x keeps 4 alone); 16 is the area of the square of side 4', () => {
    const s = step('carre-rectangle');
    expect(zerosOf((x) => x * x - 4 * x)).toEqual([0, 4]);
    expect(s.answer).toEqual([0, 4]);
    expect(FACTS.carre.roots).toEqual([0, 4]);
    expect(s.after).toContain('$x(x - 4) = 0$');
    expect(s.after).toContain('$0^2 = 4 \\times 0$');
    // the figure: a square of side 6 and a rectangle 4 by 6 — not the same area at 6: the figure answers nothing
    const f = FIGURES.carre;
    expect(side(f, 'A', 'B') ** 2).not.toBe(side(f, 'E', 'F') * side(f, 'F', 'G'));
    expect(side(f, 'E', 'F')).toBe(4);
  });

  it('names each rule after the class has met it: the three keys in order, the copybook holds them in that order', () => {
    expect(names.map((s) => s.tablet)).toEqual(KEYS);
    steps.forEach((s, i) => {
      if (s.kind === 'name') expect(steps[i - 1].kind, s.id).toBe('ask');
    });
    expect(steps.filter((s) => s.kind === 'trace').flatMap((s) => s.tablets)).toEqual(KEYS);
  });

  it('says no key’s name before its naming station — and the stations’ own words name none', () => {
    names.forEach((n) => {
      const at = steps.indexOf(n);
      const before = stringsIn(steps.slice(0, at)).join(' ').toLowerCase();
      for (const w of FORBIDDEN[n.tablet]) expect(before, `${n.tablet}: « ${w} »`).not.toContain(w);
    });
    const station = stringsIn(asks.map(askWords)).join(' ').toLowerCase();
    for (const w of Object.values(FORBIDDEN).flat()) expect(station, w).not.toContain(w);
  });

  it('writes French: typography and agreement of every sentence of the script', () => {
    for (const t of stringsIn(SCRIPT)) {
      expect(typographyErrors(t), t).toEqual([]);
      expect(agreementErrors(t), t).toEqual([]);
    }
  });

  it('uses equations of its own: none of the exercise bank, none of the island', () => {
    const flat = (t) => t.replace(/\\\\/g, '\\').replace(/[\s−]/g, (c) => (c === '−' ? '-' : ''));
    const bank = flat(
      readBank('equation-produit-nul')
        .sheets.map((x) => x.text)
        .join('\n'),
    );
    const island = flat(readFileSync(new URL('../world/yard.js', import.meta.url), 'utf8'));
    // the opening situation quotes the island's ball on purpose (checked above): every other step keeps its own
    const own = flat(stringsIn(steps.filter((x) => x.kind !== 'situation')).join('\n'));
    expect(own).not.toContain('5t(2-t)');
    for (const e of [
      '(x-4)(9-x)',
      '(2x-6)(10-x)',
      'x^2=4x',
      'x^2-4x',
      '(x-8)(x+3)',
      '(4x-12)(x+7)',
      'x^2=13x',
      'x^2-13x',
    ]) {
      expect(bank, e).not.toContain(e);
      expect(island, e).not.toContain(e);
    }
    // the island's ball and its locks stay its own
    expect(island).toContain('BALL={k:5,top:2}');
  });
});

describe('Résoudre une équation produit nul — the tablets of the student’s island', () => {
  const rules = (() => {
    try {
      const yard = readFileSync(new URL('../world/yard.js', import.meta.url), 'utf8');
      const K = Object.fromEntries(
        [.../const K = \{([^}]+)\}/.exec(yard)[1].matchAll(/(\w+): '([^']+)'/g)].map((m) => [m[1], m[2]]),
      );
      return Object.fromEntries(
        [...yard.matchAll(/id: K\.(\w+),\s*name: '([^']+)',\s*rule: '([^']+)'/g)].map((m) => [
          K[m[1]],
          { title: m[2], lines: m[3].split('\\n') },
        ]),
      );
    } catch {
      return null;
    }
  })();
  it.skipIf(!rules)('every tablet the board names exists on the island, with its recalled words in its lines', () => {
    for (const id of KEYS) expect(rules[id]?.lines.length, id).toBeGreaterThan(0);
    for (const n of names) {
      const text = rules[n.tablet].lines.join(' ');
      for (const w of n.recall) expect(text, `${n.tablet}: « ${w} »`).toContain(w);
    }
  });
});

describe('Résoudre une équation produit nul — the written memo', () => {
  it('has every part of a good lesson plan and runs the four moments in a 45-minute hour', () => {
    expect(partKeys()).toHaveLength(9);
    for (const k of [
      'glance',
      'criteria',
      'openings',
      'phases',
      'anticipated',
      'sequence',
      'written',
      'exit',
      'support',
      'extend',
      'next',
      'connect',
      'stands',
    ])
      expect(MEMO[k], k).toBeTruthy();
    expect(MEMO.title).toBe(SCRIPT.title);
    expect(MEMO.phases.map((p) => p.moment)).toEqual([...MOMENTS]);
    expect(MEMO.glance.minutes.map((m) => m.moment)).toEqual([...MOMENTS]);
    expect(MEMO.glance.minutes.reduce((s, m) => s + m.min, 0)).toBe(45);
    expect(MEMO.phases.map((p) => p.min)).toEqual(MEMO.glance.minutes.map((m) => m.min));
    expect(MEMO.criteria).toHaveLength(KEYS.length);
    expect(MEMO.written).toHaveLength(KEYS.length);
  });

  it('proposes four openings, each drawn by its own figure, the board’s situation first, numbers true', () => {
    expect(MEMO.openings.map((o) => o.id)).toEqual(['balle', 'bache', 'dalle', 'nombre']);
    expect(MEMO.openings.filter((o) => o.board).map((o) => o.id)).toEqual(['balle']);
    // the board's opening IS the board's first step: its title, its numbers, its question — its figure holds no instant
    const open = MEMO.openings[0];
    const sit = SCRIPT.steps[0];
    expect(sit.kind).toBe('situation');
    expect(open.title).toBe(sit.title);
    expect(open.story).toBe(sit.text);
    expect(open.ask).toBe(sit.question);
    expect(open.story).toContain(`h = ${ISLAND.k}t(${ISLAND.top} - t)`);
    expect(JSON.stringify(open.figure)).not.toMatch(/t =|\b2\b/);
    // 5t(2 − t) = 0 at t = 0 and t = 2; at t = 1 the ball is at 5 m
    expect(zerosOf((t) => ISLAND.k * t * (ISLAND.top - t))).toEqual([0, 2]);
    expect(open.expect).toContain('$t = 0$ ou $t = 2$');
    expect(open.expect).toContain(`${ISLAND.k * 1 * (ISLAND.top - 1)} m`);
    expect(MEMO.openings[1].figure).toEqual(FIGURES.bache); // the board's first station, the same figure
    // no opening names the roots of the tarpaulin before it is asked (« entre 4 et 9 » gave them away)
    expect(MEMO.openings[1].story).not.toMatch(/entre/);
    expect(SCRIPT.steps.find((s) => s.id === 'bache').text).not.toMatch(/entre/);
    for (const o of MEMO.openings) {
      expect(validateGeoFigure(o.figure), o.id).toEqual([]);
      expect(openingFacts(o).a, o.id).toBeNull();
    }
    const { dalle: D, nombre: N } = MEMO_BOARD;
    expect(D.w * D.h).toBe(225);
    expect(zerosOf((x) => x * x - D.w * D.h)).toEqual([-15, 15]);
    expect(MEMO.openings[2].why).toContain('$(x - 15)(x + 15) = 0$');
    expect(MEMO.openings[2].why).toContain('côté de 15 cm');
    // 225 is free: the island (its yard and its waves) and the bank never use it — the island's x² − 36 is not the memo's
    const island = ['../world/yard.js', '../world/waves.js']
      .map((f) => readFileSync(new URL(f, import.meta.url), 'utf8'))
      .join('\n');
    expect(island).not.toMatch(/\b225\b/);
    expect(
      collisions(readBank('equation-produit-nul'), [225], { stories: storiesOf({ unitOf: 'equation-produit-nul' }) })
        .clear,
    ).toBe(true);
    expect(JSON.stringify(MEMO)).not.toMatch(/x\^2 = 36|x\^2 - 36/);
    expect(zerosOf((x) => x * x - N.k * x)).toEqual([0, 3]);
    // each drawing answers nothing: the tile is not drawn with the rectangle's area, nor the square with its triple
    expect(D.drawn ** 2).not.toBe(D.w * D.h);
    expect(N.drawn ** 2).not.toBe(N.k * N.drawn);
  });

  it('anticipates answers (right and wrong) with a question to check and one to push forward', () => {
    expect(MEMO.anticipated.filter((a) => a.kind === 'miss').length).toBeGreaterThanOrEqual(3);
    expect(MEMO.anticipated.some((a) => a.kind === 'right')).toBe(true);
    for (const a of MEMO.anticipated) {
      expect(a.assess, a.says).toBeTruthy();
      expect(a.advance, a.says).toBeTruthy();
      expect(a.assess).not.toBe(a.advance);
    }
    // the misses are wrong: 2x − 6 at 6 is not 0; (x − 2)(x + 5) at 5 is not 0
    expect(2 * 6 - 6).not.toBe(0);
    expect(product([1, -2], [1, 5])(5)).not.toBe(0);
    expect(zerosOf(product([1, -2], [1, 5]))).toEqual([-5, 2]);
  });

  it('writes only true equalities: the criteria, the exit ticket, the extension', () => {
    for (const c of [...MEMO.criteria, ...MEMO.exit].map((x) => x.check))
      expect(zerosOf(product(c.f1, c.f2))).toEqual(c.roots);
    const { threeFactors, ownRoots, squareIsItself } = MEMO.extendCheck;
    expect(zerosOf((x) => (x - 1) * (x - 2) * (x - 3))).toHaveLength(threeFactors);
    expect(zerosOf(product([1, 4], [1, -5]))).toEqual(ownRoots);
    expect(zerosOf((x) => x * x - x)).toHaveLength(squareIsItself);
    expect(MEMO.written[1]).toContain('3 et 10');
    expect(MEMO.written[2]).toContain('0 et 4');
  });

  it('writes French to the teacher: typography and agreement of every sentence', () => {
    for (const t of stringsIn(MEMO)) {
      expect(typographyErrors(t), t).toEqual([]);
      expect(agreementErrors(t), t).toEqual([]);
    }
    for (const p of MEMO.phases) expect(`${p.teacher} ${p.watch}`, p.moment).not.toMatch(/\b(tu|ton|ta|tes)\b/);
    expect(MEMO.phases.find((p) => p.moment === 'start').teacher).toMatch(/^Vous /);
  });
});

describe('Résoudre une équation produit nul — the class test', () => {
  const CLASS_TEST = JSON.parse(
    readFileSync(
      new URL('../../../../../../../../../../content/class-tests/3e/equation-produit-nul.json', import.meta.url),
      'utf8',
    ),
  );
  const all = [...CLASS_TEST.start, ...CLASS_TEST.end, ...CLASS_TEST.pool];
  /** « $-6$ et $2$ »: two solutions as an option writes them, the smaller first. */
  const pair = (rs) => rs.map((r) => `$${r}$`).join(' et ');

  it('has its shape: ids, items, two teasers each paired at the end, a check on every question', () => {
    expect(CLASS_TEST).toMatchObject({ lesson: 'equation-produit-nul', grade: '3e', version: 1 });
    expect(new Set(all.map((x) => x.id)).size).toBe(all.length);
    const teasers = CLASS_TEST.start.filter((x) => x.teaser).map((x) => x.id);
    expect(teasers).toHaveLength(2);
    expect(CLASS_TEST.end.filter((x) => x.pairOf).map((x) => x.pairOf)).toEqual(teasers);
    for (const x of all) {
      expect(['3e.m1.r14', '3e.m1.r13', '3e.m1.r11', '3e.m1.r12'], x.id).toContain(x.item);
      expect(['choice', 'truefalse', 'number'], x.id).toContain(x.kind);
      expect(x.check?.type, x.id).toBeTruthy();
      if (x.kind === 'choice') {
        expect(new Set(x.options).size, x.id).toBe(x.options.length);
        expect(x.options[x.answer], x.id).toBeTruthy();
      }
      if (x.kind === 'number') expect(Number.isInteger(x.answer) && x.answer >= 0, x.id).toBe(true);
      if (x.kind === 'truefalse') expect(typeof x.answer, x.id).toBe('boolean');
      for (const t of [x.text, ...(x.options ?? [])]) expect(typographyErrors(t), `${x.id}: ${t}`).toEqual([]);
      expect(x.text, x.id).not.toMatch(/\bfaux\b/i);
    }
  });

  it('every answer is RE-COMPUTED from its check', () => {
    for (const x of all) {
      const c = x.check;
      if (c.type === 'linear') {
        const [r] = zerosOf((v) => c.a * v + c.b);
        if (x.kind === 'number') expect(r, x.id).toBe(x.answer);
        if (x.kind === 'choice') expect(x.options[x.answer], x.id).toBe(`$${r}$`);
        if (x.kind === 'truefalse') expect(r === c.claimed, x.id).toBe(x.answer);
      } else if (c.type === 'productAt') expect(product(c.f1, c.f2)(c.x) === 0, x.id).toBe(x.answer);
      else if (c.type === 'roots' || c.type === 'quadratic') {
        const rs = zerosOf(c.type === 'roots' ? product(c.f1, c.f2) : (v) => c.a2 * v * v + c.a1 * v + c.a0);
        if (x.kind === 'choice') expect(x.options[x.answer], x.id).toBe(pair(rs));
        if (c.ask === 'largest') expect(Math.max(...rs), x.id).toBe(x.answer);
        if (c.ask === 'count') expect(rs.length, x.id).toBe(x.answer);
      } else if (c.type === 'factorCommon') expect(x.options[x.answer], x.id).toBe(`$x(x + ${c.a1})$`);
      else if (c.type === 'factorSquares') expect(x.options[x.answer], x.id).toBe(`$(x - ${c.r})(x + ${c.r})$`);
      else if (c.type === 'notZeroRule') {
        // the rule holds for 0 only: a solution of « product = value » where no factor equals the value
        const sols = zerosOf((v) => product(c.f1, c.f2)(v) - c.value);
        const broken = sols.some((v) => c.f1[0] * v + c.f1[1] !== c.value && c.f2[0] * v + c.f2[1] !== c.value);
        expect(sols.length, x.id).toBeGreaterThan(0);
        expect(!broken, x.id).toBe(x.answer);
      } else throw new Error(`${x.id}: a check type the test does not know`);
    }
  });
});
