// KIT2D — the pure parts of the shared machinery of the flat worlds (GAME_WORLD.md « kit2d »).
import { describe, expect, it } from 'vitest';
import { askParts, copyTable, holeRight, holesOf, parseCopyLine } from './copy';
import { KIT_SAY, copyVoice, feedbackLines, feedbackTexts, wrongSentence } from './feedback';
import { ghost, graph, nowPoint, stepMark } from './graph';
import { spotsFor, stopStates } from './map';
import { checkReport, fr, gatesOf, reachable, shuffle, typed } from './num';
import { createAnswerBook, stretchPlan } from './testRun';
import { clipStale, normWord, timeline } from './voice';
import { createTurns } from './dom';
import { dropSnap, glide, snapRotate } from './snap';
import { hourAt } from './city2d';
import { RECORDED, recordedOf, savedOf, sceneHour, stopsOf, storyErrors } from './world2d';

const seeded = (seed) => {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
};

describe('kit2d — what a scene plans dies with it', () => {
  it('runs a plan while its scene is on screen, never once he has left it', () => {
    const turns = createTurns();
    const said = [];
    const old = turns.bound((x) => said.push(`old ${x}`));
    old(1);
    turns.next();
    const fresh = turns.bound((x) => said.push(`new ${x}`));
    old(2);
    fresh(3);
    expect(said).toEqual(['old 1', 'new 3']);
  });
});

describe('kit2d — numbers and orders', () => {
  it('writes and reads French numbers', () => {
    expect(fr(1234.5)).toBe('1\u202f234,5');
    expect(fr(-3)).toBe('−3');
    expect(typed('1\u202f200')).toBe(1200);
    expect(typed('1 200')).toBe(1200);
    expect(typed('12,5')).toBe(12.5);
    expect(typed('douze')).toBeNull();
    // what `fr` writes for a negative (U+2212) reads back: a bench re-reads its own fields
    expect(typed(fr(-2))).toBe(-2);
    expect(typed('\u22123,5')).toBe(-3.5);
    expect(typed('-\u22122')).toBeNull();
  });
  it('deals every choice list anew, keeping its items', () => {
    const list = [1, 2, 3, 4, 5, 6];
    const orders = new Set(Array.from({ length: 12 }, (_, k) => shuffle(list, seeded(k + 1)).join()));
    expect(orders.size).toBeGreaterThan(1);
    expect([...shuffle(list, seeded(3))].sort()).toEqual(list);
    const gates = gatesOf(
      {
        right: 'a',
        wrong: [
          ['b', 'pourquoi b'],
          ['c', 'pourquoi c'],
        ],
      },
      seeded(2),
    );
    expect(gates.filter((g) => g.right).map((g) => g.text)).toEqual(['a']);
    expect(gates.find((g) => g.text === 'b').why).toBe('pourquoi b');
  });
  it('the check-up report names each topic to revise once', () => {
    const qs = [{ topic: 'a' }, { topic: 'b' }, { topic: 'a' }];
    expect(checkReport(qs, [false, true, false])).toEqual({ right: 1, total: 3, missed: ['a'] });
  });
});

describe('kit2d — the map', () => {
  const route = ['check', 'p1', 'p2', 'rush'].map((id) => ({ id, icon: '•', name: id }));
  it('a student opens the stops he reached, a teacher every stop, all once finished', () => {
    expect(stopStates(route, { stage: 1, here: 'p1' })).toEqual(['done', 'here', 'locked', 'locked']);
    expect(stopStates(route, { stage: 1, here: 'p1', preview: true })).toEqual(['done', 'here', 'open', 'open']);
    expect(stopStates(route, { stage: 3, here: 'end', finished: true })).toEqual(['done', 'done', 'done', 'done']);
    expect(reachable(2, 1)).toBe(false);
    expect(reachable(2, 1, { preview: true })).toBe(true);
  });
  it('spreads n stops along the board, left to right', () => {
    const s = spotsFor(5);
    expect(s).toHaveLength(5);
    expect(s.map(([x]) => x)).toEqual([...s.map(([x]) => x)].sort((a, b) => a - b));
    expect(s.every(([x, y]) => x >= 0 && x <= 1100 && y >= 0 && y <= 360)).toBe(true);
  });
});

