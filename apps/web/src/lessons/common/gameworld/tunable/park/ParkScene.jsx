/**
 * THE SCENE KIND `park` — ITS DRAWING AND ITS PLAY (rules: `park.js`). The car park, where the price is known and the
 * hours are looked for. What his hand does here, and nowhere else in the lesson:
 *   `match`  he takes the LOST TICKET (its price) and carries it to the parked car he thinks paid it; that car drives
 *            to the exit terminal, which counts ITS price line by line: the same → the barrier lifts; another → the
 *            car comes back, its own price now written on it (what his launch taught him);
 *   `words`  a receipt « p(4) = 9 »: he lays the two TAGS « l’image » and « un antécédent » on its numbers; his
 *            sentence is run by the world (the car of the hours he called antecedent drives in);
 *   `ask` / `once`  a driver speaks with one of the two words; he TYPES the number on the terminal and launches.
 * A wrong answer is run and shows what HIS number does — never the hours that were looked for.
 * Coordinates: the scene's own 1080 × 478, the ground at y 410.
 */
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import MathText from '../../../components/MathText';
import { moneyTex } from '../../../lessonlab/workbench/machineAtelier';
import { frTex } from '../../numberGallery/rules';
import { backDigit, dealNext, typeDigit } from '../flow/flow';
import { ZeroRider } from '../parts';
import { answers, countLines, tagged, tagsRight } from './park';

const Tex = ({ children }) => <MathText>{`$${children}$`}</MathText>;
const GROUND = 410;
const GATE = 720; // where a car stops, at the terminal
const SLOTS = [110, 250, 390, 530, 670];
const TINTS = ['#3b6fd4', '#e0763a', '#2fae6b', '#b455c9', '#19a3a8'];
const NB = ' ';
const WORD = { image: 'l’image', antecedent: 'un antécédent' };

function Car({ x, tint, lit = false }) {
  return (
    <g transform={`translate(${x} ${GROUND})`} className={`pk-car${lit ? ' is-lit' : ''}`}>
      <rect x="-52" y="-44" width="104" height="34" rx="12" fill={tint} />
      <path d="M-30 -44l10 -22h44l12 22z" fill={tint} />
      <path d="M-18 -46l6 -14h14v14zM8 -46v-14h14l8 14z" className="pk-car__glass" />
      <circle cx="-28" cy="-8" r="11" className="pk-car__wheel" />
      <circle cx="28" cy="-8" r="11" className="pk-car__wheel" />
    </g>
  );
}

