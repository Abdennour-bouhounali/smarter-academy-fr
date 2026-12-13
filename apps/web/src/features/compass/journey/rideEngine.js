/**
 * « Ma boussole » — THE RIDE (mockup `docs/reports/mockups/boussole-jeu.html`, tabs 3–6). The road is kit2d's
 * (owner's rule « same ride in every 2D world, from kit2d »): `createRoad` moves it (speed, scroll, wheels, bob, squash),
 * `createFx` draws the bursts, the dust, the pickups flying to the counter and the iris, `rideArt` draws Zéro on his bike,
 * the skyline and the pavement, `rideCss` styles the parcels on their balloons, and the jump is the kit's `JUMP` and
 * `GRAVITY`. No lane, no speed control, no clock and no way to fail: the ride is pure play (stars, bumps, a jump).
 *
 * What the kit does not have is here, in its style: the parcels' zone of the compass (`createParcelRun` grades a gate it
 * knows is right and keeps the parcels until he catches it; the compass's verdict comes later, from the server, after ONE
 * try, and riding under every parcel is « Pas sûr »), the shelter where he brakes, the stars and bumps of the road, the
 * terminus.
 *
 *   const ride = createRide({ host, parcels, counter, sfx, onArrive(kind), onCatch(k), onPass(), onStar() })
 *   ride.segment({ kind: 'stop' | 'zone' | 'end', num, title, color })   the next stop, laid ahead of him
 *   ride.go()  he rides on · ride.park(x)  Zéro stands at x (the screens) · ride.intro()  he rides in
 *   ride.openParcels(n) · ride.want(k) · ride.verdict(kind, k) · ride.clearZone() · ride.markShelter(kind)
 *   ride.hop() · ride.cheer(x, y) · ride.jump() · ride.step(dt) · ride.parcelDx(k) · ride.mode() · ride.destroy()
 */
import { createRoad, createFx, speedHtml, irisHtml, JUMP, GRAVITY } from '../../../lessons/common/gameworld/kit2d/ride';
import { injectRideCss } from '../../../lessons/common/gameworld/kit2d/rideCss';
import { zeroBike, skyline, pavement } from '../../../lessons/common/gameworld/kit2d/rideArt';
import { el, createLife } from '../../../lessons/common/gameworld/kit2d/dom';
import {
  W, H, G, BX, SCREEN, BAND, ROOF, skyDefs, clouds, hills, front, dashes, shelter, sign, arch, bump, star,
  zoneGate,
} from './worldArt';

const P = 'cj';
/** His cruising speed, and the slow pace while the parcels pass over him. */
const V = 430;
const ZONE_V = 250;
const SCALE = 1.2;
/** How high his head is over the road (bike, body, helmet — at SCALE). */
const HEAD = 196;
/** The bottom of a parcel's box: he catches it when his head reaches it (a hop over a bump never does). */
const PARCEL_BOTTOM = 372;
const PARCEL_W = 250;
const SPACING = 340;
const BRAKE = 520;

/** The stars and bumps of a stretch of road [a, b]: runs, arcs and a bump, again and again. PURE. */
function stretch(a, b) {
  const stars = [];
  const bumps = [];
  let x = a;
  let k = 0;
  while (x < b - 300) {
    const shape = k % 3;
    if (shape === 0) {
      for (let i = 0; i < 4; i += 1) stars.push({ x: x + i * 70, y: G - 132 });
      x += 4 * 70 + 160;
    } else if (shape === 1) {
      for (let i = 0; i < 5; i += 1) stars.push({ x: x + i * 56, y: G - 170 - 135 * Math.sin((Math.PI * i) / 4) });
      x += 5 * 56 + 200;
    } else {
      bumps.push(x + 40);
      x += 300;
    }
    k += 1;
  }
  return { stars: stars.filter((s) => s.x < b), bumps: bumps.filter((p) => p < b - 60) };
}

