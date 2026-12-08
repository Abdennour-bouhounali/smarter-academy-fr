// The scene kind `rhythm` — its pure part: where a rhythm is, the answers of the goals, what the world shows at his
// flag, the share, the clock's words, the neutral sentences (never a verdict, never the meeting after a wrong flag), the
// handles, and the check of a place's data.
import { describe, it, expect } from 'vitest';
import { stringsIn, typographyErrors } from '../../kit/authoring/test/suites';
import {
  answerOf,
  askTex,
  atStop,
  atTex,
  checkRhythm,
  gcdOf,
  labelOf,
  lcmOf,
  lengthOf,
  nextIndex,
  nudgeFlag,
  outcomeAt,
  periodsFor,
  posOf,
  runWords,
  shareAt,
  shareStrip,
  shareWords,
  shareStart,
  startFlags,
  stopsOf,
  stripWords,
  tickStep,
} from './rhythm';

const sp = (s) => s.replace(/[\u00a0\u202f]/g, ' ');
const clock = { kind: 'clock', start: [8, 0] };
const lanes = [
  { name: 'la ligne 1', fem: true },
  { name: 'la ligne 2', fem: true },
];
const meet = {
  kind: 'meet',
  pool: [
    [6, 10],
    [8, 12],
  ],
  battery: 4,
};
const spec = (goals, more = {}) => ({ kind: 'rhythm', lanes, axis: clock, span: 60, goals, ...more });

describe('where a rhythm is', () => {
  it('waits at a stop, then arrives exactly on the next multiple', () => {
    expect(posOf(6, 0)).toBe(0);
    expect(posOf(6, 2)).toBe(0);
    expect(posOf(6, 6)).toBe(6);
    expect(posOf(6, 12)).toBe(12);
    const mid = posOf(6, 4.5);
    expect(mid).toBeGreaterThan(0);
    expect(mid).toBeLessThan(6);
    for (let t = 0; t < 30; t += 0.25) expect(posOf(6, t + 0.25)).toBeGreaterThanOrEqual(posOf(6, t));
  });
  it('stops and the time at a stop', () => {
    expect(stopsOf(6, 30)).toEqual([6, 12, 18, 24, 30]);
    expect(atStop(6, 24)).toBe(true);
    expect(atStop(10, 24)).toBe(false);
    expect(atStop(6, 0)).toBe(false);
  });
});

describe('the answers', () => {
  it('the first meeting, all of them, the period to set, the share', () => {
    expect(answerOf(meet, [6, 10])).toBe(30);
    expect(answerOf({ kind: 'once' }, [12, 28])).toBe(84);
    expect(answerOf({ kind: 'meet' }, [2, 3, 4])).toBe(12);
    expect(answerOf({ kind: 'all', count: 3 }, [6, 9])).toEqual([18, 36, 54]);
    expect(answerOf({ kind: 'set' }, [6, 30])).toBe(30);
    expect(answerOf({ kind: 'share' }, [24, 36])).toBe(12);
    expect(lcmOf([4, 6, 9])).toBe(36);
    expect(gcdOf([84, 98])).toBe(14);
    expect(periodsFor(6, 30, [2, 20])).toEqual([5, 10, 15]);
  });
  it('what the world shows at his flag', () => {
    expect(outcomeAt([6, 10], 30)).toEqual({ together: true, first: true, before: null });
    expect(outcomeAt([6, 10], 60)).toEqual({ together: true, first: false, before: 30 });
    expect(outcomeAt([6, 10], 24).together).toBe(false);
    expect(shareAt([24, 36], 12)).toEqual({ ra: 0, rb: 0, fits: true, best: true });
    expect(shareAt([24, 36], 6)).toEqual({ ra: 0, rb: 0, fits: true, best: false });
    expect(shareAt([24, 36], 10)).toEqual({ ra: 4, rb: 6, fits: false, best: false });
  });
});

describe('the clock’s words and the formula line', () => {
  it('labels and lengths', () => {
    expect(labelOf(clock, 24)).toMatch(/^8\s?h\s?24$/u);
    expect(sp(labelOf({ kind: 'day' }, 12))).toBe('jour 13');
    expect(sp(labelOf({ kind: 'count', unit: 's' }, 264))).toBe('264 s');
    expect(sp(lengthOf({ kind: 'day' }, 1))).toBe('1 jour');
    expect(sp(lengthOf({ kind: 'day' }, 4))).toBe('4 jours');
    expect(tickStep(60, 8)).toBe(10);
  });
  it('the announcement never holds the answer; after the run, the divisions', () => {
    const t = askTex(meet, [6, 10], 24);
    expect(t).toContain('\\overset{?}{=} 24');
    expect(t).not.toContain('30');
    expect(atTex([6, 10], 30)).toBe('30 = 6 \\times 5 = 10 \\times 3');
    expect(atTex([6, 10], 24)).toBe('24 = 6 \\times 4 \\qquad 24 = 10 \\times 2 + 4');
    // a day axis: the number on his flag, counted from day 1
    expect(askTex(meet, [2, 3], 28, 1)).toBe('1 + 2 \\times \\square = 1 + 3 \\times \\square \\overset{?}{=} 29');
    expect(atTex([2, 3], 30, 1)).toBe('31 = 1 + 2 \\times 15 = 1 + 3 \\times 10');
  });
});

