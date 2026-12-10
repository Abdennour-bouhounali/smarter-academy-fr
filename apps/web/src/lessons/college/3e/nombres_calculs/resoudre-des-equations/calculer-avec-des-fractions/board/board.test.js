import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { SCRIPT, BOARD, KEYS, FACTS, FIGURES, ISLAND } from './script';
import { BOX, BARS } from '../world/yard';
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
import { validateArcTape, tapeLengths } from '../../../../../../common/components/arcTape';
import { boardFigure } from '../../../../../../../features/classSession/boardFigure';
import {
  typographyErrors,
  agreementErrors,
  stringsIn,
  readText,
} from '../../../../../../common/gameworld/kit/authoring/test/suites';
import { readBank, storiesOf, collisions } from '../../../../../../common/gameworld/kit/authoring/test/bank';

/** « La leçon au tableau » of lesson 1 of « Résoudre des équations »: every number the board says is computed here. */
const KINDS = ['situation', 'ask', 'name', 'trace'];
const steps = SCRIPT.steps;
const asks = steps.filter((s) => s.kind === 'ask');
const names = steps.filter((s) => s.kind === 'name');
const step = (id) => steps.find((s) => s.id === id);

/** Fractions computed apart, with plain integers — never the script's exact helpers. */
const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
const q = (n, d = 1) => {
  const g = gcd(n, d) * Math.sign(d);
  return [n / g, d / g];
};
const parse = (s) => {
  const t = String(s).replace('−', '-').replace(',', '.');
  if (t.includes('/')) return q(...t.split('/').map(Number));
  const dec = (t.split('.')[1] ?? '').length;
  return q(Math.round(Number(t) * 10 ** dec), 10 ** dec);
};
const add = ([a, b], [c, d]) => q(a * d + c * b, b * d);
const sub = ([a, b], [c, d]) => q(a * d - c * b, b * d);
const mul = ([a, b], [c, d]) => q(a * c, b * d);
const div = ([a, b], [c, d]) => q(a * d, b * c);
const OPS = { '+': add, '-': sub, '×': mul, '÷': div };
/** A flat calculation [a, op, b, op, c…] by the priorities: × and ÷ first, then + and −, left to right. */
const byPriorities = (tokens) => {
  let t = [...tokens];
  for (const level of [
    ['×', '÷'],
    ['+', '-'],
  ]) {
    const out = [t[0]];
    for (let i = 1; i < t.length; i += 2) {
      if (level.includes(t[i])) out.push(OPS[t[i]](out.pop(), t[i + 1]));
      else out.push(t[i], t[i + 1]);
    }
    t = out;
  }
  return t[0];
};
const v = (x) => (typeof x === 'string' ? parse(x) : q(x));
const str = ([n, d]) => (d === 1 ? String(n) : `${n}/${d}`);
const dfrac = ([n, d]) => (d === 1 ? `${n}` : `${n < 0 ? '-' : ''}\\dfrac{${Math.abs(n)}}{${d}}`);

/** The words of each key's NAME: none may stand on the board before its naming station. */
const FORBIDDEN = {
  operation: ['se lit'],
  reste: ['se multiplie'],
  priorites: ['priorit', 'irréductible'],
};

