// The scene kind `percent`: a machine that enlarges or reduces by a percentage. Every number is counted in hundredths.
import { describe, it, expect } from 'vitest';
import {
  addRow,
  askTex,
  checkPercent,
  coefOf,
  coefTex,
  HANDLES,
  holdTex,
  labelTex,
  machineOf,
  outcomeOf,
  outOf,
  runWords,
  setHandle,
  startHis,
  winOf,
  typeCoef,
  coefTyped,
  WALL,
  widthAt,
  hisCoefOf,
  drawnOf,
} from './percent';

const TRY = { kind: 'try', need: 3 };
const COEF = { kind: 'coef', at: 60 };
const DEAL = {
  kind: 'coef',
  pool: [
    [8, 50],
    [-35, 80],
  ],
};
const RESULT = {
  kind: 'result',
  pool: [
    [15, 60],
    [-20, 90],
  ],
};
const LABEL = { kind: 'label', pool: [[135], [70]] };
const S = { machine: { t: 20 }, goals: [TRY, COEF, DEAL, RESULT, LABEL] };

describe('percent — the multiplier of a percentage', () => {
  it('an evolution of t % multiplies by 1 + t/100, counted in hundredths', () => {
    expect([20, 8, 100, -35, -5].map(coefOf)).toEqual([120, 108, 200, 65, 95]);
    expect([120, 108, 200, 65, 95].map(coefTex)).toEqual(['1{,}2', '1{,}08', '2', '0{,}65', '0{,}95']);
    expect(outOf(50, 120)).toBe(60);
    expect(outOf(60, 115)).toBe(69);
    expect(outOf(37, 120)).toBe(44.4);
    expect(outOf(80, 65)).toBe(52);
    expect(labelTex(20)).toBe('+\\,20\\,\\%');
    expect(labelTex(-35)).toBe('-\\,35\\,\\%');
  });

  it('the machine in play: the scene’s, or the one a pool deals; a lost label gives its multiplier', () => {
    expect(machineOf(S, TRY, [])).toBe(20);
    expect(machineOf(S, COEF, [])).toBe(20);
    expect(machineOf(S, DEAL, [-35, 80])).toBe(-35);
    expect(machineOf(S, RESULT, [15, 60])).toBe(15);
    expect(machineOf(S, LABEL, [70])).toBe(-30);
  });

  it('his handles: one per thing he sets, kept in their limits', () => {
    expect(Object.keys(HANDLES)).toEqual(['try', 'coef', 'result', 'label']);
    expect(startHis(TRY)).toEqual({ x: 50 });
    expect(startHis(COEF)).toEqual({ c: 100 });
    expect(startHis(LABEL)).toEqual({ dir: 0, t: 0 });
    // an announced outline starts as wide as the poster fed — never at the width that comes out
    expect(startHis(RESULT, [15, 60])).toEqual({ y: 60 });
    expect(setHandle({ x: 50 }, 'x', 0)).toEqual({ x: 10 });
    expect(setHandle({ x: 50 }, 'x', 999)).toEqual({ x: 150 });
    expect(setHandle({ c: 100 }, 'c', 120)).toEqual({ c: 120 });
    const same = { c: 120 };
    expect(setHandle(same, 'c', 120)).toBe(same);
    expect(setHandle({ dir: 0, t: 0 }, 'dir', 2)).toEqual({ dir: 2, t: 0 });
  });
});

