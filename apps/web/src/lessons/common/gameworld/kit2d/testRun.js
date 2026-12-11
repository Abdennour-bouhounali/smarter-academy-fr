/**
 * KIT2D — THE TEST RUN: the prerequisite check-up and the last round as PLAY, Ligne Express's own `parcelRun`, moved
 * whole into the kit (owner, 2026-12-08: « the pre requis and also the final test must use the same of the prototpe …
 * for all lessons »). Owner: « test the knowledge, not the speed » (2026-12-06); « the robot must be walking and the
 * answers must move too with him until he chose the correct answer » (2026-12-07).
 *
 * For each question { q, gates: [{ text, right, why }], voice }: first a short stretch of road (cones to jump,
 * grignoteurs to stomp, a bolt in the air: fun, never a grade), then the three answers fly in from the right as PARCELS
 * ON BALLOONS and TRAVEL WITH HIM: the road never stops, the parcels sway beside him as long as he needs — no clock, no
 * speed control. He rides under one (← →) and jumps (Space, ↑) to catch it, or clicks it, or presses 1 2 3. A wrong
 * parcel is marked (never the right one), loses its balloon and falls behind, Zéro says why, and the others keep
 * travelling until he catches the right one. `onAnswer(i, ok, gate, tries)` after each catch (`tries` = 1 on his first);
 * only the first try is scored, by the scene.
 *
 *   const run = createParcelRun(env, { segment, from, count, item, counter, onAnswer, onEnd });   (`from`: the question he comes back to)
 *   env = { P, world (kit2d/ride.js › createRoad().world), fx (createFx), rand, el, tex, stage, items, gates, FW(),
 *           ask, say, voice, afterVoice, later, sfx, fresh, gain(n), cheer(mood), rider, foeArt ({ bot, cone, bolt } svg, default `runFoes(P)`), noFoes(),
 *           aided(segment, key) (an answer after the fiche was opened), onCargo(n) (his parcels so far), onLive(wave),
 *           hint (the first question's sentence), waiting (the ask line while the stretch runs) }
 *   run.update(dt) · key(e) · keyUp(e) · tap(e) · leave() · phase() · stats · live()
 * The world draws its rider from `world` and its decor; the parcels, the road's foes and their states are the kit's
 * (`rideCss.js`). PURE parts: `stretchPlan`, `createAnswerBook`.
 */
import { KIT_SAY } from './feedback';
import { GRAVITY, JUMP, LANES, ZX } from './ride';

/** Zéro's size on the screen: half his width, and how high his head is over the ground. */
const HALF = 62;
const TALL = 116;
/** The parcels hang this high (the bottom of their box): he catches one when his head reaches it. */
const HANG = 444;
const GROUND = LANES[2];
export const RUN = { HALF, TALL, HANG, GROUND };

/** The road's things in a test run, Ligne Express's drawings (a world may draw its own): a « grignoteur » — a little
 * battery-eating bot that rolls towards him, he stomps it (+⚡) or jumps over it —, a cone, a bolt in the air. */
export const runFoes = (P) => ({
  bot: `<g class="${P}-foe"><ellipse cy="-2" rx="26" ry="6" fill="#16203d" opacity=".15"/><g class="${P}-foe__body"><circle cy="-26" r="24" fill="#8b93b8" stroke="#16203d" stroke-width="3"/><path d="M-24 -26 a24 24 0 0 1 48 0 Z" fill="#6c7499"/><circle cx="-8" cy="-30" r="8" fill="#fff" stroke="#16203d" stroke-width="2.5"/><circle cx="-10" cy="-30" r="3.5" fill="#e0405e"/><path d="M2 -16 h14 M4 -12 h10" stroke="#16203d" stroke-width="2.5" stroke-linecap="round"/><path d="M-6 -50 l-4 -10 M6 -50 l6 -9" stroke="#16203d" stroke-width="3" stroke-linecap="round"/><circle cx="-10" cy="-61" r="3.5" fill="#ffd25e" stroke="#16203d" stroke-width="2"/><circle cx="12" cy="-60" r="3.5" fill="#ffd25e" stroke="#16203d" stroke-width="2"/></g></g>`,
  cone: '<g><ellipse cy="-1" rx="22" ry="5" fill="#16203d" opacity=".15"/><path d="M-16 0 L0 -44 L16 0 Z" fill="#ff8a5c" stroke="#16203d" stroke-width="3"/><rect x="-21" y="-4" width="42" height="7" rx="3" fill="#16203d"/><path d="M-9 -20 h18" stroke="#fff" stroke-width="5"/></g>',
  bolt: `<g class="${P}-foe__bolt"><circle r="18" fill="#ffd25e" stroke="#16203d" stroke-width="3"/><path d="M3 -11 L-6 2 H1 L-3 12 L7 -2 H0 Z" fill="#16203d"/></g>`,
});

