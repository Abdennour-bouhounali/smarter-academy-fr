import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { SCRIPT, BOARD, KEYS, FACTS, FIGURES, ISLAND } from './script';
import { STATIONS } from '../world/yard';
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
import { validateArcTape } from '../../../../../../common/components/arcTape';
import { boardFigure } from '../../../../../../../features/classSession/boardFigure';
import {
  typographyErrors,
  agreementErrors,
  stringsIn,
  readText,
} from '../../../../../../common/gameworld/kit/authoring/test/suites';
import { readBank, storiesOf, collisions } from '../../../../../../common/gameworld/kit/authoring/test/bank';

/** « La leçon au tableau » of lesson 2 of « Résoudre des équations »: every number the board says is computed here. */
const KINDS = ['situation', 'ask', 'name', 'trace'];
const steps = SCRIPT.steps;
const asks = steps.filter((s) => s.kind === 'ask');
const names = steps.filter((s) => s.kind === 'name');
const step = (id) => steps.find((s) => s.id === id);

/** a·x + b = c·x + d solved apart, by trying every whole number from −100 to 100 — never the script's `solve`. */
const tryAll = (a, b, c, d) => {
  const found = [];
  for (let x = -100; x <= 100; x += 1) if (a * x + b === c * x + d) found.push(x);
  return found;
};
const one = (...e) => {
  const f = tryAll(...e);
  expect(f, `${e}`).toHaveLength(1);
  return f[0];
};
/** « k(px + q) » developed, as a class writes it in LaTeX. */
const expand = (k, p, q) => {
  const a = k * p;
  const b = k * q;
  return `${a === 1 ? '' : a === -1 ? '-' : a}x ${b < 0 ? '-' : '+'} ${Math.abs(b)}`;
};

/** The words of each key's NAME: none may stand on the board before its naming station. */
const FORBIDDEN = {
  traduire: ['inconnue', 'équation'],
  resoudre: ['membre', 'même opération'],
  verifier: ['phrase', 'contrôle'],
};

