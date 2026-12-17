import { describe, expect, it } from 'vitest';
import {
  beforeTest,
  brevetStrip,
  canMoveDay,
  currentStep,
  dayHolds,
  dayTitle,
  deferDay,
  departure,
  departureWords,
  detailRows,
  diffDays,
  upcoming,
  hasPoint,
  homeState,
  moveWeekday,
  nextDeparture,
  relDay,
  resultChip,
  sessionMinutes,
  sessionsLine,
  stepGo,
  stepLabel,
  stepName,
  stepsSummary,
  tapDay,
  isTestEve,
  eveChapters,
  WHEN,
  weekLine,
  weekdayName,
  weekdayOf,
  whyLine,
} from './planModel';

const NB = ' ';
const TODAY = '2026-12-13'; // a Sunday
// the test's own day arithmetic (the page no longer adds days since the test panel left for /espace/controle)
const addDays = (date, n) => new Date(Date.parse(`${date}T00:00:00Z`) + n * 86400000).toISOString().slice(0, 10);
const days = Array.from({ length: 7 }, (_, k) => {
  const date = addDays(TODAY, k);
  return {
    date,
    weekday: weekdayOf(date),
    today: k === 0,
    planned: [7, 3, 6].includes(weekdayOf(date)),
    done: false,
    test: false,
  };
});

describe('dates, counted in days of the school', () => {
  it('adds, counts and names days', () => {
    expect(diffDays(TODAY, '2026-12-19')).toBe(6);
    expect(weekdayOf(TODAY)).toBe(7);
    expect(weekdayOf('2026-12-14')).toBe(1);
    expect(weekdayName('2026-12-16')).toBe('mercredi');
  });
  it('says a day relative to today', () => {
    expect(relDay(TODAY, TODAY)).toBe('aujourd’hui');
    expect(relDay('2026-12-14', TODAY)).toBe('demain');
    expect(relDay('2026-12-16', TODAY)).toBe(`dans 3${NB}jours`);
    expect(relDay('2026-12-11', TODAY)).toBe(`il y a 2${NB}jours`);
    expect(dayTitle(TODAY, TODAY)).toBe('Aujourd’hui');
    expect(dayTitle('2026-12-19', TODAY)).toBe('Samedi');
  });
  it('counts sessions with the singular for 0 and 1', () => {
    expect(sessionsLine(1, 3)).toBe(`1${NB}séance sur 3`);
    expect(sessionsLine(2, 3)).toBe(`2${NB}séances sur 3`);
  });
});

describe('a departure', () => {
  const test = { unit: { code: 'thales', title: 'Thalès' }, on: '2026-12-18' };
  it('says its state in words', () => {
    expect(departure({ date: '2026-12-11', state: 'done' }, TODAY)).toMatchObject({ day: 'Vendredi', tone: 'done' });
    expect(departure({ date: TODAY, state: 'today' }, TODAY)).toMatchObject({
      day: 'Aujourd’hui',
      chip: 'à quai',
      tone: 'now',
    });
    expect(departure({ date: '2026-12-10', state: 'missed' }, TODAY)).toMatchObject({
      chip: 'à rattraper',
      tone: 'missed',
    });
    expect(departure({ date: '2026-12-16', state: 'planned', unit: { code: 'x' } }, TODAY)).toMatchObject({
      chip: `dans 3${NB}jours`,
      tone: '',
    });
  });
  it('is « avant le contrôle » before a test on its chapter only', () => {
    expect(departure({ date: '2026-12-16', state: 'planned', unit: { code: 'thales' } }, TODAY, test).tone).toBe(
      'ctrl',
    );
    expect(departure({ date: '2026-12-19', state: 'planned', unit: { code: 'thales' } }, TODAY, test).tone).toBe('');
    expect(beforeTest('2026-12-16', 'autre', test)).toBe(false);
  });
});

describe('the words of the session', () => {
  const steps = [
    { kind: 'lesson', minutes: 6 },
    { kind: 'practice', minutes: 7, count: 8 },
    { kind: 'point', minutes: 2, count: 2 },
  ];
  it('says why this chapter', () => {
    expect(whyLine('gap')).toBe(`Tu as buté sur ce chapitre${NB}: on reprend là.`);
    expect(whyLine('test', { test: { on: '2026-12-18' } })).toContain('Contrôle vendredi');
    expect(whyLine('nope')).toBe('');
  });
  it('labels each step and its button', () => {
    expect(stepLabel(steps[1])).toBe(`8${NB}questions d’entraînement`);
    expect(stepLabel(steps[2])).toBe(`Le point${NB}: 2${NB}questions pour ta carte`);
    expect(stepGo({ kind: 'game' })).toBe('Jouer ▶');
  });
  it('says the whole session in one sentence', () => {
    expect(stepsSummary(steps, 15)).toBe(`15${NB}minutes${NB}: la leçon-jeu, 8${NB}questions, puis le point.`);
    expect(stepsSummary([{ kind: 'practice', count: 4 }], 5)).toBe(`5${NB}minutes${NB}: 4${NB}questions.`);
    expect(sessionMinutes(steps, 30)).toBe(15);
    expect(sessionMinutes([], 30)).toBe(30);
  });
  it('knows the current station: a point counts once the server has it', () => {
    expect(currentStep(steps, [])).toBe(0);
    expect(currentStep(steps, [0])).toBe(1);
    expect(currentStep(steps, [0, 1, 2])).toBe(3);
    expect(hasPoint(steps)).toBe(true);
    expect(hasPoint(steps.slice(0, 2))).toBe(false);
  });
});

