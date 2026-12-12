import { describe, it, expect } from 'vitest';
import { readFileSync, readdirSync } from 'node:fs';
import { FAMILIES, MISTAKES, familyFor, complete, grade, slotsOf, makeQuestion, pickForm } from './families';
import { toolsForLesson, getItem } from '@smarter-academy/core/curriculum/fr/net/learningNet.js';
import { toolById, toolsFor } from '../lessonlab/registry';
import { GRADES } from '../lessonlab/order';
import ORDER from '../lessonlab/lessonOrder.generated.json';
import { typographyErrors, agreementErrors, stringsIn } from '../gameworld/kit/authoring/test/suites';
import { FIGURES as BUTTERFLY_FIGURES } from '../../college/3e/espace_geometrie/thales-et-triangles-semblables/thales-configuration-papillon/world/math';
import * as BUTTERFLY_STORY from '../../college/3e/espace_geometrie/thales-et-triangles-semblables/thales-configuration-papillon/world/story';
import {
  BOARD as BUTTERFLY_BOARD,
  FACTS as BUTTERFLY_FACTS,
} from '../../college/3e/espace_geometrie/thales-et-triangles-semblables/thales-configuration-papillon/board/script';
import { MEMO as BUTTERFLY_MEMO } from '../../college/3e/espace_geometrie/thales-et-triangles-semblables/thales-configuration-papillon/board/memo';
import BUTTERFLY_TEST from '../../../../../../content/class-tests/3e/thales-configuration-papillon.json';
import { collisions, readBank, storiesOf } from '../gameworld/kit/authoring/test/bank';
import {
  BOARD as SIMILAR_BOARD,
  FACTS as SIMILAR_FACTS,
} from '../../college/3e/espace_geometrie/thales-et-triangles-semblables/triangles-semblables/board/script';
import { MEMO_FACTS as SIMILAR_MEMO_FACTS } from '../../college/3e/espace_geometrie/thales-et-triangles-semblables/triangles-semblables/board/memo';
import {
  planTools,
  nextStep,
  kitOf,
  scoreOf,
  honesty,
  priorities,
  flowOf,
  mergeKit,
  workshopTool,
  gateOf,
  CAP,
  BANDS,
} from './engine';

describe('L’échauffement — the families and how an answer is graded', () => {
  it('has the families of the French net: `4e.m1.r06` (the first 3e lesson), `3e.m1.r05` and `4e.m1.r08` (the second), `4e.m4.r04` and `4e.m2.r09` (the butterfly), `4e.m1.r07` (the equal fractions), `4e.m2.r07` (the fourth proportional), and the fifteen core tools of the four compiler-built chapters', () => {
    expect(Object.keys(FAMILIES)).toEqual([
      '4e.m1.r06',
      '3e.m1.r05',
      '4e.m1.r08',
      '4e.m4.r04',
      '4e.m2.r09',
      '4e.m1.r07',
      '4e.m2.r07',
      '4e.m1.r10',
      '3e.m1.r10',
      '4e.m1.r11',
      '4e.m1.r04',
      '4e.m1.r03',
      '4e.m1.r05',
      '4e.m1.r01',
      '4e.m1.r12',
      '4e.m1.r13',
      '3e.m1.r13',
      '4e.m2.r10',
      '5e.m1.r01',
      '3e.m2.r10',
      '4e.m2.r11',
      '4e.m2.r12',
    ]);
    expect(familyFor('6e.t1.r01')).toBeNull();
  });

  // Neutral questions written here, one per gesture: the grader re-computes the value, it never reads a stored answer.
  const division = { gesture: 'write', a: 47, b: 6, tokens: ['47', '=', '6', '×', { slot: 'q' }, '+', { slot: 'r' }] };
  const product = { gesture: 'write', calc: { op: 'timesPlus', x: 6, y: 9, z: 5 }, tokens: [{ slot: 'v' }] };
  const flag = { gesture: 'place', a: 50, b: 7, target: 49 };

  it('a write question: right, swapped, or a remainder too big', () => {
    expect(slotsOf(division.tokens).map((t) => t.slot)).toEqual(['q', 'r']);
    expect(complete(division, { q: '7', r: '' })).toBe(false);
    expect(grade(division, { q: '7', r: '5' })).toEqual({ correct: true, mistake: null });
    expect(grade(division, { q: '5', r: '7' })).toEqual({ correct: false, mistake: 'swapped' });
    expect(grade(division, { q: '6', r: '11' })).toEqual({ correct: false, mistake: 'rest-too-big' });
  });

  it('a question carrying its operation is re-computed, and the order of operations is named', () => {
    expect(grade(product, { v: '59' })).toEqual({ correct: true, mistake: null });
    expect(grade(product, { v: '84' })).toEqual({ correct: false, mistake: 'order-ops' });
  });

  it('a flag on the number line: on the target, past the number, or not on a multiple', () => {
    expect(complete(flag, { x: 49, moved: true })).toBe(true);
    expect(grade(flag, { x: 49 })).toEqual({ correct: true, mistake: null });
    expect(grade(flag, { x: 56 })).toEqual({ correct: false, mistake: 'overshoot' });
    expect(grade(flag, { x: 45 })).toEqual({ correct: false, mistake: 'not-multiple' });
  });
});

describe('L’échauffement — the engine of a launch', () => {
  // A neutral fixture in the shape of `toolsForLesson(code)`: two earlier tools, the core one first.
  const links = [
    { id: '6e.t1.r01', grade: '6e', text: 'Outil A', weight: 'core', lesson: { code: 'lecon-a', grade: '6e' } },
    { id: '6e.t1.r02', grade: '6e', text: 'Outil B', weight: 'support', lesson: { code: 'lecon-b', grade: '6e' } },
  ];
  const has = (id) => links.some((l) => l.id === id);
  const tools = planTools(links, has);
  const [A, B] = tools.map((t) => t.item);
  const ans = (item, level, correct, extra = {}) => ({
    item,
    level,
    correct,
    unsure: false,
    phase: 'station',
    mistake: null,
    ...extra,
  });
  const play = (answers, extra = {}) => nextStep({ tools, answers, elapsed: 30, ...extra });

  it("keeps the tools of the learning net that have a family, in the net's order, each with its home lesson", () => {
    expect(tools.map((t) => [t.item, t.lesson.code, t.grade, t.weight])).toEqual([
      ['6e.t1.r01', 'lecon-a', '6e', 'core'],
      ['6e.t1.r02', 'lecon-b', '6e', 'support'],
    ]); // the core tool is measured first
    expect(planTools(links, () => false)).toEqual([]);
  });

  it('asks an easy question then a harder one, and stops as soon as it knows', () => {
    expect(play([])).toEqual({ type: 'question', item: A, level: 1, phase: 'station', first: true });
    expect(play([ans(A, 1, true)])).toMatchObject({ item: A, level: 2, first: false });
    expect(play([ans(A, 1, true), ans(A, 2, true)])).toMatchObject({ item: B, level: 1 });
    expect(play([ans(A, 1, true), ans(A, 2, true), ans(B, 1, true), ans(B, 2, true)])).toEqual({ type: 'result' }); // four answers, no workshop
  });

  it('never judges a tool on one answer, and a doubt is not a success', () => {
    expect(play([ans(A, 1, false)])).toMatchObject({ item: A, level: 1 }); // a second easy one
    expect(play([ans(A, 1, false), ans(A, 1, true)])).toMatchObject({ item: A, level: 2 });
    expect(play([ans(A, 1, true, { unsure: true })])).toMatchObject({ item: A, level: 1 });
    const kit = kitOf(tools, [ans(A, 1, false), ans(A, 1, false), ans(B, 1, true), ans(B, 2, false)]);
    expect(kit.map((t) => [t.band, t.segments])).toEqual([
      [BANDS.START, 0],
      [BANDS.CONSOLIDATE, 1],
    ]);
    expect(scoreOf(kit)).toEqual({ lit: 1, total: 4, percent: 25 });
  });

  it('repairs the weakest tool on the spot: an example, two questions — and a repaired tool is not « Solide » yet', () => {
    const base = [ans(A, 1, false, { mistake: 'rest-too-big' }), ans(A, 1, false), ans(B, 1, true), ans(B, 2, false)];
    expect(workshopTool(tools, base)).toEqual({ item: A, level: 1 });
    expect(play(base)).toEqual({ type: 'example', item: A, level: 1 });
    expect(play(base, { exampleSeen: true })).toMatchObject({ type: 'question', item: A, level: 1, phase: 'workshop' });
    const shop = (c1, c2) => [...base, ans(A, 1, c1, { phase: 'workshop' }), ans(A, 1, c2, { phase: 'workshop' })];
    expect(play(shop(true, true), { exampleSeen: true })).toEqual({ type: 'result' }); // ONE workshop: B is not repaired in the same launch
    expect(kitOf(tools, shop(true, true))[0]).toMatchObject({
      band: BANDS.CONSOLIDATE,
      repaired: true,
      segments: 1,
      mistakes: ['rest-too-big'],
    });
    expect(kitOf(tools, shop(true, false))[0]).toMatchObject({ band: BANDS.START, repaired: false });
    expect(priorities(kitOf(tools, shop(true, false))).first.item).toBe(A);
    expect(priorities(kitOf(tools, shop(true, true))).first.item).toBe(B); // not repaired comes before repaired
    expect(play(base, { skipWorkshop: true })).toEqual({ type: 'result' });
  });

  it('respects the five minutes and the twelve questions: what was not asked stays « Pas encore testé » and does not cost points', () => {
    expect(nextStep({ tools, answers: [ans(A, 1, true), ans(A, 2, true)], elapsed: CAP.seconds })).toEqual({
      type: 'result',
    });
    const kit = kitOf(tools, [ans(A, 1, true), ans(A, 2, true)]);
    expect(kit[1].band).toBe(BANDS.UNSEEN);
    expect(scoreOf(kit)).toEqual({ lit: 2, total: 2, percent: 100 });
    expect(
      nextStep({
        tools,
        answers: [ans(A, 1, false), ans(A, 1, false), ans(B, 1, true), ans(B, 2, true)],
        elapsed: CAP.seconds - 10,
      }),
    ).toEqual({ type: 'result' }); // no time left for a workshop
    expect(scoreOf(kitOf(tools, [])).percent).toBe(null);
  });

  it('a tool measured « Solide » in the last three weeks arrives charged and is not asked again', () => {
    const now = 1e12;
    const store = mergeKit(
      {},
      'lecon-x',
      kitOf(tools, [ans(A, 1, true), ans(A, 2, true), ans(B, 1, true), ans(B, 2, false)]),
      now,
    );
    expect(store.items[A]).toEqual({ band: BANDS.SOLID, repaired: false, at: now });
    expect(store.lessons['lecon-x']).toMatchObject({
      tries: 1,
      last: { percent: 75 },
      first: { percent: 75 },
    });
    const again = planTools(links, has, store.items, now + 5 * 86400000);
    expect(again.map((t) => t.known)).toEqual([true, false]);
    expect(nextStep({ tools: again, answers: [] })).toMatchObject({ item: B, level: 1, first: true });
    expect(planTools(links, has, store.items, now + 30 * 86400000).map((t) => t.known)).toEqual([false, false]); // three weeks later it is asked again
    const second = mergeKit(store, 'lecon-x', kitOf(again, [ans(B, 1, true), ans(B, 2, true)]), now + 9);
    expect(second.lessons['lecon-x']).toMatchObject({
      tries: 2,
      first: { percent: 75 },
      last: { percent: 100 },
    });
    expect(second.items[A].at).toBe(now); // a tool that was not asked keeps its date
  });

  it('the gate: ONE capsule for a CORE tool left empty — it opens by doing, whatever the answers say', () => {
    const miss = (item) => [ans(item, 1, false), ans(item, 1, false)];
    const solid = (item) => [ans(item, 1, true), ans(item, 2, true)];
    const cap = (item, c1, c2) => [ans(item, 1, c1, { phase: 'capsule' }), ans(item, 1, c2, { phase: 'capsule' })];
    expect(gateOf(kitOf(tools, [...solid(A), ...solid(B)]))).toBe(null);
    expect(gateOf(kitOf(tools, [...miss(A), ...solid(B)])).item).toBe(A); // the division is core: the lesson cannot be passed without it
    expect(gateOf(kitOf(tools, [...solid(A), ...miss(B)]))).toBe(null); // the rules are a support: they never close the door
    expect(gateOf(kitOf(tools, [ans(A, 1, true), ans(A, 2, false), ...miss(B)]))).toBe(null); // « À consolider » is enough to go
    expect(gateOf(kitOf(tools, [ans(A, 1, false)]))).toBe(null); // a tool the clock did not let finish is not « À reprendre »
    const failed = kitOf(tools, [...miss(A), ...solid(B), ...cap(A, false, true)]);
    expect(failed[0]).toMatchObject({ band: BANDS.START, capsule: true, repaired: false });
    expect(gateOf(failed)).toBe(null); // done, not passed: he goes in, the tool stays flagged
    const passed = kitOf(tools, [...miss(A), ...solid(B), ...cap(A, true, true)]);
    expect(passed[0]).toMatchObject({ band: BANDS.CONSOLIDATE, capsule: true, repaired: true });
    expect(gateOf(kitOf(tools, [...miss(A), ...solid(B), ans(A, 1, true, { phase: 'capsule' })])).item).toBe(A); // one answer is not the capsule
    expect(mergeKit({}, 'lecon-x', failed, 5).items[A]).toEqual({
      band: BANDS.START,
      repaired: false,
      capsule: true,
      at: 5,
    });
    const unclassified = tools.map((t) => ({ ...t, weight: null }));
    expect(gateOf(kitOf(unclassified, [...solid(A), ...miss(B)])).item).toBe(B); // not classified yet counts as core
  });

  it('gives the honesty star to a student who knows what he knows', () => {
    const a = (correct, unsure) => ({ correct, unsure });
    expect(honesty([a(true, false), a(true, false), a(false, true), a(true, false)])).toMatchObject({
      star: true,
      matched: 4,
    });
    expect(honesty([a(true, false), a(false, false), a(false, false), a(true, false)]).star).toBe(false); // sure and wrong twice
    expect(honesty([a(true, true), a(true, true), a(true, true)]).star).toBe(false); // doubting everything is not knowing
    expect(honesty([a(true, false), a(true, false)]).star).toBe(false); // too few answers to say
    expect([
      flowOf([]),
      flowOf([ans(A, 1, true), ans(A, 2, true)]),
      flowOf([ans(A, 1, true), ans(A, 2, false)]),
      flowOf(Array(6).fill(ans(A, 1, true))),
    ]).toEqual([0, 2, 0, 3]);
  });
});