describe('Résoudre des problèmes avec des fractions — the script of the lesson on the board', () => {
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
    expect(groupsOf(SCRIPT)).toHaveLength(KEYS.length + 1); // three keys and ONE copybook group
  });

  it('every ask carries its figure, so the board draws no plank bridge: its cards agree exactly when in `answer`', () => {
    for (const s of asks) {
      // the island's content says no `boardAsk`: only a figure keeps the planks away (lessonScripts.js › askProof)
      expect(askProof(s, undefined), s.id).toBe('none');
      expect(validateArcTape(s.figure), s.id).toEqual([]);
      if (s.figureAfter) expect(validateArcTape(s.figureAfter), s.id).toEqual([]);
      expect(boardFigure(s.figure)?.kind, s.id).toBe('tape');
      expect(s.options.length, s.id).toBeLessThanOrEqual(6);
      expect(s.answer.length, s.id).toBeGreaterThan(0);
      expect(s.answer.length, `${s.id}: some card does not agree`).toBeLessThan(s.options.length);
      for (const a of s.answer) expect(s.options, s.id).toContain(a);
      for (const o of s.options) expect(askHeld(s, o, 'none'), `${s.id}: ${o}`).toBe(s.answer.includes(o));
      // a card is plain text on the board: no formula, never a fraction bar
      for (const o of s.options) expect(String(o), s.id).not.toMatch(/[$\\/]/);
      expect(s.after, s.id).toBeTruthy();
      expect(s.words?.card, `${s.id}: its own words (A10)`).toBeTruthy();
      expect(stringsIn(askWords(s)).join(' '), s.id).not.toMatch(/planche|tient|effondre/i);
    }
  });

  it('opens on the island’s own situation: 180 €, a third for the jerseys, a quarter of the rest — 90 € are left', () => {
    const s = steps[0];
    expect(s.kind).toBe('situation');
    expect(s.id).toBe('situation');
    expect(s.bridge).toBeUndefined();
    expect(situationProof(s, boardAskOf({}, 'tunable-world'))).toBe('none');
    // its numbers ARE the island's (world/yard.js › BOX, BARS.club)
    expect(ISLAND.box).toBe(BOX.value);
    expect(v(ISLAND.first)).toEqual(q(...BARS.club[0].frac));
    expect(v(ISLAND.then)).toEqual(q(...BARS.club[1].frac));
    expect([BARS.club[0].of, BARS.club[1].of]).toEqual(['whole', 'rest']);
    const first = mul(v('1/3'), v(180));
    const rest = sub(v(180), first);
    const second = mul(v('1/4'), rest);
    const left = sub(rest, second);
    expect([first, rest, second, left].map(str)).toEqual(['60', '120', '30', '90']);
    expect(FACTS.situation).toEqual({ first: '60', rest: '120', second: '30', left: '90' });
    expect(s.after).toContain('= 60$\u00a0€');
    expect(s.after).toContain('\\times 120 = 30$\u00a0€');
    expect(s.after).toContain('Il reste $90$\u00a0€');
    expect(s.facts.length).toBeLessThanOrEqual(4);
  });

  it('key 1 — the 2/3 of a 9/10 L bottle is a product, 3/5 L; 5/2 L in glasses of 1/8 L is a quotient, 20 glasses', () => {
    const b = step('bouteille');
    // the four operations as their signs; the product alone gives the poured volume, less than the bottle
    expect(b.options).toEqual(['+', '−', '×', '÷']);
    expect(b.answer).toEqual(['×']);
    for (const o of b.options) {
      const got = OPS[o.replace('−', '-')](v('2/3'), v('9/10'));
      expect(str(got) === '3/5', o).toBe(b.answer.includes(o));
    }
    expect(str(mul(v('2/3'), v('9/10')))).toBe('3/5');
    expect(FACTS.bouteille.poured).toBe('3/5');
    expect(b.after).toContain('= \\dfrac{3}{5}$ L');
    // the sum would pass one litre: 2/3 + 9/10 = 47/30
    expect(str(add(v('2/3'), v('9/10')))).toBe('47/30');
    expect(b.after).toContain('= \\dfrac{47}{30}$');
    const g = step('verres');
    expect(str(div(v('5/2'), v('1/8')))).toBe('20');
    expect(g.answer).toEqual([20]);
    expect(g.after).toContain('\\times 8 = 20$ verres');
    // the tape of the jug closes: one glass of 0,125 L and the others in 2,5 L
    expect(tapeLengths(FIGURES.verres).closed).toBe(true);
    expect(0.125 * 20).toBe(2.5);
  });

  it('key 2 — 245 €: the coach 70 €, 175 € left, the tickets 3/5 of it = 105 € (3/7 of all); 147 € takes 3/5 of all', () => {
    const s = step('caisse');
    const first = mul(v('2/7'), v(245));
    const rest = sub(v(245), first);
    const second = mul(v('3/5'), rest);
    expect([str(first), str(rest), str(second)]).toEqual(['70', '175', '105']);
    expect(s.answer).toEqual([105]);
    expect(FACTS.caisse).toEqual({ first: '70', rest: '175', second: '105', ofAll: '3/7', trap: '147' });
    expect(str(mul(v('3/5'), sub(v(1), v('2/7'))))).toBe('3/7');
    expect(str(mul(v('3/5'), v(245)))).toBe('147');
    expect(s.options).toContain(147);
    expect(s.after).toContain('= \\dfrac{3}{7}$ de la somme');
    // the figure shows the first cut and the rest, to scale, and closes
    expect(FIGURES.caisse.parts.map((p) => p.value)).toEqual([70, 175]);
    expect(tapeLengths(FIGURES.caisse).closed).toBe(true);
  });

  it('key 2 — 72 m: 27 m cut, 45 m left, 15 m cut in it, 30 m left (5/12); 21 m cuts a third of the whole roll', () => {
    const s = step('rouleau');
    const first = mul(v('3/8'), v(72));
    const rest = sub(v(72), first);
    const second = mul(v('1/3'), rest);
    const left = sub(rest, second);
    expect([first, rest, second, left].map(str)).toEqual(['27', '45', '15', '30']);
    expect(s.answer).toEqual([30]);
    expect(str(div(left, v(72)))).toBe('5/12');
    expect(str(sub(sub(v(72), first), mul(v('1/3'), v(72))))).toBe('21');
    expect(FACTS.rouleau).toEqual({ first: '27', rest: '45', second: '15', left: '30', trap: '21' });
    // the figure before the check holds no number of the answer; after, the three pieces to scale
    expect(JSON.stringify(s.figure)).not.toMatch(/27|45|15|30/);
    expect(s.figureAfter.parts.map((p) => p.value)).toEqual([27, 15, 30]);
    expect(tapeLengths(s.figureAfter).closed).toBe(true);
  });

  it('key 3 — 45 + 30 × 3/2 = 90 by the priorities; left to right gives 112,5, without the price 75', () => {
    const s = step('recette');
    expect(str(byPriorities([v(45), '+', v(30), '×', v('3/2')]))).toBe('90');
    expect(str(mul(add(v(45), v(30)), v('3/2')))).toBe('225/2');
    expect(s.options).toEqual(['75', '90', '112,5']);
    expect(s.answer).toEqual(['90']);
    expect(FACTS.recette).toEqual({ cakes: '45', right: '90', leftToRight: '112,5', noPrice: '75' });
    expect(s.after).toContain('$112{,}5$');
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

  it('uses numbers of its own: none of the exercise bank, none of the island', () => {
    const bank = readBank('calculer-avec-des-fractions');
    const stories = storiesOf({ unitOf: 'calculer-avec-des-fractions' });
    const island = readFileSync(new URL('../world/yard.js', import.meta.url), 'utf8');
    // a headline number (100 or more) stands in no bank sheet and no story
    for (const n of [BOARD.caisse.total, 105, 147, 175, MEMO_BOARD.cuve.volume])
      expect(collisions(bank, [n], { stories }).clear, `${n}`).toBe(true);
    // the statements of the board are not the island's: its cash box of 180 €, its third then a quarter of the rest —
    // except the opening situation, which quotes the island on purpose (checked above)
    expect(stringsIn(steps.filter((x) => x.kind !== 'situation')).join(' ')).not.toMatch(
      /180|\\dfrac\{1\}\{4\} de ce qui reste/,
    );
    expect(island).toContain('value: 180');
    // the pairs a station writes together stand on no line of the bank
    for (const pair of [
      [245, 70],
      [245, 105],
      [72, 27],
      [72, 30],
      [45, 30],
    ])
      expect(collisions(bank, pair, { stories }).bankLines, `${pair}`).toEqual([]);
  });
});