describe('what « Aujourd’hui » shows', () => {
  it('reads the state of the plan', () => {
    expect(homeState(null)).toBe('off');
    expect(homeState({ enabled: false })).toBe('off');
    expect(homeState({ enabled: true, ready: false })).toBe('notReady');
    expect(homeState({ enabled: true, ready: true, now: { state: 'session' } })).toBe('session');
    expect(homeState({ enabled: true, ready: true, now: { state: 'missed' } })).toBe('missed');
    expect(homeState({ enabled: true, ready: true, now: { state: 'none' } })).toBe('rest');
  });
  it('finds the next departure after today', () => {
    const plan = { today: TODAY, next: [{ date: TODAY }, { date: '2026-12-16', unit: { title: 'Puissances' } }] };
    expect(nextDeparture(plan).date).toBe('2026-12-16');
    expect(departureWords(nextDeparture(plan))).toBe('mercredi, Puissances');
    expect(nextDeparture({ today: TODAY, now: { nextOn: '2026-12-19' } }).date).toBe('2026-12-19');
    expect(nextDeparture({ today: TODAY })).toBe(null);
  });
  it('offers to defer a missed session only to a free day of this week', () => {
    const plan = { today: TODAY, days, week: { to: TODAY, sessions: [] } };
    // a Sunday is the last day of its week: nothing after it
    expect(deferDay(plan)).toBe(null);
    const wed = {
      today: '2026-12-16',
      days: days.map((d) => ({ ...d, date: addDays(d.date, 3) })),
      week: { to: '2026-12-20', sessions: [] },
    };
    wed.days.forEach((d) => {
      d.weekday = weekdayOf(d.date);
      d.planned = [3, 6, 7].includes(d.weekday);
    });
    expect(deferDay(wed)).toBe('2026-12-17');
  });
});

describe('the next departures', () => {
  it('are today’s session then the next planned days, three at most', () => {
    const plan = {
      today: TODAY,
      now: { state: 'session', unit: { code: 'a' } },
      next: [
        { date: '2026-12-19', unit: { code: 'c' } },
        { date: TODAY, unit: { code: 'a' } },
        { date: '2026-12-16', unit: { code: 'b' } },
        { date: '2026-12-23' },
      ],
    };
    expect(upcoming(plan).map((d) => [d.date, d.state])).toEqual([
      [TODAY, 'today'],
      ['2026-12-16', 'planned'],
      ['2026-12-19', 'planned'],
    ]);
    expect(upcoming({ ...plan, now: { state: 'none' } })).toHaveLength(3);
  });
});

describe('moving a session on the week’s line', () => {
  it('moves one weekday to a free one, three distinct days kept', () => {
    expect(moveWeekday([3, 6, 7], 3, 4)).toEqual([4, 6, 7]);
    expect(moveWeekday([3, 6, 7], 3, 6)).toBe(null);
    expect(moveWeekday([3, 6, 7], 1, 2)).toBe(null);
    expect(moveWeekday([3, 6, 7], 3, 3)).toBe(null);
  });
  it('never moves today’s own session once started or done', () => {
    expect(canMoveDay(days[0])).toBe(true);
    expect(canMoveDay(days[0], { started: true })).toBe(false);
    expect(canMoveDay({ ...days[0], done: true })).toBe(false);
    expect(canMoveDay(days[1])).toBe(false);
  });
  it('a tap on a session then on a free day makes the move', () => {
    const opts = { weekdays: [3, 6, 7] };
    expect(tapDay(days, null, 1, opts)).toEqual({ selected: null, weekdays: null, say: 'pickFree' });
    const a = tapDay(days, null, 3, opts);
    expect(a).toEqual({ selected: 3, weekdays: null, say: 'picked' });
    expect(tapDay(days, 3, 3, opts).selected).toBe(null);
    expect(tapDay(days, 3, 4, opts)).toEqual({ selected: null, weekdays: [4, 6, 7], say: 'moved' });
    expect(tapDay(days, null, 7, { ...opts, started: true }).say).toBe('cannotMove');
  });
});

