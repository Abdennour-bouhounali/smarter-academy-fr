// The ROAD of multiples-et-diviseurs-communs in « Le monde réglable » (kind `rhythm`, « Le fantôme »): every goal's value
// computed here INDEPENDENTLY (by listing multiples, never with the kind's functions), the kind's check of every place,
// one-launch values unguessable, the numbers clear of the unit's banks, the keys each sealed at one place, the claims
// true for the right answer and false for a wrong one, French typography, never « faux ».
import { describe, it, expect } from 'vitest';
import { verifyClaim } from '../../../../../../common/gameworld/kit/claims';
import { collisions, readBank, storiesOf } from '../../../../../../common/gameworld/kit/authoring/test/bank';
import { stringsIn, typographyErrors } from '../../../../../../common/gameworld/kit/authoring/test/suites';
import { unguessable } from '../../../../../../common/gameworld/tunable/rules';
import { checkRhythm } from '../../../../../../common/gameworld/tunable/rhythm/rhythm';
import { BEACONS, BREVET, BUS, KEEPERS, RIBBONS, ROAD, STATION, W, WRITTEN, lesson, meetClaim } from './places';
import { lesson as isles } from './index';
import { K } from './story';

/** The first common multiple ≠ 0, by walking the multiples of the largest. */
const firstMeet = (ns) => {
  const top = Math.max(...ns);
  for (let m = top; ; m += top) if (ns.every((n) => m % n === 0)) return m;
};
/** The greatest d that cuts both, by trying every length down from the shorter. */
const longest = ([a, b]) => {
  for (let d = Math.min(a, b); d >= 1; d -= 1) if (a % d === 0 && b % d === 0) return d;
  return 1;
};
const scenes = ROAD.places.filter((p) => p.scene);
const place = (id) => ROAD.places.find((p) => p.id === id);

describe('the road', () => {
  it('five played places then the written step, the brevet, the fiche; every key sealed once', () => {
    expect(ROAD.places.map((p) => p.id)).toEqual([
      'bus',
      'phares',
      'station',
      'rubans',
      'gardiens',
      'carnet',
      'brevet',
      'fiche',
    ]);
    expect(scenes.every((p) => p.scene.kind === 'rhythm')).toBe(true);
    const keys = ROAD.places.filter((p) => p.key).map((p) => p.key.id);
    expect(keys.sort()).toEqual([...lesson.keys].sort());
    expect(lesson.keep).toBeUndefined(); // ONE world: nothing kept behind another address (founder, 2026-12-10)
    expect(lesson.levelsIn).toBe('divisor-isles');
    // everything else is the isles' content, unchanged: its keys, tablets, trainer, sittings, knowledge
    for (const k of Object.keys(isles)) expect(lesson[k], k).toBe(isles[k]);
    expect(lesson.boardAsk).toBe('bridge');
  });
  it('every place passes the kind’s check', () => {
    for (const p of scenes) expect(() => checkRhythm(p.scene), p.id).not.toThrow();
  });
  it('the instruments are earned on the way: each place holds those of the place before', () => {
    const lists = scenes.map((p) => p.scene.instruments);
    expect(lists[0]).toEqual(['lists']);
    expect(lists[1]).toEqual(['lists', 'bricks']);
    expect(lists[2]).toEqual(['lists', 'bricks', 'words']);
    expect(lists[4]).toEqual(['lists', 'bricks', 'words']);
  });
});

describe('every goal’s value', () => {
  it('the buses: first meetings, every meeting, one launch', () => {
    expect(BUS.meet.map(firstMeet)).toEqual([30, 24, 24, 36, 30]);
    expect(BUS.all.map((p) => [1, 2, 3].map((k) => k * firstMeet(p)))).toEqual([
      [18, 36, 54],
      [20, 40, 60],
      [12, 24, 36],
    ]);
    expect(BUS.once.map(firstMeet)).toEqual([84, 42, 63]);
  });
  it('the lighthouses', () => {
    expect(BEACONS.meet.map(firstMeet)).toEqual([264, 448]);
    expect(BEACONS.once.map(firstMeet)).toEqual([567, 576, 392]);
  });
  it('the station: the meeting, the period to set, one launch', () => {
    expect(STATION.meet.map(firstMeet)).toEqual([56, 60, 45]);
    const [lo, hi] = STATION.range;
    const setters = STATION.set.map(([fixed, target]) =>
      Array.from({ length: hi - lo + 1 }, (_, i) => lo + i).filter((p) => firstMeet([p, fixed]) === target),
    );
    expect(setters).toEqual([
      [5, 10, 15],
      [3, 6, 12],
      [5, 10, 20],
    ]);
    expect(STATION.once.map(firstMeet)).toEqual([48, 54, 84]);
  });
  it('the ribbons', () => {
    expect(RIBBONS.small.map(longest)).toEqual([12, 6, 8]);
    expect(RIBBONS.big.map(longest)).toEqual([14, 9, 8]);
  });
  it('the keepers: the day after day 1', () => {
    expect(KEEPERS.meet.map((c) => 1 + firstMeet(c))).toEqual([31, 43, 71]);
    expect(KEEPERS.once.map((c) => 1 + firstMeet(c))).toEqual([37, 67, 91]);
  });
  it('the written answers and the brevet', () => {
    expect(firstMeet(W.pilier)).toBe(70);
    expect(firstMeet(W.facteurs)).toBe(1260);
    expect(1 + firstMeet(W.jours)).toBe(73);
    expect(firstMeet([26, 39])).toBe(78); // 7 h + 78 min = 8 h 18; 3 and 2 rounds
  });
  it('a one-launch value can not be guessed', () => {
    for (const p of scenes)
      for (const g of p.scene.goals.filter((x) => x.kind === 'once'))
        for (const nums of g.pool) {
          const v = firstMeet(nums) + (p.scene.axis.kind === 'day' ? 1 : 0);
          expect(unguessable(v, { min: g.min ?? 30 }), `${p.id} ${nums} → ${v}`).toBe(true);
        }
  });
});

