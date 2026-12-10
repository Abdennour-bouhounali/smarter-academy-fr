import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { SCRIPT, BOARD, KEYS, FACTS, OPENING, lin, signed, groupsOf } from './script';
import { MEMO, MEMO_FACTS } from './memo';
import { lesson } from '../world';
import { ORDER } from '../world/yard';
import { MOMENTS } from '../../../../../../../features/classSession/boardLessons';
import { openingFacts, partKeys } from '../../../../../../../features/classSession/lessonMemos';
import {
  askProof,
  askHeld,
  askRight,
  askWords,
  groupsOf as railGroups,
  denseTablet,
  situationProof,
  boardAskOf,
} from '../../../../../../../features/classSession/lessonScripts';
import { boardFigure } from '../../../../../../../features/classSession/boardFigure';
import { validateGeoFigure } from '../../../../../../common/components/geoFigure';
import {
  typographyErrors,
  agreementErrors,
  stringsIn,
  readText,
} from '../../../../../../common/gameworld/kit/authoring/test/suites';
import { readBank } from '../../../../../../common/gameworld/kit/authoring/test/bank';

/** « La leçon au tableau » of lesson 1 of « Développer et factoriser »: every number the board says is computed here. */
const KINDS = ['situation', 'ask', 'name', 'trace'];
const steps = SCRIPT.steps;
const asks = steps.filter((s) => s.kind === 'ask');
const names = steps.filter((s) => s.kind === 'name');
const step = (id) => steps.find((s) => s.id === id);

/** Computed APART: an expression a·x + b is evaluated at several values of x, never expanded with the script's helpers. */
const at = ([a, b], x) => a * x + b;
const XS = [-3, -1, 0, 1, 2, 5];
/** Two expressions are equal when they agree on every value tried (two linear expressions: two values would do). */
const same = (f, u) => XS.every((x) => f(x) === at(u, x));
/** A card's signed number read back (« −9 » → -9). */
const card = (s) => Number(String(s).replace('−', '-'));

/** The words of each key's NAME: none may stand on the board before its naming station. */
const FORBIDDEN = {
  oppose: ['opposé', 'retour', 'chaque terme'],
  parenthese: ['parenthèse', 'supprimer'],
  'facteur-negatif': ['facteur négatif', 'moins par moins'],
};

