// THE WALK of a lesson of the flat world « Le monde réglable » (`tunable-world`, gameworld/tunable), as a student,
// from the lesson's home to the end of the road — this world's counterpart of `number-gallery.mjs`.
//   E2E_BASE=http://localhost:<port> E2E_SIZE=1366x768 node apps/web/e2e/tunable-world.mjs <outDir> [--lesson=<id>]
// Every place whose id has a function in the lesson's descriptor `e2e/lessons/<id>.tunable.mjs` is played BY HAND (real
// keyboard and mouse, a wrong announcement first); the others — the written answers, the brevet, the fiche — by
// « Démo ▸ », and SAID so. Checked on the way: the ride is always forward and a held key never sticks, nothing leaves the
// window, a place won shows its card, the road map lights the places done, « Recommencer la leçon » asks first and
// « Annuler » changes nothing, a first try posts evidence; the lesson's previous world opens at `?monde=galerie`.
//
// THE DESCRIPTOR — `apps/web/e2e/lessons/<id>.tunable.mjs`:
//   export default { places: { <placeId>: async (h) => { … } }, examples?: { <placeId>: RegExp }, keptWorld?: { … } }
//   `examples`: what « Ton exemple » of a place's lesson window must show after this walk — HIS last launch there, not
//   the window's default (tested on the TeX sources of its formulas, joined by « | », then its plain text)
//   `keptWorld.seed`: a save of the kept world written in the lesson's FIRST save before the walk starts; the road must
//   leave it byte for byte (one save slot per world, `kit/saveSync.js`), and the kept world, opened after the road,
//   shows `stars` (its dev handle: `window.__gallery` or `window.__world`); the road's own slot stays as it was.
// called when the place is open; it plays every goal of the place and returns when the place is won (its card). `h`:
//   page, w, shot(name), until(fn, arg?, timeout?), state() (window.__tunable.state()), scene() (its `.scene`),
//   click(sel), dragTo(fromSel, toSel), press(key, n?), typeNumber(n) (⌫ ×4 then the digits), pull() (Entrée, then the
//   run to its end), idle() (no run playing), theme() (toggles light / dark)
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { createWalk, lessonUrl } from './lib/walk.mjs';

const flag = (name, fallback) =>
  process.argv.find((a) => a.startsWith(`--${name}=`))?.slice(name.length + 3) ?? fallback;
const LESSON = flag('lesson', 'notion-de-fonction');
const CHAPTER = flag('chapter', 'organisation_gestion_donnees_fonctions');
const w = createWalk(`tunable-world-${LESSON}`);
const EXIT = ['[data-tw-quit]'];
const SOUND = ['[data-tw-sound]'];

const descriptorUrl = new URL(`./lessons/${LESSON}.tunable.mjs`, import.meta.url);
const DESCRIPTOR = existsSync(fileURLToPath(descriptorUrl)) ? (await import(descriptorUrl.href)).default : null;
if (!DESCRIPTOR) console.log(`NOTE: no descriptor e2e/lessons/${LESSON}.tunable.mjs — every place goes by « Démo ▸ »`);
const BY_HAND = DESCRIPTOR?.places ?? {};

