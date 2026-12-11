// THE WALK OF « En route pour la fête » (`party-road`, lesson `modeliser-avec-une-fonction`): played on a running vite of this tree, the API doubled in the
// browser (lib/walk.mjs). Every screen is checked (nothing scrolls or is cut, no text under 12 px, no raw formula). The
// rules of GAME_WORLD.md §0 every 2D lesson keeps: Zéro's card covers no control; no voice is cut; a wrong answer is
// never followed by the right one shown; the map as a teacher (every stop) and as a student (the stops reached); the lab
// opens and closes; the stage start, the check-up's parcel run and the ride (pure play) are kit2d's (Ligne Express's);
// the voice's words light up in the text shown for each line, and no line said has timings of another wording.
// EVERY GESTURE IS WALKED WITH THE REAL MOUSE AT LEAST ONCE (`mouseDrag`, page.mouse — never only a test handle: the
// owner could not move the hauban's pieces while a handle laid them, green; GAME_WORLD.md §0bis).
// The play: the title card, the map, the lab → the opening question (Noé at 12 km) → the stage start → the check-up (a
// parcel run) → « Le taxi bleu » (the ticket built with COPIES of the plate's two pieces, dragged with the mouse) → « La
// piste de danse » (the stake pulled, the arrows) → « Quel taxi pour mes invités ? » (a guest dragged into a taxi, the
// sign dragged along the avenue) → « Les bougies du jardin » (a row of the note and the graph's point dragged, the
// calculation typed) → the last round (run, sorts, the opening problem written) → the end card → a TEACHER opens each
// stage from the map without playing → `?monde=reglable` opens no former world.
//   E2E_BASE=http://localhost:5173 node apps/web/e2e/party-road.mjs <outDir>
import { createWalk, lessonUrl } from './lib/walk.mjs';

const LESSON = 'modeliser-avec-une-fonction';
const CHAPTER = 'organisation_gestion_donnees_fonctions';
const w = createWalk('party-road');