describe('L’opposé d’une expression — the script of the lesson on the board', () => {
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
    expect(railGroups(SCRIPT)).toHaveLength(KEYS.length + 1); // one group per key and ONE copybook group
  });

  it('opens on the yard’s own situation: its order 2x + 3, cancelled — a plain card with its slabs, never a bridge', () => {
    const s = steps[0];
    expect(s.kind).toBe('situation');
    expect(steps.filter((x) => x.kind === 'situation')).toHaveLength(1);
    expect(s.bridge).toBeUndefined();
    expect(situationProof(s, boardAskOf(lesson, 'bd-festival'))).toBe('none');
    // the yard's numbers, read from the yard itself
    expect(OPENING).toEqual([ORDER.filter((o) => o.k === 'strip').length, ORDER.filter((o) => o.k === 'unit').length]);
    expect(OPENING).toEqual([2, 3]);
    expect(s.text).toContain('$2x + 3$');
    expect(s.facts).toHaveLength(3);
    expect(s.facts[0]).toBe('$2x + 3$');
    // the figure: the order slab by slab, nothing taken back yet (the answer is not on it)
    expect(validateGeoFigure(s.figure)).toEqual([]);
    expect(boardFigure(s.figure)?.kind).toBe('plane');
    expect(s.figure.polygons).toHaveLength(OPENING[0] + OPENING[1]);
    expect(s.figure.polygons.filter((p) => p.tone === 'rose')).toHaveLength(0);
    // what the class finds, computed: the slip leaves nothing
    expect(XS.every((x) => at(OPENING, x) + at(FACTS.opening.slip, x) === 0)).toBe(true);
    expect(s.after).toContain('$-2x - 3$');
    expect(s.after).toContain('$(2x + 3) + (-2x - 3) = 0$');
  });

  it('every ask CARRIES its figure (the slabs of its order): no plank bridge under its cards, a card agrees when it is the answer', () => {
    for (const s of asks) {
      expect(validateGeoFigure(s.figure), s.id).toEqual([]);
      expect(boardFigure(s.figure)?.kind, s.id).toBe('plane');
      // the slab yard's content gives the board no `boardAsk`: the figure alone keeps the bridge away
      expect(askProof(s, lesson.boardAsk), s.id).toBe('none');
      expect(s.options.length, s.id).toBeLessThanOrEqual(6);
      expect(new Set(s.options).size, s.id).toBe(s.options.length);
      expect(s.answer, s.id).toHaveLength(1);
      expect(s.options, s.id).toContain(s.answer[0]);
      for (const o of s.options) expect(askHeld(s, o, 'none'), `${s.id}: ${o}`).toBe(s.answer.includes(o));
      expect(askRight(s, s.answer)).toBe(true);
      expect(s.after, s.id).toBeTruthy();
      // the board writes the question and the cards as plain text: no formula there
      expect(s.question, s.id).not.toContain('$');
      for (const t of [...s.options, ...stringsIn(askWords(s))]) expect(t, s.id).not.toMatch(/\$|\\/);
      // the cards speak of slabs, never of planks (A10)
      expect(stringsIn(askWords(s)).join(' ')).not.toMatch(/planche|tient|effondre/i);
    }
  });

  it('draws each order slab by slab: as many rectangles as slabs, the hatched ones « à retirer »', () => {
    const count = (u) => Math.abs(u[0]) + Math.abs(u[1]);
    const away = (u) => (u[0] < 0 ? Math.abs(u[0]) : 0) + (u[1] < 0 ? Math.abs(u[1]) : 0);
    const drawn = {
      annuler: [BOARD.cancel],
      'annuler-hachurees': [BOARD.mixed],
      rendre: [BOARD.part.table, BOARD.part.back],
      'rendre-hachurees': [BOARD.partMixed.table, BOARD.partMixed.back],
      'deux-clients': [BOARD.twice.of, BOARD.twice.of],
      'trois-clients': [BOARD.thrice.table, BOARD.thrice.of, BOARD.thrice.of, BOARD.thrice.of],
    };
    for (const [id, list] of Object.entries(drawn)) {
      const f = step(id).figure;
      expect(f.polygons, id).toHaveLength(list.reduce((s, u) => s + count(u), 0));
      expect(
        f.polygons.filter((p) => p.tone === 'rose'),
        id,
      ).toHaveLength(list.reduce((s, u) => s + away(u), 0));
      // every corner is unnamed
      expect([...f.hidden].sort(), id).toEqual(Object.keys(f.points).sort());
    }
    expect(groupsOf([4, -9])).toEqual([
      ['strip', 4, false],
      ['unit', 9, true],
    ]);
  });

  it('writes the expressions as LaTeX and the cards with a true minus sign', () => {
    expect(lin([4, -9])).toBe('4x - 9');
    expect(lin([-1, 3])).toBe('-x + 3');
    expect(lin([1, -18])).toBe('x - 18');
    expect(lin([5, 0])).toBe('5x');
    expect(signed(-9)).toBe('−9');
    expect(signed(6)).toBe('+6');
  });

  it('key 1 — cancel 5x + 6: all 11 slabs come back; cancel 4x − 11: the 11 hatched slabs come back « à poser »', () => {
    const c = BOARD.cancel;
    expect(same((x) => -at(c, x), FACTS.cancel.slip)).toBe(true);
    expect(XS.every((x) => at(c, x) + at(FACTS.cancel.slip, x) === 0)).toBe(true);
    expect(step('annuler').answer).toEqual(['11']);
    expect(step('annuler').after).toContain('$(5x + 6) + (-5x - 6) = 0$');
    const m = BOARD.mixed;
    expect(same((x) => -at(m, x), FACTS.mixed.slip)).toBe(true);
    expect(card(step('annuler-hachurees').answer[0])).toBe(FACTS.mixed.slip[1]);
    expect(card(step('annuler-hachurees').answer[0])).toBe(11);
    expect(step('annuler-hachurees').after).toContain('$-4x + 11$');
  });

  it('key 2 — 8x + 7 − (3x + 2) leaves 5 small slabs; 6x + 1 − (2x − 5) leaves + 6, not − 4', () => {
    const p = BOARD.part;
    expect(same((x) => at(p.table, x) - at(p.back, x), FACTS.part.left)).toBe(true);
    expect(step('rendre').answer).toEqual([String(at(FACTS.part.left, 0))]);
    expect(step('rendre').answer).toEqual(['5']);
    expect(step('rendre').after).toContain('= 5x + 5$');
    const q = BOARD.partMixed;
    expect(same((x) => at(q.table, x) - at(q.back, x), FACTS.partMixed.left)).toBe(true);
    expect(card(step('rendre-hachurees').answer[0])).toBe(at(FACTS.partMixed.left, 0));
    expect(card(step('rendre-hachurees').answer[0])).toBe(6);
    // the slip of the first sign only is an other expression: it differs at x = 0
    expect(same((x) => at(q.table, x) - at(q.back, x), FACTS.partMixed.firstOnly)).toBe(false);
    expect(at(FACTS.partMixed.firstOnly, 0)).toBe(-4);
    expect(step('rendre-hachurees').after).toContain('= 4x + 6$');
  });

  it('key 3 — −2(3x − 7) = −6x + 14; 5x − 3(x + 4) leaves 2 strips', () => {
    const t = BOARD.twice;
    expect(same((x) => t.k * at(t.of, x), FACTS.twice.out)).toBe(true);
    expect(card(step('deux-clients').answer[0])).toBe(at(FACTS.twice.out, 0));
    expect(card(step('deux-clients').answer[0])).toBe(14);
    expect(step('deux-clients').after).toContain('= -6x + 14$');
    const r = BOARD.thrice;
    expect(same((x) => at(r.table, x) + r.k * at(r.of, x), FACTS.thrice.out)).toBe(true);
    // the number of x: the slope, (f(1) − f(0))
    const slope = at(r.table, 1) + r.k * at(r.of, 1) - (at(r.table, 0) + r.k * at(r.of, 0));
    expect(step('trois-clients').answer).toEqual([String(slope)]);
    expect(step('trois-clients').after).toContain('= 2x - 12$');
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
      const at0 = steps.indexOf(n);
      const before = stringsIn(steps.slice(0, at0).map(({ figure, ...rest }) => rest))
        .join(' ')
        .toLowerCase();
      for (const w of FORBIDDEN[n.tablet]) expect(before, `${n.tablet}: « ${w} »`).not.toContain(w);
    });
    const station = stringsIn(asks.map((s) => askWords(s)))
      .join(' ')
      .toLowerCase();
    for (const w of Object.values(FORBIDDEN).flat()) expect(station, w).not.toContain(w);
  });

  it('writes French: typography and agreement of every sentence of the script', () => {
    for (const t of stringsIn(SCRIPT)) {
      expect(typographyErrors(t), t).toEqual([]);
      expect(agreementErrors(t), t).toEqual([]);
      expect(t, t).not.toMatch(/\bfaux\b/i);
    }
  });

  it('uses expressions of its own: none of the exercise bank, the yard, the revision page or the knowledge sheets', () => {
    const norm = (s) =>
      s
        .replace(/\\\\/g, '\\')
        .replace(/\\,|\s|\$|\{|\}/g, '')
        .replace(/[−–]/g, '-');
    const bank = readBank('oppose-d-une-expression')
      .sheets.map((x) => norm(x.text))
      .join('\n');
    const own = ['../world/yard.js', '../revision.js', '../world/knowledge.js']
      .map((f) => norm(readFileSync(new URL(f, import.meta.url), 'utf8')))
      .join('\n');
    // every calculation the board asks, plus the memo's exit ticket — not the opening situation (`OPENING`), which
    // quotes the yard on purpose
    const { exit: X } = MEMO_FACTS;
    const asked = [
      ...FACTS.asked,
      `-(${lin(X.opposite)})`,
      `${lin(X.bracket.table)} - (${lin(X.bracket.back)})`,
      `${X.factor.k}(${lin(X.factor.of)})`,
    ];
    expect(asked).toHaveLength(9);
    const met = asked.flatMap((t) => {
      const e = norm(t).replace(/[+\-()]/g, (m) => `\\${m}`);
      const re = new RegExp(`(?<![0-9a-z.,])${e}(?![0-9])`);
      return [re.test(bank) ? `${t} in the bank` : null, re.test(own) ? `${t} in the lesson` : null];
    });
    expect(met.filter(Boolean)).toEqual([]);
    // the regular expression does find what the bank writes (the check is not blind)
    expect(new RegExp(norm('-(2x + 5)').replace(/[+\-()]/g, (m) => `\\${m}`)).test(bank)).toBe(true);
  });
});

