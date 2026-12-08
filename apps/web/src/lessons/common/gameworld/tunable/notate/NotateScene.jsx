/**
 * THE SCENE KIND `notate` — ITS DRAWING AND ITS PLAY (rules: `notate.js`). The ordering kiosk: its big screen is the
 * place. What his hand does here, and nowhere else in the lesson:
 *   `write`   a customer's RECEIPT « 4 menus → 19 € »: he carries its two numbers into the two holes of the screen's
 *             line — g(☐) = ☐, then g : ☐ ⟼ ☐. The kiosk READS his line: it counts what he put IN and compares with
 *             what he put OUT (written the wrong way round, it counts 19 menus — never the answer);
 *   `single`  two receipts for the same number of menus, two prices: he throws one in the bin; the kiosk prints the
 *             receipt of that number beside the one he kept (one number in, a SINGLE number out);
 *   `say` / `once`  a customer speaks the notation; the line is written, he TYPES what comes after the sign.
 * Coordinates: the scene's own 1080 × 478, the ground at y 410.
 */
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import MathText from '../../../components/MathText';
import { moneyTex } from '../../../lessonlab/workbench/machineAtelier';
import { frTex } from '../../numberGallery/rules';
import { createCrowd } from '../flow/crowd';
import { Walker } from '../flow/Figures';
import { backDigit, dealNext, typeDigit } from '../flow/flow';
import ShopBack from '../flow/Shops';
import { ZeroRider } from '../parts';
import { countLines } from '../park/park';
import { dropIn, lineTex, pairOf, readLine } from './notate';

const Tex = ({ children }) => <MathText>{`$${children}$`}</MathText>;
const GROUND = 410;
const NB = '\u00a0';

