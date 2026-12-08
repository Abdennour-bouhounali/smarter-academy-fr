/**
 * 🗝 4 · « Les entiers » — integers written with a letter (the prototype's `three` and `two`, `l4.js`).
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
  piece,
  burst,
  SFX,
  FILL,
  dropIn,
  button,
} from '../../../../../../common/gameworld/slabYard';
import { roundEnd, movable, appear } from './hand';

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

/** The two starts of the first part (three integers that follow each other, with numbers). */
export const THREE_STARTS = [4, 10];

/**
 * CLICK then DRAG A SLAB — three integers that follow each other. With numbers first (4, 5, 6 → 15 = 3 × 5), then with
 * n: one unit slab moves from the third row to the first, the three rows become equal: 3n + 3 = 3(n + 1).
 */
export function three(intro) {
  const st = roundEnd();
  zero(intro, 2);
  const X0 = 170,
    rowY = (i) => 96 + i * 80;
  const g = el('g'),
    labels = el('g');
  const sumT = text('', 480, 372, 24);
  const seen = new Set();
  let phase = 'num',
    btns = [];
  const counts = [0, 1, 2];
  const drawNums = (s) => {
    g.innerHTML = '';
    labels.innerHTML = '';
    [s, s + 1, s + 2].forEach((v, i) => {
      text(String(v), X0 - 50, rowY(i) + 34, 24, '', labels);
      for (let j = 0; j < v; j++)
        appear(
          el(
            'rect',
            { x: X0 + j * 34, y: rowY(i) + 6, width: 30, height: 38, rx: 6, fill: i === 1 ? FILL.strip : FILL.unit },
            g,
          ),
          [{ opacity: 0 }, { opacity: 1 }],
          { duration: 200, delay: j * 25 + i * 120, fill: 'backwards' },
        );
    });
  };
  const start = (s) => {
    if (st.over || phase !== 'num') return;
    seen.add(s);
    good();
    SFX.snap();
    drawNums(s);
    const t = 3 * s + 3;
    sumT.textContent = `${s} + ${s + 1} + ${s + 2} = ${t} = 3 × ${s + 1}`;
    line(`${s} + ${s + 1} + ${s + 2} = ${t} = 3 × ${s + 1}`);
    chest(Math.max(0, 2 - seen.size));
    if (seen.size < 2)
      return zero(`${t} = 3 × ${s + 1} : trois fois le nombre du milieu. Essaie l’autre départ.`, null);
    zero('Deux fois, un multiple de 3. Hasard ? Passe à la lettre : ça marchera pour TOUS les entiers.', null);
    btns.push(button('Et pour un entier n ? ▸', 600, 440, 300, toLetter, 'var(--unit)'));
  };
  const rowAt = (q) => [0, 1, 2].find((i) => q.y > rowY(i) - 18 && q.y < rowY(i) + RH4 + 18 && q.x > X0 - 40);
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
  const toLetter = () => {
    if (st.over || phase !== 'num' || seen.size < 2) return;
    phase = 'n';
    good();
    SFX.flip();
    btns.forEach((b) => b.remove());
    tip.textContent = 'glisse UNE dalle 1 d’une rangée à une autre';
    renderLetter();
    sumT.textContent = '3 bandes n et 3 dalles 1';
    line('n + (n + 1) + (n + 2) = 3n + 3');
    zero(
      'Trois entiers qui se suivent : n, n + 1, n + 2. Déplace UNE dalle 1 pour rendre les trois rangées égales.',
      1,
    );
    chest(1);
    hint([X0 + STRIP_W + 8 + UNIT + 30, rowY(2) + 25], [X0 + STRIP_W + 30, rowY(0) + 25]);
  };
  const move = (from, to) => {
    if (st.over || to === undefined || to === from) return false;
    if (counts[from] <= counts[to] + 1) {
      const would = counts.map((c, i) => c + (i === to ? 1 : i === from ? -1 : 0));
      bad(`Les rangées feraient ${would.map(nPlus).join(', ')} : elles ne sont pas égales.`);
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
      st.finish('Trois rangées de n + 1 : la somme est 3(n + 1), un multiple de 3 pour TOUT entier n.');
    }
    return true;
  };
  [
    [THREE_STARTS[0], 120],
    [THREE_STARTS[1], 340],
  ].forEach(([s, x]) => btns.push(button(`${s}, ${s + 1}, ${s + 2}`, x, 440, 200, () => start(s), 'var(--sq)')));
  btns.forEach((b) => (b.querySelector('text').style.fill = '#fff'));
  const tip = text('clique un départ : trois entiers qui se suivent', 480, 64, 16, 'soft');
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
      for (const s of THREE_STARTS) {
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
  line(`${THREE_STARTS[0]} + ${THREE_STARTS[0] + 1} + ${THREE_STARTS[0] + 2} = ?`);
}

/** The sums shown above the strips of `two` (two integers that follow each other: always odd?). */
export const TWO_STARTS = [3, 10, 25];

/** DRAG A STRIP — two integers that follow each other: the strips pair up, one unit slab is left alone: 2n + 1, odd. */
export function two(intro) {
  const st = roundEnd();
  zero(intro, 1);
  const X0 = 190,
    Y1 = 150,
    Y2 = 300;
  text(
    `${TWO_STARTS.map((s) => `${s} + ${s + 1} = ${2 * s + 1}`).join('   ·   ')} : toujours impair ?`,
    480,
    64,
    18,
    'soft',
  );
  const lab1 = text('n', X0 - 60, Y1 + 33, 22),
    lab2 = text('n + 1', X0 - 70, Y2 + 33, 22);
  stripN(X0, Y1);
  const s2 = Object.assign(stripN(X0, Y2), { hx: X0, hy: Y2 });
  s2.classList.add('pc');
  const u = unitSlab(X0 + STRIP_W + 8, Y2);
  const target = { px: X0 - 20, py: Y1 - 30, pw: STRIP_W + 120, ph: RH4 + 70 };
  const pair = () => {
    if (st.over) return false;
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
    text('+ 1 : seule', X0 + STRIP_W + 8 + UNIT / 2, Y2 + RH4 + 30, 18).style.fill = 'var(--hot)';
    burst(X0 + STRIP_W / 2, Y1 + RH4, 'var(--strip)', 16);
    line('n + (n + 1) = 2n + 1');
    st.finish('2n, c’est des paires ; plus 1, une dalle seule. 2n + 1 est toujours impair.', { chestText: '1' });
    return true;
  };
  movable(s2, (q, moved) => moved && inside(q, target) && pair());
  movable(u, (q, moved) => {
    if (moved && inside(q, target)) bad('Une dalle 1 n’est pas une bande n : elles ne font pas une paire.');
    return false;
  });
  setSolver(async () => {
    pair();
  });
  hint([X0 + STRIP_W / 2, Y2 + 25], [X0 + STRIP_W / 2, Y1 + 25]);
  line('n + (n + 1) = ?');
}