describe('Résoudre des problèmes avec des fractions — the tablets of the student’s island', () => {
  // the island's rules are compiled from its yard (`world/index.js` → `vaultLesson` → `rules`)
  const rules = (() => {
    try {
      const yard = readFileSync(new URL('../world/yard.js', import.meta.url), 'utf8');
      return Object.fromEntries(
        [...yard.matchAll(/id: K\.(\w+),\s*name: '([^']+)',\s*rule: '([^']+)'/g)].map((m) => [
          m[1],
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

describe('Résoudre des problèmes avec des fractions — the written memo', () => {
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

  it('proposes four openings, each drawn by its own tape, the board’s situation first, numbers true', () => {
    expect(MEMO.openings.map((o) => o.id)).toEqual(['caisse-club', 'sortie', 'velo', 'cuve']);
    expect(MEMO.openings.filter((o) => o.board).map((o) => o.id)).toEqual(['caisse-club']);
    // the board's opening IS the board's first step: its title, its numbers, its question — its tape shows no answer
    const open = MEMO.openings[0];
    const sit = SCRIPT.steps[0];
    expect(sit.kind).toBe('situation');
    expect(open.title).toBe(sit.title);
    expect(open.story).toBe(sit.text);
    expect(open.ask).toBe(sit.question);
    for (const n of ['180', '\\dfrac{1}{3}', '\\dfrac{1}{4}']) expect(open.story, n).toContain(n);
    expect(open.figure.whole.value).toBe(180);
    expect(JSON.stringify(open.figure)).not.toMatch(/\b90\b/); // 90 € left: the answer, never drawn before the check
    // its slip: a quarter of the whole box, 45 €; the truth: 60 € of jerseys, 120 € left, 30 € of snack, 90 € left
    expect(str(mul(v('1/4'), v(180)))).toBe('45');
    expect(open.expect).toContain('45 €');
    expect(open.expect).toContain('120 €');
    expect(open.expect).toContain('30 €');
    expect(open.expect).toContain('90 €');
    expect(MEMO.openings[1].figure).toEqual(FIGURES.caisse); // the board's first station, the same numbers
    for (const o of MEMO.openings) {
      expect(validateArcTape(o.figure), o.id).toEqual([]);
      expect(openingFacts(o).a, o.id).toBeNull();
    }
    // the ride: 1/3 + 1/4 = 7/12 of 36 km, 5/12 left = 15 km; the slip adds tops and bottoms: 2/7
    expect(str(add(v('1/3'), v('1/4')))).toBe('7/12');
    expect(str(mul(sub(v(1), v('7/12')), v(36)))).toBe('15');
    expect(MEMO.openings[2].why).toContain('soit 15 km');
    // the tank: 150 L on Monday, 450 L left, 300 L on Tuesday, 150 L left; the slip 1/4 + 2/3 = 11/12 leaves 50 L
    const monday = mul(v('1/4'), v(600));
    const tuesday = mul(v('2/3'), sub(v(600), monday));
    expect([monday, tuesday, sub(sub(v(600), monday), tuesday)].map(str)).toEqual(['150', '300', '150']);
    expect(str(mul(sub(v(1), add(v('1/4'), v('2/3'))), v(600)))).toBe('50');
    expect(MEMO.openings[3].expect).toContain('50 L');
  });

  it('anticipates answers (right and wrong) with a question to check and one to push forward', () => {
    expect(MEMO.anticipated.filter((a) => a.kind === 'miss').length).toBeGreaterThanOrEqual(3);
    expect(MEMO.anticipated.some((a) => a.kind === 'right')).toBe(true);
    for (const a of MEMO.anticipated) {
      expect(a.assess, a.says).toBeTruthy();
      expect(a.advance, a.says).toBeTruthy();
      expect(a.assess).not.toBe(a.advance);
    }
    expect(MEMO.anticipated.map((a) => a.says).join(' ')).toContain('112{,}5');
  });

  it('writes only true equalities: the criteria, the exit ticket, the extension', () => {
    const [op, rest, prio] = MEMO.criteria.map((c) => c.check);
    expect(str(OPS[op.op](v(op.a), v(op.b)))).toBe(op.value);
    expect(str(mul(v(rest.then), sub(v(rest.total), mul(v(rest.first), v(rest.total)))))).toBe(rest.value);
    const tokens = (e) => e.map((t, i) => (i % 2 ? t : v(t)));
    expect(str(byPriorities(tokens(prio.expr)))).toBe(prio.value);
    const [x1, x2, x3] = MEMO.exit.map((x) => x.check);
    expect(str(OPS[x1.op](v(x1.a), v(x1.b)))).toBe(x1.value);
    const r2 = sub(v(x2.total), mul(v(x2.first), v(x2.total)));
    expect(str(sub(r2, mul(v(x2.then), r2)))).toBe(String(x2.left));
    expect(str(byPriorities(tokens(x3.expr)))).toBe(x3.value);
    const { halvesLeft, twoThirdsOf, sumEqualsProduct } = MEMO.extendCheck;
    expect(str(Array.from({ length: 5 }).reduce((r) => mul(r, v('1/2')), v(1)))).toBe(halvesLeft);
    expect(str(div(v(18), v('2/3')))).toBe(String(twoThirdsOf));
    const [a, b] = sumEqualsProduct.map(v);
    expect(add(a, b)).toEqual(mul(a, b));
    expect(MEMO.written[0]).toContain(`= ${dfrac(mul(v('2/3'), v('9/10')))}$ L`);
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

describe('Résoudre des problèmes avec des fractions — the class test', () => {
  const CLASS_TEST = JSON.parse(
    readFileSync(
      new URL('../../../../../../../../../../content/class-tests/3e/calculer-avec-des-fractions.json', import.meta.url),
      'utf8',
    ),
  );
  const all = [...CLASS_TEST.start, ...CLASS_TEST.end, ...CLASS_TEST.pool];

  it('has its shape: ids, items, two teasers each paired at the end, a check on every question', () => {
    expect(CLASS_TEST).toMatchObject({ lesson: 'calculer-avec-des-fractions', grade: '3e', version: 1 });
    expect(new Set(all.map((x) => x.id)).size).toBe(all.length);
    const teasers = CLASS_TEST.start.filter((x) => x.teaser).map((x) => x.id);
    expect(teasers).toHaveLength(2);
    expect(CLASS_TEST.end.filter((x) => x.pairOf).map((x) => x.pairOf)).toEqual(teasers);
    for (const x of all) {
      expect(['3e.m1.r01', '4e.m1.r01', '3e.m1.r06'], x.id).toContain(x.item);
      expect(['choice', 'truefalse', 'number'], x.id).toContain(x.kind);
      expect(x.check?.type, x.id).toBeTruthy();
      if (x.kind === 'choice') {
        expect(x.options.length, x.id).toBeGreaterThanOrEqual(2);
        expect(new Set(x.options).size, x.id).toBe(x.options.length);
        expect(x.options[x.answer], x.id).toBeTruthy();
      }
      // the keypad of the board types digits only (SessionPlay.jsx): a number answer is a whole number ≥ 0
      if (x.kind === 'number') expect(Number.isInteger(x.answer) && x.answer >= 0, x.id).toBe(true);
      if (x.kind === 'truefalse') expect(typeof x.answer, x.id).toBe('boolean');
      for (const t of [x.text, ...(x.options ?? [])]) expect(typographyErrors(t), `${x.id}: ${t}`).toEqual([]);
      expect(x.text, x.id).not.toMatch(/\bfaux\b/i);
    }
  });

  it('every answer is RE-COMPUTED from its check', () => {
    const value = (c) => {
      switch (c.type) {
        case 'operation':
          return OPS[c.op](v(c.a), v(c.b));
        case 'ofQuantity':
          return mul(v(c.frac), v(c.of));
        case 'rest':
          return sub(v(1), v(c.frac));
        case 'restOfRest': {
          const r = sub(v(c.total), mul(v(c.first), v(c.total)));
          return c.ask === 'second' ? mul(v(c.then), r) : sub(r, mul(v(c.then), r));
        }
        case 'restShare':
          return mul(v(c.then), sub(v(1), v(c.first)));
        case 'priorities':
          return byPriorities(c.expr.map((t, i) => (i % 2 ? t : v(t))));
        case 'irreducible':
          return v(c.frac);
        default:
          return null;
      }
    };
    for (const x of all) {
      const c = x.check;
      if (c.type === 'pickOperation') {
        expect(x.options[x.answer], x.id).toBe(c.op);
        continue;
      }
      if (c.type === 'equals') {
        expect(str(byPriorities(c.expr.map((t, i) => (i % 2 ? t : v(t))))) === str(v(c.value)), x.id).toBe(x.answer);
        continue;
      }
      const r = value(c);
      expect(r, `${x.id}: a check type the test knows`).not.toBeNull();
      if (x.kind === 'number') expect(str(r), x.id).toBe(String(x.answer));
      if (x.kind === 'choice') expect(x.options[x.answer], x.id).toBe(`$${dfrac(r)}$`);
      if (x.kind === 'truefalse') expect(str(r) === str(v(c.claimed)), x.id).toBe(x.answer);
      // a wrong option never equals the truth (the slip that lands on the right value)
      if (x.kind === 'choice')
        x.options.forEach((o, i) => {
          if (i !== x.answer) expect(o, x.id).not.toBe(`$${dfrac(r)}$`);
        });
    }
  });
});