describe('kit2d — the brevet copy', () => {
  it('reads typed holes, picked holes and text', () => {
    expect(parseCopyLine('La série a $[[8]]$ valeurs, elle [[est|n’est pas]] rangée.')).toEqual([
      { kind: 'text', text: 'La série a $' },
      { kind: 'num', value: '8' },
      { kind: 'text', text: '$ valeurs, elle ' },
      { kind: 'pick', words: ['est', 'n’est pas'] },
      { kind: 'text', text: ' rangée.' },
    ]);
    expect(askParts('Un énoncé. 1) Calcule. 2) Conclus.')).toEqual(['Un énoncé.', '1) Calcule.', '2) Conclus.']);
    // a « 2) » inside a formula is not a part
    expect(askParts('Développe $A = (x + 5)(x - 2) - 3x$. 1) Réduis.')).toEqual([
      'Développe $A = (x + 5)(x - 2) - 3x$.',
      '1) Réduis.',
    ]);
    expect(holesOf({ lines: ['[[12]] et [[oui|non]]', 'sans trou', '[[3,5]]'] })).toEqual(['12', 'oui', '3,5']);
  });
  it('a copy’s table is drawn with its head and one named row per series; no table, no markup', () => {
    const html = copyTable({ head: ['Masse', '$[2\\,;3[$'], rows: [['Le Lac', '4']] }, (t) => `«${t}»`, 'k2');
    expect(html).toContain('data-k2-copy-table');
    expect(html).toContain('<th>«Masse»</th><th>«$[2\\,;3[$»</th>');
    expect(html).toContain('<tr><th>«Le Lac»</th><td>«4»</td></tr>');
    expect(copyTable(undefined, (t) => t)).toBe('');
  });
  it('a root hole is typed under the √: its radicand is never printed, its right fill is the bare number', () => {
    expect(parseCopyLine('donc $SA =$ [[√45]] m.')).toEqual([
      { kind: 'text', text: 'donc $SA =$ ' },
      { kind: 'num', value: '45', root: true },
      { kind: 'text', text: ' m.' },
    ]);
    expect(holesOf({ lines: ['[[45]], donc [[√45]]'] })).toEqual(['45', '45']);
    expect(holeRight({ kind: 'num', value: '45', root: true }, '44', typed)).toBe(false);
  });
  it('a hole is right only with the right value; a wrong one is never corrected by the sentence', () => {
    const num = { kind: 'num', value: '3,5' };
    expect(holeRight(num, '3.5', typed)).toBe(true);
    expect(holeRight(num, '3,50', typed)).toBe(true);
    expect(holeRight(num, '4', typed)).toBe(false);
    expect(holeRight({ kind: 'pick', words: ['est', 'n’est pas'] }, 'n’est pas', typed)).toBe(false);
    expect(holeRight({ kind: 'pick', words: ['est', 'n’est pas'] }, null, typed)).toBe(false);
    const s = wrongSentence(2, [1, 3]);
    expect(s).toBe(
      '2 cases ne vont pas : relis la ligne 1 et la ligne 3. Un correcteur ne lui donnerait pas les points.',
    );
    expect(s).not.toMatch(/3,5|est/);
  });
});

