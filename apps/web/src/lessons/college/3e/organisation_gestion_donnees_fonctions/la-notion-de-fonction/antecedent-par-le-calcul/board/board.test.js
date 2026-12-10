import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { SCRIPT, BOARD, KEYS, FACTS, OPENING, cardValue } from './script';
import { MEMO, OPEN } from './memo';
import { YARD, PIPES } from '../world/yard';
import { lesson } from '../world';
import { MOMENTS } from '../../../../../../../features/classSession/boardLessons';
import { openingFacts, partKeys } from '../../../../../../../features/classSession/lessonMemos';
import {
  askWords,
  askHeld,
  askProof,
  groupsOf,
  boardAskOf,
  situationProof,
} from '../../../../../../../features/classSession/lessonScripts';
import { validateGeoFigure } from '../../../../../../common/components/geoFigure';
import { boardFigure } from '../../../../../../../features/classSession/boardFigure';
import { validateStatementFigure } from '../../../../../../common/components/statementFigure';
import { tapeLengths } from '../../../../../../common/components/arcTape';
import {
  typographyErrors,
  agreementErrors,
  stringsIn,
  readText,
} from '../../../../../../common/gameworld/kit/authoring/test/suites';
import { readBank, storiesOf, collisions } from '../../../../../../common/gameworld/kit/authoring/test/bank';
import CLASS_TEST from '../../../../../../../../../../content/class-tests/3e/antecedent-par-le-calcul.json';

/** « La leçon au tableau » of lesson 3 of « La notion de fonction »: every number the board says is computed here. */
const KINDS = ['situation', 'ask', 'name', 'trace'];
const steps = SCRIPT.steps;
const asks = steps.filter((s) => s.kind === 'ask');
const names = steps.filter((s) => s.kind === 'name');
const step = (id) => steps.find((s) => s.id === id);
const close = (a, b) => Math.abs(a - b) < 1e-9;

/** Computed apart, by searching: the x of a grid (tenths from −20 to 200) where a·x + b = y — never by undoing. */
const searchApart = (a, b, y) => {
  const out = [];
  for (let t = -200; t <= 2000; t += 1) if (close(a * (t / 10) + b, y)) out.push(t / 10);
  return out;
};
/** The numbers of a grid (halves from −20 to 20) where a product of factors [a, b] (a·x + b) is 0 — by computing it. */
const zerosApart = (factors) => {
  const out = [];
  for (let t = -40; t <= 40; t += 1) {
    const x = t / 2;
    if (factors.reduce((v, [a, b]) => v * (a * x + b), 1) === 0) out.push(x);
  }
  return out;
};

/** The words of each key's NAME: none may stand on the board before its naming station. */
const FORBIDDEN = {
  remonter: ['résoudre', 'dernière étape', 'défai'],
  produit: ['facteur', 'produit est nul', 'produit nul'],
  verifier: ['exacte', 'nombre lu'],
};

