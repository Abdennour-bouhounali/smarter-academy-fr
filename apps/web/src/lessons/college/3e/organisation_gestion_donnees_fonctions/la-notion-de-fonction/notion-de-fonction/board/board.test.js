import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { SCRIPT, BOARD, KEYS, FACTS, OPENING } from './script';
import { MEMO, MEMO_FACTS, OPEN } from './memo';
import { YARD, G, TICKETS } from '../world/yard';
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
import CLASS_TEST from '../../../../../../../../../../content/class-tests/3e/notion-de-fonction.json';

/** « La leçon au tableau » of lesson 1 of « La notion de fonction »: every number the board says is computed here. */
const KINDS = ['situation', 'ask', 'name', 'trace'];
const steps = SCRIPT.steps;
const asks = steps.filter((s) => s.kind === 'ask');
const names = steps.filter((s) => s.kind === 'name');
const step = (id) => steps.find((s) => s.id === id);

/** Computed apart: the workshop's price by adding 7 € hour after hour, then the clay — never the script's `c`. */
const priceApart = (x) => {
  let p = BOARD.atelier.b;
  for (let h = 0; h < x; h += 1) p += BOARD.atelier.a;
  return p;
};
/** A programme run step by step. */
const run = (steps0, x) => steps0.reduce((v, [op, n]) => ({ plus: v + n, minus: v - n, times: v * n })[op], x);
/** What a tape says: the sum of its known parts (its whole when every part is known). */
const tapeSum = (fig) => fig.parts.reduce((s, p) => s + Number(p.value), 0);

/** The words of each key's NAME: none may stand on the board before its naming station. */
const FORBIDDEN = {
  image: ['image'],
  notation: ['parenthèse', 'un seul', 'mapsto', 'associe'],
  mots: ['antécédent'],
};

