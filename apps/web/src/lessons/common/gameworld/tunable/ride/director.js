/**
 * THE SCENE KIND `ride` — ITS DIRECTOR: the state of the scene and everything that happens in it, in plain JS (no
 * React): his handles (the mark on the vertical ruler, the flags on the ground, the molette), Zéro on the ground, the
 * launches and what the world plays, the goals one after the other. `RideScene.jsx` only draws `M` (the model) after
 * every `bump()`. The mathematics and the words are `ride.js`'s; the frame's services are `ctx` (`scenes.js`).
 */
import {
  dealNext,
  dealOnce,
  flagWords,
  groundOf,
  hitsOf,
  imageWords,
  judgeFlags,
  levelLine,
  postsOf,
  postWords,
  readLine,
  snapTo,
  tuneWords,
} from './ride';

const same = (a, b) => Math.abs(a - b) < 1e-7;
const round = (n) => Math.round(n * 1e6) / 1e6;
/** One lap of the whole ground takes about this many seconds; → held while he rides pushes Zéro faster. */
const LAP = 4.6;
const BOOST = 2.4;
/** The camera: z = 0 shows the whole ground, z = 1 dives in (the window shows 1 / ZOOM of it, around Zéro). */
export const ZOOM = 2.4;
/** The words of a new ask (the last verdict does not stay under it). */
const NEXT = {
  image: 'Une nouvelle demande : règle ta marque sur le mât, puis lance.',
  post: 'Un autre poteau vide : calcule-le, règle ta marque, puis lance.',
  flags: 'Une nouvelle hauteur : plante tes drapeaux, puis lance.',
  tune: 'Une nouvelle personne : règle son jour, puis lance.',
};

