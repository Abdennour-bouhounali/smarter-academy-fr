// THE WALK of a lesson of the flat world « La galerie des nombres » (`number-gallery`, gameworld/numberGallery), as a
// student, from the lesson's home to the end of the mall — this world's counterpart of `grand-zoom.mjs`.
//   E2E_BASE=http://localhost:<port> E2E_SIZE=1366x768 node apps/web/e2e/number-gallery.mjs <outDir> [--lesson=<id>]
// Played BY HAND (real keyboard and mouse): the warm-up with → held and ↑ ↓ presses — a wrong floor first, then the
// right one on the second stretch —, the first « Les portiques » (a wrong exit on purpose), and EVERY machine of the
// lesson whose step has a function in the lesson's descriptor `e2e/lessons/<id>.gallery.mjs`. A machine with no such
// function is played by « Démo ▸ » and SAID so (« NOT played by hand: <step> »). Checked on the way: the steering
// never sticks, nothing of the road moves, a wrong answer never shows the right one, nothing leaves the window.
// Then A RETURN TO THE LESSON, on a new page: a save with every step before the last machine done; → held, he rolls,
// that stop opens (a mission with no memory of the stops before it) and is played to its key by the same function.
//
// THE DESCRIPTOR (written by the lesson, never by this walk) — `apps/web/e2e/lessons/<id>.gallery.mjs`:
//   export default { machines: { <stepId>: async ({ page, w, shot, until, state, dragTo, click }) => { … } } }
// The function is called when the machine of `<stepId>` is open; it plays ALL its levels by hand, a wrong answer
// first, and returns when the machine is done (or about to be). Helpers it receives:
//   page                         the Playwright page (1366 × 768)
//   w                            the walk: `w.check(bool, label)` counts a check
//   shot(name)                   a screenshot `name` into <outDir>, after the fit check (no scroll, nothing outside)
//   until(fn, arg?, timeout?)    page.waitForFunction(fn, arg, { timeout = 30000 }); `fn` runs in the browser,
//                                where `window.__gallery.state()` is available
//   state()                      window.__gallery.state(), read from Node (its fields: e2e notes in engine.js, and
//                                the `window.__gallery` block at the end of `mountGallery`)
//   dragTo(fromSel, toSel)       a REAL drag: mouse down on the centre of the first match of `fromSel`, 10 moves,
//                                mouse up on the centre of the first match of `toSel`, then 500 ms
//   click(sel)                   page.click(sel), then 400 ms
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { createWalk, lessonUrl } from './lib/walk.mjs';

const flag = (name, fallback) =>
  process.argv.find((a) => a.startsWith(`--${name}=`))?.slice(name.length + 3) ?? fallback;
const LESSON = flag('lesson', 'notion-de-fonction');
const CHAPTER = 'organisation_gestion_donnees_fonctions';
const w = createWalk(`number-gallery-${LESSON}`);
const EXIT = ['[data-il-quit]'];
const SOUND = ['[data-il-sound]'];

const descriptorUrl = new URL(`./lessons/${LESSON}.gallery.mjs`, import.meta.url);
const DESCRIPTOR = existsSync(fileURLToPath(descriptorUrl)) ? (await import(descriptorUrl.href)).default : null;
if (!DESCRIPTOR)
  console.log(`NOTE: no descriptor e2e/lessons/${LESSON}.gallery.mjs — every machine goes by « Démo ▸ »`);
const BY_HAND = DESCRIPTOR?.machines ?? {};

