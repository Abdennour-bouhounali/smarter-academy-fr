/**
 * « LA GALERIE DES NOMBRES » — THE THREE MACHINES of the world, laid IN the mall between the hanging sign and Zéro's
 * bubble (x 300…1320, y 170…640 of the 1366 × 768 stage). Opened by the engine as `MACHINES[kind](ctx, spec, done)`
 * → `{ solve, onKey }`:
 *   kiosk    « La borne de commande »   levels: ticket · write · order · words
 *   battery  « La batterie »            levels: trace · image · antecedents · meaning
 *   reverse  « Le ticket à l’envers »   levels: pipe · product · check
 * The mathematics is `functions.js`'s (pure, tested); here: the hands. THE OWNER'S RULE: what he sets is what the
 * world shows, and it stays — after a wrong answer nothing plays, shows, lights or states the right one; Zéro says what
 * is wrong with HIS choice and he tries again. `solve()` (« Démo ▸ ») plays the current level by the same functions as
 * his hands. The hooks of the walks (`data-ng-…`) are listed in the scratchpad's MACHINE_HOOKS.md.
 * `ctx`: { box, m (a formula as HTML), tex (a sentence), say, sign, chest, miss, good, tick, later, wait, drag }.
 */
import {
  fnOf,
  ticketOf,
  orderOf,
  orderMiss,
  writeOf,
  writeMiss,
  wordsMiss,
  WORDS,
  curveOf,
  traceOf,
  traceMiss,
  imageMiss,
  antecedentsOf,
  flagsMiss,
  meaningOf,
  meaningMiss,
  pipeOf,
  pipeRun,
  pipeMiss,
  productOf,
  productMiss,
  checkOf,
  checkMiss,
  nTex,
  unitTex,
  opId,
} from './functions';
import { opTex, frText } from './rules';

const shuffle = (a) =>
  a
    .map((v) => [Math.random(), v])
    .sort((x, y) => x[0] - y[0])
    .map((p) => p[1]);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const r6 = (v) => Math.round(v * 1e6) / 1e6;
const eq = (a, b) => Math.abs(a - b) < 1e-9;
const NBSP = '\u00a0';
/** A price in a sentence: \u00ab $31$ \u20ac \u00bb. */
const sayMoney = (F, v) => (F.unit ? `$${nTex(v)}$${NBSP}${F.unit}` : `$${nTex(v)}$`);

// ───────────────────────── what every machine shares ─────────────────────────

/** A level's root: everything of the level lives in it; its data attributes are the state a walk reads. */
function rootOf(ctx, mode, lv, n, cap) {
  ctx.box.innerHTML = `<div class="ng-machine" data-ng-level="${mode}" data-ng-lv="${lv + 1}" data-ng-done="0">
    <div class="ng-cap">${cap ? `<span data-ng-capname>${ctx.tex(cap)}</span> · ` : ''}niveau ${ctx.m(`${lv + 1}~/~${n}`)}</div></div>`;
  return ctx.box.firstElementChild;
}
const add = (root, html) => root.insertAdjacentHTML('beforeend', html);
const qs = (root, sel) => root.querySelector(sel);
const qa = (root, sel) => [...root.querySelectorAll(sel)];
const on = (S, sel, fn) => qa(S.root, sel).forEach((b) => (b.onclick = () => fn(b)));

/** Plays the levels of a machine in order; `finish` closes one (once), then the next opens, then `done()`. */
function levelsOf(ctx, spec, done, modes, check) {
  const levels = spec.levels ?? [];
  if (!levels.length) throw new Error('numberGallery: a machine needs levels');
  levels.forEach((L, i) => {
    if (!modes[L.mode]) throw new Error(`numberGallery: level ${i + 1}: unknown mode ${L.mode}`);
    check(L);
  });
  const M = { lv: 0, cur: null };
  const start = () => {
    const L = levels[M.lv];
    const root = rootOf(ctx, L.mode, M.lv, levels.length, L.cap ?? spec.name);
    const S = { over: false, busy: false, root, L };
    S.alive = () => M.cur === S && root.isConnected;
    S.finish = async (text, ms = 2600) => {
      if (S.over) return;
      S.over = true;
      root.dataset.ngDone = '1';
      ctx.good();
      ctx.say(text, 'happy');
      await ctx.wait(ms);
      if (!S.alive()) return;
      M.lv += 1;
      if (M.lv < levels.length) start();
      else done();
    };
    M.cur = S;
    modes[L.mode](ctx, S, L, spec);
    if (L.intro) ctx.say(L.intro);
  };
  start();
  return {
    solve: () => (M.cur && !M.cur.over ? M.cur.solve?.() : null),
    onKey: (k) => (M.cur && !M.cur.over && !M.cur.busy ? M.cur.onKey?.(k) : null),
  };
}

/**
 * The line of a kiosk: an entry bulb, two modules, a bulb after each (what it outputs). `pfx` names its hooks
 * (`data-ng-bulb="<pfx>in|mid|out"`, `data-ng-mod="<pfx>0|1"`). `back`: the return pipe, whose modules are SLOTS.
 */
function lineOf(ctx, { ops, labels, x0, T, mw = 150, gap = 36, pfx = '', back = false, slots = null }) {
  const B = 86;
  const P = { in: x0 };
  P.m0 = P.in + B + gap;
  P.mid = P.m0 + mw + gap;
  P.m1 = P.mid + B + gap;
  P.out = P.m1 + mw + gap;
  const pipe = (l, w) =>
    `<div class="ng-pipe${back ? ' ng-back' : ''}" style="left:${l}px;top:${T + 51}px;width:${w}px"></div>`;
  const bulb = (k, html) =>
    `<div class="ng-bulb" data-ng-bulb="${pfx}${k}" style="left:${P[k]}px;top:${T + 23}px">${html}</div>`;
  const mod = (k, i) =>
    slots
      ? `<div class="ng-slot" data-ng-drop="${slots[i]}" style="left:${P[k]}px;top:${T}px;width:${mw}px"></div>`
      : `<div class="ng-mod" data-ng-mod="${pfx}${i}" style="left:${P[k]}px;top:${T}px;width:${mw}px">${ctx.m(opTex(ops[i]))}</div>` +
        (labels?.[i]
          ? `<div class="ng-modlab" style="left:${P[k] - 20}px;top:${T + 116}px;width:${mw + 40}px">${ctx.tex(labels[i])}</div>`
          : '');
  const html =
    pipe(P.in + B, gap) +
    pipe(P.m0 + mw, gap) +
    pipe(P.mid + B, gap) +
    pipe(P.m1 + mw, gap) +
    bulb('in', '?') +
    mod('m0', 0) +
    bulb('mid', '?') +
    mod('m1', 1) +
    bulb('out', '?') +
    `<div class="ng-ball" data-ng-ball="${pfx}" style="left:${P.in + B / 2}px;top:${T + 37}px"></div>`;
  return { html, P, T, B, mw, pfx };
}
/** The bulbs and modules of a drawn line, by name. */
const partsOf = (root, line) => ({
  in: qs(root, `[data-ng-bulb="${line.pfx}in"]`),
  mid: qs(root, `[data-ng-bulb="${line.pfx}mid"]`),
  out: qs(root, `[data-ng-bulb="${line.pfx}out"]`),
  ball: qs(root, `[data-ng-ball="${line.pfx}"]`),
});
const setBulb = (el, html, lit = true) => {
  el.innerHTML = html;
  el.classList.toggle('ng-lit', lit);
  el.classList.remove('ng-flash', 'ng-stale');
  if (lit) {
    void el.offsetWidth;
    el.classList.add('ng-flash');
  }
};
/**
 * The number travels: the ball carries it from station to station; a module (or a slot) changes what it carries, a
 * bulb shows it. `stops` = [{ x, el, show? (bulb), carry? (after a module) }]. Returns false if the level was left.
 */
async function travel(ctx, S, ball, stops, y) {
  ball.style.transition = 'none';
  ball.style.top = `${y - 18}px`;
  ball.style.left = `${stops[0].x}px`;
  void ball.offsetWidth;
  ball.style.transition = '';
  ball.classList.add('ng-go');
  for (const st of stops) {
    ball.style.left = `${st.x}px`;
    await ctx.wait(360);
    if (!S.alive()) return false;
    if (st.carry != null) {
      st.el.classList.add('ng-work');
      ctx.tick();
      await ctx.wait(260);
      if (!S.alive()) return false;
      st.el.classList.remove('ng-work');
      ball.innerHTML = st.carry;
    }
    if (st.show != null) {
      setBulb(st.el, st.show);
      ctx.tick();
    }
  }
  await ctx.wait(200);
  ball.classList.remove('ng-go');
  return S.alive();
}
/** The stops of a forward run through a line, with the three values as HTML. */
const forward = (line, el, mods, [a, b, c]) => [
  { x: line.P.in + line.B / 2, el: el.in, show: a },
  { x: line.P.m0 + line.mw / 2, el: mods[0], carry: b },
  { x: line.P.mid + line.B / 2, el: el.mid, show: b },
  { x: line.P.m1 + line.mw / 2, el: mods[1], carry: c },
  { x: line.P.out + line.B / 2, el: el.out, show: c },
];