describe('percent — a launch', () => {
  it('a try prints the poster he feeds', () => {
    expect(outcomeOf(TRY, 20, [], { x: 80 })).toEqual({ ok: true, x: 80, y: 96 });
  });
  it('his multiplier is laid over the machine’s print: only 1 + t/100 fits', () => {
    expect(outcomeOf(COEF, 20, [], { c: 120 })).toEqual({ ok: true, x: 60, y: 72, part: null });
    expect(outcomeOf(COEF, 20, [], { c: 102 })).toEqual({ ok: false, x: 60, y: 72, part: { his: 61.2 } });
    // « + 8 % » is 1,08 — not 1,8
    expect(outcomeOf(DEAL, 8, [8, 50], { c: 180 }).ok).toBe(false);
    expect(outcomeOf(DEAL, 8, [8, 50], { c: 108 })).toEqual({ ok: true, x: 50, y: 54, part: null });
    // a reduction: 1 − 35/100
    expect(outcomeOf(DEAL, -35, [-35, 80], { c: 65 })).toEqual({ ok: true, x: 80, y: 52, part: null });
    expect(outcomeOf(DEAL, -35, [-35, 80], { c: 35 }).ok).toBe(false);
  });
  it('a print he announces', () => {
    expect(outcomeOf(RESULT, 15, [15, 60], { y: 69 })).toEqual({ ok: true, x: 60, y: 69, part: null });
    expect(outcomeOf(RESULT, 15, [15, 60], { y: 75 })).toEqual({ ok: false, x: 60, y: 69, part: { his: 75 } });
    expect(outcomeOf(RESULT, -20, [-20, 90], { y: 72 }).ok).toBe(true);
  });
  it('a machine without its label: the way AND the percentage', () => {
    expect(outcomeOf(LABEL, 35, [135], { dir: 1, t: 35 })).toEqual({ ok: true, x: 100, y: 135, part: null });
    expect(outcomeOf(LABEL, 35, [135], { dir: 1, t: 53 })).toEqual({ ok: false, x: 100, y: 135, part: { his: 153 } });
    expect(outcomeOf(LABEL, -30, [70], { dir: 2, t: 30 })).toEqual({ ok: true, x: 100, y: 70, part: null });
    // × 0,7 is not « − 70 % »
    expect(outcomeOf(LABEL, -30, [70], { dir: 2, t: 70 })).toEqual({ ok: false, x: 100, y: 70, part: { his: 30 } });
    expect(outcomeOf(LABEL, -30, [70], { dir: 1, t: 30 }).ok).toBe(false);
  });
  it('« Démo ▸ » wins every goal, and a try never prints the same width twice', () => {
    expect(outcomeOf(COEF, 20, [], winOf(COEF, 20, [])).ok).toBe(true);
    expect(outcomeOf(DEAL, -35, [-35, 80], winOf(DEAL, -35, [-35, 80])).ok).toBe(true);
    expect(outcomeOf(RESULT, 15, [15, 60], winOf(RESULT, 15, [15, 60])).ok).toBe(true);
    expect(outcomeOf(LABEL, -30, [70], winOf(LABEL, -30, [70])).ok).toBe(true);
    expect(winOf(TRY, 20, [], [])).toEqual({ x: 50 });
    expect(winOf(TRY, 20, [], [50, 80])).toEqual({ x: 100 });
  });
});

describe('percent — the words and the formula line', () => {
  const NB = ' ';
  it('the formula line shows what the machine does, with HIS numbers', () => {
    expect(askTex(TRY, 20, [], { x: 50 })).toBe('+\\,20\\,\\% \\;:\\quad 50 \\longmapsto \\;?');
    expect(askTex(COEF, 20, [], { c: 102 })).toBe('+\\,20\\,\\% \\;:\\quad x \\longmapsto 1{,}02\\,x\\;?');
    expect(askTex(RESULT, 15, [15, 60], { y: 69 })).toBe('+\\,15\\,\\% \\;:\\quad 60 \\longmapsto 69\\;?');
    expect(askTex(LABEL, 35, [135], { dir: 0, t: 0 })).toContain('\\times\\,1{,}35');
    expect(askTex(LABEL, 35, [135], { dir: 2, t: 35 })).toContain('-\\,35\\,\\%');
  });
  it('after a launch: the print of a try; the linear function once his multiplier fits; nothing after a miss', () => {
    expect(holdTex(TRY, 20, { ok: true, x: 50, y: 60 })).toBe('+\\,20\\,\\% \\;:\\quad 50 \\longmapsto 60');
    expect(holdTex(COEF, 20, { ok: true, x: 60, y: 72 })).toBe('+\\,20\\,\\% \\;:\\quad x \\longmapsto 1{,}2\\,x');
    expect(holdTex(COEF, 20, { ok: false, x: 60, y: 72 })).toBeNull();
    expect(holdTex(LABEL, -30, { ok: true, x: 100, y: 70 })).toBe('\\times\\,0{,}7 \\;:\\quad -\\,30\\,\\%');
  });
  it('Zéro tells what the machine printed and what HIS number gives — never the multiplier he missed', () => {
    expect(runWords(TRY, 20, { ok: true, x: 50, y: 60 }, { x: 50 })).toBe(
      `L’affiche de $50$${NB}cm sort à $60$${NB}cm.`,
    );
    const o = outcomeOf(COEF, 20, [], { c: 102 });
    const miss = runWords(COEF, 20, o, { c: 102 });
    expect(miss).toContain(`$72$${NB}cm`);
    expect(miss).toContain(`$61{,}2$${NB}cm`);
    expect(miss).not.toContain('\\times');
    expect(/faux/i.test(miss)).toBe(false);
    const lost = runWords(LABEL, -30, outcomeOf(LABEL, -30, [70], { dir: 2, t: 70 }), { dir: 2, t: 70 });
    expect(lost).not.toContain('\\%');
    expect(runWords(LABEL, -30, outcomeOf(LABEL, -30, [70], { dir: 2, t: 30 }), { dir: 2, t: 30 })).toContain(
      'une diminution de $30\\,\\%$',
    );
  });
  it('his prints are kept in order of the width fed, one row per width', () => {
    expect(addRow([{ x: 80, y: 96 }], 50, 60)).toEqual([
      { x: 50, y: 60 },
      { x: 80, y: 96 },
    ]);
    expect(addRow([{ x: 50, y: 60 }], 50, 60)).toHaveLength(1);
  });
});

