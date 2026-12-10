import { LANE_R, SPAWN_AHEAD, sectorAt } from './constants.js';
import { shipById } from './ships.js';
import { C, FONT, rgba } from '../art/palette.js';
import { sprite, stamp } from '../art/sprites.js';
import { zeroPilot } from '../art/zero.js';
import { farPlanet, floatText, ink, makeStars, paintSky, sparkle, starPath } from '../art/space.js';

/**
 * Le rendu de « Saut d’orbite » au canevas 2D : dessiné en code, paramétré par l'état du monde, dans le regard de
 * l'accueil — ciel lavande et pêche, planète pâle au trait bleu, rochers `#c3cdf0`, étoiles jaunes, et ZÉRO à
 * califourchon sur sa fusée (art/zero.js), la tête en avant. Rien de sombre, pas de halo, pas de vignette.
 *
 * L'histoire : la tournée des planètes. Zéro livre autour de la planète (les petites maisons du bord) ; cinq tours et la
 * planète est livrée. Il attrape les étoiles que les habitants lui lancent et évite les cailloux.
 *
 * Caméra : la fusée reste EN BAS de l'orbite ; c'est le monde qui tourne. Un angle du monde α se place en
 * s = α − θ + π/2 (le bas de l'écran est π/2, l'axe y descend) : ce qui arrive vient de la GAUCHE et descend vers la
 * fusée, dont le nez pointe vers la gauche — le sens du jeu d'origine, que le propriétaire a demandé de garder
 * (2026-12-09 : « make the robot turning the other side as it was », « the direction of travel »). Tout se dessine
 * directement en coordonnées écran (`projectPoint`), Zéro et les textes compris. Choix verrouillé par `render.test.js`.
 *
 * La tête de Zéro est posée sur le point de contact (la fusée traîne derrière) : rien de son engin ne touche une étoile
 * ou un caillou avant lui.
 */

const TAU = Math.PI * 2;

/**
 * Position ÉCRAN d'un point du monde (angle α, rayon r en unités de R), le
 * vaisseau étant à l'angle θ : pur, testé. Un point devant le vaisseau
 * (α > θ) est à GAUCHE de l'axe, et rejoint le bas de l'orbite quand θ avance.
 */
export function projectPoint(alpha, theta, r, { cx, cy, R }) {
  const s = alpha - theta + Math.PI / 2;
  return [cx + Math.cos(s) * r * R, cy + Math.sin(s) * r * R];
}

/** Les planètes de la tournée, en couleurs pâles : [fond, motif, genre du motif]. */
const PLANETS = {
  mercury: ['#f3dccb', '#e4c2aa', 'crater'],
  venus: ['#ffe9b8', '#f6d38a', 'band'],
  earth: ['#bfe3fb', '#9ad5b0', 'land'],
  mars: ['#ffc9b5', '#f4a98f', 'crater'],
  jupiter: ['#fde3c8', '#f1c29a', 'band'],
  saturn: ['#fff0c2', '#f1d58a', 'band'],
  uranus: ['#cdeeee', '#a6dcdc', 'band'],
  neptune: ['#c9d6ff', '#a9bbf7', 'band'],
  deep: ['#e4defc', '#c9bff5', 'crater'],
};
const ROOFS = [C.coral, C.turq, C.sun, C.plum, C.leaf, C.rose];
const DOT = { gold: C.sun, cyan: '#8fdde0', red: C.coral, white: '#ffffff', orange: C.rose, blue: C.line, plum: C.plum };

