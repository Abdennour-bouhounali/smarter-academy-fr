/**
 * « LIGNE EXPRESS » — THE RIDES ARE DESIGNED, not dealt at random (GAME_WORLD.md « Ligne Express », « The rides »).
 * A ride is a string of FORMATIONS — a row of bolts, a zigzag across the lanes, a gate of cones with one lane open, a
 * cone with an arc of bolts over it (a jump), a ramp and its arc in the air, a car to overtake, grignoteurs to stomp, a
 * boost pad, three parcels in a diagonal —, each ride with its own script, so the five rides of the evening do not
 * play alike: jumps on the way to the station, ramps before the GPS, traffic before the convoy, grignoteurs at night
 * before the crêperie, everything on the last sprint. PURE: `trackOf` → the things of a ride, by distance.
 *
 * A thing: { at (px ridden when he meets it), lane (0 top … 2 bottom), kind: bolt | parcel | cone | ramp | pad | car |
 * van | bot, air? (a bolt's height over the road: caught only in the air) }.
 */

/** Every formation fits in SPAN px; a ride has one every PITCH px. */
export const SPAN = 560;
const PITCH = 600;

const lane = (r) => Math.floor(r() * 3);
const bolt = (at, l, air) => (air ? { at, lane: l, kind: 'bolt', air } : { at, lane: l, kind: 'bolt' });
const others = (l) => [0, 1, 2].filter((x) => x !== l);

export const FORMATIONS = {
  /** Five bolts in one lane. */
  row: (a, r) => {
    const l = lane(r);
    return [0, 1, 2, 3, 4].map((k) => bolt(a + 60 + k * 84, l));
  },
  /** Six bolts that cross the three lanes. */
  zig: (a, r) => {
    const lanes = r() < 0.5 ? [2, 2, 1, 1, 0, 0] : [0, 0, 1, 1, 2, 2];
    return lanes.map((l, k) => bolt(a + 40 + k * 84, l));
  },
  /** Seven bolts that go up and come back. */
  wave: (a, r) => {
    const lanes = r() < 0.5 ? [1, 0, 0, 1, 2, 2, 1] : [1, 2, 2, 1, 0, 0, 1];
    return lanes.map((l, k) => bolt(a + 20 + k * 80, l));
  },
  /** Two cones side by side, the third lane open with bolts through it — and sometimes a parcel behind. */
  gate: (a, r) => {
    const open = lane(r);
    const out = others(open).map((l) => ({ at: a + 250, lane: l, kind: 'cone' }));
    [90, 170, 250, 330].forEach((d) => out.push(bolt(a + d, open)));
    if (r() < 0.6) out.push({ at: a + 450, lane: open, kind: 'parcel' });
    return out;
  },
  /** A cone, an arc of bolts over it: he jumps it (Space) and takes the arc. */
  hop: (a, r) => {
    const l = lane(r);
    return [
      bolt(a + 30, l),
      bolt(a + 110, l),
      { at: a + 280, lane: l, kind: 'cone' },
      bolt(a + 200, l, 90),
      bolt(a + 280, l, 130),
      bolt(a + 360, l, 90),
    ];
  },
  /** A ramp: he flies, a long arc of bolts in the air, a parcel where he lands. */
  ramp: (a, r) => {
    const l = lane(r);
    const out = [{ at: a + 40, lane: l, kind: 'ramp' }];
    [120, 170, 190, 170, 120].forEach((h, k) => out.push(bolt(a + 150 + k * 80, l, h)));
    out.push({ at: a + 540, lane: l, kind: 'parcel' });
    return out;
  },
  /** A car or a van in his way, riding slower than him: he overtakes it — bolts in a free lane. */
  car: (a, r) => {
    const l = lane(r);
    const free = others(l)[Math.floor(r() * 2)];
    return [
      { at: a + 330, lane: l, kind: r() < 0.5 ? 'car' : 'van' },
      ...[0, 1, 2, 3, 4].map((k) => bolt(a + 100 + k * 84, free)),
    ];
  },
  /** Two grignoteurs rolling towards him (a stomp: +2 ⚡), bolts in the lane they leave free. */
  bots: (a, r) => {
    const free = lane(r);
    const [l1, l2] = others(free);
    return [
      { at: a + 260, lane: l1, kind: 'bot' },
      { at: a + 500, lane: l2, kind: 'bot' },
      ...[0, 1, 2, 3].map((k) => bolt(a + 120 + k * 90, free)),
    ];
  },
  /** A boost pad, then a row of bolts at full speed. */
  pad: (a, r) => {
    const l = lane(r);
    return [{ at: a + 40, lane: l, kind: 'pad' }, ...[0, 1, 2, 3, 4].map((k) => bolt(a + 170 + k * 84, l))];
  },
  /** Three parcels in a diagonal. */
  jackpot: (a, r) => {
    const lanes = r() < 0.5 ? [0, 1, 2] : [2, 1, 0];
    return lanes.map((l, k) => ({ at: a + 110 + k * 150, lane: l, kind: 'parcel' }));
  },
};