export default function NotateScene({ spec, ctx, bridge }) {
  const [, setTick] = useState(0);
  const bump = () => setTick((t) => (t + 1) % 1e9);
  const mach = spec.machine;
  const name = mach.name;
  const uX = (n) => (Math.abs(n) < 2 ? (mach.unitX1 ?? mach.unitX) : mach.unitX);
  const money = mach.unitY === '€';
  const val = (v) => (money ? moneyTex(v) : frTex(v));
  const R = useRef(null);
  if (!R.current) {
    const crowd = createCrowd({ motion: false, bump: () => {} });
    R.current = {
      crowd,
      who: null,
      g: -1,
      goal: null,
      running: false,
      done: false,
      dead: false,
      miss: 0,
      tries: 0,
      i: 0, // write / single: the item in play
      holes: { in: null, out: null },
      binned: null, // single: the receipt thrown away (0 | 1)
      x: null, // say / once: the number spoken
      served: 0,
      used: [],
      his: 0,
      fresh: true,
      written: [], // the lines the screen keeps (TeX)
      lines: [], // what the kiosk counts now
      printed: null, // single: the receipt the kiosk printed { x, y }
      drag: null,
    };
  }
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
  const kind = () => M.goal?.kind;
  const beat = (ms) => ctx.wait(ctx.motion ? ms : Math.min(ms, 80));
  const formOf = (n) => (n % 2 ? 'arrow' : 'paren');
  const newCustomer = () => {
    M.who = M.crowd.person(0, { pos: 170, ground: GROUND });
    M.prints = (M.prints ?? 0) + 1; // a new receipt comes out of the printer
    if (M.goal && (M.goal.kind === 'write' || M.goal.kind === 'single')) ctx.sound('pencil');
  };
  const item = () => {
    const k = kind();
    if (k === 'write') {
      const x = G().xs[M.i];
      return { x, y: mach.f(x), form: formOf(M.i) };
    }
    if (k === 'single')
      return {
        ...G().pairs[M.i % G().pairs.length],
        two: pairOf(mach.f, G().pairs[M.i % G().pairs.length], M.i % 2 === 1),
      };
    return { x: M.x, form: formOf(M.served) };
  };

  async function count(x) {
    M.lines = [];
    for (const line of countLines(mach.mods, x)) {
      M.lines = [...M.lines, line];
      ctx.sound('pair', M.lines.length + 4);
      bump();
      await beat(600);
    }
    return mach.f(x);
  }
  function refresh() {
    if (M.done) return bump();
    const k = kind();
    const it = item();
    if (!M.running) {
      if (k === 'write') {
        const r = readLine(mach.f, M.holes, it.x, it.y);
        ctx.formula(
          `$${lineTex(name, it.form, r.inVal == null ? null : frTex(r.inVal), r.outVal == null ? null : frTex(r.outVal))}$ ?`,
        );
      } else if (k === 'single') ctx.formula(`$${frTex(it.x)}$ ${uX(it.x)} $\\longrightarrow$ ? ${mach.unitY}`);
      else ctx.formula(`$${lineTex(name, it.form, frTex(it.x), M.fresh ? '\\ldots' : val(M.his))}$ ?`);
    }
    const ready =
      !M.running &&
      (k === 'write' ? M.holes.in != null && M.holes.out != null : k === 'single' ? M.binned != null : !M.fresh);
    ctx.lever.set({ ready, label: 'Lancer', onPull: k === 'write' ? runWrite : k === 'single' ? runSingle : runSay });
    return bump();
  }
  function dealSay() {
    const Gl = G();
    const list = Gl.kind === 'once' ? Gl.pool : [...Gl.xs, ...(Gl.spare ?? [])];
    let x = dealNext(list, M.used);
    if (x == null) {
      M.used = [];
      x = list[0];
    }
    M.used.push(x);
    M.x = x;
    M.his = 0;
    M.fresh = true;
    M.lines = [];
    if (Gl.kind === 'once') ctx.battery.set(1);
    newCustomer();
    M.who.ask = Gl.ask?.(x, M.served) ?? null;
  }
  function enter(g) {
    M.g = g;
    M.goal = spec.goals[g];
    M.tries = 0;
    M.i = 0;
    M.served = 0;
    M.used = [];
    M.holes = { in: null, out: null };
    M.binned = null;
    M.printed = null;
    M.lines = [];
    const Gl = M.goal;
    if (Gl.kind !== 'once') ctx.battery.set(Gl.battery);
    if (Gl.kind === 'say' || Gl.kind === 'once') dealSay();
    else newCustomer();
    if (Gl.intro) ctx.say(Gl.intro);
    refresh();
  }
  async function nextGoal() {
    if (M.g + 1 < spec.goals.length) return enter(M.g + 1);
    M.done = true;
    refresh();
    return ctx.onDone({ miss: M.miss });
  }
  const keep = (tex) => {
    M.written = [...M.written, tex].slice(-4);
  };

  /** `write`: the kiosk reads HIS line — it counts what he put in, compares with what he put out. */
  async function runWrite() {
    if (M.running || M.done || kind() !== 'write') return;
    const it = item();
    const r = readLine(mach.f, M.holes, it.x, it.y);
    if (r.inVal == null || r.outVal == null) return;
    M.running = true;
    refresh();
    await ctx.battery.spend();
    ctx.say(`La borne lit ta ligne${NB}: $${frTex(r.inVal)}$ ${uX(r.inVal)} entrent. Elle compte…`);
    await count(r.inVal);
    if (M.dead) return;
    ctx.sound(r.ok ? 'fit' : 'rest');
    if (r.ok) {
      keep(lineTex(name, it.form, frTex(it.x), val(it.y)));
      ctx.record({ name, x: it.x, y: it.y });
      ctx.formula(`$${lineTex(name, it.form, frTex(it.x), val(it.y))}$`);
      ctx.say(
        `Elle compte $${val(r.real)}$${NB}${mach.unitY}, comme ton reçu${NB}: ta ligne reste à l’écran.`,
        'happy',
      );
      ctx.onServed({ gem: true });
      await beat(1300);
      M.i += 1;
    } else {
      M.miss += 1;
      ctx.say(
        `Pour $${frTex(r.inVal)}$ ${uX(r.inVal)}, la borne compte $${val(r.real)}$${NB}${mach.unitY}, pas $${frTex(r.outVal)}$${NB}${mach.unitY}. Relis le reçu, replace ses deux nombres.`,
      );
      await beat(1500);
    }
    if (M.dead) return;
    M.holes = { in: null, out: null };
    M.lines = [];
    M.running = false;
    if (r.ok) {
      if (M.i >= G().xs.length) return nextGoal();
      newCustomer();
      ctx.say('Un autre reçu. Cette fois, la ligne s’écrit avec la flèche.');
    }
    refresh();
  }

  /** `single`: the kiosk prints the receipt of x beside the one he kept. */
  async function runSingle() {
    if (M.running || M.done || kind() !== 'single' || M.binned == null) return;
    const it = item();
    const kept = it.two[1 - M.binned];
    M.running = true;
    refresh();
    await ctx.battery.spend();
    ctx.say(`La borne compte pour $${frTex(it.x)}$ ${uX(it.x)}…`);
    const real = await count(it.x);
    if (M.dead) return;
    M.printed = { x: it.x, y: real };
    ctx.record({ name, x: it.x, y: real });
    ctx.sound(kept.real ? 'fit' : 'rest');
    if (kept.real) {
      ctx.say(
        `Pour $${frTex(it.x)}$ ${uX(it.x)}, la borne imprime $${val(real)}$${NB}${mach.unitY}, et toujours $${val(real)}$${NB}${mach.unitY}${NB}: un nombre entre, *un seul* nombre sort.`,
        'happy',
      );
      ctx.onServed({ gem: true });
      await beat(1700);
      if (M.dead) return;
      M.running = false;
      M.printed = null;
      return nextGoal();
    }
    M.miss += 1;
    ctx.say(
      `Pour $${frTex(it.x)}$ ${uX(it.x)}, la borne imprime $${val(real)}$${NB}${mach.unitY}${NB}: le reçu que tu gardes dit $${val(kept.y)}$${NB}${mach.unitY}. Deux autres reçus arrivent.`,
    );
    await beat(1900);
    if (M.dead) return;
    M.i += 1;
    M.binned = null;
    M.printed = null;
    M.lines = [];
    M.running = false;
    newCustomer();
    return refresh();
  }

  /** `say` / `once`: the line is written, he typed what comes after the sign; the kiosk counts. */
  async function runSay() {
    if (M.running || M.done || M.fresh) return;
    const Gl = G();
    const it = item();
    const his = M.his;
    M.running = true;
    M.who.ask = null;
    refresh();
    await ctx.battery.spend();
    const first = M.tries === 0;
    M.tries += 1;
    ctx.say('C’est lancé : regarde la borne compter.');
    const real = await count(it.x);
    if (M.dead) return;
    const ok = his === real;
    ctx.record({ name, x: it.x, y: real });
    ctx.formula(`$${lineTex(name, it.form, frTex(it.x), val(real))}$`);
    ctx.sound(ok ? 'fit' : 'rest');
    if (Gl.kind === 'once' && Gl.evidence)
      ctx.evidence({ id: 'once', build: Gl.evidence(it.x), values: [his], ok, first });
    if (ok) {
      keep(lineTex(name, it.form, frTex(it.x), val(real)));
      ctx.say(`La borne compte $${val(real)}$${NB}${mach.unitY}, comme toi${NB}: ta ligne reste à l’écran.`, 'happy');
      ctx.onServed({ gem: true });
      await beat(1300);
      if (M.dead) return;
      M.running = false;
      M.served += 1;
      if (Gl.kind === 'once' || M.served >= Gl.need) return nextGoal();
    } else {
      M.miss += 1;
      ctx.say(
        `Tu écris $${val(his)}$${NB}${mach.unitY}${NB}; la borne compte $${val(real)}$${NB}${mach.unitY}. ${
          Gl.kind === 'once' ? 'Un seul lancer par ligne : en voici une autre.' : 'Un autre client arrive.'
        }`,
      );
      await beat(1700);
      if (M.dead) return;
      M.running = false;
    }
    dealSay();
    refresh();
  }

  const setHis = (v) => {
    if (M.running || M.done) return;
    M.his = Math.max(0, Math.min(999, Math.round(v)));
    M.fresh = false;
    ctx.sound('click', M.his % 15);
    refresh();
  };
  const setHole = (hole, which) => {
    if (M.running || M.done) return;
    M.holes = dropIn(M.holes, hole, which);
    ctx.sound(which ? 'fit' : 'erase');
    refresh();
  };
  const setBin = (i) => {
    if (M.running || M.done) return;
    M.binned = i;
    ctx.sound(i == null ? 'undo' : 'erase');
    refresh();
  };

  function onKey(key, { shift = false, digit } = {}) {
    if (M.running || M.done) return false;
    const k = kind();
    if (k === 'write') {
      if (key !== 'left' && key !== 'right') return false;
      // ← → lay the receipt's two numbers in the two holes, one way then the other
      M.holes = M.holes.in === 'x' ? { in: 'y', out: 'x' } : { in: 'x', out: 'y' };
      ctx.sound('swap');
      refresh();
      return true;
    }
    if (k === 'single') {
      if (key !== 'left' && key !== 'right') return false;
      setBin(key === 'left' ? 0 : 1);
      return true;
    }
    if (key === 'digit') setHis(typeDigit(M.fresh ? 0 : M.his, digit));
    else if (key === 'back') setHis(backDigit(M.his));
    else if (key === 'up' || key === 'down') setHis((M.fresh ? 0 : M.his) + (key === 'up' ? 1 : -1) * (shift ? 10 : 1));
    else return false;
    return true;
  }
  async function solve() {
    if (M.running || M.done) return;
    const k = kind();
    if (k === 'write') {
      M.holes = { in: 'x', out: 'y' };
      refresh();
      await runWrite();
    } else if (k === 'single') {
      setBin(item().two.findIndex((r) => !r.real));
      await runSingle();
    } else {
      setHis(mach.f(M.x));
      await runSay();
    }
  }

  useEffect(() => {
    bridge.solve = solve;
    bridge.onKey = onKey;
    bridge.state = () => {
      const it = M.goal ? item() : null;
      return {
        goal: M.g,
        kind: kind() ?? null,
        running: M.running,
        settled: !M.running,
        done: M.done,
        miss: M.miss,
        x: it?.x ?? null,
        form: it?.form ?? null,
        holes: { ...M.holes },
        pair: it?.two ? it.two.map((r) => r.y) : null,
        binned: M.binned,
        his: M.his,
        fresh: M.fresh,
        written: [...M.written],
        served: M.served,
      };
    };
    ctx.machine?.(name, mach.mods, { unitX: mach.unitX, unitY: mach.unitY });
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
    const p0 = toScene(e);
    M.drag = { ...start, ...p0, moved: false };
    bump();
    const mv = (ev) => {
      const q = toScene(ev);
      M.drag = { ...M.drag, ...q, moved: M.drag.moved || Math.hypot(q.x - p0.x, q.y - p0.y) > 6 };
      bump();
    };
    const end = (ev) => {
      window.removeEventListener('pointermove', mv);
      window.removeEventListener('pointerup', end);
      window.removeEventListener('pointercancel', end);
      const dr = M.drag;
      M.drag = null;
      up(toScene(ev), dr.moved, ev);
      bump();
    };
    window.addEventListener('pointermove', mv);
    window.addEventListener('pointerup', end);
    window.addEventListener('pointercancel', end);
  };
  /** The element under the pointer that carries `attr` (a hole of the line, the bin). */
  const under = (ev, attr) =>
    document.elementFromPoint(ev.clientX, ev.clientY)?.closest(`[${attr}]`)?.getAttribute(attr) ?? null;
  const grabNum = (e, which, from = null) => {
    if (M.running || M.done) return;
    ctx.sound('hop', which === 'x' ? 3 : 6);
    follow(e, { num: which }, (q, moved, ev) => {
      if (!moved) return;
      const hole = under(ev, 'data-nt-hole');
      if (hole) setHole(hole, which);
      else if (from) setHole(from, null);
    });
  };
  const grabReceipt = (e, i) => {
    if (M.running || M.done) return;
    ctx.sound('hop', 4);
    follow(e, { receipt: i }, (q, moved, ev) => {
      if (!moved) return;
      if (under(ev, 'data-nt-bin') != null) setBin(i);
      else if (M.binned === i) setBin(null);
    });
  };

  const Gl = G();
  const k = kind();
  const it = Gl ? item() : null;
  const typed = k === 'say' || k === 'once';
  const numTex = (which) => (which === 'x' ? frTex(it.x) : val(it.y));
  const hole = (h) => {
    const which = M.holes[h];
    return (
      <b
        className={`nt-hole${which ? ' is-full' : ''}${M.drag?.num ? ' is-target' : ''}`}
        data-nt-hole={h}
        onPointerDown={which ? (e) => grabNum(e, which, h) : undefined}
      >
        {which ? <Tex>{numTex(which)}</Tex> : null}
      </b>
    );
  };
  return (
    <div className={`fl-root nt-root${M.running ? ' is-running' : ''}`} ref={outer} data-nt-goal={k ?? ''}>
      <div className="fl-inner" ref={root} style={{ left: ox }}>
        <svg className="fl-svg" viewBox="0 0 1080 478" aria-hidden="true">
          {/* Léa's take-away, pale: the kiosk stands in her shop, the bin on her counter */}
          <ShopBack decor="lea" ox={ox} sw={sw} />
          <rect x={-ox} y={GROUND} width={sw} height={478 - GROUND} className="fl-floor" />
          <path d={`M${-ox} ${GROUND}H${sw - ox}`} className="fl-groundline" />
          {/* the kiosk's foot */}
          <rect x="520" y="392" width="80" height="18" rx="4" className="nt-foot" />
          {M.who ? <Walker p={M.who} moving={false} /> : null}
          <ZeroRider post flip x={1036} y={GROUND} />
        </svg>

        {Gl ? (
          <>
            {/* the kiosk: its big screen is the place */}
            <div className="nt-kiosk" data-nt-kiosk>
              <header>
                <MathText>{spec.sign ?? 'La borne'}</MathText>
              </header>
              <div className="nt-kept" data-nt-kept>
                {M.written.length ? (
                  M.written.map((l) => (
                    <span key={l}>
                      <Tex>{l}</Tex>
                    </span>
                  ))
                ) : (
                  <em>les lignes écrites restent ici</em>
                )}
              </div>
              <div className="nt-line" data-nt-line={it.form ?? ''}>
                {k === 'write' ? (
                  it.form === 'arrow' ? (
                    <>
                      <Tex>{`${name} :`}</Tex>
                      {hole('in')}
                      <Tex>{'\\longmapsto'}</Tex>
                      {hole('out')}
                    </>
                  ) : (
                    <>
                      <Tex>{`${name}(`}</Tex>
                      {hole('in')}
                      <Tex>{') ='}</Tex>
                      {hole('out')}
                    </>
                  )
                ) : typed ? (
                  <>
                    <Tex>
                      {it.form === 'arrow' ? `${name} : ${frTex(it.x)} \\longmapsto` : `${name}(${frTex(it.x)}) =`}
                    </Tex>
                    <output className={`nt-type${M.running ? '' : ' is-focus'}`} data-lab-value="his" data-nt-type>
                      {M.fresh ? '…' : <Tex>{val(M.his)}</Tex>}
                    </output>
                  </>
                ) : (
                  <span className="nt-line__ask">
                    <Tex>{frTex(it.x)}</Tex> {uX(it.x)} : quel reçu ne peut pas exister ?
                  </span>
                )}
              </div>
              {typed && !M.running ? <p className="nt-hint">⌨ tape le nombre</p> : null}
              <div className="nt-count" data-nt-count>
                {M.lines.map((l) => (
                  <span key={l}>
                    <Tex>{l}</Tex>
                  </span>
                ))}
                {M.printed ? (
                  <span className="nt-printed" data-nt-printed>
                    <Tex>{frTex(M.printed.x)}</Tex> {uX(M.printed.x)} → <Tex>{val(M.printed.y)}</Tex> {mach.unitY}
                  </span>
                ) : null}
              </div>
            </div>

            {/* the kiosk's printer: every receipt comes out of it */}
            {k === 'write' || k === 'single' ? (
              <div className="nt-printer">
                <small>IMPRIMANTE</small>
              </div>
            ) : null}
            {k === 'write' ? (
              <div className="nt-receipt" key={`r${M.prints}`} data-nt-receipt>
                <small>LE REÇU DU CLIENT</small>
                <p>
                  {['x', 'y'].map((which) => (
                    <span key={which} className="nt-receipt__part">
                      {which === 'y' ? <i>→</i> : null}
                      {M.holes.in === which || M.holes.out === which || M.drag?.num === which ? (
                        <b className="nt-num is-gone">
                          <Tex>{numTex(which)}</Tex>
                        </b>
                      ) : (
                        <b
                          className="nt-num"
                          onPointerDown={(e) => grabNum(e, which)}
                          data-lab-drag
                          data-nt-num={which}
                        >
                          <Tex>{numTex(which)}</Tex>
                        </b>
                      )}
                      {which === 'x' ? uX(it.x) : mach.unitY}
                    </span>
                  ))}
                </p>
                <em>glisse ses deux nombres dans la ligne</em>
              </div>
            ) : null}
            {M.drag?.num ? (
              <b className="nt-num is-held" style={{ left: M.drag.x, top: M.drag.y }} data-fl-held>
                <Tex>{numTex(M.drag.num)}</Tex>
              </b>
            ) : null}

            {k === 'single' ? (
              <>
                {it.two.map((r, i) =>
                  M.drag?.receipt === i ? null : (
                    <div
                      key={`${M.prints}:${r.y}`}
                      className={`nt-slip nt-slip--${i}${M.binned === i ? ' is-binned' : ''}`}
                      onPointerDown={(e) => grabReceipt(e, i)}
                      data-lab-drag
                      data-nt-slip={i}
                    >
                      <small>REÇU</small>
                      <b>
                        <Tex>{frTex(it.x)}</Tex> {uX(it.x)} → <Tex>{val(r.y)}</Tex> {mach.unitY}
                      </b>
                    </div>
                  ),
                )}
                <div className={`nt-bin${M.drag?.receipt != null ? ' is-target' : ''}`} data-nt-bin="1">
                  <small>CORBEILLE</small>
                  <em>jette le reçu impossible</em>
                </div>
                {M.drag?.receipt != null ? (
                  <div className="nt-slip is-held" style={{ left: M.drag.x, top: M.drag.y }} data-fl-held>
                    <b>
                      <Tex>{frTex(it.x)}</Tex> {uX(it.x)} → <Tex>{val(it.two[M.drag.receipt].y)}</Tex> {mach.unitY}
                    </b>
                  </div>
                ) : null}
              </>
            ) : null}

            {M.who?.ask && !M.running ? (
              <div className="nt-ask" data-nt-ask>
                <MathText>{M.who.ask}</MathText>
              </div>
            ) : null}
          </>
        ) : null}
      </div>
    </div>
  );
}