export function createRide({ host, parcels, counter, sfx = {}, onArrive, onCatch, onPass, onStar }) {
  injectRideCss(P);
  const life = createLife();
  const { later } = life;
  const play = (name, o) => sfx[name]?.(o);

  host.innerHTML = `<svg class="cj-world" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true">
    ${skyDefs()}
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
    <g data-cj-layer="6">${front()}</g>
  </svg>
  <div class="cj-fx" data-cj-fx></div>
  ${irisHtml(P)}
  <div hidden>${speedHtml(P)}</div>`;
  const $ = (s) => host.querySelector(s);
  const frame = host;
  const layers = [0, 1, 2, 3, 4, 5, 6].map((i) => $(`[data-cj-layer="${i}"]`));
  const obj = $('[data-cj-obj]');
  const bike = $('[data-cj-bike]');
  const shadow = $('[data-cj-shadow]');
  bike.innerHTML = `<g data-cj-bkj>${zeroBike('')}</g>`;
  const bkj = $('[data-cj-bkj]');
  const zero = bike.querySelector('.lx-zero');
  const wheels = [...bike.querySelectorAll('.lx-wheel')].map((g) => ({ g, base: g.getAttribute('transform') ?? '' }));
  const leg = bike.querySelector('.lx-leg');
  const winds = Array.from({ length: 6 }, () => {
    const r = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
    r.setAttribute('height', '4');
    r.setAttribute('rx', '2');
    r.setAttribute('fill', '#fff');
    $('[data-cj-wind]').appendChild(r);
    return { el: r, x: Math.random() * W, y: 250 + Math.random() * 260, w: 60 + Math.random() * 90 };
  });

  /** A point of the page → the stage's units (the stage is scaled to fit beside the nav bar). */
  const local = (e) => {
    const r = host.getBoundingClientRect();
    return [((e.clientX - r.left) * W) / r.width, ((e.clientY - r.top) * H) / r.height];
  };
  const shake = (node) => fx.shake(node);
  const road = createRoad({
    P,
    $,
    frame,
    sfx: { lane() {}, up() {}, down() {} },
    rand: Math.random,
    later,
    trail: $('[data-cj-trail]'),
    lanes: () => false,
    shake: (n) => shake(n),
    draw: (world, dt, bobY) => draw(world, dt, bobY),
  });
  const fx = createFx({ P, $, frame, rand: Math.random, later, el, local, trail: $('[data-cj-trail]'), counter });
  const world = road.world;

  // ── the state of the ride ──
  let mode = 'idle'; // idle | intro | ride | stopped | zone
  let bx = BX;
  let vy = 0;
  let t = 0;
  let lean = 0;
  let pending = null; // the stop laid ahead: { kind, at (the cam where he arrives), from (a zone's start) }
  let zone = null; // { parcels: [{ x, k, node }], want, done }
  let stars = [];
  let bumps = [];
  let shelterNode = null;
  let clearFrom = 0; // the world x where the last shelter ends
  let raf = 0;
  let last = 0;

  const cam = () => world.scroll;
  const grounded = () => world.jumpY <= 0 && vy <= 0;
  const jump = (p = JUMP) => {
    if (!grounded() || mode === 'idle' || mode === 'stopped' || (zone && zone.done)) return false;
    vy = p;
    world.sq = -0.2;
    play('jump');
    return true;
  };

  /** Clears what lies behind him (stars, bumps, signs, shelters he has passed). */
  const sweep = () => {
    const c = cam();
    [...obj.children].forEach((g) => {
      const right = Number(g.dataset.right ?? Infinity);
      if (right < c - 200) g.remove();
    });
    stars = stars.filter((s) => s.x > c - 200 || s.got);
    bumps = bumps.filter((x) => x > c - 200);
  };
  const add = (svg, right) => {
    const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    g.innerHTML = svg;
    g.dataset.right = String(right);
    obj.appendChild(g);
    return g;
  };
  let starId = 0;
  const lay = (a, b) => {
    const s = stretch(a, b);
    s.stars.forEach((p) => {
      const id = (starId += 1);
      const g = add(star(p.x, p.y, id), p.x + 20);
      stars.push({ ...p, id, g, got: false });
    });
    s.bumps.forEach((x) => {
      add(bump(x), x + 50);
      bumps.push(x);
    });
  };

  /**
   * THE NEXT STOP, laid ahead of him: the road's stars and bumps, the sign, then the shelter (a question on its screen),
   * the parcels' gate, or the terminus. At least `ahead` of road before it, so a stretch is always ridden.
   */
  const segment = ({ kind, num = 1, title = '', color = ROOF[0], ahead = 2600 }) => {
    sweep();
    const c = cam();
    if (kind === 'stop') {
      const at = c + ahead;
      const x = at + SCREEN.x; // the screen's left edge in the world
      lay(Math.max(c + BX + 420, clearFrom), x - 1150);
      add(sign(x - 1000, 'Prochain arrêt', title), x - 860);
      shelterNode = add(shelter(x, { num, title, color }), x + SCREEN.w + 60);
      clearFrom = x + SCREEN.w + 140; // the next stretch's stars start past this shelter, never across its screen
      pending = { kind, at };
    } else if (kind === 'zone') {
      const from = c + ahead - 600;
      lay(Math.max(c + BX + 420, clearFrom), from - 260);
      add(sign(from - 100, 'Les colis', title), from + 40);
      add(zoneGate(from + BX + 520), from + BX + 560);
      pending = { kind, from };
    } else {
      const at = c + ahead;
      lay(Math.max(c + BX + 420, clearFrom), at + 400);
      add(arch(at + 620), at + 1100);
      pending = { kind: 'end', at };
    }
  };

  const go = () => {
    mode = 'ride';
    world.target = V;
  };

  // ── the parcels ──
  const parcelNodes = () => [...parcels().querySelectorAll('[data-cj-parcel]')];
  const openParcels = () => {
    const nodes = parcelNodes();
    const c = cam();
    zone = {
      parcels: nodes.map((node, k) => ({ node, k, x: c + BX + 820 + k * SPACING })),
      want: -1,
      done: false,
    };
    nodes.forEach((node) => node.classList.add('is-ready'));
    place();
    world.target = ZONE_V;
    play('open');
  };
  const place = () => {
    if (!zone) return;
    const c = cam();
    zone.parcels.forEach((p) => {
      if (p.caught) return;
      p.node.style.translate = `${(p.x - c - PARCEL_W / 2).toFixed(1)}px 0`;
    });
  };
  const want = (k) => {
    if (!zone || zone.done) return;
    const p = zone.parcels[k];
    if (!p || p.x - (cam() + BX) < -60) return;
    zone.want = k;
    zone.parcels.forEach((q) => q.node.classList.toggle('is-wanted', q.k === k));
    play('press');
  };
  const catchIt = (p) => {
    zone.done = true;
    p.caught = true;
    p.node.classList.add('is-caught');
    p.node.style.translate = `${(BX - PARCEL_W / 2 + 40).toFixed(0)}px 0`;
    play('pick');
    onCatch?.(p.k);
  };
  /** The server's verdict on his parcel: never which one was right — his own goes green or falls; the others fly off. */
  const verdict = (kind, k) => {
    if (!zone) return;
    zone.parcels.forEach((p) => {
      if (p.k !== k) p.node.classList.add('is-gone');
    });
    const p = zone.parcels.find((q) => q.k === k);
    if (p) {
      if (kind === 'right') {
        p.node.classList.add('is-right');
        later(() => {
          fx.fly(BX + 40, PARCEL_BOTTOM - 40, '📦', [BX + 60, G - 120]);
          p.node.classList.add('is-gone');
        }, 650);
      } else {
        p.node.classList.add('is-wrong');
        later(() => p.node.classList.add('is-dropped'), 420);
      }
    }
  };
  const clearZone = () => {
    zone = null;
  };

  const markShelter = (kind) => {
    const band = shelterNode?.querySelector('.cj-band');
    if (band) band.setAttribute('fill', BAND[kind] ?? BAND.unsure);
  };
  const hop = () => {
    if (grounded()) vy = 560;
  };
  const cheer = (x, y) => {
    fx.burst(x, y, '', true);
  };
  const setFace = (f) => {
    zero?.classList.toggle('is-happy', f === 'happy');
    zero?.classList.toggle('is-oops', f === 'oops');
  };

  // ── one step of the world ──
  const draw = (w, dt, bobY) => {
    const c = w.scroll;
    const sh = (i, f) => layers[i].setAttribute('transform', `translate(${-((c * f) % W).toFixed(1)} 0)`);
    layers[0].setAttribute('transform', `translate(${-((c * 0.04 + t * 9) % W).toFixed(1)} 0)`);
    sh(1, 0.1);
    layers[2].setAttribute('transform', `translate(${-((c * 0.22) % W).toFixed(1)} 0)`);
    layers[3].setAttribute('transform', `translate(${-((c * 0.42) % W).toFixed(1)} 0)`);
    sh(4, 0.78);
    sh(5, 1);
    sh(6, 1.3);
    obj.setAttribute('transform', `translate(${(-c).toFixed(1)} 0)`);
    const tilt = w.jumpY > 0 ? Math.max(-9, Math.min(7, -vy / 90)) : 0;
    lean += (tilt - lean) * Math.min(1, dt * 10);
    bike.setAttribute('transform', `translate(${bx.toFixed(1)} ${(G + bobY - w.jumpY).toFixed(1)})`);
    bkj.setAttribute(
      'transform',
      `rotate(${lean.toFixed(2)} 0 -60) scale(${(SCALE * (1 + w.sq * 0.5)).toFixed(3)} ${(SCALE * (1 - w.sq)).toFixed(3)})`,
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
    for (const wd of winds) {
      wd.x -= (w.speed * 1.6 + 30) * dt;
      if (wd.x < -wd.w) {
        wd.x = W + Math.random() * 200;
        wd.y = 250 + Math.random() * 260;
      }
      wd.el.setAttribute('x', wd.x.toFixed(0));
      wd.el.setAttribute('y', wd.y.toFixed(0));
      wd.el.setAttribute('width', String(wd.w));
      wd.el.setAttribute('opacity', mode === 'ride' || mode === 'zone' ? Math.min(0.55, (w.speed / V) * 0.55).toFixed(2) : '0');
    }
  };

  const step = (dt) => {
    t += dt;
    if (mode === 'intro') {
      bx += (BX - bx) * Math.min(1, dt * 2.6);
      world.roll = (BX - bx) * 2.6;
      if (Math.abs(BX - bx) < 1) {
        bx = BX;
        world.roll = 0;
        mode = 'idle';
      }
    }
    if (mode === 'ride' && pending) {
      if (pending.kind === 'zone') {
        if (cam() >= pending.from) {
          pending = null;
          mode = 'zone';
          world.target = ZONE_V;
          onArrive?.('zone');
        }
      } else {
        const d = pending.at - cam();
        if (d < BRAKE) world.target = Math.max(60, (V * d) / BRAKE);
        if (d <= 2) {
          world.scroll = pending.at;
          world.speed = 0;
          world.target = 0;
          const kind = pending.kind;
          pending = null;
          mode = 'stopped';
          play(kind === 'end' ? 'medal' : 'bell');
          onArrive?.(kind);
        }
      }
    }
    road.step(dt);
    if (pending && pending.kind !== 'zone' && world.scroll > pending.at) world.scroll = pending.at;
    // the jump (the kit's numbers)
    if (world.jumpY > 0 || vy > 0) {
      vy -= GRAVITY * dt;
      world.jumpY = Math.max(0, world.jumpY + vy * dt);
      if (world.jumpY <= 0) {
        vy = 0;
        world.sq = 0.24;
        fx.puff(bx, G);
      }
    }
    if (mode === 'ride' || mode === 'zone') {
      const c = cam();
      // a bump bounces him (it costs nothing)
      for (const x of bumps) {
        const dx = x - (c + BX + 88);
        if (dx < 0 && dx > -world.speed * dt - 2 && grounded()) {
          vy = 430;
          play('bump');
        }
      }
      // a star he rides through
      const cy = G - 118 - world.jumpY;
      for (const s of stars) {
        if (s.got) continue;
        const dx = s.x - (c + BX + 10);
        const dy = s.y - cy;
        if (dx * dx + dy * dy < 88 * 88) {
          s.got = true;
          s.g.querySelector('.cj-star')?.classList.add('is-got');
          play('star');
          fx.fly(BX + 10 + dx, s.y, '⭐');
          onStar?.();
        }
      }
    }
    if (mode === 'zone' && zone && !zone.done) {
      const c = cam();
      for (const p of zone.parcels) {
        const dx = p.x - (c + BX);
        if (zone.want === p.k && grounded() && dx < 110 && dx > -50) jump();
        if (Math.abs(dx) < 70 && G - HEAD - world.jumpY <= PARCEL_BOTTOM + 4) {
          catchIt(p);
          break;
        }
      }
      const lastP = zone.parcels.at(-1);
      if (!zone.done && lastP && c + BX > lastP.x + 140) {
        zone.done = true;
        onPass?.();
      }
    }
    if (zone) place();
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
    /** Starts again from an empty road (a new round's stops are laid by `segment`). */
    reset() {
      obj.innerHTML = '';
      stars = [];
      bumps = [];
      pending = null;
      zone = null;
      world.scroll = 0;
    },
    /** He slows down and stands where he is (the end of a round: nothing laid ahead). */
    halt() {
      mode = 'idle';
      world.target = 0;
    },
    openParcels,
    want,
    verdict,
    clearZone,
    markShelter,
    hop,
    cheer,
    setFace,
    jump,
    iris: (x, y, mid) => fx.iris(x, y, mid),
    burstAt: (node, word, good) => fx.burstAt(node, word, good),
    step,
    mode: () => mode,
    /** How far ahead of him a parcel is (a walk's handle: when to press the jump key). */
    parcelDx: (k) => (zone?.parcels[k] ? zone.parcels[k].x - (cam() + BX) : null),
    zoneDone: () => Boolean(zone?.done),
    destroy() {
      cancelAnimationFrame(raf);
      life.dispose();
      host.innerHTML = '';
    },
  };
}
