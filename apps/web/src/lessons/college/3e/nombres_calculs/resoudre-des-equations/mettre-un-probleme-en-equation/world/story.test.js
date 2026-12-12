// The story of « La recyclerie du quartier »: playable by kit2d, its numbers re-computed by an oracle of its own (a
// length summed piece by piece, a height stacked piece by piece, a rack counted bike by bike, an equation solved by
// trying every whole value), its windows in order, its copies' holes, its numbers its own in the chapter, its voice clean.
import { describe, expect, it } from 'vitest';
import { collisions, readBank, storiesOf } from '../../../../../../common/gameworld/kit/authoring/test/bank';
import { holesOf } from '../../../../../../common/gameworld/kit2d/copy';
import { storyErrors } from '../../../../../../common/gameworld/kit2d/world2d';
import { ALLEE, HOOK, K, RACK, SHELF, STORY } from './story';
import { spoken } from './voice';

const ID = 'mettre-un-probleme-en-equation';
const place = (id) => STORY.places.find((p) => p.id === id);

// ── the oracles: never the world's functions ──
/** Metres of each piece of the aisle; the rayonnage is the unknown, 5 m in the story. */
const LEN = { eta: 2, cai: 1, tab: 3, cpt: 12, cpt11: 11 };
const wall = (row, x) => row.reduce((s, k) => s + (k === 'ray' ? x : LEN[k]), 0);
/** Centimetres of each piece of the shelf; P and B the block x, K a bundle (a parpaing on two lattes). */
const tall = (stack, x, sink = 0) =>
  stack.reduce((s, p) => s + ({ L: 10, C: 5 }[p] ?? (p === 'K' ? x + 20 : x)), 0) - sink;
/** Every whole value from −50 to 200 that makes a·x + b = c·x + d true. */
const roots = (a, b, c, d) => {
  const out = [];
  for (let x = -50; x <= 200; x += 1) if (a * x + b === c * x + d) out.push(x);
  return out;
};
/** Bikes on a rack counted one by one: n rows of `per`, `rest` more on the floor (or hooks missing when < 0). */
const count = (n, per, rest) => {
  let c = 0;
  for (let r = 0; r < n; r += 1) for (let i = 0; i < per; i += 1) c += 1;
  return c + rest;
};

