// The story of « Le musée des automates »: playable by kit2d, its numbers re-computed by an oracle of its own (multiples
// listed one by one, the smallest common one found by walking them, the decompositions by trial division, the days of a
// calendar counted day by day), its windows in the order of the keys, its words born where the lesson names them, its
// cards short, its voice clean, its pairs its own.
import { describe, expect, it } from 'vitest';
import { holesOf } from '../../../../../../common/gameworld/kit2d/copy';
import { storyErrors } from '../../../../../../common/gameworld/kit2d/world2d';
import { dayTogether, lcm as worldLcm, loopOf, meshAt } from '../../../../../../common/gameworld/automataMuseum/field';
import { LAB_RANGE, labLines } from '../../../../../../common/gameworld/automataMuseum/labs';
import musiqueSrc from '../../../../../../common/gameworld/automataMuseum/places/musique.js?raw';
import toileSrc from '../../../../../../common/gameworld/automataMuseum/places/toile.js?raw';
import rouesSrc from '../../../../../../common/gameworld/automataMuseum/places/roues.js?raw';
import calendrierSrc from '../../../../../../common/gameworld/automataMuseum/places/calendrier.js?raw';
import { KEYS } from './journey';
import { CLOTH, DAYS, HOOK_RHYTHMS, MUSIC, STORY, WHEELS } from './story';
import { spoken } from './voice';
import classTest from '../../../../../../../../../../content/class-tests/3e/multiples-et-diviseurs-communs.json';
import {
  bankPairs,
  linesWithBoth,
  pairLines,
  readBank,
  storiesOf,
} from '../../../../../../common/gameworld/kit/authoring/test/bank';

// ── AN ORACLE OF ITS OWN: nothing of the world's or the lesson's code ──
/** The multiples of a from a (not 0) up to `to`. */
const multiples = (a, to) => {
  const out = [];
  for (let m = a; m <= to; m += a) out.push(m);
  return out;
};
/** The common multiples of a and b up to `to`, 0 left out. */
const common = (a, b, to) => multiples(a, to).filter((m) => m % b === 0);
/** The smallest common multiple that is not 0: walk the multiples of the larger until the smaller divides it. */
const ppm = (...xs) => {
  const top = Math.max(...xs);
  for (let m = top; ; m += top) if (xs.every((x) => m % x === 0)) return m;
};
const divisorsOf = (n) => multiples(1, n).filter((d) => n % d === 0);
const pgcd = (a, b) =>
  divisorsOf(a)
    .filter((d) => b % d === 0)
    .at(-1);
const pow = (n) => {
  const out = {};
  let m = n;
  for (let d = 2; m > 1; d += 1)
    while (m % d === 0) {
      out[d] = (out[d] ?? 0) + 1;
      m /= d;
    }
  return out;
};
/** The days an automaton plays from day 1 (it plays 1 day, then rests `rest` days), day by day up to `to`. */
const playing = (rest, to) => {
  const out = [];
  let wait = 0;
  for (let d = 1; d <= to; d += 1) {
    if (wait === 0) {
      out.push(d);
      wait = rest;
    } else wait -= 1;
  }
  return out;
};
/** The first day after day 1 when every automaton plays, found by counting the days. */
const together = (...rests) => {
  const lists = rests.map((r) => new Set(playing(r, 5000)));
  for (let d = 2; d <= 5000; d += 1) if (lists.every((s) => s.has(d))) return d;
  return null;
};
const right = (list) => list.filter((c) => c.right).map((c) => c.text.replace(/[  ]/g, ' '));
const flat = (s) => String(s).replace(/[  ]/g, ' ');
const place = (id) => STORY.places.find((p) => p.id === id);
/** Every text of a part of the story (a function is called on small plain numbers and names). */
const textsOf = (part) => {
  const out = [];
  const walk = (v) => {
    if (typeof v === 'string') out.push(v);
    else if (typeof v === 'function') out.push(String(v(12, 34, 5, 6)));
    else if (v && typeof v === 'object') Object.entries(v).forEach(([k, x]) => k !== 'formula' && walk(x));
  };
  walk(part);
  return out;
};
/** The talk of a place up to (not including) one of its keys, in the order it is written. */
const talkBefore = (id, key) => {
  const entries = Object.entries(STORY.talk[id]);
  return Object.fromEntries(
    entries.slice(
      0,
      entries.findIndex(([k]) => k === key),
    ),
  );
};