/**
 * What he meets between question i and i + 1: one obstacle for the first ones, up to three (a grignoteur or a cone) —
 * and a bolt in the air. « Tests sans obstacles » (the pause, decision 4): the bolt only. PURE (given `rand`).
 */
export function stretchPlan(i, { noFoes = false, rand = Math.random } = {}) {
  const n = noFoes ? 0 : Math.min(3, 1 + Math.floor(i / 3));
  const list = [];
  for (let k = 0; k < n; k += 1) list.push({ kind: rand() < 0.6 ? 'bot' : 'cone', at: ZX + 900 + k * 440 });
  list.push({ kind: 'bolt', at: ZX + 700 + Math.floor(rand() * 2) * 440, high: 150 });
  return list;
}

/**
 * THE ANSWERS' BOOK, PURE: only his first try on a question counts; a right answer after a missed question is a
 * « Rebond » (the score only goes up); `before`: his first tries when he comes back to the run. `answer(i, ok)` → { first, tries, rebound }; `firsts` his first tries in order.
 */
export function createAnswerBook(before = []) {
  const tries = new Map(before.map((_, i) => [i, 1]));
  const firsts = [...before];
  return {
    firsts,
    answer(i, ok) {
      const t = (tries.get(i) ?? 0) + 1;
      tries.set(i, t);
      const first = t === 1;
      const rebound = first && ok && firsts.length > 0 && firsts.at(-1) === false;
      if (first) firsts.push(ok);
      return { first, tries: t, rebound };
    },
    right: () => firsts.filter(Boolean).length,
  };
}