describe('percent — data the scene cannot play', () => {
  it('accepts the scene of this file', () => {
    expect(() => checkPercent(S)).not.toThrow();
    expect(checkPercent(S).host).toBe('L’imprimeur');
  });
  it('refuses a machine of 0 %, a goal with no pool, a one-launch goal with one question, a print off the wall', () => {
    expect(() => checkPercent({ ...S, machine: { t: 0 } })).toThrow(/percentage/);
    expect(() => checkPercent({ ...S, goals: [{ kind: 'result' }] })).toThrow(/pool/);
    expect(() => checkPercent({ ...S, goals: [{ kind: 'label', once: true, pool: [[135]] }] })).toThrow(/one-launch/);
    expect(() => checkPercent({ ...S, goals: [{ kind: 'result', pool: [[100, 120]] }] })).toThrow(/wall/);
    expect(() => checkPercent({ ...S, goals: [{ kind: 'result', pool: [[15, 50]] }] })).toThrow(/whole width/);
    expect(() => checkPercent({ ...S, goals: [{ kind: 'label', pool: [[100]] }] })).toThrow(/multiplier/);
    expect(() => checkPercent({ ...S, goals: [{ kind: 'zoom' }] })).toThrow(/kind/);
  });
});

describe('percent — the width he announces, on the poster (`result`)', () => {
  const NB = ' ';
  it('the edge of his outline: a whole number of cm on the wall’s ruler, from 1 to the wall’s end', () => {
    expect(widthAt(0, 1.5)).toBe(1);
    expect(widthAt(90, 1.5)).toBe(60);
    expect(widthAt(91, 1.5)).toBe(61);
    expect(widthAt(90.7, 1.5)).toBe(60);
    expect(widthAt(-40, 1.5)).toBe(1);
    expect(widthAt(9999, 1.5)).toBe(WALL);
    // ← → (1 cm), ⇧ (10 cm) and typing go through the same limits
    expect(setHandle({ y: 60 }, 'y', 61)).toEqual({ y: 61 });
    expect(setHandle({ y: 60 }, 'y', 0)).toEqual({ y: 1 });
    expect(setHandle({ y: 60 }, 'y', 999)).toEqual({ y: WALL });
  });
  it('what HIS width means: the multiplication it would be — exact, or « environ » with four decimals', () => {
    expect(hisCoefOf(80, 60)).toEqual({ tex: '0{,}75', exact: true });
    expect(hisCoefOf(80, 55)).toEqual({ tex: '0{,}687\\,5', exact: true });
    expect(hisCoefOf(60, 40)).toEqual({ tex: '0{,}666\\,7', exact: false });
    expect(hisCoefOf(50, 50)).toEqual({ tex: '1', exact: true });
  });
  it('a miss says what HIS width means — never the width that comes out, never the machine’s multiplier', () => {
    const goal = { kind: 'result', pool: [[-35, 80]] };
    const o = outcomeOf(goal, -35, [-35, 80], { y: 60 });
    expect(o.ok).toBe(false);
    expect(runWords(goal, -35, o, { y: 60 })).toBe(
      `Tu annonces $60$${NB}cm${NB}: ce serait multiplier $80$${NB}cm par $0{,}75$. La machine «${NB}$-\\,35\\,\\%$${NB}» ne multiplie pas par ce nombre.`,
    );
    // every wrong width of every poster: the numbers of the sentence, one by one, are never the right ones
    const tokens = (s) => [...s.matchAll(/\$([^$]*)\$/g)].map((m) => m[1]);
    for (const [t, x] of [
      [-35, 80],
      [-25, 80],
      [-40, 50],
      [-5, 60],
      [-15, 60],
      [-4, 100],
    ]) {
      const right = outOf(x, coefOf(t));
      for (let y = 1; y <= WALL; y += 1) {
        if (y === right) continue;
        const said = runWords(goal, t, outcomeOf(goal, t, [t, x], { y }), { y });
        const seen = tokens(said);
        expect(seen, `${t} ${x} ${y}`).not.toContain(String(right));
        expect(seen, `${t} ${x} ${y}`).not.toContain(coefTex(coefOf(t)));
        expect(/faux/i.test(said)).toBe(false);
        expect(said.includes('environ')).toBe((y * 10000) % x !== 0);
      }
    }
  });
  it('after a miss the poster drawn is HIS width — never the machine’s print; a right one is the print', () => {
    const goal = { kind: 'result', pool: [[-25, 80]] };
    const miss = outcomeOf(goal, -25, [-25, 80], { y: 55 });
    expect(drawnOf(goal, miss, { y: 55 })).toBe(55);
    expect(drawnOf(goal, miss, { y: 55 })).not.toBe(miss.y);
    // no announcement shows the print it missed: for every wrong width, what is drawn is that width
    for (let y = 1; y <= WALL; y += 1) {
      const o = outcomeOf(goal, -25, [-25, 80], { y });
      expect(drawnOf(goal, o, { y })).toBe(y);
    }
    const right = outcomeOf(goal, -25, [-25, 80], { y: 60 });
    expect(drawnOf(goal, right, { y: 60 })).toBe(60);
    // the other goals draw the machine's print, as before
    const test = outcomeOf(COEF, 20, [], { c: 102 });
    expect(drawnOf(COEF, test, { c: 102 })).toBe(72);
  });
  it('a right print: the formula line shows HIS multiplication, the width fed times the machine’s number', () => {
    const goal = { kind: 'result', pool: [[-35, 80]] };
    const o = outcomeOf(goal, -35, [-35, 80], { y: 52 });
    expect(o.ok).toBe(true);
    expect(holdTex(goal, -35, o)).toBe('-\\,35\\,\\% \\;:\\quad 80 \\times 0{,}65 = 52');
    expect(holdTex(goal, -35, outcomeOf(goal, -35, [-35, 80], { y: 60 }))).toBeNull();
    expect(runWords(goal, -35, o, { y: 52 })).toContain('exactement ce que tu annonçais');
  });
  it('a reducing machine is checked like any other: a print announced is a whole number of cm on the wall', () => {
    const spec = {
      machine: { t: -20 },
      goals: [
        TRY,
        {
          kind: 'result',
          pool: [
            [-25, 80],
            [-5, 60],
          ],
        },
      ],
    };
    expect(() => checkPercent(spec)).not.toThrow();
    expect(() => checkPercent({ ...spec, goals: [{ kind: 'result', once: true, pool: [[-25, 80]] }] })).toThrow(
      /one-launch/,
    );
    expect(() => checkPercent({ ...spec, goals: [{ kind: 'result', pool: [[-35, 50]] }] })).toThrow(/whole width/);
  });
});