describe('the story', () => {
  it('holds everything a kit2d world needs', () => {
    expect(storyErrors(STORY)).toEqual([]);
  });
  it('four places, four windows in the order of the keys; the music box, the canvas and the calendar mark 1, 2, 3', () => {
    expect(STORY.places.map((p) => p.id)).toEqual(['musique', 'toile', 'roues', 'calendrier']);
    expect(STORY.places.map((p) => p.key)).toEqual(KEYS);
    expect(Object.keys(STORY.windows)).toEqual(KEYS);
    expect(STORY.places.map((p) => p.module)).toEqual([1, 2, [], 3]);
    for (const p of STORY.places) expect(p.name.length, p.name).toBeLessThanOrEqual(14);
  });
  it('the opening question: the rooster every 24 min, the drum every 32, together at 10 h → 96 min → 11 h 36', () => {
    const { a, b, h } = HOOK_RHYTHMS;
    expect([a, b, h]).toEqual([24, 32, 10]);
    expect(common(a, b, 300)).toEqual([96, 192, 288]);
    expect([pow(a), pow(b)]).toEqual([{ 2: 3, 3: 1 }, { 2: 5 }]);
    const at = h * 60 + ppm(a, b);
    expect([Math.floor(at / 60), at % 60]).toEqual([11, 36]);
    // the two wrong answers: the sum (56 min → 10 h 56), the product (768 min → 22 h 48)
    expect([a + b, h * 60 + a + b]).toEqual([56, 656]);
    expect([Math.floor((h * 60 + a * b) / 60), (h * 60 + a * b) % 60]).toEqual([22, 48]);
    expect(STORY.hook.right).toBe('h1136');
    expect(STORY.hook.answers.map(([, t]) => flat(t))).toEqual(['À 10 h 56', 'À 11 h 36', 'À 22 h 48']);
    expect(STORY.hook.rhythms).toEqual(HOOK_RHYTHMS);
    expect(2 ** 5 * 3).toBe(96);
    expect(holesOf(STORY.hook.problem)).toEqual(['5', '96', '36', '11', '36']);
  });
  it('la musique: 12 and 16 sound double at 0, 48, 96; the predictions; 7 and 11; Nino’s 192; the birds’ 160 s', () => {
    const S = place('musique').set;
    expect(MUSIC.first).toEqual([12, 16]);
    expect(common(12, 16, 99)).toEqual([48, 96]);
    expect(ppm(12, 16)).toBe(48);
    expect([48 / 12, 48 / 16]).toEqual([4, 3]);
    expect(STORY.talk.musique.together).toMatch(/0.*48.*96/);
    // the loop: 48 is the shortest tape that starts again right; 96 too, longer
    expect(loopOf(12, 16, 48).right).toBe(true);
    expect(loopOf(12, 16, 96).right).toBe(true);
    for (let L = 1; L < 48; L += 1) expect(loopOf(12, 16, L).right, `${L}`).toBe(false);
    // the wrong choices: 28 is the sum and no multiple of either; 60 is no multiple of 16; after 96 comes 144
    expect([28 % 12, 28 % 16, 60 % 16, 96 + 48]).toEqual([4, 12, 12, 144]);
    expect(MUSIC.predict.map(([a, b]) => ppm(a, b))).toEqual([84, 63, 75, 28]);
    for (const [a, b] of MUSIC.predict) expect(ppm(a, b)).toBeLessThanOrEqual(99); // on the tape
    expect(ppm(...MUSIC.coprime)).toBe(7 * 11);
    expect(STORY.talk.musique.coprimeOk).toContain('77');
    expect(MUSIC.nino).toBe(12 * 16);
    expect([192 % 48, 192 / 16]).toEqual([0, 12]);
    expect(right(S.ninoSays)).toEqual(['192 est un multiple commun, mais pas le plus petit']);
    // beyond 100: the common multiples are the multiples of 48
    expect(common(12, 16, 300)).toEqual(multiples(48, 300));
    // the copy: 32 and 80
    expect(multiples(32, 160)).toEqual([32, 64, 96, 128, 160]);
    expect(multiples(80, 160)).toEqual([80, 160]);
    expect(ppm(...MUSIC.copy)).toBe(160);
    expect(holesOf(S.copy)).toEqual(['128', '160', '160', '160']);
  });
  it('la toile: 30 and 50 sew 150; 36 and 120 sew 2³ × 3² × 5 = 360; the predictions; 63 and 105; Nino’s 21; 126 and 140', () => {
    const S = place('toile').set;
    expect(ppm(...CLOTH.first)).toBe(150);
    expect([150 / 30, 150 / 50]).toEqual([5, 3]);
    expect(flat(STORY.talk.toile.sewOk)).toMatch(/150 cm : 5 arbres et 3 nuages/);
    expect([pow(36), pow(120)]).toEqual([
      { 2: 2, 3: 2 },
      { 2: 3, 3: 1, 5: 1 },
    ]);
    expect(ppm(...CLOTH.powers)).toBe(2 ** 3 * 3 ** 2 * 5);
    expect([360 / 36, 360 / 120]).toEqual([10, 3]);
    expect(flat(STORY.talk.toile.powersOk)).toMatch(/360 cm : 10 fleurs et 3 maisons/);
    expect(right(S.exponent)).toEqual(['3, le plus grand des deux']);
    expect(right(S.five)).toEqual(['Oui : sans lui, la longueur ne contient pas 120']);
    // without the 5, 2³ × 3² = 72 does not contain 120
    expect(72 % 120 === 0 || 120 % 72 === 0).toBe(false);
    expect(CLOTH.predict.map(([a, b]) => ppm(a, b))).toEqual([270, 196, 154, 260]);
    expect(CLOTH.predict.map(([a, b]) => [pow(a), pow(b)])).toEqual([
      [
        { 3: 2, 5: 1 },
        { 2: 1, 3: 3 },
      ],
      [{ 2: 2, 7: 1 }, { 7: 2 }],
      [
        { 2: 1, 11: 1 },
        { 7: 1, 11: 1 },
      ],
      [{ 13: 1 }, { 2: 2, 5: 1 }],
    ]);
    // the cards alone: 63 = 3² × 7, 105 = 3 × 5 × 7 → 3² × 5 × 7 = 315; Nino's 21 is their PGCD
    expect([pow(63), pow(105)]).toEqual([
      { 3: 2, 7: 1 },
      { 3: 1, 5: 1, 7: 1 },
    ]);
    expect(ppm(...CLOTH.cardsOnly)).toBe(315);
    expect(pgcd(...CLOTH.cardsOnly)).toBe(CLOTH.nino);
    expect(right(S.ninoSays)).toEqual(['Leur PGCD : il a pris les plus petits exposants']);
    // a multiple read without calculating: 2⁴ × 3 × 5 = 240 holds 2³ × 5 = 40
    expect(toileSrc).toContain('$2^{4} \\\\times 3 \\\\times 5$ et $2^{3} \\\\times 5$');
    expect([2 ** 4 * 3 * 5, 2 ** 3 * 5, 240 % 40]).toEqual([240, 40, 0]);
    // the copy: 126 = 2 × 3² × 7, 140 = 2² × 5 × 7 → 1 260 = 10 × 126 = 9 × 140
    expect([pow(126), pow(140)]).toEqual([
      { 2: 1, 3: 2, 7: 1 },
      { 2: 2, 5: 1, 7: 1 },
    ]);
    expect(ppm(...CLOTH.copy)).toBe(1260);
    expect([1260 / 126, 1260 / 140]).toEqual([10, 9]);
    expect(holesOf(S.copy)).toEqual(['7', '5', '7', '1260', '10', '9']);
  });
  it('les engrenages: 14 and 35 meet after 70 teeth; 20 and 32 after 8 and 5 turns; the predictions; 192 s; 42 and 60', () => {
    const S = place('roues').set;
    expect(ppm(...WHEELS.first)).toBe(70);
    expect([70 / 14, 70 / 35]).toEqual([5, 2]);
    expect(flat(STORY.talk.roues.met)).toMatch(/70 dents : 5 tours et 2 tours/);
    expect(ppm(...WHEELS.set)).toBe(160);
    expect([160 / 20, 160 / 32]).toEqual([8, 5]);
    // the world's mesh puts the marks face to face exactly at the oracle's meeting, and not before
    for (const [a, b] of [WHEELS.first, WHEELS.set, ...WHEELS.predict.map(([x, y]) => [x, y]), WHEELS.copy]) {
      const m = ppm(a, b);
      expect(meshAt(a, b, m).face, `${a} ; ${b}`).toBe(true);
      for (let t = 1; t < m; t += 1) expect(meshAt(a, b, t).face, `${a} ; ${b} at ${t}`).toBe(false);
      expect([meshAt(a, b, m).turnsA, meshAt(a, b, m).turnsB]).toEqual([m / a, m / b]);
    }
    // the impossible pair 16 and 10 turns of 20 and 32: 320 teeth on both sides, but they met before
    expect([16 * 20, 10 * 32, 320 % 160]).toEqual([320, 320, 0]);
    expect(WHEELS.predict.map(([a, b, w]) => ppm(a, b) / (w === 'a' ? a : b))).toEqual([4, 4, 7, 3]);
    // the turntables: 48 s and 64 s → 192 s = 3 min 12 s, after 15 h
    expect(ppm(...WHEELS.duration)).toBe(192);
    expect([192 / 48, 192 / 64, Math.floor(192 / 60), 192 % 60]).toEqual([4, 3, 3, 12]);
    expect(WHEELS.start).toBe(15);
    expect(STORY.talk.roues.clockOk).toContain('15 h 03 min 12 s');
    expect(right(S.ninoSays)).toEqual(['192 compte des secondes : elle fait 4 tours']);
    // 192 turns of 48 s last more than two hours
    expect(192 * 48).toBeGreaterThan(2 * 3600);
    // the two notes: lamps every 6 s and 14 s meet at 42 s; rods of 39 and 65 cm share in pieces of 13 cm
    expect(ppm(...WHEELS.meet)).toBe(42);
    expect(pgcd(...WHEELS.share)).toBe(S.shareGcd);
    expect(S.notes.meet.join(' ')).toMatch(/6 s.*14 s/);
    expect(S.notes.share.join(' ')).toMatch(/39 cm.*65 cm/);
    expect(pgcd(...WHEELS.share)).toBe(13);
    // the copy: 42 = 2 × 3 × 7, 60 = 2² × 3 × 5 → 420 teeth = 7 min, 10 and 7 turns
    expect([pow(42), pow(60)]).toEqual([
      { 2: 1, 3: 1, 7: 1 },
      { 2: 2, 3: 1, 5: 1 },
    ]);
    expect(ppm(...WHEELS.copy)).toBe(420);
    expect([420 / 60, 420 / 42, 420 / 60]).toEqual([7, 10, 7]);
    expect(holesOf(S.copy)).toEqual(['420', '420', '7', '10', '7']);
  });
  it('le calendrier: rests 3 and 9 meet on day 21, with the dragon’s 11 on day 61; the predictions; counts to day 60', () => {
    const S = place('calendrier').set;
    const [r1, r2] = DAYS.first;
    expect(playing(r1, 25)).toEqual([1, 5, 9, 13, 17, 21, 25]);
    expect(playing(r2, 25)).toEqual([1, 11, 21]);
    expect(together(r1, r2)).toBe(21);
    expect(dayTogether([r1 + 1, r2 + 1])).toBe(21);
    expect(together(r1, r2, DAYS.dragon)).toBe(61);
    expect(STORY.talk.calendrier.threeOk).toContain('jour 61');
    // the wrong days: 20 (the multiple, not the day) and 27 (the rests multiplied) — nobody plays on 20; the acrobat
    // rests on 27; the magician rests on 12 (the rests added)
    expect(playing(r1, 30).includes(20) || playing(r2, 30).includes(20)).toBe(false);
    expect(playing(r2, 30)).not.toContain(27);
    expect(playing(r1, 30)).not.toContain(12);
    expect(right(S.ninoSays)).toEqual(['Il a oublié le jour où chacun joue : les cycles sont 4 et 10']);
    expect(DAYS.predict.map(([a, b]) => together(a, b))).toEqual([113, 73, 41, 61]);
    for (const [a, b] of DAYS.predict) expect(together(a, b)).toBe(dayTogether([a + 1, b + 1]));
    // the calendar's season: 6 pages of 35 days, day 210 its last; every day asked is on it
    expect(6 * 35).toBe(210);
    expect(STORY.talk.calendrier.far(300)).toContain('210');
    for (const d of [21, 61, 113, 73, 41]) expect(d).toBeLessThanOrEqual(210);
    // day 1 is a Monday: day 21 is a Sunday (20 = 2 × 7 + 6)
    expect([20 % 7, 7 % 7, 21 % 7]).toEqual([6, 0, 0]);
    expect(right(S.weekday)).toEqual(['Un dimanche']);
    // from day 1 to day 60: 15, 6 and 5 plays
    expect([r1, r2, DAYS.dragon].map((r) => playing(r, DAYS.countTo).length)).toEqual([15, 6, 5]);
    expect(flat(STORY.talk.calendrier.countsOk)).toMatch(/15 fois, 6 fois et 5 fois/);
    // the dragon's cycle (DIRE): 1 day and 11 of rest, 12 days
    expect(playing(DAYS.dragon, 30)).toEqual([1, 13, 25]);
    expect(right(S.cycle)).toEqual(['Tous les 12 jours']);
    // the copy: rests 6, 19 and 27 → cycles 7, 20, 28 → 140 → day 141
    expect(DAYS.copy.map((r) => r + 1)).toEqual([7, 20, 28]);
    expect(ppm(7, 20, 28)).toBe(2 ** 2 * 5 * 7);
    expect(together(...DAYS.copy)).toBe(141);
    expect(holesOf(S.copy)).toEqual(['20', '28', '140', '141']);
  });
  it('the check-up and the last round compute', () => {
    expect([54 % 9, 49 - 9 * 5, 56 - 9 * 6, 2 ** 2 * 3 * 5]).toEqual([0, 4, 2, 60]);
    expect([pow(48), pow(24), pgcd(21, 49), 49 % 3, 75 - 60]).toEqual([{ 2: 4, 3: 1 }, { 2: 3, 3: 1 }, 7, 1, 15]);
    // the five questions on the road
    expect([ppm(4, 14), 4 * 14, ppm(9, 30), 9 * 30, 9 + 30]).toEqual([28, 56, 90, 270, 39]);
    expect([pow(2 ** 3 * 5), pow(2 ** 2 * 7), ppm(40, 28)]).toEqual([{ 2: 3, 5: 1 }, { 2: 2, 7: 1 }, 2 ** 3 * 5 * 7]);
    expect([ppm(15, 36), ppm(15, 36) / 15, ppm(15, 36) / 36]).toEqual([180, 12, 5]);
    expect([together(3, 8), 1 + 3 * 8]).toEqual([37, 25]);
    expect(STORY.rush.questions.map((q) => flat(q.right))).toEqual([
      '28',
      '90',
      '$2^{3} \\times 5 \\times 7$',
      '12',
      'Le jour 37',
    ]);
    // the four notebooks: lamps 10 s and 24 s meet at 120 s; 72 pearls and 96 rings in 24 bags; friezes of 35 and
    // 42 cm on 210 cm (7 cm cuts both, 1 470 is the product); rods of 56 and 84 cm in pieces of 28 cm (a multiple is too long)
    expect([ppm(10, 24), pgcd(72, 96), ppm(72, 96), ppm(35, 42), pgcd(35, 42), 35 * 42]).toEqual([
      120, 24, 288, 210, 7, 1470,
    ]);
    expect([pgcd(56, 84), ppm(56, 84) > 84, 84 % 56, 96 % 72]).toEqual([28, true, 28, 24]);
    expect(STORY.rush.sort.map((s) => right(s.choices)[0])).toEqual([
      'Un multiple commun : 120 s',
      'Un diviseur commun : 24 sachets',
      'Un multiple commun : 210 cm',
      'Un diviseur commun : 28 cm',
    ]);
  });
  it('the windows compute: their formulas, their examples', () => {
    expect([48, 48, 2 ** 4 * 3 * 5, 160, 160, 1 + 20]).toEqual([12 * 4, 16 * 3, 240, 20 * 8, 32 * 5, 21]);
    expect([ppm(12, 28), 84 / 12, multiples(28, 84)]).toEqual([84, 7, [28, 56, 84]]);
    expect([pow(24), pow(90), ppm(24, 90)]).toEqual([{ 2: 3, 3: 1 }, { 2: 1, 3: 2, 5: 1 }, 2 ** 3 * 3 ** 2 * 5]);
    expect([ppm(16, 20), 80 / 16, 80 / 20]).toEqual([80, 5, 4]);
    expect([together(2, 4), ppm(3, 5)]).toEqual([16, 15]);
    // the trap of K2: the smaller exponents of 40 = 2³ × 5 and 48 = 2⁴ × 3 give 2³ = 8, no multiple of 40
    expect([pgcd(40, 48), 8 % 40 === 0]).toEqual([8, false]);
    expect(ppm(4, 10)).toBe(20);
  });
  it('the lab answers with the oracle’s smallest common multiple, for every pair it is given', () => {
    const W = STORY.windows;
    for (const key of KEYS) expect(W[key].lab.first).toHaveLength(2);
    expect(LAB_RANGE).toEqual([1, 99]);
    // the numbers as written: thousands apart (« 1 320 », « 1\\,320 ») read as one number
    const lab = (key, a, b) => labLines(W[key].lab, a, b).map((l) => l.replace(/[\u00a0\u202f]|\\,/g, ''));
    for (let a = 1; a <= 40; a += 1)
      for (let b = 1; b <= 40; b += 7) {
        const m = ppm(a, b);
        expect(worldLcm(a, b), `${a} ; ${b}`).toBe(m);
        expect(lab(KEYS[0], a, b).at(-1), `${a} ; ${b}`).toBe(`Le plus petit qui n’est pas 0 : ${m}.`);
        expect(lab(KEYS[1], a, b).at(-1), `${a} ; ${b}`).toMatch(new RegExp(`= ${m}\\$$`));
        expect(lab(KEYS[2], a, b)[0], `${a} ; ${b}`).toBe(`Les repères se retrouvent après ${m} dents.`);
        expect(lab(KEYS[2], a, b)[1], `${a} ; ${b}`).toContain(`${m / a} tours et ${m / b} tours`);
      }
    for (let r = 0; r <= 12; r += 1)
      for (let q = 0; q <= 12; q += 5)
        expect(lab(KEYS[3], r, q).at(-1), `${r} ; ${q}`).toBe(
          `Partis ensemble le jour 1, ils rejouent ensemble le jour ${together(r, q)}.`,
        );
  });
  it('no pair of the story stands in the bank, in another story of the chapter, or in the lesson’s class test', () => {
    const pairsOf = (xs) => xs.flatMap((x, i) => xs.slice(i + 1).map((y) => [x, y]));
    const story = {
      hook: [[HOOK_RHYTHMS.a, HOOK_RHYTHMS.b]],
      musique: [MUSIC.first, ...MUSIC.predict, MUSIC.coprime, MUSIC.copy],
      toile: [CLOTH.first, CLOTH.powers, ...CLOTH.predict, CLOTH.cardsOnly, CLOTH.copy, [240, 40]],
      roues: [
        WHEELS.first,
        WHEELS.set,
        ...WHEELS.predict.map(([a, b]) => [a, b]),
        WHEELS.duration,
        WHEELS.meet,
        WHEELS.share,
        WHEELS.copy,
      ],
      // the rests the student reads (the cycles are one more)
      calendrier: [...pairsOf([...DAYS.first, DAYS.dragon]), ...DAYS.predict, ...pairsOf(DAYS.copy)],
      windows: [
        [12, 28],
        [24, 90],
        [16, 20],
        [2, 4],
      ],
      rush: [
        [4, 14],
        [9, 30],
        [40, 28],
        [15, 36],
        [3, 8],
      ],
      sort: [
        [10, 24],
        [72, 96],
        [35, 42],
        [56, 84],
      ],
    };
    expect(STORY.check.questions).toHaveLength(5); // the check-up asks one number at a time: no pair
    // the windows, the road and the notebooks hold these numbers
    const written = `${textsOf(STORY.windows).join(' ')} ${textsOf(STORY.rush).join(' ')}`.replace(/\D+/g, ' ');
    for (const [a, b] of [...story.windows, ...story.rush.filter(([x]) => x !== 40), ...story.sort])
      for (const x of [a, b]) expect(` ${written} `, `${a} ; ${b}`).toContain(` ${x} `);
    const bank = readBank('multiples-et-diviseurs-communs');
    const named = bankPairs(bank);
    const others = storiesOf({ exceptId: 'multiples-et-diviseurs-communs' });
    expect(others.length).toBeGreaterThanOrEqual(2);
    // two numbers that only MEET on a line, never as one pair (read one by one, 2026-12-11): the bank lists the first
    // multiples of 8 (« 8 ; 16 ; 24 ; 32 ; 40 ; 48 ») and of 7 (« 7, 14, 21, 28… »); the
    // mural wall's Tim compares 8 of
    // 12 tiles with 6 of 16 (fraction-irreductible's story)
    const apart = new Set(['24;32', '21;28', '12;16']);
    const valueIn = (x) => (Array.isArray(x) ? x.reduce((v, [p, e]) => v * p ** e, 1) : x);
    const all = ['start', 'end', 'pool'].flatMap((k) => classTest[k]);
    const inTest = new Set(
      all
        .map((q) => q.check)
        .map((c) => (c.sleep ? c.sleep : [c.a, c.b]))
        .filter(([a, b]) => a !== undefined && b !== undefined)
        .map(([a, b]) => [valueIn(a), valueIn(b)].sort((x, y) => x - y).join(';')),
    );
    expect(inTest.size).toBeGreaterThan(12);
    const met = new Set();
    for (const [where, list] of Object.entries(story))
      for (const pair of list) {
        const [x, y] = [...pair].sort((p, q) => p - q);
        const key = `${x};${y}`;
        expect(met.has(key), `${where} ${key}: played twice`).toBe(false);
        met.add(key);
        expect(named.has(key), `${where} ${key}: a pair of the bank`).toBe(false);
        expect(inTest.has(key), `${where} ${key}: the class test`).toBe(false);
        // a line where two small numbers meet is everywhere (« 2, 3, 5, 7… »): like the mural wall's, the lines are read
        // for the pairs of two numbers ≥ 10
        if (x < 10 || apart.has(key)) continue;
        expect(linesWithBoth(bank, x, y), `${where} ${key}: the bank`).toEqual([]);
        expect(
          others.flatMap((o) => pairLines(o.text, x, y).map((l) => `${o.file}: ${l.trim().slice(0, 100)}`)),
          `${where} ${key}: another story`,
        ).toEqual([]);
      }
  });
  it('every question has ONE right answer and two wrong ones, each with its reason; every family is met', () => {
    for (const q of [...STORY.check.questions, ...STORY.rush.questions]) {
      expect(q.wrong, q.q).toHaveLength(2);
      for (const [t, why] of q.wrong) {
        expect(t, q.q).not.toBe(q.right);
        expect(why.length, q.q).toBeGreaterThan(10);
      }
    }
    const lists = [
      ...STORY.rush.sort.map((s) => [s.text, s.choices]),
      ...STORY.places.flatMap((p) =>
        Object.entries(p.set)
          .filter(([, v]) => Array.isArray(v) && v[0]?.text)
          .map(([k, v]) => [`${p.id}.${k}`, v]),
      ),
    ];
    expect(lists.length).toBeGreaterThanOrEqual(15);
    for (const [name, list] of lists) {
      expect(right(list), name).toHaveLength(1);
      for (const c of list.filter((x) => !x.right)) expect(c.why.length, `${name}: ${c.text}`).toBeGreaterThan(10);
    }
    for (const [name, list] of lists)
      for (const c of list) if (c.family) expect(Object.keys(STORY.families), name).toContain(c.family);
    // every family is met in a choice, or named by a place's source (a typed answer's verdict)
    const met = new Set(lists.flatMap(([, list]) => list.map((c) => c.family)).filter(Boolean));
    const sources = musiqueSrc + toileSrc + rouesSrc + calendrierSrc;
    for (const f of Object.keys(STORY.families)) expect(met.has(f) || sources.includes(`'${f}'`), f).toBe(true);
  });
  it('« multiple commun » is born at the end of the music box’s first DIRE, « plus petit multiple commun » at its second', () => {
    const before = [STORY.hello, STORY.hook.ask, STORY.hook.after, ...textsOf(STORY.check)];
    const born1 = [...before, ...textsOf(talkBefore('musique', 'named1')), ...textsOf(place('musique').set.together)];
    for (const t of born1) expect(t, t).not.toMatch(/multiples? communs?/i);
    expect(STORY.talk.musique.named1).toMatch(/est un multiple commun de 12 et 16/);
    for (const t of textsOf(talkBefore('musique', 'named2'))) expect(t, t).not.toMatch(/plus petit multiple commun/);
    expect(STORY.talk.musique.named2).toMatch(/est le plus petit multiple commun de 12 et 16/);
    // never the abbreviation
    // never the abbreviation (the key's id `ppcm-facteurs` is a locked id, never shown)
    expect(JSON.stringify({ ...STORY, voice: null }).replaceAll('ppcm-facteurs', '')).not.toMatch(/PPCM/i);
  });
  it('every sentence of a place’s talk is used by the place, and the place asks for none that is not written', () => {
    for (const [id, src] of [
      ['musique', musiqueSrc],
      ['toile', toileSrc],
      ['roues', rouesSrc],
      ['calendrier', calendrierSrc],
    ]) {
      const used = new Set([...src.matchAll(/\bT\.([A-Za-z0-9]+)/g)].map((m) => m[1]));
      const written = Object.keys(STORY.talk[id]);
      expect(
        written.filter((k) => !used.has(k)),
        `${id}: written, never said`,
      ).toEqual([]);
      expect(
        [...used].filter((k) => !written.includes(k)),
        `${id}: said, never written`,
      ).toEqual([]);
    }
  });
  it('every formula of the story is KaTeX: no bare calculation outside the dollars', () => {
    for (const t of textsOf({ ...STORY, voice: null })) {
      const plain = t.split(/\$[^$]*\$/).join(' ');
      expect(plain, t).not.toMatch(/\d\s*[=×÷]\s*\d|\d\s+[-+]\s+\d|\\[a-z]+/);
      expect(t.split('$').length % 2, t).toBe(1);
    }
  });
  it('the opening question fits Zéro’s card: four lines at most', () => {
    expect(STORY.hook.ask.length).toBeLessThanOrEqual(100);
  });
  it('never the word « faux »', () => {
    expect(/\bfaux\b|\bfausse\b/i.test(JSON.stringify({ ...STORY, voice: null }))).toBe(false);
  });
  it('a card is four lines at most: ≤ 150 characters, and a formula of Zéro’s card is short and has one « = »', () => {
    const args = [84, 12, 5, 6];
    for (const talk of Object.values(STORY.talk))
      for (const [k, v] of Object.entries(talk)) {
        // a function on names and lists is called with them (the calendar's `dayWho`)
        const t =
          typeof v === 'function'
            ? String(k === 'dayWho' ? v(84, ['le magicien', 'l’acrobate'], ['le dragon']) : v(...args))
            : v;
        expect(t.length, k).toBeLessThanOrEqual(150);
        if (/Q$/.test(k)) continue;
        // Zéro's card itself: 104 characters were five lines in the walk (2026-12-11); a formula counts as written
        if (!/(How|Small|Label|Btn)$|^goal/.test(k))
          expect(t.replace(/\$[^$]*\$/g, (f) => f.replace(/\\[a-z]+|[{}^ ]/g, '')).length, k).toBeLessThanOrEqual(100);
        // the card's text column is about 218 px: a chain is cut, one formula per « = »
        for (const [, f] of t.matchAll(/\$([^$]*)\$/g)) {
          const shown = f
            .replace(/\\times/g, '×')
            .replace(/\\,/g, '')
            .replace(/\s+/g, ' ')
            .replace(/[{}]/g, '');
          expect((f.match(/=/g) ?? []).length, `${k}: ${f}`).toBeLessThanOrEqual(1);
          expect(shown.length, `${k}: ${f}`).toBeLessThanOrEqual(18);
        }
      }
  });
  it('a copy prints none of its holes’ answers outside its holes', () => {
    for (const copy of [STORY.hook.problem, ...STORY.places.map((p) => p.set.copy)]) {
      const holes = holesOf(copy);
      const printed = copy.lines.map((l) => l.replace(/\[\[[^\]]*\]\]/g, ' ')).join(' ');
      for (const h of new Set(holes)) {
        // a factor of a decomposition the student completes may stand beside it (« 2 × 3² × [[7]] »): not its value
        expect(printed.replace(/\^\{\d+\}/g, ' '), `${h}`).not.toMatch(new RegExp(`(?<![0-9])${h}(?![0-9])`));
      }
    }
  });
  it('French typography: a no-break space before « : », « ? », « ! » outside the formulas', () => {
    for (const t of textsOf({ ...STORY, voice: null })) {
      const plain = t.split(/\$[^$]*\$/).join(' ');
      expect(plain, t).not.toMatch(/ [:?!;]/);
    }
  });
});

