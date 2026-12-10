import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { SCRIPT, BOARD, KEYS, FACTS, FIGURES, ISLAND } from './script';
import { TERRACE } from '../world/yard';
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
import { readBank } from '../../../../../../common/gameworld/kit/authoring/test/bank';

/** « La leçon au tableau » of lesson 4 of « Résoudre des équations »: every number the board says is computed here. */
const KINDS = ['situation', 'ask', 'name', 'trace'];
const steps = SCRIPT.steps;
const asks = steps.filter((s) => s.kind === 'ask');
const names = steps.filter((s) => s.kind === 'name');
const step = (id) => steps.find((s) => s.id === id);

/** Computed apart: the numbers from −200 to 200, by steps of 0,05, whose square plus c, times k, makes rhs. */
const near = (a, b) => Math.abs(a - b) < 1e-9;
const solve = (k, c, rhs) => {
  const out = [];
  for (let i = -4000; i <= 4000; i += 1) {
    const x = i / 20;
    if (near(k * x * x + c, rhs)) out.push(x);
  }
  return out;
};
/** A card's number: « −1,5 » is −1.5. */
const num = (t) => Number(String(t).replace('−', '-').replace(',', '.'));
/** The length of a side of a figure (its points' distance). */
const side = (fig, p, q) => Math.hypot(fig.points[q][0] - fig.points[p][0], fig.points[q][1] - fig.points[p][1]);

/** The words of each key's NAME: none may stand on the board before its naming station. */
const FORBIDDEN = {
  combien: ['deux solutions', 'aucune', 'signe'],
  racines: ['racine', '√'],
  ramener: ['isole'],
};