describe('kit2d — the test run', () => {
  it('only the first try counts; a right answer after a miss is a rebound', () => {
    const b = createAnswerBook();
    expect(b.answer(0, true)).toEqual({ first: true, tries: 1, rebound: false });
    expect(b.answer(1, false)).toEqual({ first: true, tries: 1, rebound: false });
    expect(b.answer(1, true)).toEqual({ first: false, tries: 2, rebound: false });
    expect(b.answer(2, true)).toEqual({ first: true, tries: 1, rebound: true });
    expect(b.firsts).toEqual([true, false, true]);
    expect(b.right()).toBe(2);
  });
  it('obstacles grow from one to three, and « sans obstacles » leaves the bonus alone', () => {
    const r = seeded(9);
    // Ligne Express's own stretch (one source since 2026-12-08): grignoteurs and cones, then a bolt in the air
    const foes = (plan) => plan.filter((s) => s.kind !== 'bolt');
    expect(foes(stretchPlan(0, { rand: r }))).toHaveLength(1);
    expect(foes(stretchPlan(8, { rand: r }))).toHaveLength(3);
    const calm = stretchPlan(8, { rand: r, noFoes: true });
    expect(calm.map((s) => s.kind)).toEqual(['bolt']);
    expect(calm[0].high).toBe(150);
    expect(stretchPlan(4, { rand: r }).every((s) => ['bot', 'cone', 'bolt'].includes(s.kind))).toBe(true);
  });
});

describe('kit2d — the words lit as said', () => {
  it('matches the shown words to the said ones; a formula takes the time between its neighbours', () => {
    const say = 'la série va de douze à vingt';
    const said = [
      [0, 0.2],
      [0.2, 0.5],
      [0.5, 0.7],
      [0.7, 0.8],
      [0.8, 1.2],
      [1.2, 1.3],
      [1.3, 1.8],
    ];
    const pieces = [
      { text: 'La' },
      { text: 'série' },
      { text: 'va' },
      { text: 'de' },
      { text: '12', math: true },
      { text: 'à' },
      { text: 'vingt.' },
    ];
    const t = timeline(pieces, say, said);
    expect(t).toHaveLength(7);
    expect(t[1]).toEqual({ s: 0.2, e: 0.5 });
    expect(t[4]).toEqual({ s: 0.8, e: 1.2 }); // « 12 » shown, « douze » said
    expect(t[6]).toEqual({ s: 1.3, e: 1.8 });
    expect(timeline(pieces, say, said.slice(1))).toBeNull(); // timings of another wording: no guess
    expect(normWord('Élève’s')).toBe(normWord('eleve’s'));
  });

  it('never trusts a clip made for another text (owner, 2026-12-08: « 45 » said where 30,25 was shown)', () => {
    const line = { say: 'Trente virgule vingt-cinq mètres carrés.' };
    const fresh = { hash: 'h', say: line.say, words: [] };
    expect(clipStale(line, fresh, true)).toBe(false);
    expect(clipStale(line, { ...fresh, say: 'Quarante-cinq mètres carrés.' }, true)).toBe(true); // old wording
    expect(clipStale(line, undefined, true)).toBe(true); // a timings file without this line: a clip of unknown text
    expect(clipStale(line, { hash: 'h', words: [] }, true)).toBe(false); // timings made before `say`: the old trust
    expect(clipStale(line, undefined, false)).toBe(false); // no timings file at all: nothing judged
  });
});

