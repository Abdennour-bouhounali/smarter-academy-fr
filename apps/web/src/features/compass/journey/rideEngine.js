/**
 * « Ma boussole » — THE RIDE (mockup `docs/reports/mockups/boussole-jeu.html`, tabs 3–6). The road is kit2d's (owner's
 * rule « same ride in every 2D world, from kit2d »): `createRoad` moves it (speed, scroll, wheels, bob, squash),
 * `createFx` draws the bursts, the dust, the pickups flying to the counter and the iris, `rideArt` draws Zéro on his bike,
 * the skyline and the pavement, and the jump is the kit's `JUMP` and `GRAVITY`. No lane, no speed control, no clock and no
 * way to fail.
 *
 * EVERY QUESTION IS ASKED AT A STOP (owner, 2026-12-13: « the robot-velo must always stops in every question »): he
 * brakes at a shelter and stands while its screen asks; only his « On repart » sends him on. Between two stops, a
 * STRETCH (owner: « add fun between questions »): one design of `stretches.js` — a turbo pad, ramps, balloons to pop,
 * cones and puddles, low bunting, passers-by —, two consecutive stretches always different, a combo while he collects,
 * the sky drifting toward sunset over the round. Two inputs: ↑ / space jumps (held: higher), ↓ ducks.
 *
 *   const ride = createRide({ host, counter, sfx, onArrive(kind), onStar(), onCombo(n) })
 *   ride.segment({ kind: 'stop' | 'end', num, title, color, design })   the next stop and the stretch before it
 *   ride.go() · ride.kick() (« c'est reparti ») · ride.halt() · ride.park(x) · ride.intro() · ride.reset()
 *   ride.jump() · ride.release() · ride.duck(on) · ride.markShelter(kind) · ride.hop() · ride.cheer(x, y) · ride.setFace(f)
 *   ride.setDusk(f) · ride.step(dt) · ride.mode() · ride.scroll() · ride.designs() · ride.destroy()
 */
import { createRoad, createFx, speedHtml, irisHtml, JUMP, GRAVITY } from '../../../lessons/common/gameworld/kit2d/ride';
import { injectRideCss } from '../../../lessons/common/gameworld/kit2d/rideCss';
import { zeroBike, skyline, pavement } from '../../../lessons/common/gameworld/kit2d/rideArt';
import { el, createLife } from '../../../lessons/common/gameworld/kit2d/dom';
import {
  W, H, G, BX, SCREEN, BAND, ROOF, skyDefs, clouds, hills, front, dashes, shelter, sign, arch, star, bump, turboPad, ramp,
  balloon, cone, puddle, bunting, passer, duskLayer,
} from './worldArt';
import { layStretch, comboStep, STRETCH_LEN, RAMP_LAUNCH } from './stretches';

const P = 'cj';
/** His cruising speed, and the turbo's. */
const V = 430;
const TURBO_V = 820;
const TURBO_TIME = 1.7;
const SCALE = 1.2;
/** How high his head is over the road (bike, body, helmet — at SCALE); ducking takes it down. */
const HEAD = 196;
const DUCK = 0.78;
const BRAKE = 520;
/** A held jump: gravity is lighter while ↑ is held and he still rises, for at most this long. */
const HOLD_G = 0.5;
const HOLD_MAX = 0.36;