describe('La notion de fonction — the script of the lesson on the board', () => {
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
    expect(groupsOf(SCRIPT)).toHaveLength(KEYS.length + 1); // one group per key and ONE copybook group
  });

  it('opens on the gallery’s own situation — the meal kiosk, 3 menus — on its plain card, never a bridge', () => {
    const s = steps[0];
    expect(s).toMatchObject({ id: 'situation', kind: 'situation' });
    expect(steps.filter((x) => x.kind === 'situation')).toHaveLength(1);
    expect(s.bridge).toBeUndefined();
    expect(situationProof(s, boardAskOf(lesson, 'number-gallery'))).toBe('none');
    // the world's numbers (`world/yard.js › G`, `TICKETS[0]`), the ticket computed apart: 4 € × 3 + 3 €
    expect(OPENING).toEqual({ menus: TICKETS[0].x, perMenu: 4, delivery: 3, ticket: 4 * 3 + 3 });
    expect(TICKETS[0].fn).toBeUndefined(); // the first ticket is the meal kiosk's
    expect(G.ops).toEqual([
      ['times', 4],
      ['plus', 3],
    ]);
    expect(s.facts).toEqual([...G.labels, '$3$ menus']);
    expect(s.text).toContain('$4$ € par menu');
    expect(s.text).toContain('$3$ menus');
    expect(s.after).toContain('$4 \\times 3 + 3 = 15$');
    expect(s.facts.length).toBeLessThanOrEqual(4);
  });

  it('every ask carries its figure — a tape diagram the practice space draws — so the board lays no plank under it', () => {
    for (const s of asks) {
      expect(s.figure, s.id).toBeTruthy();
      expect(validateStatementFigure(s.figure), s.id).toEqual([]);
      if (s.figureAfter) expect(validateStatementFigure(s.figureAfter), s.id).toEqual([]);
      expect(boardFigure(s.figure)?.kind, s.id).toBe('tape');
      // the world `number-gallery` sets no `boardAsk`: without its figure the station would draw the divisor isles' bridge
      expect(askProof(s, undefined), s.id).toBe('none');
    }
  });

  it('every ask: at most six cards, its answer among them, something that does not agree, a proof after', () => {
    for (const s of asks) {
      expect(s.options.length, s.id).toBeLessThanOrEqual(6);
      expect(s.answer.length, s.id).toBeGreaterThan(0);
      expect(
        s.answer.every((a) => s.options.includes(a)),
        s.id,
      ).toBe(true);
      expect(s.answer.length, `${s.id}: something does not agree`).toBeLessThan(s.options.length);
      expect(new Set(s.options).size, s.id).toBe(s.options.length);
      // the cards that agree are exactly the answer (lessonScripts.js › askHeld, with no bridge)
      expect(
        s.options.filter((o) => askHeld(s, o, 'none')),
        s.id,
      ).toEqual(s.answer);
      expect(s.after, s.id).toBeTruthy();
      // the cards speak of tickets, prices and hours, never of planks (A10)
      expect(stringsIn(askWords(s)).join(' '), s.id).not.toMatch(/planche|tient|effondre/i);
    }
  });

  it('never shows the answer before the check: a whole still unknown, and after the check the tape closes on it', () => {
    for (const s of asks) {
      if (s.id === 'l-ecran') continue; // the screen's station is about WHERE the given numbers are written: both shown
      const labels = [...s.figure.parts, s.figure.whole].map((p) => p.label);
      for (const a of s.answer) expect(labels, `${s.id}: ${a}`).not.toContain(String(a));
    }
    for (const s of asks.filter((x) => x.figureAfter)) {
      expect(s.figureAfter.whole.label, s.id).toBe(String(s.answer[0]));
      expect(tapeLengths(s.figureAfter).closed, s.id).toBe(true);
    }
  });

  it('key 1 — the workshop, 7 € an hour then 6 € of clay: 5 hours print 41 €; the programme gives (6 + 3) × 4 = 36', () => {
    const s = step('la-borne');
    expect(priceApart(5)).toBe(41);
    expect(s.answer).toEqual([priceApart(5)]);
    expect(FACTS.image).toBe(41);
    // each other card is a slip the memo anticipates: everything added, the addition first, the 7 glued to the 5
    expect(s.options).toEqual([7 + 5 + 6, 41, 7 * (5 + 6), 75 + 6]);
    expect(s.after).toContain('$c(5) = 7 \\times 5 + 6 = 41$');
    expect(tapeSum(s.figureAfter)).toBe(41);
    const p = step('le-programme');
    expect(
      run(
        [
          ['plus', 3],
          ['times', 4],
        ],
        6,
      ),
    ).toBe(36);
    expect(p.answer).toEqual([36]);
    expect(p.options).toEqual([6 + 3 + 4, 6 + 3 * 4, 6 * 4 + 3, 36]);
    expect(p.figure.parts).toHaveLength(4);
    expect(tapeSum(p.figureAfter)).toBe(36);
    expect(p.after).toContain('$6 + 3 = 9$');
    expect(p.after).toContain('$9 \\times 4 = 36$');
  });

  it('key 2 — the screen writes c(3) = 27, and 4 hours print one price only, 34 €', () => {
    const s = step('l-ecran');
    expect(priceApart(3)).toBe(27);
    expect(s.answer).toEqual([3]);
    expect(s.text).toContain('27 €');
    expect(tapeSum(s.figure)).toBe(27);
    expect(s.figure.whole.value).toBe(27);
    expect(s.after).toContain('$c(3) = 27$');
    const u = step('un-seul-prix');
    expect(u.answer).toEqual([priceApart(4)]);
    expect(u.options).toEqual([7 * 4, 34, 7 * (4 + 6)]);
    expect(u.after).toContain('$c(4) = 7 \\times 4 + 6 = 34$');
  });

  it('key 3 — the price known, 62 €: of 6, 7, 8 and 9 hours, only 8 prints it', () => {
    const s = step('le-prix-connu');
    expect(s.options.filter((x) => priceApart(x) === 62)).toEqual([8]);
    expect(s.answer).toEqual([8]);
    expect(FACTS.prixConnu).toBe(8);
    for (const x of s.options) expect(s.after).toContain(`$c(${x}) = 7 \\times ${x} + 6 = ${priceApart(x)}$`);
    expect(s.figure.whole).toMatchObject({ label: '62', value: 62 });
    expect(s.figure.parts[0].unknown).toBe(true);
  });

  it('names each rule after the class has met it: the three keys in order, the copybook holds them in that order', () => {
    expect(names.map((s) => s.tablet)).toEqual(KEYS);
    steps.forEach((s, i) => {
      if (s.kind === 'name') expect(steps[i - 1].kind, s.id).toBe('ask');
    });
    expect(steps.filter((s) => s.kind === 'trace').flatMap((s) => s.tablets)).toEqual(KEYS);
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

  it('uses a function of its own: not the student’s kiosks, not one of the bank, the revision page or the knowledge sheets', () => {
    const flat = (t) => t.replace(/\\\\,|\\,|\s| | /g, '').replace(/−/g, '-');
    const bank = readBank('notion-de-fonction');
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
    for (const e of ['7x+6', '5x-4', '4x-9', '9x-2'])
      expect(
        texts.some((t) => t.includes(e)),
        e,
      ).toBe(false);
    const stories = storiesOf({ unitOf: 'notion-de-fonction' });
    expect(collisions(bank, [125], { stories }).clear).toBe(true);
    expect(collisions(bank, [7, 6], { stories }).named).toBeFalsy();
  });
});

