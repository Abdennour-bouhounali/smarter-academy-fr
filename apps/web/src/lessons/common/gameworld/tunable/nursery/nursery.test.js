// The scene kind `nursery` — its pure part: every bench computed again by hand, the words of a launch (what the bench
// shows, never the answer he missed), the data the scene refuses.
import { describe, expect, it } from 'vitest';
import { verifyClaim } from '../../kit/claims';
import { typographyErrors } from '../../kit/authoring/test/suites';
import {
  askTex,
  beforeOf,
  checkNursery,
  flipSign,
  HANDLES,
  holdTex,
  leftTex,
  linT,
  mistakeOf,
  MOST,
  moveOf,
  outcomeOf,
  rowTex,
  runWords,
  setHandle,
  slipReady,
  slipWords,
  startHis,
  targetOf,
  termsOf,
  unfinishedWords,
  winOf,
  writeSlip,
} from './nursery';

const G = (kind, more = {}) => ({ kind, ...more });
const UNDO = [6, 2, 2, -3, -1]; // the bench 6x + 2, the slip 2x − 3, cancelled
const TIMES = [9, 2, 1, -2, -3]; // the slip x − 2, done three times, cancelled
const AFTER = [7, 2, 2, -3, -1]; // 7x + 2 − (2x − 3)
const PLUS = [3, 5, 2, -3, 1]; // 3x + 5 + (2x − 3)
/** A written slip: the sign and the number of each line. */
const W = (sx, nx, s1, n1) => ({ sx, nx, s1, n1 });

