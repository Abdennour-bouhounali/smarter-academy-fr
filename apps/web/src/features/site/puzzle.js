/* PYTHAGORE AVEC LES MAINS — the dissection of Perigal: the square of the long leg is cut by two lines through its centre (one parallel to
   the hypotenuse, one perpendicular). The four pieces and the small square fill the big one by SLIDING only, for every right triangle. */
import { puzzleWords as SAY } from './puzzleWords';

/* KaTeX arrives when the square is full, not with the page. */
let katex = null;
const loadTex = () =>
  Promise.all([import('katex'), import('katex/dist/katex.min.css')]).then(([k]) => {
    katex = k.default;
  });
const tex = (s) => (katex ? katex.renderToString(s, { throwOnError: false }) : '');
const zeroSrc = (m) => `${import.meta.env.BASE_URL}brand/zero-${m}.svg`;

const C = 5,
  U = 60,
  X0 = -2.75,
  Y0 = 6.15; // hypotenuse, px per unit, top-left corner of the drawing
const px = ([x, y]) => [(x - X0) * U, (Y0 - y) * U];
const pts = (a) =>
  a
    .map((p) =>
      px(p)
        .map((v) => v.toFixed(1))
        .join(','),
    )
    .join(' ');
const T0 = Math.atan2(3, 4);
function geo(t) {
  const b = C * Math.cos(t),
    a = C * Math.sin(t),
    A = [0, 0],
    B = [C, 0],
    K = [b * Math.cos(t), b * Math.sin(t)];
  const n1 = [-Math.sin(t) * b, Math.cos(t) * b],
    n2 = [Math.cos(t) * a, Math.sin(t) * a];
  const add = (p, q) => [p[0] + q[0], p[1] + q[1]];
  const K1 = add(K, n1),
    A1 = add(A, n1),
    K2 = add(K, n2),
    B2 = add(B, n2);
  const P = [(A[0] + K1[0]) / 2, (A[1] + K1[1]) / 2],
    h = C / 2;
  const E = [P[0] + h, P[1]],
    W = [P[0] - h, P[1]],
    N = [P[0], P[1] + h],
    S = [P[0], P[1] - h];
  const to = (p) => [p[0] - P[0], p[1] - P[1]];
  const Q = [(K[0] + B2[0]) / 2, (K[1] + B2[1]) / 2];
  return {
    a,
    b,
    A,
    B,
    K,
    P,
    Q,
    sqB: [A, K, K1, A1],
    sqA: [K, B, B2, K2],
    pieces: [
      { p: [P, E, K1, N], d: to([0, -C]) },
      { p: [P, N, A1, W], d: to([C, -C]) },
      { p: [P, W, A, S], d: to([C, 0]) },
      { p: [P, S, K, E], d: to([0, 0]) },
      { p: [K, B, B2, K2], d: [C / 2 - Q[0], -C / 2 - Q[1]] },
    ],
  };
}
const FILL = ['#A5B4FC', '#DDD6FE', '#C4B5FD', '#C7D2FE', '#8BE9F7'];

