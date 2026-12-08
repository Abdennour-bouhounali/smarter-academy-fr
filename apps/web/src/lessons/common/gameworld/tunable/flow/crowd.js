/**
 * THE PEOPLE OF A LANE — shared by the scene kinds that walk people through arches (`flow`, `blackbox`): a person
 * carries a number on a badge, walks to an x (left or right, on the ground of ITS lane), changes its number as it comes
 * OUT of an arch (`pass`: the badge pops, in the module's colour), leaves happy or not (it lifts and fades). A GHOST is a
 * pale person who walks beside a real one carrying HIS announcement; where the two numbers differ it stops and parts
 * from the real one (`part`), where they agree it melts into it. Plain JS (no React): the scene draws `crowd.people`
 * after every `bump()`; the timers are the frame's (`ctx`), never a raw setTimeout.
 */

const SPEED = 300; // px a second
const OUTFITS = ['orange', 'violet', 'green', 'pink', 'teal', 'red', 'blue'];
const SKINS = ['light', 'brown', 'wheat', 'light', 'wheat', 'brown'];
const HAIRS = ['brown', 'black', 'chestnut', 'auburn'];
/** Half the width of an arch: a walker is OUT of it past this distance from its centre. */
export const ARCH_HALF = 62;

export function createCrowd({ motion, bump, walker = 'kid', ground = 410 }) {
  let seq = 0;
  const C = {
    people: [],
    /** A new person carrying `v`, out of sight on the left (or where `extra.pos` says). */
    person(v, extra = {}) {
      seq += 1;
      return {
        id: seq,
        v,
        x0: v,
        pos: -80,
        target: null,
        arrive: null,
        state: 'wait',
        fade: 1,
        mood: 'neutral',
        outfit: OUTFITS[seq % OUTFITS.length],
        skin: SKINS[seq % SKINS.length],
        hair: HAIRS[seq % HAIRS.length],
        style: seq % 3 === 1 ? 'curly' : 'short',
        car: walker === 'car',
        color: null,
        pop: 0,
        ground,
        ...extra,
      };
    },
    add(...ps) {
      C.people.push(...ps);
      return ps[0];
    },
    /** A person walks to x: resolves on arrival (at once without motion). */
    walk(p, x, fast = 1) {
      return new Promise((res) => {
        p.fast = fast;
        if (!motion || Math.abs(p.pos - x) < 0.5) {
          p.pos = x;
          p.target = x;
          bump();
          res();
          return;
        }
        p.target = x;
        p.arrive = res;
      });
    },
    /** Its number changes as it comes out of an arch: the badge pops in the module's colour. */
    pass(p, v, color = null) {
      p.v = v;
      if (color) p.color = color;
      p.pop += 1;
      bump();
    },
    /** It leaves: happy and with an `exitX`, it walks off that way (its bag in hand), fading late; else it fades here. */
    leave(p, happy, { exitX = null, bag = false } = {}) {
      p.mood = happy ? 'happy' : 'neutral';
      p.state = 'leave';
      p.ask = null;
      if (happy && exitX != null && motion) {
        p.target = exitX;
        p.fast = 1.15;
        p.away = true;
        p.bag = bag;
      }
      if (!motion) p.fade = 0;
    },
    /** A pale GHOST beside `real`, carrying his announcement `v` (`label` under it): it follows `real` step for step. */
    ghostOf(real, v, label = 'annoncé') {
      return C.add(
        C.person(v, {
          ghost: true,
          of: real.id,
          label,
          pos: real.pos - 30,
          car: real.car,
          outfit: real.outfit,
          skin: real.skin,
          hair: real.hair,
          style: real.style,
          ground: real.ground,
          state: 'walk',
        }),
      );
    },
    /** The ghost and its real person part (their numbers differ): the ghost stops and rises a little, both stay seen. */
    part(g) {
      g.of = null;
      g.parted = true;
      g.target = g.pos - 46; // it steps back: the two badges stand apart, both readable
      if (!motion) g.pos = g.target;
      bump();
    },
    /** They agree: the ghost melts into the real one. */
    melt(g) {
      g.of = null;
      g.state = 'leave';
      g.melt = true;
      if (!motion) g.fade = 0;
      bump();
    },
    /** One step of time: everyone walks toward its target; a ghost keeps beside its real person. */
    frame(dt) {
      let moved = false;
      const byId = new Map(C.people.map((p) => [p.id, p]));
      for (const p of C.people) {
        if (p.ghost && p.of != null) {
          const r = byId.get(p.of);
          if (r) {
            const want = r.pos - 30;
            if (Math.abs(p.pos - want) > 0.5) {
              p.pos = want;
              p.walkT = r.walkT;
              moved = true;
            }
          }
          continue;
        }
        if (p.target != null && Math.abs(p.pos - p.target) > 0.5) {
          const step = SPEED * dt * (p.fast ?? 1);
          p.pos += Math.max(-step, Math.min(step, p.target - p.pos));
          p.walkT = (p.walkT ?? 0) + dt;
          moved = true;
          if (Math.abs(p.pos - p.target) <= 0.5) {
            p.pos = p.target;
            if (p.away) p.fade = 0;
            const a = p.arrive;
            p.arrive = null;
            a?.();
          }
        }
        if (p.parted && (p.rise ?? 0) < 26) {
          p.rise = Math.min(26, (p.rise ?? 0) + dt * 60);
          moved = true;
        }
        if (p.state === 'leave') {
          p.fade = Math.max(0, p.fade - dt * (p.melt ? 2.4 : p.away ? 0.55 : 1.4));
          if (!p.away) p.lift = (p.lift ?? 0) + dt * (p.melt ? 0 : 40);
          moved = true;
          if (p.fade === 0) p.state = 'gone';
        }
      }
      const before = C.people.length;
      C.people = C.people.filter((p) => p.state !== 'gone');
      return moved || before !== C.people.length;
    },
    /** Nobody walking in, out or along: what a picture of the scene may wait for. */
    settled: () => C.people.every((p) => p.ghost || (p.state === 'wait' && Math.abs(p.pos - (p.target ?? p.pos)) < 1)),
    /** Is it moving (the legs swing)? */
    moving: (p) => p.target != null && Math.abs(p.pos - p.target) > 0.5,
  };
  return C;
}