await w.run(async () => {
  const UID = 9561;
  // one save slot per world (`kit/saveSync.js`): the lesson's first save is the kept world's, the road has its own
  const FIRST = `u_${UID}_smarter_world_${LESSON}`;
  const ROAD_SLOT = `${FIRST}@tunable-world`;
  const seeded = DESCRIPTOR?.keptWorld?.seed ?? null;
  const { page } = await w.student({
    uid: UID,
    lessonId: LESSON,
    url: lessonUrl(CHAPTER, LESSON),
    seed: seeded ? { [FIRST]: seeded } : {},
  });
  const raw = (key) => page.evaluate((k) => localStorage.getItem(k), key);
  const state = () => page.evaluate(() => window.__tunable.state());
  const scene = async () => (await state()).scene;
  const until = (fn, arg, timeout = 30000) => page.waitForFunction(fn, arg, { timeout });
  const fits = async (label) => {
    const bad = await page.evaluate(() => {
      const out = [];
      if (document.documentElement.scrollHeight > window.innerHeight + 1) out.push('the page scrolls');
      if (document.documentElement.scrollWidth > window.innerWidth + 1) out.push('the page scrolls sideways');
      const scene = document.querySelector('.tw-scene')?.getBoundingClientRect();
      for (const el of document.querySelectorAll(
        '.tw-hud > *, .tw-formula, .tw-dock > *, .tw-say, .tw-launch, .tw-card, .tw-spot, .tw-spot__lesson, .wu-count, .wu-keys, .fl-root *, .rd-root *, .rh-root *, .lk-root *, .sc-root *, .mt-root *',
      )) {
        if (!el.getClientRects().length) continue;
        // KaTeX draws a root sign as an SVG 400 em wide that its own span clips: the drawing is not what is seen
        if (el.closest('.katex svg')) continue;
        const r = el.getBoundingClientRect();
        if (!r.width) continue;
        const name = String(el.className.baseVal ?? el.className).split(' ')[0];
        if (r.right > window.innerWidth + 1 || r.bottom > window.innerHeight + 1 || r.left < -1 || r.top < -1)
          out.push(`leaves the window: .${name}`);
        // a thing of the scene stays in the scene (the held chip and the ask bubble's tail excepted)
        if (
          scene &&
          el.closest('.fl-root, .rd-root, .rh-root, .lk-root, .sc-root, .mt-root') &&
          !el.closest('.fl-held, .katex')
        ) {
          if (
            r.left < scene.left - 2 ||
            r.right > scene.right + 2 ||
            r.top < scene.top - 2 ||
            r.bottom > scene.bottom + 2
          )
            out.push(`leaves the scene: .${name}`);
        }
      }
      // a speech bubble or a shop's sign never covers an arch's label, the till or another bubble
      const rects = (sel) =>
        [...document.querySelectorAll(sel)]
          .filter((e) => e.getClientRects().length)
          .map((e) => e.getBoundingClientRect());
      const meet = (a, b) =>
        a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1;
      const talk = rects('.fl-ask, .fl-board.is-sign, .bb-ask, .rd-ask, .rh-ask, .lk-ask, .sc-ask, .mt-ask, .st-ask');
      const things = rects(
        '.fl-plate, .fl-till, .bb-plate, .bb-till, .rd-ctl, .lk-plate, .lk-mine-flag, .sc-bar, .sc-read, .mt-bar, .mt-read, .mt-table, .lk-table, .st-board, .st-chip, .lv-bar, .lv-tag, .un-card, .sv-sign, .sv-machine, .sv-watch, .sv-ticket, .sv-sheet',
      );
      talk.forEach((a, i) => {
        if (things.some((b) => meet(a, b))) out.push('a bubble or a sign covers an arch label or the till');
        if (talk.slice(i + 1).some((b) => meet(a, b))) out.push('two bubbles overlap');
      });
      return [...new Set(out)];
    });
    w.check(bad.length === 0, `${label}: everything fits, nothing scrolls${bad.length ? ' — ' + bad.join(' | ') : ''}`);
  };
  /** A picture: of a still scene (nobody walking in or out, no run), unless `now` (a run caught in the middle). */
  const shot = async (label, { now = false } = {}) => {
    if (!now)
      await page
        .waitForFunction(
          () => {
            const sc = window.__tunable?.state().scene;
            return !sc || (sc.settled && !sc.running);
          },
          null,
          { timeout: 8000 },
        )
        .catch(() => console.log(`note: « ${label} » taken while the scene still moves`));
    await fits(label);
    await w.shot(page, label, { exit: EXIT, sound: SOUND });
  };
  const click = async (sel) => {
    await page.click(sel);
    await page.waitForTimeout(250);
  };
  const press = async (key, n = 1) => {
    for (let i = 0; i < n; i += 1) {
      await page.keyboard.press(key);
      await page.waitForTimeout(60);
    }
  };
  const typeNumber = async (n) => {
    await press('Backspace', 4);
    for (const d of String(n)) await press(d);
  };
  const idle = () => until(() => !window.__tunable.state().scene?.running, null, 30000);
  const pull = async () => {
    await press('Enter');
    await page.waitForTimeout(300);
    await idle();
    await page.waitForTimeout(300);
  };
  const theme = () => click('[data-tw-theme]');
  const dragTo = async (from, to) => {
    const a = await page.locator(from).first().boundingBox();
    const b = await page.locator(to).first().boundingBox();
    if (!w.check(Boolean(a && b), `drag: ${!a ? from : to} is on screen`)) return;
    const [ax, ay, bx, by] = [a.x + a.width / 2, a.y + a.height / 2, b.x + b.width / 2, b.y + b.height / 2];
    await page.mouse.move(ax, ay);
    await page.mouse.down();
    await page.mouse.move((ax + bx) / 2, (ay + by) / 2, { steps: 6 });
    const held = await page.evaluate(() => {
      const g = document.querySelector('[data-fl-held]');
      if (!g) return null;
      const r = g.getBoundingClientRect();
      return { x: r.left + r.width / 2, y: r.top + r.height / 2, o: Number(getComputedStyle(g).opacity) };
    });
    w.check(
      Boolean(held) && held.o > 0.8 && Math.hypot(held.x - (ax + bx) / 2, held.y - (ay + by) / 2) < 14,
      `drag ${from}: the module he holds follows the pointer (${JSON.stringify(held)})`,
    );
    await page.mouse.move(bx, by, { steps: 6 });
    await page.mouse.up();
    await page.waitForTimeout(400);
  };
  const H = { page, w, shot, until, state, scene, click, dragTo, press, typeNumber, pull, idle, theme };

  /** The place `id` is open and its scene ready (after the ride). */
  const reach = async (id) => {
    await until((pid) => {
      const s = window.__tunable.state();
      return s.place === pid && s.phase !== 'ride' && !s.card;
    }, id);
    await page.waitForTimeout(500);
  };
  /**
   * A RIDE between two places (owner, 2026-12-03): sampled ≥ 10 times, exactly ONE Zéro is visible at every sample (the
   * ride's sprite, then the scene's at his post — never none, never two), he never jumps farther than a ride step, and
   * no formula line shows (the finished place's one is gone). `shots`: sample numbers to photograph.
   */
  const watchRide = async (label, shots = []) => {
    const seen = [];
    for (let n = 0; n < 14; n += 1) {
      const z = await page.evaluate(() => {
        const vis = (el) => {
          const r = el.getBoundingClientRect();
          return (
            r.width > 2 &&
            r.height > 2 &&
            r.right > 0 &&
            r.bottom > 0 &&
            r.left < innerWidth &&
            r.top < innerHeight &&
            el.checkVisibility({ opacityProperty: true, visibilityProperty: true })
          );
        };
        const zs = [...document.querySelectorAll('[data-tw-zero]')].filter(vis);
        const f = document.querySelector('[data-tw-formula]');
        const r = zs[0]?.getBoundingClientRect();
        return {
          n: zs.length,
          x: r ? r.left + r.width / 2 : null,
          formula: Boolean(f && vis(f) && f.textContent.trim()),
          phase: window.__tunable.state().phase,
          now: performance.now(),
        };
      });
      seen.push(z);
      if (shots.includes(n)) await shot(`${label} — the ride, frame ${n}`);
      if (z.phase !== 'ride' && n >= 10) break;
      await page.waitForTimeout(110);
    }
    // a step is measured per 110 ms of time (a screenshot between two samples takes longer than a sample)
    const jumps = seen
      .slice(1)
      .map((z, k) =>
        z.x != null && seen[k].x != null ? (Math.abs(z.x - seen[k].x) * 110) / Math.max(110, z.now - seen[k].now) : 0,
      );
    w.check(
      seen.length >= 10 && seen.every((z) => z.n === 1),
      `${label}: one Zéro on screen at every frame of the ride (${seen.map((z) => z.n).join('')})`,
    );
    w.check(
      Math.max(0, ...jumps) <= 170,
      `${label}: Zéro never jumps (largest step ${Math.round(Math.max(0, ...jumps))} px)`,
    );
    w.check(!seen.some((z) => z.formula), `${label}: no formula line during the ride`);
  };
  /** Its card: a place won. */
  const cardDone = () => until(() => window.__tunable.state().card != null, null, 60000);

  // —— into the world ——
  await page.waitForSelector(`[data-lesson-home="${LESSON}"]`, { timeout: 30000 });
  await page.goto(`${lessonUrl(CHAPTER, LESSON)}?monde=1`);
  await until(() => window.__tunable, null, 60000);
  w.expect(
    (await page.getAttribute('[data-gameworld]', 'data-gameworld')) === 'tunable-world',
    '« Jouer » opens « Le monde réglable »',
  );
  const places = await page.evaluate(() => window.__tunable.places);
  w.check(places.length >= 2, `the road: ${places.map((p) => `${p.id}:${p.kind ?? `rounds×${p.rounds}`}`).join(', ')}`);
  await page.waitForTimeout(400);
  const s0 = await state();
  if (s0.phase === 'ride') {
    await watchRide('the ride to the first place');
    await shot('the ride to the first place');
    // → held rushes the ride; released, nothing keeps rolling faster (the steering never sticks)
    await page.keyboard.down('ArrowRight');
    await page.waitForTimeout(600);
    await page.keyboard.up('ArrowRight');
  }
  await reach(places[0].id);
  await page.keyboard.press('ArrowRight'); // a stray key in a place: nothing moves backward, nothing breaks
  const evidenceBefore = await page.evaluate(() => (window.__posts ?? []).length);

  for (const [i, p] of places.entries()) {
    if (i > 0) {
      if ((await state()).phase === 'ride') await watchRide(`to « ${p.id} »`, i === 1 ? [2, 7, 12] : [5, 12]);
      await reach(p.id);
    }
    const s = await state();
    w.check(s.place === p.id, `place ${i + 1} « ${p.id} » is open`);
    await shot(`${p.id} — open`);
    if (BY_HAND[p.id]) {
      await BY_HAND[p.id](H);
    } else {
      console.log(`NOT played by hand: ${p.id} (« Démo ▸ »)`);
      for (let n = 0; n < 60 && !(await state()).card; n += 1) {
        await page.evaluate(() => window.__tunable.demo());
        await page.waitForTimeout(600);
        if (n === 1 && p.rounds) await shot(`${p.id} — a round`);
      }
    }
    await cardDone();
    const after = await state();
    w.check(after.stars[p.id] >= 1, `${p.id}: won, ${after.stars[p.id]} star(s)`);
    await shot(`${p.id} — its card`);
    w.check(!(await page.$('[data-tw-card="lesson"]')), `${p.id}: no lesson window before its card is passed`);
    await click('[data-tw-card] [data-tw-continue]');
    // THE LESSON WINDOW (owner, 2026-12-03): what he lived in the place, stated as a lesson, right after its card
    if (p.lesson) {
      await until(() => window.__tunable.state().card === 'lesson', null, 8000);
      await page.waitForTimeout(500);
      const win = await page.evaluate(() => {
        const el = document.querySelector('[data-tw-card="lesson"]');
        const r = el.getBoundingClientRect();
        return {
          place: el.getAttribute('data-tw-lesson'),
          blocks: [...el.querySelectorAll('[data-tw-block]')].map((b) => b.getAttribute('data-tw-block')),
          example: el.querySelector('[data-tw-block="Exemple"] p')?.textContent ?? '',
          tex: [...el.querySelectorAll('[data-tw-block="Exemple"] annotation')].map((a) => a.textContent).join(' | '),
          inside: r.left >= 0 && r.top >= 0 && r.right <= innerWidth && r.bottom <= innerHeight,
          scrolls: el.scrollHeight > el.clientHeight + 1,
          wide: r.width / innerWidth,
        };
      });
      w.check(win.place === p.id, `${p.id}: its lesson window opens after its card`);
      w.check(
        JSON.stringify(win.blocks) === JSON.stringify([...p.lesson, 'Exemple']),
        `${p.id}: the window states ${p.lesson.join(', ')} and his own example (${win.blocks.join(', ')})`,
      );
      w.check(
        win.inside && !win.scrolls && win.wide > 0.55,
        `${p.id}: the window is BIG, whole on screen, nothing scrolls`,
      );
      w.check(win.example.trim().length > 12, `${p.id}: the example is written (${win.example.trim().slice(0, 40)}…)`);
      const mine = DESCRIPTOR?.examples?.[p.id];
      if (mine)
        w.check(
          mine.test(`${win.tex} | ${win.example}`),
          `${p.id}: « Ton exemple » is his own last launch there (${win.tex.slice(0, 70)})`,
        );
      await shot(`${p.id} — its lesson window`);
      await page.keyboard.press('Enter');
      await page.waitForTimeout(300);
      w.check((await state()).card !== 'lesson', `${p.id}: Entrée closes the lesson window`);
    }
  }

  // —— the end of the road ——
  await until(() => window.__tunable.state().card === 'end' || window.__tunable.state().finished, null, 30000);
  w.check((await state()).finished, 'every place of the road is won');
  await shot('the end of the road');
  const posts = await page.evaluate(() => window.__posts ?? []);
  w.check(posts.length > evidenceBefore, `first tries posted evidence (${posts.length - evidenceBefore})`);

  // —— the road map: places lit, « Recommencer » asks, « Annuler » changes nothing ——
  if ((await state()).card) {
    const leave = await page.$('[data-tw-card] [data-tw-map-open], [data-tw-card] [data-tw-continue]');
    if (leave) await leave.click();
    await page.waitForTimeout(300);
  }
  if (!(await state()).map) await click('[data-tw-map-open]');
  await until(() => window.__tunable.state().map);
  const lit = await page.$$eval('[data-tw-spot].is-done', (e) => e.length);
  w.check(lit === places.length, `the map lights every place done (${lit}/${places.length})`);
  await shot('the road map');
  // a place passed keeps its lesson window: its chip on the map opens it again, and comes back to the map
  const withLesson = places.findIndex((q) => q.lesson);
  if (withLesson >= 0) {
    const chips = await page.$$eval('[data-tw-lesson-open]', (e) => e.length);
    w.check(
      chips === places.filter((q) => q.lesson).length,
      `the map has a « La leçon » chip per place with a lesson (${chips})`,
    );
    await click(`[data-tw-lesson-open="${withLesson}"]`);
    w.check(
      (await page.getAttribute('[data-tw-card="lesson"]', 'data-tw-lesson')) === places[withLesson].id,
      'the chip opens that place’s lesson window again',
    );
    await shot('a lesson window opened again from the map');
    await click('[data-tw-card] [data-tw-continue]');
    await until(() => window.__tunable.state().map);
  }
  const starsBefore = JSON.stringify((await state()).stars);
  await click('[data-tw-restart]');
  w.check(Boolean(await page.$('[data-tw-restart-yes]')), '« Recommencer la leçon » asks first, in the card');
  await shot('the road map — restart asked');
  await click('[data-tw-restart-no]');
  w.check(JSON.stringify((await state()).stars) === starsBefore, '« Annuler »: the stars are unchanged');
  w.check(!(await page.$('[data-tw-restart-yes]')), '« Annuler » closes the question');
  // going back replays the road from there: the first place opens again
  await click(`[data-tw-go="${places[0].id}"], [data-tw-spot="${places[0].id}"]`);
  await page.waitForTimeout(600);
  const back = await state();
  w.check(back.place === places[0].id && !back.map, `going back to « ${places[0].id} » opens it`);
  await shot('a place replayed from the map');

  // —— the lesson's previous world is still playable ——
  if (DESCRIPTOR?.keptWorld) {
    const { word, id, stars } = DESCRIPTOR.keptWorld;
    const roadBefore = await raw(ROAD_SLOT);
    w.check(Boolean(JSON.parse(roadBefore ?? 'null')?.road), 'the road wrote its progress in its own save slot');
    if (seeded)
      w.check(
        (await raw(FIRST)) === JSON.stringify(seeded),
        'the whole road left the kept world’s save byte for byte as it was',
      );
    await page.goto(`${lessonUrl(CHAPTER, LESSON)}?monde=${word}`);
    await page.waitForSelector('[data-gameworld]', { timeout: 60000 });
    await page.waitForTimeout(1500);
    if (stars) {
      const shown = await page.evaluate(() => window.__gallery?.state().stars ?? window.__world?.state?.stars ?? null);
      w.check(
        JSON.stringify(shown) === JSON.stringify(stars),
        `the kept world shows the stars it had before the road (${JSON.stringify(shown)})`,
      );
    }
    w.check((await raw(ROAD_SLOT)) === roadBefore, 'opening the kept world left the road’s slot as it was');
    w.check(
      (await page.getAttribute('[data-gameworld]', 'data-gameworld')) === id,
      `?monde=${word} opens the kept world « ${id} »`,
    );
    await w.shot(page, `the kept world at monde=${word}`, { exit: null });
  }
});