describe('L’opposé d’une expression — the tablets of the student’s yard', () => {
  it('every tablet the board names exists in the yard, with what the board draws (title, lines, math, notes) and its recalled words', () => {
    const rules = lesson.rules;
    for (const id of KEYS) {
      expect(rules[id].title, id).toBeTruthy();
      expect(rules[id].lines.length, id).toBeGreaterThan(0);
      // LessonBoard.jsx › Name and Trace read `math` and `notes`
      expect(Array.isArray(rules[id].math), id).toBe(true);
      expect(Array.isArray(rules[id].notes), id).toBe(true);
      expect(denseTablet(rules[id]), id).toBe(false);
    }
    expect(names.every((s) => s.recall?.length)).toBe(true);
    for (const n of names) {
      const t = rules[n.tablet];
      const text = [...t.lines, ...(t.list ?? [])].join(' ');
      for (const w of n.recall) expect(text, `${n.tablet}: « ${w} » in its lines`).toContain(w);
    }
  });
});

describe('L’opposé d’une expression — the written memo', () => {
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

  it('proposes five openings, each drawn with its slabs, the board’s FIRST: its own situation, word for word', () => {
    expect(MEMO.openings).toHaveLength(5);
    expect(MEMO.openings.filter((o) => o.board).map((o) => o.id)).toEqual(['commande']);
    const [first] = MEMO.openings;
    const sit = step('situation');
    expect(first.title).toBe(sit.title);
    expect(first.ask).toBe(sit.question);
    expect(first.story).toContain(`$${lin(OPENING)}$`);
    expect(first.figure).toEqual(sit.figure);
    expect(first.figure.polygons).toHaveLength(OPENING[0] + OPENING[1]);
    expect(first.expect).toContain(`$${lin(FACTS.opening.slip)}$`);
    expect(MEMO.openings[1].figure).toEqual(step('annuler').figure);
    for (const o of MEMO.openings) {
      expect(validateGeoFigure(o.figure), o.id).toEqual([]);
      // a figure opening lays no plank: nothing to compute for the drawing
      expect(openingFacts(o).a, o.id).toBe(null);
      for (const k of ['title', 'story', 'ask', 'why', 'expect']) expect(o[k], `${o.id}.${k}`).toBeTruthy();
    }
    const { pair, numbers: n, lots } = MEMO_FACTS;
    expect(XS.every((x) => at(pair, x) + at([-pair[0], -pair[1]], x) === 0)).toBe(true);
    expect(n.table - (n.b - n.c)).toBe(9);
    expect(n.table - n.b - n.c).toBe(3);
    expect(n.table - (n.b + n.c)).toBe(3);
    expect(MEMO.openings[3].why).toContain('= 9$');
    expect(same((x) => lots.k * at(lots.of, x), [-2, -10])).toBe(true);
    expect(MEMO.openings[4].why).toContain('= -2x - 10$');
  });

  it('anticipates answers (right and wrong) with a question to check and one to push forward', () => {
    expect(MEMO.anticipated.filter((a) => a.kind === 'miss').length).toBeGreaterThanOrEqual(3);
    expect(MEMO.anticipated.some((a) => a.kind === 'right')).toBe(true);
    for (const a of MEMO.anticipated) {
      expect(a.assess, a.says).toBeTruthy();
      expect(a.advance, a.says).toBeTruthy();
      expect(a.assess).not.toBe(a.advance);
    }
    // the misses are wrong: each slip differs from the truth at x = 0
    const m = BOARD.mixed;
    expect(at([-m[0], m[1]], 0)).not.toBe(-at(m, 0));
    const t = BOARD.twice;
    expect(at([t.k * t.of[0], t.of[1]], 0)).not.toBe(t.k * at(t.of, 0));
    const r = BOARD.thrice;
    expect(at([r.table[0] - 3 * r.of[0], r.of[1]], 0)).not.toBe(at(r.table, 0) + r.k * at(r.of, 0));
  });

  it('writes only true equalities: the criteria, the exit ticket, the extension', () => {
    for (const c of [...MEMO.criteria, ...MEMO.exit].map((x) => x.check)) {
      if (c.opposite) expect(same((x) => -at(c.expr, x), c.opposite)).toBe(true);
      if (c.left) expect(same((x) => at(c.table, x) - at(c.back, x), c.left)).toBe(true);
      if (c.out) expect(same((x) => c.k * at(c.of, x), c.out)).toBe(true);
    }
    expect(MEMO.exit[1].a).toContain('= 7x + 6$');
    expect(MEMO.exit[2].a).toContain('$-5x + 10$');
    const { twice, nested, zeroAt } = MEMO.extendCheck;
    expect(same((x) => -(-at(twice, x)), twice)).toBe(true);
    expect(nested).toBe(9);
    expect(5 * zeroAt - 3 * (zeroAt + 4)).toBe(0);
    expect(MEMO.written[2]).toContain('$-4(3x - 2) = -12x + 8$');
  });

  it('writes French to the teacher: typography and agreement of every sentence', () => {
    for (const t of stringsIn(MEMO)) {
      expect(typographyErrors(t), t).toEqual([]);
      expect(agreementErrors(t), t).toEqual([]);
      expect(t, t).not.toMatch(/\bfaux\b/i);
    }
    // « vous » to the teacher (the questions he asks a student say « tu »: those are the student's)
    for (const p of MEMO.phases) expect(`${p.teacher} ${p.watch}`, p.moment).not.toMatch(/\b(tu|ton|ta|tes)\b/);
    expect(MEMO.phases.find((p) => p.moment === 'start').teacher).toMatch(/^Vous /);
  });
});