export function director(S, ctx, bump) {
  const C = S.curve;
  const name = C.name;
  const posts = S.ground === 'posts';
  const postXs = postsOf(S);
  const M0 = S.molette ?? null;
  const G0 = groundOf(S);
  const X = G0.x;
  const Y = G0.y;
  const M = {
    g: -1,
    goal: null,
    item: null,
    used: [],
    served: 0,
    miss: 0,
    tries: 0,
    running: false,
    done: false,
    mark: snapTo((Y.lo + Y.hi) / 2, Y.lo, Y.hi, Y.step),
    flags: [],
    handle: 0,
    d: M0?.start ?? 0,
    dShow: M0?.start ?? 0,
    zx: G0.lo,
    hop: null,
    boost: 0,
    rideT: 0,
    lastTone: -1,
    // the table: every post's height (h shown, real once built)
    posts: new Map(postXs.map((x) => [x, { built: (S.known ?? []).includes(x), h: 0 }])),
    results: null, // after a launch: what the world showed (the ghost, the flags' heights, the coins)
    person: null,
    level: null,
    gems: [],
    pre: null, // at the launch: his announcement waiting at the asked x, a pale double of Zéro
    cam: { z: 0, c: (G0.lo + G0.hi) / 2 },
    camT: { z: 0, c: (G0.lo + G0.hi) / 2, follow: false },
    lap: null, // between two goals: the coins of his readings, collected on a ride
    won: [], // the asks served in the goal (the coins of its lap)
  };
  postXs.forEach((x) => {
    const p = M.posts.get(x);
    if (p.built) p.h = G0.f(x);
  });
  let seq = 0;
  let typed = null; // the digits he types into the mark
  let off = null;
  let dead = false;
  let ride = null; // { to, resolve, pass(x0, x1) }
  const motion = ctx.motion;
  const beat = (ms) => ctx.wait(motion ? ms : Math.min(ms, 120));

  const ground = (d = M.dShow) => groundOf(S, d);
  const span = G0.hi - G0.lo;
  const visOf = (z) => span / (1 + (ZOOM - 1) * z);
  const clampC = (c, z) => Math.max(G0.lo + visOf(z) / 2, Math.min(G0.hi - visOf(z) / 2, c));
  /** The camera pulls back on the whole ground, or dives in and follows Zéro: one camera, it never cuts. */
  function camera(mode) {
    M.camT = mode === 'follow' ? { z: 1, c: M.zx, follow: true } : { z: 0, c: (G0.lo + G0.hi) / 2, follow: false };
    if (!motion) M.cam = { z: M.camT.z, c: clampC(M.camT.c, M.camT.z) };
  }
  const fNow = (x) => ground().f(x);
  const goal = () => M.goal;
  const kind = () => M.goal?.kind;
  /** Zéro's height where he stands (on a post when the ground is a table). */
  const zHeight = () => {
    if (posts) return M.posts.get(M.zx)?.h ?? 0;
    return fNow(M.zx);
  };

  // ───────────────────────── the handles ─────────────────────────
  const handles = () => {
    if (!goal()) return [];
    if (kind() === 'flags') return ['count', ...M.flags.map((_, i) => `f${i}`)];
    if (kind() === 'tune') return ['molette'];
    return ['mark'];
  };
  const flagStep = () => (posts ? null : X.step);
  /** A flag's possible places: every post, or the ground's grid. */
  const flagSpots = () => {
    if (posts) return postXs;
    const out = [];
    for (let v = G0.lo; v <= G0.hi + 1e-9; v = round(v + X.step)) out.push(round(v));
    return out;
  };

  /** Everything that depends on the handles, said again: the formula line, the lever. */
  function refresh() {
    const G = goal();
    if (!G) return;
    const it = M.item;
    // a place that is won keeps the line of its last launch: no question stays on top of its card
    if (M.done) {
      ctx.lever.set({ ready: false, label: 'Lancer', onPull: pull });
      bump();
      return;
    }
    if (G.kind === 'image') ctx.formula(readLine(name, it, { his: M.mark }));
    else if (G.kind === 'post') ctx.formula(readLine(name, it, { his: M.mark, calc: S.calc?.(it) }));
    else if (G.kind === 'flags') ctx.formula(levelLine(name, M.level, M.flags.length));
    else if (G.kind === 'tune') ctx.formula(readLine(name, M.zx, { real: fNow(M.zx) }));
    const ready = !M.running && !M.done && (G.kind !== 'flags' || M.flags.length > 0);
    ctx.lever.set({ ready, label: 'Lancer', onPull: pull });
    bump();
  }

  function setMark(v, quiet = false, keepTyped = false) {
    if (M.running || !['image', 'post'].includes(kind())) return;
    if (!keepTyped) typed = null;
    const n = snapTo(v, Y.lo, Y.hi, Y.step);
    if (same(n, M.mark)) return;
    M.mark = n;
    M.results = null;
    if (!quiet) ctx.sound('click', Math.round(((n - Y.lo) / (Y.hi - Y.lo)) * 14));
    refresh();
  }
  function setFlag(i, v, quiet = false) {
    if (M.running || kind() !== 'flags' || i < 0 || i >= M.flags.length) return;
    const spots = flagSpots();
    let n = posts
      ? spots.reduce((a, s) => (Math.abs(s - v) < Math.abs(a - v) ? s : a), spots[0])
      : snapTo(v, G0.lo, G0.hi, X.step);
    if (M.flags.some((f, j) => j !== i && same(f, n))) {
      // the place is taken: the next free one the same way
      const dir = n >= M.flags[i] ? 1 : -1;
      const free = spots.filter((s) => !M.flags.some((f, j) => j !== i && same(f, s)));
      const ahead = free.filter((s) => (dir > 0 ? s > M.flags[i] : s < M.flags[i]));
      if (!ahead.length) return;
      n = dir > 0 ? ahead[0] : ahead.at(-1);
    }
    if (same(n, M.flags[i])) return;
    M.flags = M.flags.map((f, j) => (j === i ? n : f));
    M.results = null;
    if (!quiet) ctx.sound('tick', Math.round(((n - G0.lo) / (G0.hi - G0.lo)) * 14));
    refresh();
  }
  /** A new flag: where he points, or the first free place after the last one. */
  function addFlag(at = null, quiet = false) {
    if (M.running || kind() !== 'flags') return -1;
    const spots = flagSpots().filter((s) => !M.flags.some((f) => same(f, s)));
    if (!spots.length || M.flags.length >= 6) return -1;
    let x;
    if (at != null) x = spots.reduce((a, s) => (Math.abs(s - at) < Math.abs(a - at) ? s : a), spots[0]);
    else {
      const last = M.flags.at(-1);
      const mid = (G0.lo + G0.hi) / 2;
      const from = last ?? mid;
      x = spots.find((s) => s >= from + (last == null ? 0 : 1 - 1e-9)) ?? spots.find((s) => s >= from) ?? spots.at(-1);
    }
    M.flags = [...M.flags, x];
    M.handle = M.flags.length; // the new flag is the chosen handle
    M.results = null;
    if (!quiet) ctx.sound('select', M.flags.length + 3);
    refresh();
    return M.flags.length - 1;
  }
  function dropFlag(i = M.flags.length - 1, quiet = false) {
    if (M.running || kind() !== 'flags' || !M.flags.length) return;
    M.flags = M.flags.filter((_, j) => j !== i);
    M.handle = Math.min(M.handle, M.flags.length);
    M.results = null;
    if (!quiet) ctx.sound('erase');
    refresh();
  }
  function setD(v, quiet = false) {
    if (M.running || !M0 || kind() !== 'tune') return;
    const n = snapTo(v, M0.lo, M0.hi, M0.step);
    if (same(n, M.d)) return;
    M.d = n;
    M.results = null;
    if (!motion) M.dShow = n;
    if (!quiet) ctx.sound('click', Math.round(((n - M0.lo) / (M0.hi - M0.lo)) * 14));
    refresh();
  }
  /** Digits typed into the mark: the typed number is kept as he types it (the pole may be marked every 10). */
  const typeDigit = (digit) => {
    const t = `${typed ?? ''}${digit}`;
    typed = Number(t) > Y.hi ? String(digit) : t;
    return Number(typed);
  };
  const typeBack = () => {
    typed = (typed ?? String(Math.round(M.mark))).slice(0, -1);
    return Number(typed || 0);
  };

  function onKey(key, { shift = false, digit } = {}) {
    if (M.running) {
      // → held while Zéro rides: he goes faster; released, the push dies by itself (the steering never sticks)
      if (key === 'right') {
        M.boost = 0.25;
        return true;
      }
      return false;
    }
    if (M.done || !goal()) return false;
    const H = handles();
    if (key === 'left' || key === 'right') {
      if (H.length < 2) return false;
      M.handle = (M.handle + (key === 'right' ? 1 : -1) + H.length) % H.length;
      ctx.sound('select', M.handle + 2);
      bump();
      return true;
    }
    const h = H[Math.min(M.handle, H.length - 1)] ?? H[0];
    const d = key === 'up' ? 1 : key === 'down' ? -1 : 0;
    if (h === 'mark') {
      if (d) {
        typed = null;
        setMark(M.mark + d * Y.step * (shift ? 5 : 1));
      } else if (key === 'digit') setMark(typeDigit(digit), false, true);
      else if (key === 'back') setMark(typeBack(), false, true);
      return Boolean(d) || key === 'digit' || key === 'back';
    }
    if (h === 'molette') {
      if (d) setD(M.d + d * M0.step);
      return Boolean(d);
    }
    if (h === 'count') {
      if (d > 0) addFlag();
      else if (d < 0) dropFlag();
      return Boolean(d);
    }
    const i = Number(h.slice(1));
    if (!d) return false;
    if (posts) {
      const k = postXs.findIndex((s) => same(s, M.flags[i]));
      setFlag(i, postXs[Math.max(0, Math.min(postXs.length - 1, k + d))]);
    } else setFlag(i, M.flags[i] + d * flagStep() * (shift ? 2 : 1));
    return true;
  }

  // ───────────────────────── the asks ─────────────────────────
  function newPerson() {
    seq += 1;
    M.person = { id: seq, fade: motion ? 0 : 1, leaving: false };
  }
  function ask(item) {
    const G = goal();
    typed = null;
    M.item = item;
    M.results = null;
    if (G.kind === 'flags') {
      M.level = item;
      M.flags = [];
      M.handle = 0;
    }
    M.zx = posts ? postXs[0] : G0.lo;
    M.pre = null;
    camera('whole');
    newPerson();
    M.person.ask = G.ask?.(item) ?? null;
    if (G.once) ctx.battery.set(1);
    refresh();
  }
  function enter(g) {
    const G = S.goals[g];
    M.g = g;
    M.goal = G;
    M.tries = 0;
    M.served = 0;
    M.used = [];
    M.won = [];
    M.handle = 0;
    if (!G.once) ctx.battery.set(G.battery);
    const first = G.kind === 'post' ? dealPost(G.items, []) : G.items[0];
    M.used.push(first);
    ask(first);
    if (G.intro) ctx.say(G.intro);
  }
  /** A post to build: the first of the list still empty. */
  const dealPost = (list, used) => list.find((x) => !M.posts.get(x)?.built && !used.some((u) => same(u, x))) ?? null;
  async function nextGoal() {
    await beat(700);
    if (dead) return;
    await lap();
    if (dead) return;
    if (M.g + 1 < S.goals.length) enter(M.g + 1);
    else {
      M.done = true;
      M.person = M.person ? { ...M.person, leaving: true } : null;
      M.pre = null;
      camera('whole');
      refresh();
      ctx.onDone({ miss: M.miss });
    }
  }
  /** After a launch of a goal that needs several asks: served, or a NEW ask (never the one he just missed). */
  async function afterAsk(ok, then = null) {
    const G = goal();
    if (ok) {
      M.served += 1;
      M.won.push(M.item);
      ctx.onServed({ gem: true });
      gem();
    } else M.miss += 1;
    await beat(ok ? 1400 : 2000);
    if (dead) return;
    M.person = { ...M.person, leaving: true, happy: ok };
    if (G.once) {
      if (ok) {
        await then?.();
        return nextGoal();
      }
      ctx.say(G.again ?? 'Il n’y a qu’un lancer par demande : voici une nouvelle demande.');
      const i = G.items.indexOf(M.item);
      const next =
        G.kind === 'post'
          ? (dealPost([...G.items.slice(i + 1), ...G.items.slice(0, i + 1)], []) ?? dealOnce(G.items, M.item))
          : dealOnce(G.items, M.item);
      await beat(500);
      return ask(next);
    }
    if (M.served >= G.need) return nextGoal();
    const list = [...G.items, ...(G.spare ?? [])];
    const next = G.kind === 'post' ? dealPost(list, M.used) : dealNext(list, M.used);
    if (next == null) return nextGoal();
    M.used.push(next);
    await beat(400);
    ctx.say(NEXT[G.kind]);
    return ask(next);
  }
  const gem = () => {
    M.gems.push({ id: Math.random(), t: 1.2 });
    bump();
  };
  /** The coins of a won goal: one at each height he read, on the ground he rides (never before: nothing is told). */
  function coinsOf(G) {
    const at = (x) => ({ x, y: posts ? (M.posts.get(x)?.h ?? 0) : fNow(x) });
    if (G.kind === 'flags') return M.won.flatMap((y) => hitsOf(S, y, M.d).map((x) => ({ x, y })));
    if (G.kind === 'tune') return M.won.slice(-1).map((it) => at(it.x));
    return M.won.map(at);
  }
  /** Between two goals, a short arcade ride: Zéro rides the whole ground and collects the coins (→ pushes him). */
  async function lap() {
    const G = goal();
    const coins = coinsOf(G)
      .filter((c, i, all) => all.findIndex((o) => same(o.x, c.x)) === i)
      .sort((a, b) => a.x - b.x)
      .map((c) => ({ ...c, got: false, t: 0 }));
    if (!motion || !coins.length) return;
    M.lap = coins;
    M.person = M.person ? { ...M.person, leaving: true } : null;
    M.results = null;
    M.pre = null;
    M.zx = posts ? postXs[0] : G0.lo;
    camera('follow');
    ctx.say(`Tour d’honneur : Zéro ramasse les pièces de tes lectures. Tiens *→* pour foncer.`);
    const take = (x) =>
      coins.forEach((c, i) => {
        if (!c.got && same(c.x, x)) {
          c.got = true;
          ctx.sound('found', 2 + i, 4);
        }
      });
    if (posts) await hopAlong(postXs, take);
    else
      await rideTo(G0.hi, (x0, x1) =>
        coins.filter((c) => !c.got && c.x >= x0 - 1e-9 && c.x <= x1 + 1e-9).forEach((c) => take(c.x)),
      );
    await beat(500);
    M.lap = null;
  }

  // ───────────────────────── Zéro on the ground ─────────────────────────
  /** Zéro rides from where he is to x (forward); `pass(x0, x1)` is told every stretch he covers. */
  function rideTo(to, pass = null) {
    return new Promise((resolve) => {
      if (!motion) {
        pass?.(M.zx, to);
        M.zx = to;
        bump();
        resolve();
        return;
      }
      ride = { to, resolve, pass };
      M.riding = true;
    });
  }
  /** Zéro hops from post to post (a table: nothing between two posts). */
  async function hopAlong(xs, onLand = null) {
    for (const x of xs) {
      if (dead) return;
      if (same(x, M.zx)) {
        onLand?.(x);
        continue;
      }
      const from = { x: M.zx, h: zHeight() };
      ctx.sound('hop', Math.round(((M.posts.get(x)?.h ?? 0) / (Y.hi - Y.lo)) * 10));
      if (motion) {
        await new Promise((resolve) => {
          M.hop = { from, to: x, t: 0, dur: M.boost > 0 ? 0.16 : 0.3, resolve };
        });
      }
      M.zx = x;
      M.hop = null;
      bump();
      onLand?.(x);
    }
  }
  /** A post rises (or sinks) to h. */
  function raise(x, h) {
    return new Promise((resolve) => {
      const p = M.posts.get(x);
      p.target = h;
      p.done = resolve;
      if (!motion) {
        p.h = h;
        p.target = null;
        p.done = null;
        bump();
        resolve();
      }
    });
  }
  function frame(dt) {
    let moved = false;
    if (M.boost > 0) M.boost = Math.max(0, M.boost - dt);
    const speed = ((G0.hi - G0.lo) / LAP) * (M.boost > 0 ? BOOST : 1);
    if (ride) {
      const x0 = M.zx;
      const x1 = Math.min(ride.to, x0 + speed * dt);
      M.zx = x1;
      M.rideT += dt;
      ride.pass?.(x0, x1);
      const h = fNow(x1);
      const tone = Math.round(((h - Y.lo) / (Y.hi - Y.lo)) * 14);
      if (tone !== M.lastTone) {
        M.lastTone = tone;
        ctx.sound('tick', tone);
      }
      moved = true;
      if (x1 >= ride.to - 1e-9) {
        M.zx = ride.to;
        const r = ride.resolve;
        ride = null;
        M.riding = false;
        r();
      }
    }
    if (M.hop) {
      M.hop.t += dt;
      moved = true;
      if (M.hop.t >= M.hop.dur) M.hop.resolve();
    }
    for (const [, p] of M.posts) {
      if (p.target == null) continue;
      const step = (Y.hi - Y.lo) * 1.4 * dt;
      p.h += Math.max(-step, Math.min(step, p.target - p.h));
      moved = true;
      if (Math.abs(p.h - p.target) < 1e-6) {
        p.h = p.target;
        p.target = null;
        const r = p.done;
        p.done = null;
        r?.();
      }
    }
    if (M0 && !same(M.dShow, M.d)) {
      const step = (M0.hi - M0.lo) * 0.9 * dt;
      M.dShow = round(M.dShow + Math.max(-step, Math.min(step, M.d - M.dShow)));
      if (Math.abs(M.dShow - M.d) < 1e-3) M.dShow = M.d;
      moved = true;
      if (kind() === 'tune') ctx.formula(readLine(name, M.zx, { real: fNow(M.zx) }));
    }
    if (M.person) {
      if (M.person.leaving) {
        M.person.fade = Math.max(0, M.person.fade - dt * 2.4);
        moved = true;
      } else if (M.person.fade < 1) {
        M.person.fade = Math.min(1, M.person.fade + dt * 3);
        moved = true;
      }
    }
    if (M.gems.length) {
      M.gems = M.gems.filter((gm) => (gm.t -= dt) > 0);
      moved = true;
    }
    // the camera: it zooms and travels, following Zéro when it dives in
    const T = M.camT;
    const tz = T.z;
    const tc = clampC(T.follow ? M.zx + visOf(1) * 0.18 : T.c, tz);
    const cam = M.cam;
    if (Math.abs(cam.z - tz) > 1e-4 || Math.abs(cam.c - tc) > 1e-4) {
      const z = cam.z + Math.max(-dt * 1.6, Math.min(dt * 1.6, tz - cam.z));
      const c = cam.c + (tc - cam.c) * Math.min(1, dt * (T.follow ? 7 : 4));
      M.cam = { z: Math.abs(z - tz) < 1e-3 ? tz : z, c: Math.abs(c - tc) < 1e-3 ? tc : clampC(c, z) };
      moved = true;
    }
    if (M.lap?.some((c) => c.got && c.t < 1)) {
      M.lap.forEach((c) => {
        if (c.got) c.t = Math.min(1, c.t + dt * 2.2);
      });
      moved = true;
    }
    if (M.results?.coins?.some((c) => c.t < 1)) {
      M.results.coins.forEach((c) => {
        c.t = Math.min(1, c.t + dt * 3);
      });
      moved = true;
    }
    if (moved) bump();
  }

  // ───────────────────────── a launch ─────────────────────────
  async function pull() {
    if (M.running || M.done || !goal()) return;
    if (kind() === 'flags' && !M.flags.length) return;
    M.running = true;
    M.results = null;
    refresh();
    await ctx.battery.spend();
    camera('follow');
    try {
      await RUNS[kind()]();
    } finally {
      M.running = false;
      if (!dead) refresh();
    }
  }
  const evidence = (values, ok) => {
    const G = goal();
    if (!G.once || !G.evidence) return;
    const first = M.tries === 0;
    M.tries += 1;
    ctx.evidence({ id: `once${M.g}`, build: G.evidence(M.item), values, ok, first });
  };
  const RUNS = {
    async image() {
      const x = M.item;
      const his = M.mark;
      M.zx = posts ? postXs[0] : G0.lo;
      M.lastTone = -1;
      M.pre = { x, his };
      // a table is read on its posts: Zéro hops along them up to the one asked (nothing between two posts)
      if (posts) await hopAlong(postXs.filter((p) => p <= x + 1e-9 && M.posts.get(p).built));
      else await rideTo(x);
      if (dead) return;
      const real = posts ? M.posts.get(x).h : fNow(x);
      const out = ctx.ghost([his], [real]);
      M.results = { ghost: { x, his, real, same: out.same } };
      ctx.sound('pencil');
      ctx.record({ name, x, y: real });
      ctx.formula(readLine(name, x, { real }));
      if (!out.same) await beat(700); // where his mark and Zéro part: a beat, both seen
      ctx.sound(out.same ? 'fit' : 'rest');
      ctx.say(imageWords(C, x, his, real), out.same ? 'happy' : '');
      evidence([his], out.same);
      await afterAsk(out.same);
    },
    async post() {
      const x = M.item;
      const his = M.mark;
      const real = G0.f(x);
      M.pre = { x, his };
      // Zéro hops along the posts that stand, up to the one asked; it rises under him to what the calculation gives
      M.zx = postXs[0];
      const path = postXs.filter((p) => p <= x && (M.posts.get(p).built || same(p, x)));
      await hopAlong(path.filter((p) => !same(p, x)));
      if (dead) return;
      ctx.sound('pair', Math.round((real / (Y.hi - Y.lo)) * 14));
      await raise(x, real);
      M.posts.get(x).built = true;
      await hopAlong([x]);
      if (dead) return;
      const out = ctx.ghost([his], [real]);
      M.results = { ghost: { x, his, real, same: out.same } };
      ctx.sound('pencil');
      ctx.record({ name, x, y: real });
      ctx.formula(readLine(name, x, { real, calc: S.calc?.(x) }));
      if (!out.same) await beat(700);
      ctx.sound(out.same ? 'fit' : 'rest');
      ctx.say(postWords(C, x, his, real), out.same ? 'happy' : '');
      evidence([his], out.same);
      await afterAsk(out.same, raiseTheRest);
    },
    async flags() {
      const y = M.level;
      const flags = [...M.flags];
      const judged = judgeFlags(S, y, flags, M.d);
      const marks = [];
      const coins = [];
      M.results = { flags: marks, coins };
      const land = (x) => {
        if (!flags.some((f) => same(f, x))) return;
        const h = posts ? M.posts.get(x).h : fNow(x);
        const on = same(h, y);
        marks.push({ x, on, h: Math.round(h * 100) / 100 });
        if (on) {
          coins.push({ x, y, t: motion ? 0 : 1 });
          ctx.sound('found', 2, 4);
        } else ctx.sound('miss');
        bump();
      };
      M.lastTone = -1;
      if (posts) {
        M.zx = postXs[0];
        await hopAlong(postXs, land);
      } else {
        M.zx = G0.lo;
        const passed = new Set();
        await rideTo(G0.hi, (x0, x1) =>
          flags
            .filter((f) => !passed.has(f) && f >= x0 - 1e-9 && f <= x1 + 1e-9)
            .sort((a, b) => a - b)
            .forEach((f) => {
              passed.add(f);
              land(f);
            }),
        );
      }
      if (dead) return;
      judged.on.forEach((x) => ctx.record({ name, x, y }));
      if (!judged.served) await beat(600);
      ctx.sound(judged.served ? 'fit' : 'rest');
      ctx.say(flagWords(C, y, judged, posts), judged.served ? 'happy' : '');
      ctx.formula(levelLine(name, y));
      evidence(
        [...flags].sort((a, b) => a - b),
        judged.served,
      );
      await afterAsk(judged.served);
    },
    async tune() {
      const { x, y } = M.item;
      M.zx = G0.lo;
      M.lastTone = -1;
      M.pre = { x, his: y, thermo: true };
      await rideTo(x);
      if (dead) return;
      const real = ground(M.d).f(x);
      const out = ctx.ghost([y], [real]);
      M.results = { ghost: { x, his: y, real, same: out.same, thermo: true } };
      ctx.sound('pencil');
      ctx.lived?.({ x, y: round(real) });
      ctx.formula(readLine(name, x, { real }));
      if (!out.same) await beat(700);
      ctx.sound(out.same ? 'fit' : 'rest');
      ctx.say(tuneWords(C, M.item, real, goal().who), out.same ? 'happy' : '');
      evidence([Math.round(real)], out.same);
      await afterAsk(out.same);
    },
  };
  /** The key of the table is won: the rest of the table is computed by the world, post after post. */
  async function raiseTheRest() {
    for (const x of postXs) {
      const p = M.posts.get(x);
      if (p.built) continue;
      p.built = true;
      ctx.sound('pair', Math.round((G0.f(x) / (Y.hi - Y.lo)) * 14));
      ctx.record({ name, x, y: G0.f(x) });
      await raise(x, G0.f(x));
      if (dead) return;
    }
  }

  // ───────────────────────── « Démo ▸ »: the current goal, played with the same gestures ─────────────────────────
  async function solve() {
    if (M.running || M.done || !goal()) return;
    const G = goal();
    if (G.kind === 'image' || G.kind === 'post') setMark(G0.f(M.item), true);
    else if (G.kind === 'tune') {
      setD(round(M.item.y - G0.base(M.item.x)), true);
      M.dShow = M.d;
    } else {
      while (M.flags.length) dropFlag(0, true);
      hitsOf(S, M.level, M.d).forEach((x) => {
        const i = addFlag(x, true);
        if (i >= 0) setFlag(i, x, true);
      });
    }
    await pull();
  }

  return {
    M,
    S,
    C,
    X,
    Y,
    G0,
    posts,
    postXs,
    name,
    ground,
    zHeight,
    visOf,
    clampC,
    handles,
    flagSpots,
    setMark,
    setFlag,
    addFlag,
    dropFlag,
    setD,
    onKey,
    pull,
    solve,
    focus(h) {
      const i = handles().indexOf(h);
      if (i >= 0 && i !== M.handle) {
        M.handle = i;
        bump();
      }
    },
    start() {
      // a ground the molette changes is no single function: its readings are not written in the instruments
      if (!M0) ctx.machine?.(name, [], { unitX: C.xUnit, unitY: C.yUnit });
      off = ctx.frame(frame);
      enter(0);
    },
    stop() {
      dead = true;
      off?.();
    },
    state: () => ({
      // the rulers, for a walk that points at a value
      rulers: { lo: G0.lo, hi: G0.hi, ylo: Y.lo, yhi: Y.hi, ystep: Y.step },
      goal: M.g,
      kind: kind(),
      once: Boolean(goal()?.once),
      running: M.running,
      settled:
        !M.running &&
        !ride &&
        !M.hop &&
        (M.person ? (M.person.leaving ? M.person.fade <= 0 : M.person.fade >= 1) : true) &&
        same(M.dShow, M.d) &&
        !M.lap &&
        Math.abs(M.cam.z - M.camT.z) < 1e-3,
      cam: { ...M.cam },
      lap: M.lap ? M.lap.map((c) => ({ x: c.x, y: c.y, got: c.got })) : null,
      done: M.done,
      item: M.item,
      mark: M.mark,
      level: M.level,
      flags: [...M.flags],
      d: M.d,
      zx: round(M.zx),
      zy: round(zHeight()),
      handle: handles()[Math.min(M.handle, handles().length - 1)] ?? null,
      handles: handles(),
      posts: postXs.map((x) => (M.posts.get(x).built ? round(M.posts.get(x).h) : null)),
      results: M.results
        ? {
            ghost: M.results.ghost ? { ...M.results.ghost } : null,
            flags: (M.results.flags ?? []).map((f) => ({ ...f })),
          }
        : null,
      served: M.served,
      miss: M.miss,
      tries: M.tries,
    }),
  };
}