describe('L’échauffement — the sounds', () => {
  const read = (f) => readFileSync(new URL(f, import.meta.url), 'utf8');
  const namesIn = (src) =>
    [...src.matchAll(/(?:play|playRef\.current)\(([^)]*?)[,)]/g)].flatMap((m) =>
      [...m[1].matchAll(/'([a-zA-Z]+)'/g)].map((x) => x[1]),
    );

  it('every sound the launch plays exists in its palette, and every sound of the palette is played', async () => {
    const { SOUND_NAMES, GAP, SOUNDS } = await import('./sound');
    const used = new Set(['./LaunchKit.jsx', './gestures.jsx'].flatMap((f) => namesIn(read(f))));
    for (const name of used) expect(SOUND_NAMES, `« ${name} » is played but not in sound.js`).toContain(name);
    for (const name of SOUND_NAMES) expect([...used], `« ${name} » is in sound.js but never played`).toContain(name);
    for (const k of Object.keys(GAP)) expect(Object.keys(SOUNDS)).toContain(k);
  });

  it('a sound is short and quiet; the two boxes of a sort have each their note, whatever the card', async () => {
    const { LaunchSound, SOUNDS } = await import('./sound');
    const s = new LaunchSound();
    const made = [];
    let now = 0;
    s.wake = () => {
      s.ctx = {
        get currentTime() {
          return now;
        },
        state: 'running',
      };
    };
    s.tone = (o) => made.push({ kind: 'tone', ...o });
    s.noise = (o) => made.push({ kind: 'noise', ...o });
    for (const name of Object.keys(SOUNDS)) {
      made.length = 0;
      now += 5;
      expect(s.play(name, 2), name).toBe(true);
      expect(made.length, name).toBeGreaterThan(0);
      for (const o of made) {
        expect((o.t ?? 0) + (o.d ?? 0.2), name).toBeLessThanOrEqual(name === 'liftoff' ? 1.7 : 1.3);
        /* only the take-off lasts */ expect(o.g ?? 0.2, name).toBeLessThanOrEqual(0.3);
      }
    }
    const notes = (yes) => {
      made.length = 0;
      now += 5;
      s.play('drop', yes);
      return made
        .filter((o) => o.kind === 'tone')
        .map((o) => Math.round(o.f))
        .join();
    };
    expect(notes(1)).not.toBe(notes(0)); // a box is recognised by its note — which says nothing about right or wrong
  });

  it('the bed of music gains a layer with the flow, and is silent about the answers', async () => {
    const { LaunchSound } = await import('./sound');
    const count = (flow) =>
      Array.from({ length: 32 }, (_, beat) => LaunchSound.layers(flow, beat).length).reduce((a, b) => a + b, 0);
    expect(count(0)).toBeGreaterThan(0);
    expect(count(1)).toBeGreaterThan(count(0));
    expect(count(2)).toBeGreaterThan(count(1));
    expect(count(3)).toBeGreaterThan(count(2));
    for (let beat = 0; beat < 64; beat += 1)
      for (const o of LaunchSound.layers(3, beat)) expect(o.g).toBeLessThanOrEqual(0.06);
  });
});

describe('L’échauffement — « Nombres premiers et produits » (4e.m1.r06), the tool of « Décomposer en facteurs premiers »', () => {
  const ITEM = '4e.m1.r06';
  const F = FAMILIES[ITEM];
  const rng = (seed) => {
    let s = seed;
    return () => {
      s = (s * 16807) % 2147483647;
      return (s - 1) / 2147483646;
    };
  };
  /** Everything computed HERE, never read from the family: primes by trying every divisor, products, values. */
  const primeApart = (n) => n > 1 && Array.from({ length: n - 2 }, (_, i) => i + 2).every((d) => n % d !== 0);
  const powApart = (x, e) => Array.from({ length: e }).reduce((p) => p * x, 1);
  /** « $30 = 2 \\times 3 \\times 5$ » → is it n written as a product of primes? */
  const decompTrue = (text) => {
    const m = text.match(/^\$(\d+) = (\d+(?: \\times \d+)+)\$$/);
    if (!m) return null;
    const fs = m[2].split(' \\times ').map(Number);
    return fs.reduce((p, x) => p * x, 1) === Number(m[1]) && fs.every(primeApart);
  };
  const accepts = (q, c) => decompTrue(c.text) ?? (q.k ? c.n % q.k === 0 : primeApart(c.n));
  const right = (q) => {
    if (q.gesture === 'sort') return Object.fromEntries(q.cards.map((c) => [c.id, accepts(q, c) ? 'yes' : 'no']));
    if (q.calc.op === 'pow') return { v: String(powApart(q.calc.x, q.calc.e)) };
    // « n = a × ▢ × b »: the missing number, found by trying every number
    const known = q.tokens.filter((t) => typeof t === 'string' && /^\d+$/.test(t)).map(Number);
    const [n, ...given] = known;
    const v = Array.from({ length: n }, (_, i) => i + 1).find((x) => given.reduce((p, y) => p * y, x) === n);
    return { v: String(v) };
  };
  const each = (fn) => {
    for (const level of [1, 2])
      for (const form of F.forms[level])
        for (let seed = 1; seed <= 200; seed += 1)
          fn(level, form, makeQuestion(rng(seed * 7 + level), ITEM, level, form, { first: seed % 5 === 0 }), seed);
  };

  it('is the tool the learning net gives the lesson, an item of the net, with its rules, its memo and no instrument', () => {
    const tools = toolsForLesson('decomposer-en-facteurs-premiers');
    expect(tools.map((t) => t.id)).toContain(ITEM);
    expect(planTools(tools, (id) => Boolean(familyFor(id))).map((t) => t.item)).toEqual([ITEM]);
    expect(getItem(ITEM)).toBeTruthy();
    expect(F.item).toBe(ITEM);
    expect(F.memo.length).toBeGreaterThanOrEqual(3);
    expect(F.memo.length).toBeLessThanOrEqual(4);
    expect(F.forms[1].length).toBeGreaterThanOrEqual(1);
    expect(F.forms[2].length).toBeGreaterThanOrEqual(2);
    expect(F.forms[2][0]).toBe('sort'); // the level-2 question a launch asks once is the sort of products
    for (const m of F.mistakes) expect(MISTAKES[m], m).toBeTruthy();
    // no French lesson before the first 3e lesson has an instrument: the capsule's lab would be empty
    expect(F.labTool).toBeNull();
  });

  it('the capsule’s lab never opens on an instrument of the lesson being prepared — for every lesson of the cycle', () => {
    for (const g of GRADES)
      for (const code of ORDER[g])
        for (const t of planTools(toolsForLesson(code), (id) => Boolean(familyFor(id)))) {
          const tool = familyFor(t.item).labTool;
          if (tool === null) continue;
          expect(toolById(tool).lesson, `${code}: ${t.item} → ${tool}`).not.toBe(code);
          expect(toolsFor(code, { earlierOnly: true }).all.map((x) => x.id)).toContain(tool);
        }
  });

  it('every generated question is true: the answer computed apart is graded right, and it can be handed in', () => {
    let n = 0;
    each((level, form, q) => {
      n += 1;
      const a = right(q);
      expect(complete(q, a), `${form}`).toBe(true);
      expect(grade(q, a), `L${level} ${form}: ${JSON.stringify(q).slice(0, 200)}`).toEqual({
        correct: true,
        mistake: null,
      });
      expect(q.prompt).not.toMatch(/undefined|NaN/);
    });
    expect(n).toBe(1200);
  });

  it('keeps each form in its numbers: small products, primes under 30, three different cards with both boxes used', () => {
    each((level, form, q, seed) => {
      if (q.gesture === 'sort') {
        expect(q.cards).toHaveLength(3);
        expect(new Set(q.cards.map((c) => c.text)).size).toBe(3);
        expect(
          q.cards.some((c) => c.bin === 'yes'),
          form,
        ).toBe(true);
        expect(
          q.cards.some((c) => c.bin === 'no'),
          form,
        ).toBe(true);
        for (const c of q.cards) expect(c.bin, `${form} ${c.text}`).toBe(accepts(q, c) ? 'yes' : 'no');
        if (form === 'primes') for (const c of q.cards) expect(c.n).toBeLessThan(30);
        if (form === 'divisible') expect([2, 3, 5]).toContain(q.k);
        // a product is written factor after factor: never with an exponent (that is the lesson's own writing)
        if (form === 'sort') for (const c of q.cards) expect(c.text, c.text).not.toContain('^');
      }
      if (q.calc?.op === 'factor') {
        expect(q.calc.n).toBeLessThanOrEqual(level === 1 ? 50 : 200);
        expect(primeApart(Number(right(q).v))).toBe(true);
        if (seed % 5 === 0 && level === 1) expect(q.tokens.join(' ')).toMatch(/^12 = 2 × 2 × /); // the first question: a win
      }
      if (q.calc?.op === 'pow') {
        expect(q.calc.x * q.calc.e, 'the slip never equals the value (defects.md C17)').not.toBe(
          powApart(q.calc.x, q.calc.e),
        );
        expect(powApart(q.calc.x, q.calc.e)).toBeLessThanOrEqual(32);
      }
    });
  });

  it('a wrong answer names its mistake: 1 or 9 taken for primes, a 6 kept in a product, 2 × 3 for 2³', () => {
    each((level, form, q) => {
      if (q.gesture !== 'sort') return;
      for (const c of q.cards) {
        if (c.trap) {
          expect(MISTAKES[c.trap], c.trap).toBeTruthy();
          expect(c.bin).toBe('no');
          expect(grade(q, { ...right(q), [c.id]: 'yes' }).mistake, c.text).toBeTruthy();
        }
        if (c.miss) expect(grade(q, { ...right(q), [c.id]: 'no' }).mistake).toBe(c.miss);
      }
    });
    const one = { gesture: 'sort', cards: [{ id: 'c1', text: '1', n: 1, bin: 'no', trap: 'one-not-prime' }] };
    expect(grade(one, { c1: 'yes' })).toEqual({ correct: false, mistake: 'one-not-prime' });
    const pow = makeQuestion(rng(3), ITEM, 1, 'power');
    expect(grade(pow, { v: String(pow.calc.x * pow.calc.e) })).toEqual({ correct: false, mistake: 'power-times' });
    const w = makeQuestion(rng(4), ITEM, 1, 'write');
    expect(grade(w, { v: '1' })).toEqual({ correct: false, mistake: 'product-false' });
    expect(pickForm(ITEM, 2)).toBe('sort');
  });

  it('every EASY form the family declares is asked by a launch: a launch that misses everything meets write, primes and power', () => {
    // the order LaunchKit.jsx asks them: the station's first easy question, its second after a miss, the workshop's two
    // (LIKE the missed one: nextForm repeats it), then the capsule's two (level 1, `pickForm`)
    const used = [];
    const ask = (form) => used.push(`1:${form}`) && form;
    ask(pickForm(ITEM, 1, used)); // station 1
    const second = ask(pickForm(ITEM, 1, used)); // station 2, after a miss
    ask(second); // workshop, LIKE the miss
    ask(second);
    const capsule = [ask(pickForm(ITEM, 1, used)), ask(pickForm(ITEM, 1, used))];
    expect(used).toEqual(['1:write', '1:primes', '1:primes', '1:primes', '1:power', '1:write']);
    expect(new Set(used.map((u) => u.slice(2)))).toEqual(new Set(F.forms[1]));
    expect(capsule[0]).not.toBe(capsule[1]);
  });

  it('the worked example is true and answers the mistake shown', () => {
    for (let seed = 1; seed <= 80; seed += 1) {
      for (const level of [1, 2]) {
        const d = F.example(rng(seed), level);
        const m = d.steps.at(-1).match(/\$(\d+) = (\d+(?: \\times \d+)+)\$/);
        expect(decompTrue(m[0]), d.steps.at(-1)).toBe(true);
        // split from its LARGEST prime: never the order of the 3e procedure (the smallest first)
        const first = d.steps[0].match(/^\$(\d+) = (\d+) \\times (\d+)\$/);
        expect(Number(first[2]) * Number(first[3])).toBe(Number(first[1]));
        expect(Math.max(...m[2].split(' \\times ').map(Number))).toBe(Number(first[3]));
      }
      const p = F.example(rng(seed), 1, { mistake: 'power-times' });
      const v = p.steps.at(-1).match(/\$(\d+)\^(\d+) = (\d+)\$, et non \$\d+ \\times \d+ = (\d+)\$/);
      expect(powApart(Number(v[1]), Number(v[2]))).toBe(Number(v[3]));
      expect(Number(v[1]) * Number(v[2])).toBe(Number(v[4]));
      const q = F.example(rng(seed), 1, { mistake: 'odd-not-prime' });
      const c = Number(q.title.match(/\d+/)[0]);
      expect(primeApart(c)).toBe(false);
      expect(c % 2).toBe(1);
      for (const k of [2, 3, 5]) {
        const e = F.example(rng(seed), 2, { k });
        const n = Number(e.title.match(/\d+/)[0]);
        expect(e.steps.at(-1)).toBe(`Donc ${n} ${n % k === 0 ? 'est' : 'n’est pas'} divisible par ${k}.`);
      }
    }
  });

  it('its revision cards say the truth', () => {
    const [prime, divisible, product, value] = F.rules;
    expect(prime.check.primes).toEqual(Array.from({ length: 29 }, (_, i) => i + 1).filter(primeApart));
    expect(prime.example).toContain('2, 3, 5, 7, 11, 13, 17, 19, 23 et 29');
    const { n, yes, no, sum } = divisible.check;
    expect(yes.every((k) => n % k === 0) && no.every((k) => n % k !== 0)).toBe(true);
    expect(
      String(n)
        .split('')
        .reduce((s, d) => s + Number(d), 0),
    ).toBe(sum);
    expect(product.check.factors.reduce((p, x) => p * x, 1)).toBe(product.check.n);
    expect(product.check.factors.every(primeApart)).toBe(true);
    expect(5 * 6).toBe(30);
    expect(powApart(value.check.x, value.check.e)).toBe(value.check.v);
    expect(powApart(3, 2)).toBe(9);
  });

  it('writes French, and no word of the lesson’s keys (it is played BEFORE the lesson)', () => {
    const texts = [...stringsIn({ rules: F.rules, memo: F.memo, name: F.name }), ...F.mistakes.map((m) => MISTAKES[m])];
    for (let seed = 1; seed <= 60; seed += 1)
      for (const level of [1, 2]) {
        for (const form of F.forms[level]) {
          const q = makeQuestion(rng(seed), ITEM, level, form);
          texts.push(q.prompt, ...(q.bins ?? []).map((b) => b.label), ...(q.cards ?? []).map((c) => c.text));
        }
        for (const mistake of [null, ...F.mistakes]) {
          const e = F.example(rng(seed), level, { mistake });
          texts.push(e.title, ...e.steps);
        }
      }
    for (const t of texts) {
      expect(typographyErrors(t), t).toEqual([]);
      expect(t.toLowerCase(), t).not.toMatch(
        /puissance|tableur|s’arrêt|plus petit nombre premier|facteur premier|décompos/,
      );
    }
  });
});

