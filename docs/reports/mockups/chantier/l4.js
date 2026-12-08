/**
 * Lesson 4 — « Prouver avec des lettres : programmes de calcul » (3e, unit « Développer et factoriser »), the unit's last.
 * Learning points: P1 translate a programme de calcul into a literal expression; P2 prove that two programmes always give
 * the same result by expanding and reducing; P3 refute a general claim with ONE counter-example; P4 prove a property of
 * integers by writing them with a letter.
 * Situation: two apprentices each have a recipe to count the slabs from the side the customer gives. Do they always agree?
 * The rounds of this lesson are mostly its own (machine, twins, balance, claim, three, two), written with core.js helpers.
 */
import {
  mount,
  el,
  text,
  wait,
  line,
  zero,
  chest,
  good,
  bad,
  done,
  setSolver,
  hint,
  drag,
  moveTo,
  inside,
  piece,
  burst,
  floatText,
  SFX,
  G,
  FILL,
  num,
  person,
  zeroArt,
  backdrop,
  popOut,
  dropIn,
  button,
} from './core.js';
import { cheater } from './gestures.js';
import { story, quiz, sprint, written, brevet, fiche } from './panels.js';

const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const shuffle = (a) =>
  a
    .map((v) => [Math.random(), v])
    .sort((p, q) => p[0] - q[0])
    .map((p) => p[1]);
const zone = (x, y, w, h) => ({ px: x, py: y, pw: w, ph: h });
const par = (n) => (n < 0 ? `(${num(n)})` : num(n));
const small = (t, rem = 1.6) => `<span style="font-size:${rem}rem;line-height:1.25;display:inline-block">${t}</span>`;
const left = (t) => (t.setAttribute('text-anchor', 'start'), t);
const right = (t) => (t.setAttribute('text-anchor', 'end'), t);
/** The first value where two expressions differ: the one the student fed if possible, so the board can show it. */
const witness = (f, g, first) =>
  [first, 5, 3, 2, 7, -1, 10].find((v) => v !== undefined && Math.abs(f(v) - g(v)) > 1e-9);

// —— things the hand moves ——
function token(x, y, label, { r = 28, size = 22, stroke = 'var(--sq)', fill = 'var(--panel2)' } = {}) {
  const g = el('g', { class: 'pc', transform: `translate(${x},${y})` });
  g.r = el('circle', { r, fill, stroke, 'stroke-width': 3 }, g);
  g.t = text(label, 0, size * 0.36, size, '', g);
  return Object.assign(g, { px: x, py: y, hx: x, hy: y });
}
function card(x, y, w, h, label, { size = 22, stroke = 'var(--sq)', fill = 'var(--panel2)' } = {}) {
  const g = el('g', { class: 'pc', transform: `translate(${x},${y})` });
  g.r = el('rect', { x: 0, y: 0, width: w, height: h, rx: 12, fill, stroke, 'stroke-width': 3 }, g);
  g.t = text(label, w / 2, h / 2 + size * 0.36, size, '', g);
  return Object.assign(g, { px: x, py: y, pw: w, ph: h, hx: x, hy: y });
}
/** Drag with a way home: `onDrop(point, moved)` returns true when it kept the thing. A press without a move is a click. */
function movable(g, onDrop) {
  drag(g, {
    start: () => g.parentNode.appendChild(g),
    move: (q, dx, dy) => !g.used && moveTo(g, g.hx + dx, g.hy + dy),
    end: (q, moved) => {
      if (g.used) return;
      if (!onDrop(q, moved)) moveTo(g, g.hx, g.hy);
    },
  });
}
const box = (x, y, w, h, fill = 'var(--bed)', extra = {}) =>
  el('rect', { x, y, width: w, height: h, rx: 12, fill, ...extra });

// ————————————————————————— 🗝 1 · the machine: a programme is an expression —————————————————————————
/**
 * FEED then DRAG A CARD — a programme drawn as a column of steps. (a) a number token fed into the hopper travels through the
 * steps, each showing its result; (b) the token x is fed: at each step the student drags the right expression card onto the
 * step's output. A card is refused by a computed case: « avec 5, cette étape donne 16 ; ta carte donne 13 ».
 * steps: [{ op, cards: [[label, f], …] }] — the first card is right; f(x) is the result AFTER this step, from the start.
 */