export function createRide({ host, counter, sfx = {}, onArrive, onStar, onCombo }) {
  injectRideCss(P);
  const life = createLife();
  const { later } = life;
  const play = (name, o) => sfx[name]?.(o);

  host.innerHTML = `<svg class="cj-world" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true">
    ${skyDefs()}
    ${duskLayer()}
    <g data-cj-layer="0">${clouds()}</g>
    <g data-cj-layer="1">${hills()}</g>
    <g data-cj-layer="2">${skyline(W, G, 11, { fill: '#e2e6fb', win: '#eef1fd', minH: 110, maxH: 250, minW: 70, maxW: 140, windows: false })}</g>
    <g data-cj-layer="3">${skyline(W, G, 5, { fill: '#d3daf6', win: '#eef1fd', minH: 60, maxH: 160, minW: 60, maxW: 130 })}</g>
    <g data-cj-layer="4"><g transform="translate(0 ${G})">${pavement(W, 7)}</g></g>
    <rect y="${G}" width="${W}" height="${H - G}" fill="#c3cdf0"/><rect y="${G}" width="${W}" height="11" fill="#aebbe8"/>
    <g data-cj-layer="5">${dashes()}</g>
    <g data-cj-wind></g>
    <g data-cj-obj></g>
    <ellipse data-cj-shadow cx="${BX + 6}" cy="${G + 4}" rx="96" ry="10" fill="#16203d" opacity=".14"/>
    <g data-cj-trail></g>
    <g data-cj-bike></g>
    <g data-cj-front></g>
    <g data-cj-layer="6">${front()}</g>
  </svg>
  <div class="cj-fx" data-cj-fx></div>
  ${irisHtml(P)}
  <div hidden>${speedHtml(P)}</div>`;
  const $ = (s) => host.querySelector(s);
  const frame = host;
  const layers = [0, 1, 2, 3, 4, 5, 6].map((i) => $(`[data-cj-layer="${i}"]`));
  const obj = $('[data-cj-obj]');
  const objFront = $('[data-cj-front]');
  const bike = $('[data-cj-bike]');
  const shadow = $('[data-cj-shadow]');
  const duskRect = $('[data-cj-dusk]');
  const sun = $('[data-cj-sun]');
  bike.innerHTML = `<g data-cj-bkj>${zeroBike('')}</g>`;
  const bkj = $('[data-cj-bkj]');
  const zero = bike.querySelector('.lx-zero');
  const wheels = [...bike.querySelectorAll('.lx-wheel')].map((g) => ({ g, base: g.getAttribute('transform') ?? '' }));
  const leg = bike.querySelector('.lx-leg');
  const winds = Array.from({ length: 9 }, () => {
    const r = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
    r.setAttribute('height', '4');
    r.setAttribute('rx', '2');
    r.setAttribute('fill', '#fff');
    $('[data-cj-wind]').appendChild(r);
    return { el: r, x: Math.random() * W, y: 250 + Math.random() * 300, w: 60 + Math.random() * 90 };
  });

  /** A point of the page → the stage's units (the stage is scaled to fit beside the nav bar). */
  const local = (e) => {
    const r = host.getBoundingClientRect();
    return [((e.clientX - r.left) * W) / r.width, ((e.clientY - r.top) * H) / r.height];
  };
  const road = createRoad({
    P,
    $,
    frame,
    sfx: { lane() {}, up() {}, down() {} },
    rand: Math.random,
    later,
    trail: $('[data-cj-trail]'),
    lanes: () => false,
    shake: (n) => fx.shake(n),
    draw: (world, dt, bobY) => draw(world, dt, bobY),
  });
  const fx = createFx({ P, $, frame, rand: Math.random, later, el, local, trail: $('[data-cj-trail]'), counter });
  const world = road.world;

  // ── the state of the ride ──
  let mode = 'idle'; // idle | intro | ride | stopped
  let bx = BX;
  let vy = 0;
  let t = 0;
  let lean = 0;
  let jolt = 0; // a wobble (a cone, the bunting): it costs nothing
  let holding = false;
  let held = 0;
  let ducking = false;
  let duckK = 1;
  let turbo = 0;
  let combo = 0;
  let pending = null; // the stop laid ahead: { kind, at (the cam where he arrives) }
  let shelterNode = null;
  let clearFrom = 0; // the world x where the last shelter ends: a stretch starts past it, never across its screen
  let raf = 0;
  let last = 0;
  // the things of the road
  let stars = [];
  let bumps = [];
  let balloons = [];
  let cones = [];
  let buntings = [];
  let ramps = [];
  let turbos = [];
  let passers = [];
  const laid = [];
  let uid = 0;

  const cam = () => world.scroll;
  const grounded = () => world.jumpY <= 0 && vy <= 0;
  const moving = () => mode === 'ride';
  const jump = (p = JUMP) => {
    if (!grounded() || !moving()) return false;
    vy = p;
    held = 0;
    holding = true;
    world.sq = -0.2;
    play('jump');
    return true;
  };

  /** Clears what lies behind him. */
  const sweep = () => {
    const c = cam();
    for (const layer of [obj, objFront]) {
      [...layer.children].forEach((g) => {
        if (Number(g.dataset.right ?? Infinity) < c - 260) g.remove();
      });
    }
    const keep = (x) => x > c - 260;
    stars = stars.filter((s) => keep(s.x));
    bumps = bumps.filter((x) => keep(x));
    balloons = balloons.filter((b) => keep(b.x));
    cones = cones.filter((o) => keep(o.x));
    buntings = buntings.filter((b) => keep(b.x1));
    ramps = ramps.filter((r) => keep(r.x + 60));
    turbos = turbos.filter((r) => keep(r.x + 80));
    passers = passers.filter((p) => keep(p.x + 120));
  };
  const add = (svg, right, layer = obj) => {
    const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    g.innerHTML = svg;
    g.dataset.right = String(right);
    layer.appendChild(g);
    return g;
  };

  /** One stretch of `design` between a and b: each thing drawn, and kept to answer him. */
  const lay = (design, a, b) => {
    const L = layStretch(design, a, b, G);
    laid.push(design);
    L.passers.forEach((p) => {
      const id = (uid += 1);
      passers.push({ ...p, g: add(passer(p.x, p.kind, id), p.x + 120), near: false });
    });
    L.turbos.forEach((x) => turbos.push({ x, g: add(turboPad(x), x + 100), used: false }));
    L.ramps.forEach((x) => ramps.push({ x, g: add(ramp(x), x + 60), used: false }));
    L.cones.forEach((o) => {
      const id = (uid += 1);
      cones.push({ ...o, g: add(o.kind === 'cone' ? cone(o.x, id) : puddle(o.x, id), o.x + 70), hit: false });
    });
    L.bumps.forEach((x) => {
      add(bump(x), x + 50);
      bumps.push(x);
    });
    L.stars.forEach((p) => {
      const id = (uid += 1);
      stars.push({ ...p, id, g: add(star(p.x, p.y, id), p.x + 20), got: false, missed: false });
    });
    L.balloons.forEach((p) => {
      const id = (uid += 1);
      balloons.push({ ...p, id, g: add(balloon(p.x, p.y, p.c, id), p.x + 40), got: false, missed: false });
    });
    // the bunting hangs in front of him: he rides UNDER it
    L.buntings.forEach((bt) => {
      const id = (uid += 1);
      buntings.push({ ...bt, g: add(bunting(bt.x0, bt.x1, id), bt.x1 + 20, objFront), hit: false });
    });
  };

  /**
   * THE NEXT STOP, laid ahead of him: a stretch of `design` (≈ STRETCH_LEN of road), the sign, then the shelter where he
   * stops (the question on its screen) — or the terminus.
   */
  const segment = ({ kind, num = 1, title = '', color = ROOF[0], design = 'parade', fun = true }) => {
    sweep();
    const c = cam();
    const from = Math.max(c + BX + 420, clearFrom);
    // `fun: false` (his own switch, owner 2026-12-13): no game on the way — a short empty road straight to the next stop
    const to = fun ? from + STRETCH_LEN : from;
    if (fun) lay(design, from, to);
    if (kind === 'stop') {
      const x = fun ? to + 1150 : to + 520; // the screen's left edge in the world
      if (fun) add(sign(x - 1000, 'Prochain arrêt', title), x - 860);
      shelterNode = add(shelter(x, { num, title, color }), x + SCREEN.w + 60);
      clearFrom = x + SCREEN.w + 140;
      pending = { kind, at: x - SCREEN.x };
    } else {
      const at = to - 300;
      add(arch(at + 620), at + 1100);
      pending = { kind: 'end', at };
    }
  };

  const go = () => {
    mode = 'ride';
    world.target = V;
  };
  /** « C'est reparti ! »: the flourish of a new start after the feedback (kit2d's stage start in spirit). */
  const kick = (word = '') => {
    world.sq = -0.25;
    world.speed = Math.max(world.speed, V * 0.6);
    play('whoosh');
    fx.burst(BX + 30, G - 250, word, true);
    fx.puff(BX - 20, G, 9);
  };

  const markShelter = (kind) => {
    const band = shelterNode?.querySelector('.cj-band');
    if (band) band.setAttribute('fill', BAND[kind] ?? BAND.unsure);
  };
  const hop = () => {
    if (grounded()) vy = 560;
  };
  const cheer = (x, y) => fx.burst(x, y, '', true);
  const setFace = (f) => {
    zero?.classList.toggle('is-happy', f === 'happy');
    zero?.classList.toggle('is-oops', f === 'oops');
  };
  const setDusk = (f) => {
    const k = Math.max(0, Math.min(1, f));
    duskRect?.setAttribute('opacity', (k * 0.42).toFixed(3));
    sun?.setAttribute('transform', `translate(0 ${(k * 210).toFixed(0)})`);
  };

  // ── the combo: everything taken in a row ──
  const took = () => {
    const r = comboStep(combo, 'got');
    combo = r.n;
    onCombo?.(combo);
    if (r.pop === 'firework') {
      play('great');
      for (let i = 0; i < 4; i += 1) later(() => fx.burst(BX + 120 + i * 120, G - 330 - (i % 2) * 70, i === 0 ? `×${combo} !` : '', true), i * 140);
    } else if (r.pop === 'pop') {
      play('good');
      fx.burst(BX + 60, G - 300, `×${combo} !`, true);
    }
  };
  const missed = () => {
    if (combo === 0) return;
    combo = 0;
    onCombo?.(0);
  };
  const wobble = (n = 8) => {
    jolt = n;
    world.sq = 0.2;
  };

  // ── one step of the world ──
  const draw = (w, dt, bobY) => {
    const c = w.scroll;
    const sh = (i, f) => layers[i].setAttribute('transform', `translate(${-((c * f) % W).toFixed(1)} 0)`);
    layers[0].setAttribute('transform', `translate(${-((c * 0.04 + t * 9) % W).toFixed(1)} 0)`);
    sh(1, 0.1);
    sh(2, 0.22);
    sh(3, 0.42);
    sh(4, 0.78);
    sh(5, 1);
    sh(6, 1.3);
    obj.setAttribute('transform', `translate(${(-c).toFixed(1)} 0)`);
    objFront.setAttribute('transform', `translate(${(-c).toFixed(1)} 0)`);
    const tilt = w.jumpY > 0 ? Math.max(-9, Math.min(7, -vy / 90)) : 0;
    const shakeA = jolt > 0 ? Math.sin(t * 46) * jolt : 0;
    lean += (tilt + (ducking ? 7 : 0) - lean) * Math.min(1, dt * 10);
    duckK += ((ducking ? DUCK : 1) - duckK) * Math.min(1, dt * 16);
    bike.setAttribute('transform', `translate(${bx.toFixed(1)} ${(G + bobY - w.jumpY).toFixed(1)})`);
    bkj.setAttribute(
      'transform',
      `rotate(${(lean + shakeA).toFixed(2)} 0 -60) scale(${(SCALE * (1 + w.sq * 0.5)).toFixed(3)} ${(SCALE * duckK * (1 - w.sq)).toFixed(3)})`,
    );
    const air = Math.min(0.6, w.jumpY / 260);
    shadow.setAttribute('cx', (bx + 6).toFixed(1));
    shadow.setAttribute('rx', (96 * (1 - air)).toFixed(1));
    shadow.setAttribute('opacity', (0.14 * (1 - air)).toFixed(3));
    wheels.forEach(({ g, base }) => g.setAttribute('transform', `${base} rotate(${w.wheel.toFixed(1)})`));
    const a = (w.wheel * Math.PI) / 180;
    const fx0 = -18 + 10 * Math.cos(a);
    const fy0 = -27 + 10 * Math.sin(a);
    leg?.setAttribute('d', `M-20 -62 L${((fx0 - 20) / 2 + 11).toFixed(1)} ${((fy0 - 62) / 2 - 1).toFixed(1)} L${fx0.toFixed(1)} ${fy0.toFixed(1)}`);
    const windK = turbo > 0 ? 1 : Math.min(0.55, (w.speed / V) * 0.55);
    for (const wd of winds) {
      wd.x -= (w.speed * 1.6 + 30) * dt;
      if (wd.x < -wd.w) {
        wd.x = W + Math.random() * 200;
        wd.y = 250 + Math.random() * 300;
      }
      wd.el.setAttribute('x', wd.x.toFixed(0));
      wd.el.setAttribute('y', wd.y.toFixed(0));
      wd.el.setAttribute('width', String(turbo > 0 ? wd.w * 2.2 : wd.w));
      wd.el.setAttribute('opacity', mode === 'ride' ? windK.toFixed(2) : '0');
    }
  };

  const step = (dt) => {
    t += dt;
    jolt = Math.max(0, jolt - dt * 30);
    if (mode === 'intro') {
      bx += (BX - bx) * Math.min(1, dt * 2.6);
      world.roll = (BX - bx) * 2.6;
      if (Math.abs(BX - bx) < 1) {
        bx = BX;
        world.roll = 0;
        mode = 'idle';
      }
    }
    if (mode === 'ride') {
      if (turbo > 0) {
        turbo -= dt;
        world.target = turbo > 0 ? TURBO_V : V;
      }
      if (pending) {
        const d = pending.at - cam();
        if (d < BRAKE) {
          turbo = 0;
          world.target = Math.max(60, (V * d) / BRAKE);
        }
        if (d <= 2) {
          world.scroll = pending.at;
          world.speed = 0;
          world.target = 0;
          const kind = pending.kind;
          pending = null;
          mode = 'stopped';
          vy = 0;
          world.jumpY = 0;
          ducking = false;
          play(kind === 'end' ? 'medal' : 'bell');
          onArrive?.(kind);
        }
      }
    }
    road.step(dt);
    if (pending && world.scroll > pending.at) world.scroll = pending.at;
    // the jump (the kit's numbers; lighter while ↑ is held and he rises: a higher jump)
    if (world.jumpY > 0 || vy > 0) {
      held += dt;
      const g = holding && vy > 0 && held < HOLD_MAX ? GRAVITY * HOLD_G : GRAVITY;
      vy -= g * dt;
      world.jumpY = Math.max(0, world.jumpY + vy * dt);
      if (world.jumpY <= 0) {
        vy = 0;
        world.sq = 0.24;
        fx.puff(bx, G);
      }
    }
    if (mode === 'ride') {
      const c = cam();
      const me = c + BX;
      const head = HEAD * duckK;
      // a bump bounces him (it costs nothing)
      for (const x of bumps) {
        const dx = x - (me + 88);
        if (dx < 0 && dx > -world.speed * dt - 2 && grounded()) {
          vy = 430;
          held = HOLD_MAX;
          play('bump');
        }
      }
      // a turbo pad: a burst of speed, the wind, the whoosh
      for (const p of turbos) {
        if (!p.used && me + 40 >= p.x) {
          p.used = true;
          turbo = TURBO_TIME;
          play('whoosh');
          fx.burst(BX + 80, G - 230, 'TURBO !', true);
        }
      }
      // a ramp throws him high
      for (const r of ramps) {
        if (!r.used && me + 30 >= r.x + 40 && grounded()) {
          r.used = true;
          vy = RAMP_LAUNCH;
          held = HOLD_MAX;
          world.jumpY = 1;
          play('ramp');
          fx.burst(BX + 40, G - 120, 'Hop !', true);
        }
      }
      // cones and puddles: a wobble and a splash, nothing more
      for (const o of cones) {
        if (!o.hit && Math.abs(o.x - (me + 20)) < 34 && world.jumpY < 40) {
          o.hit = true;
          o.g.firstElementChild?.classList.add('is-hit');
          wobble(o.kind === 'cone' ? 9 : 6);
          fx.puff(BX + 30, G, o.kind === 'cone' ? 6 : 10);
          play(o.kind === 'cone' ? 'cone' : 'splash');
        }
      }
      // the bunting: ducked or high, he passes; upright, it flutters over his helmet
      for (const bt of buntings) {
        const under = me + 10 > bt.x0 && me - 10 < bt.x1;
        if (under && !bt.hit && !ducking && world.jumpY < 40) {
          bt.hit = true;
          bt.g.firstElementChild?.classList.add('is-hit');
          wobble(5);
          play('flutter');
        }
      }
      // passers-by react as he comes
      for (const p of passers) {
        if (!p.near && p.x - me < 380) {
          p.near = true;
          p.g.firstElementChild?.classList.add('is-near');
        }
      }
      // a star he rides through
      const cy = G - 118 * duckK - world.jumpY;
      for (const s of stars) {
        if (s.got || s.missed) continue;
        const dx = s.x - (me + 10);
        const dy = s.y - cy;
        if (dx * dx + dy * dy < 88 * 88) {
          s.got = true;
          s.g.querySelector('.cj-star')?.classList.add('is-got');
          play('star');
          fx.fly(BX + 10 + dx, s.y, '⭐');
          onStar?.();
          took();
        } else if (dx < -90) {
          s.missed = true;
          missed();
        }
      }
      // a balloon he jumps into: pop!
      const top = G - head - world.jumpY - 34;
      const low = G - world.jumpY - 60;
      for (const b of balloons) {
        if (b.got || b.missed) continue;
        const dx = b.x - (me + 10);
        if (Math.abs(dx) < 58 && b.y > top && b.y < low) {
          b.got = true;
          b.g.firstElementChild?.classList.add('is-popped');
          play('pop');
          fx.burst(BX + 10 + dx, b.y, '', true);
          fx.fly(BX + 10 + dx, b.y, '⭐');
          onStar?.();
          took();
        } else if (dx < -90) {
          b.missed = true;
          missed();
        }
      }
    }
  };

  const loop = (now) => {
    const dt = Math.min(0.034, (now - (last || now)) / 1000);
    last = now;
    step(dt);
    raf = requestAnimationFrame(loop);
  };
  raf = requestAnimationFrame(loop);

  return {
    segment,
    go,
    kick,
    /** Zéro rides in from the left and stands (the arrival). */
    intro() {
      bx = -260;
      mode = 'intro';
    },
    /** Zéro stands at x on a screen that is not the road (the class, the map). */
    park(x = BX) {
      bx = x;
      mode = 'idle';
      world.target = 0;
      world.speed = 0;
    },
    /** He slows down and stands where he is (the end of a round: nothing laid ahead). */
    halt() {
      mode = 'idle';
      world.target = 0;
    },
    /** Starts again from an empty road. */
    reset() {
      obj.innerHTML = '';
      objFront.innerHTML = '';
      stars = [];
      bumps = [];
      balloons = [];
      cones = [];
      buntings = [];
      ramps = [];
      turbos = [];
      passers = [];
      pending = null;
      clearFrom = 0;
      world.scroll = 0;
    },
    markShelter,
    hop,
    cheer,
    setFace,
    setDusk,
    jump,
    /** ↑ let go: the held jump ends. */
    release() {
      holding = false;
    },
    /** ↓ held: he ducks (under the bunting). */
    duck(on) {
      ducking = Boolean(on) && mode === 'ride';
    },
    iris: (x, y, mid) => fx.iris(x, y, mid),
    burstAt: (node, word, good) => fx.burstAt(node, word, good),
    step,
    mode: () => mode,
    scroll: () => world.scroll,
    speed: () => world.speed,
    /** The designs laid so far (a walk's handle). */
    designs: () => [...laid],
    combo: () => combo,
    destroy() {
      cancelAnimationFrame(raf);
      life.dispose();
      host.innerHTML = '';
    },
  };
}