// ───────────────────────── the two tools of « Trouver le PGCD » (3e.m1.r05, 4e.m1.r08) ─────────────────────────
describe('L’échauffement — the two tools of « Trouver le PGCD de deux nombres »', () => {
  const rng = (seed) => {
    let s = seed;
    return () => {
      s = (s * 16807) % 2147483647;
      return (s - 1) / 2147483646;
    };
  };
  /** Everything computed HERE, never read from the family. */
  const primeApart = (n) => n > 1 && Array.from({ length: n - 2 }, (_, i) => i + 2).every((d) => n % d !== 0);
  const divisorsApart = (n) => Array.from({ length: n }, (_, i) => i + 1).filter((d) => n % d === 0);
  const decompTrue = (text) => {
    const m = text.match(/^\$(\d+) = (\d+(?: \\times \d+)+)\$$/);
    if (!m) return null;
    const fs = m[2].split(' \\times ').map(Number);
    return fs.reduce((p, x) => p * x, 1) === Number(m[1]) && fs.every(primeApart);
  };
  /** « Diviseurs de n : 1, 2 et 4 » → is it the WHOLE list of n's divisors? */
  const listTrue = (text) => {
    const m = text.match(/^Diviseurs de (\d+) : (.+)$/);
    if (!m) return null;
    const list = m[2].split(/, | et /).map(Number);
    return JSON.stringify(list) === JSON.stringify(divisorsApart(Number(m[1])));
  };
  const right = (q) => {
    if (q.gesture === 'sort')
      return Object.fromEntries(q.cards.map((c) => [c.id, (decompTrue(c.text) ?? listTrue(c.text)) ? 'yes' : 'no']));
    const nums = q.tokens.filter((t) => typeof t === 'string' && /^\d+$/.test(t)).map(Number);
    const [n, ...given] = nums;
    const v = Array.from({ length: n }, (_, i) => i + 1).find((x) => given.reduce((p, y) => p * y, x) === n);
    return q.calc ? { v: String(v) } : { q: String(v) };
  };
  const each = (item, fn) => {
    const F = FAMILIES[item];
    for (const level of [1, 2])
      for (const form of F.forms[level])
        for (let seed = 1; seed <= 150; seed += 1)
          fn(level, form, makeQuestion(rng(seed * 7 + level), item, level, form, { first: seed % 5 === 0 }), seed);
  };
  // the words of the PGCD lesson's keys: a warm-up is played BEFORE the lesson
  const KEY_WORDS = /commun|pgcd|plus grand|exposant|puissance|lots? identiques|euclide|algorithme|dernier reste/;

  it('are the two core tools the learning net gives the lesson, in its order, each with its rules and memo', () => {
    const tools = planTools(toolsForLesson('trouver-le-pgcd'), (id) => Boolean(familyFor(id)));
    expect(tools.map((t) => [t.item, t.weight])).toEqual([
      ['3e.m1.r05', 'core'],
      ['4e.m1.r08', 'core'],
    ]);
    for (const item of ['3e.m1.r05', '4e.m1.r08']) {
      const F = FAMILIES[item];
      expect(getItem(item)).toBeTruthy();
      expect(F.item).toBe(item);
      expect(F.memo.length).toBeGreaterThanOrEqual(3);
      expect(F.memo.length).toBeLessThanOrEqual(4);
      expect(F.forms[1][0]).toBe('write'); // the first question of a launch is an easy one to write
      expect(F.forms[2][0]).toBe('sort');
      for (const m of F.mistakes) expect(MISTAKES[m], m).toBeTruthy();
    }
    // the instrument of the decomposition's home lesson; the 4e item has no French lesson, so no instrument
    expect(FAMILIES['3e.m1.r05'].labTool).toBe('factor');
    expect(toolById('factor').lesson).toBe('decomposer-en-facteurs-premiers');
    expect(FAMILIES['4e.m1.r08'].labTool).toBeNull();
  });

  it('every generated question is true: the answer computed apart is graded right, and it can be handed in', () => {
    for (const item of ['3e.m1.r05', '4e.m1.r08'])
      each(item, (level, form, q) => {
        const a = right(q);
        expect(complete(q, a), `${item} ${form}`).toBe(true);
        expect(grade(q, a), `${item} L${level} ${form}: ${JSON.stringify(q).slice(0, 200)}`).toEqual({
          correct: true,
          mistake: null,
        });
        expect(q.prompt).not.toMatch(/undefined|NaN/);
        if (q.gesture === 'sort') {
          expect(q.cards).toHaveLength(3);
          expect(new Set(q.cards.map((c) => c.text)).size).toBe(3);
          expect(q.cards.some((c) => c.bin === 'yes') && q.cards.some((c) => c.bin === 'no')).toBe(true);
          for (const c of q.cards) {
            // products factor after factor, never with an exponent (the launch walk reads them so)
            expect(c.text).not.toContain('^');
            if (c.trap) {
              expect(MISTAKES[c.trap], c.trap).toBeTruthy();
              expect(grade(q, { ...a, [c.id]: 'yes' }).mistake, c.text).toBeTruthy();
            }
          }
        }
        if (q.calc?.op === 'factor') {
          expect(primeApart(Number(a.v))).toBe(true);
          expect(q.calc.n).toBeLessThanOrEqual(level === 1 ? 100 : 300);
        }
      });
  });

  it('the very first question is a near-certain win: 24 = 2 × 2 × 2 × ▢; a wrong partner is named', () => {
    const q = makeQuestion(rng(5), '3e.m1.r05', 1, 'write', { first: true });
    expect(q.tokens.join(' ')).toMatch(/^24 = 2 × 2 × 2 × /);
    const w = makeQuestion(rng(9), '4e.m1.r08', 1, 'write');
    expect(grade(w, { q: String(w.a / w.b + 1) })).toEqual({ correct: false, mistake: 'product-false' });
  });

  it('the worked examples are true', () => {
    for (let seed = 1; seed <= 60; seed += 1)
      for (const level of [1, 2]) {
        const d = FAMILIES['3e.m1.r05'].example(rng(seed), level, { mistake: 'not-all-prime' });
        expect(
          decompTrue(
            d.steps
              .at(-1)
              .replace(/^Donc /, '')
              .replace(/\.$/, ''),
          ),
        ).toBe(true);
        for (const step of d.steps.slice(1, -1)) {
          const m = step.match(/^\$(\d+) = (\d+) \\times (\d+)\$, et (\d+) est premier\.$/);
          expect(Number(m[2]) * Number(m[3])).toBe(Number(m[1]));
          expect(primeApart(Number(m[4]))).toBe(true);
        }
        for (const mistake of [null, ...FAMILIES['4e.m1.r08'].mistakes]) {
          const e = FAMILIES['4e.m1.r08'].example(rng(seed), level, { mistake });
          expect(listTrue(e.steps.at(-1).replace(/\.$/, ''))).toBe(true);
          for (const m of e.steps.join(' ').matchAll(/\$(\d+) = (\d+) \\times (\d+)(?: \+ (\d+))?\$/g))
            expect(Number(m[2]) * Number(m[3]) + Number(m[4] ?? 0)).toBe(Number(m[1]));
        }
      }
    const [pairs, , whole] = FAMILIES['4e.m1.r08'].rules;
    expect(pairs.check.b * pairs.check.q).toBe(pairs.check.a);
    expect(whole.check.b * whole.check.q + whole.check.r).toBe(whole.check.a);
    for (const r of FAMILIES['3e.m1.r05'].rules) {
      expect(r.check.factors.reduce((p, x) => p * x, 1)).toBe(r.check.n);
    }
  });

  it('writes French, and no word of the PGCD lesson’s keys (it is played BEFORE the lesson)', () => {
    for (const item of ['3e.m1.r05', '4e.m1.r08']) {
      const F = FAMILIES[item];
      const texts = [
        ...stringsIn({ rules: F.rules, memo: F.memo, name: F.name }),
        ...F.mistakes.map((m) => MISTAKES[m]),
      ];
      for (let seed = 1; seed <= 40; seed += 1)
        for (const level of [1, 2]) {
          for (const form of F.forms[level]) {
            const q = makeQuestion(rng(seed), item, level, form);
            texts.push(q.prompt, ...(q.bins ?? []).map((b) => b.label), ...(q.cards ?? []).map((c) => c.text));
          }
          for (const mistake of [null, ...F.mistakes]) {
            const e = F.example(rng(seed), level, { mistake });
            texts.push(e.title, ...e.steps);
          }
        }
      for (const t of texts) {
        expect(typographyErrors(t), t).toEqual([]);
        expect(t.toLowerCase(), t).not.toMatch(KEY_WORDS);
      }
    }
  });
});

