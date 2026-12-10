import { ENEMIES, PLANET_HEALTH, PLANET_R, SCHEDULE, SLOTS, SPAWN_R, TURRETS, enemiesIn } from './constants.js';
import { enemyPos, nextWaveIn } from './sim.js';
import { C, FONT, rgba } from '../art/palette.js';
import { sprite, stamp } from '../art/sprites.js';
import { farPlanet, floatText, ink, makeStars, paintSky, roundRect, sparkle } from '../art/space.js';
import { MACHINE_BOX, MACHINE_LOOK, MACHINE_R, junkSvg, machineBaseSvg, machineHeadSvg } from '../art/defenseArt.js';
import { zeroPilot } from '../art/zero.js';

/**
 * Le rendu de « Défense de la planète » au canevas 2D, dessiné en code, sans image.
 *
 * L'HISTOIRE : des déchets de l'espace (canettes, écrous, satellites morts, caisses sous bulle, une épave à chaque
 * cinquième vague) dérivent en spirale vers la planète. Zéro tient son poste à côté d'elle, sur sa fusée, et file poser
 * une machine de tri sur le plot que l'élève choisit. Ce que la planète reçoit la salit ; à zéro, elle est sous les déchets.
 *
 * Le plateau est un disque centré : la planète au milieu, deux anneaux de plots, le bord d'où viennent les déchets (il
 * peut déborder de l'écran en haut et en bas : les chevrons, eux, restent visibles). Avant chaque vague, des chevrons
 * qui pulsent montrent D'OÙ elle viendra — l'élève place ses machines en conséquence.
 *
 * Le look est celui de la salle (STUDENT_HUB.md) : ciel pâle, aplats, trait bleu épais, rien de sombre, aucun halo
 * additif. Le texte du canevas est navy sur un liseré blanc.
 */
const TAU = Math.PI * 2;
const PILOT_W = 290;
const PILOT_H = 250;
/** Le poste de Zéro, à droite de la planète, entre deux plots (unités du plateau). */
const POST = [0.4, 0.02];
const ROOFS = [C.coral, C.sun, C.turq, C.plum, C.leaf];

const ease = (k) => (k < 0.5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2);