describe('Trouver un antécédent par le calcul — the script of the lesson on the board', () => {
  it('uses only the kinds of step the board draws, with unique ids, chapters, short cues and the copybook last', () => {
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
    expect(groupsOf(SCRIPT)).toHaveLength(KEYS.length + 1);
  });

  it('opens on the gallery’s own situation — a ticket of 31 € at the meal kiosk — on its plain card, never a bridge', () => {
    const s = steps[0];
    expect(s).toMatchObject({ id: 'situation', kind: 'situation' });
    expect(steps.filter((x) => x.kind === 'situation')).toHaveLength(1);
    expect(s.bridge).toBeUndefined();
    expect(situationProof(s, boardAskOf(lesson, 'number-gallery'))).toBe('none');
    // the world's numbers (`world/yard.js › PIPES[0]`): 4 € a menu, 3 € of delivery, 31 €; the menus found by searching
    expect(PIPES[0].target).toBe(31);
    expect(PIPES[0].fn.ops).toEqual([
      ['times', 4],
      ['plus', 3],
    ]);
    expect(searchApart(4, 3, 31)).toEqual([7]);
    expect(OPENING).toEqual({ target: 31, perMenu: 4, delivery: 3, menus: 7 });
    expect(s.facts).toEqual([...PIPES[0].fn.labels, '$31$ € au total']);
    expect(s.text).toContain('$4$ € par menu');
    expect(s.after).toContain('$4 \\times 7 + 3 = 31$');
  });

  it('every ask carries its figure — a tape, a repère, a line chart — so the board lays no plank under it', () => {
    const kinds = asks.map((s) => boardFigure(s.figure)?.kind);
    expect(kinds).toEqual(['tape', 'tape', 'plane', 'chart']);
    for (const s of asks) {
      expect(validateStatementFigure(s.figure), s.id).toEqual([]);
      if (s.figureAfter) expect(validateStatementFigure(s.figureAfter), s.id).toEqual([]);
      expect(askProof(s, undefined), s.id).toBe('none');
    }
    // the repère fits the board: a width the board can hold, a height under its 720 design pixels
    const f = boardFigure(step('deux-branches').figure);
    expect(f.width).toBeLessThanOrEqual(640);
    expect(f.height).toBeLessThanOrEqual(480);
  });

  it('every ask: at most six cards, its answer among them, something that does not agree, a proof after', () => {
    for (const s of asks) {
      expect(s.options.length, s.id).toBeLessThanOrEqual(6);
      expect(s.answer.length, s.id).toBeGreaterThan(0);
      expect(s.answer.length, `${s.id}: something does not agree`).toBeLessThan(s.options.length);
      expect(new Set(s.options).size, s.id).toBe(s.options.length);
      expect(
        s.options.filter((o) => askHeld(s, o, 'none')),
        s.id,
      ).toEqual(s.answer);
      expect(s.after, s.id).toBeTruthy();
      expect(stringsIn(askWords(s)).join(' '), s.id).not.toMatch(/planche|tient|effondre/i);
    }
  });

  it('never shows the answer before the check: the unknown part of the tape, the machine with no value', () => {
    for (const id of ['le-squash', 'la-piscine']) {
      const s = step(id);
      const labels = [...s.figure.parts, s.figure.whole].map((p) => p.label);
      for (const a of s.answer) expect(labels, `${id}: ${a}`).not.toContain(String(a));
      expect(tapeLengths(s.figureAfter).closed, id).toBe(true);
    }
    const b = step('deux-branches');
    // before the check: the machine as a diagram — x goes in, each branch labelled with what it computes, the product,
    // the output asked; no axis and no value, so nothing on it says where the machine gives 0
    expect(validateGeoFigure(b.figure)).toEqual([]);
    expect(b.figure.segments.map((g) => g.label).filter(Boolean)).toEqual(['x', 'x + 1', 'x − 2', '×', '0 ?']);
    expect(b.figure.axes ?? false).toBe(false);
    expect(b.figure.grid ?? false).toBe(false);
    expect([...b.figure.hidden].sort()).toEqual(Object.keys(b.figure.points).sort());
    for (const z of FACTS.zeros) expect(JSON.stringify(b.figure), `${z}`).not.toContain(`label":"${z}"`);
    expect(Object.keys(b.figure.points).some((n) => n.startsWith('c'))).toBe(false);
    // the same frame before and after: the cards do not move
    expect(boardFigure(b.figure).width).toBe(boardFigure(b.figureAfter).width);
    expect(b.figureAfter.segments.length).toBeGreaterThan(0);
    // the curve after the check passes through (−1 ; 0) and (2 ; 0), drawn from points computed by the machine
    const pts = Object.entries(b.figureAfter.points).filter(([n]) => n.startsWith('c'));
    for (const [, [x, y]] of pts) expect(y, `${x}`).toBe((x + 1) * (x - 2));
    expect(pts.filter(([, [, y]]) => y === 0).map(([, [x]]) => x)).toEqual([-1, 2]);
  });

  it('key 1 — the squash, 8x + 5 = 61: 7 hours; the pool, 5x − 9 = 46: 11 entries, the other cards the slips', () => {
    expect(searchApart(8, 5, 61)).toEqual([7]);
    const s = step('le-squash');
    expect(s.answer).toEqual([7]);
    expect(s.options.filter((x) => 8 * x + 5 === 61)).toEqual([7]);
    expect(s.options).toContain(61 - 5); // the division forgotten
    expect(s.after).toContain('$8x = 56$');
    expect(s.after).toContain('$s(7) = 8 \\times 7 + 5 = 61$');
    expect(searchApart(5, -9, 46)).toEqual([11]);
    const p = step('la-piscine');
    expect(p.answer).toEqual(['11']);
    // the slips: 9 taken off instead of added, 9 forgotten, the price of the entries
    expect(p.options.map(cardValue)).toEqual([(46 - 9) / 5, 46 / 5, 11, 46 + 9]);
    expect(p.after).toContain('$5x = 55$');
    expect(tapeLengths(p.figure).whole).toBe(55);
  });

  it('key 2 — (x + 1)(x − 2) prints 0 for −1 and 2 only', () => {
    expect(zerosApart(BOARD.branches.factors)).toEqual([-1, 2]);
    const s = step('deux-branches');
    expect(s.answer.map(cardValue)).toEqual([-1, 2]);
    expect(FACTS.zeros).toEqual([-1, 2]);
    expect(s.after).toContain('$k(-1) = 0 \\times (-3) = 0$');
    expect(s.after).toContain('$k(2) = 3 \\times 0 = 0$');
    expect(s.after).toContain('$k(0) = 1 \\times (-2) = -2$');
  });

  it('key 3 — the kayak, 5x + 3: Hugo reads 3,5 for 21 €, but r(3,5) = 20,5; the antecedent is 3,6', () => {
    expect(searchApart(5, 3, 21)).toEqual([3.6]);
    const s = step('la-lecture');
    expect(s.answer).toEqual(['3,6']);
    expect(close(5 * 3.5 + 3, 20.5)).toBe(true);
    expect(s.after).toContain('$r(3{,}5) = 5 \\times 3{,}5 + 3 = 20{,}5$');
    expect(s.after).toContain('$r(3{,}6) = 5 \\times 3{,}6 + 3 = 21$');
    // the chart's points are the kayak's prices, hour by hour
    for (const [x, y] of s.figure.points) expect(y).toBe(5 * x + 3);
  });

  it('names each rule after the class has met it: the three keys in order, the copybook holds them in that order', () => {
    expect(names.map((s) => s.tablet)).toEqual(KEYS);
    steps.forEach((s, i) => {
      if (s.kind === 'name') expect(steps[i - 1].kind, s.id).toBe('ask');
    });
    expect(steps.filter((s) => s.kind === 'trace').flatMap((s) => s.tablets)).toEqual(KEYS);
    // the cues of the names, computed
    expect(searchApart(8, 5, 93)).toEqual([11]);
    expect(searchApart(8, 5, 37)).toEqual([4]);
    expect(5 * 4 + 3).toBe(23);
    expect(
      zerosApart([
        [1, -6],
        [1, 4],
      ]),
    ).toEqual([-4, 6]);
  });

  it('says no key’s name before its naming station', () => {
    names.forEach((n) => {
      const at = steps.indexOf(n);
      const before = stringsIn(steps.slice(0, at)).join(' ').toLowerCase();
      for (const w of FORBIDDEN[n.tablet]) expect(before, `${n.tablet}: « ${w} »`).not.toContain(w);
    });
    const station = stringsIn([askWords({}), ...asks.map((s) => askWords(s))])
      .join(' ')
      .toLowerCase();
    for (const w of Object.values(FORBIDDEN).flat()) expect(station, w).not.toContain(w);
  });

  it('writes French: typography and agreement of every sentence of the script', () => {
    for (const t of stringsIn(SCRIPT)) {
      expect(typographyErrors(t), t).toEqual([]);
      expect(agreementErrors(t), t).toEqual([]);
    }
  });

  it('uses machines of its own: not the student’s, none of the bank, the revision page or the knowledge sheets', () => {
    const flat = (t) => t.replace(/\\\\,|\\,|\s| | /g, '').replace(/−/g, '-');
    const bank = readBank('antecedent-par-le-calcul');
    const texts = [
      ...bank.sheets.map((x) => x.text),
      ...[
        '../world/yard.js',
        '../world/knowledge.js',
        '../world/waves.js',
        '../revision.js',
        '../lesson.blueprint.mjs',
      ].map((f) => readFileSync(new URL(f, import.meta.url), 'utf8')),
    ].map(flat);
    for (const e of ['8x+5', '5x-9', '(x+1)(x-2)', '5x+3', '7x-6', '(x-5)(2x+6)', '3x+2'])
      expect(
        texts.some((t) => t.includes(e)),
        e,
      ).toBe(false);
    expect(collisions(bank, [8, 61], { stories: storiesOf({ unitOf: 'antecedent-par-le-calcul' }) }).named).toBeFalsy();
  });
});

