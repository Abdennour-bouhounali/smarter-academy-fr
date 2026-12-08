/**
 * THE SCENE KIND `mystery` — ITS DRAWING AND ITS PLAY (rules: `mystery.js`). The bowling's ball return is a machine
 * nobody sees inside. What his hand does here, and nowhere else in the lesson:
 *   1. he takes a BALL of the rack (its number of parties) and rolls it into the machine: it comes out with its price,
 *      the lane's screen keeps the line (one launch of the battery each);
 *   2. he BUILDS his machine on the line under it (the lab's cards: a module dragged from the tray, its number typed
 *      or stepped, two cards swapped by a drag — the order counts);
 *   3. « Tester ma machine »: test balls he never rolled go through BOTH machines; the lamp says « pareil » or
 *      « différent ». A ball that differs shows HIS price only — the hidden machine's stays in its capsule.
 * All pareil → the machine opens. Coordinates: the scene's own 1080 × 478, the ground at y 410.
 */
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import MathText from '../../../components/MathText';
import { exprTex, moneyTex } from '../../../lessonlab/workbench/machineAtelier';
import { frTex } from '../../numberGallery/rules';
import { ZeroRider } from '../parts';
import ShopBack from '../flow/Shops';
import { chosen, found, hisPath, needOf, SLOT_KINDS, SLOT_N, testRun, typeN } from './mystery';

const Tex = ({ children }) => <MathText>{`$${children}$`}</MathText>;
const FACE = { times: '\\times', plus: '+', minus: '-' };
const GROUND = 410;
const TOP = 206; // the hidden machine's rail
const BOT = 340; // his machine's rail
const HOUSE = { l: 400, r: 660 };
const CARDS = [455, 605];
const RAIL = { in: 300, out: 760 };
const COLORS = ['#e0763a', '#3b6fd4', '#2fae6b', '#b455c9', '#19a3a8', '#d9485f'];
const NB = '\u00a0';