describe('the story', () => {
  it('holds everything a kit2d world needs', () => {
    expect(storyErrors(STORY)).toEqual([]);
  });
  it('three places, three windows in the order of the yard’s keys', () => {
    expect(STORY.places.map((p) => p.id)).toEqual(['allee', 'etagere', 'velos']);
    expect(STORY.places.map((p) => p.module)).toEqual([1, 2, 3]);
    expect(Object.keys(STORY.windows)).toEqual([K.traduire, K.resoudre, K.verifier]);
    expect(STORY.places.map((p) => p.key)).toEqual([K.traduire, K.resoudre, K.verifier]);
    expect(Object.values(STORY.windows).map((w) => w.lab.kind)).toEqual(['allee', 'etagere', 'velos']);
    for (const p of STORY.places) expect(p.name.length, p.name).toBeLessThanOrEqual(24);
  });

  it('the opening question: Sami 16, Lou 3 — twice her age in 10 years; proved by the copy', () => {
    const { sami, lou } = HOOK;
    expect(roots(1, sami, 2, 2 * lou)).toEqual([10]);
    expect(sami + 10).toBe(2 * (lou + 10));
    expect(STORY.hook.answers.find(([id]) => id === STORY.hook.right)?.[1]).toMatch(/10/);
    expect(holesOf(STORY.hook.problem)).toEqual([
      '$2(3 + x)$',
      String(2 * lou),
      '10',
      String(sami + 10),
      String(lou + 10),
      '10',
    ]);
  });

  it('the aisle: 3x + 2 = x + 12 at 5 m; the motif; the predictions; Enzo’s row; the copy', () => {
    const x = 5;
    expect(wall(ALLEE.north, x)).toBe(wall(ALLEE.south, x));
    expect(roots(3, 2, 1, 12)).toEqual([x]);
    // three times (rayonnage + caisse) is 3(x + 1) = 3x + 3, not 3x + 1
    const motif = Array.from({ length: ALLEE.times }, () => ALLEE.motif).flat();
    for (let y = 1; y <= 6; y += 1) expect(wall(motif, y)).toBe(3 * (y + 1));
    for (const c of ALLEE.predict) {
      const a = c.pieces.filter((k) => k === 'ray').length;
      expect([a, wall(c.pieces, 0)], c.say).toEqual(c.ab);
      expect(wall(c.pieces, x), c.say).toBeLessThanOrEqual(21);
    }
    const rev = Array.from({ length: ALLEE.reverse.times }, () => ALLEE.reverse.motif).flat();
    expect(wall(rev, 0)).toBe(6);
    // Enzo writes 3x + 2 for 3(x + 2): the two rows end apart for every x
    const enzo = Array.from({ length: ALLEE.enzo.times }, () => ALLEE.enzo.motif).flat();
    for (let y = 1; y <= 6; y += 1) expect(wall(enzo, y)).not.toBe(wall(ALLEE.enzo.his, y));
    expect(holesOf(place('allee').set.copy)).toEqual(['4', '3', '2', '11', '$4x + 3 = 2x + 11$']);
    expect(roots(4, 3, 2, 11)).toEqual([4]);
  });

  it('the shelf: every case level at its block, never at another; the predictions; the copy', () => {
    const S = SHELF;
    const level = (c, x) => tall(c.l, x, c.l === S.drain.l ? S.drain.sink : 0) === tall(c.r, x);
    expect(tall(S.first.l, 20)).toBe(70);
    expect(tall(S.first.r, 20)).toBe(70);
    expect(tall(S.drain.l, 20, S.drain.sink)).toBe(tall(S.drain.r, 20));
    expect(tall(S.bundles.l, 20)).toBe(120);
    expect(tall(S.bundles.r, 20)).toBe(120);
    for (const c of [S.first, S.drain, S.bundles]) {
      expect(level(c, c.x)).toBe(true);
      expect(level(c, c.x + 1)).toBe(false);
    }
    for (const c of S.predict) {
      const [a, b, cc, d] = c.eq;
      expect(roots(a, b, cc, d), c.eq.join()).toEqual([c.x]);
      expect(tall(c.l, c.x, c.sink ?? 0), c.eq.join()).toBe(a * c.x + b);
      expect(tall(c.r, c.x), c.eq.join()).toBe(cc * c.x + d);
      expect(tall(c.r, c.x)).toBeLessThanOrEqual(150);
    }
    // the reverse: two bricks taken off both, still level; the trap never level
    const R = S.reverse;
    expect(tall(R.l, R.x)).toBe(tall(R.r, R.x));
    expect(tall(R.l, R.x) - R.take * R.x).toBe(tall(R.r, R.x) - R.take * R.x);
    for (let x = 1; x <= 60; x += 1) expect(tall(S.trap.l, x)).not.toBe(tall(S.trap.r, x));
    expect(holesOf(place('etagere').set.copy)).toEqual(['$5x + 6 = 2x + 54$', '54', '48', '16']);
    expect(roots(5, 6, 2, 54)).toEqual([16]);
    expect([3 * 16 + 6, 54 - 6]).toEqual([54, 48]);
  });

  it('the racks: 5 rows give 35 and 33, 6 rows 41 and 41; the patères; the reverse; the trap; the copy', () => {
    const { a, b, c, d } = RACK.eq;
    expect([count(RACK.nora, a, b), count(RACK.nora, c, d)]).toEqual([35, 33]);
    expect([count(RACK.sami, a, b), count(RACK.sami, c, d)]).toEqual([41, 41]);
    expect(roots(a, b, c, d)).toEqual([RACK.sami]);
    expect(count(RACK.enzo, a, b)).not.toBe(count(RACK.enzo, c, d));
    for (const p of RACK.predict) {
      const s = roots(p.eq.a, p.eq.b, p.eq.c, p.eq.d);
      expect(s).toHaveLength(1);
      expect(s[0]).toBeGreaterThanOrEqual(1);
      expect(s[0]).toBeLessThanOrEqual(8);
      expect(p.n).toBeLessThanOrEqual(8);
    }
    // the candidates: some right, some not (the estimate is a real question)
    const fair = RACK.predict.map((p) => roots(p.eq.a, p.eq.b, p.eq.c, p.eq.d)[0] === p.n);
    expect(fair).toContain(false);
    const R = RACK.reverse;
    expect(roots(R.per, R.rest, 0, R.total)).toEqual([5]);
    expect(R.per).toBeLessThanOrEqual(R.hooks);
    // the trap: 3n + 5 = n + 12 has no whole solution — 3,5 rows
    const T = RACK.trap;
    expect(roots(T.a, T.b, T.c, T.d)).toEqual([]);
    expect((T.d - T.b) / (T.a - T.c)).toBe(3.5);
    expect(holesOf(place('velos').set.copy)).toEqual(['27', '27', 'est', '27', 'trottinettes']);
    expect([count(5, 5, 2), count(5, 6, -3)]).toEqual([27, 27]);
  });

  it('the windows’ examples, the check-up and the last round are right', () => {
    expect(roots(5, 7, 2, 19)).toEqual([4]);
    expect(roots(4, 12, 1, 27)).toEqual([5]);
    expect([7 * 4 - 3, 3 * 4 + 13]).toEqual([25, 25]);
    expect(roots(3, 10, 1, 50)).toEqual([20]);
    expect([6 * 6 + 5, 8 * 6 - 7]).toEqual([41, 41]);
    // check-up
    expect(roots(1, 7, 0, 15)).toEqual([8]);
    expect(4 * 3 + 5).toBe(17);
    // the last round
    expect(roots(5, 3, 2, 21)).toEqual([6]);
    expect(roots(2, 12, 1, 20)).toEqual([8]);
    expect([4 * 3 - 1, 2 * 3 + 5]).toEqual([11, 11]);
    expect(6 * 8 + 3).toBe(51);
    const answers = STORY.rush.questions.map((q) => q.right.replace(/[\u00a0\u202f]/g, ' '));
    expect(answers).toEqual(['$2x + 7$', '$6$', '$8$', 'Oui : 11 et 11', '$51$']);
  });

  it('every question has ONE right answer and two wrong ones, each with its reason; a reason never gives the answer', () => {
    for (const q of [...STORY.check.questions, ...STORY.rush.questions]) {
      expect(q.wrong, q.q).toHaveLength(2);
      for (const [t, why] of q.wrong) {
        expect(t, q.q).not.toBe(q.right);
        expect(why.length, q.q).toBeGreaterThan(10);
        expect(why, q.q).not.toContain(q.right);
      }
    }
    for (const p of STORY.places)
      for (const [k, v] of Object.entries(p.set))
        if (Array.isArray(v) && v[0]?.text) {
          expect(
            v.filter((c) => c.right),
            `${p.id}.${k}`,
          ).toHaveLength(1);
          for (const c of v.filter((x) => !x.right)) expect(c.why, `${p.id}.${k}`).toBeTruthy();
        }
    for (const s of STORY.rush.sort) expect(s.choices.filter((c) => c.right)).toHaveLength(1);
  });

  it('a copy’s line never prints the answer of its own typed hole', () => {
    for (const copy of [STORY.hook.problem, ...STORY.places.map((p) => p.set.copy)])
      for (const line of copy.lines) {
        const typed = [...line.matchAll(/\[\[([^\]|]+)\]\]/g)].map((m) => m[1]);
        const shown = line.replace(/\[\[[^\]]*\]\]/g, ' ');
        for (const t of typed) expect(new RegExp(`(?<![0-9])${t}(?![0-9])`).test(shown), line).toBe(false);
      }
  });

  it('never the word « faux »', () => {
    expect(/\bfaux\b|\bfausse\b/i.test(JSON.stringify({ ...STORY, voice: null }))).toBe(false);
  });

  it('its numbers are the chapter’s own: no pair of the lesson on one line of the bank or of a story of the unit', () => {
    const bank = readBank(ID);
    const stories = storiesOf({ exceptId: ID });
    const pairs = [
      // the opening question by its answer (Lou's 3 alone stands on many calculation lines of the bank)
      [HOOK.sami + 10, HOOK.lou + 10],
      [RACK.sami, 41],
      [35, 33],
      [20, 70],
      [15, 90],
      [25, 105],
      [10, 50],
      [13, 101],
      [16, 54],
      [5, 27],
    ];
    const hit = pairs
      .map(([x, y]) => [`${x};${y}`, collisions(bank, [String(x), String(y)], { stories })])
      .filter(([, c]) => c.named || c.bankLines.length || c.storyLines.length)
      .map(([k, c]) => `${k}: ${[...c.bankLines, ...c.storyLines].join(' | ')}`);
    expect(hit).toEqual([]);
  });
});