describe('« Contrôle demain »', () => {
  it('lists the chapters with content first, in the year’s order', () => {
    const units = [
      { id: 'a', title: 'A', number: 1 },
      { id: 'b', title: 'B', number: 2 },
      { id: 'c', title: 'C', number: 3 },
    ];
    expect(eveChapters(units, (u) => u.id !== 'b').map((u) => [u.id, u.open])).toEqual([
      ['a', true],
      ['c', true],
      ['b', false],
    ]);
    expect(WHEN).toEqual(['tomorrow', 'soon', 'next_week']);
  });
  it('knows the eve of a test', () => {
    const plan = { today: TODAY, test: { unit: { code: 'u' }, on: '2026-12-14' }, now: { unit: { code: 'u' } } };
    expect(isTestEve(plan)).toBe(true);
    expect(isTestEve({ ...plan, test: { ...plan.test, on: '2026-12-15' } })).toBe(false);
    expect(isTestEve({ ...plan, now: { unit: { code: 'v' } } })).toBe(false);
    expect(stepLabel({ kind: 'revision' })).toBe('L’essentiel du chapitre, à revoir');
    expect(stepGo({ kind: 'revision' })).toBe('Revoir l’essentiel ▶');
  });
});

describe('his week on the water', () => {
  const plan = {
    today: '2026-12-16', // a Wednesday
    week: {
      from: '2026-12-14',
      sessions: [
        { date: '2026-12-14', state: 'done', unit: { title: 'Multiples' } },
        { date: '2026-12-16', state: 'today', unit: { title: 'Thalès' } },
      ],
    },
    days: Array.from({ length: 7 }, (_, k) => {
      const date = addDays('2026-12-16', k);
      const weekday = weekdayOf(date);
      return { date, weekday, today: k === 0, planned: [2, 3, 6].includes(weekday), done: false, test: k === 2 };
    }),
    next: [{ date: '2026-12-19', unit: { title: 'Puissances' } }],
  };

  it('runs from Monday to Sunday, each day with what it holds', () => {
    const week = weekLine(plan);
    expect(week.map((d) => d.tone)).toEqual(['done', 'later', 'today', 'free', 'free', 'planned', 'free']);
    expect(week.map((d) => d.planned)).toEqual([false, true, true, false, false, true, false]);
    expect(week[5]).toMatchObject({ name: 'Samedi', date: '2026-12-19', unit: { title: 'Puissances' } });
    expect(week.findIndex((d) => d.test)).toBe(4);
    expect(weekLine(null)).toEqual([]);
  });

  it('says what a day holds', () => {
    const week = weekLine(plan);
    expect(dayHolds(week[0], plan.today)).toBe(`Lundi${NB}: Multiples, fait.`);
    expect(dayHolds(week[1], plan.today)).toBe(`Mardi${NB}: une séance, dans 6${NB}jours.`);
    expect(dayHolds(week[2], plan.today)).toBe(`Aujourd’hui${NB}: Thalès.`);
    expect(dayHolds(week[3], plan.today)).toBe(`Jeudi${NB}: rien de prévu.`);
    expect(dayHolds(week[5], plan.today)).toBe(`Samedi${NB}: Puissances, dans 3${NB}jours.`);
  });

  it('gives each step its short name', () => {
    expect(stepName({ kind: 'practice', count: 8 })).toBe(`8${NB}questions`);
    expect(stepName({ kind: 'revision' })).toBe('L’essentiel');
  });
});

describe('the way to the brevet', () => {
  it('lays months, periods and the weeks left on the width', () => {
    const lay = brevetStrip(
      [
        { key: 'catch_up', from: TODAY, to: '2027-01-31', count: 4 },
        { key: 'follow', from: '2027-02-01', to: '2027-04-30', count: 6 },
        { key: 'revise', from: '2027-05-01', to: '2027-06-28', count: 13 },
      ],
      TODAY,
      { date: '2027-06-28', weeks: 28 },
      1000,
    );
    expect(lay.months.map((m) => m.label)).toEqual(['Déc.', 'Janv.', 'Févr.', 'Mars', 'Avril', 'Mai', 'Juin']);
    expect(lay.bars[0].x).toBe(0);
    expect(Math.round(lay.bars[2].x + lay.bars[2].w)).toBe(1000);
    expect(lay.bars[0].label).toBe(`Rattraper 4${NB}chapitres`);
    expect(lay.weeks).toBe(28);
    expect(brevetStrip([], TODAY, null, 1000)).toBe(null);
  });
});

describe('what the parent sees', () => {
  it('lists every answer, newest check first, with words for the result', () => {
    const rows = detailRows([
      { uuid: 'a', kind: 'check', finishedAt: '2026-12-01T10:00:00Z', answers: [{ result: 'ok' }] },
      {
        uuid: 'b',
        kind: 'point',
        finishedAt: '2026-12-12T10:00:00Z',
        answers: [{ result: 'retry' }, { result: 'unsure' }],
      },
    ]);
    expect(rows.map((r) => r.key)).toEqual(['b:0', 'b:1', 'a:0']);
    expect(resultChip('ok')).toEqual({ label: 'réussi', tone: 'ok' });
    expect(resultChip('retry').label).toBe('à revoir');
    expect(resultChip('odd')).toEqual({ label: 'pas sûr', tone: 'unsure' });
  });
});