export function createDefenseRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  let w = 0;
  let h = 0;
  let dpr = 1;
  let S = 100;
  let cx = 0;
  let cy = 0;
  const stars = makeStars(70, 21);

  function resize(width, height, ratio) {
    w = width;
    h = height;
    dpr = Math.min(ratio || 1, 2);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    canvas.style.width = `${w}px`;
    canvas.style.height = `${h}px`;
    // L'anneau extérieur, sa portée et les chevrons tiennent à l'écran ; le bord d'apparition peut déborder.
    S = Math.max(80, Math.min(w / 2, (h - 60) / 2));
    cx = w / 2;
    cy = h / 2;
  }

  const P = (x, y) => [cx + x * S, cy + y * S];

  function background(time, game, reduced) {
    paintSky(ctx, w, h, { stars, time, reduced });
    farPlanet(ctx, w * 0.07, h * 0.86, Math.min(w, h) * 0.075, { fill: C.peach, kind: 'moon', crater: '#ffbfa8' });
    farPlanet(ctx, w * 0.93, h * 0.3, Math.min(w, h) * 0.045, { fill: C.pale, kind: 'ring' });

    // Le bord d'où viennent les déchets.
    ctx.beginPath();
    ctx.arc(cx, cy, SPAWN_R * 0.97 * S, 0, TAU);
    ctx.setLineDash([S * 0.02, S * 0.04]);
    ctx.lineWidth = 2;
    ctx.strokeStyle = rgba(C.coral, 0.3);
    ctx.stroke();

    // Les deux anneaux des plots.
    ctx.setLineDash([S * 0.018, S * 0.03]);
    for (const r of [0.42, 0.72]) {
      ctx.beginPath();
      ctx.arc(cx, cy, r * S, 0, TAU);
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = rgba('#ffffff', 0.85);
      ctx.stroke();
    }
    ctx.setLineDash([]);

    // D'où viendra la prochaine vague : des chevrons pendant la respiration.
    const soon = nextWaveIn(game);
    if (game.status === 'running' && soon <= SCHEDULE.breather + 0.5) {
      const pulse = reduced ? 0.7 : 0.5 + 0.5 * Math.sin(time * 8);
      for (const e of game.nextEntries) {
        for (let i = 0; i < 3; i++) {
          const r = 0.98 - i * 0.075 - (reduced ? 0 : 0.02 * pulse);
          const [x, y] = P(Math.cos(e.a) * r, Math.sin(e.a) * r);
          ctx.save();
          ctx.translate(x, y);
          ctx.rotate(e.a + Math.PI);
          ctx.globalAlpha = (0.45 + 0.5 * pulse) * (1 - i * 0.22);
          ctx.beginPath();
          ctx.moveTo(-S * 0.022, -S * 0.04);
          ctx.lineTo(S * 0.03, 0);
          ctx.lineTo(-S * 0.022, S * 0.04);
          ctx.lineCap = 'round';
          ctx.lineJoin = 'round';
          ctx.lineWidth = Math.max(5, S * 0.022);
          ctx.strokeStyle = '#fff';
          ctx.stroke();
          ctx.lineWidth = Math.max(2.5, S * 0.012);
          ctx.strokeStyle = C.coral;
          ctx.stroke();
          ctx.restore();
        }
      }
    }
  }

  function planet(game, time, fx) {
    const R = PLANET_R * S;
    const fallen = game.status === 'fallen';

    // La planète propre : un anneau autour d'elle (vert, jaune, rose).
    const ratio = Math.max(0, game.health / PLANET_HEALTH);
    const ringR = R * 1.46;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(cx, cy, ringR, 0, TAU);
    ctx.lineWidth = Math.max(7, S * 0.03);
    ctx.strokeStyle = C.line;
    ctx.stroke();
    ctx.lineWidth = Math.max(4, S * 0.03 - 5);
    ctx.strokeStyle = '#fff';
    ctx.stroke();
    if (ratio > 0) {
      ctx.beginPath();
      ctx.arc(cx, cy, ringR, -Math.PI / 2, -Math.PI / 2 + TAU * ratio);
      ctx.strokeStyle = ratio > 0.5 ? C.leaf : ratio > 0.25 ? C.sunD : C.coral;
      ctx.stroke();
    }

    // Ses maisons, sur le bord, qui tournent avec elle.
    const spin = time * 0.12;
    for (let i = 0; i < 5; i++) {
      const a = spin + (i / 5) * TAU;
      ctx.save();
      ctx.translate(cx + Math.cos(a) * R * 0.97, cy + Math.sin(a) * R * 0.97);
      ctx.rotate(a + Math.PI / 2);
      const u = R * 0.105;
      ctx.beginPath();
      ctx.rect(-u, -u * 1.5, u * 2, u * 1.7);
      ink(ctx, '#fff', { width: 2.2 });
      ctx.beginPath();
      ctx.moveTo(-u * 1.35, -u * 1.5);
      ctx.lineTo(0, -u * 2.9);
      ctx.lineTo(u * 1.35, -u * 1.5);
      ctx.closePath();
      ink(ctx, ROOFS[i], { width: 2.2 });
      ctx.restore();
    }

    // Le globe : une mer pâle, des terres vertes qui passent.
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, R, 0, TAU);
    ctx.clip();
    ctx.fillStyle = '#d9f1f5';
    ctx.fillRect(cx - R, cy - R, R * 2, R * 2);
    ctx.fillStyle = fallen ? C.rock : C.grass;
    for (let i = 0; i < 4; i++) {
      const a = time * 0.15 + i * 1.6;
      if (Math.cos(a) < -0.2) continue;
      ctx.beginPath();
      ctx.ellipse(cx + Math.cos(a) * R * 0.5, cy + Math.sin(i * 2.2) * R * 0.45, R * 0.27 * Math.max(0.2, Math.cos(a) + 0.3), R * 0.18, i, 0, TAU);
      ctx.fill();
    }
    ctx.fillStyle = rgba('#ffffff', 0.55);
    ctx.beginPath();
    ctx.ellipse(cx - R * 0.34, cy - R * 0.44, R * 0.36, R * 0.15, -0.6, 0, TAU);
    ctx.fill();
    if (fallen) {
      // Sous les déchets : des tas gris-bleu.
      ctx.fillStyle = C.rockD;
      for (const [dx, dy, k] of [[-0.4, 0.2, 0.34], [0.3, -0.25, 0.3], [0.1, 0.5, 0.28], [-0.2, -0.5, 0.22], [0.55, 0.3, 0.2]]) {
        ctx.beginPath();
        ctx.arc(cx + dx * R, cy + dy * R, k * R, 0, TAU);
        ctx.fill();
      }
    }
    if (fx.planetHit > 0) {
      ctx.fillStyle = rgba(C.rose, Math.min(0.55, fx.planetHit));
      ctx.fillRect(cx - R, cy - R, R * 2, R * 2);
    }
    ctx.restore();
    ctx.beginPath();
    ctx.arc(cx, cy, R, 0, TAU);
    ink(ctx, null, { width: Math.max(3, S * 0.012) });

    // Après un grand nettoyage : une bulle la protège un instant.
    if (game.t < game.invulnUntil) {
      ctx.beginPath();
      ctx.arc(cx, cy, R * 1.9 + Math.sin(time * 10) * 2, 0, TAU);
      ctx.fillStyle = rgba(C.turq, 0.12);
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.setLineDash([8, 7]);
      ctx.strokeStyle = C.turq;
      ctx.stroke();
      ctx.setLineDash([]);
    }
  }

  function slots(game, ui, time, reduced) {
    const cheapest = Math.min(...[...game.unlocked].map((t) => TURRETS[t].cost));
    for (const s of SLOTS) {
      const [x, y] = P(s.x, s.y);
      const r = S * 0.058;
      const selected = ui.selected === s.id;
      if (!game.turrets.get(s.id)) {
        const affordable = game.crystals >= cheapest;
        const tone = selected ? C.sunD : affordable ? C.line : C.rockD;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, TAU);
        ctx.fillStyle = rgba('#ffffff', selected ? 1 : 0.78);
        ctx.fill();
        ctx.setLineDash([5, 5]);
        ctx.lineWidth = selected ? 3.5 : 2.5;
        ctx.strokeStyle = tone;
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.lineCap = 'round';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(x - r * 0.38, y);
        ctx.lineTo(x + r * 0.38, y);
        ctx.moveTo(x, y - r * 0.38);
        ctx.lineTo(x, y + r * 0.38);
        ctx.stroke();
      }
      if (selected) {
        ctx.beginPath();
        ctx.arc(x, y, r * 1.5 + (reduced ? 0 : Math.sin(time * 6) * 2), 0, TAU);
        ctx.lineWidth = 3.5;
        ctx.strokeStyle = C.sunD;
        ctx.stroke();
      }
    }
  }

  function turrets(game, ui, time, fx) {
    for (const t of game.turrets.values()) {
      const def = TURRETS[t.type];
      const look = MACHINE_LOOK[t.type];
      const [x, y] = P(t.x, t.y);
      const born = fx.born?.get(t.id) ?? 0;
      const r = S * 0.062 * (1 + 0.4 * Math.max(0, born) / 0.3);
      const range = def.range[t.level - 1] * S;
      if (ui.selected === t.id || ui.preview?.slot === t.id) {
        ctx.beginPath();
        ctx.arc(x, y, range, 0, TAU);
        ctx.fillStyle = rgba(look.colour, 0.1);
        ctx.fill();
        ctx.setLineDash([9, 7]);
        ctx.lineWidth = 2.5;
        ctx.strokeStyle = look.colour;
        ctx.stroke();
        ctx.setLineDash([]);
      }
      if (t.type === 'frost') {
        ctx.beginPath();
        ctx.arc(x, y, range, 0, TAU);
        ctx.fillStyle = rgba(C.turq, 0.07 + 0.03 * Math.sin(time * 2));
        ctx.fill();
      }
      const size = (r / MACHINE_R) * MACHINE_BOX;
      const aim = t.type === 'pulse' ? time * 2 : t.type === 'tesla' ? -time * 3 : t.aim ?? 0;
      const okBase = stamp(ctx, sprite(`machine:base:${t.type}`, () => machineBaseSvg(t.type), MACHINE_BOX, MACHINE_BOX), x, y, { size });
      const okHead = stamp(ctx, sprite(`machine:head:${t.type}`, () => machineHeadSvg(t.type), MACHINE_BOX, MACHINE_BOX), x, y, { size, rot: aim });
      if (!okBase || !okHead) {
        // Le dessin n'est pas encore prêt : un plot tout simple.
        ctx.beginPath();
        ctx.arc(x, y, r, 0, TAU);
        ink(ctx, '#fff', { width: 3 });
        ctx.beginPath();
        ctx.arc(x, y, r * 0.42, 0, TAU);
        ink(ctx, look.colour, { width: 2.5 });
      }
      // Son rang : des pastilles.
      for (let i = 0; i < t.level; i++) {
        ctx.beginPath();
        ctx.arc(x - (t.level - 1) * r * 0.28 + i * r * 0.56, y + r * 1.28, Math.max(3.5, r * 0.19), 0, TAU);
        ink(ctx, C.sun, { width: 2 });
      }
    }
  }

  /**
   * Zéro : à son poste, à droite de la planète, debout sur sa fusée (jamais la tête en bas) ; il se tourne vers le
   * déchet le plus proche, et quand une machine est posée il file jusqu'au plot, puis revient.
   */
  function zero(game, time, fx, reduced) {
    let x = POST[0];
    let y = POST[1] + (reduced ? 0 : Math.sin(time * 2.2) * 0.008);
    let near = null;
    for (const e of game.enemies) if (!near || e.r < near.r) near = e;
    let left = near ? enemyPos(near)[0] < x : false;
    let tilt = reduced ? 0 : Math.sin(time * 1.7) * 0.05;
    let mood = fx.planetHit > 0.15 || game.status === 'fallen' ? 'hurt' : game.enemies.some((e) => e.kind === 'boss') ? 'wow' : 'happy';
    const c = fx.courier;
    const slot = c && SLOTS.find((s) => s.id === c.slot);
    if (slot) {
      const out = c.t < 0.75;
      const k = ease(c.t < 0.32 ? c.t / 0.32 : out ? 1 : Math.max(0, 1 - (c.t - 0.75) / 0.35));
      const tx = slot.x;
      const ty = slot.y - 0.1; // juste au-dessus du plot : la machine reste visible
      left = out ? tx < POST[0] : tx > POST[0];
      tilt = (left ? 1 : -1) * 0.22 * Math.sin(Math.PI * k) * (out ? 1 : -1);
      x += (tx - x) * k;
      y += (ty - y) * k;
      if (mood === 'happy') mood = 'focus';
    }
    const [px, py] = P(x, y);
    const size = S * 0.25;
    const u = size / PILOT_W;
    ctx.save();
    ctx.translate(px, py);
    if (left) ctx.scale(-1, 1);
    ctx.rotate(tilt);
    if (game.status !== 'fallen') {
      const flick = 0.75 + 0.25 * Math.sin(time * 38);
      const len = u * 50 * flick * (slot ? 1.9 : 1);
      const tx = -122 * u;
      ctx.beginPath();
      ctx.moveTo(tx, -14 * u);
      ctx.quadraticCurveTo(tx - len * 0.5, -12 * u, tx - len, 0);
      ctx.quadraticCurveTo(tx - len * 0.5, 12 * u, tx, 14 * u);
      ctx.closePath();
      ink(ctx, C.sun, { width: Math.max(1.5, 6 * u) });
    }
    stamp(ctx, sprite(`pilot:sahm:${mood}`, () => zeroPilot('sahm', mood), PILOT_W, PILOT_H), 0, 0, { size, ax: 160 / PILOT_W, ay: 170 / PILOT_H });
    ctx.restore();
  }

  function enemies(game, time) {
    for (const e of game.enemies) {
      const def = ENEMIES[e.kind];
      const [ex, ey] = enemyPos(e);
      const [x, y] = P(ex, ey);
      const size = def.size * S;
      // Il dérive vers l'intérieur, en spirale, et tourne un peu sur lui-même.
      const heading = Math.atan2(-ey, -ex) + e.spin * 0.5 + (e.kind === 'boss' ? 0 : Math.sin(time * 2 + e.id) * 0.35);
      const drawn = size * (e.kind === 'swarm' ? 3.6 : e.kind === 'boss' ? 2.5 : 3.1);
      if (!stamp(ctx, sprite(`junk:${e.kind}`, () => junkSvg(e.kind), 100, 100), x, y, { size: drawn, rot: heading })) {
        ctx.beginPath();
        ctx.arc(x, y, size, 0, TAU);
        ink(ctx, C.rock, { width: 2 });
      }
      if (e.slow > 0) {
        // Givré : une coque de glace.
        ctx.beginPath();
        ctx.arc(x, y, drawn * 0.56, 0, TAU);
        ctx.fillStyle = rgba('#bff0f3', 0.5);
        ctx.fill();
        ctx.lineWidth = 2;
        ctx.strokeStyle = C.turq;
        ctx.stroke();
      }
      if (e.hp < e.maxHp) {
        const bw = Math.max(22, size * 2.2);
        const by = y - drawn * 0.5 - 9;
        roundRect(ctx, x - bw / 2, by, bw, 6, 3);
        ink(ctx, '#fff', { width: 1.5 });
        const k = Math.max(0, e.hp / e.maxHp);
        if (k > 0.04) {
          roundRect(ctx, x - bw / 2 + 1, by + 1, (bw - 2) * k, 4, 2);
          ctx.fillStyle = k > 0.5 ? C.leaf : C.coral;
          ctx.fill();
        }
      }
    }
  }

  const beam = (x1, y1, x2, y2, colour, width) => {
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.lineCap = 'round';
    ctx.lineWidth = width;
    ctx.strokeStyle = colour;
    ctx.stroke();
    ctx.lineWidth = Math.max(1, width * 0.36);
    ctx.strokeStyle = '#fff';
    ctx.stroke();
  };

  function beams(game, time) {
    for (const t of game.turrets.values()) {
      if (t.type !== 'laser' || !t.target) continue;
      const target = game.enemies.find((e) => e.id === t.target);
      if (!target) continue;
      const [x1, y1] = P(t.x, t.y);
      const [x2, y2] = P(...enemyPos(target));
      beam(x1, y1, x2, y2, C.rose, Math.max(3.5, S * (0.011 + 0.004 * t.level)) * (0.85 + 0.15 * Math.sin(time * 30)));
      ctx.fillStyle = '#fff';
      sparkle(ctx, x2, y2, S * 0.026 * (0.8 + 0.3 * Math.sin(time * 24)));
    }
  }

  function effects(fx) {
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    for (const e of fx.effects) {
      const k = e.life / e.max;
      ctx.globalAlpha = Math.max(0, Math.min(1, k * 1.4));
      if (e.type === 'rail') {
        beam(...P(e.x1, e.y1), ...P(e.x2, e.y2), C.leaf, Math.max(3, S * 0.02) * k + 1.5);
      } else if (e.type === 'tesla') {
        ctx.beginPath();
        e.points.forEach(([px, py], i) => {
          const [x, y] = P(px, py);
          if (i === 0) ctx.moveTo(x, y);
          else {
            const [ox, oy] = P(...e.points[i - 1]);
            ctx.lineTo((ox + x) / 2 + (Math.random() - 0.5) * S * 0.045, (oy + y) / 2 + (Math.random() - 0.5) * S * 0.045);
            ctx.lineTo(x, y);
          }
        });
        ctx.lineWidth = 5;
        ctx.strokeStyle = C.plum;
        ctx.stroke();
        ctx.lineWidth = 1.8;
        ctx.strokeStyle = '#fff';
        ctx.stroke();
      } else if (e.type === 'pulse') {
        const [x, y] = P(e.x, e.y);
        ctx.beginPath();
        ctx.arc(x, y, e.range * S * (1.1 - k * 0.6), 0, TAU);
        ctx.lineWidth = 5 * k + 1.5;
        ctx.strokeStyle = e.colour ?? C.sunD;
        ctx.stroke();
      } else if (e.type === 'burst') {
        // Recyclé : un rond qui s'ouvre, des éclats qui partent.
        const [x, y] = P(e.x, e.y);
        const r = e.size * S * (1.5 - k);
        ctx.beginPath();
        ctx.arc(x, y, r * 0.7, 0, TAU);
        ctx.lineWidth = 3.5 * k + 1;
        ctx.strokeStyle = C.sunD;
        ctx.stroke();
        ctx.fillStyle = C.sun;
        for (let i = 0; i < 5; i++) {
          const a = (i / 5) * TAU + e.size * 40;
          sparkle(ctx, x + Math.cos(a) * r, y + Math.sin(a) * r, Math.max(4, e.size * S * 0.5) * k + 2);
        }
      }
    }
    ctx.restore();
    for (const f of fx.floaters) {
      const k = f.life / f.max;
      const [x, y] = P(f.x, f.y);
      floatText(ctx, f.text, x, y - (1 - k) * S * 0.1, { size: Math.round(S * (f.big ? 0.085 : 0.058)), color: f.color ?? C.ink, font: FONT, alpha: Math.min(1, k * 1.6) });
    }
  }

  function draw(game, fx, ui, { time, reduced }) {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (!reduced && fx.shake > 0.1) ctx.translate((Math.random() - 0.5) * fx.shake, (Math.random() - 0.5) * fx.shake);
    background(time, game, reduced);
    slots(game, ui, time, reduced);
    planet(game, time, fx);
    turrets(game, ui, time, fx);
    zero(game, time, fx, reduced);
    enemies(game, time);
    beams(game, time);
    effects(fx);
    if (!reduced && fx.flash > 0.02) {
      ctx.globalAlpha = Math.min(0.32, fx.flash);
      ctx.fillStyle = C.rose;
      ctx.fillRect(-20, -20, w + 40, h + 40);
      ctx.globalAlpha = 1;
    }
  }

  /** Coordonnées écran → plateau (pour le toucher). */
  function unproject(px, py) {
    return [(px - cx) / S, (py - cy) / S];
  }

  return { resize, draw, unproject, project: P, get scale() { return S; } };
}

/** Ce qu'une vague apporte, pour la bannière (« 10 déchets · une épave »). */
export function waveInfo(k) {
  return { enemies: enemiesIn(k), boss: k % SCHEDULE.bossEvery === 0 };
}