describe('Mettre un problème en équation — the script of the lesson on the board', () => {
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
      // the island's content says no `boardAsk`: only a figure keeps the planks away (lessonScripts.js › askProof)
      expect(askProof(s, undefined), s.id).toBe('none');
      expect(validateArcTape(s.figure), s.id).toEqual([]);
      expect(boardFigure(s.figure)?.kind, s.id).toBe('tape');
      expect(s.options.length, s.id).toBeLessThanOrEqual(6);
      expect(s.answer).toHaveLength(1);
      expect(s.options, s.id).toContain(s.answer[0]);
      for (const o of s.options) expect(askHeld(s, o, 'none'), `${s.id}: ${o}`).toBe(s.answer.includes(o));
      for (const o of s.options) expect(Number.isInteger(o), `${s.id}: ${o}`).toBe(true);
      expect(s.after, s.id).toBeTruthy();
      expect(s.words?.card, `${s.id}: its own words (A10)`).toBeTruthy();
      expect(stringsIn(askWords(s)).join(' '), s.id).not.toMatch(/planche|tient|effondre/i);
    }
  });

  it('opens on the island’s own situation: Awa’s balance, 3x + 2 = x + 8 — a basket weighs 3 kg', () => {
    const s = steps[0];
    expect(s.kind).toBe('situation');
    expect(s.id).toBe('situation');
    expect(s.bridge).toBeUndefined();
    expect(situationProof(s, boardAskOf({}, 'tunable-world'))).toBe('none');
    // its numbers ARE the island's (world/yard.js › STATIONS.awa: the clues Lx, Lc, Rx, Rc)
    const clue = Object.fromEntries(STATIONS.awa.text.filter((p) => p?.clue).map((p) => [p.clue, p.n]));
    expect(ISLAND).toEqual({ a: clue.Lx, b: clue.Lc, c: clue.Rx, d: clue.Rc });
    expect(one(3, 2, 1, 8)).toBe(3);
    expect(FACTS.situation).toEqual({ x: 3, value: 11 });
    expect(s.after).toContain('$3x + 2 = x + 8$');
    expect(s.after).toContain('$2x = 6$, donc $x = 3$');
    expect(s.after).toContain('$11$ kg');
    expect(3 * 3 + 2).toBe(3 + 8);
    expect(s.facts.length).toBeLessThanOrEqual(4);
  });

  it('key 1 — 86 € shared, 18 € more: the younger has 34 €; three ribbons 3(x + 5) = 39: the blue one is 8 cm', () => {
    const s = step('partage');
    expect(one(2, 18, 0, 86)).toBe(34);
    expect(s.answer).toEqual([34]);
    expect(FACTS.partage).toEqual({ x: 34, elder: 52, half: 43 });
    expect(s.after).toContain('$x + (x + 18) = 86$');
    expect(s.after).toContain('$2x = 68$');
    const r = step('rubans');
    expect(one(3, 15, 0, 39)).toBe(8);
    expect(r.answer).toEqual([8]);
    expect(r.after).toContain('$3(x + 5) = 39$');
    // without the brackets: 3x + 5 = 39 has no whole solution — the slip leads nowhere on the cards
    expect(tryAll(3, 5, 0, 39)).toEqual([]);
    expect(FIGURES.rubans.parts).toHaveLength(3);
  });

  it('key 2 — 3x + 12 = x + 40 gives 14 kg (13: both signs kept, 28: two cartons); 4(x − 3) = x + 21 gives 11', () => {
    const s = step('balance');
    expect(one(3, 12, 1, 40)).toBe(14);
    expect(s.answer).toEqual([14]);
    expect(one(4, 0, 0, 52)).toBe(13); // 3x + x = 40 + 12
    expect(FACTS.balance).toEqual({ x: 14, slip: 13, two: 28 });
    expect(s.after).toContain('$2x + 12 = 40$');
    expect(s.after).toContain('$2x = 28$');
    const l = step('livres');
    expect(one(4, -12, 1, 21)).toBe(11);
    expect(one(4, -3, 1, 21)).toBe(8); // the bracket forgotten
    expect(one(3, 12, 0, 21)).toBe(3); // 12 taken away instead of added
    expect(l.answer).toEqual([11]);
    expect(FACTS.livres).toEqual({ x: 11, forgot: 8, sign: 3 });
    expect(l.after).toContain(`$${expand(4, 1, -3)} = x + 21$`);
    expect(l.after).toContain('$3x = 33$');
  });

  it('key 3 — 3x + 9 = 5x − 21: x = 15 makes both members 54, and two tickets cost 30 €', () => {
    const s = step('patinoire');
    expect(one(3, 9, 5, -21)).toBe(15);
    expect(3 * 15 + 9).toBe(54);
    expect(5 * 15 - 21).toBe(54);
    expect(s.answer).toEqual([30]);
    expect(FACTS.patinoire).toEqual({ x: 15, asked: 30, value: 54 });
    expect(s.after).toContain('$3 \\times 15 + 9 = 54$');
    expect(s.after).toContain('$5 \\times 15 - 21 = 54$');
    expect(s.options).toEqual(expect.arrayContaining([15, 54])); // the value of x, and the price of each way: not the answer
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
    const bank = readBank('mettre-un-probleme-en-equation');
    const stories = storiesOf({ unitOf: 'mettre-un-probleme-en-equation' });
    const island = readFileSync(new URL('../world/yard.js', import.meta.url), 'utf8');
    // every equation of the board: no line of the bank holds its two constants together
    for (const [b, d] of [
      [18, 86],
      [15, 39],
      [12, 40],
      [21, 12],
      [9, 21],
    ])
      expect(collisions(bank, [b, d], { stories }).bankLines, `${b} ; ${d}`).toEqual([]);
    // the island's own equations are not the board's: Awa 3x + 2 = x + 8, Malo 4x = x + 12, W1 x + (x + 15) = 71
    expect(island).toMatch(/more: 15, total: 71/);
    // the opening situation quotes Awa's problem on purpose (checked above): every other step keeps its own
    const said = stringsIn(steps.filter((x) => x.kind !== 'situation')).join(' ');
    for (const e of ['3x + 2 = x + 8', '4x = x + 12', '(x + 15) = 71']) expect(said).not.toContain(e);
  });
});

