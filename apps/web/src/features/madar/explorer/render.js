import { H, PHYSICS } from './sim.js';
import { C, FONT, rgba } from '../art/palette.js';
import { sprite, stamp, svgDoc } from '../art/sprites.js';
import { farPlanet, floatText, ink, makeStars, paintSky, roundRect, sparkle, starPath } from '../art/space.js';
import { rocketBody, zeroWalker } from '../art/zero.js';

/**
 * Écran ← monde : x croissant vers la DROITE (la sortie se lit de gauche à
 * droite, comme la page). `camX` est le bord gauche de la vue, en tuiles.
 */
export const screenX = (x, camX, T) => (x - camX) * T;

/**
 * Le rendu de « L’explorateur » au canevas 2D — tout est dessiné en code.
 *
 * L'HISTOIRE : la sortie de sciences. Zéro, à pied, ramasse des cristaux pour le labo du collège sur la Lune, sur Mars
 * et dans la nébuleuse ; il saute sur les bestioles vertes et les drones, évite celles qui piquent, passe la balise et
 * rejoint la fusée avant la fin du chrono.
 *
 * La sortie se lit de GAUCHE à DROITE, comme la page : l'avant (x croissant) est dessiné vers la droite de l'écran. La
 * caméra garde Zéro au tiers gauche, pour voir ce qui vient. La taille d'une tuile suit l'écran.
 *
 * Le look est celui de la salle (STUDENT_HUB.md) : ciel pâle, sol en aplat au trait bleu, rien de sombre, aucun halo.
 * Ce qui blesse est rose (pics, mare, bestiole à piquants) ; ce qu'on ramasse est turquoise ou jaune.
 */
const THEMES = {
  moon: { sky: [C.sky0, C.sky1, C.sky2], ground: '#d3dcff', speck: C.rockD, band: '#ffffff', hill: '#e1e7ff', far: C.peach },
  mars: { sky: ['#ffe9dd', '#ffe3d3', '#fff1e0'], ground: '#ffcdb8', speck: '#ffb39a', band: '#fff4ec', hill: '#ffdccf', far: C.pale },
  nebula: { sky: ['#dcd6fd', '#ecdcfb', '#fde4ee'], ground: '#cfc6fb', speck: '#b9adf5', band: '#f6f3ff', hill: '#e0daff', far: C.blush },
};
const TAU = Math.PI * 2;
const ZW = 150;
const ZH = 200;