describe('L’échauffement — « Une parallèle dans un triangle » (4e.m4.r04), the tool of « Thalès dans le papillon »', () => {
  const ITEM = '4e.m4.r04';
  const F = FAMILIES[ITEM];
  const rng = (seed) => {
    let s = seed;
    return () => {
      s = (s * 16807) % 2147483647;
      return (s - 1) / 2147483646;
    };
  };
  /** Everything computed HERE, never read from the family: the length found by trying every whole number. */
  const fourthApart = (c) => {
    for (let v = 1; v <= 999; v += 1) if (c.a * v === c.b * c.c) return v;
    return NaN;
  };
  /** « AC » or « MN » of a triangle cut by a parallel (AM/AB = AN/AC = MN/BC), by trying every whole number. */
  const triApart = (T, ask) => {
    for (let v = 1; v <= 999; v += 1) if (ask === 'AC' ? T.AM * v === T.AB * T.AN : T.AB * v === T.AM * T.BC) return v;
    return NaN;
  };
  const right = (q) => {
    if (q.gesture === 'sort')
      return Object.fromEntries(
        q.cards.map((c) => {
          const m = c.text.match(/^\$(AC|MN) = (\d+)\$$/);
          return [c.id, triApart(q.tri, m[1]) === Number(m[2]) ? 'yes' : 'no'];
        }),
      );
    return { v: String(fourthApart(q.calc)) };
  };
  /**
   * The figures of the lesson's world (its story's numbers and practice figures), of its board, of its memo's extension
   * and of its class test: two of their whole numbers from 10 up never stand together in a question of the kit.
   */
  const groups = [];
  const walk = (o) => {
    if (!o || typeof o !== 'object') return;
    const nums = Object.values(o)
      .filter((v) => typeof v === 'string' && /^\d+$/.test(v))
      .map(Number)
      .filter((x) => x >= 10);
    if (nums.length >= 2) groups.push(nums);
    Object.values(o).forEach(walk);
  };
  // a butterfly's lengths across the vertex and a nested figure's pieces stand on the same figure as its lengths
  const plus = (a, b) => String(Number(a.replace(',', '.')) + Number(b.replace(',', '.'))).replace('.', ',');
  const minus = (a, b) => String(Number(a.replace(',', '.')) - Number(b.replace(',', '.'))).replace('.', ',');
  // the maps of its story (the park of « La course d'orientation »), each a figure the world draws, its lengths as text
  const S = BUTTERFLY_STORY;
  const maps = [
    S.HOOK,
    S.KIOSK,
    ...S.BENCH_I,
    S.BALISES,
    S.HAZEL,
    S.COPY_1,
    S.OAK,
    S.TAPE,
    S.ELBOW,
    S.COPY_2,
    S.WELL,
    S.POST,
    ...S.WELL_PREDICT,
    S.WOOD,
    S.COPY_3,
  ];
  walk(JSON.parse(JSON.stringify(maps), (k, v) => (k === 'bend' ? undefined : typeof v === 'number' ? String(v) : v)));
  walk(BUTTERFLY_FIGURES.butterfly.map((f) => ({ ...f, VMB: plus(f.VM, f.VB), VNC: plus(f.VN, f.VC) })));
  walk(BUTTERFLY_FIGURES.nested.map((f) => ({ ...f, MB: minus(f.VB, f.VM), NC: minus(f.VC, f.VN) })));
  walk(Object.fromEntries(Object.entries(BUTTERFLY_BOARD).map(([k, b]) => [k, { ...b, ...BUTTERFLY_FACTS[k] }])));
  walk(BUTTERFLY_MEMO.extendCheck);
  for (const q of [...BUTTERFLY_TEST.start, ...(BUTTERFLY_TEST.end ?? []), ...(BUTTERFLY_TEST.pool ?? [])]) {
    const nums = [...JSON.stringify({ ...q, check: undefined }).matchAll(/(?<![\d,{}])\d+(?![\d,{}])/g)]
      .map((m) => Number(m[0]))
      .filter((x) => x >= 10);
    if (new Set(nums).size >= 2) groups.push([...new Set(nums)]);
  }
  const together = (xs) => {
    const big = [...new Set(xs.filter((x) => x >= 10))];
    return groups.find((g) => big.filter((x) => g.includes(x)).length >= 2) ?? null;
  };

  it('is the core tool the learning net gives the lesson, an item of the net, with its rules, its memo and no instrument', () => {
    const links = toolsForLesson('thales-configuration-papillon');
    expect(links.map((l) => [l.id, l.weight])).toEqual([
      ['4e.m2.r09', 'core'],
      ['4e.m4.r04', 'core'],
      ['5e.m4.r03', 'support'],
    ]);
    // a family per core tool, in the net's order (the figure enlarged first); the half-turn of 5e shows its turn in the world
    const tools = planTools(links, (id) => Boolean(familyFor(id)));
    expect(tools.map((t) => [t.item, t.weight])).toEqual([
      ['4e.m2.r09', 'core'],
      [ITEM, 'core'],
    ]);
    expect(familyFor('5e.m4.r03')).toBeNull();
    expect(getItem(ITEM)).toBeTruthy();
    expect(F.item).toBe(ITEM);
    expect(F.memo.length).toBeGreaterThanOrEqual(3);
    expect(F.memo.length).toBeLessThanOrEqual(4);
    expect(F.forms[2][0]).toBe('sort');
    for (const m of F.mistakes) expect(MISTAKES[m], m).toBeTruthy();
    // its 4e lesson is not built: no instrument of it in « Mon labo » (the rope is the 3e lesson's own)
    expect(F.labTool).toBeNull();
    expect(groups.length).toBeGreaterThanOrEqual(15);
  });

  it('every length is computed apart, whole, its slips named, and no pair of the lesson’s figures is shown', () => {
    const seen = new Set();
    const asked = new Set();
    for (let seed = 1; seed <= 300; seed += 1) {
      for (const [level, form] of [
        [1, 'fourth'],
        [1, 'triangle'],
        [2, 'side'],
      ]) {
        const w = makeQuestion(rng(seed * 104729 + level), ITEM, level, form, { first: seed % 5 === 0 });
        const c = w.calc;
        expect(c.op).toBe('fourth');
        const v = fourthApart(c);
        expect(Number.isInteger(v) && v > 0, JSON.stringify(c)).toBe(true); // a whole length: the keypad has no comma
        expect(String(v).length).toBeLessThanOrEqual(3);
        expect(slotsOf(w.tokens).map((t) => t.slot)).toEqual(['v']);
        expect(complete(w, { v: String(v) })).toBe(true);
        expect(grade(w, { v: String(v) })).toEqual({ correct: true, mistake: null });
        // the difference added instead of a product, and a fraction turned upside down, are named
        const add = c.c + (c.b - c.a);
        if (add !== v && add > 0)
          expect(grade(w, { v: String(add) })).toEqual({ correct: false, mistake: 'add-not-times' });
        if ((c.a * c.c) % c.b === 0 && (c.a * c.c) / c.b !== v && (c.a * c.c) / c.b !== add)
          expect(grade(w, { v: String((c.a * c.c) / c.b) })).toEqual({ correct: false, mistake: 'ratio-flipped' });
        expect(grade(w, { v: String(v + 1) }).correct).toBe(false);
        expect(together([c.a, c.b, c.c, v]), JSON.stringify(c)).toBe(null);
        if (form === 'fourth') {
          expect(w.tokens[0]).toEqual({ frac: [String(c.a), String(c.b)] });
          expect(w.prompt).not.toMatch(/\$/);
          if (seed % 5 === 0) expect(c.b).toBeLessThanOrEqual(8); // the very first question: a near-certain win
        } else {
          asked.add(w.tokens[0]);
          expect(w.tokens.at(-1)).toBe('cm'); // a length typed with its printed unit
          expect(w.prompt).toContain('\\parallel'); // the parallel is given, never to be guessed
          if (level === 1) expect(Math.max(c.b, v)).toBeLessThanOrEqual(30);
        }
      }
      // the sort: three claims about ONE triangle, each judged here from the triangle of the question
      const s = makeQuestion(rng(seed * 7919 + 2), ITEM, 2, 'sort');
      expect(s.cards).toHaveLength(3);
      expect(new Set(s.cards.map((k) => k.text)).size).toBe(3);
      expect(s.cards.some((k) => k.bin === 'yes') && s.cards.some((k) => k.bin === 'no')).toBe(true);
      expect(together([...Object.values(s.tri), ...s.cards.map((k) => k.v)]), JSON.stringify(s.tri)).toBe(null);
      expect(Math.max(s.tri.AB, s.tri.AC, s.tri.BC)).toBeGreaterThanOrEqual(13);
      const a = right(s);
      expect(complete(s, a)).toBe(true);
      expect(grade(s, a)).toEqual({ correct: true, mistake: null });
      for (const k of s.cards) {
        expect(k.bin, k.text).toBe(a[k.id]);
        if (k.bin === 'yes') expect(k.trap).toBe(null);
        else {
          expect(MISTAKES[k.trap], k.text).toBeTruthy();
          expect(grade(s, { ...a, [k.id]: 'yes' })).toEqual({ correct: false, mistake: k.trap });
          seen.add(k.trap);
        }
      }
    }
    expect([...seen].sort()).toEqual(['add-not-times', 'ratio-flipped']);
    expect([...asked].sort()).toEqual(['AC', 'MN']);
  });

  it('the worked examples, the rules and the memo are true', () => {
    // every equality with numbers only is TRUE
    const value = (t) =>
      // eslint-disable-next-line no-new-func
      Function(
        `return ${t
          .replace(/\\frac\{([^{}]+)\}\{([^{}]+)\}/g, '(($1)/($2))')
          .replace(/\\times/g, '*')
          .replace(/\\div/g, '/')};`,
      )();
    let checked = 0;
    const checkTexts = (texts) => {
      for (const t of texts)
        for (const [, f] of t.matchAll(/\$([^$]+)\$/g)) {
          if (!f.includes('=') || /[A-Za-z]/.test(f.replace(/\\(frac|times|div)/g, ''))) continue;
          const sides = f.split('=').map(value);
          for (const x of sides) expect(Math.abs(x - sides[0]) < 1e-9, f).toBe(true);
          checked += 1;
        }
    };
    for (let seed = 1; seed <= 80; seed += 1)
      for (const level of [1, 2])
        for (const mistake of [null, ...F.mistakes]) {
          const e = F.example(rng(seed), level, { mistake });
          expect(e.steps.length).toBeGreaterThanOrEqual(4);
          checkTexts(e.steps);
          expect(`${e.title} ${e.steps.join(' ')}`).not.toMatch(/undefined|NaN/);
          // the cross product and the last step: the length, computed apart from the two fractions of step 2
          const [, am, ab, an] = e.steps[1].match(/\\frac\{(\d+)\}\{(\d+)\} = \\frac\{(\d+)\}\{AC\}/).map(Number);
          const ac = triApart({ AM: am, AB: ab, AN: an }, 'AC');
          expect(e.steps[2]).toContain(`$${am} \\times AC = ${ab} \\times ${an} = ${ab * an}$`);
          expect(e.steps.at(-1)).toContain(`$AC = ${ab * an} \\div ${am} = ${ac}$`);
          if (mistake === 'add-not-times') {
            const [, d, sum] = e.steps[0].match(/différence \$(\d+)\$.*donnerait \$(\d+)\$/).map(Number);
            expect(d).toBe(ab - am);
            expect(sum).toBe(an + d);
            expect(sum).not.toBe(ac);
          }
          checked += 1;
        }
    checkTexts([...F.rules.flatMap((r) => [r.text, r.example]), ...F.memo]);
    expect(checked).toBeGreaterThanOrEqual(480);
    for (const r of F.rules) {
      // « m / w = t / v »: the part over the whole, a part over its unknown whole
      expect(r.check.m * r.check.v).toBe(r.check.w * r.check.t);
      expect(r.example).toContain(`= ${r.check.v}$`);
    }
  });

  it('writes French, and no word of the lesson’s keys, of the theorem’s name or of its world (it is played BEFORE the lesson)', () => {
    const texts = [...stringsIn({ rules: F.rules, memo: F.memo, name: F.name }), ...F.mistakes.map((m) => MISTAKES[m])];
    for (let seed = 1; seed <= 40; seed += 1)
      for (const level of [1, 2]) {
        for (const form of F.forms[level]) {
          const q = makeQuestion(rng(seed * 31 + level), ITEM, level, form);
          texts.push(q.prompt, ...(q.bins ?? []).map((b) => b.label), ...(q.cards ?? []).map((c) => c.text));
        }
        for (const mistake of [null, ...F.mistakes]) {
          const e = F.example(rng(seed), level, { mistake });
          texts.push(e.title, ...e.steps);
        }
      }
    for (const t of texts) {
      expect(typographyErrors(t), t).toEqual([]);
      expect(agreementErrors(t), t).toEqual([]);
      expect(t.toLowerCase(), t).not.toMatch(
        /thalès|papillon|demi-tour|sommet|autre côté|traverse|sécante|symétri|faux|nil\b|pyramide|felouque|corde|passeur/,
      );
    }
    expect(['🦋', '📏']).not.toContain(F.icon);
  });

  describe('« Agrandir et réduire une figure » (4e.m2.r09), the other core tool of the butterfly', () => {
    const R = FAMILIES['4e.m2.r09'];
    /** Is « a/b = c/d » true? Computed here from the card's text. */
    const eqTrue = (t) => {
      const m = t.match(/^\$\\frac\{(\d+)\}\{(\d+)\} = \\frac\{(\d+)\}\{(\d+)\}\$$/);
      expect(m, t).toBeTruthy();
      const [a, b, c, d] = m.slice(1).map(Number);
      return a * d === b * c;
    };

    it('is an item of the net, with its rules, its memo, its two named slips and no instrument', () => {
      expect(getItem('4e.m2.r09')).toBeTruthy();
      expect(R.item).toBe('4e.m2.r09');
      expect(R.memo.length).toBeGreaterThanOrEqual(3);
      expect(R.memo.length).toBeLessThanOrEqual(4);
      expect(R.forms[2][0]).toBe('sort');
      for (const m of R.mistakes) expect(MISTAKES[m], m).toBeTruthy();
      expect(R.labTool).toBeNull();
      expect(R.icon).not.toBe(F.icon);
      expect(R.name).not.toBe(F.name);
    });

    it('every length is computed apart, whole, under 100, its slips named, and no pair of the lesson’s figures is shown', () => {
      const seen = new Set();
      const forms = new Set();
      for (let seed = 1; seed <= 300; seed += 1) {
        for (const [level, form] of [
          [1, 'enlarge'],
          [1, 'map'],
          [2, 'reduce'],
        ]) {
          const w = makeQuestion(rng(seed * 104723 + level), '4e.m2.r09', level, form, { first: seed % 5 === 0 });
          forms.add(form);
          const c = w.calc;
          expect(c.op).toBe('fourth');
          const v = fourthApart(c);
          expect(Number.isInteger(v) && v > 0 && v < 100, JSON.stringify(c)).toBe(true);
          expect(w.tokens[0]).toEqual({ frac: [String(c.a), String(c.b)] });
          expect(w.tokens[2].frac[0]).toBe(String(c.c));
          expect(slotsOf(w.tokens).map((t) => t.slot)).toEqual(['v']);
          expect(grade(w, { v: String(v) })).toEqual({ correct: true, mistake: null });
          const add = c.c + (c.b - c.a);
          if (add !== v && add > 0)
            expect(grade(w, { v: String(add) })).toEqual({ correct: false, mistake: 'add-not-times' });
          if ((c.a * c.c) % c.b === 0 && (c.a * c.c) / c.b !== v && (c.a * c.c) / c.b !== add)
            expect(grade(w, { v: String((c.a * c.c) / c.b) })).toEqual({ correct: false, mistake: 'ratio-flipped' });
          expect(grade(w, { v: String(v + 1) }).correct).toBe(false);
          expect(together([c.a, c.b, c.c, v]), JSON.stringify(c)).toBe(null);
          // the sentence gives the three lengths of the equality, never the answer
          for (const x of [c.a, c.b, c.c]) expect(w.prompt).toContain(`$${x}$`);
          expect(level === 2 ? v < c.c : v > c.c, JSON.stringify(c)).toBe(true); // reduced, enlarged
          if (seed % 5 === 0 && level === 1) expect(Math.max(c.b, v)).toBeLessThanOrEqual(8); // the very first: a near-certain win
        }
        const s = makeQuestion(rng(seed * 7907 + 2), '4e.m2.r09', 2, 'sort');
        expect(s.cards).toHaveLength(3);
        expect(new Set(s.cards.map((k) => k.text)).size).toBe(3);
        expect(s.cards.some((k) => k.bin === 'yes') && s.cards.some((k) => k.bin === 'no')).toBe(true);
        const shown = s.cards.flatMap((k) => k.text.match(/\d+/g).map(Number));
        expect(Math.max(...shown)).toBeLessThan(100);
        expect(together([...Object.values(s.rect), ...shown]), JSON.stringify(s.rect)).toBe(null);
        const a = Object.fromEntries(s.cards.map((k) => [k.id, eqTrue(k.text) ? 'yes' : 'no']));
        expect(grade(s, a)).toEqual({ correct: true, mistake: null });
        for (const k of s.cards) {
          expect(k.bin, k.text).toBe(a[k.id]);
          if (k.bin === 'no') {
            expect(grade(s, { ...a, [k.id]: 'yes' })).toEqual({ correct: false, mistake: k.trap });
            seen.add(k.trap);
          }
        }
      }
      expect([...seen].sort()).toEqual(['add-not-times', 'ratio-flipped']);
      expect([...forms].sort()).toEqual(['enlarge', 'map', 'reduce']);
    });

    it('the worked examples, the rules and the memo are true, French, and say no word of the lesson', () => {
      const texts = [
        ...stringsIn({ rules: R.rules, memo: R.memo, name: R.name }),
        ...R.mistakes.map((m) => MISTAKES[m]),
      ];
      for (let seed = 1; seed <= 60; seed += 1)
        for (const level of [1, 2]) {
          for (const form of R.forms[level]) {
            const q = makeQuestion(rng(seed * 37 + level), '4e.m2.r09', level, form);
            texts.push(q.prompt, ...(q.bins ?? []).map((b) => b.label), ...(q.cards ?? []).map((c) => c.text));
          }
          for (const mistake of [null, ...R.mistakes]) {
            const e = R.example(rng(seed), level, { mistake });
            expect(e.steps.length).toBeGreaterThanOrEqual(4);
            const [, a, b, c] = e.steps[1].match(/\\frac\{(\d+)\}\{(\d+)\} = \\frac\{(\d+)\}\{x\}/).map(Number);
            const x = fourthApart({ a, b, c });
            expect(e.steps[2]).toContain(`$${a} \\times x = ${b} \\times ${c} = ${b * c}$`);
            expect(e.steps.at(-1)).toContain(`$x = ${b * c} \\div ${a} = ${x}$`);
            if (mistake === 'add-not-times') expect(e.steps[0]).toContain(`donnerait $${c + (b - a)}$`);
            texts.push(e.title, ...e.steps);
          }
        }
      for (const r of R.rules) {
        expect(r.check.m * r.check.v).toBe(r.check.w * r.check.t);
        expect(r.example).toContain(`= ${r.check.v}`);
      }
      for (const t of texts) {
        expect(typographyErrors(t), t).toEqual([]);
        expect(agreementErrors(t), t).toEqual([]);
        expect(t, t).not.toMatch(/undefined|NaN|\$-|-\d/);
        expect(t.toLowerCase(), t).not.toMatch(
          /thalès|papillon|demi-tour|sommet|autre côté|traverse|sécante|symétri|faux|nil\b|pyramide|felouque|corde|passeur|triangle|parallèle/,
        );
      }
    });
  });
});

