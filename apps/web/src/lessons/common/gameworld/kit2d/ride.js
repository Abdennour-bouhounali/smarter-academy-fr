/**
 * THE RIDE BETWEEN STAGES and THE STAGE-START ANIMATION — one game for every 2D world (owner, 2026-12-08: « use the
 * same game of the road between stages used on the prototype same one , with the animation that appears when starting
 * a new stage »). Moved whole from Ligne Express's engine (round 6, 2026-12-07; GAME_WORLD.md « The game feel ») — the
 * same physics, the same designed roads (`tracks.js`), the same scoring and the same arrival:
 *
 *   createRoad(o)        the world that rides: three lanes, ↑ ↓ to change lane, → ← the speed (never under the ride's
 *                        own pace), the speed dial and its km/h, the sparks behind him when he rides faster. `step(dt)`
 *                        moves it; the WORLD draws its decor and its rider from `road.world` (`o.draw`).
 *   createFx(o)          the effects: a burst of sparks and a word, a pickup flying to the counter, dust, a shake, and
 *                        THE IRIS — the picture closes on where he is, the scene changes behind it, it opens again.
 *   rideScene(K, toId, then)   a ride: the formations of the road come (bolts, parcels, cones to jump, ramps for a
 *                        flip, cars, grignoteurs to stomp, boost pads), each pickup fills the TURBO meter (a bump costs
 *                        nothing: it only slows him) — PURE PLAY, nothing to solve (owner, 2026-12-08: « remove the
 *                        questions from the fun game between the stages ») —, and at the end THE STAGE STARTS: the arrival
 *                        sign comes in from the right with « ⚡ got / worth · sans accroc ! », he brakes in front of the
 *                        stop's landmark, and the iris opens on the new stage.
 *   stageStart(o, target, then)   the same arrival sign and iris for a stage no ride leads to (the check-up).
 *   speedHtml / streaksHtml / irisHtml   the markup of these pieces, prefix-aware (`data-<P>-…`, `<P>-…`).
 *
 * The styles are `rideCss.js` (written once for any prefix); the world it rides through is `city2d.js` — Ligne Express's
 * evening city and Zéro on his cargo bike, the same in every 2D lesson (owner, 2026-12-08: « exactly like the prototype
 * only the questions differ »).
 */
import { worthOf, fill as fillTurbo, TURBO_NEED, TURBO_TIME } from './tracks';
import { injectRideCss } from './rideCss';
import { fr } from './num';

/** The three lanes of the road (the y of his wheels or his feet), where he rides across, the jump, the gravity. */
export const LANES = [548, 628, 708];
export const ZX = 300;
export const BOOSTS = [1, 1.5, 2, 2.5, 3];
export const JUMP = 1000;
export const GRAVITY = 2600;
/** A ride's length (owner, 2026-12-06: « double and a bit » the first rides): ~23 s at its own pace. */
export const RIDE_LEN = 7000;

export { injectRideCss };

/** The speed he sets and the turbo meter under it (bottom right of the road). */
export const speedHtml = (P) => `<div class="${P}-speed" data-${P}-speed>
        <button class="${P}-speed__btn" data-${P}-slower title="Ralentir (←)">◀</button>
        <div class="${P}-speed__dial"><svg viewBox="0 0 100 60" aria-hidden="true"><path d="M10 54 A40 40 0 0 1 90 54" class="${P}-speed__arc"/><path d="M10 54 A40 40 0 0 1 90 54" class="${P}-speed__fill" data-${P}-arc pathLength="100"/></svg>
          <b data-${P}-kmh>0</b><small>km/h</small><i data-${P}-boost>×1</i></div>
        <button class="${P}-speed__btn" data-${P}-faster title="Accélérer (→)">▶</button>
        <div class="${P}-turbo" data-${P}-turbo title="Chaque ⚡ remplit la jauge : pleine, c’est le turbo"><b>TURBO</b><span><i data-${P}-turbo-fill></i></span></div>
      </div>`;
/** The speed streaks over the road. */
export const streaksHtml = (P) =>
  `<div class="${P}-streaks" data-${P}-streaks>${Array.from({ length: 14 }, (_, i) => `<i style="top:${490 + ((i * 53) % 240)}px;animation-delay:${((i * 0.13) % 0.9).toFixed(2)}s"></i>`).join('')}</div>`;
/** The iris between two scenes. */
export const irisHtml = (P) => `<div class="${P}-iris" data-${P}-iris></div>`;

