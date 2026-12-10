import { LANES } from './constants';
import { cardY } from './sim';
import { drawMath, mathHeight, measureMath } from './mathDraw';
import { C, FONT, rgba } from '../art/palette.js';
import { farPlanet, floatText, ink, makeStars, paintSky, roundRect, sparkle } from '../art/space.js';
import { sprite, stamp } from '../art/sprites.js';
import { zeroWalker } from '../art/zero.js';

/**
 * Le rendu de « Chasseur de valeurs » au canevas 2D — dessiné en code, sans image.
 *
 * L'HISTOIRE : une pluie de météorites passe au-dessus de l'observatoire du club de sciences. Chaque météorite
 * porte une PLAQUE BLANCHE où l'expression s'écrit en bleu nuit ; le rayon de la lunette de Zéro n'attrape que
 * celles qui valent la cible. Zéro se tient à côté de la coupole : il lève les bras quand le rayon attrape une
 * bonne météorite, il grimace quand une bonne passe ou qu'un piège est touché.
 *
 * Le champ garde une largeur lisible sur un grand écran ; sur un téléphone il prend toute la largeur et le texte
 * se resserre pour tenir dans la plaque. Les couleurs sont celles de l'espace élève (`art/palette.js`) : ciel
 * pâle, formes au trait bleu, rien de sombre. Pas de `shadowBlur`, texte en LTR.
 */
const TAU = Math.PI * 2;
const ZW = 150;
const ZH = 200;
const ROCKS = [C.rock, C.sand, C.lilac, C.mint];
/** L'échelle de l'observatoire (dessiné autour du pivot de sa lunette). */
const K = 1.4;

function hash(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i += 1) h = Math.imul(h ^ str.charCodeAt(i), 16777619);
  return h >>> 0;
}

/** Le contour irrégulier d'une météorite, toujours le même pour la même carte. */
function rockShape(id) {
  let s = hash(id) || 1;
  const rand = () => {
    s = (s * 16807) % 2147483647;
    return s / 2147483647;
  };
  return Array.from({ length: 11 }, (_, i) => ({ a: (i / 11) * TAU, r: 0.82 + rand() * 0.22 }));
}

