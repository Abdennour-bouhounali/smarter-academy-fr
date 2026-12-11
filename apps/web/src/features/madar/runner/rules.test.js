import { describe, expect, it, vi } from 'vitest';
import katex from 'katex';
import { GRADES, GRADE_SPLIT, RULE_FAMILIES, decText, gradeOfUser, intText, makeQuestion, whyNot } from './rules.js';
import { toLatex } from './tex.js';
import { plain } from '../sniper/cards.js';

vi.mock('katex/dist/katex.min.css', () => ({}));

// ── independent oracles: written apart from rules.js, from the question's raw data only ─────────────────────────

const isPrime = (k) => k > 1 && Array.from({ length: Math.max(0, Math.floor(Math.sqrt(k)) - 1) }, (_, j) => j + 2).every((j) => k % j !== 0);
/** n1/d1 = n2/d2 */
const same = (n1, d1, n2, d2) => n1 * d2 === n2 * d1;

/** Does the exact value n/d answer the « pick » question? */
function follows(q, { n, d }) {
  const { family, param } = q;
  const x = n / d;
  const int = d === 1;
  if (family.startsWith('mult')) return int && n > 0 && n % Number(family.slice(4)) === 0;
  switch (family) {
    case 'even': return int && n % 2 === 0;
    case 'odd': return int && Math.abs(n) % 2 === 1;
    case 'gtInt':
    case 'gtRel': return x > param;
    case 'between': return x > param && x < param + 10;
    case 'gtDec': return n * 10 > param * d;
    case 'divisorOf': return int && n > 0 && param % n === 0;
    case 'gtHalf': return 2 * n > d;
    case 'eqHalf': return 2 * n === d;
    case 'negative': return n < 0;
    case 'prime': return int && isPrime(n);
    case 'square': return int && n > 0 && Math.round(Math.sqrt(n)) ** 2 === n;
    case 'eqDec': return n * (param % 1000) === Math.floor(param / 1000) * d;
    case 'pow2': return int && n > 0 && Number.isInteger(Math.log2(n));
    case 'eqPow10': return Math.abs(x - 10 ** param) < 1e-12 * Math.max(1, 10 ** param);
    case 'eqSci': {
      const m = Math.floor(param / 100);
      const mk = Math.floor(param / 10) % 10;
      const k = param % 10;
      return int && n === m * 10 ** (k - mk);
    }
    case 'betweenFracs': return 3 * n > d && 2 * n < d;
    // the calculations: the answer recomputed from the numbers on the sign
    case 'tables':
    case 'products': return same(n, d, param.a * param.b, 1);
    case 'halves': return same(n, d, param.N, 2);
    case 'fracOf': return same(n, d, param.p * param.Q, param.q);
    case 'biggerFrac': {
      const [bn, bd] = param.fracs.reduce((m, f) => (f[0] * m[1] > m[0] * f[1] ? f : m));
      return same(n, d, bn, bd);
    }
    case 'simplifyCalc': return same(n, d, param.factors.reduce((p, f) => p * f, 1), param.D);
    case 'fracProduct': return same(n, d, param.a * param.c, param.b * param.d);
    case 'powRule': {
      const e = param.form === 'product' ? param.m + param.n : param.m * param.n;
      return int && n === param.a ** e;
    }
    case 'imageOf': return int && n === param.m * param.k + param.p;
    case 'sqrtOf': return int && n >= 0 && n * n === param.n;
    default: throw new Error(`no oracle for ${family}`);
  }
}

/** A French decimal written on the sign, read back: « 0,004 2 » → 0.0042. */
const readFr = (s) => Number(s.replace(/[\s  ]/g, '').replace('−', '-').replace(',', '.'));