function machine({ intro, steps, nums, final }) {
  const n = steps.length,
    LX = 210,
    LW = 160,
    NX = 392,
    NW = 140,
    XX = 556,
    XW = 320,
    RH = 56;
  const rowY = (i) => 140 + i * 70; // i = −1 is the hopper
  zero(intro, n + 1);
  text('les nombres', 95, 44, 16, 'soft');
  const letterT = text('la lettre', 95, 330, 16, 'soft');
  text('le programme', LX + LW / 2, 44, 16, 'soft');
  text('avec un nombre', NX + NW / 2, 44, 16, 'soft');
  text('avec x', XX + XW / 2, 44, 16, 'soft');
  // the hopper
  el('path', {
    d: `M${LX} ${rowY(-1)}h${LW}l-34 ${RH}h${-(LW - 68)}z`,
    fill: 'var(--bed)',
    stroke: 'var(--hot)',
    'stroke-width': 3,
    'stroke-dasharray': '8 6',
  });
  text('entrée', LX + LW / 2, rowY(-1) + 34, 19);
  const cellN = [],
    cellX = [],
    rectX = [];
  const mkCells = (i) => {
    box(NX, rowY(i), NW, RH);
    cellN.push(text('', NX + NW / 2, rowY(i) + 36, 24));
    rectX.push(box(XX, rowY(i), XW, RH, 'var(--bed)', { stroke: 'transparent', 'stroke-width': 3 }));
    cellX.push(text('', XX + XW / 2, rowY(i) + 36, 24));
  };
  mkCells(-1);
  steps.forEach((s, i) => {
    text('↓', LX - 22, rowY(i) + 10, 20, 'soft');
    box(LX, rowY(i), LW, RH, 'var(--sq)');
    text(s.op, LX + LW / 2, rowY(i) + 37, 26).style.fill = '#fff';
    mkCells(i);
  });
  const trayY = rowY(n) + 34;
  text('glisse la bonne carte sur la case « ? »', 520, trayY - 12, 16, 'soft').setAttribute('id', 'mtray');
  document.getElementById('mtray').style.visibility = 'hidden';
  let fed = null,
    xFed = false,
    at = 0,
    tray = [];
  const labels = [];
  const refresh = () => {
    chest(n + 1 - (fed === null ? 0 : 1) - at);
    if (!xFed)
      line(
        fed === null
          ? 'un programme de calcul = ?'
          : `${num(fed)} → ${steps.map((s) => num(s.cards[0][1](fed))).join(' → ')}`,
      );
    else
      line(
        `x → ${[...labels, at < n ? '?' : ''].filter(Boolean).join(' → ')}${at === n && final ? ` = ${final}` : ''}`,
      );
  };
  const feedNum = (v) => {
    if (G.busy) return;
    fed = v;
    good();
    SFX.snap();
    cellN[0].textContent = num(v);
    steps.forEach((s, i) => {
      const c = cellN[i + 1];
      c.textContent = num(s.cards[0][1](v));
      c.animate(
        [
          { opacity: 0, transform: 'translateY(-14px)' },
          { opacity: 1, transform: 'translateY(0)' },
        ],
        { duration: 280, delay: 160 + i * 260, fill: 'backwards' },
      );
    });
    xTok.style.opacity = 1;
    zero(
      xFed
        ? `Avec ${num(v)}, la colonne des nombres se refait : compare-la à tes cartes.`
        : `${num(v)} traverse chaque étape : chaque étape agit sur TOUT le résultat d’avant. Glisse maintenant x dans l’entrée.`,
      null,
    );
    refresh();
    if (!xFed) hint([95, 380], [LX + LW / 2, rowY(-1) + 28]);
  };
  const showCards = () => {
    tray.forEach((c) => c.remove());
    tray = [];
    rectX.forEach((r, i) => r.setAttribute('stroke', i === at + 1 ? 'var(--hot)' : 'transparent'));
    if (at >= n) return;
    cellX[at + 1].textContent = '?';
    const W = 230;
    tray = shuffle(steps[at].cards.map(([t, f], k) => ({ t, f, ok: k === 0 }))).map((o, k) => {
      const c = card(140 + k * (W + 20), trayY, W, 56, o.t, { size: 23 });
      Object.assign(c, o);
      dropIn(c);
      movable(c, (q, moved) => moved && inside(q, zone(XX, rowY(at), XW, RH), 24) && dropCard(c));
      return c;
    });
    hint([140 + W * 1.5 + 20, trayY + 28], [XX + XW / 2, rowY(at) + 28]);
  };
  const feedX = () => {
    if (G.busy || xFed) return;
    if (fed === null) {
      bad('D’abord un nombre : glisse 5, par exemple, pour voir le programme marcher.');
      return;
    }
    xFed = true;
    good();
    SFX.snap();
    popOut(xTok);
    letterT.remove();
    cellX[0].textContent = 'x';
    document.getElementById('mtray').style.visibility = 'visible';
    zero('Maintenant x entre. À chaque étape, glisse la carte qui dit ce qui sort.', null);
    showCards();
    refresh();
  };
  const dropCard = (c) => {
    if (G.busy) return false;
    const right = steps[at].cards[0][1];
    if (!c.ok) {
      const v = witness(right, c.f, fed);
      bad(`Avec ${num(v)}, cette étape donne ${num(right(v))} ; ta carte donne ${num(c.f(v))}.`);
      return false;
    }
    c.used = true;
    good();
    SFX.pop();
    burst(XX + XW / 2, rowY(at) + 28);
    cellX[at + 1].textContent = c.t;
    labels.push(c.t);
    at++;
    if (at < n) {
      zero(`Oui : ${c.t}. Étape suivante : ${steps[at].op} agit sur ${c.t} en entier.`, null);
      showCards();
      refresh();
      return true;
    }
    showCards();
    refresh();
    done(`Le programme s’écrit ${c.t}${final ? ` = ${final}` : ''}. Chaque étape a agi sur TOUT le résultat d’avant.`);
    return true;
  };
  const toks = nums.map((v, i) => {
    const t = token(95, 96 + i * 72, num(v));
    movable(t, (q, moved) => {
      if (!moved || q.x > LX - 30) feedNum(v);
      return false;
    });
    return t;
  });
  const xTok = token(95, 380, 'x', { stroke: 'var(--hot)', size: 26 });
  xTok.style.opacity = 0.35;
  movable(xTok, (q, moved) => {
    if (!moved || q.x > LX - 30) {
      feedX();
      return xFed;
    }
    return false;
  });
  setSolver(async () => {
    if (fed === null) {
      feedNum(nums[0]);
      await wait(700);
    }
    feedX();
    await wait(450);
    while (at < n && !G.busy) {
      dropCard(tray.find((c) => c.ok));
      await wait(450);
    }
  });
  hint([toks[0].hx, toks[0].hy], [LX + LW / 2, rowY(-1) + 28]);
  refresh();
}

// ————————————————————————— 🗝 2 · two machines side by side —————————————————————————
/** One recipe card with its steps and, once a number is fed, the value after each step. */
function recipeBox(x, y, w, P) {
  const g = el('g');
  g.appendChild(box(x, y, w, 44 + P.steps.length * 36 + 54, 'var(--bed)'));
  text(P.name, x + w / 2, y + 28, 18, '', g).style.fill = P.color;
  const vals = P.steps.map((s, i) => {
    left(text(s, x + 16, y + 66 + i * 36, 16, 'soft', g));
    return right(text('', x + w - 16, y + 66 + i * 36, 19, '', g));
  });
  const res = text('', x + w / 2, y + 44 + P.steps.length * 36 + 34, 24, '', g);
  return {
    show(v) {
      P.chain(v).forEach((r, i) => {
        vals[i].textContent = num(r);
        vals[i].animate([{ opacity: 0 }, { opacity: 1 }], { duration: 260, delay: i * 200, fill: 'backwards' });
      });
      res.textContent = `résultat : ${num(P.chain(v).at(-1))}`;
    },
  };
}
/**
 * FEED — one number goes into both recipes at once; the table keeps every trial. mode 'trials': enough trials (0 and a
 * negative among them) and Zéro says trials do not prove. mode 'separate': find the number that separates two recipes.
 */
