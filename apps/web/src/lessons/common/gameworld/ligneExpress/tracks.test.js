import { describe, expect, it } from 'vitest';
import { seeded } from '../kit2d/rideArt';
import { EVENING } from '../kit2d/city';
import * as R from './rules';
import { fill, FORMATIONS, SPAN, trackOf as kitTrackOf, TURBO_NEED, WORTH, worthOf } from '../kit2d/tracks';
import { BADGES, SCRIPTS } from './tracks';

/** The things of the ride to `toId`, as kit2d's runner lays them: the kit's track of the ride's own script. */
const trackOf = (toId, len, stops, rand) => kitTrackOf(SCRIPTS[toId], len, stops, rand);

const LEN = 7000;
const STOPS = [0.34 * LEN, 0.67 * LEN];
const RIDES = ['borne', 'gps', 'convoi', 'crepe', 'depot', 'rush'];

describe('Ligne Express — the rides are designed', () => {
  it('every stop the evening rides TO has its own script, of known formations', () => {
    expect(Object.keys(SCRIPTS).sort()).toEqual([...RIDES].sort());
    expect(RIDES).toEqual(R.SEGMENTS.slice(1));
    RIDES.forEach((id) =>
      SCRIPTS[id].forEach((name) => expect(FORMATIONS[name], `${id}: ${name}`).toBeTypeOf('function')),
    );
    // no two rides play alike
    expect(new Set(RIDES.map((id) => SCRIPTS[id].join())).size).toBe(RIDES.length);
  });

  it('a formation stays in its span and in the three lanes', () => {
    Object.entries(FORMATIONS).forEach(([name, make]) => {
      for (let seed = 1; seed <= 20; seed += 1) {
        const items = make(1000, seeded(seed));
        expect(items.length, name).toBeGreaterThan(1);
        items.forEach((t) => {
          expect(t.at, name).toBeGreaterThanOrEqual(1000);
          expect(t.at, name).toBeLessThanOrEqual(1000 + SPAN);
          expect([0, 1, 2], name).toContain(t.lane);
        });
      }
    });
  });

  it('a gate leaves one lane open, with bolts through it', () => {
    for (let seed = 1; seed <= 20; seed += 1) {
      const items = FORMATIONS.gate(0, seeded(seed));
      const cones = items.filter((t) => t.kind === 'cone').map((t) => t.lane);
      expect(new Set(cones).size).toBe(2);
      const open = [0, 1, 2].find((l) => !cones.includes(l));
      expect(items.filter((t) => t.kind !== 'cone').every((t) => t.lane === open)).toBe(true);
    }
  });

  it('a cone to jump and a ramp carry bolts that are caught only in the air', () => {
    const hop = FORMATIONS.hop(0, seeded(3));
    const cone = hop.find((t) => t.kind === 'cone');
    expect(hop.some((t) => t.air && t.lane === cone.lane && t.at === cone.at)).toBe(true);
    const ramp = FORMATIONS.ramp(0, seeded(3));
    expect(ramp[0].kind).toBe('ramp');
    expect(ramp.filter((t) => t.air).every((t) => t.at > ramp[0].at && t.lane === ramp[0].lane)).toBe(true);
  });

  it('a car leaves him a free lane with its bolts; the grignoteurs too', () => {
    for (let seed = 1; seed <= 20; seed += 1) {
      const car = FORMATIONS.car(0, seeded(seed));
      const blocked = car.find((t) => t.kind === 'car' || t.kind === 'van').lane;
      expect(car.filter((t) => t.kind === 'bolt').every((t) => t.lane !== blocked)).toBe(true);
      const bots = FORMATIONS.bots(0, seeded(seed));
      const taken = bots.filter((t) => t.kind === 'bot').map((t) => t.lane);
      expect(bots.filter((t) => t.kind === 'bolt').every((t) => !taken.includes(t.lane))).toBe(true);
    }
  });

  it('a ride: sorted, inside the road, nothing across a red light, enough to fill the turbo', () => {
    RIDES.forEach((id) => {
      const track = trackOf(id, LEN, STOPS, seeded(9));
      expect(track.length, id).toBeGreaterThan(20);
      expect(
        track.every((t, k) => k === 0 || t.at >= track[k - 1].at),
        id,
      ).toBe(true);
      track.forEach((t) => {
        expect(t.at, id).toBeGreaterThanOrEqual(520);
        expect(t.at, id).toBeLessThanOrEqual(LEN - 1100);
        STOPS.forEach((s) => expect(Math.abs(t.at - s), `${id} at the red light`).toBeGreaterThan(50));
      });
      expect(worthOf(track), id).toBeGreaterThanOrEqual(TURBO_NEED);
    });
    // each ride's own thing is on its road
    const kinds = (id) => new Set(trackOf(id, LEN, STOPS, seeded(5)).map((t) => t.kind));
    expect(kinds('borne').has('ramp')).toBe(true);
    expect(kinds('convoi').has('car') || kinds('convoi').has('van')).toBe(true);
    expect(kinds('crepe').has('bot')).toBe(true);
    expect(kinds('borne').has('bot')).toBe(false);
  });

  it('the turbo meter only fills: a pickup adds its worth, full it fires and starts again', () => {
    let m = 0;
    let fired = 0;
    for (let k = 0; k < TURBO_NEED - 1; k += 1) {
      const f = fill(m, 'bolt');
      expect(f.meter).toBe(m + WORTH.bolt);
      m = f.meter;
      fired += f.fire ? 1 : 0;
    }
    expect(fired).toBe(0);
    expect(fill(m, 'bolt')).toEqual({ meter: 0, fire: true });
    expect(fill(TURBO_NEED - 2, 'parcel').fire).toBe(true);
    // a thing that is not a pickup changes nothing
    expect(fill(5, 'cone')).toEqual({ meter: 5, fire: false });
  });

  it('the badges have their own ids, and every one says how it is won', () => {
    expect(new Set(BADGES.map((b) => b.id)).size).toBe(BADGES.length);
    BADGES.forEach((b) => {
      expect(b.icon && b.name && b.how).toBeTruthy();
    });
  });

  it('the evening has an hour for each stop, the night stays pale', () => {
    expect(EVENING).toHaveLength(R.SEGMENTS.length);
    // the sun goes down and never comes back; the stars only come out
    EVENING.forEach((e, k) => {
      if (k === 0) return;
      expect(e.sun).toBeGreaterThanOrEqual(EVENING[k - 1].sun);
      expect(e.stars).toBeGreaterThanOrEqual(EVENING[k - 1].stars);
    });
    // pale at every hour (owner, 2026-12-02): the darkest sky colour keeps a lightness over 60 %
    const light = (hex) => {
      const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
      return (Math.max(r, g, b) + Math.min(r, g, b)) / 2;
    };
    EVENING.forEach((e) => e.sky.forEach((c) => expect(light(c), `${e.name} ${c}`).toBeGreaterThan(0.6)));
  });
});