export function createSniperRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  let w = 0;
  let h = 0;
  let dpr = 1;
  const L = { top: 0, ground: 0, left: 0, field: 0, plateW: 0, base: 18 };
  const stars = makeStars(70, 4242);
  const shapes = new Map();
  const fits = new Map();

  function resize(width, height, ratio) {
    w = width;
    h = height;
    dpr = Math.min(ratio || 1, 2);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    canvas.style.width = `${w}px`;
    canvas.style.height = `${h}px`;
    L.field = Math.min(w - 16, 820);
    L.left = (w - L.field) / 2;
    L.top = Math.max(150, Math.min(220, h * 0.25));
    L.ground = h - Math.max(64, h * 0.1);
    L.plateW = Math.min((L.field / LANES) * 1.55, 250);
    L.base = Math.max(16, Math.min(26, (L.field / LANES) * 0.2));
    fits.clear();
  }

  const laneX = (lane) => L.left + ((lane + 0.5) * L.field) / LANES;

  /** La taille du texte d'une carte, réduite si l'expression est longue. */
  function fitSize(card) {
    if (fits.has(card.id)) return fits.get(card.id);
    const width = measureMath(ctx, card.tokens, L.base);
    const room = L.plateW - 22;
    const size = width > room ? Math.max(11, (L.base * room) / width) : L.base;
    fits.set(card.id, size);
    return size;
  }

  /** Où est la carte (centre, taille de la plaque) à l'instant t. */
  function cardBox(card, t) {
    const size = fitSize(card);
    const ph = mathHeight(card.tokens, size) + 14;
    const y = L.top + cardY(card, t) * (L.ground - L.top);
    const half = L.plateW / 2;
    const x = Math.min(w - half - 6, Math.max(half + 6, laneX(card.lane)));
    return { x, y, w: L.plateW, h: ph, size };
  }

  /** La carte sous le doigt (la plus proche si deux plaques se touchent). */
  function pick(game, px, py) {
    let best = null;
    let bd = Infinity;
    for (const c of game.cards) {
      if (c.state !== 'falling') continue;
      const b = cardBox(c, game.t);
      const pad = 10;
      if (Math.abs(px - b.x) <= b.w / 2 + pad && Math.abs(py - b.y) <= b.h / 2 + pad + 8) {
        const d = (px - b.x) ** 2 + (py - b.y) ** 2;
        if (d < bd) { bd = d; best = c.id; }
      }
    }
    return best;
  }

  /** Le pivot de la lunette, au sommet de la coupole. */
  const cannon = () => [w / 2, L.ground - 26 * K];
  /** Le bout du tube, d'où part le rayon. */
  const muzzle = (aim) => {
    const [x, y] = cannon();
    return [x + Math.cos(aim) * 50 * K, y + Math.sin(aim) * 50 * K];
  };

  // La colline de l'observatoire : un grand arc.
  const hillR = () => Math.max(w, 600) * 1.4;
  const hillCy = () => L.ground + hillR() - 4;
  const groundY = (x) => hillCy() - Math.sqrt(Math.max(0, hillR() ** 2 - (x - w / 2) ** 2));

  function background(time, reduced) {
    paintSky(ctx, w, h, { stars, time, reduced });
    farPlanet(ctx, w * 0.1, h * 0.36, Math.max(26, w * 0.034), { fill: C.peach, kind: 'moon', crater: '#ffc1a8' });
    farPlanet(ctx, w * 0.91, h * 0.3, Math.max(20, w * 0.024), { fill: C.lilac, kind: 'ring' });

    // Les couloirs de la pluie : des pointillés blancs, à peine visibles.
    ctx.save();
    ctx.strokeStyle = rgba('#ffffff', 0.55);
    ctx.lineWidth = 2;
    ctx.setLineDash([3, 13]);
    ctx.lineCap = 'round';
    for (let i = 1; i < LANES; i += 1) {
      const x = L.left + (i * L.field) / LANES;
      ctx.beginPath();
      ctx.moveTo(x, L.top - 30);
      ctx.lineTo(x, L.ground - 6);
      ctx.stroke();
    }
    ctx.restore();
  }

  function house(x, k, roof) {
    const y = groundY(x);
    ctx.beginPath();
    ctx.rect(x - 15 * k, y - 20 * k, 30 * k, 24 * k);
    ink(ctx, C.cream, { width: 2.5 });
    ctx.beginPath();
    ctx.moveTo(x - 19 * k, y - 20 * k);
    ctx.lineTo(x, y - 36 * k);
    ctx.lineTo(x + 19 * k, y - 20 * k);
    ctx.closePath();
    ink(ctx, roof, { width: 2.5 });
    ctx.fillStyle = C.sun;
    ctx.fillRect(x - 5 * k, y - 13 * k, 10 * k, 9 * k);
  }

  function tree(x, k) {
    const y = groundY(x);
    ctx.beginPath();
    ctx.moveTo(x, y + 2);
    ctx.lineTo(x, y - 12 * k);
    ink(ctx, null, { width: 3 });
    ctx.beginPath();
    ctx.arc(x, y - 22 * k, 13 * k, 0, TAU);
    ink(ctx, C.grass, { width: 2.5 });
  }

  function ground(time, fx, reduced) {
    const R = hillR();
    const cy = hillCy();
    // Le village derrière la colline, puis la colline.
    house(w / 2 - L.field * 0.36, 1, C.rose);
    house(w / 2 - L.field * 0.29, 0.8, C.sunD);
    tree(w / 2 - L.field * 0.22, 1);
    tree(w / 2 + L.field * 0.25, 1.1);
    tree(w / 2 + L.field * 0.3, 0.8);
    house(w / 2 + L.field * 0.38, 0.9, C.turq);

    ctx.beginPath();
    ctx.arc(w / 2, cy, R, 0, TAU);
    ctx.fillStyle = '#d3dcff';
    ctx.fill();
    const hit = Math.max(0, fx.groundHit);
    ctx.strokeStyle = hit > 0 ? C.coral : C.line;
    ctx.lineWidth = 4 + hit * 3;
    ctx.beginPath();
    ctx.arc(w / 2, cy, R, Math.PI * 1.2, Math.PI * 1.8);
    ctx.stroke();
    // Quelques cailloux dans l'herbe, pour que le sol ne soit pas un aplat.
    ctx.fillStyle = C.rockD;
    for (let i = 0; i < 9; i += 1) {
      const x = w / 2 + (i - 4) * L.field * 0.13 + (i % 2) * 22;
      ctx.beginPath();
      ctx.arc(x, groundY(x) + 22 + (i % 3) * 12, 4, 0, TAU);
      ctx.fill();
    }

    // L'observatoire : un mur, une coupole fendue, la lunette qui regarde la dernière météorite visée.
    const [x, y] = cannon();
    const aim = fx.aim ?? -Math.PI / 2;
    const gy = (groundY(x) - y) / K;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(K, K);
    ctx.beginPath();
    ctx.rect(-34, 8, 68, gy - 4);
    ink(ctx, C.cream, { width: 3 });
    ctx.fillStyle = C.sun;
    ctx.fillRect(-6, 16, 12, 11);
    ctx.strokeStyle = C.line;
    ctx.lineWidth = 2;
    ctx.strokeRect(-6, 16, 12, 11);

    ctx.save();
    ctx.rotate(aim);
    const kick = fx.effects.some((e) => e.type === 'laser') ? -5 : 0;
    ctx.beginPath();
    ctx.rect(4 + kick, -8, 44, 16);
    ink(ctx, C.pale, { width: 3 });
    ctx.beginPath();
    ctx.rect(42 + kick, -10, 9, 20);
    ink(ctx, C.sun, { width: 3 });
    ctx.restore();

    ctx.beginPath();
    ctx.arc(0, 9, 36, Math.PI, 0);
    ctx.closePath();
    ink(ctx, C.tint, { width: 3 });
    ctx.beginPath();
    ctx.arc(0, 9, 36, Math.PI * 1.42, Math.PI * 1.58);
    ctx.lineTo(0, 9);
    ctx.closePath();
    ctx.fillStyle = C.line;
    ctx.fill();
    // Le petit fanion du club.
    ctx.beginPath();
    ctx.moveTo(30, 8);
    ctx.lineTo(30, -22);
    ink(ctx, null, { width: 2.5 });
    ctx.beginPath();
    ctx.moveTo(30, -22);
    ctx.lineTo(48, -16 + (reduced ? 0 : Math.sin(time * 3) * 2));
    ctx.lineTo(30, -10);
    ctx.closePath();
    ink(ctx, C.rose, { width: 2 });
    ctx.restore();

    // Zéro, à côté de la coupole.
    const joy = fx.joy > 0;
    const ouch = fx.ouch > 0;
    const mood = ouch ? 'hurt' : joy ? 'wow' : Math.sin(time * 0.9) > 0.97 ? 'blink' : 'happy';
    const arms = joy ? 'up' : 'swing';
    const pic = sprite(`walker:0:0:${mood}:${arms}`, () => zeroWalker({ a: 0, lift: 0, mood, arms }), ZW, ZH);
    const zx = x - 104;
    const hop = joy && !reduced ? Math.abs(Math.sin(fx.joy * 14)) * 9 : 0;
    const lean = ouch && !reduced ? Math.sin(time * 30) * 0.06 : 0;
    stamp(ctx, pic, zx, groundY(zx) + 3 - hop, { size: 92, ax: 70 / ZW, ay: 190 / ZH, rot: lean });
  }

  function rock(card, b, time, danger, reduced) {
    if (!shapes.has(card.id)) shapes.set(card.id, rockShape(card.id));
    const pts = shapes.get(card.id);
    const id = hash(card.id);
    const rx = b.w * 0.55;
    const ry = Math.max(b.h * 1.2, 40);
    // La vitesse : des traits blancs au-dessus de la météorite, qui tombe droit.
    const tail = ry * 1.5;
    ctx.save();
    ctx.lineCap = 'round';
    for (let i = 0; i < 5; i += 1) {
      const u = (i - 2) / 2;
      const sx = b.x + u * rx * 0.72;
      const y0 = b.y - ry * (0.95 - Math.abs(u) * 0.3);
      const len = tail * (1 - Math.abs(u) * 0.45) * (reduced ? 1 : 0.8 + 0.2 * Math.sin(time * 9 + i * 1.7 + id));
      const g = ctx.createLinearGradient(0, y0 - len, 0, y0);
      g.addColorStop(0, rgba('#ffffff', 0));
      g.addColorStop(1, rgba('#ffffff', 0.85));
      ctx.strokeStyle = g;
      ctx.lineWidth = i % 2 ? 4 : 7;
      ctx.beginPath();
      ctx.moveTo(sx, y0);
      ctx.lineTo(sx, y0 - len);
      ctx.stroke();
    }
    ctx.restore();
    if (!reduced) {
      ctx.fillStyle = '#fff';
      for (let i = 0; i < 3; i += 1) {
        const p = (time * 0.9 + i / 3 + (id % 7) / 7) % 1;
        ctx.globalAlpha = 1 - p;
        sparkle(ctx, b.x + Math.sin(i * 2.1 + id) * rx * 0.5, b.y - ry - p * tail, 6 - p * 3);
      }
      ctx.globalAlpha = 1;
    }

    const spin = reduced ? 0 : Math.sin(time * 0.8 + (id % 10)) * 0.04;
    ctx.save();
    ctx.translate(b.x, b.y);
    ctx.rotate(spin);
    ctx.beginPath();
    pts.forEach((p, i) => {
      const x = Math.cos(p.a) * rx * p.r;
      const y = Math.sin(p.a) * ry * p.r;
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    });
    ctx.closePath();
    const pulse = reduced ? 1 : 0.5 + 0.5 * Math.sin(time * 10);
    ink(ctx, ROCKS[id % ROCKS.length], danger ? { line: C.coral, width: 3 + 2.5 * pulse } : { width: 3 });
    // Deux cratères.
    ctx.fillStyle = rgba(C.line, 0.16);
    ctx.beginPath();
    ctx.arc(-rx * 0.5, -ry * 0.62, ry * 0.13, 0, TAU);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(rx * 0.42, ry * 0.66, ry * 0.11, 0, TAU);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(rx * 0.1, -ry * 0.7, ry * 0.07, 0, TAU);
    ctx.fill();
    ctx.restore();
  }

  /** Une plaque blanche au trait bleu, posée sur son ombre plate. */
  function plate(x, y, pw, ph, { fill = C.cream, line = C.line, shadow = true } = {}) {
    const r = Math.min(14, ph / 2);
    if (shadow) {
      roundRect(ctx, x - pw / 2, y - ph / 2 + 3, pw, ph, r);
      ctx.fillStyle = line;
      ctx.fill();
    }
    roundRect(ctx, x - pw / 2, y - ph / 2, pw, ph, r);
    ink(ctx, fill, { line, width: 2.5 });
  }

  function cardPlate(card, b) {
    const pw = b.w - 18;
    plate(b.x, b.y, pw, b.h);
    const width = measureMath(ctx, card.tokens, b.size);
    const hasFrac = card.tokens.some((t) => t && t.frac);
    drawMath(ctx, card.tokens, b.x - width / 2, b.y + b.size * (hasFrac ? 0.3 : 0.36), b.size, C.ink);
  }

  function effects(fx, reduced) {
    for (const e of fx.effects) {
      const k = Math.max(0, e.life / e.max);
      if (e.type === 'laser') {
        const [x, y] = muzzle(fx.aim ?? -Math.PI / 2);
        ctx.lineCap = 'round';
        ctx.strokeStyle = rgba(C.sun, 0.35 + 0.65 * k);
        ctx.lineWidth = 5 + 11 * k;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(e.x, e.y);
        ctx.stroke();
        ctx.strokeStyle = rgba('#ffffff', k);
        ctx.lineWidth = 2 + 3 * k;
        ctx.stroke();
        ctx.fillStyle = rgba('#ffffff', k);
        sparkle(ctx, e.x, e.y, 14 + 26 * k);
        ctx.fillStyle = rgba(C.sun, k);
        sparkle(ctx, x, y, 8 + 14 * k);
      } else if (e.type === 'burst' || e.type === 'shatter') {
        const n = reduced ? 6 : 14;
        const good = e.type === 'burst';
        for (let i = 0; i < n; i += 1) {
          const a = (i / n) * TAU + e.seed;
          const d = (1 - k) * e.size * (i % 2 ? 1 : 0.62);
          const x = e.x + Math.cos(a) * d;
          const y = e.y + Math.sin(a) * d + (good ? 0 : (1 - k) ** 2 * 26);
          ctx.globalAlpha = Math.min(1, k * 1.6);
          if (good) {
            ctx.fillStyle = i % 3 === 0 ? C.turq : i % 3 === 1 ? C.sun : C.sunD;
            sparkle(ctx, x, y, 5 + 7 * k);
          } else {
            // Les éclats d'un piège : des cailloux roses qui retombent.
            ctx.fillStyle = i % 2 ? C.coral : C.rose;
            ctx.beginPath();
            ctx.arc(x, y, 2.5 + 3.5 * k, 0, TAU);
            ctx.fill();
          }
        }
        ctx.globalAlpha = 1;
      } else if (e.type === 'ring') {
        ctx.strokeStyle = rgba(C.leaf, k);
        ctx.lineWidth = 3 + 3 * k;
        ctx.beginPath();
        ctx.arc(e.x, e.y, (1 - k) * e.size + 10, 0, TAU);
        ctx.stroke();
        ctx.strokeStyle = rgba(C.sun, k * 0.8);
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(e.x, e.y, (1 - k) * e.size * 0.66 + 6, 0, TAU);
        ctx.stroke();
      } else if (e.type === 'dust') {
        // Une météorite a touché la colline : un nuage de poussière.
        ctx.fillStyle = rgba('#ffffff', k * 0.9);
        for (let i = 0; i < 5; i += 1) {
          const dx = (i - 2) * (10 + (1 - k) * 16);
          ctx.beginPath();
          ctx.arc(e.x + dx, e.y - (1 - k) * (12 + (i % 2) * 10), 6 + (1 - k) * 9, 0, TAU);
          ctx.fill();
        }
      }
    }
  }

  function floaters(fx) {
    for (const f of fx.floaters) {
      const k = f.life / f.max;
      const y = f.y - (1 - k) * 40;
      const alpha = Math.min(1, k * 2);
      if (f.tokens) {
        // « = ce qu'elle vaut » : la valeur de LA carte qu'il a touchée — jamais celle qu'il fallait toucher.
        ctx.globalAlpha = alpha;
        const size = 19;
        const tw = measureMath(ctx, f.tokens, size) + (f.prefix ? 22 : 0);
        const ph = mathHeight(f.tokens, size) + 14;
        plate(f.x, y, tw + 26, ph, { fill: f.fill ?? C.blush, line: f.stroke ?? C.coral });
        let x = f.x - tw / 2;
        if (f.prefix) {
          drawMath(ctx, [f.prefix], x, y + 6, size, f.color ?? C.ink);
          x += 22;
        }
        drawMath(ctx, f.tokens, x, y + size * 0.34, size, f.color ?? C.ink);
        ctx.globalAlpha = 1;
      } else {
        const pop = f.big ? 1 + 0.25 * Math.max(0, k - 0.7) / 0.3 : 1;
        floatText(ctx, f.text, f.x, y, { size: (f.big ? 32 : 24) * pop, color: f.color ?? C.ink, font: FONT, alpha });
      }
    }
  }

  function draw(game, fx, { time, reduced }) {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const shake = !reduced && fx.shake > 0.3 ? fx.shake : 0;
    ctx.save();
    if (shake) ctx.translate((Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake);
    background(time, reduced);
    for (const c of game.cards) {
      if (c.state !== 'falling') continue;
      const b = cardBox(c, game.t);
      rock(c, b, time, cardY(c, game.t) > 0.78, reduced);
      cardPlate(c, b);
    }
    ground(time, fx, reduced);
    effects(fx, reduced);
    floaters(fx);
    ctx.restore();
    if (!reduced && fx.flash > 0.02) {
      ctx.fillStyle = rgba(C.rose, Math.min(0.3, fx.flash));
      ctx.fillRect(0, 0, w, h);
    }
    // Les formes des cartes disparues ne restent pas en mémoire.
    if (shapes.size > 64) {
      const live = new Set(game.cards.map((c) => c.id));
      for (const id of shapes.keys()) if (!live.has(id)) { shapes.delete(id); fits.delete(id); }
    }
  }

  return { resize, draw, pick, cardBox, cannon, layout: () => ({ ...L }) };
}