describe('Mettre un problème en équation — the tablets of the student’s island', () => {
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

describe('Mettre un problème en équation — the written memo', () => {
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
    expect(MEMO.openings.map((o) => o.id)).toEqual(['awa', 'partage', 'abonnement', 'rectangle']);
    expect(MEMO.openings.filter((o) => o.board).map((o) => o.id)).toEqual(['awa']);
    // the board's opening IS the board's first step: its title, its numbers, its question — its tape shows no answer
    const open = MEMO.openings[0];
    const sit = SCRIPT.steps[0];
    expect(sit.kind).toBe('situation');
    expect(open.title).toBe(sit.title);
    expect(open.story).toBe(sit.text);
    expect(open.ask).toBe(sit.question);
    for (const n of [ISLAND.a, ISLAND.b, ISLAND.c, ISLAND.d]) expect(open.story, `${n}`).toContain(`$${n}$`);
    expect(JSON.stringify(open.figure)).not.toMatch(new RegExp(`\\b${FACTS.situation.x} kg`)); // 3 kg: the answer
    // the truth 3x + 2 = x + 8 → x = 3; the slip that forgets the other pan's basket: 3x = 6 → 2
    expect(one(ISLAND.a, ISLAND.b, ISLAND.c, ISLAND.d)).toBe(3);
    expect(one(ISLAND.a, ISLAND.b, 0, ISLAND.d)).toBe(2);
    expect(open.expect).toContain('trouvent 2 kg');
    expect(open.expect).toContain('pèse 3 kg');
    expect(open.expect).toContain('$2x = 6$');
    expect(MEMO.openings[1].figure).toEqual(FIGURES.partage); // the board's first station, the same tape
    for (const o of MEMO.openings) {
      expect(validateArcTape(o.figure), o.id).toEqual([]);
      expect(openingFacts(o).a, o.id).toBeNull();
    }
    const { abonnement: A, rectangle: R } = MEMO_BOARD;
    expect(one(A.each, 0, A.then, A.card)).toBe(6);
    expect(MEMO.openings[2].why).toContain('$x = 6$');
    expect(one(4, 2 * R.more, 0, R.perimeter)).toBe(9);
    expect(MEMO.openings[3].why).toContain('9 cm sur 16 cm');
    expect(MEMO.openings[1].expect).toContain(`${BOARD.partage.total / 2} €`);
  });

  it('anticipates answers (right and wrong) with a question to check and one to push forward', () => {
    expect(MEMO.anticipated.filter((a) => a.kind === 'miss').length).toBeGreaterThanOrEqual(3);
    expect(MEMO.anticipated.some((a) => a.kind === 'right')).toBe(true);
    for (const a of MEMO.anticipated) {
      expect(a.assess, a.says).toBeTruthy();
      expect(a.advance, a.says).toBeTruthy();
      expect(a.assess).not.toBe(a.advance);
    }
  });

  it('writes only true equalities: the criteria, the exit ticket, the extension', () => {
    for (const c of [...MEMO.criteria, ...MEMO.exit].map((x) => x.check)) {
      expect(one(c.a, c.b, c.c, c.d)).toBe(c.x);
      if (c.asked != null) expect(c.asked % c.x).toBe(0);
    }
    expect(MEMO.exit[2].check.asked).toBe(4 * 16);
    expect(MEMO.exit[2].a).toContain('$60 = 60$');
    expect(3 * 16 + 12).toBe(5 * 16 - 20);
    const { consecutiveFirst, everyX, ownEquation } = MEMO.extendCheck;
    expect(one(3, 3, 0, 141)).toBe(consecutiveFirst);
    expect(tryAll(everyX, 5, 2, 5)).toHaveLength(201); // true for every x tried
    expect(one(4, 3, 2, 15)).toBe(ownEquation);
    expect(MEMO.written[1]).toContain('$2x = 28$');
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

describe('Mettre un problème en équation — the class test', () => {
  const CLASS_TEST = JSON.parse(
    readFileSync(
      new URL(
        '../../../../../../../../../../content/class-tests/3e/mettre-un-probleme-en-equation.json',
        import.meta.url,
      ),
      'utf8',
    ),
  );
  const all = [...CLASS_TEST.start, ...CLASS_TEST.end, ...CLASS_TEST.pool];

  it('has its shape: ids, items, two teasers each paired at the end, a check on every question', () => {
    expect(CLASS_TEST).toMatchObject({ lesson: 'mettre-un-probleme-en-equation', grade: '3e', version: 1 });
    expect(new Set(all.map((x) => x.id)).size).toBe(all.length);
    const teasers = CLASS_TEST.start.filter((x) => x.teaser).map((x) => x.id);
    expect(teasers).toHaveLength(2);
    expect(CLASS_TEST.end.filter((x) => x.pairOf).map((x) => x.pairOf)).toEqual(teasers);
    for (const x of all) {
      expect(['3e.m1.r13', '4e.m1.r12', '4e.m1.r13', '3e.m1.r11'], x.id).toContain(x.item);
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
      if (c.type === 'solve') expect(one(c.a, c.b, c.c, c.d) * (c.times ?? 1), x.id).toBe(x.answer);
      else if (c.type === 'verify') expect(c.a * c.x + c.b === c.c * c.x + c.d, x.id).toBe(x.answer);
      else if (c.type === 'expand') expect(x.options[x.answer], x.id).toBe(`$${expand(c.k, c.p, c.q)}$`);
      else if (c.type === 'step') expect(x.options[x.answer], x.id).toBe(`$${c.a - c.c}x + ${c.b} = ${c.d}$`);
      else if (c.type === 'translate') {
        // the right writing gives the statement's value for a trial number; every other option does not
        const at = (o, v) => {
          const t = o.replace(/[$\s]/g, '');
          const k = (m) => (m === '' ? 1 : Number(m));
          let m = /^(\d*)\(x([+-]\d+)\)$/.exec(t);
          if (m) return k(m[1]) * (v + Number(m[2]));
          m = /^(\d*)x([+-]\d+)$/.exec(t);
          if (m) return k(m[1]) * v + Number(m[2]);
          m = /^x\^\{?2\}?([+-]\d+)$/.exec(t);
          if (m) return v * v + Number(m[1]);
          throw new Error(`${x.id}: an option the test cannot read: ${o}`);
        };
        x.options.forEach((o, i) => expect(at(o, c.x) === c.value, `${x.id}: ${o}`).toBe(i === x.answer));
      } else throw new Error(`${x.id}: a check type the test does not know`);
    }
  });
});