function twins({ intro, A, B, nums, mode = 'trials', need = 4 }) {
  zero(intro, mode === 'trials' ? '0' : '?');
  const W = 270;
  const a = recipeBox(30, 150, W, A),
    b = recipeBox(660, 150, W, B);
  // the hopper, and its two pipes
  el('path', {
    d: 'M420 92h120l-30 44h-60z',
    fill: 'var(--bed)',
    stroke: 'var(--hot)',
    'stroke-width': 3,
    'stroke-dasharray': '8 6',
  });
  text('entrée', 480, 122, 16);
  el('path', {
    d: 'M450 136 C 420 160, 320 150, 300 170 M510 136 C 540 160, 640 150, 660 170',
    fill: 'none',
    stroke: 'var(--soft)',
    'stroke-width': 3,
    'stroke-dasharray': '4 6',
  });
  // the table of trials
  box(320, 160, 320, 300, 'var(--panel2)');
  [
    ['nombre', 372],
    [A.short, 455],
    [B.short, 535],
    ['', 605],
  ].forEach(([t, x]) => text(t, x, 188, 15, 'soft'));
  const rows = [];
  const tableG = el('g');
  const status = text('', 480, 520, 17, 'soft');
  const has = (p) => rows.some(p);
  const feed = (v, tok) => {
    if (G.busy || rows.some((r) => r.v === v)) return;
    const ra = A.chain(v).at(-1),
      rb = B.chain(v).at(-1),
      y = 220 + rows.length * 32;
    rows.push({ v, ra, rb });
    good();
    SFX.snap();
    if (tok) {
      tok.used = true;
      tok.style.opacity = 0.3;
      tok.style.pointerEvents = 'none';
      moveTo(tok, tok.hx, tok.hy);
    }
    a.show(v);
    b.show(v);
    const eq = ra === rb;
    [
      [num(v), 372],
      [num(ra), 455],
      [num(rb), 535],
      [eq ? '=' : '≠', 605],
    ].forEach(([t, x], k) => {
      const e = text(t, x, y, 19, '', tableG);
      if (k === 3) e.style.fill = eq ? 'var(--ok)' : 'var(--red)';
      e.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300, delay: 500, fill: 'backwards' });
    });
    line(`avec ${num(v)} :  ${A.short} donne ${num(ra)}   ·   ${B.short} donne ${num(rb)}`);
    if (mode === 'trials') {
      chest(rows.length);
      status.textContent = `essais : ${rows.length} · tous égaux`;
      const ok = rows.length >= need && has((r) => r.v === 0) && has((r) => r.v < 0);
      if (ok)
        return done(
          `${rows.length} essais, ${rows.length} égalités. Mais il y a une infinité de nombres : des essais ne prouvent pas. Il faut une lettre.`,
          { chestText: String(rows.length) },
        );
      zero(
        rows.length >= need
          ? `${rows.length} essais égaux. Essaie aussi ${has((r) => r.v === 0) ? 'un nombre négatif' : '0'} : on ne sait jamais.`
          : `Essai n° ${rows.length} : ${num(ra)} et ${num(rb)}, égaux. Encore ?`,
        null,
      );
    } else if (eq) {
      zero(`Avec ${num(v)}, les deux donnent ${num(ra)}. Ça ne sépare rien : cherche un autre nombre.`, null);
      status.textContent = 'égaux… pour l’instant';
    } else {
      burst(605, y - 6, 'var(--red)', 14);
      status.textContent = `${num(v)} les sépare`;
      return done(
        `Avec ${num(v)} : ${A.short} donne ${num(ra)}, ${B.short} donne ${num(rb)}. Les essais 0 et 1 t’auraient trompé ; un seul nombre suffit à les séparer.`,
        { chestText: num(v) },
      );
    }
  };
  const toks = nums.map((v, i) => {
    const t = token(480 - (nums.length - 1) * 46 + i * 92, 50, num(v), { r: 26 });
    if (i === 0) t.setAttribute('id', 'tw0');
    movable(t, (q, moved) => {
      if (!moved || q.y > 90) feed(v, t);
      return false;
    });
    return t;
  });
  setSolver(async () => {
    const order =
      mode === 'trials' ? [...nums].sort((p, q) => (p === 0 ? -1 : q === 0 ? 1 : p < 0 ? -1 : q < 0 ? 1 : 0)) : nums;
    for (const v of order) {
      if (G.busy) break;
      feed(v, toks[nums.indexOf(v)]);
      await wait(500);
    }
  });
  hint([toks[0].hx, 50], [480, 112]);
  line(mode === 'trials' ? 'A et B : toujours le même résultat ?' : 'égaux pour 0 et pour 1… et pour les autres ?');
  status.textContent =
    mode === 'trials' ? `glisse au moins ${need} nombres dans l’entrée` : 'glisse un nombre dans l’entrée';
}

/**
 * DRAG A CARD onto a plate — the two programmes, reduced: when both plates carry the same reduced expression, the « = »
 * locks. A card is refused by a computed case.
 */
function balance({ intro, A, B, cards }) {
  zero(intro, 2);
  const plates = [
    [A, 70],
    [B, 550],
  ].map(([P, x]) => {
    text(P.name, x + 170, 96, 18).style.fill = P.color;
    text(`${P.expr} =`, x + 170, 150, 28);
    const r = box(x, 180, 340, 76, 'var(--bed)', {
      stroke: 'var(--hot)',
      'stroke-width': 3,
      'stroke-dasharray': '8 6',
    });
    const t = text('?', x + 170, 228, 28, 'soft');
    return { P, x, r, t, full: false };
  });
  const lock = el('g', { transform: 'translate(480,218)' });
  el('circle', { r: 36, fill: 'var(--panel2)', stroke: 'var(--line)', 'stroke-width': 4 }, lock);
  const lockT = text('?', 0, 12, 34, '', lock);
  text('glisse sur chaque case la forme réduite', 480, 330, 16, 'soft');
  const W = 164;
  const tray = cards.map((o, k) => {
    const c = card(480 - (cards.length * (W + 12) - 12) / 2 + k * (W + 12), 360, W, 58, o.t, { size: 22 });
    Object.assign(c, o);
    movable(c, (q, moved) => {
      const p = plates.find((pl) => !pl.full && inside(q, zone(pl.x, 180, 340, 76), 30));
      return moved && p ? put(c, p) : false;
    });
    return c;
  });
  const refresh = () => {
    chest(plates.filter((p) => !p.full).length);
    line(`${A.expr} = ${plates[0].full ? A.red : '?'}     ${B.expr} = ${plates[1].full ? B.red : '?'}`);
  };
  const put = (c, p) => {
    if (G.busy) return false;
    if (c.t !== p.P.red) {
      const v = witness(p.P.f, c.f, 3);
      bad(`Avec x = ${num(v)}, ${p.P.expr} donne ${num(p.P.f(v))} ; ta carte donne ${num(c.f(v))}.`);
      return false;
    }
    c.used = true;
    p.full = true;
    good();
    SFX.snap();
    burst(p.x + 170, 218);
    moveTo(c, p.x + 170 - W / 2, 189);
    p.t.textContent = '';
    refresh();
    if (plates.every((q) => q.full)) {
      lockT.textContent = '=';
      lock.firstChild.setAttribute('stroke', 'var(--ok)');
      text('🔒', 0, -46, 24, '', lock);
      line(`${A.expr} = ${A.red} = ${B.expr}`);
      done(
        `Même expression réduite : ${A.red}. A et B donnent le même résultat pour TOUT nombre. Ça, c’est une preuve.`,
      );
    } else zero(`${p.P.expr} = ${p.P.red}. Et l’autre recette ?`, null);
    return true;
  };
  setSolver(async () => {
    for (const p of plates) {
      if (p.full || G.busy) continue;
      put(
        tray.find((c) => !c.used && c.t === p.P.red),
        p,
      );
      await wait(500);
    }
  });
  hint([tray[0].hx + W / 2, 389], [plates[0].x + 170, 218]);
  refresh();
}

// ————————————————————————— 🗝 3 · true for all? —————————————————————————
/**
 * DRAG A NUMBER into the claim, then DRAG THE CLAIM to a bin — the board computes both sides for each number and files it
 * under « marche » or « ne marche pas »; the claim goes to « réfutée » (with its counter-example) or « pas réfutée : il
 * faudra une preuve ». A true claim can not be refuted: every number works.
 */