describe('Résoudre l’équation x² = a — the script of the lesson on the board', () => {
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
      expect(new Set(s.options).size, s.id).toBe(s.options.length);
      expect(s.answer.length, s.id).toBeGreaterThan(0);
      expect(s.answer.length, s.id).toBeLessThan(s.options.length);
      for (const a of s.answer) expect(s.options, `${s.id}: ${a}`).toContain(a);
      for (const o of s.options) expect(askHeld(s, o, 'none'), `${s.id}: ${o}`).toBe(s.answer.includes(o));
      // a card is plain text on the board: a whole number, or a short word with no LaTeX and no hyphen for a minus
      for (const o of s.options) expect(String(o), `${s.id}: ${o}`).not.toMatch(/[$\\-]/);
      expect(s.after, s.id).toBeTruthy();
      expect(s.words?.card, `${s.id}: its own words (A10)`).toBeTruthy();
      expect(stringsIn(askWords(s)).join(' '), s.id).not.toMatch(/planche|tient|effondre/i);
    }
  });

  it('opens on the island’s own situation: the terrace of 49 m², side 7 m — and −7 has the square 49 too', () => {
    const s = steps[0];
    expect(s.kind).toBe('situation');
    expect(s.id).toBe('situation');
    expect(s.bridge).toBeUndefined();
    expect(situationProof(s, boardAskOf({}, 'tunable-world'))).toBe('none');
    // its number IS the island's (world/yard.js › TERRACE)
    expect(ISLAND.terrace).toBe(TERRACE);
    expect(solve(1, 0, 49)).toEqual([-7, 7]);
    expect(FACTS.situation).toEqual({ side: 7 });
    expect(s.after).toContain('$7 \\times 7 = 49$');
    expect(s.after).toContain('$(-7) \\times (-7) = 49$');
    // its figure: a plane figure drawn at a size that answers nothing
    expect(validateGeoFigure(s.figure)).toEqual([]);
    expect(boardFigure(s.figure)?.kind).toBe('plane');
    expect(side(s.figure, 'A', 'B')).not.toBe(7);
    expect(s.facts.length).toBeLessThanOrEqual(4);
  });

  it('key 1 — the garden of 324 m²: two numbers have the square 324, 18 and −18; the figure is drawn at 4', () => {
    const s = step('jardin');
    expect(solve(1, 0, 324)).toEqual([-18, 18]);
    expect(s.answer).toEqual([solve(1, 0, BOARD.jardin.area).length]);
    expect(FACTS.jardin).toEqual({ count: 2, side: 18 });
    expect(s.after).toContain('$18^2 = 324$');
    expect(s.after).toContain('$(-18)^2 = 324$');
    expect(side(FIGURES.jardin, 'A', 'B')).toBe(4);
    expect(4 * 4).not.toBe(324);
  });

  it('key 1 — x² = 0, x² = −20, x² = 1,44: a number fits the first and the last only', () => {
    const s = step('trois');
    expect(solve(1, 0, 0)).toEqual([0]);
    expect(solve(1, 0, -20)).toEqual([]);
    expect(solve(1, 0, 1.44)).toEqual([-1.2, 1.2]);
    // each card is the value of the square, a = 0, −20, 1,44 (a plain card: no « x² » it cannot draw)
    expect(s.options).toEqual(['0', '−20', '1,44']);
    expect(s.answer).toEqual(['0', '1,44']);
    for (const o of s.options) expect(solve(1, 0, num(o)).length > 0, o).toBe(s.answer.includes(o));
    expect(s.words.card).toBe('Le carré vaut');
    // no question or card of the board writes a Unicode square: it is plain text, never KaTeX
    for (const a of asks) {
      expect(a.question, a.id).not.toMatch(/²/);
      for (const o of a.options) expect(String(o), a.id).not.toMatch(/²/);
    }
    expect(s.after).toContain('$1{,}2^2 = 1{,}44$');
  });

  it('key 2 — x² = 2,25: −1,5 and 1,5; the card 1,125 is the half, its square 1,265625', () => {
    const s = step('nappe');
    expect(solve(1, 0, 2.25)).toEqual([-1.5, 1.5]);
    expect(s.answer).toEqual(['−1,5', '1,5']);
    for (const o of s.options) expect(near(num(o) ** 2, 2.25), o).toBe(s.answer.includes(o));
    expect(FACTS.nappe).toEqual({ roots: [-1.5, 1.5], side: 1.5, half: 1.125 });
    expect(1.125 * 1.125).toBe(1.265625);
    expect(s.after).toContain('$1{,}125 \\times 1{,}125 = 1{,}265625$');
    expect(s.after).toContain('$(-1{,}5)^2 = 2{,}25$');
  });

  it('key 3 — 7x² = 112: x² = 16, so −4 and 4; the card 16 is x², the card 105 subtracts 7', () => {
    const s = step('dalles');
    expect(solve(7, 0, 112)).toEqual([-4, 4]);
    expect(s.answer).toEqual(['−4', '4']);
    for (const o of s.options) expect(near(7 * num(o) ** 2, 112), o).toBe(s.answer.includes(o));
    expect(FACTS.dalles).toEqual({ square: 16, roots: [-4, 4], sub: 105 });
    expect(s.after).toContain('$x^2 = 16$');
    // seven tiles drawn, each a square of side 2: the drawing gives no length
    const f = FIGURES.dalles;
    expect(f.polygons).toHaveLength(7);
    for (const p of f.polygons) expect(side(f, p.points[0], p.points[1])).toBe(side(f, p.points[1], p.points[2]));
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
      readBank('equation-x-carre-egal-a')
        .sheets.map((x) => x.text)
        .join('\n'),
    );
    const island = flat(readFileSync(new URL('../world/yard.js', import.meta.url), 'utf8'));
    for (const e of [
      'x^2=324',
      'x^2=-20',
      'x^2=1,44',
      'x^2=2,25',
      '7x^2=112',
      'x^2=0,49',
      'x^2+5=1',
      'x^2=361',
      'x^2+30=5',
      '2x^2=288',
    ]) {
      expect(bank, e).not.toContain(e);
      expect(island, e).not.toContain(e);
    }
    // the island's terrace stays its own
    expect(island).toContain('TERRACE=49');
  });
});