export function createParcelRun(env, { segment, from = 0, count, item, counter, onAnswer, onEnd }) {
  const { P, world, fx, rand, el, tex, stage, items, later, sfx, ask, say, afterVoice } = env;
  let i = from - 1;
  let phase = 'idle';
  let wait = 0.5;
  let vy = 0;
  let auto = -1;
  let wave = null;
  let things = [];
  let parcels = [];
  let invulnerable = 0;
  let tries = 0;
  let clock = 0;
  let cargo = from;
  const CRUISE = 170; // the road's pace while the parcels travel with him
  const held = { l: false, r: false };
  const stats = { jumps: 0, stomps: 0, bumps: 0, cleared: 0, bolts: 0 };
  env.onCargo?.(from);
  const help = el(
    `<p class="${P}-run-help" data-${P}-run-help><kbd>Espace</kbd> ou <kbd>↑</kbd> sauter · <kbd>←</kbd><kbd>→</kbd> avancer · ou clique sur un colis</p>`,
  );
  stage.appendChild(help);
  const grounded = () => world.jumpY <= 0 && vy <= 0;
  const jump = () => {
    if (!grounded() || phase === 'caught' || phase === 'done') return;
    vy = JUMP;
    world.sq = -0.2;
    stats.jumps += 1;
    sfx.jump();
  };
  const clearThings = () => {
    things.forEach((t) => t.g.remove());
    things = [];
  };
  const next = () => {
    i += 1;
    parcels.forEach((p) => p.out || p.node.classList.add('is-gone'));
    const old = parcels;
    later(() => old.forEach((p) => p.node.remove()), 500);
    parcels = [];
    tries = 0;
    if (i >= count) {
      phase = 'done';
      env.onLive?.(null);
      clearThings();
      help.remove();
      world.target = 80;
      afterVoice(onEnd); // « 7 bonnes réponses ! » said to the end before the scene changes
      return;
    }
    wave = item(i);
    env.onLive?.(wave);
    env.fresh();
    // the question comes WITH its answers (owner, 2026-12-07: « the question and the answers must appear together in
    // one moment »): while the fun stretch runs, only the counter
    ask(env.waiting ?? '🚲 La question arrive avec ses colis…', counter(i));
    clearThings();
    stretchPlan(i, { noFoes: env.noFoes(), rand }).forEach((s) => {
      const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
      g.innerHTML = (env.foeArt ?? runFoes(P))[s.kind];
      g.dataset[`${P}Foe`] = s.kind;
      items.appendChild(g);
      things.push({ ...s, g, x: s.at, done: false, y: GROUND - (s.high ?? 0) });
    });
    world.target = 280;
    phase = 'run';
  };
  /** The road goes on: the three answers fly in from the right on their balloons, A B C, and ride along with him. */
  const hang = () => {
    phase = 'choose';
    world.target = CRUISE;
    clearThings();
    ask(wave.q, counter(i), wave.voice ?? ''); // the question, at the moment its parcels fly in
    const FW = env.FW();
    const left = Math.round(FW / 2 - 200); // A is out of his reach where he rides: no catch by accident
    parcels = wave.gates.map((g, k) => {
      const node = el(`<button class="${P}-parcel" data-${P}-parcel="${k}" style="left:${left + k * 290 - 125}px">
          <svg class="${P}-parcel__balloon" viewBox="-40 -50 80 120" aria-hidden="true"><path d="M0 34 q-6 14 4 22 q8 8 -2 14" fill="none" stroke="#5b6588" stroke-width="2"/><ellipse cy="-4" rx="30" ry="36" fill="${['#ff8fb1', '#7ec8ff', '#ffd25e'][k]}" stroke="#16203d" stroke-width="3"/><path d="M-4 32 h8 l-4 6 Z" fill="#16203d"/><ellipse cx="-11" cy="-18" rx="7" ry="11" fill="#fff" opacity=".55"/></svg>
          <span class="${P}-parcel__box"><b class="${P}-parcel__k">${'ABC'[k]}</b><span class="${P}-parcel__t">${tex(g.text)}</span></span></button>`);
      node.onclick = (e) => {
        e.stopPropagation();
        choose(k);
      };
      env.gates.appendChild(node);
      // `off`: how far right of its place it still is (it flies in); `x`: where it is now, sway included
      const base = left + k * 290;
      const off = FW - base + 160 + k * 140;
      node.style.translate = `${off}px 0`;
      return { node, k, base, off, x: base + off, gate: g, out: false, ready: false, drift: 0 };
    });
    // the question is read when its answers fly in, after « Bonne réponse ! » if he is still saying it; the first
    // time, how to catch a parcel
    if (i === 0)
      say(env.hint ?? KIT_SAY.runHint, '', {
        // Ligne Express names its own line `run-hint`; a kit2d lesson the kit's (`feedback.js`): a lesson has one, the other is skipped
        voice: [wave.voice, 'run-hint', 'kit-runHint'].filter(Boolean),
        queue: true,
      });
    else if (wave.voice) env.voice.then([wave.voice]);
  };
  /** The parcels ride along: in from the right, then a slow sway beside him; a dropped one falls behind. */
  const carry = (dt) => {
    clock += dt;
    parcels.forEach((p) => {
      if (p.out) {
        p.drift -= world.speed * dt;
        p.node.style.translate = `${(p.x - p.base + p.drift).toFixed(1)}px 0`;
        return;
      }
      if (p.caught) return;
      p.off += (0 - p.off) * Math.min(1, dt * 2.4);
      if (!p.ready && p.off < 24) {
        p.ready = true;
        p.node.classList.add('is-ready');
      }
      // a gentle sway, neighbours nearly in step: two boxes (250 px on a 290 px pitch) never touch
      p.x = p.base + p.off + Math.sin(clock * 1.3 + p.k * 1.1) * 14;
      p.node.style.translate = `${(p.x - p.base).toFixed(1)}px 0`;
    });
  };
  const choose = (k) => {
    if (phase !== 'choose' || !parcels[k] || parcels[k].out) return;
    auto = k;
  };
  const catchIt = (k) => {
    auto = -1;
    tries += 1;
    const p = parcels[k];
    const ok = p.gate.right;
    p.node.classList.add(ok ? 'is-right' : 'is-wrong', 'is-caught');
    vy = Math.min(vy, 0);
    if (tries === 1) env.aided?.(segment, `${segment}-${i + 1}`);
    if (ok) {
      phase = 'caught';
      p.caught = true;
      sfx.good();
      fx.burst(p.x, HANG - 40, '');
      // his parcel goes into his cargo: it fills up as the test goes
      fx.fly(p.x, HANG - 30, '📦', [world.x + 40, GROUND - 90]);
      later(() => {
        cargo += 1;
        env.onCargo?.(cargo);
      }, 520);
      onAnswer(i, ok, p.gate, tries);
      wait = 1.1;
      return;
    }
    // HIS parcel only: it loses its balloon and falls behind; the others keep riding with him
    p.out = true;
    sfx.bad();
    fx.shake(p.node);
    later(() => p.node.classList.add('is-dropped'), 420);
    later(() => p.node.remove(), 1700);
    onAnswer(i, ok, p.gate, tries);
  };
  return {
    stats,
    update(dt) {
      // his body: the jump, and his ride across the road while the world stands still
      if (world.jumpY > 0 || vy > 0) {
        vy -= GRAVITY * dt;
        world.jumpY = Math.max(0, world.jumpY + vy * dt);
        if (world.jumpY <= 0) {
          vy = 0;
          world.sq = 0.24;
          fx.puff(world.x, GROUND);
          if (phase !== 'idle') sfx.tap();
        }
      }
      invulnerable = Math.max(0, invulnerable - dt);
      let move = 0;
      if (phase === 'choose' || phase === 'caught') carry(dt);
      if (phase === 'choose' && auto >= 0) {
        const dx = parcels[auto].x - world.x;
        move = Math.abs(dx) < 6 ? 0 : Math.sign(dx);
        if (Math.abs(dx) < 14 && parcels[auto].ready) jump();
      } else if (phase === 'choose') move = (held.r ? 1 : 0) - (held.l ? 1 : 0);
      if (phase === 'choose') {
        // the road goes on under him; ← → move him along it, beside his parcels
        world.x = Math.max(HALF + 20, Math.min(env.FW() - HALF - 20, world.x + move * 460 * dt));
        world.roll = move * 460;
        // a catch: his head reaches the bottom of a parcel he is under (one that has arrived, not one he dropped)
        if (GROUND - world.jumpY - TALL <= HANG + 4) {
          const k = parcels.findIndex((p) => p.ready && !p.out && Math.abs(p.x - world.x) < 130);
          if (k >= 0) catchIt(k);
        }
      } else {
        world.roll = 0;
        if (phase === 'run') world.x += (ZX - world.x) * Math.min(1, dt * 3);
      }
      if (phase === 'idle') {
        wait -= dt;
        if (wait <= 0) next();
        return;
      }
      if (phase === 'caught') {
        wait -= dt;
        if (wait <= 0) next();
        return;
      }
      if (phase !== 'run') return;
      // the stretch: cones, grignoteurs, a bolt in the air
      things.forEach((t) => {
        const rolling = t.kind === 'bot' && !t.done;
        t.x -= (world.speed + (rolling ? 80 : 0)) * dt;
        if (rolling)
          t.g
            .querySelector(`.${P}-foe__body`)
            ?.setAttribute('transform', `rotate(${((-t.x * 0.6) % 360).toFixed(1)} 0 -26)`);
        t.g.setAttribute('transform', `translate(${t.x.toFixed(1)} ${t.y})${t.squash ? ' scale(1.3 .35)' : ''}`);
        if (t.done) return;
        const dx = Math.abs(t.x - world.x);
        if (t.kind === 'bolt') {
          if (dx < HALF && world.jumpY > 60) {
            t.done = true;
            t.g.classList.add('is-taken');
            stats.bolts += 1;
            sfx.bolt();
            env.gain(1);
            fx.fly(t.x, t.y);
          } else if (t.x < world.x - HALF) t.done = true;
          return;
        }
        if (dx < HALF - 8) {
          if (t.kind === 'bot' && world.jumpY > 8 && world.jumpY < 80 && vy < 0) {
            // stomped!
            t.done = true;
            t.squash = true;
            stats.stomps += 1;
            vy = 620;
            sfx.stomp();
            env.gain(1);
            fx.burst(t.x, GROUND - 40, '+1 ⚡');
          } else if (world.jumpY < 36 && !invulnerable) {
            // a bump costs nothing (decision 6: the score only goes up)
            t.done = true;
            stats.bumps += 1;
            invulnerable = 0.8;
            sfx.bump();
            fx.shake(env.rider);
            env.cheer('bad');
            t.g.classList.add('is-hit');
          }
        } else if (t.x < world.x - HALF) {
          t.done = true;
          stats.cleared += 1;
        }
      });
      if (things.every((t) => t.x < world.x - 160 || t.g.classList.contains('is-taken')) && grounded()) hang();
    },
    key(e) {
      if ([' ', 'ArrowUp', 'w', 'W', 'z', 'Z'].includes(e.key)) {
        e.preventDefault();
        if (!e.repeat) jump();
      } else if (['ArrowLeft', 'q', 'Q', 'a', 'A'].includes(e.key)) {
        held.l = true;
        auto = -1;
        e.preventDefault();
      } else if (['ArrowRight', 'd', 'D'].includes(e.key)) {
        held.r = true;
        auto = -1;
        e.preventDefault();
      } else if (['1', '2', '3'].includes(e.key)) choose(Number(e.key) - 1);
    },
    keyUp(e) {
      if (['ArrowLeft', 'q', 'Q', 'a', 'A'].includes(e.key)) held.l = false;
      if (['ArrowRight', 'd', 'D'].includes(e.key)) held.r = false;
    },
    tap(e) {
      if (e.target.closest(`button, .${P}-card, .${P}-top, .${P}-modal, .${P}-parcel`)) return;
      jump();
    },
    leave() {
      world.x = ZX;
      world.jumpY = 0;
      world.roll = 0;
      env.onLive?.(null);
      env.onCargo?.(0);
    },
    phase: () => phase,
    /** The index of the right parcel of the question on screen (a test's handle), or −1. */
    right: () => (phase === 'choose' ? parcels.findIndex((p) => p.gate.right) : -1),
  };
}