describe('typing a multiplier with digits only', () => {
  const type = (keys, now = 100) =>
    keys.reduce((typed, k) => typeCoef(typed, k === '<' ? 'back' : 'digit', Number(k), now), '');
  it('the digits are read as they are written: the units, then the hundredths', () => {
    expect(coefTyped(type(['1']))).toBe(100);
    expect(coefTyped(type(['1', '2']))).toBe(120);
    expect(coefTyped(type(['1', '0', '8']))).toBe(108);
    expect(coefTyped(type(['0', '8']))).toBe(80);
    expect(coefTyped(type(['0', '6', '5']))).toBe(65);
    expect(coefTyped(type(['0', '0', '5']))).toBe(5);
  });
  it('a fourth digit starts another number; ⌫ takes the last digit away', () => {
    expect(coefTyped(type(['1', '0', '8', '0']))).toBe(0);
    expect(coefTyped(type(['1', '0', '8', '0', '7']))).toBe(70);
    expect(coefTyped(type(['1', '3', '5', '<']))).toBe(130);
    expect(coefTyped(type(['1', '3', '<', '<']))).toBe(0);
  });
  it('⌫ with nothing typed yet starts from the number shown', () => {
    expect(typeCoef('', 'back', undefined, 135)).toBe('13');
    expect(typeCoef('', 'back', undefined, 120)).toBe('1');
    expect(typeCoef('', 'back', undefined, 80)).toBe('0');
    expect(typeCoef('', 'back', undefined, 8)).toBe('00');
  });
});