describe('Résoudre l’équation x² = a — the tablets of the student’s island', () => {
  const rules = (() => {
    try {
      const yard = readFileSync(new URL('../world/yard.js', import.meta.url), 'utf8');
      const K = Object.fromEntries(
        [.../const K = \{([^}]+)\}/.exec(yard)[1].matchAll(/(\w+): '([^']+)'/g)].map((m) => [m[1], m[2]]),
      );
      return Object.fromEntries(
        [...yard.matchAll(/id: K\.(\w+),\s*name: '([^']+)',\s*rule: '([^']+)'/g)].map((m) => [
          K[m[1]],
          { title: m[2], lines: m[3].split('\\n').map((l) => l.replace(/\\\\/g, '\\')) },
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

describe('Résoudre l’équation x² = a — the written memo', () => {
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
    expect(MEMO.openings.map((o) => o.id)).toEqual(['terrasse', 'jardin', 'carreau', 'nombre']);
    expect(MEMO.openings.filter((o) => o.board).map((o) => o.id)).toEqual(['terrasse']);
    // the board's opening IS the board's situation: its title, its story, its question, its figure
    const open = MEMO.openings[0];
    const sit = SCRIPT.steps[0];
    expect(sit.kind).toBe('situation');
    expect(open.title).toBe(sit.title);
    expect(open.story).toBe(sit.text);
    expect(open.ask).toBe(sit.question);
    expect(open.story).toContain(`$${ISLAND.terrace}$`);
    expect(open.figure).toEqual(FIGURES.situation);
    // its figure gives no answer: the side is drawn at another length and no caption says 7
    expect(side(open.figure, 'A', 'B')).not.toBe(Math.sqrt(ISLAND.terrace));
    expect(String(open.figure.caption)).not.toMatch(/\b7\b/);
    // what the class finds: 7 and −7, both of square 49
    expect(solve(1, 0, ISLAND.terrace)).toEqual([-7, 7]);
    expect(open.expect).toContain('$7 \\times 7 = 49$');
    expect(open.expect).toContain('$-7$');
    // the former board opening stays, off the board
    expect(MEMO.openings[1].figure).toEqual(FIGURES.jardin);
    expect(MEMO.openings[1].why).toContain('première station');
    for (const o of MEMO.openings) {
      expect(validateGeoFigure(o.figure), o.id).toEqual([]);
      expect(openingFacts(o).a, o.id).toBeNull();
      expect(String(o.figure.caption), o.id).not.toMatch(/x²/);
    }
    const { carreau: C, nombre: M } = MEMO_BOARD;
    expect(solve(1, 0, C.area).map((x) => Math.round(x * 10) / 10)).toEqual([-0.7, 0.7]);
    expect(near(0.7 * 0.7, 0.49)).toBe(true);
    expect(MEMO.openings[2].why).toContain('$0{,}7^2 = 0{,}49$');
    expect(solve(1, M.c, M.rhs)).toEqual([]);
    expect(MEMO.openings[3].why).toContain(`$x^2 = ${M.rhs - M.c}$`);
    // the misses of the openings are wrong: 0,07² and 0,245² are not 0,49; (−2)² + 5 is not 1
    expect(near(0.07 ** 2, 0.49)).toBe(false);
    expect(near(0.245 ** 2, 0.49)).toBe(false);
    expect((-2) ** 2 + M.c).not.toBe(M.rhs);
  });

  it('anticipates answers (right and wrong) with a question to check and one to push forward', () => {
    expect(MEMO.anticipated.filter((a) => a.kind === 'miss').length).toBeGreaterThanOrEqual(3);
    expect(MEMO.anticipated.some((a) => a.kind === 'right')).toBe(true);
    for (const a of MEMO.anticipated) {
      expect(a.assess, a.says).toBeTruthy();
      expect(a.advance, a.says).toBeTruthy();
      expect(a.assess).not.toBe(a.advance);
    }
    // the misses are wrong: 162² is not 324; 105 is not 112 ÷ 7; no number has the square −20
    expect(162 * 162).not.toBe(324);
    expect(112 / 7).not.toBe(105);
    expect(solve(1, 0, -20)).toEqual([]);
    // the push of the right one: 3x² = 300 has two whole solutions
    expect(solve(3, 0, 300)).toEqual([-10, 10]);
  });

  it('writes only true equalities: the criteria, the exit ticket, the extension', () => {
    for (const c of [...MEMO.criteria, ...MEMO.exit].map((x) => x.check))
      expect(solve(c.k, c.c, c.rhs)).toEqual(c.roots);
    const { shifted, single, ownA } = MEMO.extendCheck;
    const sh = [];
    for (let x = -50; x <= 50; x += 1) if ((x - 3) ** 2 === 16) sh.push(x);
    expect(sh).toEqual(shifted);
    expect(solve(1, 0, single)).toEqual([0]);
    expect(near(0.3 * 0.3, ownA)).toBe(true);
    expect(MEMO.written[1]).toContain('$1{,}5$ et $-1{,}5$');
    expect(MEMO.written[2]).toContain('$x^2 = 16$');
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

describe('Résoudre l’équation x² = a — the class test', () => {
  const CLASS_TEST = JSON.parse(
    readFileSync(
      new URL('../../../../../../../../../../content/class-tests/3e/equation-x-carre-egal-a.json', import.meta.url),
      'utf8',
    ),
  );
  const all = [...CLASS_TEST.start, ...CLASS_TEST.end, ...CLASS_TEST.pool];
  /** The real solutions of k·x² + c = rhs, the smaller first (computed by the sign, apart from `solve`). */
  const roots = ({ k, c, rhs }) => {
    const a = (rhs - c) / k;
    return a < 0 ? [] : a === 0 ? [0] : [-Math.sqrt(a), Math.sqrt(a)];
  };
  /** How an option writes the solutions: « $-17$ et $17$ », « $-\sqrt{7}$ et $\sqrt{7}$ », « Aucune solution ». */
  const written = (c) => {
    const rs = roots(c);
    if (rs.length === 0) return 'Aucune solution';
    if (rs.length === 1) return `$${rs[0]}$ seulement`;
    const a = (c.rhs - c.c) / c.k;
    return Number.isInteger(rs[1]) ? `$${rs[0]}$ et $${rs[1]}$` : `$-\\sqrt{${a}}$ et $\\sqrt{${a}}$`;
  };

  it('has its shape: ids, items, two teasers each paired at the end, a check on every question', () => {
    expect(CLASS_TEST).toMatchObject({ lesson: 'equation-x-carre-egal-a', grade: '3e', version: 1 });
    expect(new Set(all.map((x) => x.id)).size).toBe(all.length);
    const teasers = CLASS_TEST.start.filter((x) => x.teaser).map((x) => x.id);
    expect(teasers).toHaveLength(2);
    expect(CLASS_TEST.end.filter((x) => x.pairOf).map((x) => x.pairOf)).toEqual(teasers);
    for (const x of all) {
      expect(['3e.m1.r15', '4e.m1.r05', '3e.m1.r14', '3e.m1.r13'], x.id).toContain(x.item);
      expect(['choice', 'truefalse', 'number'], x.id).toContain(x.kind);
      expect(x.check?.type, x.id).toBeTruthy();
      if (x.kind === 'choice') {
        expect(x.options.length, x.id).toBeGreaterThanOrEqual(2);
        expect(x.options.length, x.id).toBeLessThanOrEqual(6);
        expect(new Set(x.options).size, x.id).toBe(x.options.length);
        expect(Number.isInteger(x.answer) && x.options[x.answer], x.id).toBeTruthy();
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
      if (c.type === 'sqrt') {
        const r = Math.sqrt(c.a);
        if (x.kind === 'number') expect(r, x.id).toBe(x.answer);
        if (x.kind === 'choice') {
          const picked = num(x.options[x.answer].replace(/[${}]/g, ''));
          expect(near(picked, r), x.id).toBe(true);
          for (const [i, o] of x.options.entries())
            if (i !== x.answer) expect(near(num(o.replace(/[${}]/g, '')) ** 2, c.a), `${x.id}: ${o}`).toBe(false);
        }
      } else if (c.type === 'square') expect(c.n * c.n === c.claimed, x.id).toBe(x.answer);
      else if (c.type === 'sqrtInteger') expect(Number.isInteger(Math.sqrt(c.a)), x.id).toBe(x.answer);
      else if (c.type === 'linear') expect(-c.b / c.a, x.id).toBe(x.answer);
      else if (c.type === 'product') {
        const rs = [-c.f1[1] / c.f1[0], -c.f2[1] / c.f2[0]].sort((p, q) => p - q);
        expect(x.options[x.answer], x.id).toBe(`$${rs[0]}$ et $${rs[1]}$`);
      } else if (c.type === 'count') {
        const n = roots(c).length;
        expect(solve(c.k, c.c, c.rhs).length <= n, x.id).toBe(true);
        if (x.kind === 'number') expect(n, x.id).toBe(x.answer);
        if (x.kind === 'truefalse') expect(n === c.claimed, x.id).toBe(x.answer);
      } else if (c.type === 'roots') {
        const rs = roots(c);
        if (x.kind === 'choice') expect(x.options[x.answer], x.id).toBe(written(c));
        if (c.ask === 'positive') expect(rs[1], x.id).toBe(x.answer);
        if (Number.isInteger(rs[1] ?? 0)) expect(solve(c.k, c.c, c.rhs), x.id).toEqual(rs);
      } else if (c.type === 'isRoot') expect(near(c.k * c.x * c.x + c.c, c.rhs), x.id).toBe(x.answer);
      else throw new Error(`${x.id}: a check type the test does not know`);
    }
  });
});