/**
 * THE WORLD THAT RIDES. o = { P, $, frame, sfx, shake, rand, later, trail (the svg group of the sparks), lanes()
 * (the scene has lanes), onBoost(), draw(world, dt, bobY, tilt) }. `world`: x (where he is across the road), laneY,
 * jumpY (how high off the ground), roll (his own wheels when the world stands still), sq (squash), spin (a flip),
 * wheelie / pose, turbo, speed / target / scroll.
 */
export function createRoad(o) {
  const { P, $, frame, sfx, rand, later } = o;
  const world = {
    scroll: 0,
    speed: 0,
    target: 0,
    lane: 1,
    laneY: LANES[1],
    bob: 0,
    wheel: 0,
    lean: 0,
    boost: 0,
    x: ZX,
    jumpY: 0,
    roll: 0,
    sq: 0,
    spin: 0,
    wheelie: 0,
    pose: 0,
    turbo: false,
  };
  const boost = () => BOOSTS[world.boost];
  const paceOf = () => 300 * boost() * (world.turbo ? 1.5 : 1);
  const setLane = (i) => {
    const n = Math.max(0, Math.min(2, i));
    if (n !== world.lane) sfx.lane();
    world.lane = n;
  };
  const paintSpeed = () => {
    $(`[data-${P}-boost]`).textContent = `×${fr(boost(), 1)}`;
    frame.dataset[`${P}Gear`] = String(world.boost);
  };
  /** → one step faster, ← one step slower — never under the run's own pace (owner, 2026-12-06). */
  const setBoost = (i) => {
    const n = Math.max(0, Math.min(BOOSTS.length - 1, i));
    if (n === world.boost) {
      o.shake($(`[data-${P}-speed]`));
      return;
    }
    (n > world.boost ? sfx.up : sfx.down)();
    world.boost = n;
    paintSpeed();
    o.onBoost?.();
  };
  $(`[data-${P}-faster]`).onclick = (e) => {
    e.stopPropagation();
    setBoost(world.boost + 1);
  };
  $(`[data-${P}-slower]`).onclick = (e) => {
    e.stopPropagation();
    setBoost(world.boost - 1);
  };
  const laneKeys = (e) => {
    if (['ArrowUp', 'z', 'w', 'Z', 'W'].includes(e.key)) {
      setLane(world.lane - 1);
      e.preventDefault();
    } else if (['ArrowDown', 's', 'S'].includes(e.key)) {
      setLane(world.lane + 1);
      e.preventDefault();
    } else if (['ArrowRight', 'd', 'D'].includes(e.key)) {
      setBoost(world.boost + 1);
      e.preventDefault();
    } else if (['ArrowLeft', 'q', 'Q', 'a', 'A'].includes(e.key)) {
      setBoost(world.boost - 1);
      e.preventDefault();
    }
  };
  /** A click on the road (y in the frame's units, under the kerb): the lane nearest to it, or null. */
  const laneAt = (y) => {
    if (y < 482) return null;
    let best = 0;
    LANES.forEach((ly, i) => {
      if (Math.abs(ly - 30 - y) < Math.abs(LANES[best] - 30 - y)) best = i;
    });
    return best;
  };
  let trailT = 0;
  const arc = $(`[data-${P}-arc]`);
  const kmh = $(`[data-${P}-kmh]`);
  const step = (dt) => {
    world.speed += (world.target - world.speed) * Math.min(1, dt * 3);
    world.scroll += world.speed * dt;
    const before = world.laneY;
    world.laneY += (LANES[world.lane] - world.laneY) * Math.min(1, dt * 12);
    world.lean += ((world.laneY - before) * 1.6 - world.lean) * Math.min(1, dt * 10);
    world.bob += dt * (4 + world.speed / 60);
    world.wheel = (world.wheel + (world.speed + world.roll) * dt * 2.4) % 360;
    const bobY =
      world.jumpY > 0 ? 0 : world.speed > 10 ? Math.sin(world.bob * 2) * 1.6 : Math.sin(world.bob * 0.9) * 1.2;
    world.sq += (0 - world.sq) * Math.min(1, dt * 9);
    world.wheelie += (world.pose - world.wheelie) * Math.min(1, dt * 5);
    const tilt = Math.max(-8, Math.min(8, world.lean)) + world.spin;
    o.draw?.(world, dt, bobY, tilt);
    const k = Math.round(world.speed / 9);
    kmh.textContent = String(k);
    arc.style.strokeDasharray = `${Math.min(100, k * 0.9).toFixed(1)} 100`;
    // sparks behind him when he rides faster than the run's pace
    trailT -= dt;
    if ((world.boost > 0 || world.turbo) && world.speed > 150 && trailT <= 0 && o.lanes()) {
      trailT = world.turbo ? 0.02 : 0.04;
      const sp = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
      sp.setAttribute('cx', String(ZX - 54 + rand() * 10));
      sp.setAttribute('cy', String(world.laneY - world.jumpY - 4 - rand() * 16));
      sp.setAttribute('r', String(2 + rand() * 3 + world.boost * 0.4 + (world.turbo ? 3 : 0)));
      sp.setAttribute('class', `${P}-trail`);
      if (world.turbo) sp.style.fill = ['#e86fa3', '#f2b84b', '#19a3a8', '#3b6cf6', '#7a6ff0'][Math.floor(rand() * 5)];
      o.trail.appendChild(sp);
      later(() => sp.remove(), 520);
    }
  };
  return { world, boost, paceOf, setLane, setBoost, paintSpeed, laneKeys, laneAt, step };
}