describe('L’échauffement — « Les fractions égales » (4e.m1.r07), the tool of « Rendre une fraction irréductible »', () => {
  const ITEM = '4e.m1.r07';
  const F = FAMILIES[ITEM];
  const rng = (seed) => {
    let s = seed;
    return () => {
      s = (s * 16807) % 2147483647;
      return (s - 1) / 2147483646;
    };
  };
  /** « \frac{a}{b} = \frac{c}{d} » → [a, b, c, d], read from the written card (never from the generator's fields). */
  const readEq = (text) => text.match(/\d+/g).map(Number);
  /** The fractions n/d (n < d, d ≤ 180) the lesson writes: its bank, its class test, its board and its memo, read from disk. */
  const LESSON_DIR = '../../college/3e/nombres_calculs/multiples-et-diviseurs/fraction-irreductible';
  const written = (() => {
    const out = new Set();
    const scan = (t) => {
      for (const m of t
        .replace(/\\\\,|\u202f|\u00a0/g, '')
        .matchAll(/\\\\[dt]?frac\{\s*(\d+)\s*\}\{\s*(\d+)\s*\}|(?<![0-9])(\d+)\s*\/\s*(\d+)(?![0-9])/g)) {
        const [n, d] = [Number(m[1] ?? m[3]), Number(m[2] ?? m[4])];
        if (n < d && d <= 180) out.add(`${n}/${d}`);
      }
    };
    const bank = new URL('../../../../../../content/practice/3e/fraction-irreductible/', import.meta.url);
    for (const level of readdirSync(bank))
      for (const f of readdirSync(new URL(`${level}/`, bank)))
        scan(readFileSync(new URL(`${level}/${f}`, bank), 'utf8'));
    scan(
      readFileSync(
        new URL('../../../../../../content/class-tests/3e/fraction-irreductible.json', import.meta.url),
        'utf8',
      ),
    );
    for (const f of ['script.js', 'memo.js'])
      scan(readFileSync(new URL(`${LESSON_DIR}/board/${f}`, import.meta.url), 'utf8'));
    return out;
  })();
  /** The answer, computed apart: a write is the missing term, a sort sends each equality where a cross product says. */
  const right = (q) => {
    if (q.gesture === 'sort')
      return Object.fromEntries(
        q.cards.map((c) => {
          const [n, d, x, y] = readEq(c.text);
          return [c.id, n * y === d * x ? 'yes' : 'no'];
        }),
      );
    const [n, d, m] = [q.calc.n, q.calc.d, q.calc.m];
    return { v: String(q.calc.side === 'bottom' ? (d * m) / n : (n * m) / d) };
  };
  const each = (fn) => {
    for (const level of [1, 2])
      for (const form of F.forms[level])
        for (let seed = 1; seed <= 150; seed += 1)
          fn(level, form, makeQuestion(rng(seed * 7 + level), ITEM, level, form, { first: seed % 5 === 0 }), seed);
  };
  // the words of the lesson's keys: a warm-up is played BEFORE the lesson
  const KEY_WORDS = /irréductible|simplifi|pgcd|commun|facteur|plus grand|barr|une seule étape/;

  it('is the second core tool the learning net gives the lesson, after the decomposition, with its rules and memo', () => {
    const tools = planTools(toolsForLesson('fraction-irreductible'), (id) => Boolean(familyFor(id)));
    expect(tools.map((t) => [t.item, t.weight])).toEqual([
      ['3e.m1.r05', 'core'],
      ['4e.m1.r07', 'core'],
    ]);
    expect(getItem(ITEM)).toBeTruthy();
    expect(F.item).toBe(ITEM);
    expect(F.memo.length).toBeGreaterThanOrEqual(3);
    expect(F.memo.length).toBeLessThanOrEqual(4);
    expect(F.forms[1][0]).toBe('write'); // the first question of a launch is an easy one to write
    expect(F.forms[2][0]).toBe('sort');
    expect(F.labTool).toBeNull(); // no instrument of an earlier lesson of the unit
    for (const m of F.mistakes) expect(MISTAKES[m], m).toBeTruthy();
  });

  it('every generated question is true: the answer computed apart is graded right and can be handed in', () => {
    each((level, form, q) => {
      const a = right(q);
      expect(complete(q, a), `${form}`).toBe(true);
      expect(grade(q, a), `L${level} ${form}: ${JSON.stringify(q).slice(0, 200)}`).toEqual({
        correct: true,
        mistake: null,
      });
      if (q.gesture === 'sort') {
        expect(q.cards).toHaveLength(3);
        expect(new Set(q.cards.map((c) => c.text)).size).toBe(3);
        expect(q.cards.some((c) => c.bin === 'yes') && q.cards.some((c) => c.bin === 'no')).toBe(true);
        for (const c of q.cards) {
          expect(c.bin, c.text).toBe(right(q)[c.id]);
          if (c.trap) {
            expect(MISTAKES[c.trap], c.trap).toBeTruthy();
            expect(grade(q, { ...a, [c.id]: 'yes' }).mistake, c.text).toBeTruthy();
          }
        }
      }
    });
  });

  it('names the two slips, and the very first question of a launch is a near-certain win with a small denominator', () => {
    const q = makeQuestion(rng(3), ITEM, 1, 'write', { first: true });
    const v = Number(right(q).v);
    const given = q.calc.side === 'bottom' ? q.calc.d : q.calc.n;
    const other = q.calc.side === 'bottom' ? q.calc.n : q.calc.d;
    expect(grade(q, { v: String(given - (other - q.calc.m)) }).mistake).toBe('subtract-not-divide');
    expect(grade(q, { v: String(given) }).mistake).toBe('one-term-only');
    expect(v).toBeLessThan(given);
    expect(q.calc.d).toBeLessThanOrEqual(10);
  });

  it('its fractions are none the lesson writes (bank, class test, board, memo), and its examples are true', () => {
    expect(written.size).toBeGreaterThan(100);
    each((level, form, q) => {
      if (q.gesture === 'sort')
        for (const c of q.cards) expect(written.has(`${readEq(c.text)[0]}/${readEq(c.text)[1]}`), c.text).toBe(false);
      else expect(written.has(`${q.calc.n}/${q.calc.d}`), `${q.calc.n}/${q.calc.d}`).toBe(false);
    });
    for (let seed = 1; seed <= 60; seed += 1)
      for (const level of [1, 2])
        for (const mistake of [null, ...F.mistakes]) {
          const e = F.example(rng(seed), level, { mistake });
          const [k, n, d, n2, k2, p, d2, k3, q] = e.steps[1].match(/\d+/g).map(Number);
          expect([n2, d2, k2, k3]).toEqual([n, d, k, k]);
          expect(k * p).toBe(n);
          expect(k * q).toBe(d);
          expect(e.steps.at(-1)).toContain(`\\frac{${p}}{${q}}`);
        }
    const [equal, divide] = F.rules;
    expect(equal.check.b * equal.check.q + equal.check.r).toBe(equal.check.a);
    expect(divide.check.b * divide.check.q + divide.check.r).toBe(divide.check.a);
    expect(9 / 3).toBe(3);
    expect(15 / 3).toBe(5);
    expect((3 * 7) / (5 * 7)).toBe(3 / 5);
    expect(20 / 4 / (28 / 4)).toBe(5 / 7);
    expect(20 - 15).toBe(5);
    expect(28 - 15).toBe(13);
  });

  it('writes French, and no word of the lesson’s keys (it is played BEFORE the lesson)', () => {
    const texts = [...stringsIn({ rules: F.rules, memo: F.memo, name: F.name }), ...F.mistakes.map((m) => MISTAKES[m])];
    for (let seed = 1; seed <= 40; seed += 1)
      for (const level of [1, 2]) {
        for (const form of F.forms[level]) {
          const q = makeQuestion(rng(seed), ITEM, level, form);
          texts.push(q.prompt, ...(q.bins ?? []).map((b) => b.label));
        }
        for (const mistake of [null, ...F.mistakes]) {
          const e = F.example(rng(seed), level, { mistake });
          texts.push(e.title, ...e.steps);
        }
      }
    for (const t of texts) {
      expect(typographyErrors(t), t).toEqual([]);
      expect(agreementErrors(t), t).toEqual([]);
      expect(t.toLowerCase(), t).not.toMatch(KEY_WORDS);
    }
  });
});