describe('La notion de fonction — the tablets of the student’s world', () => {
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

describe('La notion de fonction — the written memo', () => {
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
    expect(MEMO.criteria).toHaveLength(KEYS.length); // one observable criterion per key
    expect(MEMO.written).toHaveLength(KEYS.length);
  });

  it('proposes four openings, each with its own figure, the board’s situation first, numbers true', () => {
    expect(MEMO.openings).toHaveLength(4);
    expect(MEMO.openings.filter((o) => o.board).map((o) => o.id)).toEqual(['borne']);
    for (const o of MEMO.openings) {
      expect(validateStatementFigure(o.figure), o.id).toEqual([]);
      expect(openingFacts(o).a, o.id).toBeNull(); // a figure opening: nothing laid, nothing left
    }
    // the board's opening is the board's own situation: same title, same text, same question, the ticket unknown
    const sit = SCRIPT.steps[0];
    expect(sit.kind).toBe('situation');
    expect(MEMO.openings[0]).toMatchObject({ title: sit.title, story: sit.text, ask: sit.question });
    expect(MEMO.openings[0].figure.whole.unknown).toBe(true);
    expect(tapeSum(MEMO.openings[0].figure)).toBe(OPENING.ticket);
    expect(OPENING.ticket).toBe(OPENING.perMenu * OPENING.menus + OPENING.delivery);
    expect(MEMO.openings[0].expect).toContain(`$${OPENING.ticket}$`);
    // the first alternative is the board's first station
    expect(MEMO.openings[1].figure.parts.map((p) => p.value)).toEqual(
      step('la-borne').figure.parts.map((p) => p.value),
    );
    // the scooter: 0,25 € × 20 min + 1 € = 6 €; two rides of 10 minutes, 3,50 € each
    expect(MEMO_FACTS.scooter).toBe(6);
    expect(OPEN.trottinette.perMin * 10 + OPEN.trottinette.unlock).toBe(3.5);
    expect(MEMO.openings[2].expect).toContain('$3{,}50$');
    expect(tapeSum(MEMO.openings[2].figure)).toBe(5 + 1);
    // the programme: 3 × 5 − 4 = 11; its tape: the whole 15 = 11 + 4
    expect(MEMO_FACTS.prog2).toBe(11);
    expect(tapeLengths(MEMO.openings[3].figure).parts).toEqual([11, 4]);
    expect(MEMO.openings[3].expect).toContain('$11$');
  });

  it('anticipates answers (right and wrong) with a question to check and one to push forward', () => {
    expect(MEMO.anticipated.filter((a) => a.kind === 'miss').length).toBeGreaterThanOrEqual(3);
    expect(MEMO.anticipated.some((a) => a.kind === 'right')).toBe(true);
    for (const a of MEMO.anticipated) {
      expect(a.assess, a.says).toBeTruthy();
      expect(a.advance, a.says).toBeTruthy();
      expect(a.assess).not.toBe(a.advance);
    }
    const says = MEMO.anticipated.map((a) => a.says).join(' ');
    // the misses, as written: the 7 glued, the addition first, the programme's order, the screen swapped
    expect(says).toContain(`= ${75 + 6}$`);
    expect(says).toContain(`= ${7 * 11}$`);
    expect(says).toContain(`= ${6 + 12}$`);
    expect(says).toContain('$c(27) = 3$');
    expect(priceApart(27)).not.toBe(3);
  });

  it('writes only true equalities: the criteria, the exit ticket, the extension', () => {
    for (const c of MEMO.criteria.map((x) => x.check)) expect(c.a * c.x + c.b, JSON.stringify(c)).toBe(c.image);
    expect(MEMO.criteria[0].check.programme).toBe(
      run(
        [
          ['plus', 3],
          ['times', 4],
        ],
        6,
      ),
    );
    const [one, two, three] = MEMO.exit.map((x) => x.check);
    expect(one.a * one.x + one.b).toBe(one.image);
    expect(MEMO.exit[0].a).toContain(`= ${one.image}$`);
    expect(
      run(
        [
          ['minus', two.minus],
          ['times', two.times],
        ],
        two.x,
      ),
    ).toBe(two.image);
    expect(MEMO.exit[1].a).toContain(`= ${two.image}$`);
    expect(MEMO.exit[2].q).toContain(`$h(${three.x}) = ${three.image}$`);
    const { hours125, sameImage, square49 } = MEMO.extendCheck;
    expect(priceApart(hours125)).toBe(125);
    expect(2 * sameImage + 1).toBe(3 * sameImage - 4);
    expect(square49.map((x) => x * x)).toEqual([49, 49]);
    expect(MEMO.written[0]).toContain('$c(5) = 7 \\times 5 + 6 = 41$');
    expect(MEMO.written[2]).toContain('$c(8) = 62$');
  });

  it('writes French to the teacher: typography and agreement of every sentence', () => {
    for (const t of stringsIn(MEMO)) {
      expect(typographyErrors(t), t).toEqual([]);
      expect(agreementErrors(t), t).toEqual([]);
    }
    // « vous » to the teacher (the questions he asks a student say « tu »: those are the student's)
    for (const p of MEMO.phases) expect(`${p.teacher} ${p.watch}`, p.moment).not.toMatch(/\b(tu|ton|ta|tes)\b/);
    expect(MEMO.phases.find((p) => p.moment === 'start').teacher).toMatch(/^Vous /);
  });
});