/** Is the statement true? Recomputed from its numbers, never from `param.truth`. */
function truthOf(p) {
  switch (p.kind) {
    case 'mul': return p.a * p.b === p.c;
    case 'half': return p.H * 2 === p.N;
    case 'cmp': return p.op === '>' ? p.A > p.B : p.A < p.B;
    case 'decCmp':
    case 'relCmp': return p.op === '>' ? p.L > p.R : p.L < p.R;
    case 'fracOf': return p.c * p.q === p.p * p.Q;
    case 'div': return Number.isInteger(p.N / p.k);
    case 'mul10': return same(p.claim.n, p.claim.d, p.u, 1); // (u/10) × 10 = u
    case 'relAdd': return p.a + p.b === p.c;
    case 'fracEq': return same(p.a, p.b, p.c, p.d);
    case 'prio': return p.claim === (p.brackets ? (p.a + p.b) * p.c : p.a + p.b * p.c);
    case 'pow': return p.c === p.a ** p.n;
    case 'pow10neg': return same(p.claim.n, p.claim.d, 1, 10 ** p.k);
    case 'sqSign': return p.c === (-p.a) * (-p.a);
    case 'powProd': return p.a ** p.m * p.a ** p.n === p.a ** p.e;
    case 'linear':
    case 'affine': {
      // the function evaluated: linear = proportional (f(0) = 0, f(2) = 2 f(1)); affine = constant steps
      const f = { mx: (x) => p.m * x, 'mx+p': (x) => p.m * x + p.p, 'p-x': (x) => p.p - x, x2: (x) => x * x + p.p }[p.form];
      const steps = [0, 1, 2, 3].map((x) => f(x + 1) - f(x));
      const affine = steps.every((s) => s === steps[0]);
      return p.kind === 'affine' ? affine : affine && f(0) === 0;
    }
    case 'image': return p.c === p.m * p.k + p.p;
    case 'sqrt':
      if (p.mode === 'perfect') return p.c >= 0 && p.c * p.c === p.n;
      if (p.mode === 'sum') return Math.sqrt(p.a * p.a + p.b * p.b) === p.a + p.b;
      return Math.sqrt(p.a * p.a * p.b * p.b) === p.a * p.b;
    case 'prime': return isPrime(p.n);
    case 'sci': return Math.abs(readFr(p.number) - readFr(p.mantissa) * 10 ** p.ec) < 1e-9 * Math.max(1, readFr(p.number));
    default: throw new Error(`no oracle for ${p.kind}`);
  }
}

const textOf = (tokens) => plain(tokens);
const rank = (g) => GRADES.indexOf(g);
const gradeOf = Object.fromEntries(RULE_FAMILIES.map((f) => [f.id, f.grade]));
const STUDENTS = [6, 5, 4, 3];

/** Many questions, for every student grade, every level, several seeds. */
function* draws(perLevel = 3) {
  for (const grade of STUDENTS) {
    for (let level = 1; level <= 50; level += 1) {
      for (let seed = 1; seed <= perLevel; seed += 1) {
        let prev = null;
        for (let i = 0; i < 8; i += 1) {
          const q = makeQuestion(seed * 7919 + level * 31 + grade, i, level, prev, grade);
          prev = q.family;
          yield { q, grade, where: `grade ${grade} level ${level} seed ${seed} gate ${i} (${q.family})` };
        }
      }
    }
  }
}

