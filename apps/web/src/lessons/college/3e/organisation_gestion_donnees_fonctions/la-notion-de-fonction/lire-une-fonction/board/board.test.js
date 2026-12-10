import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { SCRIPT, BOARD, KEYS, FACTS, OPENING } from './script';
import { MEMO, OPEN } from './memo';
import { YARD, TRACES } from '../world/yard';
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
import {
  typographyErrors,
  agreementErrors,
  stringsIn,
  readText,
} from '../../../../../../common/gameworld/kit/authoring/test/suites';
import { readBank, storiesOf, collisions } from '../../../../../../common/gameworld/kit/authoring/test/bank';
import CLASS_TEST from '../../../../../../../../../../content/class-tests/3e/lire-une-fonction.json';

/** « La leçon au tableau » of lesson 2 of « La notion de fonction »: every number the board says is computed here. */
const KINDS = ['situation', 'ask', 'name', 'trace'];
const steps = SCRIPT.steps;
const asks = steps.filter((s) => s.kind === 'ask');
const names = steps.filter((s) => s.kind === 'name');
const step = (id) => steps.find((s) => s.id === id);

/** Computed apart: the drone's altitude as a sum, x times 4 × (9 − x) — never the script's `d`. */
const altApart = (x) => {
  let s = 0;
  for (let i = 0; i < x; i += 1) s += 4 * (9 - x);
  return s;
};
/** The real x where 4x(9 − x) = y: x² − 9x + y/4 = 0, its discriminant 81 − y. */
const rootsApart = (y) => {
  const disc = 81 - y;
  if (disc < 0) return [];
  if (disc === 0) return [4.5];
  return [(9 - Math.sqrt(disc)) / 2, (9 + Math.sqrt(disc)) / 2];
};
/** The x where a broken line (points joined) is at height y. */
const crossings = (points, y) => {
  const out = [];
  for (let i = 1; i < points.length; i += 1) {
    const [[x0, y0], [x1, y1]] = [points[i - 1], points[i]];
    if (y0 !== y1 && (y - y0) * (y - y1) <= 0) out.push(x0 + ((y - y0) * (x1 - x0)) / (y1 - y0));
  }
  return [...new Set(out)];
};
const has = (fig, [x, y]) => fig.points.some(([a, b]) => a === x && b === y);

/** The words of each key's NAME: none may stand on the board before its naming station. */
const FORBIDDEN = {
  tableau: ['tableau', 'colonne', 'image'],
  image: ['axe horizontal'],
  antecedents: ['antécédent', 'touche la courbe'],
  sens: ['unité', 'axe vertical'],
};