export function createPuzzle(el, { play = false, filled = 0, onWin = () => {}, word = '' } = {}) {
  let t = T0,
    st = FILL.map((_, i) => (i < filled ? 1 : 0)),
    won = false,
    misses = 0,
    drag = -1,
    general = false,
    live = true;
  const pos = FILL.map((_, i) => ({ x: st[i], y: st[i], ox: 0, oy: 0 })); // x: 0 = home, 1 = in the big square
  el.classList.add('pz');
  if (!play) el.classList.add('locked');
  el.innerHTML = `<svg class="board" viewBox="0 0 650 690" role="group" aria-label="Un triangle rectangle et les carrés construits sur ses trois côtés">
    <g class="feet"></g><rect class="big" x="${px([0, 0])[0]}" y="${px([0, 0])[1]}" width="${C * U}" height="${C * U}"/><g class="ghost"></g>
    <g class="nums"></g><polygon class="tri"/><path class="ra" fill="none" stroke="#0B2A6F" stroke-width="3"/><g class="pcs"></g>
    <text class="q" x="${px([2.5, 0])[0]}" y="${px([0, -2.5])[1]}" style="font-size:92px">?</text>
    <g class="after"></g><rect class="flash" x="${px([0, 0])[0]}" y="${px([0, 0])[1]}" width="${C * U}" height="${C * U}"/><path class="arc" d=""/><g class="kn"></g></svg>
    <div class="rule" aria-live="polite"></div><div class="say" aria-live="polite" hidden></div><img class="zero" alt="" width="160" height="170">`;
  const $ = (s) => el.querySelector(s),
    svg = $('svg.board');
  const pcs = $('.pcs');
  const G = FILL.map((f, i) => {
    const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    g.setAttribute('class', 'piece');
    g.innerHTML = `<path fill="${f}"/>`;
    pcs.append(g);
    if (play) {
      g.setAttribute('tabindex', 0);
      g.setAttribute('role', 'button');
      g.setAttribute('aria-label', `Morceau ${i + 1} sur 5 : le glisser dans le grand carré`);
    }
    return g;
  });
  const mood = (m) => {
    const z = $('.zero');
    if (z && z.dataset.m !== m) {
      z.dataset.m = m;
      z.src = zeroSrc(m);
    }
  };
  const say = (s) => {
    const b = $('.say');
    b.hidden = !s;
    b.textContent = s || '';
  };
  const fr = (v) => v.toFixed(1).replace('.', ',').replace(',0', '');
  function draw() {
    const g = geo(t);
    $('.tri').setAttribute('points', pts([g.A, g.B, g.K]));
    const u = [Math.cos(t) * 0.38, Math.sin(t) * 0.38],
      v = [Math.sin(t) * 0.38, -Math.cos(t) * 0.38],
      K = g.K;
    $('.ra').setAttribute(
      'd',
      'M' +
        [
          [K[0] - u[0], K[1] - u[1]],
          [K[0] - u[0] + v[0], K[1] - u[1] + v[1]],
          [K[0] + v[0], K[1] + v[1]],
        ]
          .map((p) => px(p).join(' '))
          .join('L'),
    );
    $('.feet').innerHTML =
      `<polygon class="foot" points="${pts(g.sqB)}"/><polygon class="foot" points="${pts(g.sqA)}"/>`;
    const b2 = Math.round(g.b * g.b * 10) / 10,
      a2 = Math.round((25 - b2) * 10) / 10;
    const lab = (p, s) => {
      const q = px(p);
      return `<text class="num" x="${q[0]}" y="${q[1]}">${s}</text>`;
    };
    const all = st.every(Boolean);
    const bOn = st.slice(0, 4).some(Boolean) || (drag > -1 && drag < 4),
      aOn = st[4] || drag === 4; // under the pieces once one has left
    $('.nums').innerHTML = (st.slice(0, 4).every(Boolean) ? lab(g.P, fr(b2)) : '') + lab(g.Q, fr(a2));
    $('.after').innerHTML =
      (all && (won || !play) ? lab([2.5, -2.5], '25') : '') +
      (bOn ? '' : lab(g.P, fr(b2))) +
      (aOn ? '' : lab(g.Q, fr(a2)));
    $('.q').style.display = st.some(Boolean) ? 'none' : '';
    G.forEach((n, i) => {
      const { p, d } = g.pieces[i],
        o = pos[i];
      n.firstElementChild.setAttribute(
        'd',
        'M' +
          p
            .map((c) =>
              px(c)
                .map((v) => v.toFixed(1))
                .join(' '),
            )
            .join('L') +
          'Z',
      );
      n.setAttribute('transform', `translate(${(d[0] * o.x + o.ox) * U} ${-(d[1] * o.y + o.oy) * U})`);
    });
    if (won) {
      const a = [],
        k = px(g.K);
      for (let s = 16; s <= 45; s += 1) {
        const r = (s * Math.PI) / 180,
          b = C * Math.cos(r);
        a.push(px([b * Math.cos(r), b * Math.sin(r)]).join(' '));
      }
      $('.arc').setAttribute('d', 'M' + a.join('L'));
      let kn = $('.knob');
      if (!kn) {
        $('.kn').innerHTML =
          `<g class="knob" tabindex="0" role="slider" aria-label="Le sommet du triangle : le déplacer change le triangle" aria-valuemin="16" aria-valuemax="45"><circle r="27"/><circle r="15"/></g>`;
        kn = $('.knob');
        wireKnob(kn);
      }
      kn.setAttribute('transform', `translate(${k[0]} ${k[1]})`);
      kn.setAttribute('aria-valuenow', Math.round((t * 180) / Math.PI));
      const s = (v) => String(v).replace('.', '{,}');
      $('.rule').innerHTML =
        tex(`${s(b2)} + ${s(a2)} = 25`) +
        (general ? '<br>' + tex('a^2 + b^2 = c^2') : '<small>les deux petits carrés remplissent le grand</small>');
    }
  }
  function slide(i, to, ms = 520) {
    // to: 1 = its place, 0 = home
    const o = pos[i],
      from = { ...o },
      t0 = performance.now(),
      calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
    return new Promise((ok) => {
      const step = (now) => {
        if (!live) return;
        const k = calm ? 1 : Math.min(1, (now - t0) / ms),
          e = 1 - (1 - k) ** 3;
        o.x = o.y = from.x + (to - from.x) * e;
        o.ox = from.ox * (1 - e);
        o.oy = from.oy * (1 - e);
        draw();
        k < 1 ? requestAnimationFrame(step) : ok();
      };
      requestAnimationFrame(step);
    });
  }
  function place(i) {
    if (st[i]) return;
    st[i] = 1;
    G[i].classList.add('in');
    G[i].removeAttribute('tabindex');
    pcs.prepend(G[i]);
    hint();
    slide(i, 1, 320).then(() => {
      const n = st.filter(Boolean).length;
      if (n === 5) win();
      else {
        mood('hello');
        say(SAY.count[n]);
      }
    });
  }
  function win() {
    won = true;
    loadTex()
      .then(() => {
        if (live) draw();
      })
      .catch(() => {});
    el.classList.add('won');
    mood('cheer');
    say(SAY.full);
    draw();
    onWin();
  }
  function hint() {
    G.forEach((g) => g.classList.remove('call'));
    if (play && !st.some(Boolean)) G[4].classList.add('call');
  }
  const toU = (e) => {
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse());
    return [p.x / U + X0, Y0 - p.y / U];
  };
  if (play)
    G.forEach((g, i) => {
      let s = null,
        moved = 0;
      g.addEventListener('pointerdown', (e) => {
        if (st[i]) return;
        e.preventDefault();
        // on top FIRST, held AFTER: an element that is moved in the page lets go of the pointer, and the piece froze as
        // soon as it passed under Zéro or the mouse went faster than it
        pcs.append(g);
        g.setPointerCapture(e.pointerId);
        s = toU(e);
        moved = 0;
        stop = true;
        drag = i;
        g.classList.add('drag');
        g.classList.remove('call');
      });
      g.addEventListener('pointermove', (e) => {
        if (!s) return;
        const p = toU(e);
        pos[i].ox = p[0] - s[0];
        pos[i].oy = p[1] - s[1];
        moved = Math.max(moved, Math.hypot(pos[i].ox, pos[i].oy));
        draw();
      });
      const up = () => {
        if (!s) return;
        s = null;
        drag = -1;
        g.classList.remove('drag');
        const d = geo(t).pieces[i].d;
        if (moved < 0.12) return place(i); // a simple tap sends it home to the big square
        if (Math.hypot(pos[i].ox - d[0], pos[i].oy - d[1]) < 1.25) return place(i);
        const c = geo(t).pieces[i].p.reduce((m, p) => [m[0] + p[0] / 4, m[1] + p[1] / 4], [0, 0]),
          y = c[1] + pos[i].oy;
        if (y < 0.3) {
          misses += 1;
          mood('think');
          say(misses > 1 ? SAY.slides : SAY.corner);
        }
        slide(i, 0, 380);
      };
      g.addEventListener('pointerup', up);
      g.addEventListener('pointercancel', up);
      g.addEventListener('lostpointercapture', up); // whatever takes the pointer away, the piece never stays in the air
      g.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          place(i);
          G.find((x, j) => !st[j])?.focus();
        }
      });
    });
  function wireKnob(kn) {
    let on = false,
      n = 0;
    const set = (v) => {
      t = (Math.max(16, Math.min(45, v)) * Math.PI) / 180;
      draw();
      if (++n === 12) {
        general = true;
        draw();
        say(SAY.rule);
        $('.say').dataset.end = 1;
      }
    };
    kn.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      on = true;
      kn.setPointerCapture(e.pointerId);
    });
    kn.addEventListener('pointermove', (e) => {
      if (!on) return;
      const p = toU(e);
      set((Math.atan2(Math.max(0.01, p[1]), p[0]) * 180) / Math.PI);
    });
    kn.addEventListener('pointerup', () => {
      on = false;
    });
    kn.addEventListener('pointercancel', () => {
      on = false;
    });
    kn.addEventListener('keydown', (e) => {
      const d = { ArrowLeft: 1.5, ArrowUp: 1.5, ArrowRight: -1.5, ArrowDown: -1.5 }[e.key];
      if (d) {
        e.preventDefault();
        set((t * 180) / Math.PI + d);
      }
    });
  }
  let stop = !play || matchMedia('(prefers-reduced-motion:reduce)').matches; // at load the triangle opens once, 20° → 3-4-5
  if (!stop) {
    const t0 = performance.now(),
      a = 0.32;
    t = a;
    const op = (now) => {
      if (!live) return;
      const k = stop ? 1 : Math.min(1, (now - t0) / 1500),
        e = 1 - (1 - k) ** 4;
      t = a + (T0 - a) * e;
      draw();
      if (k < 1) requestAnimationFrame(op);
    };
    requestAnimationFrame(op);
  }
  mood(filled === 5 ? 'cheer' : 'hello');
  if (play) say(SAY.start);
  if (word) say(word);
  draw();
  hint();
  return {
    say,
    destroy() {
      live = false;
      el.innerHTML = '';
      el.className = '';
    },
    mood,
    set(n) {
      FILL.forEach((_, i) => {
        const v = i < n ? 1 : 0;
        if (st[i] !== v) {
          st[i] = v;
          slide(i, v, 600);
        }
      });
      mood(n === 5 ? 'cheer' : 'hello');
    },
  };
}