describe('Trouver un antécédent par le calcul — the tablets of the student’s world', () => {
  const rules = Object.fromEntries(
    YARD.steps.filter((s) => s.key).map((s) => [s.key.id, { title: s.key.name, lines: s.key.rule.split('\n') }]),
  );
  it('the board names the world’s keys, in the order of its road, each with its recalled words in its lines', () => {
    expect(Object.keys(rules)).toEqual(KEYS);
    for (const n of names) {
      expect(n.recall?.length, n.id).toBeGreaterThan(0);
      const text = rules[n.tablet].lines.join(' ');
      for (const w of n.recall) expect(text, `${n.tablet}: « ${w} » in its lines`).toContain(w);
    }
  });
});

describe('Trouver un antécédent par le calcul — the written memo', () => {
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
    expect(MEMO.phases.map((p) => p.moment)).toEqual([...MOMENTS]);
    expect(MEMO.glance.minutes.map((m) => m.moment)).toEqual([...MOMENTS]);
    expect(MEMO.glance.minutes.reduce((s, m) => s + m.min, 0)).toBe(45);
    expect(MEMO.phases.map((p) => p.min)).toEqual(MEMO.glance.minutes.map((m) => m.min));
    expect(MEMO.criteria).toHaveLength(KEYS.length);
    expect(MEMO.written).toHaveLength(KEYS.length);
  });

  it('proposes four openings, each with its tape, the board’s situation first, numbers true', () => {
    expect(MEMO.openings).toHaveLength(4);
    expect(MEMO.openings.filter((o) => o.board).map((o) => o.id)).toEqual(['ticket']);
    for (const o of MEMO.openings) {
      expect(validateStatementFigure(o.figure), o.id).toEqual([]);
      expect(openingFacts(o).a, o.id).toBeNull();
    }
    // the board's opening is the board's own situation: same title, text and question; the menus unknown on its tape
    const sit = SCRIPT.steps[0];
    expect(sit.kind).toBe('situation');
    expect(MEMO.openings[0]).toMatchObject({ title: sit.title, story: sit.text, ask: sit.question });
    expect(MEMO.openings[0].figure.parts[0].unknown).toBe(true);
    expect(tapeLengths(MEMO.openings[0].figure).whole).toBe(OPENING.target);
    expect(OPENING.perMenu * OPENING.menus + OPENING.delivery).toBe(OPENING.target);
    expect(MEMO.openings[0].expect).toContain(`$${OPENING.menus}$`);
    expect(MEMO.openings[0].expect).toContain(`= ${OPENING.target - OPENING.delivery}$`);
    // the squash: the board's first station
    expect([...MEMO.openings[1].figure.parts, MEMO.openings[1].figure.whole]).toEqual([
      ...step('le-squash').figure.parts,
      step('le-squash').figure.whole,
    ]);
    const { cinema: CI, concert: CO } = OPEN;
    expect(searchApart(CI.a, CI.b, CI.target)).toEqual([10]);
    expect(Number.isInteger(CI.target / CI.a)).toBe(false);
    expect(MEMO.openings[2].expect).toContain('$12{,}5$');
    expect(searchApart(CO.a, CO.b, CO.target)).toEqual([7]);
    expect(Number.isInteger((CO.target + CO.b) / CO.a)).toBe(false);
    expect(tapeLengths(MEMO.openings[3].figure).whole).toBe(63);
    expect(Number.isInteger(61 / 8)).toBe(false); // the squash's « divide first »
  });

  it('anticipates answers (right and wrong) with a question to check and one to push forward', () => {
    expect(MEMO.anticipated.filter((a) => a.kind === 'miss').length).toBeGreaterThanOrEqual(3);
    expect(MEMO.anticipated.some((a) => a.kind === 'right')).toBe(true);
    for (const a of MEMO.anticipated) {
      expect(a.assess, a.says).toBeTruthy();
      expect(a.advance, a.says).toBeTruthy();
      expect(a.assess).not.toBe(a.advance);
    }
    expect((46 - 9) / 5).toBe(7.4);
    expect(
      zerosApart([
        [1, 1],
        [1, -2],
      ]),
    ).not.toContain(0);
    expect(
      zerosApart([
        [2, -3],
        [1, 5],
      ]),
    ).toEqual([-5, 1.5]); // the « advance » of the second right answer
  });

  it('writes only true equalities: the criteria, the exit ticket, the extension', () => {
    const [one, two, three] = MEMO.criteria.map((x) => x.check);
    expect(searchApart(one.a, one.b, one.y)).toEqual([one.x]);
    expect(zerosApart(two.factors)).toEqual(two.zeros);
    expect(searchApart(three.a, three.b, three.y)).toEqual([three.x]);
    expect(close(three.a * three.read + three.b, three.y)).toBe(false);
    expect(close(FACTS.kayakRead, 20.5)).toBe(true);
    const [e1, e2, e3] = MEMO.exit.map((x) => x.check);
    expect(searchApart(e1.a, e1.b, e1.y)).toEqual([e1.x]);
    expect(zerosApart(e2.factors)).toEqual(e2.zeros);
    expect(searchApart(e3.a, e3.b, e3.y)).toEqual([e3.x]);
    expect(close(e3.a * e3.read + e3.b, 21.5)).toBe(true);
    const { squareMinus4, zeros, fixed } = MEMO.extendCheck;
    expect(squareMinus4).toEqual([]); // a square is never negative
    expect(
      zerosApart([
        [1, -4],
        [1, 4],
        [2, -1],
      ]),
    ).toEqual(zeros);
    expect(close(5 * fixed + 3, fixed)).toBe(true);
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

describe('Trouver un antécédent par le calcul — the class test', () => {
  const all = [...CLASS_TEST.start, ...CLASS_TEST.end, ...CLASS_TEST.pool];
  const ITEMS = ['3e.m1.r13', '3e.m1.r14', '3e.m2.r10', '3e.m2.r14'];
  it('has its shape: ids, items, two teasers each paired at the end, what the server accepts', () => {
    expect(CLASS_TEST).toMatchObject({ lesson: 'antecedent-par-le-calcul', grade: '3e', version: 1 });
    expect(new Set(all.map((q) => q.id)).size).toBe(all.length);
    expect(CLASS_TEST.start.filter((q) => q.teaser).map((q) => q.id)).toEqual(['s9', 's10']);
    expect(CLASS_TEST.end.filter((q) => q.pairOf).map((q) => q.pairOf)).toEqual(['s9', 's10']);
    for (const q of all) {
      expect(ITEMS, q.id).toContain(q.item);
      expect(q.id).toMatch(/^[A-Za-z0-9_-]{1,40}$/);
      expect(['choice', 'truefalse', 'number'], q.id).toContain(q.kind);
      expect(q.text.length, q.id).toBeLessThanOrEqual(600);
      expect(q.check?.type, q.id).toBeTruthy();
      if (q.kind === 'choice') {
        expect(q.options.length, q.id).toBeGreaterThanOrEqual(2);
        expect(q.options.length, q.id).toBeLessThanOrEqual(6);
        expect(Number.isInteger(q.answer) && q.options[q.answer], q.id).toBeTruthy();
        expect(new Set(q.options).size, q.id).toBe(q.options.length);
      }
      if (q.kind === 'truefalse') expect(typeof q.answer, q.id).toBe('boolean');
      if (q.kind === 'number') expect(typeof q.answer, q.id).toBe('number');
      for (const t of [q.text, ...(q.options ?? [])]) expect(typographyErrors(t), `${q.id}: ${t}`).toEqual([]);
    }
  });

  it('every answer is computed again here from its check, by searching, and the check’s numbers are those of the text', () => {
    const tx = (n) => String(n).replace('.', '{,}');
    const signedTx = (a, b) => `${a === 1 ? '' : a === -1 ? '-' : tx(a)}x ${b < 0 ? '-' : '+'} ${tx(Math.abs(b))}`;
    const listOf = (xs) => (xs.length === 1 ? `$${tx(xs[0])}$ seulement` : xs.map((x) => `$${tx(x)}$`).join(' et '));
    for (const q of all) {
      const c = q.check;
      const right = q.kind === 'choice' ? q.options[q.answer] : q.answer;
      if (c.type === 'linear') {
        const [x] = searchApart(c.a, c.b, c.y);
        expect(close(right, x), q.id).toBe(true);
        expect(q.text, q.id).toContain(tx(c.y));
        if (c.b !== 0 && q.text.includes('mapsto')) expect(q.text, q.id).toContain(signedTx(c.a, c.b));
      } else if (c.type === 'zeros') {
        const zs = zerosApart(c.factors);
        for (const [a, b] of c.factors) expect(q.text, q.id).toContain(`(${signedTx(a, b)})`);
        if (c.pick === 'negative') expect(right, q.id).toBe(zs.find((z) => z < 0));
        else {
          // the options list the zeros in the factors' order
          const ordered = c.factors.map(([a, b]) => -b / a);
          expect(
            [...ordered].sort((u, v) => u - v),
            q.id,
          ).toEqual(zs);
          expect(right, q.id).toBe(listOf(ordered));
        }
      } else if (c.type === 'firstStep') {
        expect(right, q.id).toBe(`soustraire $${c.b}$ aux deux membres`);
      } else if (c.type === 'rule') {
        expect(right, q.id).toBe(c.claim === 'zero product');
      } else if (c.type === 'words') {
        expect(q.text, q.id).toContain(`(${c.x}) = ${c.y}$`);
        if (c.ask === 'antecedent') expect(right, q.id).toBe(c.x);
        if (c.right === 'antecedent') expect(right, q.id).toBe(`$${c.x}$ est un antécédent de $${c.y}$ par $g$`);
      } else if (c.type === 'reading') {
        const image = c.a * c.read + c.b;
        expect(q.text, q.id).toContain(tx(c.read));
        if (q.kind === 'truefalse') expect(right, q.id).toBe(close(image, c.y));
        else
          expect(right, q.id).toBe(
            `$f(${tx(c.read)}) = ${tx(image)}$\u00a0: la lecture est ${close(image, c.y) ? 'exacte' : 'approchée'}.`,
          );
      } else throw new Error(`${q.id}: unknown check ${c.type}`);
    }
  });

  it('uses machines of its own: none of the board, the world, the bank', () => {
    expect(JSON.stringify(CLASS_TEST)).not.toMatch(/8x \+ 5|5x - 9|4x \+ 3\$|\(x - 3\)\(2x \+ 8\)/);
  });
});