describe('the voice', () => {
  const lines = Object.entries(STORY.voice.lines);
  it('every fixed sentence is voiced, read aloud without a formula sign', () => {
    expect(lines.length).toBeGreaterThan(60);
    for (const [id, l] of lines) {
      expect(l.say, id).toBeTruthy();
      expect(l.say, id).not.toMatch(/[$\\{}=<>+×÷−€&_;²^☐]|TODO|undefined|\d-\d|\bMme\b/);
      expect(l.screen, id).toBeTruthy();
    }
  });
  it('a formula is read the way it is said', () => {
    expect(spoken('$3x + 2 = x + 12$')).toBe('3 x plus 2 est égal à x plus 12');
    expect(spoken('$6 \\times 6 + 5 = 41$')).toMatch(/6 fois 6 plus 5/);
    for (const [id, l] of lines) expect(l.say, id).not.toMatch(/fin de parenthèse/);
  });
  it('a unit written in full is not spelled out twice', () => {
    expect(spoken('le mur mesure $3x + 2$ mètres')).toBe('le mur mesure 3 x plus 2 mètres');
    expect(spoken('20 cm et 2 m')).toBe('20 centimètres et 2 mètres');
    for (const [id, l] of lines) expect(l.say, id).not.toMatch(/ètresètres|mètres mètres/);
  });
});