describe('the words of the world', () => {
  const words = [
    runWords({ lanes, periods: [6, 10], T: 30, axis: clock }),
    runWords({ lanes, periods: [6, 10], T: 60, axis: clock }),
    runWords({ lanes, periods: [6, 10], T: 24, axis: clock }),
    runWords({ lanes, periods: [6, 10], T: 4, axis: clock }),
    runWords({ lanes, periods: [2, 3, 4], T: 9, axis: { kind: 'day' } }),
    shareWords([24, 36], 12),
    shareWords([24, 36], 6),
    shareWords([24, 36], 10),
    ...stripWords({ lanes, periods: [6, 10], T: 30, axis: clock }),
    ...stripWords({ lanes, periods: [6, 10], T: 24, axis: clock }),
    ...shareStrip([24, 36], 6),
    ...shareStrip([24, 36], 10),
  ];
  it('French typography, never « faux »', () => {
    for (const s of stringsIn(words)) {
      expect(typographyErrors(s), s).toEqual([]);
      expect(/\bfaux\b/i.test(s), s).toBe(false);
    }
  });
  it('a wrong flag never names the meeting, nor the next stop', () => {
    // 6 and 10 meet at 8 h 30; at 8 h 24 line 2 passed at 8 h 20: its next stop (8 h 30) is never said
    expect(words[2]).not.toMatch(/8\s?h\s?30/u);
    expect(words[2]).toMatch(/8\s?h\s?20/u);
    // at 9 h they are together but not for the first time: the first meeting is not said
    expect(words[1]).not.toMatch(/8\s?h\s?30/u);
    expect(words[1]).toMatch(/premier/);
    // the share: the rests, never the greatest piece
    expect(words[7]).not.toMatch(/12/);
    expect(words[6]).not.toMatch(/12/);
  });
});

describe('the handles and dealing', () => {
  it('start, nudge, next', () => {
    // the first passages of the slower line, never on a meeting
    expect(startFlags([6, 10], 1, [30])).toEqual([10]);
    expect(startFlags([6, 9], 3, [18, 36, 54])).toEqual([9, 19, 28]);
    expect(startFlags([66, 88], 1, [264])).toEqual([88]);
    expect(shareStart(40, 12)).toBe(11);
    expect(shareStart(40, 11)).toBe(12);
    expect(nudgeFlag(1, -1, 60)).toBe(1);
    expect(nudgeFlag(59, 10, 60)).toBe(60);
    expect(nextIndex([1, 2, 3], 2)).toBe(0);
  });
});

describe('checkRhythm', () => {
  it('accepts a good place', () => {
    expect(() =>
      checkRhythm(
        spec([
          meet,
          {
            kind: 'once',
            pool: [
              [12, 28],
              [14, 21],
            ],
            span: 120,
          },
        ]),
      ),
    ).not.toThrow();
  });
  it('refuses what the scene cannot play', () => {
    expect(() => checkRhythm({ ...spec([meet]), lanes: [lanes[0]] })).toThrow(/lanes/);
    expect(() => checkRhythm(spec([meet], { axis: { kind: 'moon' } }))).toThrow(/axis/);
    expect(() => checkRhythm(spec([{ ...meet, battery: 0 }]))).toThrow(/battery/);
    expect(() => checkRhythm(spec([{ ...meet, pool: [[6, 10]] }]))).toThrow(/two entries/);
    expect(() =>
      checkRhythm(
        spec([
          {
            ...meet,
            pool: [
              [6, 12],
              [8, 12],
            ],
          },
        ]),
      ),
    ).toThrow(/divides/);
    expect(() =>
      checkRhythm(
        spec([
          {
            ...meet,
            pool: [
              [7, 11],
              [8, 12],
            ],
          },
        ]),
      ),
    ).toThrow(/beyond/);
    expect(() =>
      checkRhythm(
        spec([
          {
            kind: 'once',
            pool: [
              [6, 10],
              [12, 28],
            ],
            span: 120,
          },
        ]),
      ),
    ).toThrow(/guessed/);
    expect(() =>
      checkRhythm(
        spec([
          {
            kind: 'set',
            pool: [
              [6, 31],
              [6, 30],
            ],
            range: [2, 20],
            battery: 4,
          },
        ]),
      ),
    ).toThrow(/no period/);
    expect(() =>
      checkRhythm(
        spec([
          {
            kind: 'share',
            pool: [
              [9, 10],
              [24, 36],
            ],
            battery: 4,
          },
        ]),
      ),
    ).toThrow(/divisor/);
    expect(() =>
      checkRhythm(
        spec([
          {
            kind: 'all',
            pool: [
              [6, 9],
              [4, 10],
            ],
            count: 6,
            battery: 4,
          },
        ]),
      ),
    ).toThrow(/beyond|flags/);
  });
});