describe('kit2d — the graph answers each gesture without giving the answer asked', () => {
  const G = graph({
    gx: 60,
    gy: 400,
    unit: 15,
    xMax: 20,
    yMax: 20,
    step: 5,
    xLabel: 'x',
    yLabel: 'y',
  });
  it('maps units to pixels on its axes', () => {
    expect(G.px(0)).toBe(60);
    expect(G.px(10)).toBe(210);
    expect(G.py(20)).toBe(100);
    expect(G.svg).toContain('k2-axis');
  });
  it('is orthonormal: one unit on both axes, one step, a grid of squares (owner, 2026-12-08)', () => {
    expect(G.px(1) - G.px(0)).toBe(G.py(0) - G.py(1));
    const xs = [...G.svg.matchAll(/<line x1="([\d.]+)" y1="400" x2="\1"/g)].map((m) => Number(m[1]));
    const ys = [...G.svg.matchAll(/<line x1="60" y1="([\d.]+)" x2="[\d.]+" y2="\1"/g)].map((m) => Number(m[1]));
    expect(xs.length).toBeGreaterThan(1);
    expect(xs[1] - xs[0]).toBe(ys[0] - ys[1]);
    // the old form is read when its two scales agree…
    expect(
      graph({ gx: 0, gy: 300, w: 300, h: 300, xMax: 10, yMax: 10, xStep: 1, yStep: 1, xLabel: '', yLabel: '' }).unit,
    ).toBe(30);
    // …and refused when they do not, or when the steps differ: a squashed axis never reaches a student
    expect(() =>
      graph({ gx: 0, gy: 300, w: 500, h: 300, xMax: 10, yMax: 50, xStep: 1, yStep: 10, xLabel: '', yLabel: '' }),
    ).toThrow(/orthonormal/);
    expect(() =>
      graph({ gx: 0, gy: 300, unit: 30, xMax: 10, yMax: 10, xStep: 1, yStep: 2, xLabel: '', yLabel: '' }),
    ).toThrow(/orthonormal/);
    // the one waiver: a world whose redesign is owed names its reason
    expect(
      graph({
        gx: 0,
        gy: 300,
        w: 500,
        h: 300,
        xMax: 10,
        yMax: 50,
        xStep: 1,
        yStep: 10,
        xLabel: '',
        yLabel: '',
        waiver: 'x',
      }).px(10),
    ).toBe(500);
  });
  it('the point of now has a ring and two guides; a step hides the number asked until found', () => {
    const now = nowPoint(G, 4, 20);
    expect(now.match(/k2-guide/g)).toHaveLength(2);
    expect(now).toContain('k2-now__ring');
    const hidden = stepMark(G, [3, 15], [4, 20], { dx: '+ 1', dy: null });
    expect(hidden).toContain('+ 1');
    expect(hidden).toContain('>?<');
    expect(hidden).not.toContain('+ 5');
    expect(stepMark(G, [3, 15], [4, 20], { dx: '+ 1', dy: '+ 5' })).toContain('+ 5');
    expect(
      ghost(G, [
        [1, 5],
        [2, 10],
      ]),
    ).toContain('k2-ghost__line');
  });
});

describe('kit2d — a story a world can play', () => {
  it('names what is missing, and nothing for a whole story', () => {
    expect(storyErrors({}).length).toBeGreaterThan(3);
    const story = {
      title: 'Un monde',
      hello: 'Bonjour !',
      hook: { ask: 'Une question ?', answers: [['yes', 'Oui']], problem: { ask: 'Énoncé.', lines: ['[[1]]'] } },
      check: {
        topics: { t: { name: 'T', path: '/' } },
        questions: [
          {
            topic: 't',
            q: 'Q',
            right: 'a',
            wrong: [
              ['b', 'w'],
              ['c', 'w'],
            ],
          },
        ],
      },
      places: [{ id: 'p1', name: 'Le lieu', icon: '📍', key: 'k' }],
      windows: {
        k: {
          icon: '🔑',
          title: 'T',
          idea: 'I',
          formula: 'f',
          method: ['m'],
          trap: 't',
          exam: { ask: 'a', answer: ['b'] },
        },
      },
      rush: {
        questions: [
          {
            q: 'Q',
            right: 'a',
            wrong: [
              ['b', 'w'],
              ['c', 'w'],
            ],
          },
        ],
      },
    };
    expect(storyErrors(story)).toEqual([]);
    // the ride is pure play (owner, 2026-12-08): a story that still carries ride calculations is refused
    expect(storyErrors({ ...story, rideCalcs: { p1: [{ q: '$2 \\times 3$', a: 6 }] } })).toContain(
      'story.rideCalcs: none — the ride between the stages is pure play (owner, 2026-12-08)',
    );
  });
});

