import { film, kit } from 'virtual:logo-film';

const {
  defs,
  own,
  backdrop,
  floor,
  zero: robot,
  lookAt,
  zpt,
  poly: pg,
  card,
  burst: sparks,
  disc,
  cube,
  layout,
  seg,
  soft,
  out,
  bump: hop,
  back: spring,
} = kit;

/**
 * The Pythagoras scene: the loading film's own drawing (`virtual:logo-film`), played by hand. The visitor cuts the square
 * below with the spark, slides the pieces into the empty one, changes the triangle, then sets a ladder against a roof:
 * Zéro climbs, takes his cube, and the film ends the lesson.
 *
 * `st` is the player's live state (engine.js): `i` the step, `A` the free area, `k` pixels per unit, `P` portrait,
 * `clock`, `held` the handle under the hand, `answered` the verdict. The rest are its tools.
 */
export function pythagoreScene({ st, $, snd, voice, calm, clamp, mix, hyp, ft, lab, ease, go, mark, clear }) {
  /* the film and its closing scene share one drawing: each picture sets its own format first */
  const sky = () => {
    layout('wide');
    return backdrop(st.clock % 60);
  };
  const GY = 640,
    M = Math,
    PI = M.PI,
    R = String.raw,
    INK = '#0B1B3F',
    U = 46,
    OX = 540,
    NAVY = '#0b2a6f',
    INDIGO = '#4f46e5',
    VIOLET = '#7c5cf0',
    FINK = '#16203d',
    SHADE = ['#5a50ee', '#6d60f2', '#4238cf', '#8378f7'],
    NOTE = [392, 440, 523.25, 587.33];
  const add = (p, v, q = 1) => [p[0] + v[0] * q, p[1] + v[1] * q],
    mean = (p) => [p.reduce((s, q) => s + q[0], 0) / p.length, p.reduce((s, q) => s + q[1], 0) / p.length],
    two = (p, q, t) => [mix(p[0], q[0], t), mix(p[1], q[1], t)],
    slide = (p, v, q = 1) => p.map((x) => add(x, v, q));
  /* the cutting proof for legs a ≤ b, in film units. Nothing turns: the four pieces and the small square only slide. */
  const geo = (a, b) => {
    a *= U;
    b *= U;
    const c = hyp(a, b),
      O = [OX, GY - b],
      AA = [OX + b, O[1]],
      B = [OX, O[1] - a],
      d = [b / c, a / c],
      n = [a / c, -b / c],
      up = (p) => add(p, n, c);
    const TA = [[OX - a, O[1] - a], [OX, O[1] - a], O, [OX - a, O[1]]],
      TB = [O, AA, [OX + b, GY], [OX, GY]],
      TC = [B, up(B), up(AA), AA],
      m = mean(TB),
      to = mean(TC),
      K = { '1,1': B, '-1,1': AA, '-1,-1': up(AA), '1,-1': up(B) };
    const pieces = [
      [1, 1],
      [-1, 1],
      [-1, -1],
      [1, -1],
    ].map(([q, r]) => {
      const e = [d[0] * q, d[1] * q],
        f = [n[0] * r, n[1] * r],
        cor = TB.find(
          (p) => (p[0] - m[0]) * e[0] + (p[1] - m[1]) * e[1] > 0 && (p[0] - m[0]) * f[0] + (p[1] - m[1]) * f[1] > 0,
        ),
        g = K[`${q},${r}`];
      return { pts: [m, add(m, e, c / 2), cor, add(m, f, c / 2)], mv: [g[0] - m[0], g[1] - m[1]] };
    });
    const ca = mean(TA);
    return {
      a,
      b,
      c,
      O,
      A: AA,
      B,
      TA,
      TB,
      TC,
      m,
      to,
      pieces: [...pieces, { pts: TA, mv: [to[0] - ca[0], to[1] - ca[1]] }],
      cuts: [
        [d, c / 2],
        [[-n[0], -n[1]], c / 2],
      ].map(([v, h]) => [add(m, v, -h), add(m, v, h)]),
    };
  };
  const cam = () => {
    if (st.i === 2) {
      const sc = M.min(st.A.w / 640, st.A.h / 590);
      return { sc, ox: st.A.cx - 545 * sc, oy: st.P ? st.A.cy - 400 * sc : st.A.y1 - 700 * sc };
    }
    const sc = M.min(st.A.w / 660, st.A.h / 545);
    return { sc, ox: st.A.cx - 553 * sc, oy: st.P ? st.A.cy - 385 * sc : st.A.y1 - 660 * sc };
  };
  const on = ([x, y]) => {
      const q = cam();
      return [q.ox + x * q.sc, q.oy + y * q.sc];
    },
    off = (x, y) => {
      const q = cam();
      return [(x - q.ox) / q.sc, (y - q.oy) / q.sc];
    };
  const layer = () => {
    const n = $('.py-film');
    if (!n.firstChild) {
      layout('wide');
      n.innerHTML = `<svg width="100%" height="100%">${own(defs())}<g></g></svg>`;
    }
    return n.firstChild.lastChild;
  };
  const spot = (s, g) => {
    const q = g.cuts[M.min(s.cut, 1)];
    return two(q[0], q[1], s.cut > 1 ? 1 : s.run);
  };
  const ghost = (p, col, o) =>
    o <= 0
      ? ''
      : pg(
          p,
          col,
          `fill-opacity="${0.12 * o}" stroke="${col}" stroke-opacity="${0.45 * o}" stroke-width="2" stroke-dasharray="7 6"`,
        );
  const shut = () => {
    snd.loop('water', 0);
    snd.loop('pencil', 0);
    $('.py-ending')?.api?.destroy();
    $('.py-ending')?.remove();
    st.root.classList.remove('py-ends');
  };
  const finale = () => {
    const n = document.createElement('div');
    n.className = 'py-ending';
    $('.py-hands').after(n);
    st.root.classList.add('py-ends');
    const api = (n.api = film.mount(n, { autoplay: false, audioContext: snd.ctx(), volume: 0.45 }));
    calm ? api.seek(api.duration) : api.play(4.3);
  };
  /* the ladder: 1 m = 43 units, water 6 m wide, roof 8 m high; s.len = its length, s.tilt = how far it has leaned */
  const E = 43,
    FX = 430,
    WX = FX + 6 * E,
    RY = GY - 8 * E,
    fall = (n) => (n < 10 ? M.acos(6 / n) : M.atan2(8, 6));
  const tip = (s, n = s.len) => {
    const t = mix(PI / 2, fall(s.v), s.tilt);
    return [FX + M.cos(t) * n * E, GY - M.sin(t) * n * E];
  };
  const trunk = 'stroke-linecap="round" stroke-linejoin="round" fill="none"',
    stick = (p, q, col, w) => `<path d="M${p}L${q}" stroke="${col}" stroke-width="${w}" ${trunk}/>`;
  function roof(s, dt) {
    const G = layer(),
      q = cam(),
      was = s.tilt;
    ease(s, 'len', s.v, 14, dt);
    if (s.drop) {
      s.time += dt;
      const u = calm ? 1 : clamp(s.time / 0.75, 0, 1),
        b = M.max(0, s.time - 0.75);
      s.tilt = u < 1 ? u * u * u : 1 - (calm ? 0 : M.abs(M.sin(b * 13)) * 0.05 * M.exp(-b * 6));
      if (was < 0.999 && u === 1 && !s.hit) {
        s.hit = 1;
        const short = s.v < 10;
        snd.fx('hit', short ? 0.8 : 0.5, short ? 0.75 : 1);
        snd.fx('plank', short ? 0.4 : 0.9, 0.62);
        snd.fx('plank', 0.3, 0.7, 0.2);
      }
      if (s.time > 1.25 && !st.answered) {
        s.tries++;
        mark(s.v === 10, s.v === 10 ? 'exact' : s.v === 8 ? 'upright' : s.v < 10 ? 'short' : 'long');
      }
    } else go(s, 'tilt', 0, 0.3, dt);
    if (st.answered?.ok) {
      const was = s.ok,
        at = (t) => was < t && s.ok >= t;
      s.ok += dt;
      if (at(3.5)) snd.fx('jump', 0.3);
      if (at(4.05)) snd.fx('stomp', 0.35, 0.8);
      if (at(4.3)) snd.fx('medal', 0.55);
    }
    snd.loop('water', $('.py-ending') ? 0 : voice.busy() ? 0.16 : 0.34);
    const top = tip(s),
      foot = [FX, GY],
      won = s.ok > 0,
      climb = soft(seg(s.ok, 0.9, 3.5)),
      step = soft(seg(s.ok, 3.5, 4.1));
    let h = '';
    /* the building, as high as the roof, going on past the screen */
    h += `<path d="M${WX} ${GY + 900}V${RY}H3200V${GY + 900}Z" fill="#E9E7FF" stroke="${FINK}" stroke-width="4.5" stroke-linejoin="round"/><path d="M${WX - 1} ${RY}H3200v15H${WX - 1}Z" fill="${INDIGO}" stroke="${FINK}" stroke-width="4"/>`;
    for (let n = 0; n < 12; n++)
      for (const y of [RY + 62, RY + 196]) {
        const x = WX + 92 + n * 112;
        h += `<rect x="${x}" y="${y}" width="62" height="84" rx="9" fill="#fff" stroke="${FINK}" stroke-width="3.6"/><rect x="${x + 7}" y="${y + 7}" width="48" height="70" rx="5" fill="url(#g-top)" opacity=".3"/><path d="M${x + 31} ${y + 4}v76M${x + 4} ${y + 42}h54" stroke="${FINK}" stroke-width="2.6"/>`;
      }
    /* the water */
    let wave = `M${FX} ${GY + 12}`;
    for (let x = FX; x <= WX; x += 6) wave += `L${x} ${(GY + 12 + M.sin(x * 0.07 + st.clock * 2.2) * 2.6).toFixed(1)}`;
    h += `<path d="${wave}V${GY + 900}H${FX}Z" fill="#7DD8F2"/><path d="${wave}" stroke="#fff" stroke-width="4" ${trunk}/>`;
    for (let n = 0; n < 5; n++) {
      const x = FX + 26 + ((n * 53 + st.clock * 9) % 205),
        y = GY + 60 + (n % 2) * 14;
      h += stick([x, y], [x + 22, y], 'rgba(255,255,255,.75)', 3.5);
    }
    h += `<path d="M-2000 ${GY}H${FX}V${GY + 900}H-2000Z" fill="#fff"/><path d="M-2000 ${GY}H${FX}V${GY + 900}" stroke="${FINK}" stroke-width="4.5" ${trunk}/>`;
    /* the right triangle he has to see: water, wall, ladder */
    const glow = soft(seg(s.ok, 0, 0.5));
    if (glow > 0) h += `<g opacity="${glow}">${pg([foot, [WX, GY], [WX, RY]], VIOLET, 'fill-opacity=".16"')}</g>`;
    h +=
      stick([FX + 4, GY], [WX - 4, GY], NAVY, 6).replace('/>', ' stroke-dasharray="2 11"/>') +
      stick([WX, GY - 6], [WX, RY + 18], INDIGO, won ? 9 : 6) +
      `<path d="M${WX - 17} ${GY - 2}v-16h17" fill="none" stroke="${FINK}" stroke-width="2.6"/>`;
    /* the ladder, one rung a metre */
    const dir = [(top[0] - foot[0]) / s.len / E, (top[1] - foot[1]) / s.len / E],
      side = [-dir[1] * 13, dir[0] * 13],
      along = (m, e = 0) => [foot[0] + dir[0] * m * E + side[0] * e, foot[1] + dir[1] * m * E + side[1] * e];
    const rail = (e) =>
      stick(along(0, e), along(s.len, e), FINK, 11) + stick(along(0, e), along(s.len, e), '#A78BFA', 5.5);
    let rungs = '';
    for (let m = 0.5; m < s.len; m++)
      rungs += stick(along(m, -1), along(m, 1), FINK, 9) + stick(along(m, -1), along(m, 1), '#FFD25E', 4.5);
    h += rungs + rail(-1) + rail(1);
    /* his cube, waiting on the roof, then in his hand */
    const K = 0.8,
      up = climb * 10,
      body = won && s.ok > 0.9 ? (step > 0 ? two(along(10), [WX + 58, RY], step) : along(up)) : [FX - 92, GY],
      z = { x: 0, y: 0, t: st.clock + 10, blink: st.clock % 3.7 < 0.13, reach: 62 },
      loc = ([x, y]) => [(x - body[0]) / K, (y - body[1]) / K];
    if (step > 0) body[1] -= M.sin(PI * step) * 26;
    const take = soft(seg(s.ok, 4.1, 4.6)),
      home = [WX + 148, RY - 29 + M.sin(st.clock * 2.4) * 3],
      palm = [body[0] + 80, body[1] - 112],
      cb = two(home, palm, take);
    h += disc(cb, 52, 'url(#g-glow)', 0.75) + (take < 0.5 ? disc([home[0], RY - 1], 22, INK, 0.14) : '');
    const on1 = climb > 0 && step === 0,
      beat = M.sin(up * PI);
    let aim = won
      ? on1
        ? along(up + 3.1 + beat * 0.6)
        : cb
      : s.drop
        ? along(M.min(3.4, s.len))
        : st.held
          ? along(M.min(3, s.len))
          : along(2.6, 0);
    if (won && s.ok <= 0.9) {
      z.wow = 1;
      aim = [body[0] + 66, body[1] - 150];
      z.hl = [-74, -190];
    }
    if (s.ok > 4.1) z.happy = 1;
    if (s.tries && st.answered && !st.answered.ok) aim = null;
    const f = calm ? 1 : 1 - M.exp(-15 * dt),
      want = aim ? loc(aim) : zpt(z, 34, -54),
      see = loc(won ? cb : s.drop || st.held ? top : s.look % 5 < 2.5 ? home : along(3));
    s.look += dt;
    s.hand = s.hand ? two(s.hand, want, f) : want;
    s.eye = s.eye ? two(s.eye, see, f) : see;
    z.hr = s.hand;
    if (on1) {
      z.hl = loc(along(up + 3.1 - beat * 0.6));
      z.up = 9 + 9 * beat;
      z.y = z.up;
      if (M.floor(up) !== s.rung) {
        s.rung = M.floor(up);
        snd.fx('plank', 0.5, 1 + (s.rung % 2) * 0.14 + up * 0.025);
      }
    }
    lookAt(z, s.eye);
    let man = robot(z);
    if (body[1] < GY - 2 && step < 1) man = man.replace(/<ellipse[^>]*\/>/, '');
    h +=
      `<g transform="translate(${body[0]} ${body[1]}) scale(${K})">${man}</g>` + cube(cb[0], cb[1], 34, take * PI * 2);
    G.setAttribute('transform', `translate(${q.ox * st.k} ${q.oy * st.k}) scale(${q.sc * st.k})`);
    G.innerHTML = own(sky() + floor() + h);
    const z0 = 27 * q.sc;
    lab(...on([(FX + WX) / 2, GY + 38]), R`6\text{ m}`, { size: z0, col: NAVY, bg: 1 });
    lab(...on([WX + 47, GY - 4 * E]), R`8\text{ m}`, { size: z0, col: INDIGO, bg: 1 });
    const m = along(s.len * (won ? 0.5 : s.tilt > 0.3 ? 0.52 : 0.8), won ? 1 : -1);
    lab(...on(won ? [m[0] + 50, m[1] + 20] : [m[0] - 44, m[1] - (s.tilt > 0.3 ? 16 : 0)]), R`${s.v}\text{ m}`, {
      size: z0 * 1.15,
      col: VIOLET,
      bg: 1,
    });
    if (s.ok > 5.2 && !voice.busy() && !$('.py-ending')) finale();
  }

  /* one picture of the demonstration */
  function scene(s, dt) {
    const free = st.i === 1,
      g = (s.g = geo(s.a, s.b)),
      G = layer(),
      q = cam();
    let h = '',
      aim = null;
    if (free) {
      const busy = st.held && (st.held.id === 'A' || st.held.id === 'B');
      s.rest = busy ? 0 : s.rest + dt;
      // the pieces wait at home while he changes the triangle, and leave once, after he lets go
      if (s.new && s.rest > 0.35) {
        s.new = 0;
        s.fly = 0;
      }
      if (s.fly < 3 && !s.new) {
        const was = s.fly;
        s.fly = calm ? 3 : s.fly + dt;
        NOTE.forEach((f, n) => {
          const t = n * 0.25 + 0.57;
          if (was < t - 0.5 && s.fly >= t - 0.5) snd.fx('whoosh', 0.14, 1.15 + n * 0.1);
          if (was < t && s.fly >= t) {
            snd.fx('place', 0.5, 1 + n * 0.05);
            snd.note(f);
          }
        });
        if (was < 1.2 && s.fly >= 1.2) snd.fx('whoosh', 0.3, 0.75);
        if (was < 1.78 && s.fly >= 1.78) {
          snd.fx('place', 0.8, 0.75);
          snd.win();
          s.trips++;
        }
      }
    } else {
      s.split = s.cut > 1 ? s.split + dt : 0;
      if (s.in.every(Boolean)) s.full += dt;
    }
    /* where each piece is: r = how far on its way, lift = height above the table */
    const spread = free ? 0 : spring(seg(s.split, 0, 0.18)) * 9 * (s.cut > 1);
    const list = g.pieces.map((p, n) => {
      let v,
        lift,
        flash = 0;
      const own0 = mean(p.pts),
        l = hyp(own0[0] - g.m[0], own0[1] - g.m[1]) || 1;
      if (free) {
        const r = n < 4 ? seg(s.fly, n * 0.25, n * 0.25 + 0.6) : seg(s.fly, 1.22, 1.78),
          t = n < 4 ? soft(r) : out(r);
        lift = M.sin(PI * t) * 38;
        v = [p.mv[0] * t, p.mv[1] * t - lift];
        if (r > 0 && r < 1) aim = add(own0, v);
        flash = r >= 1 ? hop(s.fly, n < 4 ? n * 0.25 + 0.6 : 1.78, 0.28) : 0;
      } else {
        const o = s.off[n],
          mine = st.held?.id === `p${n}`;
        if (!mine) {
          const t = s.in[n] ? p.mv : [0, 0];
          if (calm) (o[0] = t[0]), (o[1] = t[1]);
          else {
            const e = 1 - M.exp(-16 * dt);
            o[0] += (t[0] - o[0]) * e;
            o[1] += (t[1] - o[1]) * e;
          }
        }
        s.up[n] += ((mine ? 22 : 0) - s.up[n]) * (1 - M.exp(-18 * dt));
        lift = s.up[n];
        s.fl[n] = M.max(0, s.fl[n] - dt);
        flash = M.sin((PI * s.fl[n]) / 0.28);
        const w = n < 4 && !s.in[n] && !mine ? spread / l : 0;
        v = [o[0] + (own0[0] - g.m[0]) * w, o[1] + (own0[1] - g.m[1]) * w];
        if (mine) aim = add(own0, v);
      }
      return { n, lift, flash, pts: slide(p.pts, v), top: lift };
    });
    s.at = list.map((p) => mean(p.pts));
    const full = free ? 0 : soft(seg(s.full, 0.12, 0.55)),
      shake = free
        ? 0
        : M.sin(seg(s.full, 0.06, 0.46) * PI * 4) * (1 - seg(s.full, 0.06, 0.46)) ** 2 * 5 * (s.full > 0);
    h +=
      `<g transform="translate(${shake} ${-shake * 0.6})">` +
      pg(g.TC, '#fff', 'fill-opacity=".85" stroke="url(#g-top)" stroke-width="4.5" stroke-linejoin="round"');
    if (free || s.cut > 1) h += ghost(g.TB, INDIGO, 1);
    h += ghost(g.TA, NAVY, 1);
    if (!free && s.miss > 1)
      g.pieces.forEach((p, n) => {
        if (!s.in[n])
          h += pg(
            slide(p.pts, p.mv),
            'none',
            `stroke="${n < 4 ? INDIGO : NAVY}" stroke-opacity=".4" stroke-width="2" stroke-dasharray="5 6"`,
          );
      });
    h +=
      pg([g.O, g.A, g.B], '#fff', `stroke="${FINK}" stroke-width="4.5" stroke-linejoin="round"`) +
      `<path d="M${OX + 16} ${g.O[1]}v-16h-16" fill="none" stroke="${FINK}" stroke-width="2.6"/>`;
    if (!free && s.cut < 2) {
      h += pg(g.TB, INDIGO);
      g.cuts.forEach(([p, r], n) => {
        if (n < s.cut || (n === s.cut && s.run > 0)) {
          const e = n < s.cut ? r : two(p, r, s.run);
          h += `<path d="M${p}L${e}" stroke="#fff" stroke-width="4.5" stroke-linecap="round"/>`;
        } else
          h += `<path d="M${p}L${r}" stroke="#fff" stroke-opacity=".5" stroke-width="2.5" stroke-dasharray="3 9" stroke-linecap="round"/>`;
      });
    }
    const rim = 'stroke="#fff" stroke-width="2.2" stroke-linejoin="round"',
      show = list.filter((p) => p.n === 4 || free || s.cut > 1).sort((x, y) => x.top - y.top);
    for (const p of show) {
      h += card(p.pts, p.n < 4 ? SHADE[p.n] : NAVY, p.lift, rim);
      if (p.flash > 0) h += pg(p.pts, '#fff', `opacity="${p.flash * 0.5}"`);
    }
    if (full > 0) {
      const e = (t) => [two(g.TC[0], g.TC[1], t), two(g.TC[3], g.TC[2], t)],
        [p, r] = e(full),
        [p2, r2] = e(M.max(0, full - 0.16));
      h += pg([g.TC[0], p, r, g.TC[3]], 'url(#g-top)');
      if (full < 1) h += pg([p2, p, r, r2], '#fff', 'opacity=".75"');
    }
    h += '</g>';
    const boom = free ? s.fly - 1.78 : s.full;
    if (boom > 0 && boom < 0.8 && !calm)
      h +=
        disc(g.to, 110 + 300 * out(seg(boom, 0, 0.55)), 'url(#g-glow)', (1 - seg(boom, 0, 0.55)) * 0.55) +
        sparks(boom, 0, g.to, 22, 250, ['#22d3ee', '#8b5cf6', '#4f46e5', '#ffd25e'], 5, 0.7);
    if (!free && s.split > 0 && s.split < 0.6 && !calm)
      h += sparks(s.split, 0, g.m, 12, 130, ['#8378f7', '#4f46e5', '#ffd25e'], 9, 0.45);
    /* the spark, waiting or cutting */
    if (!free && s.cut < 2) {
      const p = (aim = spot(s, g)),
        w = 1 + 0.16 * M.sin(st.clock * 5);
      h +=
        disc(p, 36 * w, 'url(#g-glow)', 0.95) +
        disc(p, 22 * w, '#ffd25e', 0.35) +
        `<circle cx="${p[0]}" cy="${p[1]}" r="11" fill="#ffd25e" stroke="${FINK}" stroke-width="3"/>`;
    }
    /* Zéro follows with hand, head and eyes */
    const z = { x: OX - g.a - 72, y: GY, t: st.clock + 10, reach: 62, blink: st.clock % 3.7 < 0.13 },
      joy = boom > 0 && boom < 1.5;
    if (free && s.fly < 1.8) {
      z.up = 40 * hop(s.fly, 1.2, 0.5);
      z.squash = hop(s.fly, 0.98, 0.26);
    }
    if (joy) {
      z.up = 26 * M.abs(M.sin(PI * seg(boom, 0.05, 0.95) * 2));
      z.wow = boom < 0.5;
      z.happy = boom >= 0.5;
      aim = null;
    } else if (!free && s.full >= 1.5) z.happy = 1;
    if (free && st.held) aim = st.held.id === 'A' ? g.A : g.B;
    const rest = joy ? zpt(z, 66, -150) : aim || zpt(z, 34, -54),
      f = calm ? 1 : 1 - M.exp(-13 * dt);
    s.hand = s.hand ? two(s.hand, rest, f) : rest;
    s.eye = s.eye ? two(s.eye, aim || (joy ? g.to : [g.m[0], g.O[1]]), f) : g.m;
    z.hr = s.hand;
    if (joy) z.hl = zpt(z, -50, -146);
    lookAt(z, s.eye);
    G.setAttribute('transform', `translate(${q.ox * st.k} ${q.oy * st.k}) scale(${q.sc * st.k})`);
    G.innerHTML = own(sky() + floor() + h + robot(z));
    const z0 = 35 * q.sc;
    lab(...on(free ? mean(g.TA) : [g.TA[0][0] - 26, g.TA[0][1] + 10]), 'a^2', {
      size: free ? M.min(z0, g.a * 0.5 * q.sc) : z0,
      col: free && s.fly < 1.22 ? '#fff' : NAVY,
    });
    lab(...on([g.TB[1][0] + 34, g.m[1] + 4]), 'b^2', { size: z0, col: INDIGO });
    lab(
      ...on(free ? add(two(g.TC[2], g.TC[3], 0.45), [g.b / g.c, g.a / g.c], 30) : [g.TC[1][0] + 34, g.TC[1][1] - 10]),
      'c^2',
      { size: z0, col: VIOLET },
    );
  }

  const C3 = (x, y, z) => R`\textcolor{${NAVY}}{${x}} + \textcolor{${INDIGO}}{${y}} = \textcolor{${VIOLET}}{${z}}`;
  const cutting = (s) => {
    snd.rip();
    if (s.cut > 1) {
      snd.fx('paper', 0.4, 1.15, 0.12);
      snd.fx('card', 0.35, 0.85, 0.2);
    }
  };
  const drop = (s, n) => (far) => {
    const p = s.g.pieces[n],
      o = s.off[n];
    if (far !== 999 && hyp(o[0] - p.mv[0], o[1] - p.mv[1]) > 78) {
      if (hyp(...o) > 70) {
        s.miss++;
        s.wrong = 1;
        snd.no();
      } else snd.fx('card', 0.25, 0.9);
      return;
    }
    s.in[n] = 1;
    s.wrong = 0;
    s.fl[n] = 0.28;
    const c = s.in.filter(Boolean).length;
    snd.fx('place', 0.8, n < 4 ? 1 : 0.75);
    if (c < 5) snd.note(NOTE[c - 1], 0.05);
    else {
      snd.fx('whoosh', 0.3, 0.8, 0.12);
      snd.win(0.3);
      snd.fx('jump', 0.2, 1, 0.5);
    }
  };
  return {
    key: 'pythagore',
    name: 'Pythagore',
    leave: shut,
    start: () => {
      shut();
      return {
        a: 3,
        b: 4,
        g: geo(3, 4),
        cut: 0,
        run: 0,
        rub: 0,
        split: 0,
        off: [0, 0, 0, 0, 0].map(() => [0, 0]),
        up: [0, 0, 0, 0, 0],
        fl: [0, 0, 0, 0, 0],
        in: [0, 0, 0, 0, 0],
        at: [],
        miss: 0,
        wrong: 0,
        full: 0,
        fly: 3,
        new: 0,
        rest: 0,
        trips: 0,
        v: 8,
        len: 8,
        tilt: 0,
        drop: 0,
        time: 0,
        hit: 0,
        tries: 0,
        look: 0,
        rung: 0,
        ok: 0,
      };
    },
    draw(s, dt) {
      s.rub *= M.exp(-9 * dt);
      snd.loop('pencil', st.i === 0 && s.cut < 2 ? s.rub : 0);
      if (st.i < 2) snd.loop('water', 0);
      st.i < 2 ? scene(s, dt) : roof(s, dt);
    },
    steps: [
      {
        say: (s) =>
          s.full
            ? 'full'
            : s.cut === 0
              ? 'cut'
              : s.cut === 1
                ? 'cut-again'
                : s.wrong
                  ? 'wrong-place'
                  : s.in[0] && s.in[1] && s.in[2] && s.in[3]
                    ? 'hole'
                    : 'slide',
        f: (s) => (s.full ? C3('a^2', 'b^2', 'c^2') : C3('a^2', 'b^2', '{?}')),
        go: 'Avec un autre triangle ?',
        done: (s) => s.full > 0.7,
        hands: (s) => {
          const g = s.g,
            sc = cam().sc;
          if (s.cut < 2) {
            const [p, q] = g.cuts[s.cut],
              [x, y] = on(spot(s, g));
            return [
              {
                id: `cut${s.cut}`,
                x,
                y,
                r: 44,
                by: 24,
                label: s.cut ? 'Couper dans l’autre sens' : 'Couper le carré du bas',
                hint: [(q[0] - p[0]) * sc, (q[1] - p[1]) * sc],
                key: () => {
                  s.cut++;
                  s.run = 0;
                  cutting(s);
                },
                move: (X, Y) => {
                  const [a, b] = off(X, Y),
                    l = hyp(q[0] - p[0], q[1] - p[1]),
                    t = clamp(((a - p[0]) * (q[0] - p[0]) + (b - p[1]) * (q[1] - p[1])) / l / l, 0, 1);
                  s.rub = M.min(0.5, s.rub + M.max(0, t - s.run) * 6);
                  s.run = M.max(s.run, t);
                  if (s.run > 0.94) {
                    s.cut++;
                    s.run = s.rub = 0;
                    st.held = null;
                    cutting(s);
                  }
                },
              },
            ];
          }
          return g.pieces.map((p, n) => {
            if (s.in[n]) return null;
            const [x, y] = on(s.at[n] || mean(p.pts));
            return {
              id: `p${n}`,
              x,
              y,
              r: (n < 4 ? 40 : 66) * sc,
              by: 20,
              label: n < 4 ? `Morceau ${n + 1} du carré du bas` : 'Le petit carré',
              hint: [p.mv[0] * sc, p.mv[1] * sc],
              grab: () => {
                s.wrong = 0;
                snd.fx('card', 0.45, n < 4 ? 1.1 + n * 0.06 : 0.85);
              },
              move: (_, __, dx, dy) => {
                s.off[n][0] += dx / sc;
                s.off[n][1] += dy / sc;
              },
              key: () => drop(s, n)(999),
              drop: drop(s, n),
            };
          });
        },
      },
      {
        enter: (s) => {
          s.fly = 3;
          s.trips = 0;
          s.new = 0;
          s.hand = null;
        },
        say: (s) => (s.trips > 1 ? 'always' : s.trips ? 'full-again' : 'change'),
        f: (s) => {
          const a = +(s.a * s.a).toFixed(1),
            b = +(s.b * s.b).toFixed(1);
          return C3(ft(a), ft(b), s.fly > 1.78 ? ft(a + b) : '{?}');
        },
        go: 'À toi',
        done: (s) => s.trips > 1,
        hands: (s) => {
          const set = (a, b) => {
              b = clamp(b, 2.4, 4.9);
              a = clamp(a, 1.2, M.min(b * 0.985, 11.3 - 2 * b));
              if (M.abs(a - s.a) + M.abs(b - s.b) < 0.01) return;
              if (M.floor((a + b) * 4) !== M.floor((s.a + s.b) * 4)) snd.tick(b / 5);
              s.a = a;
              s.b = b;
              s.new = 1;
              s.fly = 0;
              s.rest = 0;
            },
            p = on(s.g.A),
            q = on(s.g.B),
            sc = cam().sc;
          return [
            {
              id: 'A',
              dot: 1,
              x: p[0],
              y: p[1],
              r: 34,
              by: 16,
              label: 'Changer le côté b',
              hint: [-70 * sc, 70 * sc],
              move: (X, Y) => {
                const [x, y] = off(X, Y);
                set(s.keep ?? s.a, (x - OX + GY - y) / 2 / U);
              },
              grab: () => {
                s.keep = s.a;
              },
              drop: () => {
                s.keep = null;
              },
            },
            {
              id: 'B',
              dot: 1,
              x: q[0],
              y: q[1],
              r: 34,
              by: 12,
              label: 'Changer le côté a',
              move: (X, Y) => set((GY - s.b * U - off(X, Y)[1]) / U, s.b),
            },
          ];
        },
      },
      {
        enter: (s) => {
          s.v = s.len = 8;
          s.tilt = s.drop = s.time = s.hit = s.tries = s.look = s.ok = 0;
          s.hand = s.eye = null;
        },
        say: (s) => (s.tries ? 'ladder-again' : 'ladder'),
        f: (s) =>
          st.answered?.ok
            ? C3('6^2', '8^2', '10^2')
            : s.tries > 1
              ? C3('36', '64', '{?}^2')
              : C3('6^2', '8^2', '{?}^2'),
        check: 'Pencher l’échelle',
        run: (s) => {
          snd.fx('whoosh', 0.45, 0.55, 0.1);
          s.drop = 1;
          s.time = s.hit = 0;
          s.tilt = 0;
          s.len = s.v;
          st.held = null;
        },
        hands: (s) => {
          if (s.ok || st.answered?.ok || (s.drop && !st.answered)) return [];
          const [x, y] = on(tip(s)),
            sc = cam().sc,
            set = (n) => {
              n = clamp(M.round(n), 7, 12);
              if (s.drop) {
                clear();
                s.drop = 0;
              }
              if (n !== s.v) {
                s.v = n;
                snd.fx('plank', 0.5, 0.7 + (n - 6) * 0.11);
              }
            };
          return [
            {
              id: 'top',
              dot: 1,
              x,
              y,
              r: 42,
              by: E * sc,
              label: 'Régler la longueur de l’échelle',
              hint: s.tries ? null : [0, -2.4 * E * sc],
              grab: () => {
                s.from = s.v;
                s.pull = 0;
              },
              move: (X, Y, dx, dy) => {
                if (!st.held) return set(s.v - M.sign(dy || -dx));
                s.pull -= dy / sc / E;
                set(s.from + s.pull);
              },
            },
          ];
        },
      },
    ],
  };
}