await w.run(async () => {
  const { page } = await w.student({ uid: 9600, lessonId: LESSON, url: `${lessonUrl(CHAPTER, LESSON)}?monde=1` });
  const until = (fn, arg, timeout = 30000) => page.waitForFunction(fn, arg, { timeout });
  // The world a lesson opens is read from the GENERATED index (`lessons/lessonIndex.generated.json`, flags of its pack).
  // While that index has not been generated again since the pack named `party-road`, the walk serves the page the entry
  // it will hold — and says so. Once `npm run generate:lesson-index` has run, this does nothing.
  const freshIndex = async (pg) => {
    const src = await pg.evaluate(() => fetch('/src/lessons/lessonIndex.generated.json?import').then((r) => r.text()));
    const at = src.indexOf('modeliser-avec-une-fonction');
    const stale = at >= 0 && !src.slice(at, at + 520).includes('party-road');
    if (!stale) return;
    console.log(
      'NOTE: lessonIndex.generated.json is STALE for this lesson (run `npm run generate:lesson-index`); the walk patches it in the page',
    );
    await pg.context().route(/lessonIndex\.generated\.json/, async (route) => {
      const res = await route.fetch();
      const body = await res.text();
      const i = body.indexOf('modeliser-avec-une-fonction');
      const j = body.indexOf('tunable-world', i);
      await route.fulfill({
        response: res,
        body:
          i >= 0 && j >= 0 && j - i < 520
            ? `${body.slice(0, j)}party-road${body.slice(j + 'tunable-world'.length)}`
            : body,
      });
    });
    await pg.reload({ waitUntil: 'domcontentloaded' });
  };
  await freshIndex(page);
  page.on('pageerror', (e) => console.log('STACK', e.stack));
  // a reload of the page under the walk (the dev server's hot reload when a shared file is edited) is SAID: it is not
  // a failure of the lesson, and the run must be made again
  page.on('framenavigated', (fr) => fr === page.mainFrame() && console.log('NAVIGATED', fr.url()));
  const sayText = () => page.locator('[data-k2-say-text]').innerText();

  const btn = async (id) => {
    const b = page.locator(`[data-k2-btn="${id}"]:not([disabled])`).first();
    await b.waitFor({ timeout: 60000 });
    await b.click();
  };
  const type = async (id, v) => {
    const f = page.locator(`[data-k2-input="${id}"]:not([disabled])`).first();
    await f.waitFor({ timeout: 60000 });
    await f.fill(String(v).replace('.', ','));
  };
  /** Numbers typed in their fields ({ id: value }), then the « Valider » of their question `q`. */
  const answer = async (q, values) => {
    for (const [id, v] of Object.entries(values)) await type(id, v);
    await btn(`${q}-ok`);
  };
  /** A wrong answer stays in its field, marked; `rightValue` is not written by the world. */
  const keptWrong = async (where, id, typed) => {
    await page.waitForTimeout(300);
    const f = page.locator(`[data-k2-input="${id}"]`).first();
    const marked = await f.evaluate((n) => Boolean(n.closest('.is-no')));
    const value = await f.inputValue();
    w.check(
      marked && value === String(typed).replace('.', ','),
      `${where}: the wrong number stays in its field, marked (${value})`,
    );
  };
  /** A choice of reasons: `wrongFirst` clicks a wrong one before (refused, the right one not marked). */
  const reason = async (id, wrongFirst = false) => {
    await page.waitForSelector(`[data-k2-reasons="${id}"]`, { timeout: 60000 });
    if (wrongFirst) {
      const marked = await page.evaluate((id) => {
        const box = document.querySelector(`[data-k2-reasons="${id}"]`);
        [...box.querySelectorAll('button')].find((b) => b !== box.k2Right).click();
        return box.k2Right.classList.contains('is-right');
      }, id);
      w.check(!marked, `${id}: after a wrong reason, the right one is not marked`);
      await page.waitForTimeout(600);
    }
    await page.evaluate((id) => document.querySelector(`[data-k2-reasons="${id}"]`).k2Right.click(), id);
  };
  const estimate = async () => {
    await page.waitForSelector('[data-k2-estimate] [data-k2-btn]', { timeout: 60000 });
    await page.locator('[data-k2-estimate] [data-k2-btn]').first().click();
  };
  /** A verdict LEAVES when he acts again (owner, 2026-12-08): after the corrective gesture, no verdict card is shown. */
  const verdictGone = async (where) => {
    await page.waitForTimeout(150);
    const on = await page.evaluate(() => {
      const c = document.querySelector('[data-k2-say]');
      return c?.classList.contains('is-on') ? c.innerText.replace(/\s+/g, ' ').slice(0, 70) : null;
    });
    w.check(on === null, `${where}: the verdict left as soon as he acted again${on ? ` — still « ${on} »` : ''}`);
  };
  const PLACE = '[data-k2-place]:not([data-k2-place="rush-copy"])';
  const view = (fn, ...a) => page.evaluate(([sel, fn, a]) => document.querySelector(sel)[fn](...a), [PLACE, fn, a]);
  const state = () => view('prState');
  const stateIs = (fn, arg, timeout = 60000) =>
    page.waitForFunction(
      ([sel, src, arg]) => {
        const v = document.querySelector(sel);
        return v?.prState ? new Function('s', 'a', `return (${src})(s, a)`)(v.prState(), arg) : false;
      },
      [PLACE, fn.toString(), arg],
      { timeout },
    );
  /**
   * His gestures, never a place's handle: a handle changes the place's state behind the tape's back, so a return
   * (E2E_RESUME) would not find what he left. Arrows held then let go (one release, as a held key), from no field.
   */
  const arrows = async (from, to, step = 1) => {
    await page.evaluate(() => document.activeElement?.blur?.());
    const n = Math.round((to - from) / step);
    const key = n < 0 ? 'ArrowLeft' : 'ArrowRight';
    for (let i = 0; i < Math.abs(n); i += 1) await page.keyboard.down(key);
    await page.keyboard.up(key);
  };
  /** The taxi's ticket laid with the mouse: the laid pieces clicked off, then the plate's pieces clicked in order. */
  const ticket = async (list) => {
    for (let n = (await state()).pieces.length; n > 0; n -= 1) {
      const p = await centreOf(`[data-pr-laid-piece="${n - 1}"]`);
      await page.mouse.click(p[0], p[1]);
      await stateIs((st, k) => st.pieces.length === k, n - 1);
    }
    for (let k = 0; k < list.length; k += 1) {
      const p = await centreOf(`[data-pr-piece="${list[k]}"]`);
      await page.mouse.click(p[0], p[1]);
      await stateIs((st, n) => st.pieces.length === n, k + 1);
    }
  };
  /** The corner stake set by the arrows, half a metre a press, let go once. */
  const stakeTo = async (x) => arrows((await state()).x, x, 0.5);
  /** A guest clicked, then the taxi's board clicked. */
  const sendTo = async (name, c) => {
    const g = await centreOf(`[data-pr-guest="${name}"]`);
    await page.mouse.click(g[0], g[1]);
    const b = await centreOf(`[data-pr-board="${c}"]`);
    await page.mouse.click(b[0], b[1]);
  };
  /** The screen point of a point of the place's drawing (its SVG's own coordinates, 960 × 712). */
  const svgPt = (x, y) =>
    page.evaluate(
      ([sel, x, y]) => {
        const svg = document.querySelector(`${sel} svg[viewBox]`);
        const p = svg.createSVGPoint();
        p.x = x;
        p.y = y;
        const q = p.matrixTransform(svg.getScreenCTM());
        return [q.x, q.y];
      },
      [PLACE, x, y],
    );
  /** The graph on screen is ORTHONORMAL: the same pixels per unit across and up (its ticks' own positions). */
  const orthonormal = async (where) => {
    const u = await page.evaluate((sel) => {
      const t = [...document.querySelectorAll(`${sel} .k2-tick`)].map((n) => [
        Number(n.textContent.replace(',', '.')),
        Number(n.getAttribute('x')),
        Number(n.getAttribute('y')),
      ]);
      const low = Math.max(...t.map((q) => q[2]));
      const xs = t.filter((q) => q[2] === low && q[0] > 0).sort((a, b) => a[0] - b[0]);
      const ys = t.filter((q) => q[2] !== low && q[0] > 0).sort((a, b) => a[0] - b[0]);
      if (xs.length < 2 || ys.length < 2) return null;
      return [(xs[1][1] - xs[0][1]) / (xs[1][0] - xs[0][0]), (ys[0][2] - ys[1][2]) / (ys[1][0] - ys[0][0])];
    }, PLACE);
    w.check(
      u && Math.abs(u[0] - u[1]) < 0.5,
      `${where}: the graph is orthonormal (${u ? `${u[0]} px per unit across, ${u[1]} up` : 'no ticks found'})`,
    );
  };
  const noCover = async (where) => {
    const hit = await page.evaluate(() => {
      const say = document.querySelector('[data-k2-say]');
      if (!say?.classList.contains('is-on')) return [];
      const s = say.getBoundingClientRect();
      return [...document.querySelectorAll('.k2-dock button, .k2-dock input, .k2-copy button, .k2-copy input')]
        .filter((n) => n.offsetParent && !n.hidden)
        .map((n) => n.getBoundingClientRect())
        .filter((r) => r.width && !(r.right <= s.left || r.left >= s.right || r.bottom <= s.top || r.top >= s.bottom))
        .map((r) => `${Math.round(r.left)},${Math.round(r.top)}`);
    });
    w.check(hit.length === 0, `${where}: Zéro's card covers no control${hit.length ? ` (${hit.join(' ')})` : ''}`);
  };
  const noCut = async (where) => {
    const v = await page.evaluate(() => window.__k2.voice());
    w.check(
      !v?.cuts?.length,
      `${where}: no sentence of the voice was cut${v?.cuts?.length ? ` (${v.cuts.join(', ')})` : ''}`,
    );
  };
  /** The screen point of an SVG polygon's centre (its vertices' mean), or of an element's box centre. */
  const centreOf = (sel) =>
    page.evaluate((sel) => {
      const n = document.querySelector(sel);
      if (!n) return null;
      if (n.points) {
        let x = 0;
        let y = 0;
        for (let k = 0; k < n.points.numberOfItems; k += 1) {
          x += n.points.getItem(k).x;
          y += n.points.getItem(k).y;
        }
        const p = n.ownerSVGElement.createSVGPoint();
        p.x = x / n.points.numberOfItems;
        p.y = y / n.points.numberOfItems;
        const q = p.matrixTransform(n.getScreenCTM());
        return [q.x, q.y];
      }
      const r = n.getBoundingClientRect();
      return [r.left + r.width / 2, r.top + r.height / 2];
    }, sel);
  /** A REAL drag (every gesture is walked with the mouse at least once): down on `from`, moved in steps, up on `to`. */
  const mouseDrag = async (from, to) => {
    await page.mouse.move(from[0], from[1]);
    await page.mouse.down();
    await page.mouse.move(to[0], to[1], { steps: 14 });
    await page.mouse.up();
  };
  /** A wrong answer, then: the right one is NOT said (his value stays, the world says what is wrong with it). */
  const wrongNotFollowedByRight = async (where, right) => {
    await page.waitForTimeout(300);
    const text = await sayText();
    const fr = String(right).replace('.', ',');
    const re = new RegExp(`(^|[^\\d,])${fr.replace(',', '[,.]')}(?![\\d,])`);
    w.check(
      !re.test(text),
      `${where}: after a wrong answer, the right one (${fr}) is not said — « ${text.replace(/\s+/g, ' ').slice(0, 110)} »`,
    );
  };
  /** The voice's highlight: the word said lights up in the text shown for its line (`data-k2-read`), and moves on. */
  const textLights = async (where) => {
    await until(() => window.__k2.voice()?.state === 'speaking', null, 15000);
    await until(() => window.__k2.voice().now !== null, null, 8000);
    const word1 = (await page.evaluate(() => window.__k2.voice())).now;
    const lit = await page.evaluate(() => Boolean(document.querySelector('[data-k2-read] .k2-w.is-now')));
    await page.waitForTimeout(1500); // past a comma's pause after a short first word (« Noé, » 0–0.74 s, next word at 1.06 s)
    const word2 = (await page.evaluate(() => window.__k2.voice())).now;
    w.check(
      lit && word1 && word2 && word1 !== word2,
      `${where}: its words light up one by one as he says them (« ${word1} » then « ${word2} »)`,
    );
  };
  /** The parcel run (kit2d, Ligne Express's): the first parcel wrong on purpose, the right one never marked after it. */
  const parcelRun = async (where, endSel, shotName) => {
    let n = 0;
    for (;;) {
      const at = await page
        .waitForFunction(
          (sel) => {
            if (document.querySelector(sel)) return 'end';
            const all = [...document.querySelectorAll('[data-k2-parcel]')];
            return window.__k2.right() >= 0 && all.length >= 2 && all.every((p) => p.classList.contains('is-ready'))
              ? 'choose'
              : null;
          },
          endSel,
          { timeout: 90000 },
        )
        .then((h) => h.jsonValue());
      if (at === 'end') break;
      const r = await page.evaluate(() => window.__k2.right());
      if (n === 0) {
        const wrong = r === 0 ? 1 : 0;
        await page.locator(`[data-k2-parcel="${wrong}"]`).click({ force: true });
        await until((i) => document.querySelector(`[data-k2-parcel="${i}"]`)?.classList.contains('is-wrong'), wrong);
        w.check(
          !(await page.locator(`[data-k2-parcel="${r}"]`).getAttribute('class')).includes('is-right'),
          `${where}: after a wrong parcel, the right one is not marked`,
        );
        // the reason of HIS choice is SPOKEN, not only shown (founder, 2026-12-10; SOUND.md §7)
        const said = await page.evaluate(() => window.__k2.voice());
        w.check(
          said.seq.some((id) => /^why-\d+$/.test(id)),
          `${where}: the wrong answer's reason is spoken (${said.seq.join(' ') || 'nothing'})`,
        );
        if (shotName) await w.shot(page, shotName);
      }
      await page.locator(`[data-k2-parcel="${r}"]`).click({ force: true });
      if (n === 0) {
        // a quick second try: « Trouvé ! On repart. » is said (his gesture may cut the reason, never the lesson)
        const found = await page
          .waitForFunction(() => window.__k2.voice().seq.includes('kit-found'), null, { timeout: 15000 })
          .then(
            () => true,
            () => false,
          );
        w.check(found, `${where}: the right answer after a wrong one is spoken (« Trouvé ! On repart. »)`);
      }
      await until((i) => window.__k2.right() !== i, r, 20000);
      n += 1;
    }
    w.check(n >= 1, `${where}: ${n} questions caught on parcels`);
  };

  /** A ride: PURE PLAY (owner, 2026-12-08) — no question on the road; full speed, then the arrival sign and the place. */
  const ride = async (to) => {
    await until(() => window.__k2.scene() === 'ride', null, 90000);
    const plan = await page.evaluate(() => window.__k2.ride());
    w.check(
      plan?.calcs === undefined && (await page.locator('[data-k2-ride-calc], [data-k2-input^="ride"]').count()) === 0,
      `ride to ${to}: pure play, no calculation on the road`,
    );
    if (to === 'taxi') {
      await page.waitForTimeout(2000);
      await w.shot(page, '08-ride');
    }
    await page.evaluate(() => window.__k2.boost(4));
    await until(() => document.querySelector('[data-k2-arrive]')?.textContent, null, 120000);
    const sign = await page.locator('[data-k2-arrive]').innerText();
    w.check(
      /⚡\s*\d+\s*\/\s*\d+/.test(sign),
      `ride to ${to}: the arrival sign counts his haul (${sign.replace(/\s+/g, ' ')})`,
    );
    if (to === 'taxi') await w.shot(page, '09-arrival-sign');
    if (to !== 'rush') await until((id) => window.__k2.scene() === id, to, 60000);
  };
  /**
   * The brevet copy: first a wrong number on purpose (marked, never replaced), then the right fill; then the window —
   * `readKey`: its idea is read by itself, its ⏸ shows, its words light up as said.
   */
  const copy = async (where, shotName, thenWindow = true, readKey = null) => {
    await page.waitForSelector('[data-k2-copy]', { timeout: 90000 });
    const right = await page.evaluate(() => window.__k2.holes());
    w.check(right.length >= 3, `${where}: the copy has holes to fill (${right.length})`);
    const fill = async (wrong) => {
      const inputs = page.locator('[data-k2-copy] [data-k2-hole]');
      let k = 0;
      for (const r of right) {
        if (/^[\d,.]+$/.test(r)) {
          await inputs.nth(k).fill(wrong && k === 0 ? String(Number(r.replace(',', '.')) + 1).replace('.', ',') : r);
          k += 1;
        } else
          await page
            .locator(`[data-k2-copy] [data-k2-word="${r.replace(/"/g, '\\"')}"]`)
            .first()
            .click();
      }
    };
    await fill(true);
    await btn('copy-check');
    await page.waitForTimeout(300);
    const first = page.locator('[data-k2-copy] [data-k2-hole]').first();
    w.check(
      (await first.evaluate((n) => n.classList.contains('is-no'))) && (await first.inputValue()) !== right[0],
      `${where}: a wrong hole of the copy is marked and keeps HIS number`,
    );
    await w.shot(page, shotName);
    await noCover(`${where} copy`);
    await fill(false);
    await btn('copy-check');
    if (thenWindow) {
      await page.waitForSelector('[data-k2-btn="understood"]', { timeout: 60000 });
      await page.waitForTimeout(500);
      if (readKey) {
        await until(() => window.__k2.voice().state === 'speaking', null, 15000);
        await until(() => window.__k2.voice().now !== null, null, 8000);
        const lit = await page.evaluate(
          () => document.querySelector('[data-k2-read] .k2-w.is-now')?.closest('[data-k2-read]')?.dataset.k2Read,
        );
        w.check(
          (lit ?? '').split(' ').includes(`win-${readKey}-idea`),
          `window ${readKey}: the idea's words light up as they are said (${lit})`,
        );
      }
      await w.shot(page, `${shotName}-window`);
      await btn('understood');
    }
  };

  await until(() => window.__k2?.scene(), null, 60000);
  await w.shot(page, '01-intro');
  await noCover('intro');

  // the map: as a student, only the stops reached are open; as a teacher (preview), every stop
  await page.evaluate(() => window.__k2.map(false));
  const studentOpen = await page.locator('[data-k2-map-stop]:not([disabled])').count();
  await w.shot(page, '02-map-student');
  await page.locator('[data-k2-map-close]').click();
  await page.evaluate(() => window.__k2.map(true));
  const teacherOpen = await page.locator('[data-k2-map-stop]:not([disabled])').count();
  await w.shot(page, '03-map-teacher');
  w.check(
    teacherOpen > studentOpen,
    `the map: a teacher opens every stop (${teacherOpen}), a student those reached (${studentOpen})`,
  );
  await page.locator('[data-k2-map-close]').click();

  // the lab, opened over the lesson then closed: the game is held, then goes on
  if (await page.locator('[data-k2-lab]').count()) {
    await page.locator('[data-k2-lab]').first().click();
    await page.waitForSelector('[data-k2-labhost] [data-lesson-lab]', { timeout: 20000 });
    w.check(await page.evaluate(() => window.__k2.state().lab), 'the lab opens over the lesson');
    await w.shot(page, '04-lab');
    await page.locator('[data-k2-labhost] [data-wb-close]').click();
    await until(() => !window.__k2.state().lab);
    w.check(true, 'the lab opens and closes');
  }

  // ── the opening question (its words light up when its clip exists), the stage start, the check-up as a parcel run ──
  await btn('start');
  await page.waitForSelector('[data-k2-card="hook"]', { timeout: 30000 });
  await w.shot(page, '05-hook');
  const voiced = await page.evaluate(() =>
    fetch('/sounds/party-road/voice/modeliser-avec-une-fonction/timings.json')
      .then((r) => r.ok && r.headers.get('content-type').includes('json'))
      .catch(() => false),
  );
  if (voiced) await textLights('the opening question');
  else w.check(false, 'the opening question: its words light up — NO CLIP YET (timings.json missing)');
  await btn('hook-vert'); // by instinct: « no fee, so cheaper » — the lesson proves the red one
  await until(() => document.querySelector('[data-k2-arrive]')?.textContent, null, 30000);
  w.check(
    (await page.locator('[data-k2-arrive]').innerText()).trim().length > 3,
    'stage start: the arrival sign before the check-up',
  );
  await w.shot(page, '06-stage-start');
  await btn('check-start');
  await parcelRun('check-up', '[data-k2-btn="check-go"]', '07-check-wrong');
  await btn('check-go');

  // ══ « Le taxi bleu »: the ticket built with COPIES of the plate's two pieces ══
  await ride('taxi');
  await btn('tx-ticket-0'); // nothing laid yet: refused
  await page.waitForTimeout(400);
  w.check((await state()).live, 'taxi: an empty ticket is refused, the ruler stays live');
  await w.shot(page, '10-taxi');
  await noCover('taxi');
  // the gesture with the REAL mouse: a copy of the fee, then of a kilometre, dragged onto the ruler of euros
  const rail = await svgPt(360, 296);
  await mouseDrag(await centreOf('[data-pr-piece="fee"]'), rail);
  await stateIs((s) => s.pieces.length === 1);
  w.check((await state()).pieces[0] === 'fee', 'taxi: a copy of the fee dragged with the mouse lies on the ruler');
  await verdictGone('taxi, a piece laid after « la règle est vide »');
  w.check(
    (await page.locator('[data-pr-piece="fee"]').count()) === 1,
    'taxi: the original piece stays on the plate (a COPY was laid)',
  );
  await mouseDrag(await centreOf('[data-pr-piece="km"]'), rail);
  await stateIs((s) => s.pieces.length === 2);
  await w.shot(page, '11-taxi-two-pieces');
  // a second fee springs back to the plate
  await mouseDrag(await centreOf('[data-pr-piece="fee"]'), rail);
  await page.waitForTimeout(900);
  w.check((await state()).pieces.length === 2, 'taxi: a second fee is refused and goes back to the plate');
  await w.shot(page, '12-taxi-fee-twice');
  // a click (no drag) lays a copy too; a click on a laid piece takes it off
  const kmAt = await centreOf('[data-pr-piece="km"]');
  await page.mouse.click(kmAt[0], kmAt[1]);
  await stateIs((s) => s.pieces.length === 3);
  await page.mouse.click(kmAt[0], kmAt[1]);
  await stateIs((s) => s.pieces.length === 4);
  const laid = await centreOf('[data-pr-laid-piece="3"]');
  await page.mouse.click(laid[0], laid[1]);
  await stateIs((s) => s.pieces.length === 3);
  w.check((await state()).price === 9, 'taxi: the fee and two kilometres end at 9 € on the ruler');
  await btn('tx-ticket-0');
  // the second errand, 4 km: three kilometres on purpose (the taxi drove 4), then the right ticket
  await page.waitForSelector('[data-k2-btn="tx-ticket-1"]', { timeout: 90000 });
  await stateIs((s) => s.live && s.km === 4);
  await ticket(['fee', 'km', 'km', 'km']);
  await btn('tx-ticket-1');
  await wrongNotFollowedByRight('taxi, a ticket one kilometre short', 13);
  await w.shot(page, '13-taxi-wrong-ticket');
  await ticket(['fee', 'km', 'km', 'km', 'km']);
  await btn('tx-ticket-1');
  await reason('tx-why', true);
  await page.waitForSelector('[data-k2-input="tx-f-a"]:not([disabled])', { timeout: 60000 });
  await noCover('taxi, the formula');
  await answer('tx-f', { 'tx-f-a': 5, 'tx-f-b': 2 }); // the two numbers swapped
  await keptWrong('taxi, the formula', 'tx-f-a', 5);
  await w.shot(page, '14-taxi-formula-wrong');
  await answer('tx-f', { 'tx-f-a': 2, 'tx-f-b': 5 });
  await estimate();
  await type('tx-pred', 18); // 2 × 9 with no fee: the prediction is RUN, then a new distance is dealt
  await btn('tx-pred-ok');
  await stateIs((s) => s.ask !== null && s.ask !== 9, null, 90000);
  const km2 = (await state()).ask;
  w.check([7, 8, 10].includes(km2), `taxi: a new distance dealt after a wrong prediction (${km2} km)`);
  await w.shot(page, '15-taxi-predict-miss');
  await type('tx-pred', 2 * km2 + 5);
  await btn('tx-pred-ok');
  await answer('tx-rev', { 'tx-rev': 7.5 }); // 15 ÷ 2, the fee forgotten
  await keptWrong('taxi, the reverse', 'tx-rev', 7.5);
  await w.shot(page, '16-taxi-reverse-wrong');
  await type('tx-rev', 5);
  await verdictGone('taxi, the reverse typed again');
  await btn('tx-rev-ok');
  await reason('tx-trap');
  await reason('tx-jade');
  await answer('tx-night', { 'tx-night-a': 7, 'tx-night-b': 3 });
  await keptWrong('taxi, the night tariff', 'tx-night-a', 7);
  await answer('tx-night', { 'tx-night-a': 3, 'tx-night-b': 7 });
  await copy('taxi', '17-taxi-copy', true, voiced ? 'formule' : null);

  // ══ « La piste de danse »: the stake of a 10 m garland, the area a function of the width ══
  await ride('piste');
  await stateIs((s) => s.live);
  await w.shot(page, '20-piste');
  await noCover('piste');
  await orthonormal('piste');
  const stake = (x) => svgPt(110 + 50 * x, 446 + 50 * (5 - x));
  // the gesture with the REAL mouse: the stake pulled to 2 m (the wish is 1 m), then to 1 m — once Léa's wish is
  // heard to its end, as a student who listens: the verdict on HIS 2 m then has the card, and his next grab must clear it
  await until(() => ['idle', 'blocked'].includes(window.__k2.voice()?.state), null, 30000);
  await mouseDrag(await centreOf('[data-pr-stake] circle'), await stake(2));
  await page.waitForTimeout(500);
  w.check(
    (await state()).x === 2 && (await state()).live,
    'piste: the stake pulled with the mouse to 2 m — not the wish',
  );
  await wrongNotFollowedByRight('piste, a width that is not the wish', 4);
  await w.shot(page, '21-piste-2m');
  {
    const [from, to] = [await stake(2), await stake(1)];
    await page.mouse.move(from[0], from[1]);
    await page.mouse.down();
    await verdictGone('piste, the stake taken again');
    await page.mouse.move(to[0], to[1], { steps: 14 });
    await page.mouse.up();
  }
  await stateIs((s) => !s.live);
  w.check((await state()).x === 1, 'piste: the stake pulled with the mouse to 1 m meets the wish');
  await stateIs((s) => s.live); // « at least 6 m² »
  await stakeTo(1.5);
  await page.waitForTimeout(500);
  w.check((await state()).live, 'piste: 5,25 m² is too small, the wish is asked again');
  await stakeTo(2);
  await stateIs((s) => !s.live);
  await stateIs((s) => s.live); // the largest floor: 2 m is near, the arrow reaches the square
  await stakeTo(2);
  await page.waitForTimeout(500);
  await page.keyboard.press('ArrowRight');
  await stateIs((s) => !s.live && s.x === 2.5);
  await w.shot(page, '22-piste-square');
  await reason('pi-len', true);
  await reason('pi-area');
  await estimate();
  await type('pi-pred', 16); // 4 × 4: the length forgotten
  await btn('pi-pred-ok');
  await stateIs((s) => s.ask !== null && s.ask !== 4, null, 90000);
  const x2 = (await state()).ask;
  w.check([0.5, 1.5, 3.5].includes(x2), `piste: a new width dealt after a wrong prediction (${x2} m)`);
  await w.shot(page, '23-piste-predict-miss');
  await type('pi-pred', x2 * (5 - x2));
  await btn('pi-pred-ok');
  // the reverse: exactly 4 m² — two widths
  await stateIs((s) => s.live && s.x === 2.5, null, 90000);
  await stakeTo(2);
  await page.waitForTimeout(400);
  await stakeTo(1);
  await page.waitForTimeout(400);
  w.check((await state()).live, 'piste, the reverse: one width found, the second is still asked');
  await stakeTo(4);
  await w.shot(page, '24-piste-two-widths');
  await reason('pi-trap');
  await reason('pi-tom');
  await answer('pi-launch', { 'pi-launch': 51 }); // 3 × 17: the perimeter is not halved
  await keptWrong('piste, the 20 m garland', 'pi-launch', 51);
  await wrongNotFollowedByRight('piste, the 20 m garland', 21);
  await answer('pi-launch', { 'pi-launch': 21 });
  await copy('piste', '25-piste-copy', true, voiced ? 'grandeur' : null);

  // ══ « Quel taxi pour mes invités ? »: two tariffs on a square grid, the avenue is the x-axis ══
  await ride('invites');
  await stateIs((s) => s.live);
  await w.shot(page, '30-invites');
  await noCover('invites');
  await orthonormal('invites');
  // the gesture with the REAL mouse: Chloé (2 km) into the red taxi — dearer, she steps down — then into the green one
  await mouseDrag(await centreOf('[data-pr-guest="Chloé"]'), await centreOf('[data-pr-taxi="red"]'));
  await stateIs((s) => s.busy);
  await stateIs((s) => !s.busy, null, 90000);
  w.check(
    (await state()).left.includes('Chloé'),
    'invites: Chloé in the dearer taxi steps down (dragged with the mouse)',
  );
  await w.shot(page, '31-invites-dear');
  await mouseDrag(await centreOf('[data-pr-guest="Chloé"]'), await centreOf('[data-pr-taxi="green"]'));
  await stateIs((s) => !s.left.includes('Chloé') && !s.busy, null, 90000);
  w.check(true, 'invites: Chloé dragged with the mouse into the green taxi rides for less');
  // a click on a guest, then on a taxi's board (a mouse-only student)
  const malik = await centreOf('[data-pr-guest="Malik"]');
  await page.mouse.click(malik[0], malik[1]);
  const board = await centreOf('[data-pr-board="green"]');
  await page.mouse.click(board[0], board[1]);
  await stateIs((s) => !s.left.includes('Malik') && !s.busy, null, 90000);
  w.check(true, 'invites: a guest clicked, then a taxi clicked, rides too');
  for (const name of ['Inès', 'Sam']) {
    await sendTo(name, 'red');
    await stateIs((s, n) => !s.left.includes(n) && !s.busy, name, 90000);
  }
  await w.shot(page, '32-invites-all-sent');
  await reason('in-why', true);
  // the « Même prix » sign: dragged with the REAL mouse to 5 km (not the same price), then set at 8 km
  await stateIs((s) => s.signLive);
  await noCover('invites, the sign');
  await mouseDrag(await centreOf('[data-pr-signpost]'), await svgPt(96 + 5 * 40, 544));
  await stateIs((s) => s.sign === 5 && !s.busy && s.signLive, null, 90000);
  w.check(true, 'invites: the sign dragged with the mouse to 5 km — the two taxis drive there, the prices differ');
  await wrongNotFollowedByRight('invites, the sign at 5 km', 8);
  await w.shot(page, '33-invites-sign-5');
  {
    const from = await centreOf('[data-pr-signpost]');
    await page.mouse.move(from[0], from[1]);
    await page.mouse.down();
    await verdictGone('invites, the sign taken again');
    await page.mouse.up();
    await stateIs((s) => !s.busy, null, 90000);
  }
  await arrows((await state()).sign, 8);
  await stateIs((s) => s.painted, null, 90000);
  await answer('in-eq', { 'in-eq-a': 8, 'in-eq-b': 8 });
  await keptWrong('invites, the equation', 'in-eq-a', 8);
  await w.shot(page, '34-invites-equation-wrong');
  await answer('in-eq', { 'in-eq-a': 4, 'in-eq-b': 8 });
  await answer('in-rev', { 'in-rev-r': 7, 'in-rev-g': 6 }); // the two taxis swapped
  await keptWrong('invites, the reverse', 'in-rev-r', 7);
  await answer('in-rev', { 'in-rev-r': 6, 'in-rev-g': 7 });
  await reason('in-trap');
  await w.shot(page, '35-invites-yellow');
  await reason('in-malik');
  await answer('in-launch', { 'in-launch': 3 });
  await keptWrong('invites, the two agencies', 'in-launch', 3);
  await wrongNotFollowedByRight('invites, the two agencies', 6);
  await answer('in-launch', { 'in-launch': 6 });
  await copy('invites', '36-invites-copy', true, voiced ? 'comparer' : null);

  // ══ « Les bougies du jardin »: a note, a graph, a calculation — which tool gives an EXACT answer ══
  await ride('bougies');
  await page.waitForSelector('[data-k2-btn="bo-ask0-burn"]', { timeout: 90000 });
  await stateIs((s) => s.live);
  await w.shot(page, '40-bougies');
  await noCover('bougies');
  await orthonormal('bougies');
  const hour = (x) => svgPt(150 + 30 * x, 470 + 58 + 23);
  // the gesture with the REAL mouse: the note's row « 1 h » brought to the ruler (11,2 cm, not 10,4), then « 2 h »
  await mouseDrag(await centreOf('[data-pr-note-row="1"]'), await hour(1));
  await stateIs((s) => s.flag === 1 && s.tool === 'note');
  w.check(true, 'bougies: a row of the note dragged with the mouse plants its hour on the ruler');
  await btn('bo-ask0-burn');
  await stateIs((s) => !s.burning && s.t === 1, null, 60000);
  await wrongNotFollowedByRight('bougies, the wrong row', 2);
  await w.shot(page, '41-bougies-row-wrong');
  await mouseDrag(await centreOf('[data-pr-note-row="2"]'), await hour(2));
  await stateIs((s) => s.flag === 2);
  await btn('bo-ask0-burn');
  // 4 cm: the graph's point dragged with the REAL mouse — off a corner (7 h) it is refused as approximate, on 10 h it burns
  await page.waitForSelector('[data-k2-btn="bo-ask1-burn"]', { timeout: 90000 });
  await stateIs((s) => s.live && s.flag === null);
  const g = (x) => svgPt(150 + 30 * x, 470 - 30 * (12 - 0.8 * x));
  await mouseDrag(await centreOf('[data-pr-read] circle'), await g(7));
  await stateIs((s) => s.flag === 7 && s.tool === 'graph');
  await btn('bo-ask1-burn');
  await page.waitForTimeout(500);
  w.check(
    !(await state()).burning && (await state()).t === 0,
    'bougies: a reading of the graph off a corner of the grid is refused as approximate',
  );
  await w.shot(page, '42-bougies-approx');
  await mouseDrag(await g(7), await g(10));
  await stateIs((s) => s.flag === 10);
  await verdictGone('bougies, the point dragged after « environ »');
  // durations and clock times never look alike: the note reads « au départ », « après 1 h »; the ruler « 18 h 00 », « minuit »
  const words = await page.evaluate(() => ({
    note: [...document.querySelectorAll('[data-pr-note-row] text')].map((n) => n.textContent),
    clock: [...document.querySelectorAll('[data-pr-clock]')].map((n) => n.textContent),
  }));
  w.check(
    words.note[0].startsWith('au départ') &&
      words.note.slice(1).every((s) => s.startsWith('après ')) &&
      words.clock.includes('minuit') &&
      !words.clock.includes('0 h') &&
      words.clock.every((s) => s === 'minuit' || /h 00$/.test(s)),
    `bougies: durations (« ${words.note[1]} ») and clock times (« ${words.clock.slice(0, 4).join(', ')} ») cannot be confused`,
  );
  await btn('bo-ask1-burn');
  // 6,4 cm: neither in the note nor on a corner — the calculation, typed: 8 h on purpose, then 7 h
  await type('bo-ask2-calc', 8);
  await btn('bo-ask2-put');
  await stateIs((s) => s.flag === 8 && s.tool === 'calc');
  await btn('bo-ask2-burn');
  await stateIs((s) => !s.burning && s.t === 8, null, 60000);
  await wrongNotFollowedByRight('bougies, 8 h for 6,4 cm', 7);
  await w.shot(page, '43-bougies-calc-wrong');
  await type('bo-ask2-calc', 7);
  await btn('bo-ask2-put');
  await stateIs((s) => s.flag === 7);
  await btn('bo-ask2-burn');
  await reason('bo-why', true);
  await estimate();
  await page.waitForSelector('[data-k2-btn="bo-pred-burn"]', { timeout: 90000 });
  await stateIs((s) => s.live && s.flag === null);
  await arrows((await state()).read, 5);
  await stateIs((s) => s.flag === 5 && s.tool === 'graph');
  await btn('bo-pred-burn');
  await answer('bo-rev', { 'bo-rev': 6.4 });
  await keptWrong('bougies, h(8)', 'bo-rev', 6.4);
  await answer('bo-rev', { 'bo-rev': 5.6 });
  await reason('bo-trap');
  await reason('bo-sam');
  await answer('bo-launch', { 'bo-launch': 3 }); // 2,4 ÷ 0,8
  await keptWrong('bougies, 2,4 cm left', 'bo-launch', 3);
  await wrongNotFollowedByRight('bougies, 2,4 cm left', 12);
  await w.shot(page, '44-bougies-launch-wrong');
  await answer('bo-launch', { 'bo-launch': 12 });
  await copy('bougies', '45-bougies-copy', true, voiced ? 'choisir' : null);

  // ══ the last round: on the road, the sorts, the opening problem written ══
  await ride('rush');
  await btn('rush-start');
  await parcelRun('the last round', '[data-k2-reasons="rush-sort-0"]', '50-rush-run');
  for (let k = 0; k < 3; k += 1) await reason(`rush-sort-${k}`);
  await copy('the last round', '51-rush-copy', false);
  await until(() => window.__k2.scene() === 'end', null, 60000);
  w.check(await page.locator('[data-k2-end-pair]').count(), 'the end: the opening answer beside the proved one');
  await w.shot(page, '52-end');
  // the four windows, each with its bench beside the rule: typed, moved by hand, its trap shown and why
  const keys = await page.locator('[data-k2-end-key]').count();
  for (let k = 0; k < keys; k += 1) {
    await page.locator('[data-k2-end-key]').nth(k).click();
    await page.waitForSelector('[data-pr-lab-x]', { timeout: 15000 });
    await page.locator('[data-pr-lab-x]').fill('2');
    await page.locator('[data-pr-lab-x]').press('Enter'); // a typed number is judged on a pause or Enter
    await page.waitForTimeout(250);
    await w.shot(page, `53-fiche-lab-${k}`);
    const said = () => page.locator('[data-pr-lab-out]').innerText();
    const before = await said();
    const g = await page.locator('[data-kb-scene] [data-drag="x"]').last().boundingBox();
    const from = [g.x + g.width / 2, g.y + g.height / 2];
    await mouseDrag(from, [from[0] + [104, 60, 110, 45][k], from[1]]);
    w.check((await said()) !== before, `the bench ${k + 1}: the scene answers his hand`);
    await w.shot(page, `54-fiche-lab-${k}-moved`);
    await page.locator('[data-kb-case]').last().click();
    await page.waitForTimeout(200);
    w.check(
      [/prise en charge à chaque km/, /fait le tour/, /pas toujours moins cher/, /éteinte/][k].test(await said()),
      `the bench ${k + 1}: the trap is shown, and why`,
    );
    await w.shot(page, `55-fiche-lab-${k}-trap`);
    await page.locator('[data-pr-lab-x]').fill('');
    await page.locator('[data-pr-lab-x]').press('Enter');
    w.check(/^Il faut un nombre/.test(await said()), `the bench ${k + 1}: an empty field leaves no old result`);
    await page.keyboard.press('Escape');
    await page.waitForTimeout(300);
  }
  w.check(keys === 4, `the end: the four windows open with their bench (${keys})`);

  await noCut('the whole lesson');
  const v = await page.evaluate(() => window.__k2.voice());
  w.check(
    v.unread.length === 0,
    `voice: every line said had its text on screen to light up (${v.unread.join(' ') || 'all'})`,
  );
  // no STALE clip at all (kit2d/voice.js clipStale): a clip made for another text never plays; make the clips again
  w.check(v.stale.length === 0, `voice: no stale clip (${v.stale.join(' ') || 'none'})`);
  // what a card showed with no line (a sentence built on his numbers may; a FIXED one must not — SOUND.md §7)
  console.log(`voice: ${v.misses.length} card texts without a line${v.misses.map((t) => `\n  « ${t} »`).join('')}`);
  console.log(`voice: ${v.untimed.length} lines without timings: ${v.untimed.join(' ')}`);

  // ══ a TEACHER opens every stage from the map, without playing (lessonEntry.teacherInWorld) ══
  const T = await w.teacher({ uid: 9601, lessonId: LESSON, url: `${lessonUrl(CHAPTER, LESSON)}?monde=1` });
  await freshIndex(T.page);
  await T.page.waitForFunction(() => window.__k2?.scene(), null, { timeout: 60000 });
  for (const [k, id] of ['taxi', 'piste', 'invites', 'bougies'].entries()) {
    await T.page.evaluate(() => window.__k2.map());
    const stop = T.page.locator(`[data-k2-map-stop="${id}"]:not([disabled])`);
    w.check((await stop.count()) === 1, `teacher: the stage « ${id} » is open on his map from the start`);
    await stop.click();
    await T.page.waitForFunction((id) => window.__k2.scene() === id, id, { timeout: 120000 });
    await T.page.waitForSelector(`[data-k2-place="${id}"] svg[viewBox]`, { timeout: 30000 });
    await T.page.waitForTimeout(2500);
    w.check(
      await T.page.evaluate(
        (id) => typeof document.querySelector(`[data-k2-place="${id}"]`).prState === 'function',
        id,
      ),
      `teacher: « ${id} » opened directly, its scene mounted`,
    );
    await w.shot(T.page, `6${k}-teacher-${id}`);
  }

  // a lesson has ONE world (founder, 2026-12-10): the word of a former world opens NO world — the lesson's home
  for (const word of ['reglable']) {
    await page.goto(`${lessonUrl(CHAPTER, LESSON)}?monde=${word}`, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(4000);
    const there = await page.evaluate(() => ({
      world: Boolean(window.__k2) || Boolean(document.querySelector('[data-gameworld]')),
      body: document.body.innerText.length,
    }));
    w.check(!there.world && there.body > 0, `?monde=${word} opens no former world: the lesson’s home`);
    // the home is not a world: a plain picture, its own walk (`lesson-doors.mjs`) checks that screen
    if (process.argv[2]) await page.screenshot({ path: `${process.argv[2]}/90-no-former-world-${word}.png` });
  }
});