/**
 * THE EFFECTS. o = { P, $, frame, rand, later, el, local, trail (svg group for the dust), counter() (the node a pickup
 * flies to) }.
 */
export function createFx(o) {
  const { P, $, frame, rand, later, el, local } = o;
  const burst = (x, y, word = '', good = true) => {
    const fx = $(`[data-${P}-fx]`);
    const n = good ? 22 : 8;
    for (let i = 0; i < n; i += 1) {
      const p = document.createElement('i');
      const ang = (i / n) * Math.PI * 2 + rand() * 0.4;
      const dist = 60 + rand() * 80;
      p.className = `${P}-spark ${good ? '' : 'is-bad'}`;
      p.style.left = `${x}px`;
      p.style.top = `${y}px`;
      p.style.setProperty('--dx', `${Math.cos(ang) * dist}px`);
      p.style.setProperty('--dy', `${Math.sin(ang) * dist}px`);
      p.style.background = good ? ['#3b6cf6', '#19a3a8', '#f2b84b', '#e86fa3', '#7a6ff0'][i % 5] : '#e0607e';
      fx.appendChild(p);
      later(() => p.remove(), 900);
    }
    if (word) {
      const w = el(`<b class="${P}-word ${good ? '' : 'is-bad'}" style="left:${x}px;top:${y}px">${word}</b>`);
      fx.appendChild(w);
      later(() => w.remove(), 1200);
    }
  };
  /** A burst at the middle of a node. */
  const burstAt = (node, word = '', good = true) => {
    const r = node.getBoundingClientRect();
    const [x, y] = local({ clientX: r.left + r.width / 2, clientY: r.top + r.height / 2 });
    burst(x, y, word, good);
  };
  const shake = (node = frame) => {
    if (!node) return;
    node.classList.remove(`${P}-shake`);
    void node.offsetWidth;
    node.classList.add(`${P}-shake`);
  };
  /** A pickup flies from where he caught it to the counter of the top bar. */
  const fly = (x, y, icon = '⚡', at = null) => {
    const to = o.counter().getBoundingClientRect();
    const [tx, ty] = at ?? local({ clientX: to.left + to.width / 2, clientY: to.top + to.height / 2 });
    const n = el(
      `<i class="${P}-fly" style="left:${x.toFixed(0)}px;top:${y.toFixed(0)}px;--tx:${(tx - x).toFixed(0)}px;--ty:${(ty - y).toFixed(0)}px">${icon}</i>`,
    );
    $(`[data-${P}-fx]`).appendChild(n);
    later(() => n.remove(), 620);
  };
  /** Dust under him (a landing, a hard brake). */
  const puff = (x, y, n = 5) => {
    for (let i = 0; i < n; i += 1) {
      const c = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
      c.setAttribute('cx', String(x - 40 + rand() * 90));
      c.setAttribute('cy', String(y - rand() * 8));
      c.setAttribute('r', String(4 + rand() * 6));
      c.setAttribute('class', `${P}-dust`);
      c.style.setProperty('--dx', `${(rand() * 2 - 1) * 46}px`);
      o.trail.appendChild(c);
      later(() => c.remove(), 520);
    }
  };
  /**
   * FROM THE ROAD INTO A STAGE, AND BACK: the picture closes like an iris on where he is, `mid` changes the scene behind
   * it, and it opens again (owner, 2026-12-02: a learning game is a journey — smooth transitions, never a cut).
   */
  const irisBox = $(`[data-${P}-iris]`);
  const iris = (x, y, mid) => {
    irisBox.style.setProperty('--ix', `${Math.round(x)}px`);
    irisBox.style.setProperty('--iy', `${Math.round(y)}px`);
    irisBox.classList.remove('is-open');
    irisBox.classList.add('is-on', 'is-close');
    later(() => {
      mid();
      irisBox.classList.remove('is-close');
      irisBox.classList.add('is-open');
      later(() => irisBox.classList.remove('is-on', 'is-open'), 560);
    }, 440);
  };
  return { burst, burstAt, shake, fly, puff, iris };
}