describe('kit2d — a world that keeps its own scenes (the runner’s optional spec keys, 2026-12-11)', () => {
  const story = {
    check: { title: 'Le check-up' },
    places: [
      { id: 'p1', icon: '🅰️', name: 'Un', key: 'k1', module: 1 },
      { id: 'p2', icon: '🅱️', name: 'Deux' },
    ],
    rush: {},
  };
  it('the stops: the story’s places between the check-up and the last round, or the world’s own route', () => {
    const own = stopsOf(story);
    expect(own.SEGMENTS).toEqual(['check', 'p1', 'p2', 'rush']);
    expect(own.ROUTE[0]).toEqual({ id: 'check', icon: '🩺', name: 'Le check-up' });
    expect(own.ROUTE.at(-1)).toEqual({ id: 'rush', icon: '🏁', name: 'La dernière épreuve' });
    expect(own.PLACES).toBe(story.places);
    const route = [
      { id: 'check', icon: '🩺', name: 'Check-up' },
      { id: 'a', icon: '🔌', name: 'A', key: 'k' },
      { id: 'b', icon: '🏭', name: 'B' },
      { id: 'rush', icon: '🏁', name: 'Fin' },
    ];
    const its = stopsOf(story, route);
    expect(its.SEGMENTS).toEqual(['check', 'a', 'b', 'rush']);
    expect(its.ROUTE).toBe(route);
    expect(its.PLACES.map((p) => p.id)).toEqual(['a', 'b']);
  });
  it('the save is the world’s when its tag is the prefix (never another world’s)', () => {
    const k2 = { v: 1, k2: 1, stage: 2 };
    const lx = { v: 1, lx: 1, stage: 3 };
    expect(savedOf(k2)).toBe(k2);
    expect(savedOf(lx, 'lx')).toBe(lx);
    expect(savedOf(lx)).toBeNull();
    expect(savedOf(k2, 'lx')).toBeNull();
    expect(savedOf({ v: 2, k2: 1 })).toBeNull();
    expect(savedOf(null)).toBeNull();
  });
  it('the recordings: the kit’s set and the world’s, or the world’s alone when it is a function', () => {
    expect(recordedOf({})).toEqual(RECORDED);
    expect(recordedOf({ recorded: { tap: { g: 0.3 } } })).toEqual({ ...RECORDED, tap: { g: 0.3 } });
    const mine = { tap: { g: 0.3 }, boom: { g: 0.35 } };
    expect(recordedOf({ recorded: (kit) => (kit === RECORDED ? mine : null) })).toBe(mine);
  });
  it('the hour of a scene: its stop’s (a ride: where it goes), else the stop he reached; its own when it says one', () => {
    const segments = ['check', 'a', 'b', 'c', 'd', 'e', 'rush'];
    // the kit's default spreads seven stops over the six hours of the evening
    expect(sceneHour({ id: 'check' }, { segments })).toEqual([hourAt(0, 7), 1.5]);
    expect(sceneHour({ id: 'd' }, { segments })).toEqual([hourAt(4, 7), 1.5]);
    expect(sceneHour({ id: 'ride', place: 'b', lanes: true }, { segments })).toEqual([hourAt(2, 7), 18]);
    expect(sceneHour({ id: 'intro', lanes: true }, { segments, stage: 3 })).toEqual([hourAt(3, 7), 18]);
    expect(sceneHour({ id: 'end' }, { segments, stage: 9 })).toEqual([hourAt(6, 7), 1.5]);
    // a world whose hour IS the stop's index (Ligne Express)
    expect(sceneHour({ id: 'd' }, { segments, hourOf: (i) => i })).toEqual([4, 1.5]);
    expect(sceneHour({ id: 'ride', place: 'rush', lanes: true }, { segments, hourOf: (i) => i })).toEqual([6, 18]);
    // a scene that says its own hour (the title card: at once)
    expect(sceneHour({ id: 'intro', lanes: true, hour: [2, 0] }, { segments, stage: 5 })).toEqual([2, 0]);
  });
});

describe('kit2d — its users load', () => {
  it('Ligne Express’s evening and kit2d’s runner load on the kit (no DOM is mounted here)', async () => {
    const lx = await import('../ligneExpress/evening');
    const kit = await import('./index');
    expect(typeof lx.mountExpress).toBe('function');
    expect(typeof kit.mountWorld2d).toBe('function');
    expect(typeof kit.createVoice).toBe('function');
    expect(typeof kit.graph.nowPoint).toBe('function');
    expect(typeof kit.learning.starsOf).toBe('function');
    expect(typeof kit.ride.rideScene).toBe('function');
    expect(typeof kit.ride.stageStart).toBe('function');
    expect(typeof kit.tracks.trackOf).toBe('function');
    expect(typeof kit.city.createCity).toBe('function');
    expect(typeof kit.createParcelRun).toBe('function');
  });
});

