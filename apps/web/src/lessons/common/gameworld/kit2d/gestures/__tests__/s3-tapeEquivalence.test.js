// KIT2D GESTURES S3 — THE KEY PROPERTY TEST (§10.1 tapeEquivalence, §3.2 C3): a dense fractional pointer path run
// live, and the same path as kit2d's real tape writes it, played back in a fresh stage (also at another screen size),
// end in a DEEP-EQUAL state. Later steps add their verbs through `build` (see s3-tape-harness.js).
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { seeded } from '../../resume';
import { rect as rectRegion } from '../geom/region';
import { pick } from '../core/targets';
import { line } from '../tracks/line';
import { angle } from '../tracks/angle';
import { densePath, installDom, stageRun, tapeEquivalence } from './s3-tape-harness';

let undo;
beforeAll(() => {
  undo = installDom();
});
afterAll(() => undo());

/** A value gesture over a track (a ruler), a press anywhere on the scene takes it ('keep': the grab offset). */
const valueBuild =
  (makeTrack, first) =>
  ({ hand }) => {
    const track = makeTrack();
    const st = { v: first, moves: 0, values: [], ends: [], taps: 0, ticks: 0 };
    hand.register({
      id: 'v',
      zone: () => true,
      start: () => ({ offset: 'keep', at: track.toPoint(st.v) }),
      move(p) {
        st.moves += 1;
        const v = track.toValue(p, st.v);
        if (v !== null && v !== st.v) {
          st.v = v;
          st.values.push(v);
          if (hand.sound.tick(1)) st.ticks += 1;
        }
      },
      end(p) {
        st.v = track.toValue(p, st.v) ?? st.v;
        st.ends.push(st.v);
      },
      tap() {
        st.taps += 1;
      },
    });
    return { state: () => JSON.parse(JSON.stringify(st)) };
  };

/** A `sample: true` gesture: it keeps EVERY point it is given (a brush, a lasso). */
const sampleBuild = ({ hand }) => {
  const st = { points: [], down: null, up: null, taps: 0, cancels: [] };
  hand.register({
    id: 's',
    zone: () => true,
    start: (at) => {
      st.down = at;
      return { offset: 'centre' };
    },
    move: (p, info) => st.points.push([p, info.delta]),
    end: (p) => {
      st.up = p;
    },
    tap: () => {
      st.taps += 1;
    },
    cancel: (info) => st.cancels.push(info.last),
  });
  return { state: () => JSON.parse(JSON.stringify(st)) };
};

/** A carried piece dropped on shaped targets; a refused or missed drop glides back through the session. */
const carryBuild = ({ hand, dom }) => {
  const home = [120, 600];
  const targets = [
    { id: 'table', region: rectRegion(300, 80, 510, 200) },
    { id: 'slot', region: rectRegion(500, 120, 60, 60), accepts: () => ({ say: 'pas ici' }) },
  ];
  const st = { at: home, laid: null, verdicts: [], glide: [] };
  const piece = dom.layers.pieces;
  piece.innerHTML = '';
  hand.register({
    id: 'piece',
    zone: (at) => Math.hypot(at[0] - st.at[0], at[1] - st.at[1]) < 60,
    start: () => ({ offset: 'keep', at: st.at }),
    move: (p) => {
      st.at = p;
    },
    end: (p) => {
      const r = pick(p, targets, { pad: 24 });
      st.verdicts.push([r.verdict, r.target?.id ?? null, r.say ?? null]);
      if (r.verdict === 'ok') {
        st.laid = r.target.id;
        return;
      }
      hand.glide('piece', p, home, (q) => {
        st.glide.push(q);
        st.at = q;
      });
    },
  });
  return { state: () => JSON.parse(JSON.stringify(st)) };
};

const rand = seeded(20261211);
const paths = Array.from({ length: 6 }, (_, i) =>
  densePath(rand, { from: [800 + i * 211.37, 700 + i * 97.13], moves: 60 + i * 25, stepMax: 6 + i * 3 }),
);
const sizes = [
  [
    { left: 13.37, top: 41.2, width: 937.3 },
    { left: 13.37, top: 41.2, width: 937.3 },
  ],
  [
    { left: 0, top: 0, width: 937.3 },
    { left: 251.7, top: 3, width: 1233.1 },
  ],
  [
    { left: 99.9, top: 12.5, width: 1351.9 },
    { left: 0, top: 0, width: 640.3 },
  ],
];