function claim({ intro, say, nums, test }) {
  zero(intro, '?');
  const tried = [],
    kids = { yes: 0, no: 0 };
  const cardC = card(140, 30, 680, 70, `« ${say} »`, { size: 21, stroke: 'var(--hot)' });
  text('glisse un nombre dans la phrase · puis glisse la phrase dans un bac', 480, 128, 16, 'soft');
  box(60, 205, 400, 195, 'var(--panel2)');
  box(500, 205, 400, 195, 'var(--panel2)');
  text('✔ marche', 260, 230, 18).style.fill = 'var(--ok)';
  text('✘ ne marche pas', 700, 230, 18).style.fill = 'var(--red)';
  const bins = [
    { id: 'no', label: 'réfutée', sub: 'un contre-exemple la casse', x: 60, col: 'var(--red)' },
    { id: 'yes', label: 'pas réfutée', sub: 'il faudra une preuve', x: 500, col: 'var(--ok)' },
  ].map((b) => {
    box(b.x, 420, 400, 86, 'var(--bed)', { stroke: b.col, 'stroke-width': 3, 'stroke-dasharray': '10 7' });
    text(b.label, b.x + 200, 456, 22).style.fill = b.col;
    text(b.sub, b.x + 200, 484, 16, 'soft');
    return b;
  });
  const counter = () => tried.find((r) => !r.ok);
  const refresh = () => {
    chest(tried.length);
    const c = counter();
    line(
      c
        ? `contre-exemple : ${c.detail}`
        : tried.length
          ? `${tried.length} essai${tried.length > 1 ? 's' : ''}, tous marchent`
          : 'vrai pour tous les nombres ?',
    );
  };
  const feed = (v, tok) => {
    if (G.busy || tok.used) return;
    const r = { v, ...test(v) };
    tried.push(r);
    good();
    SFX.snap();
    tok.used = true;
    popOut(tok);
    const col = r.ok ? 'yes' : 'no',
      y = 258 + kids[col]++ * 24;
    const e = text(r.detail, r.ok ? 260 : 700, y, 18);
    e.style.fill = r.ok ? 'var(--ink)' : 'var(--red)';
    e.animate(
      [
        { opacity: 0, transform: 'translateY(-10px)' },
        { opacity: 1, transform: 'translateY(0)' },
      ],
      { duration: 300 },
    );
    if (!r.ok) {
      burst(700, y - 6, 'var(--red)', 12);
      zero(`${r.detail} : la phrase ne marche pas pour ${num(v)}.`, null, '');
    } else zero(`${r.detail} : ça marche. Un essai de plus, ou ta conclusion ?`, null);
    refresh();
  };
  const toks = nums.map((v, i) => {
    const t = token(480 - (nums.length - 1) * 50 + i * 100, 165, num(v), { r: 27 });
    movable(t, (q, moved) => {
      if (!moved || inside(q, zone(140, 30, 680, 70), 20)) feed(v, t);
      return false;
    });
    return t;
  });
  const file = (b) => {
    if (G.busy) return false;
    const c = counter(),
      truth = nums.every((v) => test(v).ok);
    if (b.id === 'no') {
      if (c) {
        good();
        SFX.pop();
        line(`réfutée : ${c.detail}`);
        done(`Réfutée par UN seul nombre : ${num(c.v)}. Peu importe combien d’autres marchent.`);
        return true;
      }
      bad(
        tried.length
          ? `Ta colonne « ne marche pas » est vide : aucun nombre ne la casse encore.`
          : 'Rien ne la casse encore : essaie d’abord des nombres.',
      );
      return false;
    }
    if (c) {
      bad(`La colonne « ne marche pas » contient ${num(c.v)} : un seul contre-exemple suffit à la réfuter.`);
      return false;
    }
    if (!truth && tried.length < nums.length) {
      bad(
        `Tu as essayé ${tried.length} nombre${tried.length > 1 ? 's' : ''} sur ${nums.length} : essaie les autres avant de conclure.`,
      );
      return false;
    }
    if (tried.length < 4) {
      zero(
        `Seulement ${tried.length} essai${tried.length > 1 ? 's' : ''}. Essaie encore un peu, surtout les nombres « bizarres ».`,
        null,
      );
      return false;
    }
    good();
    SFX.pop();
    line(`${tried.length} essais marchent… preuve à faire`);
    done('Aucun nombre ne la casse. Mais des essais ne prouvent rien : il faudra une preuve avec une lettre.');
    return true;
  };
  movable(cardC, (q, moved) => {
    const b = bins.find((k) => inside(q, zone(k.x, 420, 400, 86), 20));
    return moved && b ? file(b) : false;
  });
  setSolver(async () => {
    const truth = nums.every((v) => test(v).ok);
    for (let i = 0; i < nums.length && !counter() && !(truth && tried.length >= 4); i++) {
      feed(nums[i], toks[i]);
      await wait(380);
    }
    file(bins[counter() ? 0 : 1]);
  });
  hint([toks[0].hx, 165], [480, 66]);
  refresh();
}

// ————————————————————————— 🗝 4 · integers written with a letter —————————————————————————
const STRIP_W = 230,
  UNIT = 50,
  RH4 = 50;
function stripN(x, y, parent) {
  const p = piece(x, y, STRIP_W, RH4, FILL.strip, '', parent);
  // the ragged end: n is a length we do not know
  el(
    'path',
    { d: `M${STRIP_W - 18} 2l10 10-10 10 10 10-10 10 10 8`, stroke: 'var(--board)', 'stroke-width': 3, fill: 'none' },
    p,
  );
  text('n', STRIP_W / 2, RH4 / 2 + 8, 22, '', p).style.fill = '#fff';
  return p;
}
function unitSlab(x, y, parent, cls = 'pc') {
  const p = piece(x, y, UNIT, RH4, FILL.unit, cls, parent);
  text('1', UNIT / 2, RH4 / 2 + 7, 19, '', p).style.fill = '#2b1d00';
  return Object.assign(p, { hx: x, hy: y });
}
const nPlus = (c) => (c ? `n + ${c}` : 'n');
const nPar = (c) => (c ? `(n + ${c})` : 'n');

/**
 * CLICK then DRAG A SLAB — three integers that follow each other. With numbers first (4, 5, 6 → 15 = 3 × 5), then with n:
 * one unit slab moves from the third row to the first, the three rows become equal: 3n + 3 = 3(n + 1).
 */