export default function ParkScene({ spec, ctx, bridge }) {
  const [, setTick] = useState(0);
  const bump = () => setTick((t) => (t + 1) % 1e9);
  const mach = spec.machine;
  const name = mach.name;
  const money = mach.unitY === '€';
  const val = (v) => (money ? moneyTex(v) : frTex(v));
  const R = useRef(null);
  if (!R.current)
    R.current = {
      g: -1,
      goal: null,
      running: false,
      done: false,
      dead: false,
      miss: 0,
      tries: 0,
      cars: [], // match: { h, home, pos, known, gone }
      ticket: 0, // match: the index of the lost ticket in play
      sel: 0, // match: the car chosen by the keys
      xi: 0, // words: the receipt in play
      tags: { image: null, antecedent: null },
      stage: 0, // ask: the item in play
      item: null, // ask / once: { word, x } | { word, y }
      used: [],
      his: 0,
      fresh: true,
      guest: null, // words / ask / once: the car that speaks or is sent { pos, disc }
      lines: [], // what the terminal wrote
      open: false,
      drag: null,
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
  const kind = () => M.goal?.kind;
  const hTex = (h) => `${frTex(h)}\\,\\text{h}`;
  const beat = (ms) => ctx.wait(ctx.motion ? ms : Math.min(ms, 80));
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
  const drive = (o, to, ms = 900) => {
    const from = o.pos;
    ctx.sound('on');
    return tween(ms, (k) => {
      o.pos = from + (to - from) * (k * k * (3 - 2 * k));
    });
  };
  /** The terminal counts x, line by line; resolves with the price. */
  async function count(x) {
    M.lines = [];
    for (const line of countLines(mach.mods, x)) {
      M.lines = [...M.lines, line];
      ctx.sound('pair', M.lines.length + 4);
      ctx.formula(`$${line}$`);
      bump();
      await beat(650);
    }
    return mach.f(x);
  }

  function refresh() {
    if (M.done) return bump();
    const k = kind();
    if (!M.running) {
      if (k === 'match')
        ctx.formula(`? ${mach.unitX} $\\longrightarrow ${val(G().tickets[M.ticket])}$${NB}${mach.unitY}`);
      else if (k === 'words') {
        const x = G().xs[M.xi];
        ctx.formula(`$${name}(${frTex(x)}) = ${val(mach.f(x))}$`);
      } else if (M.item?.word === 'image')
        ctx.formula(`$${name}(${frTex(M.item.x)}) = ${M.fresh ? '\\ldots' : val(M.his)}$ ?`);
      else if (M.item) ctx.formula(`$${name}(${M.fresh ? '\\ldots' : frTex(M.his)}) = ${val(M.item.y)}$ ?`);
    }
    if (k === 'match') {
      const c = M.cars[M.sel];
      ctx.lever.set({ ready: !M.running && Boolean(c) && !c.gone, label: 'Essayer', onPull: () => tryCar(M.sel) });
    } else if (k === 'words')
      ctx.lever.set({
        ready: !M.running && M.tags.image != null && M.tags.antecedent != null,
        label: 'Lancer',
        onPull: runWords,
      });
    else ctx.lever.set({ ready: !M.running && !M.fresh, label: 'Lancer', onPull: runTyped });
    return bump();
  }

  function deal() {
    const Gl = G();
    M.his = 0;
    M.fresh = true;
    M.lines = [];
    M.open = false;
    if (Gl.kind === 'once') {
      let y = dealNext(Gl.pool, M.used);
      if (y == null) {
        M.used = [];
        y = Gl.pool[0];
      }
      M.used.push(y);
      M.item = { word: 'antecedent', y };
      ctx.battery.set(1);
    } else {
      const it = Gl.items[M.stage];
      const list = it.word === 'image' ? it.xs : it.ys;
      let v = dealNext(list, M.used);
      if (v == null) {
        M.used = [];
        v = list[0];
      }
      M.used.push(v);
      M.item = it.word === 'image' ? { word: 'image', x: v } : { word: 'antecedent', y: v };
    }
    M.guest = { pos: -120, disc: M.item.word === 'image' ? M.item.x : null, tint: TINTS[M.used.length % 5] };
    M.guest.ask = Gl.ask?.(M.item) ?? null;
    drive(M.guest, 330, 800).then(bump);
  }
  function enter(g) {
    M.g = g;
    M.goal = spec.goals[g];
    M.tries = 0;
    M.used = [];
    M.lines = [];
    M.open = false;
    M.guest = null;
    M.item = null;
    const Gl = M.goal;
    if (Gl.kind === 'match') {
      const at = SLOTS.slice(0, Gl.cars.length);
      M.cars = Gl.cars.map((h, i) => ({ h, home: at[i], pos: at[i], known: null, gone: false, tint: TINTS[i % 5] }));
      M.ticket = 0;
      M.sel = 0;
      ctx.battery.set(Gl.battery);
    } else if (Gl.kind === 'words') {
      M.cars = [];
      M.xi = 0;
      M.tags = { image: null, antecedent: null };
      ctx.battery.set(Gl.battery);
    } else {
      M.cars = [];
      M.stage = 0;
      if (Gl.kind === 'ask') ctx.battery.set(Gl.battery);
      deal();
    }
    if (Gl.intro) ctx.say(Gl.intro);
    refresh();
  }
  async function nextGoal() {
    if (M.g + 1 < spec.goals.length) return enter(M.g + 1);
    M.done = true;
    refresh();
    return ctx.onDone({ miss: M.miss });
  }

  /** `match`: the lost ticket presented to a parked car — that car drives to the terminal and is counted. */
  async function tryCar(i) {
    const c = M.cars[i];
    if (M.running || M.done || kind() !== 'match' || !c || c.gone) return;
    M.running = true;
    M.sel = i;
    refresh();
    await ctx.battery.spend();
    const y = G().tickets[M.ticket];
    ctx.say(`La voiture de $${frTex(c.h)}$${NB}h roule jusqu’à la borne${NB}: regarde ce qu’elle compte.`);
    await drive(c, GATE);
    if (M.dead) return;
    const price = await count(c.h);
    if (M.dead) return;
    c.known = price;
    // the two words are not his yet (the next goal): the strip keeps the terminal's count, not « image / antécédent »
    ctx.record({ name, x: c.h, y: price, words: countLines(mach.mods, c.h).map((l) => `$${l}$`) });
    const ok = price === y;
    ctx.sound(ok ? 'fit' : 'rest');
    if (ok) {
      M.open = true;
      ctx.say(
        `La voiture de $${frTex(c.h)}$${NB}h paie $${val(price)}$${NB}${mach.unitY}${NB}: c’est son ticket. La barrière se lève.`,
        'happy',
      );
      ctx.onServed({ gem: true });
      await beat(700);
      await drive(c, 1200, 1000);
      c.gone = true;
      M.open = false;
      M.lines = [];
      M.ticket += 1;
      M.sel = Math.max(
        0,
        M.cars.findIndex((o) => !o.gone),
      );
      M.running = false;
      if (M.ticket >= G().tickets.length) return nextGoal();
      ctx.say(
        `Un autre ticket perdu${NB}: $${val(G().tickets[M.ticket])}$${NB}${mach.unitY}. Quelle voiture l’a payé${NB}?`,
      );
      return refresh();
    }
    M.miss += 1;
    ctx.say(
      `La voiture de $${frTex(c.h)}$${NB}h paie $${val(price)}$${NB}${mach.unitY}${NB}: ce n’est pas le ticket de $${val(y)}$${NB}${mach.unitY}. Elle retourne à sa place.`,
    );
    await beat(900);
    await drive(c, c.home);
    M.lines = [];
    M.running = false;
    return refresh();
  }

  /** `words`: his two tags are a sentence; the world runs it. */
  async function runWords() {
    if (M.running || M.done || kind() !== 'words') return;
    const x = G().xs[M.xi];
    const y = mach.f(x);
    if (M.tags.image == null || M.tags.antecedent == null) return;
    M.running = true;
    refresh();
    await ctx.battery.spend();
    const ante = tagged(M.tags, 'antecedent', x, y);
    const img = tagged(M.tags, 'image', x, y);
    ctx.say(`Tu dis${NB}: $${frTex(img)}$ est l’image de $${frTex(ante)}$. Une voiture reste $${frTex(ante)}$${NB}h…`);
    M.guest = { pos: -120, disc: ante, tint: TINTS[(M.xi + 2) % 5] };
    await drive(M.guest, GATE, 1100);
    if (M.dead) return;
    const price = await count(ante);
    if (M.dead) return;
    const ok = tagsRight(M.tags);
    ctx.sound(ok ? 'fit' : 'rest');
    if (ok) {
      M.open = true;
      ctx.record({ name, x, y });
      ctx.say(
        `Elle paie bien $${val(price)}$${NB}${mach.unitY}${NB}: $${frTex(y)}$ est l’image de $${frTex(x)}$, et $${frTex(x)}$ est un antécédent de $${frTex(y)}$.`,
        'happy',
      );
      ctx.onServed({ gem: true });
      await beat(900);
      await drive(M.guest, 1200, 900);
    } else {
      M.miss += 1;
      ctx.say(
        `Une voiture qui reste $${frTex(ante)}$${NB}h paie $${val(price)}$${NB}${mach.unitY}, pas $${frTex(img)}$${NB}${mach.unitY}. Repose les deux étiquettes.`,
      );
      await beat(1500);
    }
    M.guest = null;
    M.open = false;
    M.lines = [];
    M.tags = { image: null, antecedent: null };
    M.running = false;
    if (ok) {
      M.xi += 1;
      if (M.xi >= G().xs.length) return nextGoal();
    }
    return refresh();
  }

  /** `ask` / `once`: the number he typed is run — a price announced for the car's hours, or HIS hours for the ticket. */
  async function runTyped() {
    if (M.running || M.done || M.fresh || !M.item) return;
    const Gl = G();
    const it = M.item;
    const his = M.his;
    M.running = true;
    refresh();
    await ctx.battery.spend();
    const first = M.tries === 0;
    M.tries += 1;
    const x = it.word === 'image' ? it.x : his;
    M.guest.disc = x;
    M.guest.ask = null;
    ctx.say('C’est lancé : regarde la borne compter.');
    await drive(M.guest, GATE);
    if (M.dead) return;
    const price = await count(x);
    if (M.dead) return;
    ctx.record({ name, x, y: price });
    const ok = answers(mach.f, it, his);
    ctx.sound(ok ? 'fit' : 'rest');
    if (Gl.kind === 'once' && Gl.evidence)
      ctx.evidence({ id: 'once', build: Gl.evidence(it.y), values: [his], ok, first });
    if (ok) {
      M.open = true;
      ctx.say(
        it.word === 'image'
          ? `La borne compte $${val(price)}$${NB}${mach.unitY}, comme toi${NB}: l’image de $${frTex(it.x)}$ par $${name}$ est $${frTex(price)}$.`
          : `$${frTex(his)}$${NB}h donnent bien $${val(price)}$${NB}${mach.unitY}${NB}: $${frTex(his)}$ est un antécédent de $${frTex(it.y)}$ par $${name}$.`,
        'happy',
      );
      ctx.onServed({ gem: true });
      await beat(800);
      await drive(M.guest, 1200, 900);
      M.guest = null; // gone: nothing is drawn outside the screen
      M.running = false;
      if (Gl.kind === 'once') return nextGoal();
      M.stage += 1;
      M.used = [];
      if (M.stage >= Gl.items.length) return nextGoal();
      deal();
      return refresh();
    }
    M.miss += 1;
    ctx.say(
      it.word === 'image'
        ? `Tu annonces $${val(his)}$${NB}${mach.unitY}${NB}; la borne compte $${val(price)}$${NB}${mach.unitY}. Un autre client arrive.`
        : `$${frTex(his)}$${NB}h donnent $${val(price)}$${NB}${mach.unitY}, pas $${val(it.y)}$${NB}${mach.unitY}.${
            Gl.kind === 'once' ? ' Un seul lancer par ticket : en voici un autre.' : ' Essaie d’autres heures.'
          }`,
    );
    await beat(1500);
    if (M.dead) return undefined;
    if (it.word === 'antecedent' && Gl.kind !== 'once') {
      // the same driver waits while he tries again: back from the terminal, the same ticket
      await drive(M.guest, 330, 700);
      M.running = false;
      M.guest.disc = null;
      M.guest.ask = Gl.ask?.(it) ?? null;
      M.lines = [];
      M.his = 0;
      M.fresh = true;
      return refresh();
    }
    M.running = false;
    deal();
    return refresh();
  }

  const setHis = (v) => {
    if (M.running || M.done || !M.item) return;
    M.his = Math.max(0, Math.min(999, Math.round(v)));
    M.fresh = false;
    ctx.sound('click', M.his % 15);
    refresh();
  };
  const setTag = (word, zone) => {
    if (M.running || M.done) return;
    const other = word === 'image' ? 'antecedent' : 'image';
    const next = { ...M.tags, [word]: zone };
    // a zone holds one tag: the tag already there goes where this one was (or back to the tray)
    if (zone && M.tags[other] === zone) next[other] = M.tags[word];
    M.tags = next;
    ctx.sound(zone ? 'fit' : 'erase');
    refresh();
  };

  function onKey(key, { shift = false, digit } = {}) {
    if (M.running || M.done) return false;
    const k = kind();
    const d = key === 'up' ? 1 : key === 'down' ? -1 : key === 'right' ? 1 : key === 'left' ? -1 : 0;
    if (k === 'match') {
      if (!d) return false;
      const live = M.cars.map((c, i) => (c.gone ? -1 : i)).filter((i) => i >= 0);
      const at = live.indexOf(M.sel);
      M.sel = live[(at + d + live.length) % live.length];
      ctx.sound('tick');
      refresh();
      return true;
    }
    if (k === 'words') {
      // ← → swap the two tags over the two numbers (they start on the receipt once a key is pressed)
      if (key !== 'left' && key !== 'right') return false;
      const flip = M.tags.image === 'y' ? 'x' : 'y';
      M.tags = { image: flip, antecedent: flip === 'y' ? 'x' : 'y' };
      ctx.sound('swap');
      refresh();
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
    if (k === 'match') {
      const y = G().tickets[M.ticket];
      await tryCar(M.cars.findIndex((c) => !c.gone && mach.f(c.h) === y));
    } else if (k === 'words') {
      M.tags = { image: 'y', antecedent: 'x' };
      refresh();
      await runWords();
    } else {
      const it = M.item;
      setHis(it.word === 'image' ? mach.f(it.x) : (it.y - mach.mods[1].n) / mach.mods[0].n);
      await runTyped();
    }
  }

  useEffect(() => {
    bridge.solve = solve;
    bridge.onKey = onKey;
    bridge.state = () => ({
      goal: M.g,
      kind: kind() ?? null,
      running: M.running,
      settled: !M.running && (!M.guest || M.guest.pos >= 329),
      done: M.done,
      miss: M.miss,
      cars: M.cars.map((c) => ({ h: c.h, known: c.known, gone: c.gone })),
      ticket: kind() === 'match' ? (G().tickets[M.ticket] ?? null) : null,
      receipt: kind() === 'words' ? G().xs[M.xi] : null,
      tags: { ...M.tags },
      item: M.item ? { ...M.item } : null,
      his: M.his,
      fresh: M.fresh,
      lines: [...M.lines],
    });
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
      up(toScene(ev), dr.moved);
      bump();
    };
    window.addEventListener('pointermove', mv);
    window.addEventListener('pointerup', end);
    window.addEventListener('pointercancel', end);
  };
  const carAt = (q) =>
    q.y > 250 && q.y < GROUND + 30 ? M.cars.findIndex((c) => !c.gone && Math.abs(q.x - c.pos) < 64) : -1;
  const grabTicket = (e) => {
    if (M.running || M.done) return;
    ctx.sound('hop', 3);
    follow(e, { ticket: true }, (q) => {
      const i = carAt(q);
      if (i >= 0) tryCar(i);
      else ctx.sound('undo');
    });
  };
  const zoneAt = (q) =>
    q.y > 150 && q.y < 330 ? (Math.abs(q.x - 470) < 62 ? 'x' : Math.abs(q.x - 640) < 62 ? 'y' : null) : null;
  const grabTag = (e, word) => {
    if (M.running || M.done) return;
    ctx.sound('hop', 5);
    follow(e, { tag: word }, (q, moved) => {
      if (moved) setTag(word, zoneAt(q));
    });
  };

  const Gl = G();
  const k = kind();
  const match = k === 'match';
  const wordsG = k === 'words';
  const typed = k === 'ask' || k === 'once';
  const rx = wordsG ? Gl.xs[M.xi] : null;
  const overCar = M.drag?.ticket ? carAt(M.drag) : -1;
  const overZone = M.drag?.tag ? zoneAt(M.drag) : null;
  return (
    <div className={`fl-root pk-root${M.running ? ' is-running' : ''}`} ref={outer} data-pk-goal={k ?? ''}>
      <div className="fl-inner" ref={root} style={{ left: ox }}>
        <svg className="fl-svg" viewBox="0 0 1080 478" aria-hidden="true">
          <rect x={-ox} y="40" width={sw} height={GROUND - 40} className="fs-front fs-front--dark" />
          <rect x={-ox} y="70" width={sw} height="16" className="fs-beam" />
          {[40, 600].map((x) => (
            <rect key={x} x={x - ox / 2} y="86" width="26" height={GROUND - 86} className="fs-pillar" />
          ))}
          <rect x={-ox} y={GROUND} width={sw} height={478 - GROUND} className="fl-floor" />
          <path d={`M${-ox} ${GROUND}H${sw - ox}`} className="fl-groundline" />
          {match
            ? M.cars.map((c) => <path key={c.h} d={`M${c.home - 70} ${GROUND + 58}l24 -50`} className="fs-bayline" />)
            : null}
          {M.cars.map((c, i) =>
            c.gone ? null : (
              <g
                key={c.h}
                className="pk-slot"
                onPointerDown={() => {
                  if (M.running) return;
                  M.sel = i;
                  ctx.sound('select', i + 2);
                  refresh();
                }}
                data-pk-car={c.h}
              >
                <rect x={c.pos - 60} y={GROUND - 74} width="120" height="78" className="fl-hit" />
                <Car x={c.pos} tint={c.tint} lit={(!M.running && M.sel === i) || overCar === i} />
              </g>
            ),
          )}
          {M.guest ? <Car x={M.guest.pos} tint={M.guest.tint} /> : null}
          {/* the exit: its post and its arm (lifted when the terminal agrees) */}
          <rect x="800" y="300" width="22" height={GROUND - 300} rx="4" className="fs-post" />
          <g transform={`rotate(${M.open ? -78 : 0} 811 312)`} className="fs-arm">
            <rect x="811" y="306" width="96" height="12" rx="6" />
          </g>
          <ZeroRider post flip x={1036} y={GROUND} />
        </svg>

        {Gl ? (
          <>
            <div className="pk-sign">
              <MathText>{spec.sign ?? 'Le parking'}</MathText>
            </div>
            {/* the hours of each parked car (its disc), and its price once a launch has shown it */}
            {M.cars.map((c) =>
              c.gone ? null : (
                <div key={c.h} className="pk-disc" style={{ left: c.pos, top: GROUND - 118 }} data-pk-disc={c.h}>
                  <b>
                    <Tex>{hTex(c.h)}</Tex>
                  </b>
                  {c.known != null ? (
                    <em data-pk-known={c.h}>
                      <Tex>{val(c.known)}</Tex> {mach.unitY}
                    </em>
                  ) : null}
                </div>
              ),
            )}
            {M.guest ? (
              <div className="pk-disc" style={{ left: M.guest.pos, top: GROUND - 118 }} data-pk-guest>
                <b>{M.guest.disc != null ? <Tex>{hTex(M.guest.disc)}</Tex> : '? h'}</b>
                {M.item?.word === 'antecedent' ? (
                  <em>
                    ticket <Tex>{val(M.item.y)}</Tex> {mach.unitY}
                  </em>
                ) : null}
              </div>
            ) : null}
            {M.guest?.ask && !M.running ? (
              <div className="pk-ask" style={{ left: M.guest.pos + 40, top: 150 }} data-pk-ask>
                <MathText>{M.guest.ask}</MathText>
              </div>
            ) : null}

            {/* the exit terminal: what it counts, line by line; in a typed goal, his number */}
            <div className="pk-term" data-pk-term>
              <small>LA BORNE DE SORTIE</small>
              <div className="pk-term__lines">
                {M.lines.length ? (
                  M.lines.map((l) => (
                    <p key={l}>
                      <Tex>{l}</Tex>
                    </p>
                  ))
                ) : (
                  <p className="is-idle">elle compte le prix de la voiture qui sort</p>
                )}
              </div>
              {typed && M.item ? (
                <div className={`pk-field${M.running ? '' : ' is-focus'}`} data-pk-field>
                  <span>{M.item.word === 'image' ? 'le prix' : 'les heures'}</span>
                  <output data-lab-value="his">{M.fresh ? '…' : <Tex>{frTex(M.his)}</Tex>}</output>
                  <span>{M.item.word === 'image' ? mach.unitY : 'h'}</span>
                  {!M.running ? <i>⌨ tape le nombre</i> : null}
                </div>
              ) : null}
            </div>

            {match && M.ticket < Gl.tickets.length ? (
              <>
                <div
                  className={`pk-ticket${M.drag?.ticket ? ' is-away' : ''}`}
                  onPointerDown={grabTicket}
                  data-lab-drag
                  data-pk-ticket={Gl.tickets[M.ticket]}
                >
                  <small>TICKET PERDU</small>
                  <b>
                    <Tex>{val(Gl.tickets[M.ticket])}</Tex> {mach.unitY}
                  </b>
                  <em>porte-le à sa voiture</em>
                </div>
                {M.drag?.ticket ? (
                  <div className="pk-ticket is-held" style={{ left: M.drag.x, top: M.drag.y }} data-fl-held>
                    <b>
                      <Tex>{val(Gl.tickets[M.ticket])}</Tex> {mach.unitY}
                    </b>
                  </div>
                ) : null}
              </>
            ) : null}

            {wordsG ? (
              <>
                <div className="pk-receipt" data-pk-receipt={rx}>
                  <small>LE REÇU DE LA BORNE</small>
                  <div className="pk-receipt__line">
                    <Tex>{`${name}(`}</Tex>
                    <b className={`pk-zone${overZone === 'x' ? ' is-over' : ''}`} data-pk-zone="x">
                      <Tex>{frTex(rx)}</Tex>
                    </b>
                    <Tex>{') ='}</Tex>
                    <b className={`pk-zone${overZone === 'y' ? ' is-over' : ''}`} data-pk-zone="y">
                      <Tex>{val(mach.f(rx))}</Tex>
                    </b>
                  </div>
                  <div className="pk-receipt__tags">
                    {['x', 'y'].map((z) => {
                      const word = M.tags.image === z ? 'image' : M.tags.antecedent === z ? 'antecedent' : null;
                      return (
                        <span key={z} className="pk-drop" data-pk-drop={z}>
                          {word ? (
                            <span
                              className={`pk-tag pk-tag--${word}`}
                              onPointerDown={(e) => grabTag(e, word)}
                              data-lab-drag
                              data-pk-tag={word}
                            >
                              {WORD[word]}
                            </span>
                          ) : (
                            'pose une étiquette'
                          )}
                        </span>
                      );
                    })}
                  </div>
                </div>
                <div className="pk-tags" data-pk-tags>
                  <small>LES DEUX MOTS</small>
                  {['image', 'antecedent'].map((word) =>
                    M.tags[word] == null && M.drag?.tag !== word ? (
                      <span
                        key={word}
                        className={`pk-tag pk-tag--${word}`}
                        onPointerDown={(e) => grabTag(e, word)}
                        data-lab-drag
                        data-pk-tag={word}
                      >
                        {WORD[word]}
                      </span>
                    ) : null,
                  )}
                </div>
                {M.drag?.tag ? (
                  <span
                    className={`pk-tag pk-tag--${M.drag.tag} is-held`}
                    style={{ left: M.drag.x, top: M.drag.y }}
                    data-fl-held
                  >
                    {WORD[M.drag.tag]}
                  </span>
                ) : null}
              </>
            ) : null}
          </>
        ) : null}
      </div>
    </div>
  );
}