describe('L’échauffement — « La quatrième proportionnelle » (4e.m2.r07), the third tool of « Reconnaître des triangles semblables »', () => {
  const ITEM = '4e.m2.r07';
  const F = FAMILIES[ITEM];
  const rng = (seed) => {
    let s = seed;
    return () => {
      s = (s * 16807) % 2147483647;
      return (s - 1) / 2147483646;
    };
  };
  /** Everything computed HERE, never read from the family: the fourth proportional found by trying every whole number. */
  const fourthApart = (c) => {
    for (let v = 1; v <= 999; v += 1) if (c.a * v === c.b * c.c) return v;
    return NaN;
  };
  /** Does a sort card tell the table `t` truly? « c litres en x minutes » or, read the other way, « x minutes pour c litres ». */
  const cardTrue = (t, card) => {
    const [x, y] = card.text.match(/\d+/g).map(Number);
    return card.text.includes(' pour ') ? x * t.a === y * t.b : x * t.b === y * t.a;
  };
  const right = (q) => {
    if (q.gesture === 'sort')
      return Object.fromEntries(q.cards.map((c) => [c.id, cardTrue(q.table, c) ? 'yes' : 'no']));
    return { v: String(fourthApart(q.calc)) };
  };
  const each = (fn) => {
    for (const level of [1, 2])
      for (const form of F.forms[level])
        for (let seed = 1; seed <= 200; seed += 1)
          fn(level, form, makeQuestion(rng(seed * 7 + level), ITEM, level, form, { first: seed % 5 === 0 }), seed);
  };
  // the words of the lesson's keys and of its figures: a warm-up is played BEFORE the lesson
  const KEY_WORDS = /triangle|angle|semblable|homologue|parallèle|thalès|papillon|côté|forme|figure|sommet|gabarit/;

  it('is a core tool the learning net gives the lesson, an item of the net, with its rules, its memo, its named slips and no instrument', () => {
    const links = toolsForLesson('triangles-semblables');
    expect(links.map((l) => [l.id, l.weight]).filter(([, w]) => w === 'core')).toEqual(
      expect.arrayContaining([
        [ITEM, 'core'],
        ['4e.m2.r09', 'core'],
      ]),
    );
    // a family per core tool, in the net's order
    const tools = planTools(links, (id) => Boolean(familyFor(id)));
    expect(tools.map((t) => t.item)).toEqual(expect.arrayContaining([ITEM, '4e.m2.r09']));
    expect(getItem(ITEM)).toBeTruthy();
    expect(F.item).toBe(ITEM);
    expect(F.memo.length).toBeGreaterThanOrEqual(3);
    expect(F.memo.length).toBeLessThanOrEqual(4);
    expect(F.forms[2][0]).toBe('sort');
    for (const m of F.mistakes) expect(MISTAKES[m], m).toBeTruthy();
    expect(F.labTool).toBeNull();
    for (const other of Object.values(FAMILIES).filter((f) => f !== F)) {
      expect(F.icon).not.toBe(other.icon);
      expect(F.name).not.toBe(other.name);
    }
  });

  it('every question is true: the answer computed apart is graded right, its slips are named, the very first is a near-certain win', () => {
    const seen = new Set();
    const forms = new Set();
    each((level, form, q, seed) => {
      forms.add(`${level}:${form}`);
      const a = right(q);
      expect(complete(q, a), form).toBe(true);
      expect(grade(q, a), `${form} ${JSON.stringify(q.table)}`).toEqual({ correct: true, mistake: null });
      if (q.gesture === 'write') {
        const c = q.calc;
        expect(c.op).toBe('fourth');
        const v = fourthApart(c);
        expect(Number.isInteger(v) && v > 0 && v < 100, JSON.stringify(c)).toBe(true);
        expect(slotsOf(q.tokens).map((t) => t.slot)).toEqual(['v']);
        // the sentence gives the three numbers of the table, never the answer
        for (const x of [c.a, c.b, c.c]) expect(q.prompt).toContain(`$${x}$`);
        const add = c.c + (c.b - c.a);
        if (add !== v && add > 0) {
          expect(grade(q, { v: String(add) })).toEqual({ correct: false, mistake: 'add-not-times' });
          seen.add('add-not-times');
        }
        if ((c.a * c.c) % c.b === 0 && (c.a * c.c) / c.b !== v && (c.a * c.c) / c.b !== add) {
          expect(grade(q, { v: String((c.a * c.c) / c.b) })).toEqual({ correct: false, mistake: 'ratio-flipped' });
          seen.add('ratio-flipped');
        }
        expect(grade(q, { v: String(v + 1) }).correct).toBe(false);
        if (seed % 5 === 0 && level === 1) expect(Math.max(c.a, c.b, c.c, v), 'the very first').toBeLessThanOrEqual(9);
        if (level === 2) expect(v < c.c, 'a reduced table').toBe(true);
      } else {
        expect(q.cards).toHaveLength(3);
        expect(new Set(q.cards.map((k) => k.text)).size).toBe(3);
        expect(q.cards.some((k) => k.bin === 'yes') && q.cards.some((k) => k.bin === 'no')).toBe(true);
        for (const k of q.cards) {
          expect(k.bin, k.text).toBe(a[k.id]);
          if (k.bin === 'no') {
            expect(grade(q, { ...a, [k.id]: 'yes' })).toEqual({ correct: false, mistake: k.trap });
            seen.add(k.trap);
          }
        }
      }
    });
    expect([...seen].sort()).toEqual(['add-not-times', 'ratio-flipped']);
    expect([...forms].sort()).toEqual(['1:price', '1:recipe', '2:sort', '2:tap']);
  });

  it('its pool shows no pair of numbers that a French bank, a story, a class test or the lesson’s own figures write together', () => {
    const PRACTICE = new URL('../../../../../../content/practice/3e/', import.meta.url);
    const banks = readdirSync(PRACTICE).map((id) => readBank(id));
    const stories = storiesOf({ exceptId: 'triangles-semblables' });
    const clearOf = (nums) => banks.every((b) => collisions(b, nums, { stories }).clear);
    // the class tests of the unit, item by item, and the figures of the lesson: the numbers a screen shows together
    const groups = [];
    const CT = new URL('../../../../../../content/class-tests/3e/', import.meta.url);
    for (const f of readdirSync(CT)) {
      const t = JSON.parse(readFileSync(new URL(f, CT), 'utf8'));
      for (const q of [...(t.start ?? []), ...(t.end ?? []), ...(t.pool ?? [])]) {
        const nums = [
          ...JSON.stringify({ text: q.text, options: q.options })
            .replace(/\{,\}/g, ',')
            .matchAll(/(?<![\d,])\d{2,3}(?![\d,])/g),
        ].map((m) => Number(m[0]));
        if (new Set(nums).size >= 2) groups.push([...new Set(nums)]);
      }
    }
    const whole = (o) => Object.values(o).filter((v) => typeof v === 'string' && /^\d+$/.test(v) && Number(v) >= 10);
    for (const b of Object.values(SIMILAR_BOARD)) groups.push(whole(b).map(Number));
    for (const f of Object.values(SIMILAR_FACTS)) groups.push(whole(f).map(Number));
    for (const m of Object.values(SIMILAR_MEMO_FACTS)) groups.push(whole(m).map(Number));
    // the world's own numbers (UNIT_3E_THALES_DESIGN.md « Lesson 1 »): docks, forges, mission
    groups.push(
      [10, 20, 99, 55, 90],
      [27, 41, 112],
      [27, 55, 98, 112],
      [140, 225],
      [12, 15, 18, 22, 27],
      [72, 52, 104, 115],
    );
    const pairs = new Set(
      groups.flatMap((g) => g.flatMap((x, i) => g.slice(i + 1).map((y) => (x < y ? `${x};${y}` : `${y};${x}`)))),
    );
    const worldSingles = [10, 12, 15, 18, 20, 22, 27, 41, 52, 55, 72, 90, 98, 99, 104, 112, 115, 140, 146, 225];
    expect(groups.length).toBeGreaterThanOrEqual(20);
    const tables = [...FOURTH_POOL_LEVELS()];
    for (const [a, b, c, v] of tables) {
      // every number a question or a sort card of the table can show
      const add = c + (b - a);
      const flip = (a * c) % b === 0 ? (a * c) / b : null;
      const shown = [...new Set([a, b, c, v, add, flip].filter((x) => x != null && x >= 10))];
      for (const x of shown)
        expect(worldSingles, `${a} ${b} ${c} ${v}: ${x} is a number of the world`).not.toContain(x);
      for (let i = 0; i < shown.length; i += 1) {
        expect(clearOf([shown[i]]), `${shown[i]}`).toBe(true);
        for (let j = i + 1; j < shown.length; j += 1) {
          const key = shown[i] < shown[j] ? `${shown[i]};${shown[j]}` : `${shown[j]};${shown[i]}`;
          expect(pairs.has(key), `${a} ${b} ${c} ${v}: ${key} stands in a class test or a figure of the lesson`).toBe(
            false,
          );
          expect(clearOf([shown[i], shown[j]]), `${a} ${b} ${c} ${v}: ${key} stands in a bank or a story`).toBe(true);
        }
      }
    }
    // every table is a table: a / b = c / v
    for (const [a, b, c, v] of tables) expect(a * v).toBe(b * c);
  });

  /** Every table the pool can draw, read through the family itself (never a copy of the pool). */
  function* FOURTH_POOL_LEVELS() {
    const seenTables = new Set();
    for (const [level, form, first] of [
      [1, 'recipe', true],
      [1, 'recipe', false],
      [1, 'price', false],
      [2, 'tap', false],
      [2, 'sort', false],
    ])
      for (let seed = 1; seed <= 400; seed += 1) {
        const q = makeQuestion(rng(seed * 31 + level), ITEM, level, form, { first });
        const t = q.table ?? { a: q.calc.a, b: q.calc.b, c: q.calc.c, v: fourthApart(q.calc) };
        const key = `${t.a},${t.b},${t.c},${t.v}`;
        if (!seenTables.has(key)) {
          seenTables.add(key);
          yield [t.a, t.b, t.c, t.v];
        }
      }
  }

  it('the worked examples, the rules and the memo are true, French, and say no word of the lesson', () => {
    const texts = [...stringsIn({ rules: F.rules, memo: F.memo, name: F.name }), ...F.mistakes.map((m) => MISTAKES[m])];
    for (let seed = 1; seed <= 60; seed += 1)
      for (const level of [1, 2]) {
        for (const form of F.forms[level]) {
          const q = makeQuestion(rng(seed * 37 + level), ITEM, level, form);
          texts.push(q.prompt, ...(q.bins ?? []).map((b) => b.label), ...(q.cards ?? []).map((c) => c.text));
        }
        for (const mistake of [null, ...F.mistakes]) {
          const e = F.example(rng(seed), level, { mistake });
          expect(e.steps.length).toBeGreaterThanOrEqual(4);
          const [, a, b, c] = e.steps[1].match(/\\frac\{(\d+)\}\{(\d+)\} = \\frac\{(\d+)\}\{x\}/).map(Number);
          const x = fourthApart({ a, b, c });
          expect(e.steps[2]).toContain(`$${a} \\times x = ${b} \\times ${c} = ${b * c}$`);
          expect(e.steps.at(-1)).toContain(`$x = ${b * c} \\div ${a} = ${x}$`);
          if (mistake === 'add-not-times') expect(e.steps[0]).toContain(`donnerait $${c + (b - a)}$`);
          texts.push(e.title, ...e.steps);
        }
      }
    for (const r of F.rules) {
      expect(r.check.m * r.check.v).toBe(r.check.w * r.check.t);
      expect(r.example).toContain(`= ${r.check.v}`);
    }
    for (const t of texts) {
      expect(typographyErrors(t), t).toEqual([]);
      expect(agreementErrors(t), t).toEqual([]);
      expect(t, t).not.toMatch(/undefined|NaN|\$-|-\d/);
      expect(t.toLowerCase(), t).not.toMatch(KEY_WORDS);
    }
  });
});