function three(intro) {
  zero(intro, 2);
  const X0 = 170,
    rowY = (i) => 96 + i * 80;
  const g = el('g'),
    labels = el('g');
  const sumT = text('', 480, 372, 24);
  const seen = new Set();
  let phase = 'num',
    counts = [0, 1, 2],
    btns = [];
  const drawNums = (s) => {
    g.innerHTML = '';
    labels.innerHTML = '';
    [s, s + 1, s + 2].forEach((v, i) => {
      text(String(v), X0 - 50, rowY(i) + 34, 24, '', labels);
      for (let j = 0; j < v; j++)
        el(
          'rect',
          { x: X0 + j * 34, y: rowY(i) + 6, width: 30, height: 38, rx: 6, fill: i === 1 ? FILL.strip : FILL.unit },
          g,
        ).animate([{ opacity: 0 }, { opacity: 1 }], { duration: 200, delay: j * 25 + i * 120, fill: 'backwards' });
    });
  };
  const start = (s) => {
    if (G.busy || phase !== 'num') return;
    seen.add(s);
    good();
    SFX.snap();
    drawNums(s);
    const t = 3 * s + 3;
    sumT.textContent = `${s} + ${s + 1} + ${s + 2} = ${t} = 3 × ${s + 1}`;
    line(`${s} + ${s + 1} + ${s + 2} = ${t} = 3 × ${s + 1}`);
    chest(Math.max(0, 2 - seen.size));
    if (seen.size < 2)
      return zero(`${t} = 3 × ${s + 1} : trois fois le nombre du milieu. Essaie l’autre départ.`, null);
    zero('Deux fois, un multiple de 3. Hasard ? Passe à la lettre : ça marchera pour TOUS les entiers.', null);
    btns.push(button('Et pour un entier n ? ▸', 600, 440, 300, toLetter, 'var(--unit)'));
  };
  const renderLetter = () => {
    g.innerHTML = '';
    labels.innerHTML = '';
    counts.forEach((c, i) => {
      text(nPlus(c), X0 - 70, rowY(i) + 33, 21, '', labels);
      stripN(X0, rowY(i), g);
      for (let j = 0; j < c; j++) {
        const u = unitSlab(X0 + STRIP_W + 8 + j * (UNIT + 6), rowY(i), g);
        u.row = i;
        movable(u, (q, moved) => moved && move(u.row, rowAt(q)));
      }
    });
  };
  const rowAt = (q) => [0, 1, 2].find((i) => q.y > rowY(i) - 18 && q.y < rowY(i) + RH4 + 18 && q.x > X0 - 40);
  const toLetter = () => {
    if (G.busy || phase !== 'num' || seen.size < 2) return;
    phase = 'n';
    good();
    SFX.flip();
    btns.forEach((b) => b.remove());
    tip.textContent = 'glisse UNE dalle 1 d’une rangée à une autre';
    renderLetter();
    sumT.textContent = '3 bandes n et 3 dalles 1';
    line('n + (n + 1) + (n + 2) = 3n + 3');
    zero(
      'Trois entiers qui se suivent : n, n + 1, n + 2. Déplace UNE dalle 1 pour rendre les trois rangées égales.',
      1,
    );
    chest(1);
    hint([X0 + STRIP_W + 8 + UNIT + 30, rowY(2) + 25], [X0 + STRIP_W + 30, rowY(0) + 25]);
  };
  const move = (from, to) => {
    if (G.busy || to === undefined || to === from) return false;
    if (counts[from] <= counts[to] + 1) {
      const would = counts.map((c, i) => c + (i === to ? 1 : i === from ? -1 : 0));
      bad(`Les rangées feraient ${would.map(nPlus).join(', ')} : elles ne sont pas égales.`);
      return false;
    }
    counts[from]--;
    counts[to]++;
    good();
    SFX.snap();
    renderLetter();
    if (counts.every((c) => c === counts[0])) {
      el(
        'path',
        {
          d: `M${X0 + STRIP_W + 76} ${rowY(0)}h14v${rowY(2) + RH4 - rowY(0)}h-14`,
          fill: 'none',
          stroke: 'var(--hot)',
          'stroke-width': 4,
        },
        labels,
      );
      text('3 fois (n + 1)', X0 + STRIP_W + 180, rowY(1) + 33, 24, '', labels).style.fill = 'var(--hot)';
      sumT.textContent = '3n + 3 = 3(n + 1)';
      burst(480, 200, 'var(--unit)', 18);
      line('n + (n + 1) + (n + 2) = 3n + 3 = 3(n + 1)');
      done('Trois rangées de n + 1 : la somme est 3(n + 1), un multiple de 3 pour TOUT entier n.');
    }
    return true;
  };
  [
    [4, 120],
    [10, 340],
  ].forEach(([s, x]) => btns.push(button(`${s}, ${s + 1}, ${s + 2}`, x, 440, 200, () => start(s), 'var(--sq)')));
  btns.forEach((b) => (b.querySelector('text').style.fill = '#fff'));
  const tip = text('clique un départ : trois entiers qui se suivent', 480, 64, 16, 'soft');
  [0, 1, 2].forEach((i) => {
    el(
      'rect',
      {
        x: X0,
        y: rowY(i),
        width: 420,
        height: RH4,
        rx: 10,
        fill: 'none',
        stroke: 'var(--line)',
        'stroke-width': 3,
        'stroke-dasharray': '10 8',
      },
      g,
    );
    text(['1er', '2e', '3e'][i], X0 - 50, rowY(i) + 33, 20, 'soft', labels);
  });
  sumT.textContent = '? + ? + ? = ?';
  setSolver(async () => {
    if (phase === 'num') {
      for (const s of [4, 10]) {
        if (!seen.has(s)) {
          start(s);
          await wait(500);
        }
      }
      toLetter();
      await wait(500);
    }
    move(2, 0);
  });
  hint([220, 466]);
  line('4 + 5 + 6 = ?');
}

/** DRAG A STRIP — two integers that follow each other: the strips pair up, one unit slab is left alone: 2n + 1, odd. */
function two(intro) {
  zero(intro, 1);
  const X0 = 190,
    Y1 = 150,
    Y2 = 300;
  text('3 + 4 = 7   ·   10 + 11 = 21   ·   25 + 26 = 51 : toujours impair ?', 480, 64, 18, 'soft');
  const lab1 = text('n', X0 - 60, Y1 + 33, 22),
    lab2 = text('n + 1', X0 - 70, Y2 + 33, 22);
  const s1 = stripN(X0, Y1);
  const s2 = Object.assign(stripN(X0, Y2), { hx: X0, hy: Y2 });
  s2.classList.add('pc');
  const u = unitSlab(X0 + STRIP_W + 8, Y2);
  const target = zone(X0 - 20, Y1 - 30, STRIP_W + 120, RH4 + 70);
  const pair = () => {
    if (G.busy) return false;
    s2.used = true;
    good();
    SFX.snap();
    moveTo(s2, X0, Y1 + RH4 + 4);
    dropIn(s2);
    lab1.textContent = '';
    lab2.textContent = '';
    el('path', {
      d: `M${X0 - 18} ${Y1}h-12v${2 * RH4 + 4}h12`,
      fill: 'none',
      stroke: 'var(--strip)',
      'stroke-width': 4,
    });
    text('2n', X0 - 56, Y1 + RH4 + 10, 24).style.fill = 'var(--strip)';
    text('des paires', X0 + STRIP_W / 2, Y1 - 14, 17, 'soft');
    u.r.setAttribute('stroke', 'var(--hot)');
    u.r.setAttribute('stroke-width', 4);
    text('+ 1 : seule', X0 + STRIP_W + 8 + UNIT / 2, Y2 + RH4 + 30, 18).style.fill = 'var(--hot)';
    burst(X0 + STRIP_W / 2, Y1 + RH4, 'var(--strip)', 16);
    line('n + (n + 1) = 2n + 1');
    done('2n, c’est des paires ; plus 1, une dalle seule. 2n + 1 est toujours impair.', { chestText: '1' });
    return true;
  };
  movable(s2, (q, moved) => moved && inside(q, target) && pair());
  movable(u, (q, moved) => {
    if (moved && inside(q, target)) bad('Une dalle 1 n’est pas une bande n : elles ne font pas une paire.');
    return false;
  });
  setSolver(async () => {
    pair();
  });
  hint([X0 + STRIP_W / 2, Y2 + 25], [X0 + STRIP_W / 2, Y1 + 25]);
  line('n + (n + 1) = ?');
}

// —— the recipes of the two apprentices ——
const INES = {
  short: 'A',
  name: 'la recette d’Inès (A)',
  color: 'var(--hot)',
  steps: ['choisir un nombre', 'ajouter 4', '× le nombre de départ'],
  chain: (v) => [v, v + 4, v * (v + 4)],
};
const MALIK = {
  short: 'B',
  name: 'la recette de Malik (B)',
  color: 'var(--water)',
  steps: ['choisir un nombre', 'ajouter 2', 'élever au carré', 'soustraire 4'],
  chain: (v) => [v, v + 2, (v + 2) ** 2, (v + 2) ** 2 - 4],
};
const CHLOE = {
  short: 'C',
  name: 'la recette C',
  color: 'var(--hot)',
  steps: ['choisir un nombre', 'ajouter 1', '× le nombre de départ'],
  chain: (v) => [v, v + 1, v * (v + 1)],
};
const DAN = {
  short: 'D',
  name: 'la recette D',
  color: 'var(--water)',
  steps: ['choisir un nombre', 'multiplier par 2'],
  chain: (v) => [v, 2 * v],
};

