/**
 * « Ma boussole » — THE STRETCHES BETWEEN TWO STOPS (owner, 2026-12-13: « add fun between questions »). A small library of
 * arcade designs, each a PURE layout of things on the road (tested in stretches.test.js); `rideEngine.js` draws them and
 * makes them answer the hand. No clock, no way to fail, no question, no speed control: touching a cone wobbles him and
 * costs nothing; a missed star only resets the combo, quietly.
 *
 *   turbo     a turbo pad (a burst of speed, wind, the whoosh) into a long run of stars
 *   ramp      two ramps that throw him high through arcs of stars
 *   balloons  balloons to pop by jumping (the highest ones need a held jump)
 *   cones     traffic cones and puddles to hop, a star over each
 *   bunting   low bunting across the road: duck (↓) for the stars under it, or a held jump for the stars above
 *   parade    friendly passers-by (a bird on a lamp, a cat on a wall, a kid waving) along arcs of stars and bumps
 *
 * Heights: the road is at y = G; riding, a star at G − 132 is caught; a plain jump reaches G − 300; a held jump G − 440.
 */

export const DESIGNS = ['turbo', 'ramp', 'balloons', 'cones', 'bunting', 'parade'];

/** How long a stretch's playful part is, in px of road: ~6–9 s at cruising speed (430 px/s), the questions are the point. */
export const STRETCH_LEN = 2900;

/** The jump's numbers, the kit's (`kit2d/ride.js › JUMP`, `GRAVITY`), and the ramp's launch. */
export const RAMP_LAUNCH = 1350;
const KIT_G = 2600;

/** The design of the n-th stretch: they rotate, so two consecutive stretches always differ (and 6 stops show them all). */
export function designFor(n, prev = null) {
  const i = ((n % DESIGNS.length) + DESIGNS.length) % DESIGNS.length;
  const d = DESIGNS[i];
  return d === prev ? DESIGNS[(i + 1) % DESIGNS.length] : d;
}

const run = (x0, n, gap, y) => Array.from({ length: n }, (_, i) => ({ x: x0 + i * gap, y }));
const arc = (x0, n, gap, y0, h) =>
  Array.from({ length: n }, (_, i) => ({ x: x0 + i * gap, y: Math.round(y0 - h * Math.sin((Math.PI * i) / (n - 1))) }));

/** The stars of a ramp's flight: where his body passes when the ramp throws him (the kit's gravity, speed `v`). */
export function rampArc(x, G, v = 430, launch = RAMP_LAUNCH) {
  const out = [];
  for (let t = 0.12; t < (2 * launch) / KIT_G - 0.08; t += 0.11) {
    out.push({ x: Math.round(x + 40 + v * t), y: Math.round(G - 118 - (launch * t - (KIT_G / 2) * t * t)) });
  }
  return out;
}

/**
 * THE THINGS OF ONE STRETCH, from a to b (world x). → { design, stars, bumps, cones, balloons, buntings, ramps, turbos,
 * passers } — every list sorted by x, nothing beyond b.
 */
export function layStretch(design, a, b, G = 620) {
  const L = {
    design,
    stars: [],
    bumps: [],
    cones: [],
    balloons: [],
    buntings: [],
    ramps: [],
    turbos: [],
    passers: [],
  };
  const len = b - a;
  if (design === 'turbo') {
    L.turbos.push(a + 120);
    // at turbo speed the run streams by: long, with a rise at its end
    L.stars.push(...run(a + 420, 16, 92, G - 132));
    L.stars.push(...arc(a + 420 + 16 * 92 + 60, 6, 78, G - 150, 140));
    L.bumps.push(a + len - 240);
  } else if (design === 'ramp') {
    for (const r of [a + 380, a + 380 + Math.round(len / 2)]) {
      L.ramps.push(r);
      L.stars.push(...rampArc(r, G));
      L.stars.push(...run(r + 820, 4, 70, G - 132));
    }
  } else if (design === 'balloons') {
    const H = [G - 250, G - 320, G - 420, G - 290, G - 360, G - 250, G - 430, G - 300];
    for (let i = 0; i < 8; i += 1) {
      const x = a + 300 + i * Math.round((len - 500) / 7);
      L.balloons.push({ x, y: H[i], c: i % 4 });
      if (i % 2 === 1) L.stars.push({ x: x - 150, y: G - 132 });
    }
  } else if (design === 'cones') {
    const kinds = ['cone', 'puddle', 'cone', 'cone', 'puddle', 'cone', 'puddle'];
    const gap = Math.round((len - 560) / (kinds.length - 1));
    kinds.forEach((kind, i) => {
      const x = a + 340 + i * gap;
      L.cones.push({ x, kind });
      L.stars.push({ x, y: G - 290 });
      // between two hops, a star on the road
      if (i < kinds.length - 1) L.stars.push({ x: x + Math.round(gap / 2), y: G - 132 });
    });
  } else if (design === 'bunting') {
    const w = Math.round(len * 0.27);
    for (const x0 of [a + 360, a + 360 + w + 420]) {
      L.buntings.push({ x0, x1: x0 + w });
      L.stars.push(...run(x0 + 60, Math.floor((w - 60) / 95), 95, G - 100));
      L.stars.push(...run(x0 + 110, Math.floor((w - 160) / 120), 120, G - 400));
    }
    L.stars.push(...arc(a + len - 520, 5, 70, G - 140, 150));
  } else {
    L.passers.push({ x: a + 520, kind: 'bird' }, { x: a + Math.round(len * 0.5), kind: 'cat' }, { x: a + len - 420, kind: 'kid' });
    L.stars.push(...arc(a + 260, 5, 64, G - 150, 140));
    L.bumps.push(a + 760);
    L.stars.push(...run(a + 980, 5, 76, G - 132));
    L.stars.push(...arc(a + Math.round(len * 0.62), 5, 64, G - 150, 160));
    L.bumps.push(a + len - 700);
  }
  for (const k of ['stars', 'balloons', 'cones', 'passers']) L[k] = L[k].filter((o) => o.x < b).sort((p, q) => p.x - q.x);
  L.bumps = L.bumps.filter((x) => x < b - 60).sort((p, q) => p - q);
  return L;
}

/**
 * THE COMBO: every star or balloon taken in a row counts; one passed by resets it, quietly. → { n, pop } where pop is
 * 'pop' at ×5, ×15…, 'firework' at ×10, ×20…, else null.
 */
export function comboStep(n, event) {
  if (event !== 'got') return { n: 0, pop: null };
  const next = n + 1;
  return { n: next, pop: next % 10 === 0 ? 'firework' : next % 5 === 0 ? 'pop' : null };
}

/** The sky over the round: day at its first stop, toward sunset at its last (0 … 1). */
export const duskOf = (asked, round) => Math.max(0, Math.min(1, (asked % round) / Math.max(1, round - 1)));