describe('La notion de fonction — the class test', () => {
  const all = [...CLASS_TEST.start, ...CLASS_TEST.end, ...CLASS_TEST.pool];
  const ITEMS = ['5e.m1.r01', '4e.m2.r10', '3e.m2.r10', '3e.m2.r11'];
  it('has its shape: ids, items, two teasers each paired at the end, what the server accepts', () => {
    expect(CLASS_TEST).toMatchObject({ lesson: 'notion-de-fonction', grade: '3e', version: 1 });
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

  it('every answer is computed again here from its check, and the check’s numbers are those of the text', () => {
    const tx = (n) => String(n).replace('.', '{,}');
    for (const q of all) {
      const c = q.check;
      const right = q.kind === 'choice' ? q.options[q.answer] : q.answer;
      if (c.type === 'value') {
        const v = c.a * c.x + c.b;
        expect(q.text, q.id).toContain(tx(c.x));
        if (q.kind === 'number') expect(right, q.id).toBe(v);
        if (q.kind === 'choice') expect(right, q.id).toBe(`$${tx(v)}$`);
        if (q.kind === 'truefalse') expect(right, q.id).toBe(v === c.value);
      } else if (c.type === 'programme') {
        expect(right, q.id).toBe(run(c.steps, c.x));
        expect(q.text, q.id).toContain(`${c.x}$`);
      } else if (c.type === 'priority') {
        expect(right, q.id).toBe(c.sum + c.k * c.times === c.value);
      } else if (c.type === 'square') {
        const v = c.k * c.x * c.x + (c.c ?? 0);
        expect(right, q.id).toBe(q.kind === 'truefalse' ? v === c.value : v);
      } else if (c.type === 'formula') {
        expect(right, q.id).toBe(`$P = ${c.perUnit}n${c.fixed ? ` + ${c.fixed}` : ''}$`);
      } else if (c.type === 'notation') {
        expect(right, q.id).toMatch(new RegExp(`^\\$[a-z]\\(${c.x}\\) = ${c.y}\\$$`));
      } else if (c.type === 'programmeExpr') {
        const [[, k], [, b]] = c.steps;
        expect(right, q.id).toBe(`$x \\mapsto ${k}x + ${b}$`);
      } else if (c.type === 'words') {
        expect(q.text, q.id).toMatch(new RegExp(`\\(${c.x}\\) = ${c.y}\\$`));
        if (c.right === 'image') expect(right.startsWith(`$${c.y}$ est l’image de $${c.x}$`), q.id).toBe(true);
        if (c.says === 'antecedent') expect(right, q.id).toBe(c.is === c.x && c.of === c.y);
        if (c.ask === 'antecedent') expect(right, q.id).toBe(c.x);
      } else if (c.type === 'definition') {
        expect(right, q.id).toBe(c.images === 2);
      } else throw new Error(`${q.id}: unknown check ${c.type}`);
    }
  });

  it('uses functions of its own: none of the board, the world, the bank', () => {
    expect(JSON.stringify(CLASS_TEST)).not.toMatch(/7x \+ 6|4x \+ 3|6x \+ 2|2x \+ 1\$/);
  });
});