// —— drawings of the story ——
function recipeCard(x, y, who, color, lines, vals) {
  el('rect', {
    x,
    y,
    width: 310,
    height: 40 + lines.length * 30,
    rx: 12,
    fill: '#f4f6ff',
    stroke: color,
    'stroke-width': 4,
  });
  text(who, x + 155, y + 27, 18).style.fill = color;
  lines.forEach((l, i) => {
    left(text(l, x + 16, y + 60 + i * 30, 17)).style.fill = '#16203d';
    if (vals) right(text(vals[i], x + 294, y + 60 + i * 30, 18)).style.fill = '#c2410c';
  });
}
const ART_I = ['Choisir un nombre', 'ajouter 4', '× le nombre de départ'],
  ART_M = ['Choisir un nombre', 'ajouter 2', 'élever au carré', 'soustraire 4'];
const art = {
  two(vi, vm, chestT) {
    backdrop();
    person(null, 175, 250, { shirt: '#e07a3f', s: 1.15 });
    person(null, 785, 250, { shirt: '#3b6fd4', hair: '#1a1a1a', skin: '#c98f65', s: 1.15 });
    zeroArt(null, 480, 330, 1.6, chestT);
    recipeCard(20, 18, 'INÈS', '#c2410c', ART_I, vi);
    recipeCard(630, 18, 'MALIK', '#1d5fb8', ART_M, vm);
  },
  ask() {
    backdrop();
    zeroArt(null, 480, 300, 2.2, '?');
    recipeCard(20, 18, 'INÈS', '#c2410c', ART_I, ['x', '?', '?']);
    recipeCard(630, 18, 'MALIK', '#1d5fb8', ART_M, ['x', '?', '?', '?']);
    el('path', {
      d: 'M360 120h240a20 20 0 0 1 20 20v50a20 20 0 0 1-20 20h-100l-20 34-10-34h-110a20 20 0 0 1-20-20v-50a20 20 0 0 1 20-20z',
      fill: '#fff',
      stroke: '#19b6c9',
      'stroke-width': 4,
    });
    text('Toujours ?', 480, 176, 32).style.fill = '#16203d';
  },
};

// —— the sprint: a short programme in words, three expressions ——
function gen() {
  for (;;) {
    const f = rnd(0, 4),
      a = rnd(1, 7),
      k = rnd(2, 5),
      m = rnd(2, 3);
    let q, o;
    if (f === 0) {
      q = `ajouter ${a}, puis multiplier par ${k}`;
      o = [`${k}(x + ${a})`, `${k}x + ${a}`, `x + ${k * a}`];
    } else if (f === 1) {
      q = `multiplier par ${k}, puis ajouter ${a}`;
      o = [`${k}x + ${a}`, `${k}(x + ${a})`, `${k + a}x`];
    } else if (f === 2) {
      q = `ajouter ${a}, puis élever au carré`;
      o = [`(x + ${a})²`, `x + ${a}²`, `x² + ${a * a}`];
    } else if (f === 3) {
      q = `soustraire ${a}, puis multiplier par ${k}`;
      o = [`${k}(x − ${a})`, `${k}x − ${a}`, `${k}(x + ${a})`];
    } else {
      q = `multiplier par ${k}, ajouter ${a}, puis multiplier par ${m}`;
      o = [`${m}(${k}x + ${a})`, `${m * k}x + ${a}`, `${m + k}x + ${a}`];
    }
    if (new Set(o).size === 3) return { q: small(`Choisir x, ${q}.`, 1.55), o, a: 0 };
  }
}