/**
 * Tokens dragged into gaps (or clicked: a token, then a gap; or the keys: ← → a token, ↑ ↓ a gap, Enter). `put(tok,
 * gap)` decides. A token shown in a gap STAYS there, right or wrong, until he drops another one on it.
 */
function tokens(ctx, S, put) {
  const { root } = S;
  S.kTok = null;
  S.kGap = null;
  const mark = () => {
    qa(root, '[data-ng-tok]').forEach((t) => t.classList.toggle('ng-ksel', t.dataset.ngTok === S.kTok));
    qa(root, '[data-ng-drop]').forEach((g) => g.classList.toggle('ng-kgap', g.dataset.ngDrop === S.kGap));
  };
  S.wire = () => {
    qa(root, '[data-ng-tok]').forEach((el) => {
      ctx.drag(el, (n, t) => {
        const g = t?.closest?.('[data-ng-drop]');
        if (g && root.contains(g)) put(n.dataset.ngTok, g.dataset.ngDrop);
      });
      el.onclick = () => {
        S.kTok = el.dataset.ngTok;
        ctx.tick();
        mark();
      };
    });
    qa(root, '[data-ng-drop]').forEach((g) => {
      g.onclick = () => S.kTok && put(S.kTok, g.dataset.ngDrop);
    });
    mark();
  };
  const cycle = (list, cur, d) => (list.length ? list[(list.indexOf(cur) + d + list.length) % list.length] : null);
  S.keys = (k) => {
    const toks = qa(root, '[data-ng-tok]:not(.ng-gone)').map((t) => t.dataset.ngTok);
    const gaps = qa(root, '[data-ng-drop]:not(.ng-ok):not(.ng-off)').map((g) => g.dataset.ngDrop);
    if (k === 'left' || k === 'right') S.kTok = cycle(toks, S.kTok, k === 'right' ? 1 : -1);
    else if (k === 'up' || k === 'down') S.kGap = cycle(gaps, S.kGap, k === 'down' ? 1 : -1);
    else if (k === 'enter' && S.kTok && (S.kGap ?? gaps[0])) {
      put(S.kTok, S.kGap ?? gaps[0]);
      S.kGap = null;
    } else return false;
    mark();
    return true;
  };
  S.unmark = () => {
    S.kTok = null;
    S.kGap = null;
    mark();
  };
}

// ═════════════════════════ « LA BORNE DE COMMANDE » — the kiosk ═════════════════════════

