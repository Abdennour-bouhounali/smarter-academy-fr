/**
 * 🗝 1 · « La machine » — a programme de calcul is an expression (the prototype's `machine`, `l4.js`).
 * FEED then DRAG A CARD — a programme drawn as a column of steps. (a) a number token fed into the hopper travels through
 * the steps, each showing its result; (b) the token x is fed: at each step the student drags the right expression card
 * onto the step's output. A card is refused by a computed case: « avec 5, cette étape donne 16 ; ta carte donne 13 ».
 * steps: [{ op, cards: [[label, f], …] }] — the first card is right; f(x) is the result AFTER this step, from the start.
 */
import {
  text,
  wait,
  line,
  zero,
  chest,
  good,
  bad,
  setSolver,
  hint,
  inside,
  burst,
  SFX,
  num,
  popOut,
  dropIn,
  el,
} from '../../../../../../common/gameworld/slabYard';
import { roundEnd, shuffle, zone, witness, token, card, movable, box, appear } from './hand';

export function machine({ intro, steps, nums, final }) {
  const st = roundEnd();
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
  const trayTip = text('glisse la bonne carte sur la case « ? »', 520, trayY - 12, 16, 'soft');
  trayTip.style.visibility = 'hidden';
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
    if (st.over) return;
    fed = v;
    good();
    SFX.snap();
    cellN[0].textContent = num(v);
    steps.forEach((s, i) => {
      const c = cellN[i + 1];
      c.textContent = num(s.cards[0][1](v));
      appear(
        c,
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
        ? `Avec ${num(v)}, la colonne des nombres se refait : compare-la à tes cartes.`
        : `${num(v)} traverse chaque étape : chaque étape agit sur TOUT le résultat d’avant. Glisse maintenant x dans l’entrée.`,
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
    if (st.over || xFed) return;
    if (fed === null) {
      bad('D’abord un nombre : glisse 5, par exemple, pour voir le programme marcher.');
      return;
    }
    xFed = true;
    good();
    SFX.snap();
    popOut(xTok);
    letterT.remove();
    cellX[0].textContent = 'x';
    trayTip.style.visibility = 'visible';
    zero('Maintenant x entre. À chaque étape, glisse la carte qui dit ce qui sort.', null);
    showCards();
    refresh();
  };
  const dropCard = (c) => {
    if (st.over) return false;
    const rightF = steps[at].cards[0][1];
    if (!c.ok) {
      const v = witness(rightF, c.f, fed);
      bad(`Avec ${num(v)}, cette étape donne ${num(rightF(v))} ; ta carte donne ${num(c.f(v))}.`);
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
      zero(`Oui : ${c.t}. Étape suivante : ${steps[at].op} agit sur ${c.t} en entier.`, null);
      showCards();
      refresh();
      return true;
    }
    showCards();
    refresh();
    st.finish(
      `Le programme s’écrit ${c.t}${final ? ` = ${final}` : ''}. Chaque étape a agi sur TOUT le résultat d’avant.`,
    );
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
    while (at < n && !st.over) {
      dropCard(tray.find((c) => c.ok));
      await wait(450);
    }
  });
  hint([toks[0].hx, toks[0].hy], [LX + LW / 2, rowY(-1) + 28]);
  refresh();
}