describe('the kind `nursery`: an expression is what stands on a bench', () => {
  it('an expression is written as he reads it', () => {
    expect(linT(2, -3)).toBe('2x - 3');
    expect(linT(-1, 4)).toBe('-x + 4');
    expect(linT(1, 0)).toBe('x');
    expect(linT(0, -5)).toBe('-5');
    expect(linT(0, 0)).toBe('0');
    expect(leftTex(G('undo'), UNDO)).toBe('-(2x - 3)');
    expect(leftTex(G('times'), TIMES)).toBe('-3(x - 2)');
    expect(leftTex(G('after'), AFTER)).toBe('7x + 2 - (2x - 3)');
    expect(leftTex(G('after'), PLUS)).toBe('3x + 5 + (2x - 3)');
  });

  it('cancelling a slip: the bench is put back as before the mistake — each term goes the other way', () => {
    expect(HANDLES.undo).toEqual(['mx', 'm1']);
    expect(startHis(G('undo'))).toEqual({ mx: 0, m1: 0 });
    // the mistake, played first: the bench held 4x + 5, the slip 2x − 3 made it 6x + 2
    expect(beforeOf(UNDO)).toEqual([4, 5]);
    expect(mistakeOf(UNDO)).toEqual([
      [4, 5],
      [6, 2],
    ]);
    const win = winOf(G('undo'), UNDO);
    expect(win).toEqual({ mx: -2, m1: 3 }); // 2 trays go out, 3 pots come in
    expect(moveOf(win)).toEqual([-2, 3]);
    const o = outcomeOf(G('undo'), UNDO, win);
    expect(o).toMatchObject({ ok: true, mine: [4, 5], back: [6, 2], stock: [6, 2], values: [-2, 3], short: false });
    expect(o.mine).toEqual(beforeOf(UNDO));
    // only the first sign changed: the pots do not come back
    const slip = outcomeOf(G('undo'), UNDO, { mx: -2, m1: -2 });
    expect(slip).toMatchObject({ ok: false, mine: [4, 0], fits: [true, false] });
    // the slip done again instead of its opposite
    expect(outcomeOf(G('undo'), UNDO, { mx: 2, m1: -2 }).ok).toBe(false);
    // nothing done at all
    expect(outcomeOf(G('undo'), UNDO, startHis(G('undo')))).toMatchObject({ ok: false, fits: [false, false] });
  });

  it('several slips: the factor multiplies each term, sign included — and the cancelling slip is WRITTEN', () => {
    expect(targetOf(TIMES)).toEqual([6, 8]);
    // four parts, a sign and a number for each line; nothing written at first
    expect(HANDLES.times).toEqual(['sx', 'nx', 's1', 'n1']);
    expect(startHis(G('times'))).toEqual(W(null, null, null, null));
    // the three slips x − 2, one after the other, from the bench of before
    expect(mistakeOf(TIMES)).toEqual([
      [6, 8],
      [7, 6],
      [8, 4],
      [9, 2],
    ]);
    const win = winOf(G('times'), TIMES);
    // « − sortir 3 barquettes, + entrer 6 pots »
    expect(win).toEqual(W(-1, 3, 1, 6));
    expect(moveOf(win)).toEqual([-3, 6]);
    expect(outcomeOf(G('times'), TIMES, win)).toMatchObject({
      ok: true,
      mine: [6, 8],
      back: [9, 2],
      values: [-3, 6],
    });
    // the second term not multiplied
    expect(outcomeOf(G('times'), TIMES, W(-1, 3, 1, 2))).toMatchObject({
      ok: false,
      fits: [true, false],
      values: [-3, 2],
    });
    // the sign of the second term kept
    expect(outcomeOf(G('times'), TIMES, W(-1, 3, -1, 6)).ok).toBe(false);
    // the signs of ONE slip changed, not multiplied by k
    expect(outcomeOf(G('times'), TIMES, W(-1, 1, 1, 2))).toMatchObject({
      ok: false,
      mine: [8, 4],
      fits: [false, false],
    });
    // more taken out than the bench holds: drawn as what is missing
    expect(outcomeOf(G('times'), TIMES, W(-1, 12, 1, 6))).toMatchObject({ ok: false, short: true, mine: [-3, 8] });
  });

  it('the written slip: a sign tapped, a number typed — sign × number is the signed movement', () => {
    const his = startHis(G('times'));
    expect(slipReady(his)).toBe(false);
    // a tap on a sign: nothing → + entrer → − sortir → + entrer
    expect(flipSign(null)).toBe(1);
    expect(flipSign(1)).toBe(-1);
    expect(flipSign(-1)).toBe(1);
    let h = writeSlip(his, 'sx', -1);
    expect(h).toEqual(W(-1, null, null, null));
    expect(writeSlip(h, 'sx', -1)).toBe(h);
    expect(writeSlip(h, 'sx', 0).sx).toBeNull(); // a sign is + or −, or not chosen
    h = writeSlip(h, 'nx', 3);
    h = writeSlip(h, 's1', 1);
    expect(slipReady(h)).toBe(false);
    h = writeSlip(h, 'n1', 6);
    expect(slipReady(h)).toBe(true);
    expect(moveOf(h)).toEqual([-3, 6]);
    // a number stays within what the bench can show, never under 0 (the sign says which way)
    expect(writeSlip(h, 'nx', 99).nx).toBe(MOST.trays);
    expect(writeSlip(h, 'n1', 99).n1).toBe(MOST.pots);
    expect(writeSlip(h, 'nx', -4).nx).toBe(0);
    expect(writeSlip(h, 'n1', null).n1).toBeNull();
    // a 0 on a line moves nothing of that sort, whatever its sign
    expect(moveOf(W(-1, 0, 1, 6))).toEqual([0, 6]);
    // the formula line writes what he has written so far: « ? » a sign not chosen, ☐ a number not typed
    expect(askTex(G('times'), TIMES, his)).toBe('-3(x - 2) = {?}{\\square}x \\mathbin{?} {\\square}\\;?');
    expect(askTex(G('times'), TIMES, W(-1, 3, null, null))).toBe('-3(x - 2) = -3x \\mathbin{?} {\\square}\\;?');
    expect(askTex(G('times'), TIMES, W(-1, 1, -1, 2))).toBe('-3(x - 2) = -x - 2\\;?');
    expect(askTex(G('times'), TIMES, W(-1, 3, 1, 6))).toBe('-3(x - 2) = -3x + 6\\;?');
  });

  it('a written slip that misses: what HIS slip did and the bench it leaves — never the right slip', () => {
    const right = winOf(G('times'), TIMES); // − 3 barquettes, + 6 pots
    const misses = [
      W(-1, 1, 1, 2), // the signs of one slip, not multiplied
      W(1, 3, -1, 6), // the slip done once more, not its opposite
      W(-1, 5, 1, 4),
      W(1, 0, 1, 0),
    ];
    for (const his of misses) {
      const o = outcomeOf(G('times'), TIMES, his);
      expect(o.ok).toBe(false);
      const words = runWords(G('times'), TIMES, o);
      expect(typographyErrors(words), words).toEqual([]);
      expect(words.startsWith('Ta fiche'), words).toBe(true);
      // the right slip is never written: neither « sortir 3 barquettes » nor « entrer 6 pots », unless HE wrote it
      if (his.nx !== right.nx) expect(words, words).not.toMatch(/sortir 3\s+barquettes/);
      expect(words, words).not.toMatch(/entrer 6\s+pots/);
      // nor the bench before the mistake
      expect(words.includes('6 barquettes') && words.includes('8 pots'), words).toBe(false);
      // the formula line and the row keep HIS slip, with ≠
      expect(holdTex(G('times'), TIMES, o)).toBe(`-3(x - 2) \\neq ${linT(...moveOf(his))}`);
      expect(holdTex(G('times'), TIMES, o)).not.toContain('-3x + 6');
      expect(rowTex(G('times'), TIMES, o)).not.toContain('-3x + 6');
    }
    expect(runWords(G('times'), TIMES, outcomeOf(G('times'), TIMES, W(-1, 1, 1, 2)))).toBe(
      'Ta fiche fait sortir 1\u00a0barquette et fait entrer 2\u00a0pots\u00a0: l’établi n’est pas comme avant l’erreur. Regarde les barquettes et les pots.',
    );
    expect(runWords(G('times'), TIMES, outcomeOf(G('times'), TIMES, W(-1, 3, 1, 2)))).toContain('Regarde les pots.');
    expect(runWords(G('times'), TIMES, outcomeOf(G('times'), TIMES, W(1, 0, 1, 0)))).toContain(
      'Ta fiche laisse les barquettes et laisse les pots',
    );
    // more than the bench holds: impossible, what would be missing
    const short = runWords(G('times'), TIMES, outcomeOf(G('times'), TIMES, W(-1, 12, 1, 6)));
    expect(short).toContain('impossible, il manquerait 3\u00a0barquettes');
    expect(slipWords([-3, 6])).toBe('ta fiche fait sortir 3\u00a0barquettes et fait entrer 6\u00a0pots');
    // a slip not written to its end is not launched: the words ask for it, with no number
    expect(unfinishedWords).not.toMatch(/\d/);
    expect(typographyErrors(unfinishedWords)).toEqual([]);
  });

  it('the bench after: a minus changes each sign of the bracket, a plus changes none', () => {
    expect(winOf(G('after'), AFTER)).toEqual({ cx: 5, c1: 5 });
    expect(outcomeOf(G('after'), AFTER, { cx: 5, c1: 5 })).toMatchObject({ ok: true, back: [7, 2], move: null });
    expect(outcomeOf(G('after'), AFTER, { cx: 5, c1: 0 })).toMatchObject({ ok: false, back: [7, -3] });
    expect(winOf(G('after'), PLUS)).toEqual({ cx: 5, c1: 2 });
    expect(outcomeOf(G('after'), PLUS, { cx: 5, c1: 2 })).toMatchObject({ ok: true, back: [3, 5] });
    expect(outcomeOf(G('after'), PLUS, { cx: 1, c1: 8 }).ok).toBe(false);
  });

  it('a handle stays in its range; a movement never takes out what is not on the bench', () => {
    const his = startHis(G('after'));
    expect(setHandle(his, 'cx', -3)).toBe(his);
    expect(setHandle(his, 'cx', 99).cx).toBe(30);
    const mine = startHis(G('undo'));
    // the bench of the question holds 6 trays and 2 pots
    expect(setHandle(mine, 'mx', -1, UNDO).mx).toBe(-1);
    expect(setHandle(mine, 'mx', -9, UNDO).mx).toBe(-6);
    expect(setHandle(mine, 'm1', -9, UNDO).m1).toBe(-2);
    expect(setHandle({ mx: 0, m1: -2 }, 'm1', -3, UNDO)).toEqual({ mx: 0, m1: -2 });
    expect(setHandle(mine, 'mx', 99, UNDO).mx).toBe(MOST.trays - 6);
    expect(setHandle(mine, 'm1', 99, UNDO).m1).toBe(MOST.pots - 2);
    // every question's bench of before can be reached
    expect(setHandle(mine, 'm1', 3, UNDO).m1).toBe(3);
  });

  it('the formula line holds HIS movement, both terms always written', () => {
    expect(askTex(G('undo'), UNDO, startHis(G('undo')))).toBe('-(2x - 3) = 0x + 0\\;?');
    expect(askTex(G('undo'), UNDO, { mx: -2, m1: 3 })).toBe('-(2x - 3) = -2x + 3\\;?');
    expect(askTex(G('undo'), UNDO, { mx: -1, m1: -2 })).toBe('-(2x - 3) = -x - 2\\;?');
    expect(askTex(G('undo'), UNDO, { mx: 1, m1: 0 })).toBe('-(2x - 3) = x + 0\\;?');
    expect(askTex(G('after'), AFTER, { cx: 5, c1: 5 })).toBe('7x + 2 - (2x - 3) = 5x + 5\\;?');
    const ok = outcomeOf(G('undo'), UNDO, { mx: -2, m1: 3 });
    expect(holdTex(G('undo'), UNDO, ok)).toBe('-(2x - 3) = -2x + 3');
    expect(rowTex(G('undo'), UNDO, ok)).toBe('-(2x - 3) = -2x + 3');
    const off = outcomeOf(G('undo'), UNDO, { mx: -2, m1: -2 });
    expect(rowTex(G('undo'), UNDO, off)).toBe('-(2x - 3) \\neq -2x - 2');
    // a miss says that HIS movement is not the one — never the right movement, never the bench of before
    expect(holdTex(G('undo'), UNDO, off)).toBe('-(2x - 3) \\neq -2x - 2');
    expect(holdTex(G('undo'), UNDO, off)).not.toContain('-2x + 3');
    expect(holdTex(G('undo'), UNDO, off)).not.toContain('4x + 5');
    // an announce that misses still shows what its check found
    const late = outcomeOf(G('after'), AFTER, { cx: 5, c1: 0 });
    expect(holdTex(G('after'), AFTER, late)).toContain('7x - 3 \\neq 7x + 2');
  });

  it('the words of a launch: French, never « faux », and a miss never gives the answer', () => {
    const cases = [
      [G('undo'), UNDO, { mx: -2, m1: 3 }],
      [G('undo'), UNDO, { mx: -2, m1: -2 }],
      [G('undo'), UNDO, { mx: 2, m1: 3 }],
      [G('undo'), UNDO, { mx: 1, m1: 1 }],
      [G('times'), TIMES, W(-1, 3, 1, 6)],
      [G('times'), TIMES, W(-1, 3, 1, 2)],
      [G('after'), AFTER, { cx: 5, c1: 5 }],
      [G('after'), AFTER, { cx: 9, c1: 5 }],
      [G('after'), PLUS, { cx: 5, c1: 2 }],
      [G('after'), PLUS, { cx: 1, c1: 8 }],
    ];
    const said = new Set();
    for (const [goal, nums, his] of cases) {
      const o = outcomeOf(goal, nums, his);
      const words = runWords(goal, nums, o);
      said.add(words);
      expect(typographyErrors(words), words).toEqual([]);
      expect(/\bfaux\b|\bfausse\b/i.test(words), words).toBe(false);
      if (!o.ok) {
        const [t, u] = targetOf(nums);
        expect(words.includes(`${t} barquette`) && words.includes(`${u} pot`), words).toBe(false);
      }
    }
    expect(said.size).toBeGreaterThanOrEqual(8);
    // a movement that misses: which sort is not back, never how many
    const off = runWords(G('undo'), UNDO, outcomeOf(G('undo'), UNDO, { mx: -2, m1: -2 }));
    expect(off).toContain('regarde les pots');
    expect(off).not.toMatch(/\d/);
    expect(runWords(G('undo'), UNDO, outcomeOf(G('undo'), UNDO, { mx: 2, m1: 3 }))).toContain('regarde les barquettes');
    // an announce that would need more than the bench holds
    expect(runWords(G('after'), AFTER, outcomeOf(G('after'), AFTER, { cx: 5, c1: 0 }))).toContain(
      'on devrait retrouver',
    );
  });

  it('the claim of a launch is the question itself: Σ k(ax + b)', () => {
    const claim = (goal, nums, out) => verifyClaim({ kind: 'poly', terms: termsOf(goal, nums), out: [0, ...out] });
    expect(termsOf(G('undo'), UNDO)).toEqual([{ k: -1, f: [[2, -3]] }]);
    expect(claim(G('undo'), UNDO, [-2, 3])).toBe(true);
    expect(claim(G('undo'), UNDO, [-2, -3])).toBe(false);
    expect(claim(G('times'), TIMES, [-3, 6])).toBe(true);
    expect(claim(G('times'), TIMES, [-3, -6])).toBe(false);
    expect(claim(G('after'), AFTER, [5, 5])).toBe(true);
    expect(claim(G('after'), AFTER, [5, -1])).toBe(false);
    expect(claim(G('after'), PLUS, [5, 2])).toBe(true);
  });

  it('the scene refuses data it cannot play', () => {
    const spec = (goal) => ({ goals: [goal] });
    expect(checkNursery(spec(G('undo', { pool: [UNDO] }))).host).toBe('Malo, au jardin');
    expect(() => checkNursery({ goals: [] })).toThrow(/goals/);
    expect(() => checkNursery(spec(G('swap', { pool: [UNDO] })))).toThrow(/kind/);
    expect(() => checkNursery(spec(G('undo', { pool: [UNDO], battery: 9 })))).toThrow(/1 to 8 cells/);
    expect(() => checkNursery(spec(G('undo', { pool: [UNDO], once: true })))).toThrow(/other numbers/);
    expect(() => checkNursery(spec(G('undo', { pool: [UNDO, UNDO] })))).toThrow(/dealt once/);
    expect(() => checkNursery(spec(G('undo', { pool: [TIMES] })))).toThrow(/not a « undo »/);
    expect(() => checkNursery(spec(G('times', { pool: [UNDO] })))).toThrow(/not a « times »/);
    expect(() => checkNursery(spec(G('after', { pool: [TIMES] })))).toThrow(/not a « after »/);
    expect(() => checkNursery(spec(G('undo', { pool: [[6, 2, 0, -3, -1]] })))).toThrow(/two terms/);
    // cancelling would leave less than nothing on the bench
    expect(() => checkNursery(spec(G('undo', { pool: [[1, 2, 2, -3, -1]] })))).toThrow(/before and after/);
    expect(() => checkNursery(spec(G('undo', { pool: [[6, 2, 2, -3]] })))).toThrow(/\[p, q, a, b, m\]/);
    // the marks of a mistake belong to a movement
    expect(checkNursery(spec(G('undo', { pool: [UNDO], marks: true }))).goals[0].marks).toBe(true);
    expect(() => checkNursery(spec(G('after', { pool: [AFTER], marks: true })))).toThrow(/marks/);
    // on a written slip the marks would show the answer
    expect(() => checkNursery(spec(G('times', { pool: [TIMES], marks: true })))).toThrow(/marks/);
    // a written slip holds numbers the bench can show: −5(6x + 1) would write 30 trays
    expect(() => checkNursery(spec(G('times', { pool: [[12, 5, -6, 1, -5]] })))).toThrow(/written slip/);
    expect(checkNursery(spec(G('times', { pool: [TIMES] }))).goals[0].kind).toBe('times');
    expect(() => checkNursery(spec(G('undo', { pool: [UNDO], marks: 1 })))).toThrow(/marks/);
  });
});