function kiosk(ctx, spec, done) {
  const log = { fn: null, rows: [] };
  const fnFor = (L) => fnOf(L.fn ?? spec.fn);
  const logOf = (S, F) => {
    if (log.fn !== F.maps) {
      log.fn = F.maps;
      log.rows = [];
    }
    const draw = () => {
      const el = qs(S.root, '[data-ng-log]');
      if (!el) return;
      const r = log.rows;
      el.innerHTML = `<h4>L’historique de la borne</h4>${
        r.length
          ? `<table class="ng-table"><tr><th>${ctx.m('x')}</th>${r.map((v) => `<td>${ctx.m(nTex(v[0]))}</td>`).join('')}</tr>
             <tr><th>${ctx.m(`${F.name}(x)`)}</th>${r.map((v) => `<td>${ctx.m(nTex(v[1]))}</td>`).join('')}</tr></table>`
          : '<p class="ng-note">Chaque passage s’y inscrit : ce qui entre, ce qui sort.</p>'
      }`;
    };
    return {
      html: '<div class="ng-plate ng-log" data-ng-log style="left:330px;top:172px"></div>',
      draw,
      push: (x) => {
        log.rows.push([x, F.f(x)]);
        if (log.rows.length > 6) log.rows.shift();
        draw();
      },
    };
  };
  const outTex = (F, v) => `${nTex(v)}${unitTex(F.unit)}`;
  /** Runs x through the drawn kiosk: the ball, the bulbs, the history, the sign. */
  const runKiosk = async (S, F, line, x, H) => {
    const el = partsOf(S.root, line);
    const mods = [0, 1].map((i) => qs(S.root, `[data-ng-mod="${line.pfx}${i}"]`));
    const [a, b, c] = F.run(x);
    el.ball.innerHTML = ctx.m(nTex(a));
    setBulb(el.mid, '…', false);
    setBulb(el.out, '…', false);
    const ok = await travel(
      ctx,
      S,
      el.ball,
      forward(line, el, mods, [ctx.m(nTex(a)), ctx.m(nTex(b)), ctx.m(outTex(F, c))]),
      line.T + 55,
    );
    if (!ok) return false;
    ctx.chest(frText(c));
    H?.push(x);
    ctx.sign('La borne a calculé', ctx.m(F.calc(x)));
    return true;
  };

  // —— ticket: x goes in; which ticket comes out? ——
  /** Another entry for the same kiosk, near the level's own, whose three tickets differ: the next order after a miss. */
  const otherX = (F, x0, used) => {
    for (const d of [1, -1, 2, 3, -2, 4, 5, -3, 6]) {
      const x = r6(x0 + d);
      if (x < 1 || used.has(x)) continue;
      try {
        ticketOf(F, x);
        return x;
      } catch {
        // two tickets alike for this x: the next one
      }
    }
    return null;
  };
  const ticket = (_, S, L) => {
    const F = fnFor(L);
    const { m, say, sign, chest, miss, tick, wait } = ctx;
    const used = new Set([L.x]);
    /** One order: x, its three tickets. He chooses, the kiosk RUNS, and what it prints is compared with his ticket. */
    const deal = (x, again) => {
      const t = ticketOf(F, x);
      // the order's things live in one box of the level's root, emptied for the next order
      if (!qs(S.root, '[data-ng-deal]')) add(S.root, '<div data-ng-deal></div>');
      const box = qs(S.root, '[data-ng-deal]');
      box.innerHTML = '';
      const H = logOf(S, F);
      const line = lineOf(ctx, { ops: F.ops, labels: F.labels, x0: 330, T: 380 });
      const doors = shuffle([{ v: t.right, why: null }, ...t.wrongs]);
      add(
        box,
        H.html +
          line.html +
          doors
            .map(
              (d, i) =>
                `<button class="ng-ticket" data-ng-ticket="${d.v}" style="left:1110px;top:${256 + i * 100}px">${m(outTex(F, d.v))}<i class="ng-stamp">pas sorti</i></button>`,
            )
            .join('') +
          `<div class="ng-print" data-ng-print style="left:${line.P.out - 22}px;top:${line.T + 92}px"></div>
           <button class="ng-btn ng-cta" data-ng-go style="left:1110px;top:562px" disabled>Choisis un ticket</button>`,
      );
      H.draw();
      const el = partsOf(S.root, line);
      const btn = qs(S.root, '[data-ng-go]');
      setBulb(el.in, m(nTex(x)), false);
      S.root.dataset.ngX = String(x);
      S.root.dataset.ngAgain = '0';
      delete S.root.dataset.ngSel;
      S.sel = null;
      S.again = false;
      const name = again ? 'Nouvelle commande' : (L.cap ?? 'La borne de commande');
      const cap = qs(S.root, '[data-ng-capname]');
      if (cap && again) cap.innerHTML = ctx.tex(name);
      sign(name, m(F.maps));
      chest(frText(x));
      if (again || !L.intro)
        say(
          `${again ? 'Nouvelle commande : tu' : 'Tu'} entres $${nTex(x)}$ dans la borne. *Quel ticket va sortir ?* Choisis-le, puis valide.`,
        );
      const pick = (v) => {
        if (S.over || S.busy || S.again) return;
        S.sel = v;
        S.root.dataset.ngSel = String(v);
        qa(S.root, '[data-ng-ticket]').forEach((d) => d.classList.toggle('ng-sel', +d.dataset.ngTicket === v));
        btn.disabled = false;
        btn.textContent = 'Valider ▸';
        tick();
      };
      const next = () => {
        // the next order: another x, three new tickets
        let nx = otherX(F, L.x, used);
        if (nx == null) {
          used.clear();
          used.add(x);
          nx = otherX(F, L.x, used) ?? x;
        }
        used.add(nx);
        tick();
        deal(nx, true);
      };
      const go = async () => {
        if (S.over || S.busy) return;
        if (S.again) return next();
        if (S.sel == null) return;
        const d = doors.find((o) => eq(o.v, S.sel));
        const door = qs(S.root, `[data-ng-ticket="${d.v}"]`);
        // the kiosk computes FIRST, whatever he chose: the ticket it prints is what judges his
        S.busy = true;
        btn.disabled = true;
        if (!(await runKiosk(S, F, line, x, H))) return;
        const pr = qs(S.root, '[data-ng-print]');
        pr.innerHTML = m(outTex(F, t.right));
        pr.classList.add('ng-on');
        tick();
        await wait(500);
        if (!S.alive()) return;
        S.busy = false;
        if (d.why) {
          door.classList.add('ng-refused', 'ng-shake');
          S.again = true;
          S.root.dataset.ngAgain = '1';
          btn.disabled = false;
          btn.textContent = 'Nouvelle commande ▸';
          btn.classList.add('ng-next');
          miss(`La borne sort ${sayMoney(F, t.right)}, pas ${sayMoney(F, d.v)}. ${d.why}`);
          return;
        }
        door.classList.add('ng-open');
        S.finish(
          (!again && L.bravo) ||
            `Oui : $${F.call(x)} = ${nTex(t.right)}$. On dit que $${nTex(t.right)}$ est *l’image* de $${nTex(x)}$ par $${F.name}$.`,
        );
      };
      qa(S.root, '[data-ng-ticket]').forEach((d) => (d.onclick = () => pick(+d.dataset.ngTicket)));
      btn.onclick = go;
      S.onKey = (k) => {
        const vs = qa(S.root, '[data-ng-ticket]').map((d) => +d.dataset.ngTicket);
        if (k === 'up' || k === 'down') {
          const i = S.sel == null ? (k === 'down' ? -1 : vs.length) : vs.indexOf(S.sel);
          pick(vs[clamp(i + (k === 'down' ? 1 : -1), 0, vs.length - 1)]);
        } else if (k === 'enter') go();
      };
      S.solve = async () => {
        if (S.again) next();
        qs(S.root, `[data-ng-ticket="${ticketOf(F, +S.root.dataset.ngX).right}"]`).click();
        await wait(450);
        qs(S.root, '[data-ng-go]').click();
      };
    };
    deal(L.x, false);
  };

  // —— write: g(□) = □, then g : x ↦ □ ——
  const write = (_, S, L) => {
    const F = fnFor(L);
    const { m, say, sign, chest, miss, good } = ctx;
    const W = writeOf(F, L.x);
    const line = lineOf(ctx, { ops: F.ops, labels: F.labels, x0: 330, T: 196 });
    S.row = 1;
    S.in = { in: null, out: null, expr: null }; // what HE put in each gap (a token id)
    add(
      S.root,
      line.html +
        `<div class="ng-plate ng-formula" style="left:330px;top:372px;width:560px"><h4>Écris-le comme en mathématiques</h4>
           <div class="ng-fline">${m(`${F.name}(`)}<span class="ng-gap" data-ng-drop="in"></span>${m(')\\;=')}<span class="ng-gap" data-ng-drop="out"></span></div>
           <div class="ng-fline ng-later" data-ng-row2>${m(`${F.name} : x \\mapsto`)}<span class="ng-gap ng-wide ng-off" data-ng-drop="expr"></span></div></div>
         <div class="ng-plate ng-tray" data-ng-tray style="left:920px;top:372px;width:390px"></div>`,
    );
    const el = partsOf(S.root, line);
    const [a, b, c] = F.run(L.x);
    setBulb(el.in, m(nTex(a)));
    setBulb(el.mid, m(nTex(b)));
    setBulb(el.out, m(outTex(F, c)));
    chest(frText(c));
    const texOf = (id) =>
      W.nums.find((t) => t.id === id) ? nTex(W.nums.find((t) => t.id === id).v) : W.exprs.find((t) => t.id === id)?.tex;
    const draw = () => {
      const g = (k) => (S.in[k] ? texOf(S.in[k]) : '\\square');
      sign(
        'Ce que la borne vient de faire',
        m(
          S.row === 1
            ? `${F.name}(${g('in')}) = ${g('out')}`
            : `${F.name}(${texOf('x')}) = ${texOf('out')} \\qquad ${F.name} : x \\mapsto ${g('expr')}`,
        ),
      );
      const list = S.row === 1 ? W.nums : W.exprs;
      qs(S.root, '[data-ng-tray]').innerHTML =
        `<h4>Glisse chaque étiquette à sa place</h4><div class="ng-toks">${S.order
          .map((id) => list.find((t) => t.id === id))
          .map(
            (t) =>
              `<button class="ng-tok${S.used.has(t.id) ? ' ng-gone' : ''}" data-ng-tok="${t.id}">${m(t.tex ?? nTex(t.v))}</button>`,
          )
          .join('')}</div>`;
      S.wire();
    };
    S.used = new Set();
    S.order = shuffle(W.nums.map((t) => t.id));
    const put = (tok, gap) => {
      if (S.over || S.used.has(tok)) return;
      const g = qs(S.root, `[data-ng-drop="${gap}"]`);
      if (!g || g.classList.contains('ng-ok') || g.classList.contains('ng-off')) return;
      if ((S.row === 1) !== (gap !== 'expr')) return;
      if (S.row === 1 && !W.nums.some((t) => t.id === tok)) return;
      if (S.row === 2 && !W.exprs.some((t) => t.id === tok)) return;
      S.in[gap] = tok;
      g.innerHTML = m(texOf(tok));
      g.dataset.ngHas = tok;
      S.unmark();
      if (tok !== W.gaps[gap]) {
        g.classList.add('ng-wrong');
        draw();
        miss(writeMiss(F, L.x, gap, tok));
        return;
      }
      g.classList.remove('ng-wrong');
      g.classList.add('ng-ok');
      S.used.add(tok);
      good();
      if (S.row === 1 && S.in.in === 'x' && S.in.out === 'out' && qa(S.root, '.ng-gap.ng-ok').length === 2) {
        S.row = 2;
        S.order = shuffle(W.exprs.map((t) => t.id));
        qs(S.root, '[data-ng-row2]').classList.remove('ng-later');
        qs(S.root, '[data-ng-drop="expr"]').classList.remove('ng-off');
        say(`Et ce que la borne fait à *n’importe quel* nombre $x$ : glisse l’expression.`);
      }
      draw();
      if (S.row === 2 && S.in.expr === 'expr')
        S.finish(
          L.bravo ??
            `Oui : $${F.name}(${nTex(L.x)}) = ${nTex(c)}$ pour cette commande, et $${F.maps}$ pour toutes. On lit « à $x$, $${F.name}$ associe $${F.expr}$ ».`,
        );
    };
    tokens(ctx, S, put);
    draw();
    if (!L.intro)
      say(
        `La borne vient de calculer : $${nTex(a)}$ est entré, $${nTex(c)}$ est sorti. Écris-le comme en mathématiques : glisse les nombres dans les cases.`,
      );
    S.onKey = (k) => S.keys(k);
    S.solve = async () => {
      for (const gap of ['in', 'out', 'expr']) {
        if (!S.alive() || S.over) return;
        if (!qs(S.root, `[data-ng-drop="${gap}"]`).classList.contains('ng-ok')) put(W.gaps[gap], gap);
        await ctx.wait(650);
      }
    };
  };

  // —— order: he knows the price; he sets x ——
  const order = (_, S, L) => {
    const F = fnFor(L);
    const { m, say, sign, chest, miss, tick } = ctx;
    const min = L.min ?? 0;
    const max = L.max ?? 12;
    const O = orderOf(F, L.target, min, max);
    const H = logOf(S, F);
    const line = lineOf(ctx, { ops: F.ops, labels: F.labels, x0: 330, T: 380 });
    S.x = clamp(L.start ?? min, min, max);
    add(
      S.root,
      H.html +
        line.html +
        `<div class="ng-ticket ng-want" data-ng-want style="left:1110px;top:392px">${m(outTex(F, L.target))}<i class="ng-stamp">ton ticket</i></div>
         <div class="ng-plate ng-stepper" style="left:272px;top:506px;width:190px"><h4>${m('x')}, ce qui entre</h4>
           <div class="ng-steprow"><button class="ng-btn ng-quiet" data-ng-step="-">${m('-')}</button><b data-ng-val></b><button class="ng-btn ng-quiet" data-ng-step="+">${m('+')}</button></div></div>
         <button class="ng-btn ng-cta" data-ng-go style="left:478px;top:528px">Valider ▸</button>`,
    );
    H.draw();
    const el = partsOf(S.root, line);
    const draw = () => {
      qs(S.root, '[data-ng-val]').innerHTML = m(nTex(S.x));
      setBulb(el.in, m(nTex(S.x)), false);
      setBulb(el.mid, '?', false);
      setBulb(el.out, '?', false);
      S.root.dataset.ngX = String(S.x);
      chest(frText(S.x));
      sign(L.cap ?? 'Une commande à honorer', m(`${F.name}(x) = ${nTex(L.target)} \\qquad x = \\;?`));
    };
    const turn = (d) => {
      if (S.over || S.busy) return;
      S.x = clamp(S.x + d, min, max);
      tick();
      draw();
    };
    const go = async () => {
      if (S.over || S.busy) return;
      S.busy = true;
      const x = S.x;
      if (!(await runKiosk(S, F, line, x, H))) return;
      S.busy = false;
      S.root.dataset.ngY = String(F.f(x));
      const want = qs(S.root, '[data-ng-want]');
      if (eq(F.f(x), L.target)) {
        want.classList.add('ng-open');
        S.finish(
          L.bravo ??
            `Le ticket affiche $${nTex(L.target)}$ : il fallait entrer $${nTex(x)}$. On dit que $${nTex(x)}$ est *un antécédent* de $${nTex(L.target)}$ par $${F.name}$.`,
        );
        return;
      }
      want.classList.remove('ng-shake');
      void want.offsetWidth;
      want.classList.add('ng-shake');
      miss(orderMiss(F, x, L.target));
    };
    qa(S.root, '[data-ng-step]').forEach((b) => (b.onclick = () => turn(b.dataset.ngStep === '+' ? 1 : -1)));
    qs(S.root, '[data-ng-go]').onclick = go;
    draw();
    if (!L.intro)
      say(
        `Cette fois tu connais le *ticket* : ${sayMoney(F, L.target)}. Que faut-il entrer ? Règle le nombre avec *+* et *−* (ou ↑ ↓), puis valide. L’historique garde tes essais.`,
      );
    S.onKey = (k) => (k === 'up' ? turn(1) : k === 'down' ? turn(-1) : k === 'enter' ? go() : null);
    S.solve = async () => {
      while (S.alive() && !S.over && S.x !== O.x) {
        turn(Math.sign(O.x - S.x));
        await ctx.wait(160);
      }
      if (S.alive()) go();
    };
  };

  // —— words: the image, an antecedent ——
  const words = (_, S, L) => {
    const F = fnFor(L);
    const { m, say, sign, chest, miss, good } = ctx;
    const x = L.x;
    const y = F.f(x);
    const H = logOf(S, F);
    add(
      S.root,
      `${H.html}<div class="ng-plate ng-words" style="left:330px;top:300px;width:900px"><h4>Dis-le avec les mots des fonctions</h4>
        <p class="ng-say2">${m(nTex(y))} est <span class="ng-gap ng-wordgap" data-ng-drop="img"></span> de ${m(nTex(x))} par ${m(F.name)}.</p>
        <p class="ng-say2">${m(nTex(x))} est <span class="ng-gap ng-wordgap" data-ng-drop="ant"></span> de ${m(nTex(y))} par ${m(F.name)}.</p>
        <div class="ng-toks" data-ng-tray></div></div>`,
    );
    H.draw();
    S.used = new Set();
    const order = shuffle(['img', 'ant']);
    const draw = () => {
      qs(S.root, '[data-ng-tray]').innerHTML = order
        .map((w) => `<button class="ng-word${S.used.has(w) ? ' ng-gone' : ''}" data-ng-tok="${w}">${WORDS[w]}</button>`)
        .join('');
      S.wire();
    };
    const put = (w, gap) => {
      if (S.over || S.used.has(w) || !WORDS[w]) return;
      const g = qs(S.root, `[data-ng-drop="${gap}"]`);
      if (!g || g.classList.contains('ng-ok')) return;
      g.textContent = WORDS[w];
      g.dataset.ngHas = w;
      S.unmark();
      if (w !== gap) {
        g.classList.add('ng-wrong');
        miss(wordsMiss(x, y, w));
        return;
      }
      g.classList.remove('ng-wrong');
      g.classList.add('ng-ok');
      S.used.add(w);
      good();
      draw();
      if (S.used.size === 2)
        S.finish(
          L.bravo ?? 'Voilà. Une fonction, c’est comme cette borne : à chaque nombre qui entre, *un seul* nombre sort.',
        );
    };
    tokens(ctx, S, put);
    draw();
    sign(L.cap ?? 'Ce que la borne a calculé', m(`${F.name}(${nTex(x)}) = ${nTex(y)}`));
    chest(frText(y));
    if (!L.intro)
      say('Deux mots à ranger. *L’image* : ce que la borne affiche. *Un antécédent* : ce que tu lui as donné.');
    S.onKey = (k) => S.keys(k);
    S.solve = async () => {
      for (const w of ['img', 'ant']) {
        if (!S.alive() || S.over) return;
        if (!S.used.has(w)) put(w, w);
        await ctx.wait(650);
      }
    };
  };

  return levelsOf(ctx, spec, done, { ticket, write, order, words }, (L) => {
    const F = fnFor(L);
    if (L.mode === 'ticket') ticketOf(F, L.x);
    else if (L.mode === 'write') writeOf(F, L.x);
    else if (L.mode === 'order') orderOf(F, L.target, L.min ?? 0, L.max ?? 12);
    else if (!Number.isFinite(L.x)) throw new Error('numberGallery: words needs x');
  });
}

// ═════════════════════════ « LA BATTERIE » — the wall that draws a curve ═════════════════════════

function battery(ctx, spec, done) {
  const curveFor = (L) => curveOf(L.curve ?? spec.curve);
  /** The wall: grid, axes, the curve (hidden until drawn), the layers the levels use. Numbers are KaTeX overlays. */
  const wall = (S, c, g) => {
    const { m } = ctx;
    const PX = (x) => g.ox + (x * g.W) / c.xMax;
    const PY = (y) => g.oy - (y * g.H) / c.yMax;
    let grid = '';
    for (let i = 0; i <= c.xMax; i++) grid += `<path class="ng-grid" d="M${PX(i)} ${g.oy}V${PY(c.yMax)}"/>`;
    c.yTicks.forEach((v) => (grid += `<path class="ng-grid" d="M${g.ox} ${PY(v)}H${PX(c.xMax)}"/>`));
    let d = '';
    for (let k = 0; k <= c.xMax * 20; k++) {
      const x = k / 20;
      d += `${k ? 'L' : 'M'}${PX(x).toFixed(1)} ${PY(clamp(c.f(x), 0, c.yMax)).toFixed(1)}`;
    }
    add(
      S.root,
      `<svg class="ng-wall" width="1366" height="768" viewBox="0 0 1366 768">
        <rect class="ng-wallbg" x="${g.ox - 58}" y="${PY(c.yMax) - 34}" width="${g.W + 92}" height="${g.H + 80}" rx="16"/>${grid}
        <path class="ng-axis" d="M${g.ox} ${g.oy}H${PX(c.xMax) + 16}M${g.ox} ${g.oy}V${PY(c.yMax) - 12}"/>
        <path class="ng-curve" data-ng-curve d="${d}" pathLength="1"/>
        <g data-ng-guides></g><g data-ng-pts></g><g data-ng-mine></g>
        <path class="ng-level" data-ng-levelline d="M${g.ox} ${g.oy}H${PX(c.xMax)}"/>
        <g data-ng-flags></g>
        <g class="ng-cursor" data-ng-cur><path d="M0 ${g.oy}V${PY(c.yMax) - 6}"/><circle cy="${g.oy}" r="9"/></g></svg>
      ${Array.from({ length: c.xMax + 1 }, (_, i) => `<div class="ng-tk ng-tkx" style="left:${PX(i) - 20}px;top:${g.oy + 6}px">${m(nTex(i))}</div>`).join('')}
      ${c.yTicks.map((v) => `<div class="ng-tk ng-tky" style="left:${g.ox - 58}px;top:${PY(v) - 11}px">${m(nTex(v))}</div>`).join('')}
      <div class="ng-axlab" style="left:${PX(c.xMax) - 140}px;top:${g.oy - 28}px;width:150px;text-align:right">${c.xLabel ?? ''}</div>
      <div class="ng-axlab" style="left:${g.ox + 8}px;top:${PY(c.yMax) - 30}px">${c.yLabel ?? ''}</div>`,
    );
    const $ = (k) => qs(S.root, `[data-ng-${k}]`);
    return {
      PX,
      PY,
      $,
      cursor: (x) => $('cur').setAttribute('transform', `translate(${PX(x)} 0)`),
      level: (y, on = true) => {
        $('levelline').setAttribute('d', `M${g.ox} ${PY(y)}H${PX(c.xMax)}`);
        $('levelline').classList.toggle('ng-on', on);
      },
      drawCurve: (now = false) => $('curve').classList.add(now ? 'ng-shown' : 'ng-drawn'),
      dot: (x, y, cls = '') =>
        $('pts').insertAdjacentHTML('beforeend', `<circle class="ng-pt ${cls}" cx="${PX(x)}" cy="${PY(y)}" r="8"/>`),
    };
  };
  const BIG = { ox: 420, oy: 600, W: 600, H: 370 };
  const yT = (c, v) => `${nTex(v)}${unitTex(c.yUnit)}`;
  const xT = (c, v) => `${nTex(v)}${unitTex(c.xUnit)}`;
  /** The control plate on the right: the buttons the level uses. */
  const controls = (S, { cursor = 'both', line = false, flag = false, go = 'Valider ▸', top = 440 }) =>
    add(
      S.root,
      `<div class="ng-plate ng-ctrl" style="left:1074px;top:${top}px;width:246px">
        <div class="ng-ctrlrow">
          <button class="ng-btn ng-quiet" data-ng-cursor="left" ${cursor === 'both' ? '' : 'disabled'} aria-label="heure précédente">◀</button>
          <button class="ng-btn ng-quiet" data-ng-cursor="right" ${cursor ? '' : 'disabled'} aria-label="heure suivante">▶</button>
          <button class="ng-btn ng-quiet" data-ng-line="up" ${line ? '' : 'disabled'} aria-label="monter">▲</button>
          <button class="ng-btn ng-quiet" data-ng-line="down" ${line ? '' : 'disabled'} aria-label="descendre">▼</button></div>
        ${flag ? '<button class="ng-btn ng-quiet ng-full" data-ng-flag>⚑ Planter ou enlever</button>' : ''}
        <button class="ng-btn ng-full" data-ng-go>${go}</button></div>`,
    );

  // —— trace: hour by hour; at an asked hour HE sets the point ——
  const trace = (_, S, L) => {
    const c = curveFor(L);
    const { m, say, sign, chest, miss, good, tick, wait } = ctx;
    const { ask } = traceOf(c, L.ask);
    const w = wall(S, c, BIG);
    add(S.root, '<div class="ng-plate ng-tab" data-ng-tab style="left:1074px;top:214px;width:246px"></div>');
    controls(S, { cursor: 'right', line: true, go: 'Poser le point ▸' });
    S.x = 0;
    S.placed = new Map();
    S.set = null;
    S.h = 0;
    const table = () => {
      const xs = [...S.placed.keys()].sort((a, b) => a - b);
      if (S.set != null) xs.push(S.set);
      const cell = (x) => (S.placed.has(x) ? m(nTex(S.placed.get(x))) : `<b class="ng-his">${m(nTex(S.h))}</b>`);
      const part = (a) =>
        `<tr><th>${m('x')}</th>${a.map((x) => `<td>${m(nTex(x))}</td>`).join('')}</tr><tr><th>${m(`${c.name}(x)`)}</th>${a.map((x) => `<td>${cell(x)}</td>`).join('')}</tr>`;
      w.$('tab').innerHTML =
        `<h4>Le tableau de valeurs</h4><table class="ng-table ng-small">${xs.length > 5 ? part(xs.slice(0, 5)) + part(xs.slice(5)) : part(xs)}</table>`;
    };
    const mine = () => {
      w.$('mine').innerHTML =
        S.set == null
          ? ''
          : `<path class="ng-stem" d="M${w.PX(S.set)} ${BIG.oy}V${w.PY(S.h)}"/><circle class="ng-minept" cx="${w.PX(S.set)}" cy="${w.PY(S.h)}" r="10"/>`;
    };
    const draw = () => {
      w.cursor(S.x);
      mine();
      table();
      S.root.dataset.ngX = String(S.x);
      S.root.dataset.ngY = String(S.set != null ? S.h : S.placed.get(S.x));
      S.root.dataset.ngPhase = S.set != null ? 'set' : 'walk';
      chest(frText(S.set != null ? S.h : S.placed.get(S.x)));
      sign(
        L.cap ?? 'La courbe se dessine, point par point',
        m(
          S.set != null
            ? `${c.name}(${nTex(S.set)}) = ${c.atTex(S.set)} = \\;?`
            : `${c.name}(x) = ${c.tex} \\qquad ${c.name}(${nTex(S.x)}) = ${nTex(S.placed.get(S.x))}`,
        ),
      );
    };
    const drop = (x) => {
      S.placed.set(x, c.value(x));
      w.dot(x, c.value(x), 'ng-dropin');
      tick();
    };
    const complete = () => {
      w.drawCurve();
      draw();
      S.finish(
        L.bravo ?? `Tous les points sont posés : la courbe passe par eux. C’est la courbe de $${c.name}$.`,
        3000,
      );
    };
    const right = () => {
      if (S.over || S.busy) return;
      if (S.set != null)
        return say(
          `Pose d’abord le point de $x = ${nTex(S.set)}$ : règle sa hauteur avec ▲ ▼, puis « Poser le point ».`,
        );
      if (S.x >= c.xMax) return;
      S.x += 1;
      if (ask.includes(S.x)) {
        S.set = S.x;
        S.h = S.placed.get(S.x - 1) ?? 0;
        tick();
        draw();
        say(
          `À $x = ${nTex(S.x)}$, c’est toi qui calcules : $${c.name}(${nTex(S.x)}) = ${c.atTex(S.x)}$. Règle la hauteur du point (▲ ▼), puis pose-le.`,
        );
        return;
      }
      drop(S.x);
      draw();
      if (S.x === c.xMax) complete();
    };
    const height = (d) => {
      if (S.over || S.set == null) return;
      S.h = r6(clamp(S.h + d * c.snap, 0, c.yMax));
      tick();
      draw();
    };
    const go = () => {
      if (S.over || S.set == null) return;
      const x = S.set;
      if (!eq(S.h, c.value(x))) return miss(traceMiss(c, x, S.h)); // his point stays where he put it
      S.placed.set(x, S.h);
      S.set = null;
      w.dot(x, S.h, 'ng-good');
      good();
      draw();
      if (x === c.xMax) complete();
      else say('Le point est posé. Continue avec → ou ▶.');
    };
    on(S, '[data-ng-cursor="right"]', right);
    on(S, '[data-ng-line]', (b) => height(b.dataset.ngLine === 'up' ? 1 : -1));
    on(S, '[data-ng-go]', go);
    drop(0);
    draw();
    if (!L.intro) say(`Avance heure par heure (→ ou ▶) : à chaque heure, un point se pose et le tableau se remplit.`);
    S.onKey = (k) =>
      k === 'right' ? right() : k === 'up' ? height(1) : k === 'down' ? height(-1) : k === 'enter' ? go() : null;
    S.solve = async () => {
      while (S.alive() && !S.over) {
        if (S.set != null) {
          while (S.alive() && !eq(S.h, c.value(S.set))) {
            height(Math.sign(c.value(S.set) - S.h));
            await wait(90);
          }
          go();
          await wait(500);
        } else {
          right();
          await wait(280);
        }
      }
    };
  };

  // —— image: the cursor stands on x; he raises the level line to the curve ——
  const image = (_, S, L) => {
    const c = curveFor(L);
    const { m, say, sign, chest, miss, tick, wait } = ctx;
    const x = L.x;
    const v = c.value(x);
    const w = wall(S, c, BIG);
    add(
      S.root,
      `<div class="ng-plate" style="left:1074px;top:214px;width:246px"><h4>Lire une image</h4><p class="ng-note">${ctx.tex(`Le curseur est sur $${xT(c, x)}$. Monte la *ligne rouge* jusqu’au point de la courbe, puis valide.`)}</p></div>`,
    );
    controls(S, { cursor: false, line: true, go: 'Valider le niveau ▸' });
    S.ly = 0;
    w.drawCurve(true);
    w.cursor(x);
    const draw = () => {
      w.level(S.ly);
      S.root.dataset.ngX = String(x);
      S.root.dataset.ngY = String(S.ly);
      chest(frText(S.ly));
      sign(L.cap ?? 'Lire sur la courbe', m(`${c.name}(${nTex(x)}) = \\;?`));
    };
    const height = (d) => {
      if (S.over) return;
      S.ly = r6(clamp(S.ly + d * c.snap, 0, c.yMax));
      tick();
      draw();
    };
    const go = () => {
      if (S.over) return;
      if (!eq(S.ly, v)) return miss(imageMiss(c, x, S.ly));
      w.dot(x, v, 'ng-good');
      sign(L.cap ?? 'Lire sur la courbe', m(`${c.name}(${nTex(x)}) = ${nTex(v)}`));
      S.finish(
        L.bravo ??
          `Oui : $${c.name}(${nTex(x)}) = ${nTex(v)}$. À $${xT(c, x)}$, ${c.what} est à $${yT(c, v)}$ : $${nTex(v)}$ est l’image de $${nTex(x)}$.`,
      );
    };
    on(S, '[data-ng-line]', (b) => height(b.dataset.ngLine === 'up' ? 1 : -1));
    on(S, '[data-ng-go]', go);
    draw();
    if (!L.intro)
      say(
        `Le curseur est sur $${xT(c, x)}$. *Monte la ligne rouge* (▲ ou ↑) jusqu’au point de la courbe, puis valide.`,
      );
    S.onKey = (k) => (k === 'up' ? height(1) : k === 'down' ? height(-1) : k === 'enter' ? go() : null);
    S.solve = async () => {
      while (S.alive() && !S.over && !eq(S.ly, v)) {
        height(Math.sign(v - S.ly));
        await wait(90);
      }
      if (S.alive()) go();
    };
  };

  // —— antecedents: the level line stands at y; he plants a flag at every hour where it meets the curve ——
  const antecedents = (_, S, L) => {
    const c = curveFor(L);
    const { m, say, sign, chest, miss, tick, wait } = ctx;
    const y = L.y;
    const good = antecedentsOf(c, y);
    const w = wall(S, c, BIG);
    add(
      S.root,
      `<div class="ng-plate ng-gate" style="left:1074px;top:214px;width:246px"><h4>La porte</h4>
        <div class="ng-door" data-ng-door><i></i></div><p class="ng-note">${ctx.tex(`Elle s’ouvre quand *chaque* heure où ${c.what} est à $${yT(c, y)}$ a son drapeau.`)}</p></div>`,
    );
    controls(S, { cursor: 'both', flag: true, go: 'Valider mes drapeaux ▸' });
    S.x = 0;
    S.flags = new Set();
    w.drawCurve(true);
    w.level(y);
    const draw = () => {
      w.cursor(S.x);
      w.$('flags').innerHTML = [...S.flags]
        .map(
          (x) =>
            `<g class="ng-flag" data-ng-planted="${x}"><path d="M${w.PX(x)} ${BIG.oy}v-46"/><path class="ng-cloth" d="M${w.PX(x)} ${BIG.oy - 46}l26 9-26 9z"/></g>`,
        )
        .join('');
      S.root.dataset.ngX = String(S.x);
      S.root.dataset.ngFlags = [...S.flags].sort((a, b) => a - b).join(',');
      chest(frText(S.x));
      sign(L.cap ?? 'Les antécédents, sur la courbe', m(`${c.name}(x) = ${nTex(y)} \\qquad x = \\;?`));
    };
    const move = (d) => {
      if (S.over) return;
      S.x = clamp(S.x + d, 0, c.xMax);
      tick();
      draw();
    };
    const plant = () => {
      if (S.over) return;
      if (S.flags.has(S.x)) S.flags.delete(S.x);
      else S.flags.add(S.x);
      tick();
      draw();
    };
    const go = () => {
      if (S.over) return;
      const msg = flagsMiss(c, y, S.flags);
      const door = w.$('door');
      if (msg) {
        // a wrong flag STAYS (he removes it himself); a missing one: the door only half opens
        const allGood = [...S.flags].every((x) => good.includes(x)) && S.flags.size > 0;
        door.classList.toggle('ng-half', allGood);
        return miss(msg);
      }
      door.classList.remove('ng-half');
      door.classList.add('ng-open');
      sign(
        L.cap ?? 'Les antécédents, sur la courbe',
        m(good.map((x) => `${c.name}(${nTex(x)}) = ${nTex(y)}`).join(' \\quad\\text{et}\\quad ')),
      );
      S.finish(
        L.bravo ??
          (good.length === 2
            ? `$${nTex(y)}$ a *deux antécédents* : $${nTex(good[0])}$ et $${nTex(good[1])}$. ${c.what[0].toUpperCase()}${c.what.slice(1)} est à $${yT(c, y)}$ à $${xT(c, good[0])}$, et de nouveau à $${xT(c, good[1])}$.`
            : `Oui : ${good.map((x) => `$${nTex(x)}$`).join(', ')}.`),
        3200,
      );
    };
    on(S, '[data-ng-cursor]', (b) => move(b.dataset.ngCursor === 'right' ? 1 : -1));
    on(S, '[data-ng-flag]', plant);
    on(S, '[data-ng-go]', go);
    draw();
    if (!L.intro)
      say(
        `La ligne rouge reste à $${yT(c, y)}$. *À quelles heures* touche-t-elle la courbe ? Va à chaque heure (◀ ▶), plante un drapeau (↑), puis valide.`,
      );
    S.onKey = (k) =>
      k === 'left'
        ? move(-1)
        : k === 'right'
          ? move(1)
          : k === 'up' || k === 'down'
            ? plant()
            : k === 'enter'
              ? go()
              : null;
    S.solve = async () => {
      const todo = [...[...S.flags].filter((x) => !good.includes(x)), ...good.filter((x) => !S.flags.has(x))];
      for (const t of todo) {
        while (S.alive() && S.x !== t) {
          move(Math.sign(t - S.x));
          await wait(160);
        }
        if (!S.alive()) return;
        plant();
        await wait(300);
      }
      if (S.alive()) go();
    };
  };

  // —— meaning: the reading f(x) = y said with the words and units of the situation ——
  const meaning = (_, S, L) => {
    const c = curveFor(L);
    const { m, say, sign, chest, miss, good } = ctx;
    const R = meaningOf(c, L);
    const g = { ox: 372, oy: 590, W: 380, H: 330 };
    const w = wall(S, c, g);
    w.drawCurve(true);
    w.$('guides').innerHTML = `<path class="ng-guide" d="M${w.PX(R.x)} ${g.oy}V${w.PY(R.y)}H${g.ox}"/>`;
    w.dot(R.x, R.y, 'ng-good');
    add(
      S.root,
      `<div class="ng-plate ng-words" style="left:858px;top:214px;width:462px"><h4>Dis-le avec les mots de la situation</h4>
        <p class="ng-say2 ng-wrap">${R.sentence
          .map((p) =>
            p === 'x' || p === 'y' ? `<span class="ng-gap ng-unitgap" data-ng-drop="${p}"></span>` : ctx.tex(p),
          )
          .join('')}</p>
        <div class="ng-toks" data-ng-tray></div></div>`,
    );
    S.used = new Set();
    const order = shuffle(R.toks.map((t) => t.id));
    const texOf = (id) => R.toks.find((t) => t.id === id).tex;
    const draw = () => {
      qs(S.root, '[data-ng-tray]').innerHTML = order
        .map(
          (id) =>
            `<button class="ng-tok${S.used.has(id) ? ' ng-gone' : ''}" data-ng-tok="${id}">${m(texOf(id))}</button>`,
        )
        .join('');
      S.wire();
    };
    const put = (tok, gap) => {
      if (S.over || S.used.has(tok)) return;
      const gEl = qs(S.root, `[data-ng-drop="${gap}"]`);
      if (!gEl || gEl.classList.contains('ng-ok')) return;
      gEl.innerHTML = m(texOf(tok));
      gEl.dataset.ngHas = tok;
      S.unmark();
      if (tok !== gap) {
        gEl.classList.add('ng-wrong');
        miss(meaningMiss(c, R.x, R.y, tok));
        return;
      }
      gEl.classList.remove('ng-wrong');
      gEl.classList.add('ng-ok');
      S.used.add(tok);
      good();
      draw();
      if (S.used.has('x') && S.used.has('y'))
        S.finish(
          L.bravo ??
            `Oui : $${R.sign}$ se lit « à $${xT(c, R.x)}$, ${c.what} est à $${yT(c, R.y)}$ ». Chaque nombre garde son unité.`,
        );
    };
    tokens(ctx, S, put);
    draw();
    sign(L.cap ?? 'Une lecture, dans la situation', m(R.sign));
    chest(frText(R.y));
    S.root.dataset.ngX = String(R.x);
    S.root.dataset.ngY = String(R.y);
    if (!L.intro)
      say(`Sur le panneau : $${R.sign}$. Dis-le avec les mots de la situation : *chaque nombre avec son unité*.`);
    S.onKey = (k) => S.keys(k);
    S.solve = async () => {
      for (const id of ['x', 'y']) {
        if (!S.alive() || S.over) return;
        if (!S.used.has(id)) put(id, id);
        await ctx.wait(650);
      }
    };
  };

  return levelsOf(ctx, spec, done, { trace, image, antecedents, meaning }, (L) => {
    const c = curveFor(L);
    if (L.mode === 'trace') traceOf(c, L.ask);
    else if (L.mode === 'image') {
      if (!Number.isInteger(L.x) || L.x < 0 || L.x > c.xMax) throw new Error(`numberGallery: image: x = ${L.x}`);
    } else if (L.mode === 'antecedents') antecedentsOf(c, L.y);
    else meaningOf(c, L);
  });
}

// ═════════════════════════ « LE TICKET À L’ENVERS » — the reverse ═════════════════════════

function reverse(ctx, spec, done) {
  // —— pipe: the kiosk on top, the return pipe below with two slots; « Remonter », then the forward check ——
  const pipe = (_, S, L) => {
    const F = fnOf(L.fn);
    const { m, say, sign, chest, miss, wait } = ctx;
    const T = L.target;
    const Pp = pipeOf(F, T);
    const top = lineOf(ctx, { ops: F.ops, labels: F.labels, x0: 330, T: 214, pfx: 'k' });
    const back = lineOf(ctx, { ops: F.ops, x0: 330, T: 420, pfx: 'r', back: true, slots: ['first', 'last'] });
    const money = (v) => `${nTex(v)}${unitTex(F.unit)}`;
    add(
      S.root,
      top.html +
        back.html +
        `<div class="ng-side" style="left:1100px;top:250px">▶ la borne, dans le bon sens</div>
         <div class="ng-side ng-backside" style="left:1100px;top:456px">◀ le chemin du retour : à toi de le monter</div>
         <div class="ng-toks ng-row" data-ng-tray style="left:330px;top:566px"></div>
         <button class="ng-btn" data-ng-go style="left:1040px;top:574px" disabled>Remonter ▸</button>`,
    );
    const k = partsOf(S.root, top);
    const r = partsOf(S.root, back);
    setBulb(k.in, m('x'), false);
    setBulb(k.mid, m(F.firstExpr), false);
    setBulb(k.out, m(money(T)));
    setBulb(r.out, m(money(T)));
    S.slot = { first: null, last: null };
    const order = shuffle(Pp.toks);
    const draw = () => {
      qs(S.root, '[data-ng-tray]').innerHTML = order
        .map((t) => `<button class="ng-tok ng-optok" data-ng-tok="${t.id}">${m(opTex(t.op))}</button>`)
        .join('');
      S.wire();
      qs(S.root, '[data-ng-go]').disabled = !(S.slot.first && S.slot.last);
      S.root.dataset.ngFirst = S.slot.first ? opId(S.slot.first) : '';
      S.root.dataset.ngLast = S.slot.last ? opId(S.slot.last) : '';
    };
    const put = (tok, gap) => {
      if (S.over || S.busy) return;
      const t = Pp.toks.find((o) => o.id === tok);
      const g = qs(S.root, `[data-ng-drop="${gap}"]`);
      if (!t || !g) return;
      S.slot[gap] = t.op;
      g.innerHTML = m(opTex(t.op));
      g.dataset.ngHas = tok;
      g.classList.add('ng-filled');
      g.classList.remove('ng-pop');
      void g.offsetWidth;
      g.classList.add('ng-pop');
      // his old values stay on the bulbs, dimmed: they belong to the modules he had
      [r.mid, r.in, k.in, k.mid, k.out].forEach((b) => b.classList.contains('ng-lit') && b.classList.add('ng-stale'));
      S.unmark();
      ctx.tick();
      draw();
    };
    const go = async () => {
      if (S.over || S.busy || !S.slot.first || !S.slot.last) return;
      S.busy = true;
      const R = pipeRun(F, T, S.slot.last, S.slot.first);
      const slots = ['last', 'first'].map((s) => qs(S.root, `[data-ng-drop="${s}"]`));
      r.ball.innerHTML = m(nTex(T));
      // backwards: from the ticket, through HIS slot under the last module, then HIS slot under the first
      const okBack = await travel(
        ctx,
        S,
        r.ball,
        [
          { x: back.P.out + 43, el: r.out },
          { x: back.P.m1 + back.mw / 2, el: slots[0], carry: m(nTex(R.mid)) },
          { x: back.P.mid + 43, el: r.mid, show: m(nTex(R.mid)) },
          { x: back.P.m0 + back.mw / 2, el: slots[1], carry: m(nTex(R.r)) },
          { x: back.P.in + 43, el: r.in, show: m(nTex(R.r)) },
        ],
        back.T + 55,
      );
      if (!okBack) return;
      chest(frText(R.r));
      S.root.dataset.ngX = String(R.r);
      say(`En remontant, tu trouves $${nTex(R.r)}$. Vérifions : on le redonne à la borne, dans le bon sens…`);
      await wait(700);
      if (!S.alive()) return;
      const [a, b, c] = F.run(R.r);
      k.ball.innerHTML = m(nTex(a));
      const mods = [0, 1].map((i) => qs(S.root, `[data-ng-mod="k${i}"]`));
      if (!(await travel(ctx, S, k.ball, forward(top, k, mods, [m(nTex(a)), m(nTex(b)), m(money(c))]), top.T + 55)))
        return;
      S.busy = false;
      S.root.dataset.ngY = String(c);
      if (R.right) {
        k.out.classList.add('ng-okglow');
        sign('L’équation, défaite pas à pas', m(F.steps(T)));
        S.finish(
          L.bravo ??
            `$${F.call(R.r)} = ${nTex(T)}$ : c’est vérifié. Tu as défait d’abord $${opTex(F.ops[1])}$, la *dernière* étape, puis $${opTex(F.ops[0])}$.`,
          3400,
        );
        return;
      }
      k.out.classList.remove('ng-shake');
      void k.out.offsetWidth;
      k.out.classList.add('ng-shake');
      sign('La vérification', m(`${F.calc(R.r)} \\neq ${nTex(T)}`));
      miss(pipeMiss(F, T, R.r));
    };
    tokens(ctx, S, put);
    qs(S.root, '[data-ng-go]').onclick = go;
    draw();
    sign(L.cap ?? 'Combien entrait-il ?', m(F.equation(T)));
    chest('x');
    if (!L.intro)
      say(
        `Le ticket affiche $${money(T)}$. Qu’est-ce qui est entré ? Fais tourner la borne *à l’envers* : glisse sur le chemin du retour ce qui *défait* chaque module, puis « Remonter ».`,
      );
    S.onKey = (key) => (S.keys(key) ? null : key === 'enter' ? go() : null);
    S.solve = async () => {
      for (const s of ['last', 'first']) {
        if (!S.alive() || S.over) return;
        if (!S.slot[s] || opId(S.slot[s]) !== Pp.slots[s]) put(Pp.slots[s], s);
        await wait(500);
      }
      if (S.alive()) go();
    };
  };

  // —— product: two branches, a × module; every x that makes the product 0 ——
  const product = (_, S, L) => {
    const P = productOf(L);
    const { m, say, sign, chest, miss, good, tick, wait } = ctx;
    S.x = clamp(L.start ?? 0, P.min, P.max);
    S.noted = [];
    add(
      S.root,
      `<svg class="ng-wall" width="1366" height="768" viewBox="0 0 1366 768">
         <path class="ng-pipeline" d="M466 400H496V262H520M496 400V472H520"/>
         <path class="ng-pipeline" data-ng-pa d="M846 262H874V364H900"/><path class="ng-pipeline" data-ng-pb d="M846 472H874V364"/>
         <path class="ng-pipeline" data-ng-px d="M996 364H1030"/></svg>
       <div class="ng-plate ng-stepper" style="left:300px;top:322px;width:166px"><h4>${m('x')}, ce qui entre</h4>
         <div class="ng-steprow"><button class="ng-btn ng-quiet" data-ng-step="-">${m('-')}</button><b data-ng-val></b><button class="ng-btn ng-quiet" data-ng-step="+">${m('+')}</button></div></div>
       <div class="ng-mod" data-ng-mod="a" style="left:520px;top:214px;width:210px;height:96px">${m(P.factorTex[0])}</div>
       <div class="ng-mod" data-ng-mod="b" style="left:520px;top:424px;width:210px;height:96px">${m(P.factorTex[1])}</div>
       <div class="ng-bulb" data-ng-bulb="a" style="left:760px;top:230px"></div>
       <div class="ng-bulb" data-ng-bulb="b" style="left:760px;top:440px"></div>
       <div class="ng-mod ng-times" data-ng-mod="x" style="left:900px;top:316px;width:96px;height:96px">${m('\\times')}</div>
       <div class="ng-bulb ng-exit" data-ng-bulb="out" style="left:1030px;top:332px"></div>
       <div class="ng-plate ng-found" style="left:1150px;top:180px;width:170px"><h4>Antécédents de ${m('0')}</h4><div data-ng-found></div></div>
       <button class="ng-btn" data-ng-go style="left:960px;top:470px">Noter cet antécédent ▸</button>`,
    );
    const B = (id) => qs(S.root, `[data-ng-bulb="${id}"]`);
    const draw = () => {
      const [u, v, p] = P.at(S.x);
      qs(S.root, '[data-ng-val]').innerHTML = m(nTex(S.x));
      setBulb(B('a'), m(nTex(u)));
      setBulb(B('b'), m(nTex(v)));
      setBulb(B('out'), m(nTex(p)));
      B('a').classList.toggle('ng-zero', eq(u, 0));
      B('b').classList.toggle('ng-zero', eq(v, 0));
      qs(S.root, '[data-ng-mod="x"]').classList.toggle('ng-stopped', eq(p, 0));
      qs(S.root, '[data-ng-pa]').classList.toggle('ng-dead', eq(v, 0));
      qs(S.root, '[data-ng-pb]').classList.toggle('ng-dead', eq(u, 0));
      qs(S.root, '[data-ng-found]').innerHTML = S.noted.length
        ? S.noted.map((x) => `<div class="ng-chip">${m(`x = ${nTex(x)}`)}</div>`).join('')
        : '<p class="ng-note">aucun pour l’instant</p>';
      S.root.dataset.ngX = String(S.x);
      S.root.dataset.ngY = String(p);
      S.root.dataset.ngFound = S.noted.join(',');
      chest(frText(p));
      sign(L.cap ?? 'Les antécédents de 0', m(`${P.name}(x) = ${P.tex} \\qquad ${P.name}(${nTex(S.x)}) = ${nTex(p)}`));
    };
    const turn = (d) => {
      if (S.over) return;
      S.x = r6(clamp(S.x + d * P.step, P.min, P.max));
      tick();
      draw();
    };
    const note = () => {
      if (S.over) return;
      const p = P.at(S.x)[2];
      if (!eq(p, 0)) return miss(productMiss(P, S.x));
      if (S.noted.some((x) => eq(x, S.x))) return say(`$x = ${nTex(S.x)}$ est déjà noté. Y a-t-il un autre nombre ?`);
      S.noted.push(S.x);
      good();
      draw();
      if (S.noted.length === P.zeros.length) {
        sign(
          L.cap ?? 'Les antécédents de 0',
          m(P.zeros.map((z) => `${P.name}(${nTex(z)}) = 0`).join(' \\quad\\text{et}\\quad ')),
        );
        S.finish(
          L.bravo ??
            `Deux antécédents de $0$ : $${nTex(P.zeros[0])}$ et $${nTex(P.zeros[1])}$. Un produit est nul dès qu’*un de ses facteurs* est nul.`,
          3200,
        );
      } else say(`Noté. Le produit est nul… y a-t-il un *autre* nombre qui l’annule ?`);
    };
    on(S, '[data-ng-step]', (b) => turn(b.dataset.ngStep === '+' ? 1 : -1));
    on(S, '[data-ng-go]', note);
    draw();
    if (!L.intro)
      say(
        `Deux calculs en parallèle, puis on multiplie. Règle $x$ (*+* *−* ou ↑ ↓) : quand la sortie affiche $0$, note ton nombre. Il en faut *tous*.`,
      );
    S.onKey = (k) => (k === 'up' ? turn(1) : k === 'down' ? turn(-1) : k === 'enter' ? note() : null);
    S.solve = async () => {
      for (const z of P.zeros) {
        if (S.noted.some((x) => eq(x, z))) continue;
        while (S.alive() && !S.over && !eq(S.x, z)) {
          turn(Math.sign(z - S.x));
          await wait(130);
        }
        if (!S.alive()) return;
        note();
        await wait(700);
      }
    };
  };

  // —— check: a reading on a graph, checked by the kiosk: exact or only approached? ——
  const check = (_, S, L) => {
    const F = fnOf(L.fn);
    const { m, say, sign, chest, miss, wait } = ctx;
    const T = L.target;
    const C = checkOf(F, T, L.read);
    const money = (v) => `${nTex(v)}${unitTex(F.unit)}`;
    // the small graph of fn, with the level line at the target and the reading
    const xMax = L.xMax ?? Math.max(2, Math.ceil(C.x * 1.6));
    const y0 = Math.min(0, F.f(0));
    const y1 = F.f(xMax);
    const g = { ox: 372, oy: 440, W: 300, H: 210 };
    const PX = (x) => g.ox + (x * g.W) / xMax;
    const PY = (y) => g.oy - ((y - y0) * g.H) / (y1 - y0);
    const xs = Array.from({ length: xMax + 1 }, (_, i) => i);
    const line = lineOf(ctx, { ops: F.ops, labels: F.labels, x0: 718, T: 214, mw: 110, gap: 26, pfx: 'c' });
    add(
      S.root,
      `<div class="ng-plate" style="left:306px;top:178px;width:390px;height:342px"><h4>Sur le graphique</h4></div>
       <svg class="ng-wall" width="1366" height="768" viewBox="0 0 1366 768">
         ${xs.map((i) => `<path class="ng-grid" d="M${PX(i)} ${g.oy}V${g.oy - g.H}"/>`).join('')}
         <path class="ng-axis" d="M${g.ox} ${g.oy}H${g.ox + g.W + 12}M${g.ox} ${g.oy}V${g.oy - g.H - 10}"/>
         <path class="ng-curve ng-shown" d="M${PX(0)} ${PY(F.f(0))}L${PX(xMax)} ${PY(y1)}" pathLength="1"/>
         <path class="ng-level ng-on" d="M${g.ox} ${PY(T)}H${g.ox + g.W}"/>
         <path class="ng-guide" d="M${PX(L.read)} ${PY(T)}V${g.oy}"/></svg>
       ${xs.map((i) => `<div class="ng-tk ng-tkx" style="left:${PX(i) - 20}px;top:${g.oy + 4}px">${m(nTex(i))}</div>`).join('')}
       <div class="ng-tk ng-tky" style="left:${g.ox - 62}px;top:${PY(T) - 11}px">${m(nTex(T))}</div>
       <p class="ng-note ng-abs" style="left:322px;top:466px">${ctx.tex(`On lit environ $x \\approx ${nTex(L.read)}$. Glisse-le dans la borne :`)}</p>
       <button class="ng-tok" data-ng-tok="read" style="left:330px;top:540px">${m(nTex(L.read))}</button>
       ${line.html}
       <div class="ng-ticket ng-want ng-small" style="left:1160px;top:352px">${m(money(T))}<i class="ng-stamp">on veut</i></div>
       <div class="ng-verdicts" data-ng-verdicts style="left:718px;top:460px"></div>`,
    );
    const el = partsOf(S.root, line);
    const inBulb = el.in;
    inBulb.dataset.ngDrop = 'in';
    inBulb.classList.add('ng-target');
    setBulb(inBulb, m('x'), false);
    S.ran = false;
    S.vsel = null;
    const vs = shuffle(['exact', 'approx']);
    const label = { exact: 'C’est exactement l’antécédent', approx: 'Ce n’est qu’une valeur approchée' };
    qs(S.root, '[data-ng-verdicts]').innerHTML = vs
      .map((v) => `<button class="ng-btn ng-quiet ng-verdict" data-ng-verdict="${v}" disabled>${label[v]}</button>`)
      .join('');
    const verdict = (v) => {
      if (S.over || S.busy) return;
      if (!S.ran) return say('Fais d’abord passer la lecture dans la borne : glisse-la sur l’entrée.');
      const b = qs(S.root, `[data-ng-verdict="${v}"]`);
      qa(S.root, '[data-ng-verdict]').forEach((x) => x.classList.toggle('ng-sel', x === b));
      S.root.dataset.ngSel = v;
      if (v !== (C.exact ? 'exact' : 'approx')) {
        b.classList.add('ng-refused');
        return miss(checkMiss(F, T, L.read, v));
      }
      S.finish(
        L.bravo ??
          (C.exact
            ? `Oui : $${F.call(L.read)} = ${nTex(T)}$ exactement : $${nTex(L.read)}$ est bien l’antécédent.`
            : `Oui : $${F.call(L.read)} = ${nTex(C.out)}$, pas $${nTex(T)}$ : la lecture n’est qu’une *valeur approchée*. La valeur exacte se trouve par le calcul.`),
        3000,
      );
    };
    const put = async (tok, gap) => {
      if (S.over || S.busy || S.ran || tok !== 'read' || gap !== 'in') return;
      S.busy = true;
      S.unmark();
      qs(S.root, '[data-ng-tok="read"]').classList.add('ng-gone');
      const mods = [0, 1].map((i) => qs(S.root, `[data-ng-mod="c${i}"]`));
      const [a, b, c] = F.run(L.read);
      el.ball.innerHTML = m(nTex(a));
      if (!(await travel(ctx, S, el.ball, forward(line, el, mods, [m(nTex(a)), m(nTex(b)), m(money(c))]), line.T + 55)))
        return;
      S.busy = false;
      S.ran = true;
      S.root.dataset.ngY = String(c);
      chest(frText(c));
      sign('La vérification', m(F.calc(L.read)));
      qa(S.root, '[data-ng-verdict]').forEach((x) => (x.disabled = false));
      say(
        `La borne affiche $${money(c)}$. Alors : *exactement* l’antécédent de $${money(T)}$, ou seulement une *valeur approchée* ?`,
      );
    };
    tokens(ctx, S, put);
    S.wire();
    on(S, '[data-ng-verdict]', (b) => verdict(b.dataset.ngVerdict));
    sign(L.cap ?? 'Lire, puis vérifier', m(`${F.name}(x) = ${nTex(T)} \\qquad x \\approx ${nTex(L.read)}`));
    S.root.dataset.ngX = String(L.read);
    chest(frText(L.read));
    if (!L.intro)
      say(
        `La courbe de $${F.maps}$ croise la ligne $${nTex(T)}$ vers $${nTex(L.read)}$. Une lecture n’est pas toujours exacte : *vérifie-la avec la borne*.`,
      );
    S.onKey = (k) => {
      if (!S.ran) return k === 'enter' ? put('read', 'in') : null;
      if (k === 'up' || k === 'down' || k === 'left' || k === 'right') {
        S.vsel = vs[(vs.indexOf(S.vsel) + 1) % 2];
        qa(S.root, '[data-ng-verdict]').forEach((x) => x.classList.toggle('ng-ksel', x.dataset.ngVerdict === S.vsel));
      } else if (k === 'enter' && S.vsel) verdict(S.vsel);
      return null;
    };
    S.solve = async () => {
      if (!S.ran) await put('read', 'in');
      await wait(500);
      if (S.alive()) verdict(C.exact ? 'exact' : 'approx');
    };
  };

  return levelsOf(ctx, spec, done, { pipe, product, check }, (L) => {
    if (L.mode === 'pipe') pipeOf(fnOf(L.fn), L.target);
    else if (L.mode === 'product') productOf(L);
    else checkOf(fnOf(L.fn), L.target, L.read);
  });
}

export const MACHINES = { kiosk, battery, reverse };