// ───────────────────────── the core tools of the four compiler-built chapters (2026-12-03) ─────────────────────────
// Fifteen families (`familiesAlgebra.js`, `familiesFunctions.js`), each the warm-up of ONE earlier savoir-faire of the net:
// every generated question is answered HERE, apart (from what the screen shows: the tokens, the prompt, the graph), and
// graded right; every slip is named; every card goes in the box its truth says; the worked examples are true; the texts
// are French and say no word of the lessons they open.
describe('L’échauffement — the core tools of « Développer et factoriser », « Puissances et racines », « Résoudre des équations », « La notion de fonction »', () => {
  const rng = (seed) => {
    let s = seed;
    const next = () => {
      s = (s * 16807) % 2147483647;
      return (s - 1) / 2147483646;
    };
    // a small seed makes the first draws all near 0 (so a family's first `pick` was always its first shape): burn them
    for (let i = 0; i < 4; i += 1) next();
    return next;
  };
  /** The lessons of the four chapters, each with the items the net gives it as CORE tools. */
  const LESSONS = {
    'oppose-d-une-expression': ['4e.m1.r10'],
    'double-distributivite': ['4e.m1.r10'],
    'difference-de-deux-carres': ['3e.m1.r10'],
    'prouver-avec-le-calcul-litteral': ['4e.m1.r11'],
    'puissances-d-exposant-negatif': ['4e.m1.r04'],
    'notation-scientifique-en-probleme': ['4e.m1.r03'],
    'racine-carree-en-probleme': ['4e.m1.r05'],
    'calculer-avec-des-fractions': ['4e.m1.r01'],
    'mettre-un-probleme-en-equation': ['4e.m1.r12', '4e.m1.r13'],
    'equation-produit-nul': ['3e.m1.r13'],
    'equation-x-carre-egal-a': ['4e.m1.r05'],
    'notion-de-fonction': ['4e.m2.r10', '5e.m1.r01'],
    'lire-une-fonction': ['3e.m2.r10', '4e.m2.r11', '4e.m2.r12', '5e.m1.r01'],
    'antecedent-par-le-calcul': ['3e.m1.r13', '3e.m2.r10'],
  };
  const ITEMS = [...new Set(Object.values(LESSONS).flat())];
  /** The words of the lessons each family opens (their keys and their discoveries): a warm-up is played BEFORE them. */
  const KEYS = {
    // a minus sign is a key of these two lessons: met in a formula ($…$) or a token, never in a hyphenated word (« est-elle »)
    '4e.m1.r10': /oppos|moins|négati|\)\(|−|\$[^$]*-[^$]*\$|^-|[\s(]-\s?[\dx(]/,
    '3e.m1.r10': /carré|différence|identit|−|\$[^$]*-[^$]*\$|^-|[\s(]-\s?[\dx(]/,
    '4e.m1.r11': /prouv|démontr|contre-exemple|consécuti|toujours vrai/,
    '4e.m1.r04': /négati|inverse|quotient|÷|\\div|\\frac|\^\{?-|\^\{?−/,
    '4e.m1.r03': /ordre de grandeur|problème|environ|arrondi/,
    '4e.m1.r05': /solution|équation|aire|côté|approch|arrondi|pythagore|négati|-\\sqrt|−\\sqrt|x\^2/,
    '4e.m1.r01': /irréductible|reste|priorit|négati|énoncé/,
    '4e.m1.r12': /résou|solution|membre|vérifi|développ/,
    '4e.m1.r13': /développ|parenthès|vérifi|contexte|deux côtés/,
    '3e.m1.r13': /antécédent|fonction|image|produit nul|= 0(?!\d)|\)\(/,
    '4e.m2.r10': /fonction|image|antécédent|f\(|↦|\\mapsto|associe/,
    '5e.m1.r01': /fonction|image|antécédent|f\(|↦|\\mapsto|tableau|courbe/,
    '3e.m2.r10': /courbe|graphique|tableau|résou|équation/,
    '4e.m2.r11': /image|antécédent|fonction|courbe/,
    '4e.m2.r12': /image|antécédent|fonction|courbe/,
  };

  // ── an evaluator written HERE: a LaTeX or plain expression of x, read as the screen writes it ──
  const jsOf = (text) => {
    let t = String(text)
      .replace(/\\left|\\right/g, '')
      .replace(/\{,\}/g, '.')
      .replace(/(\d),(\d)/g, '$1.$2')
      .replace(/\\,|\\;| | /g, '');
    for (let i = 0; i < 4; i += 1) t = t.replace(/\\frac\{([^{}]*)\}\{([^{}]*)\}/g, '(($1)/($2))');
    return t
      .replace(/\\sqrt\{([^{}]*)\}/g, 'Math.sqrt($1)')
      .replace(/√(\d+)/g, 'Math.sqrt($1)')
      .replace(/\\times|×/g, '*')
      .replace(/\\div|÷/g, '/')
      .replace(/−/g, '-')
      .replace(/²/g, '^2')
      .replace(/\^\{([^{}]*)\}/g, '**($1)')
      .replace(/\^(\d)/g, '**$1')
      .replace(/(\d)\s*x/g, '$1*x')
      .replace(/(\d|\))\s*\(/g, '$1*(')
      .replace(/x\s*\(/g, 'x*(')
      .replace(/\)\s*x/g, ')*x');
  };
  const valueAt = (text, x) => Function('x', `return (${jsOf(text)});`)(x);
  const near = (u, v) => Math.abs(u - v) < 1e-9;
  /** An equality « A = B (= C…) » holds for every x tried (an identity, or numbers only). */
  const holds = (tex, xs = [2, 3, 7]) => {
    const sides = tex.split('=');
    return xs.every((x) => sides.slice(1).every((s) => near(valueAt(sides[0], x), valueAt(s, x))));
  };
  /** The root of a first-degree equation « A = B » in x (null when it holds for every x). */
  const rootOf = (tex) => {
    const [L, R] = tex.split('=');
    const f = (x) => valueAt(L, x) - valueAt(R, x);
    const [f0, f1] = [f(0), f(1)];
    return near(f1, f0) ? null : -f0 / (f1 - f0);
  };
  const formulas = (text) => [...String(text).matchAll(/\$([^$]+)\$/g)].map((m) => m[1]);
  /** Letters other than x, once the LaTeX commands are gone: a formula of another letter is not evaluated here. */
  const otherLetters = (tex) => /[a-wyzA-Z]/.test(tex.replace(/\\[a-zA-Z]+/g, ''));

  /** The answer of a « write » question, found apart from what the screen shows. */
  const strs = (q) => (q.tokens ?? []).filter((t) => typeof t === 'string');
  const nums = (s) => [...String(s).matchAll(/\d+/g)].map((m) => Number(m[0]));
  const fracs = (q) =>
    q.tokens.filter((t) => t.frac && t.frac.every((x) => typeof x === 'string')).map((t) => t.frac.map(Number));
  const WORD = { double: 2, triple: 3, quadruple: 4 };
  const graphAt = (g, x) => {
    const i = g.points.findIndex(([px], k) => px <= x && g.points[k + 1] && g.points[k + 1][0] >= x);
    const [[x0, y0], [x1, y1]] = [g.points[i], g.points[i + 1]];
    return y0 + ((y1 - y0) * (x - x0)) / (x1 - x0);
  };
  const ANSWER = {
    expand: (q) => {
      const L = (x) => valueAt(q.tokens[0], x);
      return { c: L(1) - L(0), v: L(0) };
    },
    expandReduce: (q) => ANSWER.expand(q),
    factor1: (q) => {
      const L = (x) => valueAt(q.tokens[0], x);
      return { v: L(0) / (L(1) - L(0)) };
    },
    twin: (q) => ({ v: valueAt(q.tokens[0], 0) }),
    double: (q) => {
      const L = (x) => valueAt(q.tokens[0], x);
      const s = (L(1) + L(-1) - 2 * L(0)) / 2;
      const out = { m: (L(1) - L(-1)) / 2, v: L(0) };
      return q.tokens.some((t) => t.slot === 's') ? { s, ...out } : out;
    },
    program: (q) => {
      const [a, k, n] = nums(q.prompt);
      return { v: (n + a) * k };
    },
    count: (q) => ({ e: q.tokens[0].split('×').length }),
    mixed: (q) => {
      const fs = q.tokens[0].split(' × ');
      const [b1, b2] = q.tokens.filter((t) => t.pow).map((t) => t.pow[0]);
      return { e: fs.filter((f) => f === b1).length, f: fs.filter((f) => f === b2).length };
    },
    pow: (q) => ({ v: valueAt(`${q.tokens[0].pow[0]}^{${q.tokens[0].pow[1]}}`, 0) }),
    sci: (q) => ({ v: Math.round(valueAt(`${q.tokens[0]} * 10^{${q.tokens[2].pow[1]}}`, 0)) }),
    sciFrac: (q) => ({
      v: Math.round(valueAt(`${q.tokens[0]} * 10^{${q.tokens[2].pow[1]}} * ${q.tokens[4].frac[1]}`, 0)),
    }),
    sqrt: (q) => {
      const a = nums(q.tokens[0])[0];
      return { v: Array.from({ length: 40 }, (_, i) => i).find((r) => r * r === a) };
    },
    fracAdd: (q) => {
      const [[a, b], [c, d]] = fracs(q);
      const D = Number(q.tokens.at(-1).frac[1]);
      return { v: Math.round(valueAt(`(${a}/${b} ${q.tokens[1] === '+' ? '+' : '-'} ${c}/${d}) * ${D}`, 0)) };
    },
    fracTimes: (q) => {
      const [[a, b], [c, d]] = fracs(q);
      return { n: a * c, d: b * d };
    },
    inverse: (q) => {
      const [, [c, d]] = fracs(q);
      return { n: d, d: c };
    },
    linear: (q) => {
      const p = q.prompt;
      let m = p.match(/(double|triple|quadruple) de son âge, plus (\d+) ans/);
      if (m) return { c: WORD[m[1]] + 1, v: Number(m[2]) };
      m = p.match(/(double|triple|quadruple) de (?:ce nombre|cette somme), (?:augmenté de|plus) (\d+)/);
      if (m) return { c: WORD[m[1]], v: Number(m[2]) };
      m = p.match(/coûte (\d+) €, plus (\d+) € par heure/) ?? p.match(/demande (\d+) € au départ, puis (\d+) €/);
      return { c: Number(m[2]), v: Number(m[1]) };
    },
    solve1: (q) => ({ v: rootOf(q.tokens[0]) }),
    solve2: (q) => ({ v: rootOf(q.tokens[0]) }),
    solveFrac: (q) => {
      const [L, R] = q.tokens[0].split('=');
      return { n: valueAt(R, 0), d: valueAt(L, 1) };
    },
    side4: () => ({ c: 4 }), // a square has four equal sides
    perim: (q) => ({ v: 2 * nums(q.prompt.match(/largeur de (\d+)/)[1])[0] }),
    drain: (q) => {
      const [b, k] = nums(q.prompt);
      return { v: b, c: k };
    },
    subst: (q) => {
      const x = Number((q.prompt.match(/\$x = (\d+)\$/) ?? q.tokens[0].match(/\((\d+)\)/))[1]);
      const expr = q.prompt.match(/\$x = \d+\$/) ? q.tokens[0] : q.prompt.match(/(?:\(x\) =|\\mapsto) ([^$]+)\$/)[1];
      return { v: valueAt(expr, x) };
    },
    point: (q) => {
      const m = q.prompt.match(/A\((\d+)\\,;\\,(\d+)\)/);
      if (m) return { x: Number(m[1]), y: Number(m[2]) };
      const [x, y] = nums(q.prompt);
      return { x, y };
    },
    read: (q) => ({ v: graphAt(q.graph, nums(q.prompt).at(-1)) }),
    readX: (q) => {
      const y = nums(q.prompt).at(-1);
      return { v: Array.from({ length: q.graph.xMax + 1 }, (_, x) => x).find((x) => near(graphAt(q.graph, x), y)) };
    },
  };
  const typed = (a) => Object.fromEntries(Object.entries(a).map(([k, v]) => [k, String(v)]));

  /** Is a sort card true, judged apart? */
  const cardTrue = (q, c, item) => {
    const t = c.text;
    if (item === '4e.m1.r11') {
      const run = (n) =>
        [...t.matchAll(/(ajoute|multiplie par|retire) (\d+)/gi)].reduce((v, [, verb, k]) => {
          const K = Number(k);
          return /ajoute/i.test(verb) ? v + K : /retire/i.test(verb) ? v - K : v * K;
        }, n);
      return [1, 2, 5, 11].every((n) => run(n) === (n + q.base.a) * q.base.k);
    }
    if (item === '4e.m1.r12') {
      const { k, b, c: total, inside } = q.said;
      const s = inside ? total / k - b : (total - b) / k;
      return holds(formulas(t)[0], [s]);
    }
    if (item === '4e.m1.r13') {
      if (q.eq) {
        const v = Number(t.match(/x = (\d+)/)[1]);
        return q.eq.a * v + q.eq.b === q.eq.c;
      }
      const [e1, e2] = formulas(t);
      return near(rootOf(e1), rootOf(e2));
    }
    if (item === '3e.m1.r13') {
      const [eq, sol] = formulas(t);
      return holds(eq, [valueAt(sol.split('=')[1], 0)]);
    }
    if (item === '4e.m1.r03' && !t.includes('=')) {
      const m = t.match(/^\$([\d{},]+) \\times 10\^\{(-?\d+)\}\$$/);
      const a = valueAt(m[1], 0);
      return a >= 1 && a < 10;
    }
    if (item === '4e.m2.r10') {
      const f = formulas(t)[0].split('=')[1].replaceAll(q.scene.letter, 'x');
      // the price added up hour after hour, here
      const price = (h) => Array.from({ length: h }).reduce((p) => p + q.scene.k, q.scene.b);
      return [1, 2, 3, 4].every((h) => near(valueAt(f, h), price(h)));
    }
    if (item === '5e.m1.r01') return holds(formulas(t)[0], [q.x]);
    if (item === '3e.m2.r10') {
      const { p, q: im } = q.pair;
      let m = t.match(/L’image de (\d+) par f est (\d+)/);
      if (m) return Number(m[1]) === p && Number(m[2]) === im;
      m = t.match(/^(\d+) est un antécédent de (\d+)/);
      if (m) return Number(m[1]) === p && Number(m[2]) === im;
      m = t.match(/g\((\d+)\) = (\d+)/) ?? t.match(/g : (\d+) \\mapsto (\d+)/);
      return Number(m[1]) === p && Number(m[2]) === im;
    }
    if (item === '4e.m2.r11') {
      const [x, y] = nums(t);
      return q.table.some(([a, b]) => a === x && b === y);
    }
    if (item === '4e.m2.r12') {
      const [x, y] = nums(t.replace('°C', ''));
      return x <= q.graph.xMax && near(graphAt(q.graph, x), y);
    }
    // an equality of numbers, or of x for every x
    return holds(formulas(t)[0]);
  };
  const right = (q, item) =>
    q.gesture === 'sort'
      ? Object.fromEntries(q.cards.map((c) => [c.id, cardTrue(q, c, item) ? 'yes' : 'no']))
      : typed(ANSWER[q.calc.op](q));

  /** Slips written apart, by operation: [an answer, the mistake it must be named]. */
  const SLIPS = {
    expand: (q, a) => [[{ c: a.c, v: q.calc.a }, 'distribute-all']],
    expandReduce: (q, a) => [[{ c: a.c, v: q.calc.a }, 'distribute-all']],
    factor1: (q) => [[{ v: q.calc.s }, 'factor-keep']],
    twin: (q) => [[{ v: q.calc.a }, 'distribute-all']],
    double: (q, a) => [[{ ...a, v: q.calc.a + q.calc.b }, 'constant-sum']],
    program: (q) => [[{ v: q.calc.n * q.calc.k + q.calc.a }, 'order-steps']],
    count: (q) => [[{ e: q.calc.b }, 'base-exponent']],
    mixed: (q, a) => [[{ e: a.f, f: a.e }, 'mixed-bases']],
    pow: (q) => [[{ v: q.calc.x * q.calc.e }, 'power-times']],
    sci: (q) => [[{ v: q.calc.d * 10 ** q.calc.e }, 'zeros-count']],
    sciFrac: (q, a) => [[{ v: a.v * 10 }, 'zeros-count']],
    sqrt: (q) => (q.calc.a % 2 === 0 ? [[{ v: q.calc.a / 2 }, 'root-half']] : [[{ v: 1 }, 'root-close']]),
    fracAdd: (q) => (q.calc.b !== q.calc.d ? [[{ v: q.calc.a + q.calc.sign * q.calc.c }, 'add-tops']] : []),
    fracTimes: (q) => [[{ n: q.calc.a * q.calc.c, d: q.calc.b }, 'times-terms']],
    inverse: (q) => [[{ n: q.calc.c, d: q.calc.d }, 'divide-no-inverse']],
    linear: (q, a) => [[{ c: a.v, v: a.c }, 'coef-swapped']],
    solve1: (q) => [[{ v: (q.calc.c + q.calc.b) / q.calc.a }, 'undo-sign']],
    solve2: (q) => [[{ v: (q.calc.d - q.calc.b) / (q.calc.a + q.calc.c) }, 'move-sign']],
    solveFrac: (q, a) => [[{ n: a.d, d: a.n }, 'quotient-flipped']],
    side4: () => [[{ c: 2 }, 'perimeter-sides']],
    perim: (q) => [[{ v: q.calc.w }, 'perimeter-sides']],
    drain: (q, a) => [[{ v: a.c, c: a.v }, 'coef-swapped']],
    subst: () => [],
    point: (q, a) => [[{ x: a.y, y: a.x }, 'coords-swapped']],
    read: (q, a) => (q.graph.yStep > 1 ? [[{ v: a.v / q.graph.yStep }, 'grid-step']] : []),
    readX: () => [],
  };

  const each = (item, fn) => {
    const F = FAMILIES[item];
    for (const level of [1, 2])
      for (const form of F.forms[level])
        for (let seed = 1; seed <= 120; seed += 1)
          fn(level, form, makeQuestion(rng(seed * 11 + level), item, level, form, { first: seed % 5 === 0 }), seed);
  };

  it('a family for every core tool the net gives each of the fourteen lessons, in the net, with its rules, its memo and no instrument', () => {
    for (const [code, items] of Object.entries(LESSONS)) {
      const core = toolsForLesson(code)
        .filter((t) => t.weight !== 'support')
        .map((t) => t.id);
      expect(core.sort(), code).toEqual([...items].sort());
      const planned = planTools(toolsForLesson(code), (id) => Boolean(familyFor(id))).map((t) => t.item);
      for (const id of items) expect(planned, `${code}: ${id}`).toContain(id);
    }
    const names = new Set();
    const icons = new Set();
    for (const F of Object.values(FAMILIES)) {
      expect(names.has(F.name), F.name).toBe(false);
      expect(icons.has(F.icon), F.icon).toBe(false);
      names.add(F.name);
      icons.add(F.icon);
    }
    for (const item of ITEMS) {
      const F = FAMILIES[item];
      expect(getItem(item), item).toBeTruthy();
      expect(F.item).toBe(item);
      expect(F.memo.length, item).toBeGreaterThanOrEqual(3);
      expect(F.memo.length, item).toBeLessThanOrEqual(4);
      expect(F.rules.length, item).toBeGreaterThanOrEqual(2);
      expect(F.forms[1].length, item).toBeGreaterThanOrEqual(2);
      expect(F.forms[2][0], item).toBe('sort');
      for (const m of F.mistakes) expect(MISTAKES[m], `${item} ${m}`).toBeTruthy();
      // no French lesson before these has an instrument in « Mon labo » for them: the capsule skips its lab step
      expect(F.labTool, item).toBeNull();
    }
  });

  it('every generated question is true: answered apart from what the screen shows, graded right, typed on the keypad', () => {
    let n = 0;
    for (const item of ITEMS)
      each(item, (level, form, q) => {
        n += 1;
        const a = right(q, item);
        const where = `${item} L${level} ${form}: ${JSON.stringify(q).slice(0, 240)}`;
        expect(complete(q, a), where).toBe(true);
        expect(grade(q, a), where).toEqual({ correct: true, mistake: null });
        const shown = [q.prompt, ...strs(q), ...(q.cards ?? []).map((c) => c.text)].join(' ');
        expect(shown, where).not.toMatch(/undefined|NaN|null|\[object/);
        if (q.gesture === 'write') {
          for (const [slot, v] of Object.entries(a)) {
            // the keypad: digits only, three a box — a whole number from 0 to 999
            expect(/^\d{1,3}$/.test(v), `${where} ${slot}=${v}`).toBe(true);
            expect(
              slotsOf(q.tokens).map((t) => t.slot),
              where,
            ).toContain(slot);
          }
          expect(grade(q, { ...a, [Object.keys(a)[0]]: String(Number(Object.values(a)[0]) + 1) }).correct, where).toBe(
            false,
          );
        } else {
          expect(q.cards, where).toHaveLength(3);
          expect(new Set(q.cards.map((c) => c.text)).size, where).toBe(3);
          expect(q.cards.some((c) => c.bin === 'yes') && q.cards.some((c) => c.bin === 'no'), where).toBe(true);
          for (const c of q.cards) expect(c.bin, `${where} ${c.text}`).toBe(a[c.id]);
        }
      });
    expect(n).toBe(ITEMS.length * 4 * 120);
  });

  it('a wrong answer names its mistake — never one the family does not declare — and every declared mistake is met', () => {
    for (const item of ITEMS) {
      const F = FAMILIES[item];
      const seen = new Set();
      each(item, (level, form, q) => {
        const a = right(q, item);
        if (q.gesture === 'sort') {
          for (const c of q.cards) {
            if (c.bin !== 'no') continue;
            expect(c.trap, `${item} ${c.text}`).toBeTruthy();
            expect(F.mistakes, `${item} ${c.trap}`).toContain(c.trap);
            expect(grade(q, { ...a, [c.id]: 'yes' }), `${item} ${c.text}`).toEqual({ correct: false, mistake: c.trap });
            seen.add(c.trap);
          }
          return;
        }
        for (const [slip, mistake] of SLIPS[q.calc.op](
          q,
          Object.fromEntries(Object.entries(a).map(([k, v]) => [k, Number(v)])),
        )) {
          const typedSlip = typed(slip);
          if (Object.keys(typedSlip).every((k) => typedSlip[k] === a[k])) continue;
          // a slip the keypad cannot type (a decimal, a negative, four digits) is never met: nothing to name
          if (!Object.values(typedSlip).every((v) => /^\d{1,3}$/.test(v))) continue;
          expect(
            grade(q, { ...a, ...typedSlip }),
            `${item} ${form} ${JSON.stringify(q.calc)} ${JSON.stringify(slip)}`,
          ).toEqual({
            correct: false,
            mistake,
          });
          seen.add(mistake);
        }
        // whatever the wrong answer, a named mistake is one the family declares
        for (const k of Object.keys(a)) {
          const m = grade(q, { ...a, [k]: String(Number(a[k]) + 3) }).mistake;
          if (m) expect(F.mistakes, `${item} ${form} ${m}`).toContain(m);
        }
      });
      // the slips of an expression's value are named by the grader alone: met by a wrong value per kind
      if (item === '5e.m1.r01' || item === '3e.m2.r10')
        for (const [kind, wrong, m] of [
          ['lin', (c) => Number(`${c.a}${c.x}`) + c.b, 'juxtapose'],
          ['br', (c) => c.a * c.x + c.b, 'brackets-first'],
          ['sq2', (c) => (c.a * c.x) ** 2, 'square-first'],
          ['sq', (c) => 2 * c.x + c.b, 'power-times'],
        ]) {
          const c = { op: 'subst', kind, a: 3, b: 5, x: 4 };
          expect(grade({ gesture: 'write', calc: c, tokens: [{ slot: 'v' }] }, { v: String(wrong(c)) }).mistake).toBe(
            m,
          );
          if (F.mistakes.includes(m)) seen.add(m);
        }
      if (item === '4e.m1.r13') {
        const q = { gesture: 'write', calc: { op: 'solve1', a: 3, b: 6, c: 21 }, tokens: [{ slot: 'v' }] };
        expect(grade(q, { v: '12' }).mistake).toBe('divide-coef'); // 21 − 6 − 3
        expect(grade(q, { v: '1' }).mistake).toBe('undo-order'); // 21 ÷ 3 − 6
        seen.add('divide-coef').add('undo-order');
      }
      if (item === '4e.m1.r12') {
        const q = {
          gesture: 'write',
          calc: { op: 'linear', k: 3, b: 25, one: 2 },
          tokens: [{ slot: 'c' }, { slot: 'v' }],
        };
        expect(grade(q, { c: '2', v: '25' }).mistake).toBe('sum-both');
        seen.add('sum-both');
      }
      if (item === '4e.m1.r10') {
        const q = makeQuestion(rng(9), item, 1, 'expand');
        expect(grade(q, { c: String(q.calc.k), v: String(q.calc.k + q.calc.a) }).mistake).toBe('distribute-add');
        seen.add('distribute-add');
      }
      if (item === '4e.m1.r11') {
        const q = makeQuestion(rng(9), item, 1, 'twin');
        expect(grade(q, { v: String(q.calc.k + q.calc.a) }).mistake).toBe('distribute-add');
        seen.add('distribute-add');
      }
      if (item === '4e.m1.r05') {
        const q = makeQuestion(rng(3), item, 1, 'root');
        const r = Math.sqrt(q.calc.a);
        expect(grade(q, { v: String(r + 1) }).mistake).toBe('root-close');
        seen.add('root-close');
        const small = { gesture: 'write', calc: { op: 'sqrt', a: 16 }, tokens: [{ slot: 'v' }] };
        expect(grade(small, { v: '256' }).mistake).toBe('root-square');
        seen.add('root-square');
      }
      if (item === '3e.m1.r13') {
        const q = { gesture: 'write', calc: { op: 'solve2', a: 5, b: 3, c: 2, d: 18 }, tokens: [{ slot: 'v' }] };
        expect(grade(q, { v: '7' }).mistake).toBe('undo-sign'); // (18 + 3) ÷ 3
        seen.add('undo-sign');
      }
      if (item === '4e.m2.r12') {
        const g = {
          points: [
            [0, 0],
            [1, 6],
            [2, 3],
            [3, 9],
          ],
          yStep: 3,
          xStep: 1,
        };
        const q = { gesture: 'write', calc: { op: 'read', points: g.points, x: 3, yStep: 3 }, tokens: [{ slot: 'v' }] };
        expect(grade(q, { v: '3' }).mistake).toBe('grid-step'); // 9 read as 3 squares
        expect(grade(q, { v: '2' }).mistake).toBe('axes-swapped'); // the point (2 ; 3) read the other way
      }
      expect([...seen].sort(), item).toEqual([...F.mistakes].sort());
    }
  });

  it('the very first question of a launch is a near-certain win: the first easy form, small numbers', () => {
    for (const item of ITEMS) {
      const F = FAMILIES[item];
      for (let seed = 1; seed <= 40; seed += 1) {
        const q = makeQuestion(rng(seed), item, 1, F.forms[1][0], { first: true });
        const a = right(q, item);
        expect(grade(q, a).correct, item).toBe(true);
        const shown = [q.prompt, ...strs(q)].flatMap(nums).filter((x) => x !== 10 && x !== 100);
        expect(
          Math.max(
            ...shown,
            ...Object.values(a)
              .map(Number)
              .filter((v) => v < 100),
          ),
          `${item} ${q.prompt}`,
        ).toBeLessThanOrEqual(item === '4e.m1.r03' ? 900 : 40);
      }
      // the easy forms are all met by a launch that misses everything (station, workshop, capsule)
      const used = [];
      for (let i = 0; i < 4; i += 1) used.push(`1:${pickForm(item, 1, used)}`);
      expect(new Set(used.map((u) => u.slice(2))), item).toEqual(new Set(F.forms[1]));
    }
  });

  it('the worked examples, the rules and the memo are true', () => {
    const check = (item, text, where) => {
      for (const f of formulas(text)) {
        if (!f.includes('=') || otherLetters(f) || /\\mapsto|\\text/.test(f)) continue;
        const sides = f.split('=');
        // « x = 5 », « x = \frac{3}{7} »: a solution said, read with its equation (below)
        if (sides[0].trim() === 'x') continue;
        if (holds(f)) continue;
        // an equation of the first degree: its root is the example's solution
        expect(['4e.m1.r13', '3e.m1.r13', '4e.m1.r12'], `${where}: ${f}`).toContain(item);
      }
    };
    for (const item of ITEMS) {
      const F = FAMILIES[item];
      for (let seed = 1; seed <= 40; seed += 1)
        for (const level of [1, 2])
          for (const mistake of [null, ...F.mistakes]) {
            const e = F.example(rng(seed), level, { mistake });
            expect(e.steps.length, item).toBeGreaterThanOrEqual(3);
            expect(e.title, item).not.toMatch(/\$|\\/);
            for (const s of e.steps) check(item, s, `${item} ${mistake}`);
            // an equation's steps all keep ONE solution, the one said at the end
            if (item === '4e.m1.r13' || item === '3e.m1.r13') {
              const eqs = e.steps
                .flatMap(formulas)
                .filter((f) => f.includes('x') && f.includes('=') && f.split('=').length === 2);
              const roots = eqs.map(rootOf).filter((r) => r !== null);
              expect(roots.length, `${item} ${e.title}`).toBeGreaterThanOrEqual(2);
              for (const r of roots) expect(near(r, roots[0]), `${item} ${e.steps.join(' | ')}`).toBe(true);
            }
          }
      for (const r of F.rules) {
        check(item, r.text, `${item} rule ${r.id}`);
        check(item, r.example, `${item} rule ${r.id}`);
      }
      for (const m of F.memo) check(item, m, `${item} memo`);
    }
    // the rules' own numbers
    expect(holds('3(x + 4) = 3x + 12') && holds('(x + 2)(x + 5) = x^2 + 7x + 10')).toBe(true);
    expect(rootOf('5x + 3 = 2x + 18')).toBe(5);
    expect(rootOf('4x + 3 = 31')).toBe(7);
  });

  it('writes French — no formula in a plain string — and no word of the lessons it opens', () => {
    for (const item of ITEMS) {
      const F = FAMILIES[item];
      const plain = [F.name, ...F.mistakes.map((m) => MISTAKES[m])];
      const texts = [...stringsIn({ rules: F.rules, memo: F.memo }), ...plain];
      each(item, (level, form, q, seed) => {
        if (seed > 30) return;
        texts.push(q.prompt, ...(q.bins ?? []).map((b) => b.label));
        for (const c of q.cards ?? []) (c.say ? plain : texts).push(c.text);
        plain.push(...strs(q), ...slotsOf(q.tokens ?? []).map((t) => t.label));
      });
      for (let seed = 1; seed <= 30; seed += 1)
        for (const level of [1, 2])
          for (const mistake of [null, ...F.mistakes]) {
            const e = F.example(rng(seed), level, { mistake });
            texts.push(...e.steps);
            plain.push(e.title);
          }
      for (const t of plain) expect(t, `${item}: ${t}`).not.toMatch(/\$|\\/);
      for (const t of [...texts, ...plain]) {
        expect(typographyErrors(t), `${item}: ${t}`).toEqual([]);
        expect(agreementErrors(t), `${item}: ${t}`).toEqual([]);
        expect(t, `${item}: ${t}`).not.toMatch(/undefined|NaN|faux/);
        expect(t.toLowerCase(), `${item}: ${t}`).not.toMatch(KEYS[item]);
      }
    }
  });

  it('keeps the lessons’ discoveries out: no square of a sum nor product with a minus, no two powers of one number multiplied, the unknown never in both members before its lesson', () => {
    const cardsAndTokens = (item) => {
      const out = [];
      each(item, (level, form, q) => out.push(...(q.cards ?? []).map((c) => c.text), ...strs(q), q.prompt));
      return out;
    };
    for (const t of cardsAndTokens('3e.m1.r10')) expect(t, t).not.toMatch(/\((\d*x \+ \d+)\)\(\1\)/);
    for (const t of cardsAndTokens('4e.m1.r04')) expect(t, t).not.toMatch(/(\d+)\^\{?\d+\}? \\times \1\^/);
    for (const item of ['4e.m1.r12', '4e.m1.r13'])
      for (const t of cardsAndTokens(item))
        for (const f of [...formulas(t), t])
          if (f.includes('=') && /x/.test(f)) expect(f.split('=').at(-1), `${item}: ${f}`).not.toMatch(/x/);
    for (const t of cardsAndTokens('4e.m1.r03')) expect(t, t).not.toMatch(/10\^[^$]*\\times[^$]*10\^/);
    // a graph question shows its graph; no other family draws one
    for (const item of ITEMS)
      each(item, (level, form, q) => {
        if (item === '4e.m2.r12') {
          expect(q.graph, form).toBeTruthy();
          for (const [x, y] of q.graph.points) {
            expect(x % q.graph.xStep, 'on a node').toBe(0);
            expect(y % q.graph.yStep, 'on a node').toBe(0);
            expect(y).toBeLessThanOrEqual(q.graph.yMax);
          }
        } else expect(q.graph, item).toBeUndefined();
      });
  });
});