describe('the voice', () => {
  const vl = Object.entries(STORY.voice.lines);
  it('every fixed sentence is voiced, read aloud without a formula sign, at most 150 characters on screen', () => {
    expect(vl.length).toBeGreaterThan(80);
    for (const [id, l] of vl) {
      expect(l.say, id).toBeTruthy();
      expect(l.say, id).not.toMatch(/[$\\{}=<>+×÷−€&_;²^[\]§]|TODO|undefined|\d-\d|\bM\.\s|%|PGCD\s*\(/);
      expect(l.screen, id).toBeTruthy();
    }
    for (const [id, l] of vl.filter(([i]) => /^(mu|to|ro|ca)-/.test(i)))
      expect(l.screen.length, id).toBeLessThanOrEqual(150);
  });
  it('what the console only SHOWS has no line: a question, its how-to, a goal, a button, a label', () => {
    const ids = vl.map(([id]) => id);
    for (const id of [
      'mu-punchHow',
      'mu-dire1Q',
      'mu-goalPunch',
      'mu-punchLabel',
      'mu-cutBtn',
      'to-sewBtn',
      'ro-hookMeetLabel',
      'ro-turnsSmallLabel',
      'ca-pegHow',
      'mu-beyondFirstLabel',
    ])
      expect(ids).not.toContain(id);
    expect(ids).toEqual(
      expect.arrayContaining([
        'mu-hello',
        'mu-named2',
        'to-named2',
        'ro-met',
        'ca-threeOk',
        'rush-copy',
        'hook',
        'win-cinq-equipes-trap',
      ]),
    );
  });
  it('no name of a machine or an automaton is a line: they are the place’s data, said inside its sentences', () => {
    for (const [id, l] of vl) expect(l.screen, id).not.toMatch(/^(le tambour|la cloche|le magicien|le dragon)$/);
  });
  it('a formula is read the way it is said: « est égal à », « fois », « au cube », a colon is a pause', () => {
    expect(spoken('$\\text{PGCD}(21 ; 49)$ vaut…')).toBe('le PGCD de 21 et 49 vaut…');
    expect(spoken('$48 = 12 \\times 4$')).toBe('48 est égal à 12 fois 4');
    expect(spoken('$2^{3} \\times 3^{2} \\times 5 = 360$')).toBe('2 au cube fois 3 au carré fois 5 est égal à 360');
    expect(spoken('$1 + 5 = 6$ jours')).toBe('1 plus 5 est égal à 6 jours');
    expect(spoken('$160 \\div 20 = 8$')).toBe('160 divisé par 20 est égal à 8');
    expect(spoken('Annonce le cran AVANT de jouer 🎵 !')).toBe('Annonce le cran avant de jouer!');
  });
});