export function createExplorerRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  let w = 0;
  let h = 0;
  let dpr = 1;
  let T = 32;
  let top = 0;
  let camX = 0;
  let reserveBottom = 0;
  const stars = makeStars(60, 4242);
  const hills = Array.from({ length: 24 }, (_, i) => ({ x: i * 0.11 + ((i * 37) % 10) * 0.005, r: 0.08 + ((i * 53) % 10) * 0.01 }));

  function resize(width, height, ratio, bottomReserve = 0) {
    w = width;
    h = height;
    reserveBottom = bottomReserve;
    dpr = Math.min(ratio || 1, 2);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    canvas.style.width = `${w}px`;
    canvas.style.height = `${h}px`;
    const avail = h - reserveBottom - 64;
    T = Math.max(18, Math.min(avail / H, w / 11));
    top = 64 + Math.max(0, (avail - T * H) / 2);
  }

  const sx = (x) => screenX(x, camX, T);
  const sy = (y) => top + y * T;
  const lineW = () => Math.max(2.5, T * 0.07);

  function follow(g, dt) {
    const visible = w / T;
    const target = g.player.x + PHYSICS.playerW / 2 - visible * 0.32;
    const clamped = Math.max(0, Math.min(g.width - visible, target));
    camX += (clamped - camX) * Math.min(1, dt * 8);
    if (Math.abs(clamped - camX) > visible) camX = clamped;
  }

  function background(g, time, theme, reduced) {
    // Le décor défile dans le même sens que la sortie, plus lentement (parallaxe).
    paintSky(ctx, w, h, { stars, time, drift: camX * T * 0.05, top: theme.sky[0], mid: theme.sky[1], bottom: theme.sky[2], reduced });
    farPlanet(ctx, w * 0.78 - camX * T * 0.02, h * 0.2, h * 0.13, { fill: theme.far, kind: g.world === 'moon' ? 'moon' : 'ring', crater: '#ffbfa8' });
    farPlanet(ctx, w * 0.2 - camX * T * 0.012, h * 0.13, h * 0.04, { fill: '#ffffff' });
    // Des collines lointaines.
    ctx.fillStyle = theme.hill;
    const base = sy(H - 2);
    for (const hl of hills) {
      const span = w * 2.2;
      const x = (((hl.x * w * 2 - camX * T * 0.3) % span) + span) % span - w * 0.1;
      ctx.beginPath();
      ctx.arc(x, base, hl.r * h, Math.PI, 0);
      ctx.fill();
    }
  }

  const solid = (g, x, y) => y >= 0 && y < H && x >= 0 && x < g.width && g.grid[y][x] === '#';

  function tiles(g, time, theme) {
    const x0 = Math.max(0, Math.floor(camX) - 1);
    const x1 = Math.min(g.width - 1, Math.ceil(camX + w / T) + 1);
    const lw = lineW();
    // Le sol d'abord (aplat), puis son trait bleu sur les bords libres : un seul dessin, pas une grille.
    for (let y = 0; y < H; y++) {
      for (let x = x0; x <= x1; x++) {
        if (g.grid[y][x] !== '#') continue;
        const X = sx(x);
        const Y = sy(y);
        ctx.fillStyle = theme.ground;
        ctx.fillRect(X - 0.5, Y - 0.5, T + 1, T + 1);
        if ((x * 7 + y * 3) % 5 === 0) {
          ctx.fillStyle = theme.speck;
          ctx.beginPath();
          ctx.arc(X + T * 0.35, Y + T * 0.62, T * 0.11, 0, TAU);
          ctx.fill();
        }
        if (!solid(g, x, y - 1)) {
          ctx.fillStyle = theme.band;
          ctx.fillRect(X - 0.5, Y, T + 1, T * 0.2);
        }
      }
    }
    ctx.lineCap = 'round';
    ctx.lineWidth = lw;
    ctx.strokeStyle = C.line;
    ctx.beginPath();
    for (let y = 0; y < H; y++) {
      for (let x = x0; x <= x1; x++) {
        if (g.grid[y][x] !== '#') continue;
        const X = sx(x);
        const Y = sy(y);
        if (!solid(g, x, y - 1)) { ctx.moveTo(X, Y); ctx.lineTo(X + T, Y); }
        if (!solid(g, x - 1, y) && x > 0) { ctx.moveTo(X, Y); ctx.lineTo(X, Y + T); }
        if (!solid(g, x + 1, y) && x < g.width - 1) { ctx.moveTo(X + T, Y); ctx.lineTo(X + T, Y + T); }
        if (!solid(g, x, y + 1) && y < H - 1) { ctx.moveTo(X, Y + T); ctx.lineTo(X + T, Y + T); }
      }
    }
    ctx.stroke();

    for (let y = 0; y < H; y++) {
      for (let x = x0; x <= x1; x++) {
        const ch = g.grid[y][x];
        if (ch === '.' || ch === '#') continue;
        const X = sx(x);
        const Y = sy(y);
        if (ch === 'B') {
          // Une caisse du labo : blanche, rivetée.
          roundRect(ctx, X + 1.5, Y + 1.5, T - 3, T - 3, T * 0.14);
          ink(ctx, '#fff', { width: lw });
          ctx.fillStyle = C.rockD;
          for (const [a, b] of [[0.24, 0.24], [0.76, 0.24], [0.24, 0.76], [0.76, 0.76]]) {
            ctx.beginPath();
            ctx.arc(X + T * a, Y + T * b, T * 0.055, 0, TAU);
            ctx.fill();
          }
        } else if (ch === '?' || ch === 'P' || ch === 'U') {
          // Une boîte à surprise : une étoile (des points) ou une bulle (le bouclier) ; vide, elle pâlit.
          const used = ch === 'U';
          const bounce = used ? 0 : Math.sin(time * 4 + x) * T * 0.03;
          roundRect(ctx, X + 1.5, Y + 1.5 + bounce, T - 3, T - 3, T * 0.16);
          ink(ctx, used ? C.tint : ch === 'P' ? C.mint : C.butter, { width: lw, line: used ? C.rockD : ch === 'P' ? C.turq : C.sunD });
          if (!used && ch === 'P') {
            ctx.beginPath();
            ctx.arc(X + T / 2, Y + T / 2 + bounce, T * 0.24, 0, TAU);
            ink(ctx, '#fff', { width: lw * 0.8, line: C.turq });
          } else if (!used) {
            starPath(ctx, X + T / 2, Y + T / 2 + bounce, T * 0.27);
            ink(ctx, C.sun, { width: lw * 0.7 });
          }
        } else if (ch === '=') {
          // Une passerelle : on la traverse par-dessous.
          roundRect(ctx, X - 0.5, Y, T + 1, T * 0.24, T * 0.08);
          ink(ctx, '#fff', { width: lw * 0.8 });
        } else if (ch === 'S') {
          // Un ressort.
          ctx.strokeStyle = C.line;
          ctx.lineWidth = lw;
          ctx.lineJoin = 'round';
          ctx.beginPath();
          for (let i = 0; i <= 4; i++) ctx.lineTo(X + T * (i % 2 ? 0.78 : 0.22), Y + T * (0.46 + i * 0.13));
          ctx.stroke();
          roundRect(ctx, X + T * 0.08, Y + T * 0.3, T * 0.84, T * 0.16, T * 0.06);
          ink(ctx, C.sun, { width: lw * 0.8 });
        } else if (ch === '^') {
          // Des pics : roses, comme tout ce qui blesse.
          ctx.beginPath();
          ctx.moveTo(X, Y + T);
          for (let i = 0; i < 3; i++) {
            ctx.lineTo(X + T * (i / 3 + 1 / 6), Y + T * 0.42);
            ctx.lineTo(X + T * ((i + 1) / 3), Y + T);
          }
          ctx.closePath();
          ink(ctx, C.rose, { width: lw * 0.8, line: C.coral });
        } else if (ch === '~') {
          // Une mare qui colle : rose, sa surface ondule.
          const surface = y === 0 || g.grid[y - 1][x] !== '~';
          const wave = surface ? Math.sin(time * 3 + x) * T * 0.06 : 0;
          ctx.fillStyle = C.rose;
          ctx.fillRect(X - 0.5, Y + (surface ? T * 0.18 + wave : -0.5), T + 1, T + 1);
          if (surface) {
            ctx.strokeStyle = C.coral;
            ctx.lineWidth = lw;
            ctx.beginPath();
            ctx.moveTo(X, Y + T * 0.18 + wave);
            ctx.quadraticCurveTo(X + T / 2, Y + T * 0.18 - wave * 2, X + T, Y + T * 0.18 + Math.sin(time * 3 + x + 1) * T * 0.06);
            ctx.stroke();
            ctx.fillStyle = '#fff';
            ctx.beginPath();
            ctx.arc(X + T * 0.3, Y + T * 0.5 + wave, T * 0.06, 0, TAU);
            ctx.fill();
          }
        }
      }
    }
  }

  function crystal(x, y, r, lw) {
    ctx.beginPath();
    ctx.moveTo(x, y - r);
    ctx.lineTo(x + r * 0.72, y - r * 0.15);
    ctx.lineTo(x, y + r);
    ctx.lineTo(x - r * 0.72, y - r * 0.15);
    ctx.closePath();
    ink(ctx, '#aeeaec', { width: lw, line: C.turq });
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.moveTo(x - r * 0.3, y - r * 0.3);
    ctx.lineTo(x, y - r * 0.7);
    ctx.lineTo(x + r * 0.05, y - r * 0.3);
    ctx.closePath();
    ctx.fill();
  }

  function items(g, time) {
    const lw = lineW();
    for (const c of g.crystals) {
      if (c.taken) continue;
      const X = sx(c.x);
      if (X < -T || X > w + T) continue;
      crystal(X, sy(c.y) + Math.sin(time * 3 + c.x) * T * 0.08, T * 0.3, lw * 0.75);
    }
    for (const cp of g.checkpoints) {
      // La balise : un mât, un fanion ; atteinte, elle passe au vert et clignote.
      const X = sx(cp.x + 0.5);
      const Y = sy(cp.y + 1);
      ctx.strokeStyle = C.line;
      ctx.lineWidth = lw;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(X, Y);
      ctx.lineTo(X, Y - T * 1.75);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(X, Y - T * 1.75);
      ctx.lineTo(X + T * 0.6, Y - T * 1.5);
      ctx.lineTo(X, Y - T * 1.22);
      ctx.closePath();
      ink(ctx, cp.reached ? C.leaf : '#fff', { width: lw * 0.8 });
      if (cp.reached) {
        ctx.fillStyle = C.sun;
        sparkle(ctx, X + T * 0.2, Y - T * 2.05, T * (0.16 + 0.05 * Math.sin(time * 6)));
      }
    }
    if (g.goal) {
      // La fusée du retour : debout, trois tuiles de haut ; sa flamme quand Zéro l'atteint.
      const X = sx(g.goal.x + 0.5);
      const Y = sy(g.goal.y + 1);
      const won = g.status === 'won';
      if (won) {
        const len = T * (0.9 + 0.35 * Math.sin(time * 30));
        ctx.beginPath();
        ctx.moveTo(X - T * 0.26, Y - T * 0.25);
        ctx.quadraticCurveTo(X - T * 0.2, Y + len * 0.5, X, Y + len);
        ctx.quadraticCurveTo(X + T * 0.2, Y + len * 0.5, X + T * 0.26, Y - T * 0.25);
        ctx.closePath();
        ink(ctx, C.sun, { width: lw * 0.8 });
      }
      if (!stamp(ctx, sprite('explorer:rocket', () => svgDoc('-160 -100 290 200', rocketBody('sahm')), 290, 200), X, Y - T * 1.75, { size: T * 3.5, rot: -Math.PI / 2, ax: 150 / 290 })) {
        roundRect(ctx, X - T * 0.45, Y - T * 3, T * 0.9, T * 2.7, T * 0.45);
        ink(ctx, '#fff', { width: lw });
      }
    }
  }

  function eyes(x, y, size, look = 1) {
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.arc(x + s * size * 0.17, y, size * 0.12, 0, TAU);
      ink(ctx, '#fff', { width: 1.5, line: C.ink });
      ctx.fillStyle = C.ink;
      ctx.beginPath();
      ctx.arc(x + s * size * 0.17 + look * size * 0.035, y, size * 0.055, 0, TAU);
      ctx.fill();
    }
  }

  function enemies(g, time) {
    const lw = lineW() * 0.85;
    for (const e of g.enemies) {
      if (!e.alive) continue;
      const X = sx(e.x);
      const Y = sy(e.y);
      const ew = e.w * T;
      const eh = e.h * T;
      if (X > w + T || X + ew < -T) continue;
      const look = e.vx > 0 ? 1 : -1;
      if (e.kind === 'slime') {
        // La bestiole verte : on peut lui sauter dessus.
        const squish = 1 + 0.08 * Math.sin(time * 8 + e.x);
        ctx.beginPath();
        ctx.ellipse(X + ew / 2, Y + eh, (ew / 2) * squish, (eh * 0.95) / squish, 0, Math.PI, 0);
        ctx.closePath();
        ink(ctx, '#b9ecc9', { width: lw, line: C.leaf });
        eyes(X + ew / 2, Y + eh * 0.5, ew, look);
      } else if (e.kind === 'crawler') {
        // Celle qui pique : rose, des piquants sur le dos — on l'évite.
        for (let i = 0; i < 4; i++) {
          const bx = X + ew * (0.17 + i * 0.22);
          ctx.beginPath();
          ctx.moveTo(bx - ew * 0.1, Y + eh * 0.42);
          ctx.lineTo(bx, Y - eh * 0.08);
          ctx.lineTo(bx + ew * 0.1, Y + eh * 0.42);
          ctx.closePath();
          ink(ctx, C.rose, { width: lw * 0.8, line: C.coral });
        }
        ctx.beginPath();
        ctx.ellipse(X + ew / 2, Y + eh * 0.66, ew / 2, eh * 0.36, 0, 0, TAU);
        ink(ctx, C.blush, { width: lw, line: C.coral });
        eyes(X + ew / 2, Y + eh * 0.64, ew * 0.8, look);
      } else {
        // Le drone égaré : une hélice, une coque — on peut lui sauter dessus.
        const spin = Math.sin(time * 40) * ew * 0.42;
        ctx.strokeStyle = C.line;
        ctx.lineWidth = lw;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(X + ew / 2, Y + eh * 0.3);
        ctx.lineTo(X + ew / 2, Y + eh * 0.06);
        ctx.moveTo(X + ew / 2 - spin, Y + eh * 0.06);
        ctx.lineTo(X + ew / 2 + spin, Y + eh * 0.06);
        ctx.stroke();
        ctx.beginPath();
        ctx.ellipse(X + ew / 2, Y + eh * 0.62, ew / 2, eh * 0.36, 0, 0, TAU);
        ink(ctx, C.lilac, { width: lw, line: C.plum });
        eyes(X + ew / 2, Y + eh * 0.6, ew * 0.8, 0);
      }
    }
  }

  /**
   * Zéro, à pied. Il court au rythme de ses pas (`runPhase` : deux pas par tour), il s'étire en montant (bras en
   * l'air, genoux pliés), il écarte les bras en retombant, il s'écrase un instant à l'atterrissage, il grimace quand
   * il vient d'être touché. Le dessin est le Zéro COMPACT : à la taille de ce qui touche, sa tête ne traverse rien.
   */
  const pose = { ground: true, landed: -1, vy: 0 };
  let reducedNow = false;
  function player(g, time) {
    const pl = g.player;
    const dead = g.status === 'dead';
    if (!dead && pl.invuln > 0 && Math.floor(time * 12) % 2 === 0) ctx.globalAlpha = 0.4;
    const pw = PHYSICS.playerW * T;
    const ph = PHYSICS.playerH * T;
    const X = sx(pl.x) + pw / 2;
    const Y = sy(pl.y) + ph;
    const air = !pl.onGround;
    // L'atterrissage : il n'y a qu'ici qu'on le voit (la simulation ne garde pas l'instant).
    if (!air && !pose.ground && pose.vy > 6) pose.landed = time;
    pose.ground = !air;
    pose.vy = pl.vy;
    const rising = air && pl.vy < -1;
    const running = !air && Math.abs(pl.vx) > 0.5;
    const swing = Math.sin(pl.runPhase);
    const a = dead ? 0.4 : air ? (rising ? 0.35 : 0.7) : running ? Math.round(swing * 6) / 6 : 1 / 6;
    const mood = dead || pl.invuln > 0 ? 'hurt' : g.status === 'won' ? 'wow' : air ? 'focus' : !running && Math.sin(time * 0.8) > 0.985 ? 'blink' : 'happy';
    const arms = g.status === 'won' || rising ? 'up' : air ? 'out' : 'swing';
    const lift = rising ? 1 : air ? 0.4 : 0;
    const pic = sprite(`runner:${a}:${lift}:${mood}:${arms}`, () => zeroWalker({ a, lift, mood, arms, compact: true }), ZW, ZH);
    // Sans l'antenne, le Zéro compact mesure 136 unités : un peu plus haut que sa boîte, jamais une demi-tuile.
    const size = ((ph * 1.2) / 136) * ZW;
    // Étirement en montant, écrasement à l'atterrissage, souffle à l'arrêt.
    const since = time - pose.landed;
    let squashY = 1;
    if (!reducedNow) {
      if (rising) squashY = 1 + Math.min(0.1, -pl.vy * 0.006);
      else if (!air && since >= 0 && since < 0.16) squashY = 1 - 0.16 * Math.sin((since / 0.16) * Math.PI);
      else if (!air && !running) squashY = 1 + 0.015 * Math.sin(time * 2.4);
    }
    const squashX = 1 + (1 - squashY) * 0.7;
    const bob = running && !reducedNow ? -Math.abs(Math.cos(pl.runPhase)) * T * 0.045 : 0;
    ctx.save();
    ctx.translate(X, Y);
    if (dead) ctx.rotate(Math.sin(time * 6) * 0.25);
    // Le dessin regarde vers la droite (l'avant de la sortie) ; il se retourne quand Zéro recule.
    const drawn = stamp(ctx, pic, 0, bob, { size, flip: pl.facing < 0, ax: 70 / ZW, ay: 190 / ZH, squashX, squashY });
    if (!drawn) {
      roundRect(ctx, -pw / 2, -ph, pw, ph, pw * 0.3);
      ink(ctx, '#fff', { width: lineW(), line: C.ink });
    }
    if (dead) {
      for (let i = 0; i < 3; i++) {
        const k = time * 5 + (i * TAU) / 3;
        starPath(ctx, Math.cos(k) * T * 0.5, -ph * 1.4 + Math.sin(k) * T * 0.14, T * 0.13);
        ink(ctx, C.sun, { width: 1.8 });
      }
    }
    ctx.restore();
    ctx.globalAlpha = 1;
    if (pl.shield && !dead) {
      // Le bouclier d'une boîte à bulle.
      ctx.beginPath();
      ctx.arc(X, Y - ph * 0.62, Math.max(pw, ph) * 0.95, 0, TAU);
      ctx.fillStyle = rgba(C.turq, 0.12);
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = rgba(C.turq, 0.7 + 0.3 * Math.sin(time * 8));
      ctx.stroke();
    }
  }

  function effects(fx) {
    ctx.save();
    for (const p of fx.particles) {
      const k = p.life / p.max;
      ctx.globalAlpha = Math.max(0, Math.min(1, k * 1.5));
      ctx.fillStyle = p.color;
      if (p.star) sparkle(ctx, sx(p.x), sy(p.y), T * 0.16 * (0.5 + k));
      else {
        ctx.beginPath();
        ctx.arc(sx(p.x), sy(p.y), T * 0.07 * (0.5 + k), 0, TAU);
        ctx.fill();
      }
    }
    ctx.restore();
    for (const f of fx.floaters) {
      const k = f.life / f.max;
      floatText(ctx, f.text, sx(f.x), sy(f.y) - (1 - k) * T, { size: Math.round(T * 0.5), color: f.color ?? C.ink, font: FONT, alpha: Math.min(1, k * 1.5) });
    }
  }

  function draw(g, fx, { time, dt, reduced }) {
    const theme = THEMES[g.world] ?? THEMES.moon;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    follow(g, dt);
    if (!reduced && fx.shake > 0.2) ctx.translate((Math.random() - 0.5) * fx.shake, (Math.random() - 0.5) * fx.shake);
    reducedNow = Boolean(reduced);
    background(g, time, theme, reduced);
    tiles(g, time, theme);
    items(g, time);
    enemies(g, time);
    player(g, time);
    effects(fx);
  }

  return { resize, draw, get tile() { return T; } };
}