await w.run(async () => {
  // `let`: the second run (a return to the lesson, at the end) opens its own page; every helper below reads this one
  let { page } = await w.student({ uid: 9437, lessonId: LESSON, url: lessonUrl(CHAPTER, LESSON) });
  const state = () => page.evaluate(() => window.__gallery.state());
  const until = (fn, arg, timeout = 30000) => page.waitForFunction(fn, arg, { timeout });
  const fits = async (label) => {
    const bad = await page.evaluate(() => {
      const out = [];
      if (document.documentElement.scrollHeight > window.innerHeight + 1) out.push('the page scrolls');
      if (document.documentElement.scrollWidth > window.innerWidth + 1) out.push('the page scrolls sideways');
      for (const el of document.querySelectorAll(
        // the mission of a stop that opts in (« La halte s’ouvre », missionHost.jsx) is checked like a machine
        '.ng-root .il-say, .ng-root .il-card > div, .ng-root .il-signbox, .ng-root .il-hud, .ng-root .il-pad, #il-mach.ng-on > *, ' +
          '#il-mission .mx-band, #il-mission .lk-root, #il-mission .mx-deck, #il-mission .mx-mviews',
      )) {
        if (!el.offsetParent && el.tagName !== 'svg') continue;
        const r = el.getBoundingClientRect();
        if (!r.width) continue;
        if (r.right > window.innerWidth + 1 || r.bottom > window.innerHeight + 1 || r.left < -1 || r.top < -1)
          out.push(`leaves the window: .${String(el.className.baseVal ?? el.className)}`);
        for (const k of el.querySelectorAll('.katex-html')) {
          const b = k.getBoundingClientRect();
          if (b.width && (b.left < r.left - 2 || b.right > r.right + 2))
            out.push(`a formula leaves .${String(el.className.baseVal ?? el.className)}`);
        }
      }
      return [...new Set(out)];
    });
    w.check(bad.length === 0, `${label}: everything fits, nothing scrolls${bad.length ? ' — ' + bad.join(' | ') : ''}`);
  };
  const shot = async (label, opts = { exit: EXIT, sound: SOUND }) => {
    await fits(label);
    await w.shot(page, label, opts);
  };
  const click = async (sel) => {
    await page.click(sel);
    await page.waitForTimeout(400);
  };
  const dragTo = async (from, to) => {
    const a = await page.locator(from).first().boundingBox();
    const b = await page.locator(to).first().boundingBox();
    if (!w.check(Boolean(a && b), `drag: ${!a ? from : to} is on screen`)) return;
    const [ax, ay, bx, by] = [a.x + a.width / 2, a.y + a.height / 2, b.x + b.width / 2, b.y + b.height / 2];
    await page.mouse.move(ax, ay);
    await page.mouse.down();
    await page.mouse.move((ax + bx) / 2, (ay + by) / 2, { steps: 5 });
    // half way: the label he holds FOLLOWS the pointer and is seen (owner, 2026-12-02: it vanished, then reappeared)
    const ghost = await page.evaluate(() => {
      const g = document.querySelector('.ng-ghost, .mx-ghost'); // the gallery's, or the atelier's in a mission
      if (!g) return null;
      const r = g.getBoundingClientRect();
      const cs = getComputedStyle(g);
      return {
        x: r.left + r.width / 2,
        y: r.top + r.height / 2,
        painted: cs.backgroundImage !== 'none' || !/rgba\(0, 0, 0, 0\)|transparent/.test(cs.backgroundColor),
        opacity: Number(cs.opacity),
      };
    });
    w.check(
      Boolean(ghost) &&
        ghost.painted &&
        ghost.opacity > 0.8 &&
        Math.hypot(ghost.x - (ax + bx) / 2, ghost.y - (ay + by) / 2) < 12,
      `drag ${from}: the label follows the pointer, painted (${JSON.stringify(ghost)})`,
    );
    if (!dragTo.shown) {
      dragTo.shown = true;
      await w.shot(page, 'a label held half way', { exit: EXIT, sound: SOUND });
    }
    await page.mouse.move(bx, by, { steps: 5 });
    await page.mouse.up();
    await page.waitForTimeout(500);
  };
  /** Where every thing of the road stands IN THE MALL (the camera taken out): it must never change. */
  const places = () =>
    page.evaluate(() => {
      const stage = document.querySelector('#il-stage');
      const R = stage.getBoundingClientRect();
      const k = R.width / parseFloat(stage.style.width);
      const cam = Number(document.querySelector('#il-things').style.transform.match(/-?[\d.]+/)[0]);
      const out = {};
      for (const e of document.querySelectorAll('.ng-thing:not(.ng-out)')) {
        const r = e.getBoundingClientRect();
        const key = [
          e.dataset.ngPortal ?? '',
          e.dataset.ngGate ?? '',
          e.dataset.ngFloor ?? '',
          e.hasAttribute('data-ng-door') ? 'door' : '',
          e.textContent.slice(0, 16),
        ].join('|');
        out[key] =
          `${Math.round((r.left + r.width / 2 - R.left) / k - cam)},${Math.round((r.top + r.height / 2 - R.top) / k)}`;
      }
      // the shapes drawn in the mall: their box in the mall's own units (the camera is on their parent)
      document.querySelectorAll('#il-cam .ng-portal, #il-cam .ng-arch, #il-cam .ng-doorframe').forEach((e, n) => {
        const b = e.getBBox();
        out[`svg${n}`] = `${Math.round(b.x)},${Math.round(b.y)},${Math.round(b.width)},${Math.round(b.height)}`;
      });
      return out;
    });
  const samePlaces = (a, b, label) => {
    const moved = Object.keys(a).filter((k) => k in b && a[k] !== b[k]);
    const svgA = Object.keys(a).filter((k) => k.startsWith('svg')).length;
    const svgB = Object.keys(b).filter((k) => k.startsWith('svg')).length;
    w.check(
      moved.length === 0 && svgA === svgB,
      `${label}: nothing of the road moved${moved.length ? ' — ' + moved.map((k) => `${k}: ${a[k]} → ${b[k]}`).join(' | ') : ''}`,
    );
  };
  /** One floor per press, until he is on floor `f`. */
  const toFloor = async (f) => {
    for (let n = 0; n < 4; n += 1) {
      const r = (await state()).rail;
      if (r === f) return;
      await page.keyboard.press(r < f ? 'ArrowUp' : 'ArrowDown');
      await page.waitForTimeout(80);
    }
    w.check((await state()).rail === f, `he reached floor ${f} with ↑ ↓`);
  };
  /** « Démo ▸ » until `pred(state)`; a picture each time the sign changes (a new level of a machine). */
  const demoUntil = async (pred, label, { shots = null, max = 160 } = {}) => {
    let sign = '';
    for (let i = 0; i < max; i += 1) {
      const s = await state();
      if (pred(s)) return true;
      if (shots) {
        const now = await page.locator('#il-signcap').innerText();
        if (now !== sign) {
          sign = now;
          await page.waitForTimeout(400);
          await shot(`${shots} — ${now.slice(0, 40)}`);
        }
      }
      await page.evaluate(() => window.__gallery.demo());
      await page.waitForTimeout(700);
    }
    w.check(false, `${label}: reached by the demo solver`);
    return false;
  };

  // —— into the mall ——
  // `?monde=galerie`: the gallery, also for a lesson whose « Jouer » now opens « Le monde réglable » (it keeps the gallery there)
  await page.waitForSelector(`[data-lesson-home="${LESSON}"]`, { timeout: 30000 });
  await page.goto(`${lessonUrl(CHAPTER, LESSON)}?monde=galerie`);
  await until(() => window.__gallery, null, 60000);
  await page.waitForTimeout(700);
  w.check(
    (await page.getAttribute('[data-gameworld]', 'data-gameworld')) === 'number-gallery',
    'the lesson opens the mall',
  );
  const steps = await page.evaluate(() => window.__gallery.steps);
  const machines = steps.filter((s) => s.machine);
  w.check(
    steps[0].quiz && machines.length >= 1,
    `the warm-up first, then machines (${steps.map((s) => `${s.id}${s.machine ? `:${s.machine}` : ''}`).join(', ')})`,
  );
  const unknown = Object.keys(BY_HAND).filter((id) => !machines.some((s) => s.id === id));
  w.check(
    unknown.length === 0,
    `the descriptor names machine steps of the lesson${unknown.length ? ` — not: ${unknown}` : ''}`,
  );
  await shot('the entrance');

  // —— the steering (owner, 2026-12-02: steering must never stick) ——
  const sNow = async () => (await state()).s;
  const s0 = await sNow();
  await page.keyboard.down('ArrowRight');
  await page.waitForTimeout(400);
  w.check((await sNow()) > s0 + 60, '→ held: he rolls forward');
  await page.keyboard.down('ArrowUp'); // → and ↑ together
  await page.waitForTimeout(300);
  await page.keyboard.up('ArrowUp');
  w.check((await state()).rail === 1, '↑ pressed while → is held: ONE floor up, and he keeps rolling');
  await page.keyboard.up('ArrowRight');
  await page.waitForTimeout(120);
  const rest = await sNow();
  await page.waitForTimeout(500);
  w.check(Math.abs((await sNow()) - rest) < 2, '→ released: he stops, even though ↑ was pressed with it');
  await page.keyboard.down('ArrowRight');
  await page.waitForTimeout(200);
  await page.evaluate(() => window.dispatchEvent(new Event('blur')));
  await page.waitForTimeout(120);
  const blurred = await sNow();
  await page.waitForTimeout(400);
  w.check(Math.abs((await sNow()) - blurred) < 2, 'the window loses the keys: he stops');
  await page.keyboard.up('ArrowRight');
  await page.keyboard.press('ArrowLeft');
  await page.waitForTimeout(300);
  w.check((await sNow()) >= blurred, '← does nothing: he never goes back');
  await toFloor(0);

  // —— the warm-up road, by hand: a wrong floor on purpose, then the right one on the second stretch ——
  await page.keyboard.down('ArrowRight');
  await until(() => window.__gallery.state().mode === 'quiz');
  const snd = (await state()).audio;
  w.check(snd.on && snd.ctx === 'running', `the first key unlocks the sound (${JSON.stringify(snd)})`);
  await until(() => window.__gallery.state().boards);
  await page.waitForTimeout(700); // the answers have dropped in
  const q0 = await state();
  const right0 = q0.boards.find((b) => b.ok).floor;
  const wrong0 = q0.boards.find((b) => !b.ok).floor;
  const rightText = await page.locator(`[data-ng-portal="0"][data-ng-floor="${right0}"]`).innerText();
  await toFloor(wrong0);
  const before = await places();
  await shot('the warm-up: three answers, one per floor');
  await until(() => window.__gallery.state().miss === 1, null, 20000);
  const afterMiss = await state();
  w.check(
    afterMiss.quiz?.k === 0 && afterMiss.quiz?.try === 1,
    'a wrong floor: counted, and the SAME question waits on the next stretch',
  );
  w.check(afterMiss.s > q0.s + 200, 'he rolled on through his portal: he never goes back');
  const marked = await page.evaluate(() => document.querySelectorAll('.ng-thing.ng-good, .ng-thing.ng-right').length);
  w.check(marked === 0, 'after a wrong answer no element shows the right one as right');
  const said = await page.locator('#il-sayt').innerText();
  w.check(
    !said.replace(/\s/g, '').includes(rightText.replace(/\s/g, '')) && !/bonne réponse/i.test(said),
    `Zéro's words do not give the answer (« ${said.slice(0, 70)}… »)`,
  );
  samePlaces(before, await places(), 'a wrong floor');
  await shot('the warm-up: a wrong floor');
  // the second stretch: the same question, dealt anew; the right floor this time
  await until(() => window.__gallery.state().boards && window.__gallery.state().quiz?.try === 1);
  await page.waitForTimeout(500);
  const q1 = await state();
  await toFloor(q1.boards.find((b) => b.ok).floor);
  await shot('the warm-up: the second stretch');
  await until(() => window.__gallery.state().quiz?.k !== 0, null, 20000);
  // the other questions, right on the first stretch
  for (let n = 0; n < 40; n += 1) {
    const s = await state();
    if (s.mode !== 'quiz') break;
    if (s.boards) await toFloor(s.boards.find((b) => b.ok).floor);
    await page.waitForTimeout(250);
  }
  await until(() => window.__gallery.state().mode === 'card', null, 60000);
  await page.keyboard.up('ArrowRight');
  const underCard = await sNow();
  await page.waitForTimeout(600);
  w.check(Math.abs((await sNow()) - underCard) < 2, 'a card is open: he does not move');
  await shot('the warm-up: its card');
  await click('#il-card [data-il-continue]');

  // —— every machine, by hand when the descriptor has it; the first gates by hand ——
  const handled = new Set();
  const notByHand = [];
  const playMachine = async (id) => {
    handled.add(id);
    await page.waitForTimeout(900);
    // a stop that opens a mission SLIDES in (mission.css, 0.65 s): « everything fits » is judged once the slide has
    // ended, however slow the machine — never on a frame of the slide
    await page.waitForFunction(
      () => [...document.querySelectorAll('.ng-mission')].every((el) => el.getAnimations().length === 0),
      null,
      { timeout: 10000 },
    );
    await shot(`machine ${id}: open`);
    if (BY_HAND[id]) {
      console.log(`… machine ${id}: played BY HAND (e2e/lessons/${LESSON}.gallery.mjs)`);
      await BY_HAND[id]({ page, w, shot, until, state, dragTo, click });
      try {
        await until(() => window.__gallery.state().mode !== 'machine', null, 20000);
        w.check(true, `machine ${id}: done by hand`);
      } catch {
        w.check(false, `machine ${id}: done by hand (it was not, 20 s after the descriptor — finished by « Démo ▸ »)`);
        await demoUntil((s) => s.mode !== 'machine', `machine ${id}`, { shots: `machine ${id} (demo)` });
      }
    } else {
      notByHand.push(id);
      console.log(`NOT played by hand: ${id} (no function for it in e2e/lessons/${LESSON}.gallery.mjs) — « Démo ▸ »`);
      await demoUntil((s) => s.mode !== 'machine', `machine ${id}`, { shots: `machine ${id} (demo)` });
    }
    await until(() => window.__gallery.state().mode === 'card', null, 10000).catch(() => {});
    await shot(`machine ${id}: its card`);
  };
  /** The gates by hand: a wrong gate in the first bank (so a wrong exit), the path's gate in the second. */
  const playGates = async () => {
    const g = (await state()).gates;
    const wrong = [0, 1, 2].find((f) => f !== g.pathFloors[0]);
    await toFloor(wrong);
    await page.waitForTimeout(800); // the gates have dropped in (0,55 s)
    const before = await places();
    await shot('the gates: two banks and a door');
    await until(() => window.__gallery.state().gates?.next === 1, null, 20000);
    const mid = await state();
    w.check(mid.chest !== String(g.start), `a gate changed his number (${g.start} → ${mid.chest})`);
    await toFloor(mid.gates.pathFloors[1]);
    await until(() => window.__gallery.state().lastGates, null, 20000);
    const out = (await state()).lastGates;
    w.check(
      !out.ok && out.val !== out.target,
      `a wrong exit: he leaves with ${out.val}, the door wanted ${out.target}`,
    );
    const said = await page.locator('#il-sayt').innerText();
    w.check(
      !/chemin|il fallait|bonne réponse/i.test(said),
      `at the door Zéro says his number and the door's, never the path (« ${said.slice(0, 80)}… »)`,
    );
    const shown = await page.evaluate(() => document.querySelectorAll('.ng-thing.ng-good, .ng-thing.ng-right').length);
    w.check(shown === 0, 'after a wrong exit no gate is shown as the right one');
    samePlaces(before, await places(), 'the gates');
    await shot('the gates: a wrong exit');
    await page.waitForTimeout(400);
  };
  let gatesByHand = false;
  const hasGates = await page.evaluate(() => window.__gallery.layout.steps.some((p) => p.portiques));

  // the first machine: rolled to by hand
  await page.keyboard.down('ArrowRight');
  await until(() => window.__gallery.state().mode === 'machine', null, 60000);
  await page.keyboard.up('ArrowRight');
  await playMachine((await state()).at);
  if ((await state()).mode === 'card') await click('#il-card [data-il-continue]');
  if (hasGates) {
    await page.keyboard.down('ArrowRight');
    await until(() => ['gates', 'machine', 'round'].includes(window.__gallery.state().mode), null, 60000);
    if ((await state()).mode === 'gates') {
      await playGates();
      gatesByHand = true;
    }
    await page.keyboard.up('ArrowRight');
  }
  w.check(!hasGates || gatesByHand, 'the first « Les portiques » played by hand');

  // —— the rest: machines as above, everything else by « Démo ▸ », a picture at each new stop ——
  // gates after a step that is NOT a machine (a lesson's opt-in `gatesAfter`): played by hand once, the RIGHT path —
  // he must leave with the door's number and its gem
  const L0 = await page.evaluate(() => window.__gallery.layout.steps);
  const roundGates = steps.map((st, k) => (!st.machine && L0[k].portiques ? k : -1)).filter((k) => k >= 0);
  const gatesHand = new Set();
  const playGatesRight = async (k) => {
    gatesHand.add(k);
    const id = steps[k].id;
    await page.keyboard.down('ArrowRight');
    await until((sid) => window.__gallery.state().gates?.step === sid, id, 30000);
    const g = (await state()).gates;
    await toFloor(g.pathFloors[0]);
    await page.waitForTimeout(800);
    await shot(`the gates after ${id}: by hand`);
    await until(() => window.__gallery.state().gates?.next === 1, null, 20000);
    await toFloor((await state()).gates.pathFloors[1]);
    await until((sid) => window.__gallery.state().lastGates?.step === sid, id, 20000);
    const out = (await state()).lastGates;
    w.check(
      out.ok && out.val === out.target,
      `the gates after ${id}: the right path by hand, he leaves with ${out.val}`,
    );
    await page.keyboard.up('ArrowRight');
    await shot(`the gates after ${id}: the door opens`);
  };
  let seen = '';
  for (let i = 0; i < 600; i += 1) {
    const s = await state();
    if (s.finished && s.mode !== 'card') break;
    if (s.mode === 'machine' && !handled.has(s.at)) {
      await playMachine(s.at);
      continue;
    }
    const due = roundGates.find(
      (k) => !gatesHand.has(k) && s.mode === 'walk' && s.stars[steps[k].id] && !s.stars[steps[k + 1].id],
    );
    if (due !== undefined) {
      await playGatesRight(due);
      continue;
    }
    const at = `${s.mode}:${s.at ?? ''}`;
    if (at !== seen && ['round', 'card', 'gates'].includes(s.mode)) {
      seen = at;
      await page.waitForTimeout(500);
      await shot(`demo — ${at}`, s.mode === 'round' ? { exit: ['[data-il-back]'] } : undefined);
    }
    await page.evaluate(() => window.__gallery.demo());
    await page.waitForTimeout(650);
  }
  const end = await state();
  w.check(end.finished, `every step has a star (${JSON.stringify(end.stars)})`);
  w.check(
    roundGates.every((k) => gatesHand.has(k)),
    `every gates after a step of rounds played by hand (${roundGates.map((k) => steps[k].id).join(', ') || 'none in this lesson'})`,
  );
  await demoUntil((s) => s.mode === 'walk' || s.mode === 'card', 'the end');
  await shot('the end of the mall');
  const hand = machines.filter((s) => handled.has(s.id) && !notByHand.includes(s.id)).length;
  console.log(
    `machines played by hand: ${hand} / ${machines.length}${notByHand.length ? ` — NOT played by hand (${notByHand.length}): ${notByHand.join(', ')}` : ''}`,
  );
  w.check(
    machines.every((s) => handled.has(s.id)),
    `every machine of the lesson was met (${machines.map((s) => s.id).join(', ')})`,
  );

  // —— A RETURN TO THE LESSON (owner's report, 2026-12-03: « the robot does not move with the arrow keys » before
  // the last stop): a save with every step before the LAST machine done, a new page, → held from where the gallery
  // puts him — he rolls, the stop opens (a mission with NO memory of the stops before it), it is played to its key ——
  const last = machines[machines.length - 1];
  const prior = steps.slice(
    0,
    steps.findIndex((s) => s.id === last.id),
  );
  const UID2 = 9438;
  const done = Object.fromEntries(prior.map((s) => [s.id, 3]));
  ({ page } = await w.student({
    uid: UID2,
    lessonId: LESSON,
    url: lessonUrl(CHAPTER, LESSON),
    seed: {
      [`u_${UID2}_smarter_world_${LESSON}`]: {
        v: 1,
        stage: prior.length,
        keys: [],
        keysEver: [],
        finished: false,
        yard: { stars: done, gems: {}, best: {}, wallet: 0, slips: [] },
        at: Date.now(),
      },
    },
  }));
  await page.goto(`${lessonUrl(CHAPTER, LESSON)}?monde=galerie`);
  await until(() => window.__gallery, null, 60000);
  await page.waitForTimeout(700);
  const r0 = await state();
  w.check(
    r0.mode === 'walk' && prior.every((s) => r0.stars[s.id] === 3) && !r0.stars[last.id],
    `return: the save is read — ${prior.map((s) => s.id).join(', ')} done, ${last.id} waits (${JSON.stringify(r0.stars)})`,
  );
  await shot(`return: before ${last.id}`);
  await page.keyboard.down('ArrowRight');
  await page.waitForTimeout(300);
  w.check((await state()).s > r0.s, `return: → held, he rolls (${r0.s} → ${(await state()).s})`);
  await until(() => ['machine', 'gates'].includes(window.__gallery.state().mode), null, 30000);
  // a lesson that opts in (`yard.gatesOnReturn`, its descriptor says `gatesOnReturn: true`) puts him BEFORE the gates
  // of the gap: the stop is reached through its game
  const viaGates = (await state()).mode === 'gates';
  if (DESCRIPTOR?.gatesOnReturn)
    w.check(viaGates, `return: he meets the gates of the gap before ${last.id} first (${(await state()).mode})`);
  if (viaGates) {
    await playGates();
    await until(() => window.__gallery.state().mode === 'machine', null, 30000);
  }
  await page.keyboard.up('ArrowRight');
  w.check((await state()).at === last.id, `return: the stop ${last.id} opens (${(await state()).at})`);
  handled.delete(last.id);
  await playMachine(last.id);
  const r1 = await state();
  w.check(r1.stars[last.id] >= 1, `return: ${last.id} played to its key (${JSON.stringify(r1.stars)})`);
  if (r1.mode === 'card') await click('#il-card [data-il-continue]');
  await page.keyboard.down('ArrowRight');
  const r2 = (await state()).s;
  await page.waitForTimeout(400);
  w.check((await state()).s > r2, 'return: after the stop, → rolls him on');
  await page.keyboard.up('ArrowRight');

  // —— THE PLAN (owner, 2026-12-03: « the card design lost the adventure design »): an adventure map, not a list ——
  /** Plays « Démo ▸ » until he walks again (a card is closed by its button). */
  const toWalk = async () => {
    for (let n = 0; n < 200; n += 1) {
      const s = await state();
      if (s.mode === 'walk') return;
      if (s.mode === 'card') await click('#il-card [data-il-continue]');
      else await page.evaluate(() => window.__gallery.demo());
      await page.waitForTimeout(500);
    }
  };
  await toWalk();
  const openPlan = async () => {
    await click('[data-il-map]');
    await until(() => document.querySelector('#il-card [data-ng-map]'), null, 5000);
  };
  await openPlan();
  const plan = await page.evaluate(() => ({
    rows: document.querySelectorAll('#il-card .il-maprow').length,
    places: [...document.querySelectorAll('#il-card [data-ng-place]')].map((b) => ({
      id: b.dataset.ngPlace,
      state: b.dataset.ngState,
      open: !b.disabled,
    })),
    gates: document.querySelectorAll('#il-card [data-ng-map-gate]').length,
    zero: Boolean(document.querySelector('#il-card [data-ng-map-zero]')),
  }));
  const gapsWithGates = (await page.evaluate(() => window.__gallery.layout.steps)).filter((p) => p.portiques).length;
  w.check(
    plan.rows === 0 && plan.places.length === steps.length && plan.zero && plan.gates === gapsWithGates,
    `the plan is a map: ${plan.places.length} places on the road, ${plan.gates} gates, Zéro on it, no list of rows`,
  );
  const r3 = await state();
  w.check(
    plan.places.every((p, k) => p.open === (Boolean(r3.stars[steps[k].id]) || p.state === 'next')),
    `the plan: a place is open when it is done or the next one (${plan.places.map((p) => `${p.id}:${p.state}${p.open ? '' : '·shut'}`).join(' ')})`,
  );
  await shot('the plan of the gallery', { exit: ['#il-card [data-il-continue]'], sound: SOUND });

  // —— GOING BACK REPLAYS THE ROAD (owner, 2026-12-03: « it must show up »): back to the FIRST machine, then the
  // SECOND opens too as he rolls on — its mission or its machine, never ridden past ——
  const [m1, m2] = machines;
  await click(`#il-card [data-ng-place="${m1.id}"]`);
  const best = (await state()).stars;
  let mission1 = false;
  let sawGates = false;
  for (let n = 0; n < 300; n += 1) {
    const s = await state();
    if (s.mode === 'machine' && s.at === m1.id && !mission1)
      mission1 = await page.evaluate(() => Boolean(document.querySelector('#il-mission')));
    if (s.mode === 'gates') sawGates = true;
    if (s.mode === 'machine' && s.at === m2.id) break;
    if (s.mode === 'machine') {
      // the replayed stop, by « Démo ▸ » at the pace the walk uses everywhere (a run must end before the next press)
      await demoUntil((x) => x.mode !== 'machine', `replay ${s.at}`);
      continue;
    }
    if (s.mode === 'walk') {
      await page.keyboard.down('ArrowRight');
      await page.waitForTimeout(400);
      await page.keyboard.up('ArrowRight');
    } else if (s.mode === 'card') await click('#il-card [data-il-continue]');
    else {
      await page.evaluate(() => window.__gallery.demo());
      await page.waitForTimeout(650);
    }
  }
  const r4 = await state();
  w.check(
    r4.mode === 'machine' && r4.at === m2.id,
    `replay: after ${m1.id}, the stop ${m2.id} opens again (${r4.mode} ${r4.at})`,
  );
  if (mission1)
    w.check(
      await page.evaluate(() => Boolean(document.querySelector('#il-mission'))),
      `replay: ${m2.id} opens its MISSION, as ${m1.id} did`,
    );
  if (L0[steps.findIndex((x) => x.id === m1.id)].portiques)
    w.check(sawGates, `replay: the gates after ${m1.id} were played again on the way`);
  await page.waitForTimeout(800);
  await shot(`replay: ${m2.id} opens again`);
  await demoUntil((s) => s.mode !== 'machine', `replay ${m2.id}`);
  const r5 = await state();
  w.check(
    Object.keys(best).every((k) => (r5.stars[k] ?? 0) >= best[k]),
    `replay: no star went down (${JSON.stringify(best)} → ${JSON.stringify(r5.stars)})`,
  );

  // —— « Recommencer la leçon »: asked once (Annuler keeps everything), then the world starts again ——
  await toWalk();
  await openPlan();
  await click('#il-card [data-il-restart]');
  const asked = await page.evaluate(() => {
    const c = document.querySelector('#il-card [data-ng-confirm]');
    return c && !c.hidden ? c.innerText : '';
  });
  w.check(
    /Tu recommences la leçon depuis le début/.test(asked),
    `restart: asked once first (« ${asked.slice(0, 60)}… »)`,
  );
  await shot('the plan: restart asked', { exit: ['#il-card [data-il-restart-no]'], sound: SOUND });
  await click('#il-card [data-il-restart-no]');
  const kept = await state();
  w.check(Object.keys(kept.stars).length === Object.keys(r5.stars).length, 'restart: « Annuler » keeps every star');
  await click('#il-card [data-il-restart]');
  await click('#il-card [data-il-restart-yes]');
  await page.waitForTimeout(400);
  const fresh = await state();
  const saved = await page.evaluate(
    ([uid, id]) => JSON.parse(localStorage.getItem(`u_${uid}_smarter_world_${id}`) || 'null'),
    [UID2, LESSON],
  );
  w.check(
    fresh.mode === 'walk' && Object.keys(fresh.stars).length === 0 && fresh.s < 400 && fresh.wallet === 0,
    `restart: Zéro at the start, no star (${JSON.stringify(fresh.stars)}, s = ${fresh.s})`,
  );
  w.check(
    saved && Object.keys(saved.yard?.stars ?? {}).length === 0 && saved.stage === 0,
    `restart: the world's save is written empty (${JSON.stringify(saved?.yard?.stars)}, stage ${saved?.stage})`,
  );
  await shot('restart: the start again');
  await page.keyboard.down('ArrowRight');
  await page.waitForTimeout(500);
  await page.keyboard.up('ArrowRight');
  w.check((await state()).s > fresh.s, 'restart: → rolls him from the start');
});