describe('Lire une fonction — the script of the lesson on the board', () => {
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
    expect(steps.filter((s) => s.kind === 'trace')).toHaveLength(2);
    expect(groupsOf(SCRIPT)).toHaveLength(KEYS.length + 1);
  });

  it('opens on the gallery’s own situation — the phone’s battery — on its plain card, never a bridge', () => {
    const s = steps[0];
    expect(s).toMatchObject({ id: 'situation', kind: 'situation' });
    expect(steps.filter((x) => x.kind === 'situation')).toHaveLength(1);
    expect(s.bridge).toBeUndefined();
    expect(situationProof(s, boardAskOf(lesson, 'number-gallery'))).toBe('none');
    // the world's battery, 5x(8 − x) %, computed apart as a sum; the hour asked is the wall's first hour to compute
    const battery = (x) => {
      let v = 0;
      for (let i = 0; i < x; i += 1) v += 5 * (8 - x);
      return v;
    };
    expect(TRACES[0].ask).toContain(OPENING.x);
    expect(OPENING).toEqual({ shown: [0, 1, 2], x: 3, y: battery(3) });
    expect(battery(3)).toBe(75);
    expect(s.text).toContain('$f(x) = 5x(8 - x)$');
    expect(s.after).toContain('$f(3) = 5 \\times 3 \\times 5 = 75$');
    // its chart: the battery's points before the hour asked, never the answer's
    expect(validateStatementFigure(s.figure)).toEqual([]);
    expect(boardFigure(s.figure)?.kind).toBe('chart');
    for (const [x, y] of s.figure.points) expect(y, `${x}`).toBe(battery(x));
    expect(s.figure.points.some(([x]) => x === OPENING.x)).toBe(false);
  });

  it('every ask carries the drone’s curve — a line chart the practice space draws — so the board lays no plank under it', () => {
    for (const s of asks) {
      for (const f of [s.figure, s.figureAfter].filter(Boolean)) {
        expect(validateStatementFigure(f), s.id).toEqual([]);
        for (const [x, y] of f.points) expect(y, `${s.id}: ${x}`).toBe(altApart(x));
      }
      expect(boardFigure(s.figure)?.kind, s.id).toBe('chart');
      expect(askProof(s, undefined), s.id).toBe('none');
    }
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

  it('never shows a computed answer before the check; the reading stations show the whole curve, which is what is read', () => {
    const first = step('minute-par-minute');
    expect(has(first.figure, [3, 72])).toBe(false);
    expect(has(first.figureAfter, [3, 72])).toBe(true);
    const pts = step('quels-points');
    for (const p of [
      [4, 80],
      [5, 80],
    ]) {
      expect(has(pts.figure, p)).toBe(false);
      expect(has(pts.figureAfter, p)).toBe(true);
    }
    for (const id of ['lire-l-altitude', 'a-72-metres', 'la-phrase'])
      expect(step(id).figure.points.map(([x]) => x)).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8, 9]);
  });

  it('key 1 — d(x) = 4x(9 − x): d(3) = 72; of (4 ; 80), (5 ; 80), (6 ; 70) only the first two are on the curve', () => {
    const s = step('minute-par-minute');
    expect(altApart(3)).toBe(72);
    expect(s.answer).toEqual([72]);
    // the slips: 4 × 3 + 6, 4 × 9 − 3, 4 × 3 × 9 (the bracket forgotten)
    expect(s.options).toEqual([4 * 3 + 6, 4 * 9 - 3, 72, 4 * 3 * 9]);
    expect(s.text).toContain('$d(0) = 0$, $d(1) = 32$, $d(2) = 56$');
    expect(s.after).toContain('$d(3) = 4 \\times 3 \\times 6 = 72$');
    const p = step('quels-points');
    expect(p.answer).toEqual(['(4\u202f;\u00a080)', '(5\u202f;\u00a080)']);
    expect(p.options).toHaveLength(3);
    expect(altApart(6)).toBe(72);
    expect(p.after).toContain('$d(6) = 4 \\times 6 \\times 3 = 72$');
    expect(FACTS.values).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(altApart));
  });

  it('key 2 — read after 7 minutes: 56 m', () => {
    const s = step('lire-l-altitude');
    expect(s.answer).toEqual([altApart(7)]);
    expect(altApart(7)).toBe(56);
    expect(s.after).toContain('$d(7) = 4 \\times 7 \\times 2 = 56$');
  });

  it('key 3 — at 72 m: minutes 3 and 6, on the way up and on the way down', () => {
    const s = step('a-72-metres');
    expect(rootsApart(72)).toEqual([3, 6]);
    expect(s.answer).toEqual([3, 6]);
    expect(s.options.filter((x) => altApart(x) === 72)).toEqual([3, 6]);
  });

  it('key 4 — d(2) = 56 said with its units: 2 min on the time axis, 56 m on the altitude axis', () => {
    const s = step('la-phrase');
    expect(altApart(2)).toBe(56);
    expect(s.answer).toEqual(['2 min', '56 m']);
    expect(s.options).toHaveLength(4);
    expect(s.after).toContain('Au bout de 2 min, le drone vole à 56 m');
  });

  it('names each rule after the class has met it: the four keys in order, the copybook holds them in that order', () => {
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

  it('uses a curve of its own: not the battery, not the hike, none of the bank, the revision page or the knowledge sheets', () => {
    const flat = (t) => t.replace(/\\\\,|\\,|\s| | /g, '').replace(/−/g, '-');
    const bank = readBank('lire-une-fonction');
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
    for (const e of ['4x(9-x)', '3x(5-x)', '3x(7-x)', '2x(7-x)', '5x(4-x)'])
      expect(
        texts.some((t) => t.includes(e)),
        e,
      ).toBe(false);
    expect(collisions(bank, [4, 9], { stories: storiesOf({ unitOf: 'lire-une-fonction' }) }).named).toBeFalsy();
  });
});