describe('kit2d — magnets: no fine motor skill is ever the obstacle (owner, 2026-12-08)', () => {
  it('a turn is clamped to one way and locks within its tolerance', () => {
    expect(snapRotate(10, 26.6, { tolerance: 20, min: 0, max: 26.6 })).toEqual({ angle: 26.6, lock: true });
    expect(snapRotate(3, 26.6, { tolerance: 20, min: 0, max: 26.6 })).toEqual({ angle: 3, lock: false });
    expect(snapRotate(-40, 26.6, { tolerance: 0, min: 0, max: 26.6 })).toEqual({ angle: 0, lock: false });
    expect(snapRotate(90, 26.6, { tolerance: 0, min: 0, max: 26.6 }).angle).toBe(26.6);
  });
  it('a drop lands on the nearest slot in reach: it fits, it springs back, or it missed', () => {
    const slots = [{ c: [0, 0] }, { c: [3, 0] }];
    expect(dropSnap([0.5, 0.4], slots)).toEqual({ slot: 0, verdict: 'ok' });
    expect(dropSnap([2.2, 0], slots, { fits: (_, i) => i === 0 })).toEqual({ slot: 1, verdict: 'no' });
    expect(dropSnap([9, 9], slots)).toEqual({ slot: null, verdict: 'miss' });
  });
  it('a glide eases out to its end', () => {
    const seen = [];
    let done = false;
    glide(
      (fn) => fn(),
      0,
      10,
      (v) => seen.push(v),
      () => (done = true),
      { steps: 4 },
    );
    expect(seen.at(-1)).toBe(10);
    expect(seen[0]).toBeGreaterThan(10 / 4); // ease-out: the first step is the longest
    expect(done).toBe(true);
  });
});

describe('the feedback Zéro says aloud (owner, 2026-12-09: « the feedback must be read »)', () => {
  const X = {
    hook: { ask: 'Q ?', answers: [['a', 'A']] },
    check: {
      questions: [
        {
          q: '1 + 1',
          right: '2',
          wrong: [
            ['3', 'Trop grand.'],
            ['1', 'Trop petit.'],
          ],
        },
      ],
    },
    places: [
      {
        set: [
          { text: 'x', why: 'Le + 4 compte aussi.' },
          { text: 'y', why: 'Trop grand.' },
        ],
      },
    ],
  };
  it('collects every why and every wrong answer’s reason, each once', () => {
    expect(feedbackTexts(X)).toEqual(['Trop grand.', 'Trop petit.', 'Le + 4 compte aussi.']);
  });
  it('voices the kit’s sentences and the story’s reasons, each with its screen text', () => {
    const lines = feedbackLines(X, (t) => t);
    expect(lines['kit-ok']).toEqual({ say: 'Bonne réponse! On repart.', screen: KIT_SAY.ok });
    const screens = Object.values(lines).map((l) => l.screen);
    for (const t of [...Object.values(KIT_SAY), 'Trop grand.', 'Trop petit.']) expect(screens).toContain(t);
    // a sign outside a formula is said
    expect(Object.values(lines).find((l) => l.screen === 'Le + 4 compte aussi.').say).toBe('Le plus 4 compte aussi.');
  });
  it('a lesson’s own « after » replaces the kit’s', () => {
    expect(feedbackLines({ hook: { after: 'Noté.' } }, (t) => t)['kit-hookAfter']).toBeUndefined();
  });
  it('says a copy’s verdict in pieces that all exist', () => {
    const ids = copyVoice(2, [3, 5]);
    expect(ids).toEqual(['copy-bad-2', 'copy-row-3', 'copy-and-5', 'copy-fault']);
    const lines = feedbackLines({}, (t) => t);
    expect(ids.map((id) => lines[id].say).join(' ')).toBe(
      '2 cases ne vont pas. Relis la ligne 3 et la ligne 5 Un correcteur ne lui donnerait pas les points.',
    );
    expect(copyVoice(13, [1])).toEqual([]);
  });
});