const LESSON = {
  id: 'l4',
  n: 4,
  title: 'Prouver avec des lettres',
  tagline: 'les programmes de calcul',
  world: 'Le chantier des dalles',
  hello:
    'Deux apprentis, deux recettes pour compter les dalles. Donnent-elles toujours pareil ? Clique la première étape.',
  next: { title: 'Vers le brevet', href: 'chantier-lecon-5.html' },
  goals: [
    'écrire un programme de calcul avec une lettre',
    'prouver que deux programmes donnent toujours le même résultat',
    'réfuter une affirmation avec un seul contre-exemple',
    'prouver une propriété des entiers avec n',
  ],
  steps: [
    {
      id: 'warm',
      name: 'Échauffement',
      icon: '⚡',
      gesture: 'toucher',
      text: 'Six traductions rapides : des mots vers l’écriture avec une lettre.',
      bravo: 'Les mots deviennent des lettres. La suite : des programmes entiers.',
      rounds: [
        () =>
          quiz({
            intro: 'Six traductions éclair : des mots vers les lettres.',
            items: [
              {
                q: 'le double de x',
                o: ['2x', 'x²', 'x + 2'],
                a: 0,
                why: 'Le double, c’est 2 fois : x + x = 2x. x², c’est x fois x.',
              },
              {
                q: 'le carré de x',
                o: ['x²', '2x', 'x + x'],
                a: 0,
                why: 'Le carré, c’est x × x. Avec 3 : 3² = 9, et 2 × 3 = 6.',
              },
              {
                q: small('ajouter 3 à x, puis multiplier le résultat par 2', 1.7),
                o: ['2(x + 3)', '2x + 3', 'x + 6'],
                a: 0,
                why: 'Avec 5 : 5 + 3 = 8, puis 8 × 2 = 16. Or 2 × 5 + 3 = 13.',
              },
              { q: 'l’entier qui suit n', o: ['n + 1', 'n − 1', '2n'], a: 0, why: 'Après 7 vient 8 = 7 + 1.' },
              {
                q: small('un nombre pair s’écrit… (n entier)', 1.9),
                o: ['2n', 'n + 2', 'n²'],
                a: 0,
                why: 'Pair = double d’un entier. Avec n = 3 : n + 2 = 5, impair.',
              },
              {
                q: '3(x + 2)',
                o: ['3x + 6', '3x + 2', 'x + 6'],
                a: 0,
                why: 'Le 3 multiplie chaque terme : 3 × x et 3 × 2.',
              },
            ],
          }),
      ],
    },
    {
      id: 'story',
      name: 'Les deux recettes',
      icon: '💬',
      auto: true,
      text: 'Deux apprentis, deux recettes, un patron qui doute.',
      rounds: [
        () =>
          story([
            {
              art: () => art.two(['2', '6', '12'], ['2', '4', '16', '12'], '2'),
              who: 'INÈS ET MALIK',
              say: 'Le client donne le côté : 2. Inès trouve 12 dalles avec sa recette. Malik aussi : 12 !',
              zero: 'Côté 2 : 12 et 12. Pareil.',
              chest: '2',
              line: 'avec 2 :  A donne 12   ·   B donne 12',
            },
            {
              art: () => art.two(['5', '9', '45'], ['5', '7', '49', '45'], '5'),
              who: 'INÈS ET MALIK',
              say: 'Un autre client : côté 5. Inès : 45. Malik : 45. « On a les deux la bonne recette ! »',
              zero: 'Côté 5 : 45 et 45. Encore pareil.',
              chest: '5',
              line: 'avec 5 :  A donne 45   ·   B donne 45',
            },
            {
              art: art.ask,
              who: 'ZÉRO',
              say: 'Pareil pour 2 et pour 5. Mais pour TOUS les côtés ? Un essai de plus ne suffira jamais. Une lettre, si.',
              line: 'A et B : toujours le même résultat ?',
            },
          ]),
      ],
    },
    {
      id: 'k1',
      name: 'La machine',
      icon: '🗝',
      gesture: 'glisser un nombre · glisser une carte',
      key: {
        name: 'la clé de la machine',
        rule: 'un programme de calcul = une expression\nchaque étape agit sur TOUT le résultat précédent',
      },
      text: 'Glisse un nombre dans l’entrée de la machine, puis la lettre x. À chaque étape, glisse la carte qui dit ce qui sort.',
      rounds: [
        () =>
          machine({
            intro: 'Une machine à deux étapes. Fais-y passer un nombre, puis x.',
            nums: [5, 2, 10],
            final: '2x + 6',
            steps: [
              {
                op: '+ 3',
                cards: [
                  ['x + 3', (x) => x + 3],
                  ['3x', (x) => 3 * x],
                  ['3', () => 3],
                ],
              },
              {
                op: '× 2',
                cards: [
                  ['2(x + 3)', (x) => 2 * (x + 3)],
                  ['2x + 3', (x) => 2 * x + 3],
                  ['x + 6', (x) => x + 6],
                ],
              },
            ],
          }),
        () =>
          machine({
            intro: 'Trois étapes. Attention à ce que multiplie le dernier « × 2 ».',
            nums: [5, 2, 10],
            final: '6x − 8',
            steps: [
              {
                op: '× 3',
                cards: [
                  ['3x', (x) => 3 * x],
                  ['x + 3', (x) => x + 3],
                  ['x³', (x) => x ** 3],
                ],
              },
              {
                op: '− 4',
                cards: [
                  ['3x − 4', (x) => 3 * x - 4],
                  ['3(x − 4)', (x) => 3 * (x - 4)],
                  ['x − 4', (x) => x - 4],
                ],
              },
              {
                op: '× 2',
                cards: [
                  ['2(3x − 4)', (x) => 2 * (3 * x - 4)],
                  ['2 × 3x − 4', (x) => 6 * x - 4],
                  ['3x − 8', (x) => 3 * x - 8],
                ],
              },
            ],
          }),
        () =>
          machine({
            intro: 'La recette de Malik. « Au carré » agit sur tout ce qui sort.',
            nums: [5, 1, -2],
            final: 'x² + 4x',
            steps: [
              {
                op: '+ 2',
                cards: [
                  ['x + 2', (x) => x + 2],
                  ['2x', (x) => 2 * x],
                  ['x²', (x) => x * x],
                ],
              },
              {
                op: 'au carré',
                cards: [
                  ['(x + 2)²', (x) => (x + 2) ** 2],
                  ['x + 2²', (x) => x + 4],
                  ['x² + 4', (x) => x * x + 4],
                ],
              },
              {
                op: '− 4',
                cards: [
                  ['(x + 2)² − 4', (x) => (x + 2) ** 2 - 4],
                  ['(x − 2)²', (x) => (x - 2) ** 2],
                  ['x² − 4', (x) => x * x - 4],
                ],
              },
            ],
          }),
        () =>
          written({
            intro: 'Sans machine, comme sur ta copie.',
            prompt: 'Choisir un nombre x ; ajouter 5 ; multiplier par 4 ; soustraire 7.<br>Écris le résultat réduit.',
            template: ['résultat = ', { a: 4 }, 'x ', { a: '+', o: ['+', '−'] }, ' ', { a: 13 }],
            help: 'Les parenthèses d’abord : 4(x + 5) − 7 = 4x + 20 − 7.',
            bravo: '4(x + 5) − 7 = 4x + 20 − 7 = 4x + 13.',
            lineText: 'x → x + 5 → 4(x + 5) → 4(x + 5) − 7 = ?',
          }),
      ],
    },
    {
      id: 'k2',
      name: 'Toujours égaux ?',
      icon: '🗝',
      gesture: 'glisser des nombres · écrire · glisser des cartes',
      key: {
        name: 'la clé de la preuve',
        rule: 'des essais ne prouvent pas\ndeux expressions égales après réduction : toujours égaux',
      },
      text: 'Fais passer des nombres dans les deux recettes. Puis prouve, avec x, qu’elles donnent toujours pareil.',
      bet: {
        q: 'Deux programmes donnent le même résultat pour 1, 2 et 3. Sont-ils toujours égaux ?',
        o: ['oui, c’est prouvé', 'on ne sait pas encore', 'non'],
        a: 1,
      },
      rounds: [
        () =>
          twins({
            intro: 'Un nombre dans l’entrée va dans les deux recettes. Essaie-en plusieurs, dont 0 et un négatif.',
            A: INES,
            B: MALIK,
            nums: [3, 10, 0, -3, 1, -1],
          }),
        () =>
          written({
            intro: 'Avec x maintenant. La recette de Malik donne (x + 2)² − 4 : développe et réduis.',
            prompt: 'Développe B, puis réduis.',
            template: ['(x + 2)² − 4 = x² + ', { a: 4 }, 'x + ', { a: 4 }, ' − 4 = x² + ', { a: 4 }, 'x'],
            help: '(x + 2)² = x² + 2 × x × 2 + 2² = x² + 4x + 4.',
            bravo: '(x + 2)² − 4 = x² + 4x + 4 − 4 = x² + 4x.',
            lineText: 'B = (x + 2)² − 4 = ?',
          }),
        () =>
          balance({
            intro: 'Pose la forme réduite de chaque recette. Si c’est la même, le « = » se verrouille.',
            A: {
              name: 'A, la recette d’Inès',
              color: 'var(--hot)',
              expr: 'x(x + 4)',
              red: 'x² + 4x',
              f: (x) => x * (x + 4),
            },
            B: {
              name: 'B, la recette de Malik',
              color: 'var(--water)',
              expr: '(x + 2)² − 4',
              red: 'x² + 4x',
              f: (x) => (x + 2) ** 2 - 4,
            },
            cards: shuffle([
              { t: 'x² + 4x', f: (x) => x * x + 4 * x },
              { t: 'x² + 4', f: (x) => x * x + 4 },
              { t: 'x² + 4x', f: (x) => x * x + 4 * x },
              { t: 'x² + 4x + 4', f: (x) => x * x + 4 * x + 4 },
              { t: 'x²', f: (x) => x * x },
            ]),
          }),
        () =>
          twins({
            intro: 'Deux autres recettes, C et D. Avec 0 : pareil. Avec 1 : pareil. Trouve le nombre qui les sépare.',
            A: CHLOE,
            B: DAN,
            nums: [0, 1, 2, -1, 3],
            mode: 'separate',
          }),
      ],
    },
    {
      id: 'k3',
      name: 'Le contre-exemple',
      icon: '🗝',
      gesture: 'cliquer · glisser un nombre · glisser la phrase',
      key: {
        name: 'la clé du contre-exemple',
        rule: 'un seul contre-exemple suffit à réfuter\nmille exemples ne prouvent rien',
      },
      text: 'Une phrase « toujours vraie » ? Glisse des nombres dedans. Un seul qui ne marche pas, et elle tombe.',
      bet: {
        q: 'Une phrase marche pour mille nombres, mais pas pour un seul. Est-elle vraie pour tous ?',
        o: ['oui, presque', 'non, elle est réfutée', 'on ne peut pas savoir'],
        a: 1,
      },
      rounds: [
        () =>
          cheater({
            intro: 'Un camarade a « vérifié » avec 0. Démasque-le.',
            who: 'Un camarade affirme, « vérifié avec 0 » :',
            fl: '(x + 1)²',
            gl: 'x² + 1',
            f: (x) => (x + 1) ** 2,
            g: (x) => x * x + 1,
            xs: [0, 1, 2, 3, -1],
          }),
        () =>
          claim({
            intro: 'Cette phrase te paraît vraie ? Teste-la, puis range-la.',
            say: 'Le carré d’un nombre est toujours plus grand que lui.',
            nums: [3, 10, -2, 0.5, 0, 1],
            test: (v) => {
              const s = v * v;
              return { ok: s > v, detail: `${par(v)}² = ${num(s)} ${s > v ? '>' : s === v ? '=' : '<'} ${num(v)}` };
            },
          }),
        () =>
          claim({
            intro: 'Ici, n est un entier. Teste, puis range.',
            say: 'n² + n est toujours pair (n entier).',
            nums: [3, 10, 0, 1, -2, 7],
            test: (v) => {
              const s = v * v + v;
              return {
                ok: s % 2 === 0,
                detail: `${par(v)}² + ${par(v)} = ${num(s)}, ${s % 2 === 0 ? 'pair' : 'impair'}`,
              };
            },
          }),
        () =>
          claim({
            intro: 'Dernière phrase. Teste, puis range.',
            say: 'Le double d’un nombre est toujours plus grand que lui.',
            nums: [3, 10, 1, 0.5, 0, -2],
            test: (v) => {
              const s = 2 * v;
              return { ok: s > v, detail: `2 × ${par(v)} = ${num(s)} ${s > v ? '>' : s === v ? '=' : '<'} ${num(v)}` };
            },
          }),
      ],
    },
    {
      id: 'k4',
      name: 'Les entiers',
      icon: '🗝',
      gesture: 'cliquer · glisser une dalle · écrire',
      key: {
        name: 'la clé des entiers',
        rule: 'trois entiers qui se suivent : n, n + 1, n + 2\nleur somme : 3n + 3 = 3(n + 1)',
      },
      text: 'Des rangées de dalles pour des entiers qui se suivent. Avec des nombres, puis avec n.',
      bet: {
        q: 'La somme de trois entiers qui se suivent est toujours…',
        o: ['paire', 'un multiple de 3', 'impaire'],
        a: 1,
      },
      rounds: [
        () => three('Trois entiers qui se suivent, en rangées de dalles. Clique un départ.'),
        () =>
          two(
            'Deux entiers qui se suivent : n et n + 1. Glisse la bande du bas sur celle du haut pour faire une paire.',
          ),
        () =>
          written({
            intro: 'Par écrit, la preuve des trois entiers.',
            prompt: 'Réduis, puis factorise par 3.',
            template: ['n + (n + 1) + (n + 2) = ', { a: 3 }, 'n + ', { a: 3 }, ' = 3(n + ', { a: 1 }, ')'],
            help: 'Trois n, et 1 + 2 = 3 dalles. Puis 3n + 3 = 3 × n + 3 × 1.',
            bravo: '3n + 3 = 3(n + 1) : un multiple de 3, quel que soit n.',
            lineText: 'n + (n + 1) + (n + 2) = ?',
          }),
      ],
    },
    {
      id: 'sprint',
      name: 'Le sprint',
      icon: '🏁',
      gesture: 'toucher vite',
      text: 'Soixante secondes. Un programme, trois expressions, tu touches la bonne.',
      bravo: 'Les parenthèses tombent juste, même à toute vitesse.',
      rounds: [
        () =>
          sprint({
            intro: 'Soixante secondes de programmes. Méfie-toi des parenthèses oubliées.',
            gen,
            goals: [5, 8, 11],
          }),
      ],
    },
    {
      id: 'brevet',
      name: 'Défi brevet',
      icon: '🎓',
      gesture: 'écrire',
      text: 'Le grand classique du brevet : deux programmes, quatre questions.',
      bravo: 'Le programme de calcul du brevet : c’est fait.',
      rounds: [
        () =>
          brevet({
            title: 'Deux programmes de calcul',
            statement:
              '<b>Programme A</b> : choisir un nombre ; ajouter 5 ; multiplier le résultat par 2 ; soustraire 10.<br><b>Programme B</b> : choisir un nombre ; le multiplier par 2.',
            parts: [
              {
                q: 'Quel résultat donne le programme A avec 3 ?',
                template: ['A donne ', { a: 6 }],
                help: '3 + 5 = 8 ; 8 × 2 = 16 ; 16 − 10 = 6.',
                ok: '(3 + 5) × 2 − 10 = 6',
              },
              {
                q: 'Et avec −2 ?',
                template: ['A donne ', { a: -4 }],
                help: '−2 + 5 = 3 ; 3 × 2 = 6 ; 6 − 10 = −4.',
                ok: '(−2 + 5) × 2 − 10 = −4',
              },
              {
                q: 'On choisit x. Écris le résultat de A, puis réduis-le.',
                template: ['2(x + ', { a: 5 }, ') − 10 = ', { a: 2 }, 'x + ', { a: 10 }, ' − 10 = ', { a: 2 }, 'x'],
                help: 'x + 5, le tout × 2 : 2(x + 5) = 2x + 10.',
                ok: '2(x + 5) − 10 = 2x',
              },
              {
                q: 'A et B donnent-ils toujours le même résultat ?',
                template: ['A = 2x et B = ', { a: 2 }, 'x : ', { a: 'oui', o: ['oui', 'non'] }],
                help: 'B : x multiplié par 2. Compare les deux expressions réduites.',
                ok: 'A = B = 2x pour tout x : c’est prouvé.',
              },
            ],
          }),
      ],
    },
    {
      id: 'fiche',
      name: 'La fiche',
      icon: '📄',
      auto: true,
      text: 'Ta page de révision : les règles, un exemple, les pièges.',
      rounds: [
        () =>
          fiche({
            rules: [
              {
                rule: 'programme de calcul = expression',
                name: 'chaque étape agit sur TOUT le résultat',
                ex: 'ajouter 3, puis × 2 : 2(x + 3)',
              },
              {
                rule: 'mêmes formes réduites ⇒ toujours égaux',
                name: 'prouver avec une lettre',
                ex: 'x(x + 4) = x² + 4x = (x + 2)² − 4',
              },
              {
                rule: 'un contre-exemple suffit à réfuter',
                name: 'réfuter',
                ex: '(x + 1)² = x² + 1 ? pour x = 1 : 4 et 2',
              },
              {
                rule: 'n, n + 1, n + 2 : somme 3(n + 1)',
                name: 'les entiers avec n',
                ex: 'n + (n + 1) + (n + 2) = 3n + 3',
              },
            ],
            example: [
              'A : ajouter 5 ; × 2 ; soustraire 10.  B : × 2.',
              'A = 2(x + 5) − 10 = 2x + 10 − 10 = 2x',
              'A = B = 2x : toujours le même résultat, c’est prouvé.',
            ],
            traps: [
              'Oublier les parenthèses : « ajouter 3 puis × 2 », c’est 2(x + 3), pas 2x + 3.',
              'Croire qu’une phrase est vraie parce qu’elle marche pour 1, 2 et 3.',
              'Croire qu’un contre-exemple ne suffit pas : un seul suffit.',
            ],
            words: [
              ['programme de calcul', 'une suite d’étapes à partir d’un nombre choisi'],
              ['conjecture', 'ce qu’on croit vrai après des essais'],
              ['contre-exemple', 'un nombre pour lequel la phrase ne marche pas'],
              ['prouver', 'montrer que c’est vrai pour TOUS les nombres, avec une lettre'],
            ],
          }),
      ],
    },
  ],
};
mount(LESSON);