/** La fusée : sa coque fait 188 unités sur les 290 du dessin ; on la veut longue de 0,30 R. */
const PILOT_W = 290;
const PILOT_H = 250;
const SHIP_LEN = 0.3;
/** Le point de contact dans le dessin : la tête de Zéro (x = +60 depuis le centre de la coque). */
const ANCHOR = { ax: (160 + 60) / PILOT_W, ay: 170 / PILOT_H };

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  let w = 0;
  let h = 0;
  let dpr = 1;
  let R = 100;
  let cx = 0;
  let cy = 0;
  const stars = makeStars(110, 20261209);

  function resize(width, height, ratio) {
    w = width;
    h = height;
    dpr = Math.min(ratio || 1, 2);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    canvas.style.width = `${w}px`;
    canvas.style.height = `${h}px`;
    // L'orbite tient dans l'écran avec les deux couloirs et la fusée, en portrait comme en paysage.
    R = Math.max(60, Math.min(w * 0.36, h * 0.34));
    cx = w / 2;
    cy = h / 2 + Math.min(h * 0.02, 14);
  }

  const view = () => ({ cx, cy, R });
  const at = (world, alpha, r) => projectPoint(alpha, world.theta, r, view());
  /** L'angle ÉCRAN d'un angle du monde. */
  const screenAngle = (world, alpha) => alpha - world.theta + Math.PI / 2;
  /** Un arc du monde, de α0 à α1 (α0 < α1), au rayon r. */
  function arc(world, r, a0, a1) {
    ctx.beginPath();
    ctx.arc(cx, cy, r * R, screenAngle(world, a0), screenAngle(world, a1));
  }

  function drawBackground(world, time, reduced) {
    paintSky(ctx, w, h, { stars, time, drift: -world.theta * R * 0.06, reduced });
    // Deux planètes lointaines, qui glissent à peine : le voyage.
    const slide = Math.sin(world.theta * 0.02) * 20;
    farPlanet(ctx, w * 0.1 + slide, h * 0.16, Math.min(w, h) * 0.06, { fill: C.pale, kind: 'ring' });
    farPlanet(ctx, w * 0.92 - slide, h * 0.8, Math.min(w, h) * 0.085, { fill: C.sky2, kind: 'moon', crater: C.peach });
    farPlanet(ctx, w * 0.84 + slide * 0.5, h * 0.12, Math.min(w, h) * 0.03, { fill: C.lilac });
  }

  function ringHalf(P, back) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(-0.32);
    ctx.scale(1, 0.3);
    ctx.beginPath();
    if (back) ctx.arc(0, 0, P * 1.62, Math.PI, TAU);
    else ctx.arc(0, 0, P * 1.62, 0, Math.PI);
    ctx.restore();
    ctx.lineCap = 'round';
    ctx.lineWidth = P * 0.2;
    ctx.strokeStyle = C.line;
    ctx.stroke();
    ctx.lineWidth = P * 0.2 - 7;
    ctx.strokeStyle = C.butter;
    ctx.stroke();
  }

  function drawPlanet(world, time) {
    const s = sectorAt(world.sector);
    const [fill, mark, kind] = PLANETS[s.id] ?? PLANETS.deep;
    const P = R * 0.42;
    const spin = -(world.theta * 0.12 + time * 0.02); // la planète tourne avec le monde : vers la fusée
    if (s.ring) ringHalf(P, true);

    // Les maisons de la tournée, plantées sur le bord, qui tournent avec la planète.
    for (let i = 0; i < 6; i++) {
      const a = spin + (i * TAU) / 6;
      ctx.save();
      ctx.translate(cx + Math.cos(a) * P * 0.98, cy + Math.sin(a) * P * 0.98);
      ctx.rotate(a + Math.PI / 2);
      const u = P * 0.1;
      ctx.beginPath();
      ctx.rect(-u * 0.8, -u * 1.5, u * 1.6, u * 1.6);
      ink(ctx, C.cream, { width: Math.max(2, u * 0.22) });
      ctx.beginPath();
      ctx.moveTo(-u * 1.15, -u * 1.45);
      ctx.lineTo(0, -u * 2.6);
      ctx.lineTo(u * 1.15, -u * 1.45);
      ctx.closePath();
      ink(ctx, ROOFS[i], { width: Math.max(2, u * 0.22) });
      ctx.fillStyle = C.line;
      ctx.fillRect(-u * 0.22, -u * 0.75, u * 0.44, u * 0.85);
      ctx.restore();
    }

    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, P, 0, TAU);
    ctx.fillStyle = fill;
    ctx.fill();
    ctx.clip();
    ctx.fillStyle = mark;
    if (kind === 'band') {
      for (let i = -3; i <= 3; i += 2) {
        const y = cy + i * P * 0.24 + Math.sin(spin * 2 + i) * P * 0.02;
        ctx.beginPath();
        ctx.ellipse(cx, y, P * 1.1, P * 0.085, 0, 0, TAU);
        ctx.fill();
      }
    } else {
      for (let i = 0; i < 6; i++) {
        const a = spin * 1.5 + i * 1.05;
        const depth = Math.cos(a);
        if (depth < -0.15) continue;
        const x = cx + Math.sin(a) * P * 0.82;
        const y = cy + Math.sin(i * 2.3) * P * 0.55;
        const k = P * (kind === 'land' ? 0.2 + (i % 3) * 0.07 : 0.09 + (i % 3) * 0.04);
        ctx.beginPath();
        ctx.ellipse(x, y, k * Math.max(0.25, depth + 0.2), k * (kind === 'land' ? 0.7 : 1), i, 0, TAU);
        ctx.fill();
      }
    }
    // Un reflet clair, en haut à gauche : la planète est ronde.
    ctx.fillStyle = rgba('#ffffff', 0.55);
    ctx.beginPath();
    ctx.ellipse(cx - P * 0.34, cy - P * 0.48, P * 0.36, P * 0.15, -0.5, 0, TAU);
    ctx.fill();
    ctx.restore();
    ctx.beginPath();
    ctx.arc(cx, cy, P, 0, TAU);
    ink(ctx, null, { width: Math.max(3, R * 0.016) });

    if (s.ring) ringHalf(P, false);
  }

  function drawLanes(world) {
    ctx.save();
    for (let l = 0; l < 2; l++) {
      const r = LANE_R[l] * R;
      const active = world.lane === l;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, TAU);
      ctx.lineWidth = R * 0.075;
      ctx.strokeStyle = rgba('#ffffff', active ? 0.6 : 0.3);
      ctx.stroke();
      // Le mouvement : des tirets bleus qui défilent avec le monde.
      ctx.setLineDash([R * 0.035, R * 0.075]);
      ctx.lineDashOffset = world.theta * r;
      ctx.lineCap = 'round';
      ctx.lineWidth = Math.max(2, R * 0.011);
      ctx.strokeStyle = rgba(C.line, active ? 0.75 : 0.28);
      ctx.stroke();
      ctx.setLineDash([]);
    }
    ctx.restore();
  }

  function fadeAhead(delta) {
    if (delta > SPAWN_AHEAD - 0.6) return Math.max(0, (SPAWN_AHEAD - delta) / 0.6);
    return 1;
  }

  /** Un caillou : la patate pâle de l'accueil, trait bleu, deux creux. */
  function drawRock(x, y, radius, shape, rot, fill, dark) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    const n = shape.length;
    const pt = (i) => {
      const a = ((i % n) / n) * TAU;
      const k = radius * (0.82 + (shape[i % n] - 0.82) * 0.7);
      return [Math.cos(a) * k, Math.sin(a) * k];
    };
    ctx.beginPath();
    for (let i = 0; i <= n; i++) {
      const [px, py] = pt(i);
      const [qx, qy] = pt(i + 1);
      const mx = (px + qx) / 2;
      const my = (py + qy) / 2;
      if (i === 0) ctx.moveTo(mx, my);
      else ctx.quadraticCurveTo(px, py, mx, my);
    }
    ctx.closePath();
    ink(ctx, fill, { width: Math.max(2, radius * 0.16) });
    ctx.fillStyle = dark;
    ctx.beginPath();
    ctx.arc(radius * 0.22, radius * 0.08, radius * 0.2, 0, TAU);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(-radius * 0.26, radius * 0.3, radius * 0.11, 0, TAU);
    ctx.fill();
    ctx.fillStyle = rgba('#ffffff', 0.7);
    ctx.beginPath();
    ctx.ellipse(-radius * 0.25, -radius * 0.38, radius * 0.24, radius * 0.1, -0.5, 0, TAU);
    ctx.fill();
    ctx.restore();
  }

  function drawObstacles(world, time) {
    for (const o of world.obstacles) {
      if (o.hit) continue;
      const delta = o.start - world.theta;
      if (delta > SPAWN_AHEAD + 0.1 || o.end < world.theta - 1.2) continue;
      const alpha = fadeAhead(delta);
      let laneR = LANE_R[o.lane];
      if (o.kind === 'comet' && o.hopped) {
        const k = Math.min(1, (world.t - o.hopStartT) / 0.22);
        laneR = LANE_R[o.fromLane] + (LANE_R[o.lane] - LANE_R[o.fromLane]) * k;
      }
      ctx.save();
      ctx.globalAlpha = alpha;

      if (o.kind === 'wall') {
        // Un tapis rose dessous : « ne passe pas ici ».
        arc(world, laneR, o.start, o.end);
        ctx.lineCap = 'round';
        ctx.lineWidth = R * 0.16;
        ctx.strokeStyle = rgba(C.coral, 0.2);
        ctx.stroke();
        const n = Math.max(3, Math.round((o.end - o.start) / 0.085));
        for (let i = 0; i <= n; i++) {
          const a = o.start + ((o.end - o.start) * i) / n;
          const [x, y] = at(world, a, laneR + Math.sin(i * 2.7) * 0.02);
          const k = o.shape[i % o.shape.length];
          drawRock(x, y, R * 0.05 * (0.75 + k * 0.5), o.shape, i + time * o.spin * 0.3, C.rock, C.rockD);
        }
      } else {
        const mid = (o.start + o.end) / 2;
        const [x, y] = at(world, mid, laneR);
        const radius = ((o.end - o.start) * laneR * R) / 2 + R * 0.012;
        if (o.kind === 'comet') {
          // La traîne (des bouffées qui s'effacent), puis — avant le saut — l'avertissement sur l'autre couloir.
          for (let i = 5; i >= 1; i--) {
            const [tx, ty] = at(world, mid + i * 0.07, laneR);
            ctx.beginPath();
            ctx.arc(tx, ty, radius * (1 - i * 0.14), 0, TAU);
            ctx.fillStyle = rgba(C.rose, 0.5 - i * 0.08);
            ctx.fill();
          }
          if (!o.hopped && delta < o.hopAt + 0.9) {
            const pulse = 0.5 + 0.5 * Math.sin(time * 18);
            ctx.save();
            ctx.globalAlpha = alpha * (0.35 + 0.65 * pulse);
            ctx.setLineDash([R * 0.035, R * 0.03]);
            arc(world, LANE_R[1 - o.lane], mid - 0.12, mid + 0.12);
            ctx.lineCap = 'round';
            ctx.lineWidth = R * 0.055;
            ctx.strokeStyle = C.coral;
            ctx.stroke();
            ctx.restore();
          }
          drawRock(x, y, radius, o.shape, time * o.spin, '#ffb9a3', '#f4947c');
        } else {
          drawRock(x, y, radius, o.shape, time * o.spin, C.rock, C.rockD);
        }
      }
      ctx.restore();
    }
  }

  function drawPickups(world, time) {
    for (const p of world.pickups) {
      if (p.taken) continue;
      const delta = p.at - world.theta;
      if (delta > SPAWN_AHEAD + 0.1 || delta < -0.8) continue;
      const alpha = fadeAhead(delta) * (p.missed ? 0.35 : 1);
      const [x, y] = at(world, p.at, LANE_R[p.lane]);
      ctx.save();
      ctx.globalAlpha = alpha;
      if (p.kind === 'shield') {
        // Une bulle : le bouclier.
        const r = R * 0.07 * (1 + 0.08 * Math.sin(time * 6));
        ctx.beginPath();
        ctx.arc(x, y, r, 0, TAU);
        ink(ctx, rgba(C.mint, 0.85), { width: Math.max(2.5, R * 0.012), line: C.turq });
        ctx.fillStyle = '#fff';
        ctx.beginPath();
        ctx.ellipse(x - r * 0.35, y - r * 0.4, r * 0.3, r * 0.14, -0.6, 0, TAU);
        ctx.fill();
        ctx.fillStyle = C.turq;
        sparkle(ctx, x + r * 0.1, y + r * 0.1, r * 0.42);
      } else {
        const size = R * 0.052 * (1 + 0.1 * Math.sin(time * 5 + p.at));
        starPath(ctx, x, y, size, -Math.PI / 2 + Math.sin(time * 2 + p.at) * 0.25);
        ink(ctx, C.sun, { width: Math.max(2, size * 0.2) });
        ctx.fillStyle = '#fff';
        ctx.beginPath();
        ctx.arc(x - size * 0.2, y - size * 0.22, size * 0.14, 0, TAU);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  /** La traînée : des bouffées qui s'effacent derrière la fusée. */
  function drawTrail(world, fx, ship, tail) {
    const pts = fx.trail;
    if (pts.length < 2) return;
    ctx.save();
    const rainbow = [C.coral, C.sun, C.leaf, C.turq, C.plum];
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i];
      if ((world.theta - p.theta) * p.r * R < tail) continue; // sous la fusée : rien
      const k = (i + 1) / pts.length;
      const [x, y] = at(world, p.theta, p.r);
      const color = ship.colors.trail === 'rainbow' ? rainbow[(i + Math.floor(world.t * 12)) % rainbow.length] : ship.colors.trail;
      ctx.globalAlpha = k * 0.75;
      ctx.beginPath();
      ctx.arc(x, y + Math.sin(i * 1.7) * R * 0.008, R * (ship.longTrail ? 0.036 : 0.027) * (0.35 + k * 0.65), 0, TAU);
      ctx.fillStyle = i % 3 === 0 ? '#ffffff' : color;
      ctx.fill();
    }
    ctx.restore();
  }

  function drawShip(world, ship, time) {
    const x = cx;
    const y = cy + world.r * R;
    const size = (R * SHIP_LEN * PILOT_W) / 188;
    const u = size / PILOT_W; // une unité du dessin, à l'écran
    const crashed = world.status === 'crashed';
    const flipping = world.flipT < 1 ? Math.sin(Math.PI * world.flipT) : 0;
    const dir = world.lane === 1 ? 1 : -1;
    const invuln = world.t < world.invulnUntil;
    const mood = crashed ? 'hurt' : flipping > 0.2 ? 'wow' : world.shield ? 'happy' : 'happy';
    const pic = sprite(`pilot:${ship.id}:${mood}`, () => zeroPilot(ship.id, mood, { cargo: true }), PILOT_W, PILOT_H);

    ctx.save();
    ctx.translate(x, y + (crashed ? Math.sin(time * 5) * R * 0.02 : Math.sin(time * 6) * R * 0.006));
    // Le dessin a le nez à droite : on le retourne, Zéro vole vers la GAUCHE. Le saut d'orbite le fait pencher comme
    // l'ancien vaisseau : nez relevé en gagnant l'orbite extérieure, nez baissé en revenant à l'intérieure.
    ctx.scale(-1, 1);
    ctx.rotate(crashed ? Math.sin(time * 4.2) * 0.3 : -dir * flipping * 0.4);
    if (invuln && Math.floor(time * 10) % 2 === 0) ctx.globalAlpha = 0.45;

    if (!crashed) {
      // La flamme : vacille, s'allonge avec la vitesse.
      const flick = 0.75 + 0.25 * Math.sin(time * 40) + 0.1 * Math.sin(time * 23);
      const len = u * (52 + world.omega * 16) * flick;
      const tx = -148 * u;
      ctx.beginPath();
      ctx.moveTo(tx, -15 * u);
      ctx.quadraticCurveTo(tx - len * 0.5, -13 * u, tx - len, 0);
      ctx.quadraticCurveTo(tx - len * 0.5, 13 * u, tx, 15 * u);
      ctx.closePath();
      ink(ctx, C.sun, { width: Math.max(2, 6 * u) });
      ctx.beginPath();
      ctx.moveTo(tx, -7 * u);
      ctx.quadraticCurveTo(tx - len * 0.3, 0, tx, 7 * u);
      ctx.closePath();
      ctx.fillStyle = '#fff';
      ctx.fill();
    }

    if (!stamp(ctx, pic, 0, 0, { size, ...ANCHOR })) {
      // Le dessin n'est pas encore prêt (quelques millisecondes) : une coque simple.
      ctx.beginPath();
      ctx.ellipse(-60 * u, 0, 94 * u, 40 * u, 0, 0, TAU);
      ink(ctx, C.cream, { width: Math.max(2, 9 * u) });
    }

    if (crashed) {
      // Sonné : trois étoiles tournent autour de sa tête.
      for (let i = 0; i < 3; i++) {
        const a = time * 5 + (i * TAU) / 3;
        starPath(ctx, 4 * u + Math.cos(a) * 46 * u, -130 * u + Math.sin(a) * 14 * u, 11 * u);
        ink(ctx, C.sun, { width: Math.max(1.5, 3 * u) });
      }
    } else if (world.shield) {
      ctx.beginPath();
      ctx.arc(-46 * u, -40 * u, 150 * u, 0, TAU);
      ctx.fillStyle = rgba(C.mint, 0.3);
      ctx.fill();
      ctx.lineWidth = Math.max(2.5, 6 * u);
      ctx.strokeStyle = rgba(C.turq, 0.7 + 0.3 * Math.sin(time * 8));
      ctx.stroke();
      ctx.fillStyle = rgba('#ffffff', 0.8);
      ctx.beginPath();
      ctx.ellipse(-110 * u, -130 * u, 34 * u, 12 * u, -0.7, 0, TAU);
      ctx.fill();
    }
    ctx.restore();
    return [x, y];
  }

  function drawParticles(fx) {
    ctx.save();
    for (const p of fx.particles) {
      const k = Math.max(0, p.life / p.max);
      ctx.globalAlpha = Math.min(1, k * 1.4);
      const r = p.size * (0.3 + k * 0.5);
      ctx.fillStyle = DOT[p.sprite] ?? DOT.white;
      if (p.sprite === 'gold') sparkle(ctx, p.x, p.y, r * 1.5);
      else {
        ctx.beginPath();
        ctx.arc(p.x, p.y, r, 0, TAU);
        ctx.fill();
      }
    }
    ctx.restore();
    for (const f of fx.floaters) {
      const k = f.life / f.max;
      floatText(ctx, f.text, f.x, f.y - (1 - k) * R * 0.25, { size: Math.round(R * (0.095 + (f.big ? 0.05 : 0))), color: f.color, font: FONT, alpha: Math.min(1, k * 1.6) });
    }
  }

  /**
   * Une image. `fx` porte ce qui n'est pas du monde : traînée, particules, secousse, éclair. Renvoie la position écran
   * de la fusée (pour les éclats).
   */
  function draw(world, fx, { shipId, time, reduced }) {
    const ship = shipById(shipId);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.direction = 'ltr';
    let ox = 0;
    let oy = 0;
    if (!reduced && fx.shake > 0.05) {
      ox = (Math.random() - 0.5) * fx.shake;
      oy = (Math.random() - 0.5) * fx.shake;
    }
    ctx.save();
    ctx.translate(ox, oy);
    drawBackground(world, time, reduced);
    drawPlanet(world, time);
    drawLanes(world);
    drawPickups(world, time);
    drawObstacles(world, time);
    drawTrail(world, fx, ship, R * SHIP_LEN * 0.82);
    const pos = drawShip(world, ship, time);
    drawParticles(fx);
    ctx.restore();
    if (!reduced && fx.flash > 0.01) {
      ctx.fillStyle = fx.flashColor ?? '#ffffff';
      ctx.globalAlpha = Math.min(0.45, fx.flash);
      ctx.fillRect(0, 0, w, h);
      ctx.globalAlpha = 1;
    }
    return pos;
  }

  /** Position écran d'un objet du monde (pour poser un éclat là où l'étoile a été prise). */
  function project(world, alpha, laneR) {
    return projectPoint(alpha, world.theta, laneR, view());
  }

  return { resize, draw, project, get radius() { return R; } };
}