describe('the numbers are clear of the unit’s banks', () => {
  const banks = [
    'multiples-et-diviseurs-communs',
    'decomposer-en-facteurs-premiers',
    'trouver-le-pgcd',
    'fraction-irreductible',
  ].map((id) => readBank(id));
  const stories = storiesOf({ unitOf: 'multiples-et-diviseurs-communs' });
  const sets = [
    ...scenes.flatMap((p) => p.scene.goals.flatMap((g) => g.pool)),
    W.pilier,
    W.facteurs,
    W.jours,
    [26, 39],
  ];
  it('no pair a bank names; no number ≥ 100 (or meeting) that a bank or another story holds', () => {
    const bad = [];
    for (const b of banks)
      for (const ns of sets) {
        for (let i = 0; i < ns.length; i += 1)
          for (let j = i + 1; j < ns.length; j += 1)
            if (collisions(b, [ns[i], ns[j]], { stories }).named) bad.push(`${b.id} names ${ns[i]};${ns[j]}`);
        for (const n of [...ns, firstMeet(ns)].filter((x) => x >= 100))
          if (!collisions(b, [n], { stories }).clear) bad.push(`${b.id} holds ${n}`);
      }
    expect(bad).toEqual([]);
  });
});

describe('the evidence: existing claims only, true exactly for the right answer', () => {
  it('a one-launch flag', () => {
    const c = (key, nums, T) => meetClaim(key)(nums)([T]);
    expect(verifyClaim(c(K.pilier, [12, 28], 84).claim)).toBe(true);
    expect(verifyClaim(c(K.pilier, [12, 28], 168).claim)).toBe(false);
    expect(verifyClaim(c(K.equipes, [4, 6, 9], 36).claim)).toBe(true);
    expect(verifyClaim(c(K.equipes, [4, 6, 9], 37).claim)).toBe(false);
    for (const p of scenes)
      for (const g of p.scene.goals.filter((x) => x.evidence))
        for (const nums of g.pool) {
          const ev = g.evidence(nums)([firstMeet(nums)]);
          expect(ev.key).toBe(p.key.id);
          expect(verifyClaim(ev.claim), `${p.id} ${nums}`).toBe(true);
        }
  });
  it('the written answers and the brevet', () => {
    expect(verifyClaim(WRITTEN.pilier.evidence([70]).claim)).toBe(true);
    expect(verifyClaim(WRITTEN.pilier.evidence([490]).claim)).toBe(false);
    expect(verifyClaim(WRITTEN.facteurs.evidence([1260]).claim)).toBe(true);
    expect(verifyClaim(WRITTEN.facteurs.evidence([7560]).claim)).toBe(false);
    expect(verifyClaim(WRITTEN.jours.evidence([73]).claim)).toBe(true);
    expect(verifyClaim(WRITTEN.jours.evidence([72]).claim)).toBe(false);
    const [p1, p2, p3] = BREVET.parts;
    expect(verifyClaim(p1.evidence([78]).claim)).toBe(true);
    expect(verifyClaim(p2.evidence([8, 18]).claim)).toBe(true);
    expect(verifyClaim(p2.evidence([8, 78]).claim)).toBe(false);
    expect(verifyClaim(p3.evidence([3, 2]).claim)).toBe(true);
    expect(verifyClaim(p3.evidence([2, 3]).claim)).toBe(false);
    expect(verifyClaim(p3.evidence([3, 3]).claim)).toBe(false);
  });
});

describe('the words', () => {
  it('French typography everywhere, never « faux »', () => {
    const asked = scenes.flatMap((p) => p.scene.goals.flatMap((g) => g.pool.map((n) => g.ask?.(n) ?? '')));
    const texts = [
      ROAD.hello,
      ROAD.method,
      ...ROAD.places.flatMap((p) => [p.name, p.bravo, p.text, p.key?.name, p.key?.rule]),
      ...scenes.flatMap((p) => p.scene.goals.map((g) => g.intro)),
      ...asked,
      WRITTEN,
      BREVET,
    ];
    for (const s of stringsIn(texts)) {
      expect(typographyErrors(s), s).toEqual([]);
      expect(/\bfaux\b/i.test(s), s).toBe(false);
    }
  });
  it('a question never holds its answer', () => {
    expect(place('bus').scene.goals[0].ask([6, 10])).not.toMatch(/30/);
    expect(place('phares').scene.goals[1].ask([63, 81])).not.toMatch(/567/);
  });
});