describe('« Les rails de Zéro » — the maths gates', () => {
  it('every grade, primary to 3e, has rules or calculations AND statements to judge; every family is drawn', () => {
    for (const g of GRADES) {
      const fams = RULE_FAMILIES.filter((f) => f.grade === g);
      expect(fams.filter((f) => f.form === 'pick').length, `grade ${g}`).toBeGreaterThanOrEqual(3);
      expect(fams.filter((f) => f.form === 'tf').length, `grade ${g}`).toBe(1);
    }
    const seen = new Set();
    for (const { q } of draws(2)) seen.add(q.family);
    expect([...seen].sort()).toEqual(RULE_FAMILIES.map((f) => f.id).sort());
  });

  it('the split: 90 % from the grades below his, 10 % from his own (one constant), over many draws, per grade', () => {
    expect(GRADE_SPLIT).toEqual({ below: 0.9, own: 0.1 });
    for (const grade of STUDENTS) {
      const N = 6000;
      let own = 0;
      const byGrade = {};
      for (let i = 0; i < N; i += 1) {
        const q = makeQuestion(1000 + i * 37, i, 1 + (i % 50), null, grade);
        if (q.grade === grade) own += 1;
        byGrade[q.grade] = (byGrade[q.grade] ?? 0) + 1;
      }
      // 6 000 draws: the standard deviation of the share is 0.39 %; ±2 % is five of them
      expect(own / N, `grade ${grade}`).toBeGreaterThan(0.08);
      expect(own / N, `grade ${grade}`).toBeLessThan(0.12);
      // « below » is every grade before his — for a 6e, the primary alone
      const below = GRADES.slice(0, rank(grade));
      expect(Object.keys(byGrade).map(Number).sort(), `grade ${grade}`).toEqual([...below, grade].sort());
      for (const g of below) expect(byGrade[g] / N, `grade ${grade} draws ${g}`).toBeGreaterThan(0.9 / below.length - 0.03);
    }
  });

  it('never a question above his grade, and every question is of the grade it says', () => {
    for (const { q, grade, where } of draws()) {
      expect(rank(q.grade), where).toBeLessThanOrEqual(rank(grade));
      expect(rank(q.grade), where).toBeGreaterThanOrEqual(0);
      expect(gradeOf[q.family], where).toBe(q.grade);
    }
  });

  it('a calculation or a rule: exactly one gate is right (an independent oracle), three distinct values, French writing', () => {
    let n = 0;
    for (const { q, where } of draws()) {
      if (q.form !== 'pick') continue;
      n += 1;
      expect(q.values, where).toHaveLength(3);
      const oks = q.values.map((x) => follows(q, x.v));
      expect(oks.filter(Boolean), where).toHaveLength(1);
      expect(q.values.map((x) => x.ok), where).toEqual(oks);
      expect(q.good, where).toBe(oks.indexOf(true));
      expect(new Set(q.values.map((x) => `${x.v.n}/${x.v.d}`)).size, where).toBe(3);
      for (const text of [textOf(q.rule), ...q.values.map((x) => textOf(x.tokens))]) {
        expect(text, where).not.toMatch(/-/); // the true minus sign
        expect(text, where).not.toMatch(/\d\.\d/); // a decimal comma
        expect(text, where).not.toMatch(/\d{4}/); // thousands grouped
      }
    }
    expect(n).toBeGreaterThan(3000);
  });

  it('the sign of a calculation shows the numbers the answer is computed from', () => {
    for (const { q, where } of draws(1)) {
      const rule = textOf(q.rule);
      const p = q.param;
      const has = (...nums) => nums.forEach((k) => expect(rule, where).toContain(intText(k)));
      if (q.family === 'tables' || q.family === 'products') has(p.a, p.b);
      if (q.family === 'halves') has(p.N);
      if (q.family === 'fracOf') has(p.p, p.q, p.Q);
      if (q.family === 'simplifyCalc') {
        const [top, bottom] = q.rule[0].frac;
        expect(top.split(' × ').map(Number).sort(), where).toEqual(p.factors.slice().sort());
        expect(bottom, where).toBe(intText(p.D));
      }
      if (q.family === 'imageOf') expect(rule, where).toContain(`f(${intText(p.k)})`);
      if (q.family === 'sqrtOf') expect(q.rule[0].sqrt.split(' + ').map(readFr).reduce((a, b) => a + b), where).toBe(p.n);
    }
  });

  it('true or false: « Vrai », « Faux » and one free rail; the truth recomputed from the statement’s numbers', () => {
    let n = 0;
    const kinds = new Set();
    for (const { q, where } of draws()) {
      if (q.form !== 'tf') continue;
      n += 1;
      kinds.add(q.param.kind);
      expect(q.values, where).toHaveLength(3);
      expect(q.values.filter((x) => x.empty), where).toHaveLength(1);
      const shown = q.values.filter((x) => !x.empty).map((x) => textOf(x.tokens));
      expect(shown, where).toEqual(['Vrai', 'Faux']);
      const truth = truthOf(q.param);
      expect(q.param.truth, `${where} ${textOf(q.rule)}`).toBe(truth);
      expect(textOf(q.values[q.good].tokens), `${where} ${textOf(q.rule)}`).toBe(truth ? 'Vrai' : 'Faux');
      expect(q.values.filter((x) => x.ok), where).toHaveLength(1);
      expect(q.values.find((x) => x.empty).ok, where).toBe(false);
      expect(textOf(q.rule), where).not.toMatch(/-|\d\.\d/);
    }
    expect(n).toBeGreaterThan(800);
    expect([...kinds].sort()).toEqual(['affine', 'cmp', 'decCmp', 'div', 'fracEq', 'fracOf', 'half', 'image', 'linear', 'mul', 'mul10', 'pow', 'pow10neg', 'powProd', 'prime', 'prio', 'relAdd', 'relCmp', 'sci', 'sqSign', 'sqrt'].sort());
  });

  it('each statement family sees both answers: some statements are true, some false', () => {
    const tally = {};
    for (const { q } of draws()) {
      if (q.form !== 'tf') continue;
      tally[q.family] = tally[q.family] ?? { t: 0, f: 0 };
      tally[q.family][truthOf(q.param) ? 't' : 'f'] += 1;
    }
    for (const [fam, { t, f }] of Object.entries(tally)) {
      expect(t, fam).toBeGreaterThan(0.25 * (t + f));
      expect(f, fam).toBeGreaterThan(0.25 * (t + f));
    }
  });

  it('a miss says what is wrong with HIS choice, never which one was right', () => {
    for (const { q, where } of draws(2)) {
      q.values.forEach((x, lane) => {
        if (x.ok || x.empty) return;
        const why = textOf(whyNot(q, lane));
        expect(why.length, where).toBeGreaterThan(0);
        if (q.form === 'tf') {
          expect(why, where).not.toMatch(/vrai|faux/i);
          return;
        }
        const good = textOf(q.values[q.good].tokens);
        const parts = why.split(/[^0-9,/−^ ]+/).map((s) => s.trim()).filter(Boolean);
        expect(parts, `${where}: ${why}`).not.toContain(good);
        // nor inside a longer piece: « 7 » standing alone in « 21 = 3 × 7 »
        const escaped = good.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        expect(why, `${where}: ${why}`).not.toMatch(new RegExp(`(^|[^0-9,/^])${escaped}($|[^0-9,/^])`));
      });
    }
  });

  it('every sign, card and reason typesets in KaTeX, strict (no stray symbol in mathematics)', () => {
    let n = 0;
    for (const { q, where } of draws(1)) {
      const all = [q.rule, ...q.values.filter((x) => !x.empty).map((x) => x.tokens), ...q.values.map((x, lane) => (x.ok || x.empty ? [] : whyNot(q, lane)))];
      for (const tokens of all) {
        if (tokens.length === 0) continue;
        n += 1;
        const tex = toLatex(tokens);
        expect(() => katex.renderToString(tex, { throwOnError: true, strict: 'error' }), `${where}: ${tex}`).not.toThrow();
      }
    }
    expect(n).toBeGreaterThan(5000);
  });

  it('writes French in \\text and mathematics as mathematics', () => {
    expect(toLatex(['la moitié de 1\u202f024 = ?'])).toBe('\\text{la moitié de }1\\,024 = ?');
    expect(toLatex([{ frac: ['3', '4'] }, ' de 20 = ?'])).toBe('\\frac{3}{4}\\text{ de }20 = ?');
    expect(toLatex(['f(x) = 3x − 2 ; f(4) = ?'])).toBe('f(x) = 3x - 2 ; f(4) = ?');
    expect(toLatex(['2,65 < 2,7'])).toBe('2{,}65 < 2{,}7');
    expect(toLatex(['7 × 8 = ?'])).toBe('7 \\times  8 = ?');
    expect(toLatex(['10', { sup: '−2' }])).toBe('10^{-2}');
    expect(toLatex([{ sqrt: '9 + 16' }, ' = 3 + 4'])).toBe('\\sqrt{9 + 16} = 3 + 4');
  });

  it('reads his grade from the profile; a profile with no grade plays as a 3e', () => {
    expect(gradeOfUser('6e')).toBe(6);
    expect(gradeOfUser('5e')).toBe(5);
    expect(gradeOfUser('4e')).toBe(4);
    expect(gradeOfUser('3e')).toBe(3);
    expect(gradeOfUser(null)).toBe(3);
    expect(gradeOfUser(undefined)).toBe(3);
  });

  it('the same seed, the same gates (the week’s seed of the class)', () => {
    expect(makeQuestion(42, 3, 20, null, 4)).toEqual(makeQuestion(42, 3, 20, null, 4));
  });

  it('writes numbers the French way', () => {
    expect(intText(1024)).toBe('1\u202f024');
    expect(intText(-7)).toBe('−7');
    expect(decText(2450, 3)).toBe('2,45');
    expect(decText(25000, 1)).toBe('2\u202f500');
    expect(decText(1, 2)).toBe('0,01');
  });
});