export default function MysteryScene({ spec, ctx, bridge }) {
  const [, setTick] = useState(0);
  const bump = () => setTick((t) => (t + 1) % 1e9);
  const mach = spec.machine;
  const uX = (n) => (Math.abs(n) < 2 ? (mach.unitX1 ?? mach.unitX) : mach.unitX);
  const money = mach.unitY === '€';
  const val = (v) => (money ? moneyTex(v) : frTex(v));
  const R = useRef(null);
  if (!R.current)
    R.current = {
      g: -1,
      goal: null,
      slots: [null, null],
      probes: [], // [{ x, y, n }] in the order he rolled them
      sel: 0, // the ball chosen by the keys
      picked: [], // the test balls HE chose
      tsel: 0, // the test ball under the keys
      handle: 0,
      running: false,
      done: false,
      open: false,
      miss: 0,
      moving: [], // the balls on the rails: { id, lane, x, tex, shut }
      lamp: null, // null | 'same' | 'diff'
      trace: [], // his cards' strips in the last roll
      drag: null,
      dead: false,
    };
  const M = R.current;
  const root = useRef(null);
  const outer = useRef(null);
  const [sw, setSw] = useState(1080);
  useLayoutEffect(() => {
    const el = outer.current;
    const fit = () => setSw(Math.max(1080, el.clientWidth || 1080));
    fit();
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(fit) : null;
    ro?.observe(el);
    return () => ro?.disconnect();
  }, []);
  const ox = Math.round((sw - 1080) / 2);

  const G = () => M.goal;
  const handles = () =>
    ['ball', 'k0', 'n0', 'k1', 'n1', 'test'].filter((h) =>
      h === 'ball' ? true : h === 'test' ? M.slots.some(Boolean) : M.slots[Number(h[1])],
    );
  const focus = () => handles()[M.handle] ?? 'ball';
  const hisTex = () => exprTex(M.slots.filter(Boolean).map((s, i) => ({ id: `s${i}`, k: s.k, n: s.n })));
  const tween = (ms, step) =>
    new Promise((res) => {
      if (!ctx.motion) {
        step(1);
        res();
        return;
      }
      let t = 0;
      const off = ctx.frame((dt) => {
        t += dt * 1000;
        const k = Math.min(1, t / ms);
        step(k);
        bump();
        if (k >= 1) {
          off();
          res();
        }
      });
    });

  function refresh() {
    if (M.done) return bump();
    const f = focus();
    if (!M.running) {
      if (M.slots.some(Boolean)) ctx.formula(`ta machine${NB}: $x \\longmapsto ${hisTex()}$ ?`);
      else if (M.probes.length) {
        const p = M.probes.at(-1);
        ctx.formula(`$${frTex(p.x)}$ ${uX(p.x)} $\\longrightarrow ${val(p.y)}$ ${mach.unitY}`);
      } else ctx.formula(`$x$ ${mach.unitX} $\\longrightarrow$ ? ${mach.unitY}`);
    }
    const ball = G().balls[M.sel];
    ctx.lever.set(
      f === 'ball' || !M.slots.some(Boolean)
        ? { ready: !M.running, label: 'Envoyer', onPull: () => probe(ball) }
        : { ready: !M.running && M.picked.length > 0, label: 'Tester', onPull: test },
    );
    return bump();
  }
  function enter(g) {
    M.g = g;
    M.goal = spec.goals[g];
    M.slots = [null, null];
    M.probes = [];
    M.picked = [];
    M.tsel = 0;
    M.open = false;
    M.lamp = null;
    M.trace = [];
    M.handle = 0;
    ctx.battery.set(M.goal.battery);
    if (M.goal.intro) ctx.say(M.goal.intro);
    refresh();
  }

  /** A ball of the rack rolled into the hidden machine: it comes out with its price; the screen keeps the line. */
  async function probe(x) {
    if (M.running || M.done) return;
    M.running = true;
    M.lamp = null;
    M.trace = [];
    refresh();
    await ctx.battery.spend();
    const y = mach.f(x);
    const b = { id: Math.random(), lane: 'top', x: RAIL.in, tex: frTex(x), color: COLORS[G().balls.indexOf(x) % 6] };
    M.moving = [b];
    ctx.sound('dice');
    await tween(1500, (k) => {
      b.x = RAIL.in + (RAIL.out - RAIL.in) * k;
      if (b.x > HOUSE.r - 10) b.tex = val(y);
    });
    if (M.dead) return;
    ctx.sound('pencil');
    const old = M.probes.find((p) => p.x === x);
    if (old) old.n += 1;
    else M.probes.push({ x, y, n: 1 });
    ctx.record({ name: mach.name, x, y });
    ctx.say(
      old
        ? `La même boule, le même prix${NB}: $${frTex(x)}$ ${uX(x)}, toujours $${val(y)}$${NB}${mach.unitY}.`
        : M.probes.length === 1
          ? `$${frTex(x)}$ ${uX(x)} entre, $${val(y)}$${NB}${mach.unitY} sort. Envoie d’autres boules, puis construis *ta machine* en dessous.`
          : `$${frTex(x)}$ ${uX(x)} $\\longrightarrow$ $${val(y)}$${NB}${mach.unitY}. Quelles opérations font tous ces prix${NB}?`,
    );
    await ctx.wait(ctx.motion ? 700 : 80);
    M.moving = [];
    M.running = false;
    refresh();
  }

  /** The test balls through BOTH machines: the lamp's verdict, his price only when a ball differs. */
  async function test() {
    if (M.running || M.done || !M.slots.some(Boolean) || !M.picked.length) return;
    const balls = chosen(G().tests, M.picked);
    M.running = true;
    M.lamp = null;
    refresh();
    await ctx.battery.spend();
    ctx.say('Tes boules d’essai roulent dans les deux machines. Regarde la lampe.');
    ctx.formula(`ta machine${NB}: $x \\longmapsto ${hisTex()}$`);
    const slots = M.slots.map((s) => (s ? { ...s } : null));
    const run = testRun(mach.f, slots, balls);
    for (const r of run) {
      const path = hisPath(slots, r.x);
      const top = { id: Math.random(), lane: 'top', x: RAIL.in, tex: frTex(r.x), color: '#52608a' };
      const bot = { id: Math.random(), lane: 'bot', x: RAIL.in, tex: frTex(r.x), color: '#52608a' };
      M.moving = [top, bot];
      M.lamp = null;
      M.trace = [];
      ctx.sound('dice');
      await tween(1700, (k) => {
        const x = RAIL.in + (RAIL.out - RAIL.in) * k;
        top.x = x;
        bot.x = x;
        if (x > HOUSE.r - 10) {
          top.shut = true;
          top.tex = '?';
        }
        CARDS.forEach((cx, i) => {
          if (x > cx + 50 && M.trace[i] == null) {
            M.trace[i] = path[i + 1];
            bot.tex = i === 1 ? val(path[2]) : frTex(path[1]);
            ctx.sound('pair', Math.round(Math.abs(path[i + 1])) % 15);
          }
        });
      });
      if (M.dead) return;
      M.lamp = r.same ? 'same' : 'diff';
      if (r.same) {
        top.shut = false;
        top.tex = val(r.his);
      }
      ctx.sound(r.same ? 'fit' : 'rest');
      bump();
      await ctx.wait(ctx.motion ? (r.same ? 800 : 1500) : 80);
      if (M.dead) return;
    }
    const last = run.at(-1);
    if (last.same && balls.length < needOf(G())) {
      // every ball he chose agrees, but too few to be sure: no miss, the machine stays shut
      const more = needOf(G()) - balls.length;
      ctx.say(
        `${balls.length === 1 ? 'Ta boule sort pareil' : 'Tes boules sortent pareil'}. Mais une autre machine peut tomber juste sur ${
          balls.length === 1 ? 'une boule' : 'ces boules'
        }${NB}: ajoute ${more === 1 ? 'une boule' : `$${more}$ boules`} d’essai pour être sûr.`,
      );
      M.moving = [];
      M.running = false;
      return refresh();
    }
    if (!last.same || !found(mach.f, slots, [...G().balls, ...G().tests])) {
      M.miss += 1;
      ctx.say(
        `Pour $${frTex(last.x)}$ ${uX(last.x)}, ta machine donne $${val(last.his)}$${NB}${mach.unitY}${NB}: la machine du bowling donne un autre prix. Relis l’écran de la piste, change ta machine.`,
      );
      M.moving = [];
      M.running = false;
      return refresh();
    }
    M.open = true;
    M.moving = [];
    ctx.sound('open');
    ctx.formula(`$${mach.name}(x) = ${hisTex()}$`);
    ctx.say(
      `Toutes tes boules d’essai sortent pareil${NB}: ta machine fait comme celle du bowling. Elle s’ouvre${NB}!`,
      'happy',
    );
    ctx.onServed({ gem: true });
    bump();
    await ctx.wait(ctx.motion ? 1800 : 100);
    if (M.dead) return undefined;
    M.running = false;
    if (M.g + 1 < spec.goals.length) return enter(M.g + 1);
    M.done = true;
    ctx.lever.set({ ready: false, label: 'Tester', onPull: test });
    bump();
    return ctx.onDone({ miss: M.miss });
  }

  // —— his machine's slots ——
  const setSlot = (i, slot, quiet = false) => {
    if (M.running || M.done) return;
    M.slots = M.slots.map((s, j) => (j === i ? slot : s));
    M.lamp = null;
    M.trace = [];
    if (!quiet) ctx.sound('click', (slot?.n ?? 0) % 15);
    M.handle = Math.min(M.handle, handles().length - 1);
    refresh();
  };
  const focusOn = (h) => {
    const i = handles().indexOf(h);
    if (i >= 0) M.handle = i;
    refresh();
  };
  /** A test ball taken from the tray, or put back. */
  function togglePick(x) {
    if (M.running || M.done) return false;
    M.picked = M.picked.includes(x) ? M.picked.filter((v) => v !== x) : [...M.picked, x];
    M.tsel = Math.max(0, G().tests.indexOf(x));
    M.lamp = null;
    focusOn('test');
    ctx.sound(M.picked.includes(x) ? 'fit' : 'undo');
    refresh();
    return true;
  }
  const clampN = (n) => Math.max(SLOT_N[0], Math.min(SLOT_N[1], n));

  function onKey(key, { shift = false, digit } = {}) {
    if (M.running || M.done) return false;
    const H = handles();
    const f = focus();
    if (key === 'left' || key === 'right') {
      M.handle = (M.handle + (key === 'right' ? 1 : H.length - 1)) % H.length;
      ctx.sound('tick');
      refresh();
      return true;
    }
    const d = key === 'up' ? 1 : key === 'down' ? -1 : 0;
    if (f === 'ball') {
      if (!d) return false;
      const n = G().balls.length;
      M.sel = (M.sel + d + n) % n;
      ctx.sound('tick');
      refresh();
      return true;
    }
    if (f === 'test') {
      // ↑ ↓ walk the tray; a digit takes (or puts back) the test ball that carries it; ⌫ empties the lane
      const tests = G().tests;
      if (key === 'digit' && tests.includes(digit)) return togglePick(digit);
      if (d) M.tsel = (M.tsel + d + tests.length) % tests.length;
      else if (key === 'back') M.picked = [];
      else return false;
      ctx.sound('tick');
      refresh();
      return true;
    }
    const i = Number(f[1]);
    const s = M.slots[i];
    if (f[0] === 'k' && d) {
      setSlot(i, { ...s, k: SLOT_KINDS[(SLOT_KINDS.indexOf(s.k) + d + 3) % 3] });
      return true;
    }
    if (f[0] === 'n') {
      if (d) setSlot(i, { ...s, n: clampN(s.n + d * (shift ? 5 : 1)) });
      else if (key === 'digit') setSlot(i, { ...s, n: typeN(M.typed === f ? s.n : null, digit) });
      else if (key === 'back') setSlot(i, { ...s, n: clampN(Math.floor(s.n / 10)) });
      else return false;
      M.typed = key === 'digit' ? f : null;
      return true;
    }
    return false;
  }
  /** « Démo ▸ »: a ball rolled if none was, the machine built, the test pulled. */
  async function solve() {
    if (M.running || M.done) return;
    if (!M.probes.length) await probe(G().balls[1] ?? G().balls[0]);
    mach.mods.forEach((m, i) => setSlot(i, { k: m.k, n: m.n }, true));
    M.picked = G().tests.slice(0, needOf(G()));
    await test();
  }

  useEffect(() => {
    bridge.solve = solve;
    bridge.onKey = onKey;
    bridge.state = () => ({
      goal: M.g,
      kind: G()?.kind ?? null,
      running: M.running,
      settled: !M.running,
      done: M.done,
      open: M.open,
      probes: M.probes.map((p) => [p.x, p.y]),
      slots: M.slots.map((s) => (s ? `${s.k}:${s.n}` : null)),
      lamp: M.lamp,
      picked: chosen(G()?.tests ?? [], M.picked),
      need: G() ? needOf(G()) : 0,
      miss: M.miss,
      handle: focus(),
    });
    ctx.machine?.(mach.name, mach.mods, { unitX: mach.unitX, unitY: mach.unitY });
    enter(0);
    return () => {
      M.dead = true;
    };
    // the scene lives as long as its place
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // —— the pointer ——
  const toScene = (e) => {
    const r = root.current.getBoundingClientRect();
    const k = r.width / 1080;
    return { x: (e.clientX - r.left) / k, y: (e.clientY - r.top) / k };
  };
  const follow = (e, start, up) => {
    e.preventDefault();
    M.drag = { ...start, ...toScene(e), moved: false };
    const p0 = toScene(e);
    bump();
    const mv = (ev) => {
      const q = toScene(ev);
      if (Math.hypot(q.x - p0.x, q.y - p0.y) > 6) M.drag.moved = true;
      M.drag = { ...M.drag, ...q };
      bump();
    };
    const end = (ev) => {
      window.removeEventListener('pointermove', mv);
      window.removeEventListener('pointerup', end);
      window.removeEventListener('pointercancel', end);
      const dr = M.drag;
      M.drag = null;
      up(toScene(ev), dr.moved);
      bump();
    };
    window.addEventListener('pointermove', mv);
    window.addEventListener('pointerup', end);
    window.addEventListener('pointercancel', end);
  };
  const inMouth = (q) => q.x > 232 && q.x < HOUSE.r + 20 && q.y > 120 && q.y < 270;
  const slotAt = (q) => (q.y > 280 && q.y < 400 ? CARDS.findIndex((cx) => Math.abs(q.x - cx) < 74) : -1);
  const grabBall = (e, x, i) => {
    if (M.running || M.done) return;
    M.sel = i;
    M.handle = 0;
    ctx.sound('hop', i);
    follow(e, { ball: x, color: COLORS[i % 6] }, (q, moved) => {
      // carried into the machine's mouth — or simply tapped: it rolls in
      if (!moved || inMouth(q)) probe(x);
      else {
        ctx.sound('undo');
        refresh();
      }
    });
  };
  const grabChip = (e, k) => {
    if (M.running || M.done) return;
    follow(e, { chip: k, n: null }, (q) => {
      const i = slotAt(q);
      if (i >= 0) {
        setSlot(i, { k, n: M.slots[i]?.n ?? 2 }, true);
        ctx.sound('fit');
        focusOn(`n${i}`);
      }
    });
  };
  const grabCard = (e, i) => {
    const s = M.slots[i];
    if (!s || M.running || M.done || e.target.closest('button, output')) return;
    follow(e, { chip: s.k, n: s.n, from: i }, (q, moved) => {
      if (!moved) return focusOn(`k${i}`);
      const j = slotAt(q);
      if (j >= 0 && j !== i) {
        const other = M.slots[j];
        M.slots = M.slots.map((v, n) => (n === j ? s : n === i ? other : v));
        M.lamp = null;
        M.trace = [];
        ctx.sound('swap');
      } else if (j < 0) {
        setSlot(i, null, true);
        ctx.sound('erase');
      }
      return refresh();
    });
  };

  const f = focus();
  const goal = G();
  const lit = M.drag?.ball != null;
  return (
    <div className={`fl-root my-root${M.running ? ' is-running' : ''}`} ref={outer} data-my-open={M.open ? 1 : 0}>
      <div className="fl-inner" ref={root} style={{ left: ox }}>
        <svg className="fl-svg" viewBox="0 0 1080 478" aria-hidden="true">
          <ShopBack decor="bowling" ox={ox} sw={sw} />
          <rect x={-ox} y={GROUND} width={sw} height={478 - GROUND} className="fl-floor" />
          <path d={`M${-ox} ${GROUND}H${sw - ox}`} className="fl-groundline" />
          {/* the two rails: the bowling's machine above, his below */}
          <path d={`M${RAIL.in - 40} ${TOP + 26}H${RAIL.out + 30}`} className="my-rail" />
          <path d={`M${RAIL.in - 40} ${BOT + 26}H${RAIL.out + 30}`} className="my-rail" />
          {M.moving
            .filter((b) => b.lane === 'top')
            .map((b) => (
              <g key={b.id} transform={`translate(${b.x} ${TOP})`} className={`my-ball${b.shut ? ' is-shut' : ''}`}>
                <circle r="25" fill={b.shut ? undefined : b.color} />
              </g>
            ))}
          {/* the hidden machine's housing (it covers the ball inside); open: its window shows the modules */}
          <rect
            x={HOUSE.l}
            y="150"
            width={HOUSE.r - HOUSE.l}
            height="112"
            rx="16"
            className={`my-house${lit ? ' is-target' : ''}${M.open ? ' is-open' : ''}`}
          />
          <path d={`M${HOUSE.l} 180q-22 0 -22 26t22 26`} className="my-mouth" />
          <path d={`M${HOUSE.r} 180q22 0 22 26t-22 26`} className="my-mouth" />
          <ZeroRider post flip x={1036} y={GROUND} />
        </svg>

        {goal ? (
          <>
            <div className={`my-house__face${M.open ? ' is-open' : ''}`} data-my-house>
              <small>LA MACHINE DU BOWLING</small>
              {M.open ? (
                <b data-my-reveal>
                  <Tex>{`${mach.name}(x) = ${hisTex()}`}</Tex>
                </b>
              ) : (
                <b className="my-q">?</b>
              )}
            </div>
            {/* the balls on the rails carry their number (the top one comes out as a price, or shut in its capsule) */}
            {M.moving.map((b) => (
              <span
                key={b.id}
                className={`my-num${b.shut ? ' is-shut' : ''}${
                  b.lane === 'top' && b.x > HOUSE.l - 6 && b.x < HOUSE.r + 6 ? ' is-in' : ''
                }`}
                style={{
                  left: b.x,
                  top: b.lane === 'top' ? TOP : BOT,
                  background: b.lane === 'bot' ? b.color : undefined,
                }}
                data-my-roll={b.lane}
              >
                {b.tex === '?' ? '?' : <Tex>{b.tex}</Tex>}
              </span>
            ))}
            {/* the lamp between the two ways out */}
            <div className={`my-lamp${M.lamp ? ` is-${M.lamp}` : ''}`} data-my-lamp={M.lamp ?? ''}>
              {M.lamp === 'same' ? '= pareil' : M.lamp === 'diff' ? '≠ différent' : 'lampe'}
            </div>

            {/* the test balls: HE chooses which ones roll through both machines */}
            {M.slots.some(Boolean) ? (
              <div className="my-tests" data-my-tests>
                <small>BOULES D’ESSAI</small>
                <div>
                  {goal.tests.map((x, i) => (
                    <button
                      type="button"
                      key={x}
                      className={`my-pick my-pick--test${M.picked.includes(x) ? ' is-picked' : ''}${
                        f === 'test' && M.tsel === i ? ' is-focus' : ''
                      }`}
                      onClick={() => togglePick(x)}
                      disabled={M.running || M.done}
                      aria-pressed={M.picked.includes(x)}
                      aria-label={`Boule d’essai ${x}`}
                      data-my-test={x}
                    >
                      <Tex>{frTex(x)}</Tex>
                    </button>
                  ))}
                </div>
                <em>choisis-en au moins {needOf(goal)}, puis Tester</em>
              </div>
            ) : null}

            {/* the rack: the balls he rolls in */}
            <div className="my-rack" data-my-rack>
              <small>
                LES BOULES <i>({mach.unitX})</i>
              </small>
              <div>
                {goal.balls.map((x, i) => (
                  <button
                    type="button"
                    key={x}
                    className={`my-pick${f === 'ball' && M.sel === i ? ' is-focus' : ''}${
                      M.probes.some((p) => p.x === x) ? ' is-used' : ''
                    }`}
                    style={{ '--c': COLORS[i % 6] }}
                    onPointerDown={(e) => grabBall(e, x, i)}
                    disabled={M.running || M.done}
                    aria-label={`Boule ${x}`}
                    data-lab-drag
                    data-my-ball={x}
                  >
                    <Tex>{frTex(x)}</Tex>
                  </button>
                ))}
              </div>
              <em>glisse une boule dans la machine</em>
            </div>

            {/* his machine: the lab's line — entre, two cards, sort */}
            <div className="my-his" data-my-his>
              <small>TA MACHINE</small>
            </div>
            <span className="my-end" style={{ left: RAIL.in, top: BOT }}>
              entre
            </span>
            <span className="my-end is-out" style={{ left: RAIL.out, top: BOT }}>
              sort
            </span>
            {CARDS.map((cx, i) => {
              const s = M.slots[i];
              return (
                <div
                  key={cx}
                  className={`my-card${s ? ` my-card--${s.k}` : ' is-empty'}${M.drag?.chip ? ' is-target' : ''}`}
                  style={{ left: cx }}
                  onPointerDown={(e) => grabCard(e, i)}
                  data-my-slot={i}
                >
                  {s ? (
                    <>
                      <div className="my-card__face">
                        <button
                          type="button"
                          className={f === `k${i}` ? 'is-focus' : ''}
                          onClick={() => (
                            focusOn(`k${i}`), setSlot(i, { ...s, k: SLOT_KINDS[(SLOT_KINDS.indexOf(s.k) + 1) % 3] })
                          )}
                          aria-label="Changer l’opération"
                          data-my-kind={i}
                        >
                          <Tex>{FACE[s.k]}</Tex>
                        </button>
                        <button
                          type="button"
                          onClick={() => (focusOn(`n${i}`), setSlot(i, { ...s, n: clampN(s.n - 1) }))}
                          aria-label="Moins"
                          data-my-n={`${i}-`}
                        >
                          −
                        </button>
                        <output
                          className={f === `n${i}` ? 'is-focus' : ''}
                          onPointerDown={() => focusOn(`n${i}`)}
                          data-my-value={i}
                        >
                          {s.n}
                        </output>
                        <button
                          type="button"
                          onClick={() => (focusOn(`n${i}`), setSlot(i, { ...s, n: clampN(s.n + 1) }))}
                          aria-label="Plus"
                          data-my-n={`${i}+`}
                        >
                          +
                        </button>
                      </div>
                      <div className="my-card__strip" data-my-strip={i}>
                        {M.trace[i] != null ? (
                          <Tex>{frTex(M.trace[i])}</Tex>
                        ) : f === `n${i}` ? (
                          '⌨ tape le nombre'
                        ) : (
                          '…'
                        )}
                      </div>
                    </>
                  ) : (
                    <span className="my-card__hole">glisse un module</span>
                  )}
                </div>
              );
            })}
            <div className="my-tray" data-my-tray>
              <small>MODULES</small>
              {SLOT_KINDS.map((k) => (
                <span
                  key={k}
                  className={`my-chip my-chip--${k}`}
                  onPointerDown={(e) => grabChip(e, k)}
                  data-lab-drag
                  data-my-chip={k}
                >
                  <Tex>{`${FACE[k]}\\,\\square`}</Tex>
                </span>
              ))}
            </div>

            {/* the lane's screen: what each ball he rolled came out with */}
            <div className="my-screen" data-my-screen>
              <small>L’ÉCRAN DE LA PISTE</small>
              {M.probes.length ? (
                M.probes.slice(-6).map((p) => (
                  <div key={p.x} data-my-row={p.x}>
                    <span>
                      <Tex>{frTex(p.x)}</Tex> {uX(p.x)}
                    </span>
                    <i>→</i>
                    <b>
                      <Tex>{val(p.y)}</Tex> {mach.unitY}
                    </b>
                  </div>
                ))
              ) : (
                <p>Chaque boule envoyée s’affiche ici.</p>
              )}
            </div>

            {M.drag?.ball != null ? (
              <span
                className="my-num is-held"
                style={{ left: M.drag.x, top: M.drag.y, background: M.drag.color }}
                data-fl-held
              >
                <Tex>{frTex(M.drag.ball)}</Tex>
              </span>
            ) : null}
            {M.drag?.chip ? (
              <span
                className={`my-chip my-chip--${M.drag.chip} is-held`}
                style={{ left: M.drag.x, top: M.drag.y }}
                data-fl-held
              >
                <Tex>{`${FACE[M.drag.chip]}\\,${M.drag.n ?? '\\square'}`}</Tex>
              </span>
            ) : null}
          </>
        ) : null}
      </div>
    </div>
  );
}