describe('tapeEquivalence — live = replay, deep-equal', () => {
  const builds = {
    'slide on a line (step 0.5)': valueBuild(
      () => line({ from: [100, 400], to: [860, 400], min: 0, max: 20, step: 0.5 }),
      10,
    ),
    'slide on a line (values)': valueBuild(
      // a short rail across where the paths go, so the uneven stops are crossed many times
      () => line({ from: [150, 200], to: [450, 300], min: -4, max: 4, values: [-4, -2, -1, -0.5, 0.5, 1, 2, 4] }),
      1,
    ),
    'turn round a centre (unwrap, 15°)': valueBuild(
      () => angle({ centre: [480, 356], zero: [680, 356], step: 15, minRadius: 40 }),
      0,
    ),
    'sample: true': sampleBuild,
  };
  for (const [name, build] of Object.entries(builds))
    for (const [k, [live, replay]] of sizes.entries())
      it(`${name} — sizes ${k}`, () => {
        let changed = 0;
        for (const path of paths) {
          const r = tapeEquivalence({ build, path, rectLive: live, rectReplay: replay });
          expect(r.ran.ran).toBe(r.ran.of);
          expect(r.replay).toEqual(r.live);
          changed += (r.live.values ?? r.live.points).length;
        }
        expect(changed).toBeGreaterThan(paths.length); // the gesture did move: the equality is not of two empty states
      });

  it('a session that would NOT thin live breaks the equality (the test has teeth)', () => {
    // ctx.replaying always true: the live session takes every raw point, as if it were a replay
    const r = tapeEquivalence({ build: sampleBuild, path: paths[1] });
    const live = stageRun({
      rect: { left: 13.37, top: 41.2, width: 937.3 },
      build: sampleBuild,
      ctx: { replaying: () => true },
    });
    live.drive(paths[1]);
    expect(live.probe.state()).not.toEqual(r.replay);
    expect(live.probe.state().points.length).toBeGreaterThan(r.replay.points.length);
  });

  it('the samples are dense: most raw moves never reach the gesture', () => {
    const r = tapeEquivalence({ build: sampleBuild, path: paths[0] });
    expect(r.live.points.length).toBeGreaterThan(2);
    expect(r.live.points.length).toBeLessThan(paths[0].length / 2);
  });

  it('a carried piece: drops, refusals and the glide back are the same live and at replay (step count too)', () => {
    const drops = [
      // onto the far end of the 510-wide table: accepted
      [
        { t: 'd', u: [480.3, 2400.7] },
        ...Array.from({ length: 40 }, (_, i) => ({ t: 'm', u: [480.3 + i * 72.13, 2400.7 - i * 46.91] })),
        { t: 'r', u: [3200.2, 524.1] },
      ],
      // onto the slot that refuses: glides back
      [
        { t: 'd', u: [480.6, 2400.2] },
        ...Array.from({ length: 30 }, (_, i) => ({ t: 'm', u: [480.6 + i * 53.07, 2400.2 - i * 61.3] })),
        { t: 'r', u: [2100.5, 600.4] },
      ],
      // nowhere: glides back
      [
        { t: 'd', u: [479.9, 2399.9] },
        ...Array.from({ length: 20 }, (_, i) => ({ t: 'm', u: [479.9 + i * 13.37, 2399.9 + i * 9.1] })),
        { t: 'r', u: [740.1, 2580.2] },
      ],
    ];
    const verdicts = [];
    for (const path of drops)
      for (const [live, replay] of sizes) {
        const r = tapeEquivalence({ build: carryBuild, path, rectLive: live, rectReplay: replay });
        expect(r.replay).toEqual(r.live);
        verdicts.push(r.live.verdicts[0][0]);
        if (r.live.verdicts[0][0] !== 'ok') expect(r.live.glide).toHaveLength(8);
        const steps = r.tape.l.filter((k) => k[0] === '+' || k[0] === '=');
        if (r.live.verdicts[0][0] !== 'ok') expect(steps.join('')).toBe('+7'); // 8 steps: one at once, 7 planned
      }
    expect(new Set(verdicts)).toEqual(new Set(['ok', 'refused', 'miss']));
  });

  it('a press on a gliding piece lands it at once, then takes it — the same at replay', () => {
    const path = [
      { t: 'd', u: [480.6, 2400.2] },
      ...Array.from({ length: 10 }, (_, i) => ({ t: 'm', u: [480.6 + i * 50, 2400.2 - i * 40] })),
      { t: 'r', u: [930.6, 2040.2], drain: false }, // the glide back starts; its steps wait
      { t: 'd', u: [480.1, 2400.3], drain: false }, // a press on the piece while it glides
      { t: 'm', u: [700.1, 2400.3] },
      { t: 'r', u: [700.1, 2400.3] },
    ];
    const r = tapeEquivalence({ build: carryBuild, path });
    expect(r.replay).toEqual(r.live);
    expect(r.live.glide.at(-1)).toEqual([120, 600]); // landed home at once by the press
  });
});