describe('Lire une fonction — the tablets of the student’s world', () => {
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

describe('Lire une fonction — the written memo', () => {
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

  it('proposes four openings, each with its own chart, the board’s situation first, readings true', () => {
    expect(MEMO.openings).toHaveLength(4);
    expect(MEMO.openings.filter((o) => o.board).map((o) => o.id)).toEqual(['batterie']);
    for (const o of MEMO.openings) {
      expect(validateStatementFigure(o.figure), o.id).toEqual([]);
      expect(openingFacts(o).a, o.id).toBeNull();
    }
    // the board's opening is the board's own situation: same title, text and question, the hour asked not drawn
    const sit = SCRIPT.steps[0];
    expect(sit.kind).toBe('situation');
    expect(MEMO.openings[0]).toMatchObject({ title: sit.title, story: sit.text, ask: sit.question });
    expect(MEMO.openings[0].figure).toEqual(sit.figure);
    expect(MEMO.openings[0].figure.points.map(([x]) => x)).not.toContain(OPENING.x);
    expect(OPENING.y).toBe(5 * OPENING.x * (8 - OPENING.x));
    expect(MEMO.openings[0].expect).toContain(`$f(${OPENING.x}) = ${OPENING.y}$`);
    expect(MEMO.openings[0].expect).toContain(`= ${5 * OPENING.x * 8}$`);
    // the drone: the points already computed, not the one the board asks
    expect(MEMO.openings[1].figure.points).toEqual(step('minute-par-minute').figure.points);
    expect(MEMO.openings[1].expect).toContain(`$${4 * 3 * 9}$`);
    // the bath: 20 cm after 5 minutes; 30 cm at 7,5 and 17,5 minutes
    expect(crossings(OPEN.bain, 20)).toContain(5);
    expect(crossings(OPEN.bain, 30)).toEqual([7.5, 17.5]);
    expect(MEMO.openings[2].expect).toContain('$7{,}5$');
    expect(MEMO.openings[2].expect).toContain('$17{,}5$');
    // the bike: 30 km after 2 hours, and at every instant of the pause between 2 h and 3 h
    expect(OPEN.velo.filter(([, y]) => y === 30).map(([x]) => x)).toEqual([2, 3]);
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
    expect(says).toContain(`= ${4 * 3 * 9}$`); // the bracket forgotten
    expect(altApart(7)).not.toBe(70); // the axis misread
    expect(56).toBeGreaterThan(BOARD.drone.top); // 56 minutes: beyond the flight
    expect(altApart(9 - 3)).toBe(altApart(3)); // the « advance » of the first right answer
  });

  it('writes only true readings: the criteria, the exit ticket, the extension', () => {
    const [table, image, ante, sens] = MEMO.criteria.map((x) => x.check);
    expect(table.y).toBe(altApart(table.x));
    expect(image.y).toBe(altApart(image.x));
    expect(ante.xs).toEqual(rootsApart(ante.y));
    expect(sens.y).toBe(altApart(sens.x));
    const [e1, e2, e3] = MEMO.exit.map((x) => x.check);
    for (const [x, y] of e1.values) expect(e1.k * x * (e1.top - x)).toBe(y);
    expect(e2.y).toBe(altApart(e2.x));
    expect(e3.xs).toEqual(rootsApart(e3.y));
    const { highest, at, counts, above50 } = MEMO.extendCheck;
    expect(4 * at * (9 - at)).toBe(highest);
    for (const [y, n] of Object.entries(counts)) expect(rootsApart(Number(y)), y).toHaveLength(n);
    expect(above50).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8, 9].filter((x) => altApart(x) > 50));
    expect(MEMO.written[2]).toContain('$72$ a deux antécédents, $3$ et $6$');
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

describe('Lire une fonction — the class test', () => {
  const all = [...CLASS_TEST.start, ...CLASS_TEST.end, ...CLASS_TEST.pool];
  const ITEMS = ['5e.m1.r01', '5e.m4.r01', '4e.m2.r12', '3e.m2.r10', '3e.m2.r11', '3e.m2.r12', '3e.m2.r13'];
  it('has its shape: ids, items, two teasers each paired at the end, what the server accepts', () => {
    expect(CLASS_TEST).toMatchObject({ lesson: 'lire-une-fonction', grade: '3e', version: 1 });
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
    const listOf = (xs) => (xs.length === 1 ? `$${xs[0]}$ seulement` : xs.map((x) => `$${x}$`).join(' et '));
    const ptTex = (x, y) => `${x}\\,;\\,${y}`;
    for (const q of all) {
      const c = q.check;
      const right = q.kind === 'choice' ? q.options[q.answer] : q.answer;
      if (c.type === 'product') {
        expect(right, q.id).toBe(c.k * c.x * (c.top - c.x));
        expect(q.text, q.id).toContain(`${c.k}x(${c.top} - x)`);
      } else if (c.type === 'poly') {
        expect(right, q.id).toBe(c.coeffs.reduce((s, k, i) => s + k * c.x ** i, 0));
      } else if (c.type === 'point') {
        expect(right, q.id).toContain(`(${ptTex(c.x, c.y)})`);
      } else if (c.type === 'onAxis') {
        expect(right, q.id).toBe(c.axis === 'y' ? c.x === 0 : c.y === 0);
        expect(q.text, q.id).toContain(ptTex(c.x, c.y));
      } else if (c.type === 'table' || c.type === 'points') {
        const xs = c.xs ?? c.points.map(([x]) => x);
        const ys = c.ys ?? c.points.map(([, y]) => y);
        if (c.type === 'points') for (const [x, y] of c.points) expect(q.text, q.id).toContain(ptTex(x, y));
        // a table in KaTeX, or the readings of a graph written in the sentence
        else expect(q.text.includes(ys.join(' & ')) || ys.every((y) => q.text.includes(`$${y}$`)), q.id).toBe(true);
        const at = (x) => ys[xs.indexOf(x)];
        const ante = xs.filter((x, i) => ys[i] === c.antecedentsOf);
        if (c.imageOf != null) expect(right, q.id).toBe(at(c.imageOf));
        if (c.value != null) expect(right, q.id).toBe(at(c.x) === c.value);
        if (c.countOf != null) expect(right, q.id).toBe(ys.filter((y) => y === c.countOf).length);
        if (c.antecedentsOf != null)
          expect(right, q.id).toBe(q.kind === 'number' ? (ante.length === 1 ? ante[0] : NaN) : listOf(ante));
      } else if (c.type === 'words') {
        expect(q.text, q.id).toContain(`(${c.x}) = ${c.y}$`);
        if (c.right === 'image') expect(right.startsWith(`$${c.y}$ est l’image de $${c.x}$`), q.id).toBe(true);
        if (c.ask === 'image') expect(right, q.id).toBe(c.y);
      } else if (c.type === 'onCurve') {
        const f = (x) => c.coeffs.reduce((s, k, i) => s + k * x ** i, 0);
        if (q.kind === 'truefalse') expect(right, q.id).toBe(f(c.x) === c.y);
        else {
          const on = q.options.filter((o) => {
            const [, x, y] = o.match(/\((-?\d+)\\,;\\,(-?\d+)\)/).map(Number);
            return f(x) === y;
          });
          expect(on, q.id).toEqual([right]);
        }
      } else if (c.type === 'pointWords') {
        // a point (x ; y) says « the image of x is y »: the claim « the image of `imageOf` is `is` » holds only then
        expect(right, q.id).toBe(c.imageOf === c.x && c.is === c.y);
      } else if (c.type === 'meaning') {
        expect(q.text, q.id).toContain(`(${c.x}) = ${tx(c.y)}$`);
        expect(right.indexOf(`$${c.x}$`), q.id).toBeGreaterThanOrEqual(0);
        // the right sentence gives x first (the horizontal axis), then f(x)
        expect(right.indexOf(`$${c.x}$`) < right.indexOf(`$${tx(c.y)}`), q.id).toBe(true);
      } else if (c.type === 'definition') {
        expect(right, q.id).toBe(c.antecedents === 'several');
      } else throw new Error(`${q.id}: unknown check ${c.type}`);
    }
  });

  it('uses curves of its own: none of the board, the world, the bank', () => {
    expect(JSON.stringify(CLASS_TEST)).not.toMatch(/4x\(9 - x\)|5x\(8 - x\)|x\(10 - x\)/);
  });
});