/** Each ride's own script (the stop it goes TO): what it plays, in order, again from the start if the road is longer. */
export const SCRIPTS = {
  borne: ['row', 'hop', 'zig', 'gate', 'hop', 'ramp', 'wave', 'gate', 'row'],
  gps: ['ramp', 'gate', 'pad', 'zig', 'ramp', 'hop', 'wave', 'ramp', 'gate'],
  convoi: ['car', 'row', 'car', 'zig', 'pad', 'car', 'ramp', 'gate', 'car'],
  crepe: ['bots', 'wave', 'hop', 'bots', 'ramp', 'gate', 'bots', 'zig', 'pad'],
  depot: ['wave', 'pad', 'hop', 'car', 'gate', 'zig', 'ramp', 'row', 'bots'],
  rush: ['pad', 'ramp', 'car', 'bots', 'jackpot', 'gate', 'ramp', 'car', 'wave'],
};

/** What a pickup is worth in bolts. */
export const WORTH = { bolt: 1, parcel: 3 };

/**
 * The things of the ride to `toId`, `len` px long. `stops`: where the road stops for a calculation (px) — no
 * formation lies across a stop. The first formation leaves him 520 px to start, the last ends 1 100 px before the
 * landmark. Sorted by distance.
 */
export function trackOf(toId, len, stops = [], rand = Math.random) {
  const script = SCRIPTS[toId] ?? SCRIPTS.borne;
  const out = [];
  let k = 0;
  let a = 520;
  while (a + SPAN <= len - 1100) {
    // a formation that would lie across a red light starts just after it instead
    const stop = stops.find((s) => s > a - 120 && s < a + SPAN + 60);
    if (stop !== undefined) {
      a = stop + 200;
      continue;
    }
    out.push(...FORMATIONS[script[k % script.length]](a, rand));
    k += 1;
    a += PITCH;
  }
  return out.sort((p, q) => p.at - q.at);
}

/** How many bolts a track holds when every pickup is caught. */
export const worthOf = (things) => things.reduce((n, t) => n + (WORTH[t.kind] ?? 0), 0);

/**
 * THE TURBO (decision 6 holds: nothing is ever taken away): each pickup fills the meter, a bump leaves it as it is;
 * full, it is spent at once in a few seconds of turbo. `fill(meter, kind)` → { meter, fire }.
 */
export const TURBO_NEED = 14;
export const TURBO_TIME = 5;
export function fill(meter, kind) {
  const m = meter + (WORTH[kind] ?? 0);
  return m >= TURBO_NEED ? { meter: 0, fire: true } : { meter: m, fire: false };
}

/**
 * THE BADGES of the evening (kept in the save, shown on the last card): feats of the road and of the lesson — never a
 * grade, never taken back.
 */
export const BADGES = [
  { id: 'pret', icon: '🩺', name: 'Équipement parfait', how: 'Le check-up sans une erreur' },
  { id: 'as', icon: '🛡️', name: 'As du guidon', how: 'Un trajet sans toucher un obstacle' },
  { id: 'turbo', icon: '🚀', name: 'Turbo', how: 'La jauge de turbo remplie' },
  { id: 'figure', icon: '🤸', name: 'Figure', how: 'Un saut de tremplin' },
  { id: 'plein', icon: '🔋', name: 'Batterie pleine', how: 'La batterie chargée à 100 % à la borne' },
  { id: 'rebond', icon: '🪃', name: 'Rebond', how: 'Une bonne réponse juste après une erreur' },
  { id: 'livreur', icon: '📦', name: 'Tournée complète', how: 'Les quatre commandes livrées' },
  { id: 'sansfaute', icon: '🎯', name: 'Sans faute', how: 'La dernière tournée sans une erreur' },
  // the plan of 2026-12-07: badges for LEARNING acts — a mistake repaired, a reason found, a trap seen
  { id: 'reparation', icon: '🔧', name: 'Réparation', how: 'Une erreur réparée à l’atelier express' },
  { id: 'parceque', icon: '💡', name: 'Parce que', how: 'La bonne raison trouvée du premier coup' },
  { id: 'piege', icon: '🕵️', name: 'Œil de lynx', how: 'Un piège repéré : pas linéaire !' },
  { id: 'correcteur', icon: '🖍️', name: 'Correcteur', how: 'La copie d’un équipier corrigée au dépôt' },
];
