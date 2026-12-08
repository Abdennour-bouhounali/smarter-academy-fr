/**
 * 🗝 2 · « Toujours égaux ? » — two machines side by side (the prototype's `twins` and `balance`, `l4.js`).
 */
import {
  el,
  text,
  wait,
  line,
  zero,
  chest,
  good,
  bad,
  setSolver,
  hint,
  moveTo,
  inside,
  burst,
  SFX,
  num,
} from '../../../../../../common/gameworld/slabYard';
import { roundEnd, zone, witness, left, right, token, card, movable, box, appear } from './hand';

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
        appear(vals[i], [{ opacity: 0 }, { opacity: 1 }], { duration: 260, delay: i * 200, fill: 'backwards' });
      });
      res.textContent = `résultat : ${num(P.chain(v).at(-1))}`;
    },
  };
}

/**
 * FEED — one number goes into both recipes at once; the table keeps every trial. mode 'trials': enough trials (0 and a
 * negative among them) and Zéro says trials do not prove. mode 'separate': find the number that separates two recipes.
 */
export function twins({ intro, A, B, nums, mode = 'trials', need = 4 }) {
  const st = roundEnd();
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
    if (st.over || rows.some((r) => r.v === v)) return;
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
      appear(e, [{ opacity: 0 }, { opacity: 1 }], { duration: 300, delay: 500, fill: 'backwards' });
    });
    line(`avec ${num(v)} :  ${A.short} donne ${num(ra)}   ·   ${B.short} donne ${num(rb)}`);
    if (mode === 'trials') {
      chest(rows.length);
      status.textContent = `essais : ${rows.length} · tous égaux`;
      const ok = rows.length >= need && has((r) => r.v === 0) && has((r) => r.v < 0);
      if (ok)
        return st.finish(
          `${rows.length} essais, ${rows.length} égalités. Mais il y a une infinité de nombres : des essais ne prouvent pas. Il faut une lettre.`,
          { chestText: String(rows.length) },
        );
      zero(
        rows.length >= need
          ? `${rows.length} essais égaux. Essaie aussi ${has((r) => r.v === 0) ? 'un nombre négatif' : '0'} : on ne sait jamais.`
          : `Essai n° ${rows.length} : ${num(ra)} et ${num(rb)}, égaux. Encore ?`,
        null,
      );
    } else if (eq) {
      zero(`Avec ${num(v)}, les deux donnent ${num(ra)}. Ça ne sépare rien : cherche un autre nombre.`, null);
      status.textContent = 'égaux… pour l’instant';
    } else {
      burst(605, y - 6, 'var(--red)', 14);
      status.textContent = `${num(v)} les sépare`;
      return st.finish(
        `Avec ${num(v)} : ${A.short} donne ${num(ra)}, ${B.short} donne ${num(rb)}. Les essais 0 et 1 t’auraient trompé ; un seul nombre suffit à les séparer.`,
        { chestText: num(v) },
      );
    }
  };
  const toks = nums.map((v, i) => {
    const t = token(480 - (nums.length - 1) * 46 + i * 92, 50, num(v), { r: 26 });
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
      if (st.over) break;
      feed(v, toks[nums.indexOf(v)]);
      await wait(500);
    }
  });
  hint([toks[0].hx, 50], [480, 112]);
  line(mode === 'trials' ? 'A et B : toujours le même résultat ?' : 'égaux pour 0 et pour 1… et pour les autres ?');
  status.textContent =
    mode === 'trials' ? `glisse au moins ${need} nombres dans l’entrée` : 'glisse un nombre dans l’entrée';
}

/**
 * DRAG A CARD onto a plate — the two programmes, reduced: when both plates carry the same reduced expression, the « = »
 * locks. A card is refused by a computed case.
 */
export function balance({ intro, A, B, cards }) {
  const st = roundEnd();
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
    if (st.over) return false;
    if (c.t !== p.P.red) {
      const v = witness(p.P.f, c.f, 3);
      bad(`Avec x = ${num(v)}, ${p.P.expr} donne ${num(p.P.f(v))} ; ta carte donne ${num(c.f(v))}.`);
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
      st.finish(
        `Même expression réduite : ${A.red}. A et B donnent le même résultat pour TOUT nombre. Ça, c’est une preuve.`,
      );
    } else zero(`${p.P.expr} = ${p.P.red}. Et l’autre recette ?`, null);
    return true;
  };
  setSolver(async () => {
    for (const p of plates) {
      if (p.full || st.over) continue;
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