/**
 * A RIDE to `toId`, then `then()` behind the iris. K = { P, road (createRoad), fx (createFx), rand, stage, frame,
 * items, front (svg groups of the road's things, behind and in front of him), el, later, ask, sfx, track(len, stops)
 * → the things, thingArt(kind) → svg, gain(n) (bolts won), cheer(mood),
 * badge(id), rider (the node a bump shakes), route(id), target { icon, name }, from { icon }, vehicle (the trip bar's
 * icon), hint (the ask line's small text), land { set(id, x), x(), has() }, FW() }.
 */
export function rideScene(K, toId, then) {
  const { P, road, fx, stage, frame, items, front, el, later, ask, sfx } = K;
  const { world } = road;
  const HX = ZX + 10;
  const LEN = RIDE_LEN;
  // PURE PLAY (owner, 2026-12-08: « remove the questions from the fun game between the stages »): nothing to solve
  const plan = K.track(LEN, []);
  const worth = worthOf(plan);
  const target = K.target;
  const things = [];
  let nextK = 0;
  let t = 0;
  let dist = 0;
  let sign = null;
  let got = 0;
  let bumps = 0;
  let ended = false;
  let braking = false;
  let arrived = false;
  let vy = 0;
  let flip = 0;
  let streak = 0;
  let streakT = 0;
  let meter = 0;
  let turboT = 0;
  let safe = 0;
  const grounded = () => world.jumpY <= 0 && vy <= 0;
  const paintTurbo = () => {
    const f = frame.querySelector(`[data-${P}-turbo-fill]`);
    f.style.width = `${Math.round((turboT > 0 ? turboT / TURBO_TIME : meter / TURBO_NEED) * 100)}%`;
  };
  const jump = (power = JUMP) => {
    if (!grounded() || ended) return;
    vy = power;
    world.sq = -0.2;
    sfx.jump();
  };
  const take = (th) => {
    th.done = true;
    th.g.classList.add('is-taken');
    const n = th.kind === 'parcel' ? 3 : 1;
    streak = streakT > 0 ? streak + 1 : 0;
    streakT = 0.75;
    sfx.bolt(streak);
    got += n;
    K.gain(n);
    fx.fly(th.x, th.y, th.kind === 'parcel' ? '📦' : '⚡');
    if (th.kind === 'parcel') fx.burst(th.x, th.y - 30, '+3 📦');
    if (turboT > 0) return;
    const f = fillTurbo(meter, th.kind);
    meter = f.meter;
    if (f.fire) {
      turboT = TURBO_TIME;
      world.turbo = true;
      world.pose = 14;
      frame.classList.add('is-turbo');
      sfx.turbo();
      fx.burst(ZX + 90, world.laneY - 150, 'TURBO ! 🚀');
      K.badge('turbo');
      if (!braking) world.target = road.paceOf();
    }
    paintTurbo();
  };
  const bump = (th) => {
    th.hit = true;
    if (turboT > 0 || safe > 0) return;
    // a bump costs nothing (decision 6): it only slows him down
    bumps += 1;
    safe = 0.9;
    streak = 0;
    sfx.bump();
    fx.shake(K.rider);
    K.cheer('bad');
    th.g.classList.add('is-hit');
    if (world.boost > 0) road.setBoost(world.boost - 1);
  };
  /** A thing of the plan comes on the road. */
  const put = (p) => {
    const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    g.innerHTML = K.thingArt(p.kind);
    g.dataset[`${P}Thing`] = p.kind;
    if (p.air) g.classList.add('is-air');
    items.appendChild(g);
    things.push({ ...p, g, own: 0, x: K.FW() + 200, y: 0, done: false, hit: false, front: false });
  };
  return {
    id: 'ride',
    to: toId,
    place: toId,
    lanes: true,
    // a test's handle: what the ride holds and what he did with it (`e2e/ligne-express.mjs`, `e2e/science-stand.mjs`)
    stats: () => ({
      worth,
      got,
      bumps,
      meter,
      turbo: turboT > 0,
      things: things.length,
      planned: plan.length,
      dist,
      jumpY: world.jumpY,
    }),
    enter() {
      K.route(toId);
      world.target = road.paceOf();
      ask(`Direction : ${target.icon} ${target.name}`, K.hint);
      const bar = el(
        `<div class="${P}-trip" data-${P}-trip><span>${K.from?.icon ?? '🏁'}</span><div class="${P}-trip__bar"><i data-${P}-trip-fill></i><b data-${P}-trip-dot>${K.vehicle}</b></div><span>${target.icon}</span></div>`,
      );
      stage.appendChild(bar);
      // the place he leaves stays behind him on the pavement
      K.land.set(K.fromId, 210);
      paintTurbo();
      sfx.bell(); // a ride starts
    },
    onBoost() {
      if (!braking) world.target = road.paceOf();
    },
    update(dt) {
      if (ended) return;
      t += dt;
      dist += world.speed * dt;
      const p = Math.min(1, dist / LEN);
      const fillBar = stage.querySelector(`[data-${P}-trip-fill]`);
      if (fillBar) {
        fillBar.style.width = `${(p * 100).toFixed(1)}%`;
        stage.querySelector(`[data-${P}-trip-dot]`).style.left = `${(p * 100).toFixed(1)}%`;
      }
      // his jump
      if (world.jumpY > 0 || vy > 0) {
        vy -= GRAVITY * dt;
        world.jumpY = Math.max(0, world.jumpY + vy * dt);
        if (flip) world.spin += flip * dt;
        if (world.jumpY <= 0) {
          vy = 0;
          world.sq = 0.26;
          fx.puff(world.x, world.laneY);
          sfx.tap();
          if (flip) {
            flip = 0;
            world.spin = 0;
            got += 3;
            K.gain(3);
            fx.burst(world.x + 30, world.laneY - 130, '+3 ⚡ FIGURE !');
            K.cheer('good');
            K.badge('figure');
          }
        }
      }
      safe = Math.max(0, safe - dt);
      streakT = Math.max(0, streakT - dt);
      if (turboT > 0) {
        turboT -= dt;
        paintTurbo();
        if (turboT <= 0) {
          turboT = 0;
          world.turbo = false;
          world.pose = 0;
          frame.classList.remove('is-turbo');
          if (!braking) world.target = road.paceOf();
          paintTurbo();
        }
      }
      // the plan comes on the road as he rides
      while (nextK < plan.length && plan[nextK].at - dist < K.FW() - HX + 140) {
        put(plan[nextK]);
        nextK += 1;
      }
      const heroY = world.laneY - world.jumpY - 50;
      things.forEach((th) => {
        // a car rides the same way, slower than him; a grignoteur rolls towards him
        if (th.kind === 'car' || th.kind === 'van') th.own += 105 * dt;
        else if (th.kind === 'bot' && !th.done) th.own -= 80 * dt;
        let x = HX + th.at + th.own - dist;
        let y = LANES[th.lane] - (th.air ?? (th.kind === 'bolt' || th.kind === 'parcel' ? 34 : 0));
        const pick = th.kind === 'bolt' || th.kind === 'parcel';
        // the turbo's magnet: what he can pick flies to him
        if (pick && !th.done && turboT > 0 && x - HX < 330 && x - HX > -60)
          th.pull = Math.min(1, (th.pull ?? 0) + dt * 4);
        if (th.pull) {
          x += (HX - x) * th.pull * 0.6;
          y += (heroY - y) * th.pull;
        }
        th.x = x;
        th.y = y;
        if (th.kind === 'bot' && !th.done)
          th.g
            .querySelector(`.${P}-foe__body`)
            ?.setAttribute('transform', `rotate(${((-(th.at + th.own) * 0.6) % 360).toFixed(1)} 0 -26)`);
        th.g.setAttribute(
          'transform',
          `translate(${x.toFixed(1)} ${y.toFixed(1)})${th.squash ? ' scale(1.3 .35)' : ''}`,
        );
        // a thing in a lane nearer than his is drawn over him
        const nearer = LANES[th.lane] > world.laneY + 12 && !pick;
        if (nearer !== th.front) {
          th.front = nearer;
          (nearer ? front : items).appendChild(th.g);
        }
        if (th.done || th.hit) return;
        const dx = x - HX;
        const same = th.lane === world.lane;
        if (pick) {
          const reach = th.pull ? Math.abs(dx) < 70 : same && Math.abs(dx) < 42;
          const height = th.pull || (th.air ? world.jumpY > 36 : world.jumpY < 80);
          if (reach && height) take(th);
          return;
        }
        if (!same) return;
        if (th.kind === 'cone') {
          if (Math.abs(dx) < 34 && world.jumpY < 36) {
            if (turboT > 0) {
              th.done = true;
              th.g.classList.add('is-knocked');
            } else bump(th);
          }
        } else if (th.kind === 'ramp') {
          if (Math.abs(dx) < 34 && grounded()) {
            th.done = true;
            vy = 1250;
            flip = -360 / ((2 * 1250) / GRAVITY);
            world.sq = -0.24;
            sfx.whoosh();
            sfx.jump();
          }
        } else if (th.kind === 'pad') {
          if (Math.abs(dx) < 44 && grounded()) {
            th.done = true;
            th.g.classList.add('is-used');
            if (world.boost < BOOSTS.length - 1) road.setBoost(world.boost + 1);
            else K.gain(2);
            world.pose = 12;
            later(() => !world.turbo && (world.pose = 0), 450);
            sfx.whoosh();
            fx.burst(x, y - 60, '⏩');
          }
        } else if (th.kind === 'bot') {
          if (Math.abs(dx) < 50) {
            if (world.jumpY > 8 && world.jumpY < 96 && vy < 0) {
              th.done = true;
              th.squash = true;
              vy = 620;
              got += 2;
              sfx.stomp();
              K.gain(2);
              fx.burst(x, y - 40, '+2 ⚡');
            } else if (world.jumpY < 36) {
              if (turboT > 0) {
                th.done = true;
                th.squash = true;
              } else bump(th);
            }
          }
        } else if (Math.abs(dx) < (th.kind === 'van' ? 116 : 104) && world.jumpY < 60) bump(th);
      });
      for (let k = things.length - 1; k >= 0; k -= 1)
        if (things[k].x < -160) {
          things[k].g.remove();
          things.splice(k, 1);
        }
      // THE STAGE STARTS: its landmark on the pavement, the sign comes in, and he brakes in front of it
      if (dist > LEN - 1000 && !sign) {
        sign = el(
          `<div class="${P}-arrive" data-${P}-arrive><span>${target.icon}</span>${target.name}<small>⚡ ${got} / ${worth}${bumps === 0 ? ' · sans accroc !' : ''}</small></div>`,
        );
        stage.appendChild(sign);
        K.land.set(toId, HX + LEN + 240 - dist);
      }
      if (!braking && LEN - dist < world.speed / 3 + 30) {
        braking = true;
        world.target = 0;
        world.pose = 0;
      }
      if (braking && !arrived && (world.speed < 26 || dist >= LEN + 60)) {
        arrived = true;
        fx.puff(world.x, world.laneY, 7);
        sfx.bell();
      }
      if ((arrived || t > 70) && !ended) {
        ended = true;
        if (bumps === 0) K.badge('as');
        later(
          () =>
            fx.iris(Math.min(K.FW() - 80, Math.max(80, K.land.has() ? K.land.x() : world.x)), 380, () => {
              items.innerHTML = '';
              front.innerHTML = '';
              then();
            }),
          arrived ? 420 : 0,
        );
      }
    },
    key(e) {
      if (e.code === 'Space') {
        e.preventDefault();
        if (!e.repeat) jump();
        return;
      }
      road.laneKeys(e);
    },
    leave() {
      world.jumpY = 0;
      world.spin = 0;
      world.pose = 0;
      world.turbo = false;
      frame.classList.remove('is-turbo');
      front.innerHTML = '';
    },
  };
}

/**
 * THE STAGE STARTS without a ride (a stage no ride leads to — the check-up after the opening question): the same
 * arrival sign comes in, then the iris opens on the stage. o = { P, stage, el, fx (createFx), later, sfx, FW() }.
 */
export function stageStart(o, target, then) {
  const sign = o.el(
    `<div class="${o.P}-arrive" data-${o.P}-arrive><span>${target?.icon ?? '🏁'}</span>${target?.name ?? ''}</div>`,
  );
  o.stage.appendChild(sign);
  o.sfx.bell?.();
  o.later(() => o.fx.iris(o.FW() / 2, 380, then), 1100);
}
