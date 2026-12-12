// THE WALK OF « Le service des eaux » (`water-service`, lesson `conversions-grandeurs-composees`): played on a running
// vite of this tree, the API doubled in the browser (lib/walk.mjs). Every screen is checked (nothing scrolls or is cut,
// no text under 12 px, no raw formula). The rules of GAME_WORLD.md §0 every 2D lesson keeps: Zéro's card covers no
// control; no voice is cut; a wrong answer is never followed by the right one shown; the map as a teacher (every stop)
// and as a student (the stops reached); the lab opens and closes; the stage start, the check-up's parcel run and the
// ride (pure play) are kit2d's (Ligne Express's); the voice's words light up in the text shown for each line.
// EVERY GESTURE IS WALKED WITH THE REAL MOUSE AT LEAST ONCE (`mouseDrag`, page.mouse — never only a test handle;
// GAME_WORLD.md §0bis). Here: the cutter slid along the strip of one hour; the long part clicked (refused), the part of
// one minute carried onto the plan (refused) then to the table; the minute cut at its first second, the second clicked
// onto the plan; the piece of 3,5 m pulled along the seconds (30 first: told), then the minutes; the pace's piece of
// 5 min pulled to an hour; the clock's second hand wound 5 s (the bucket overflows) then back to 1 s; the minute hand
// wound a quarter (told), then the whole hour, and again for the hydrant; a brick carried from the pile to the cage's
// corner; the row swept to 8 (told), then to 10; the floor swept into the depth; the loupe's row and floor; the cage
// raised to 10 layers, the loupe's cube.
//   E2E_BASE=http://localhost:5173 node apps/web/e2e/water-service.mjs <outDir>   [WS_FROM=<place>] [WS_NOVOICE=1]
import { createWalk, lessonUrl } from './lib/walk.mjs';

const LESSON = 'conversions-grandeurs-composees';
const CHAPTER = 'grandeurs_mesures';
const w = createWalk('water-service');

await w.run(async () => {
  const { page } = await w.student({ uid: 9600, lessonId: LESSON, url: `${lessonUrl(CHAPTER, LESSON)}?monde=1` });
  const until = (fn, arg, timeout = 30000) => page.waitForFunction(fn, arg, { timeout });
  const sayText = () => page.locator('[data-k2-say-text]').innerText();
  // every text Zéro's card shows during the whole walk is measured when it arrives: four lines at most
  const watchCard = () =>
    page.evaluate(() => {
      if (window.__wsLong) return;
      window.__wsLong = { seen: 0, long: new Set() };
      const measure = () => {
        const t = document.querySelector('[data-k2-say-text]');
        if (!t?.offsetParent || !t.textContent.trim()) return;
        // (the opening question is read from its own big card: the kit repeats it whole here, in every lesson)
        if (document.querySelector('[data-k2-card="hook"]')?.offsetParent) return;
        // (kit2d/feedback.js › runHint is the kit's own sentence, the same in every 2D lesson)
        if (t.textContent.startsWith('Les colis roulent avec toi')) return;
        const lines = Math.round(t.getBoundingClientRect().height / parseFloat(getComputedStyle(t).lineHeight));
        window.__wsLong.seen += 1;
        if (lines > 4) window.__wsLong.long.add(`${lines} lines « ${t.textContent.trim()} »`);
      };
      new MutationObserver(() => requestAnimationFrame(measure)).observe(document.body, {
        subtree: true,
        childList: true,
        characterData: true,
      });
    });
  await watchCard();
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
    // the brevet page and Zéro's verdict are read TOGETHER: neither lies on the other (a page with a table is tall)
    const gap = await page.evaluate(() => {
      const say = document.querySelector('[data-k2-say]');
      const sheet = document.querySelector('.k2-copy--scene');
      if (!say?.classList.contains('is-on') || !sheet?.offsetParent) return null;
      const s = say.getBoundingClientRect();
      const c = sheet.getBoundingClientRect();
      const apart = Math.max(c.left - s.right, s.left - c.right, c.top - s.bottom, s.top - c.bottom);
      return Math.round(apart);
    });
    if (gap !== null) w.check(gap >= 0, `${where}: the page and Zéro's card do not overlap (${gap} px apart)`);
  };
  const noCut = async (where) => {
    const v = await page.evaluate(() => window.__k2.voice());
    w.check(
      !v?.cuts?.length,
      `${where}: no sentence of the voice was cut${v?.cuts?.length ? ` (${v.cuts.join(', ')})` : ''}`,
    );
  };
  /** A REAL drag (every gesture is walked with the mouse at least once): down on `from`, moved in steps, up on `to`. */
  const mouseDrag = async (from, to) => {
    await page.mouse.move(from[0], from[1]);
    await page.mouse.down();
    await page.mouse.move(to[0], to[1], { steps: 14 });
    await page.mouse.up();
  };
  /** A wrong answer, then: the right one is NOT on screen (his value stays, the world says what is wrong with it). */
  const wrongNotFollowedByRight = async (where, right) => {
    const text = await sayText();
    w.check(!text.includes(String(right)), `${where}: after a wrong answer, the right one (${right}) is not shown`);
  };
  /** The voice's highlight: the word said lights up in the text shown for its line (`data-k2-read`), and moves on. */
  const textLights = async (where) => {
    await until(() => window.__k2.voice()?.state === 'speaking', null, 15000);
    await until(() => window.__k2.voice().now !== null, null, 8000);
    const word1 = (await page.evaluate(() => window.__k2.voice())).now;
    const lit = await page.evaluate(() => Boolean(document.querySelector('[data-k2-read] .k2-w.is-now')));
    await page.waitForTimeout(900);
    const word2 = (await page.evaluate(() => window.__k2.voice())).now;
    w.check(
      lit && word1 && word2 && word1 !== word2,
      `${where}: its words light up one by one as he says them (« ${word1} » then « ${word2} »)`,
    );
  };
  /** The parcel run (kit2d, Ligne Express's): the first parcel wrong on purpose, the right one never marked after it. */
  const parcelRun = async (where, endSel) => {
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
      }
      await page.locator(`[data-k2-parcel="${r}"]`).click({ force: true });
      await until((i) => window.__k2.right() !== i, r, 20000);
      n += 1;
    }
    w.check(n >= 1, `${where}: ${n} questions caught on parcels`);
  };

  const FROM = process.env.WS_FROM ?? '';
  const NOVOICE = Boolean(process.env.WS_NOVOICE);
  const ORDER = ['', 'piste', 'pompes', 'reserve', 'rush', 'teacher'];
  const from = (id) => ORDER.indexOf(FROM) <= ORDER.indexOf(id);
  const btn = async (id) => {
    const b = page.locator(`[data-k2-btn="${id}"]:not([disabled])`).first();
    await b.waitFor({ timeout: 90000 });
    // a button that does not take the click: the screen is kept, to see what covers it
    await b.click({ timeout: 20000 }).catch(async (err) => {
      await w.shot(page, `stuck-${id}`);
      throw err;
    });
  };
  /** A number typed in a field, then its « Valider ✓ ». */
  const answer = async (id, v) => {
    const f = page.locator(`[data-k2-input="${id}"]:not([disabled])`).first();
    await f.waitFor({ timeout: 90000 });
    await f.fill(String(v));
    await btn(`${id}-ok`);
  };
  const reason = async (id, wrongFirst = false) => {
    await page.waitForSelector(`[data-k2-reasons="${id}"]`, { timeout: 90000 });
    if (wrongFirst) {
      await page.evaluate((id) => {
        const box = document.querySelector(`[data-k2-reasons="${id}"]`);
        [...box.querySelectorAll('button')].find((b) => b !== box.k2Right).click();
      }, id);
      await page.waitForTimeout(400);
      const cls = await page.evaluate(
        (id) => document.querySelector(`[data-k2-reasons="${id}"]`).k2Right.className,
        id,
      );
      w.check(!/is-right/.test(cls), `${id}: after a wrong reason, the right one is not marked`);
      await w.shot(page, `r-${id}-wrong`);
    }
    await page.evaluate((id) => document.querySelector(`[data-k2-reasons="${id}"]`).k2Right.click(), id);
  };
  /** Waits until the place's state passes `fn(s, arg)` (a pure function, sent as its source); on a timeout the error
   * names the wait and the state the place was in, and what Zéro said. */
  const placeState = (fn, arg, timeout = 30000) =>
    page
      .waitForFunction(
        ([src, a]) => {
          const s = document.querySelector('[data-k2-place]')?.wsState?.();
          // eslint-disable-next-line no-new-func
          return s ? new Function('s', 'a', `return (${src})(s, a)`)(s, a) : false;
        },
        [String(fn), arg],
        { timeout },
      )
      .catch(async (err) => {
        const s = await page.evaluate(() => document.querySelector('[data-k2-place]')?.wsState?.() ?? null);
        throw new Error(
          `${err.message} — waiting for ${String(fn)}; state ${JSON.stringify(s)}; Zéro « ${await sayText()} »`,
        );
      });
  /** A point of the place's viewBox → the screen. */
  const pt = (X, Y) =>
    page.evaluate(
      ([X, Y]) => {
        const svg = document.querySelector('[data-k2-place] [data-k2-svg]');
        const p = svg.createSVGPoint();
        p.x = X;
        p.y = Y;
        const q = p.matrixTransform(svg.getScreenCTM());
        return [q.x, q.y];
      },
      [X, Y],
    );
  const drag = async (a, b) => mouseDrag(await pt(...a), await pt(...b));
  const clickAt = async (a) => page.mouse.click(...(await pt(...a)));
  const said = async (re, what) => {
    await page.waitForTimeout(350);
    const text = await sayText();
    w.check(re.test(text), `${what} (« ${text.slice(0, 90)} »)`);
  };
  const dark = async (where) => {
    const bad = await page.evaluate(() => {
      const lum = (c) => {
        const m = c.match(/[\d.]+/g)?.map(Number);
        if (!m || (m.length > 3 && m[3] < 0.5)) return 1;
        return (0.299 * m[0] + 0.587 * m[1] + 0.114 * m[2]) / 255;
      };
      return [...document.querySelectorAll('.k2-dock, .k2-q, .k2-copy')]
        .filter((n) => n.offsetParent && lum(getComputedStyle(n).backgroundColor) < 0.5)
        .map((n) => n.className);
    });
    w.check(
      bad.length === 0,
      `${where}: the console and its cards are light${bad.length ? ` (${bad.join(' | ')})` : ''}`,
    );
  };
  /** Zéro stands at his size in the place: as tall as a friend, never tiny. */
  const zeroSize = async (where) => {
    const r = await page.evaluate(() => {
      const z = document.querySelector('[data-k2-place] [data-ws-zero]')?.getBoundingClientRect().height ?? 0;
      const p = document.querySelector('[data-k2-place] [data-ws-person]')?.getBoundingClientRect().height ?? 0;
      return [z, p];
    });
    w.check(
      r[0] > 0 && r[1] > 0 && r[0] / r[1] > 0.7,
      `${where}: Zéro at his size (${Math.round(r[0])} px, a person ${Math.round(r[1])} px)`,
    );
  };
  const ride = async (to) => {
    await until(() => window.__k2.scene() === 'ride', null, 90000);
    w.check(
      (await page.locator('[data-k2-ride-calc], [data-k2-input^="ride"]').count()) === 0,
      `ride to ${to}: pure play, no calculation on the road`,
    );
    if (to === 'piste') {
      await page.waitForTimeout(2500);
      await w.shot(page, '10-ride');
    }
    await page.evaluate(() => window.__k2.boost(4));
    await until(() => document.querySelector('[data-k2-arrive]')?.textContent, null, 120000);
    if (to !== 'rush') await until((id) => window.__k2.scene() === id, to, 60000);
  };
  /** The brevet copy: a wrong first hole on purpose (marked, HIS value kept), then the right fill; then the windows. */
  const copy = async (where, shotName, windows = 1) => {
    await page.waitForSelector('[data-k2-copy]', { timeout: 120000 });
    const right = await page.evaluate(() => window.__k2.holes());
    w.check(right.length >= 3, `${where}: the copy has holes to fill (${right.length}: ${right.join(' | ')})`);
    const fill = async (wrong) => {
      // the holes in the page's order: a typed box or a row of words (a word may be a number: « on divise par 2 »)
      const holes = page.locator('[data-k2-copy] input[data-k2-hole], [data-k2-copy] .k2-pick');
      let k = 0;
      for (const [i, r] of right.entries()) {
        const hole = holes.nth(i);
        if ((await hole.evaluate((n) => n.tagName)) === 'INPUT') {
          await hole.fill(wrong && k === 0 ? String(Number(r.replace(',', '.').replace('−', '-')) + 1) : r);
          k += 1;
        } else await hole.locator(`[data-k2-word="${r.replace(/\\/g, '\\\\').replace(/"/g, '\\"')}"]`).click();
      }
    };
    // the grip MOVES the page by what the hand moves — it never jumps
    const grip = page.locator('.k2-copy--scene [data-k2-grip]');
    const boxOf = () => page.evaluate(() => document.querySelector('.k2-copy--scene').getBoundingClientRect().toJSON());
    const b0 = await boxOf();
    const g = await grip.boundingBox();
    await page.mouse.move(g.x + g.width / 2, g.y + g.height / 2);
    await page.mouse.down();
    await page.mouse.move(g.x + g.width / 2 - 30, g.y + g.height / 2 + 12, { steps: 4 });
    const b1 = await boxOf();
    await page.mouse.move(g.x + g.width / 2, g.y + g.height / 2, { steps: 4 });
    await page.mouse.up();
    const b2 = await boxOf();
    w.check(
      Math.abs(b1.x - b0.x + 30) <= 2 && Math.abs(b1.y - b0.y - 12) <= 2 && Math.abs(b2.x - b0.x) <= 2,
      `${where}: the grip moves the page with the hand (${Math.round(b1.x - b0.x)}, ${Math.round(b1.y - b0.y)}), and back`,
    );
    await fill(true);
    await btn('copy-check');
    await page.waitForTimeout(300);
    const first = page.locator('[data-k2-copy] input[data-k2-hole]').first();
    if (await first.count())
      w.check(
        (await first.evaluate((n) => n.classList.contains('is-no'))) &&
          (await first.inputValue()) !== right.find((r) => /^[-−]?[\d,.]+$/.test(r)),
        `${where}: a wrong hole is marked and keeps HIS number`,
      );
    await w.shot(page, shotName);
    await noCover(`${where} copy`);
    await dark(`${where} copy`);
    await fill(false);
    await btn('copy-check');
    for (let k = 0; k < windows; k += 1) {
      await page.waitForSelector('[data-k2-btn="understood"]', { timeout: 60000 });
      await page.waitForTimeout(700);
      await w.shot(page, `${shotName}-window${k || ''}`);
      await btn('understood');
      await page.waitForTimeout(500);
    }
  };
  /** A wrong number typed, HIS number told (the right one not shown), then the right one. */
  const wrongThenRight = async (id, wrong, right, where, hide) => {
    await answer(id, wrong);
    await page.waitForTimeout(400);
    await wrongNotFollowedByRight(where, hide ?? right);
    await answer(id, right);
  };

  await until(() => window.__k2?.scene());
  if (!FROM) {
    await w.shot(page, '01-intro');
    await noCover('intro');
    // the map: as a student, only the stops reached are open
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
    if (await page.locator('[data-k2-lab]').count()) {
      await page.locator('[data-k2-lab]').first().click();
      await page.waitForSelector('[data-k2-labhost] [data-lesson-lab]', { timeout: 20000 });
      w.check(await page.evaluate(() => window.__k2.state().lab), 'the lab opens over the lesson');
      await w.shot(page, '04-lab');
      await page.locator('[data-k2-labhost] [data-ll-close]').first().click();
      await until(() => !window.__k2.state().lab);
      w.check(true, 'the lab opens and closes');
    }
    await btn('start');
    await page.waitForSelector('[data-k2-card="hook"]', { timeout: 30000 });
    if (!NOVOICE) await textLights('the opening question');
    const hookText = await page.locator('[data-k2-card="hook"] svg').first().textContent();
    w.check(
      /20 km\/h/.test(hookText) && /6 m\/s/.test(hookText),
      'the opening question: the yard’s sign at 20 km/h and the cart at 6 m/s are drawn',
    );
    await w.shot(page, '05-hook');
    await dark('the opening question');
    await btn('hook-non');
    await until(() => document.querySelector('[data-k2-arrive]')?.textContent, null, 30000);
    w.check(true, 'stage start: the arrival sign before the check-up');
    await w.shot(page, '05b-stage-start');
    await btn('check-start');
    await parcelRun('check-up', '[data-k2-btn="check-go"]');
    await w.shot(page, '06-check-done');
    await btn('check-go');
    await ride('piste');
  } else if (FROM !== 'teacher') await page.evaluate((id) => window.__k2.jump(id), FROM);

  const est = async (id) => {
    const b = page.locator(`[data-k2-btn^="${id}-"]`).first();
    await b.waitFor({ timeout: 90000 });
    await b.click();
  };
  // ── the places' geometry (waterService/field.js), in the scene's viewBox ──
  const STRIP_Y = 84; // the strip: x 60 → 900, 14 px a tick, 44 px high
  const sX = (i) => 60 + 14 * i;
  const MID = STRIP_Y + 22;
  const TABLE = [90, 186];
  const PLAN = [90, 266];
  /** The real mouse along the clock's dial (centre (300, 170)), from one angle to another, 3° a step. */
  const wind = async (a0, a1, r = 70) => {
    const at = (a) => pt(300 + r * Math.sin((a * Math.PI) / 180), 170 - r * Math.cos((a * Math.PI) / 180));
    const p0 = await at(a0);
    await page.mouse.move(...p0);
    await page.mouse.down();
    const n = Math.max(1, Math.round(Math.abs(a1 - a0) / 3));
    for (let k = 1; k <= n; k += 1) await page.mouse.move(...(await at(a0 + ((a1 - a0) * k) / n)));
    await page.mouse.up();
  };

  // ── « La piste »: the strip of one hour cut to a minute, then to a second; glued back to an hour ──
  if (from('piste')) {
    await until(() => window.__k2.scene() === 'piste', null, 60000);
    await placeState((s) => s.cutting && s.strip === 'hour', null, 60000);
    await page.waitForTimeout(300);
    await w.shot(page, '11-piste');
    await noCover('piste');
    await dark('piste');
    await zeroSize('piste');
    // the cutter slid by the mouse to the first minute
    await drag([sX(0), STRIP_Y - 14], [sX(1), STRIP_Y - 14]);
    await placeState((s) => s.c === 1 && s.pick);
    w.check(true, 'piste: the cutter slid by the hand to the first minute');
    // the long part clicked: refused, HIS part told
    await clickAt([480, MID]);
    await said(/Ta part dure 59 min/, 'piste: the long part is told by HIS duration');
    await wrongNotFollowedByRight('piste, the long part', '720');
    await w.shot(page, '12-piste-long-part');
    // the part of one minute carried onto the plan: a minute is not a second
    await drag([sX(0.5), MID], PLAN);
    await said(/une minute/, 'piste: a minute laid on the plan is told');
    await w.shot(page, '13-piste-minute-on-plan');
    await page.waitForTimeout(2800);
    // … then to the table: opened, a minute's strip
    await drag([sX(0.5), MID], TABLE);
    await placeState((s) => s.strip === 'minute' && s.cutting && s.c === 0, null, 20000);
    await w.shot(page, '14-piste-minute');
    await drag([sX(0), STRIP_Y - 14], [sX(1), STRIP_Y - 14]);
    await placeState((s) => s.c === 1 && s.pick);
    await clickAt([sX(0.5), MID]);
    await placeState((s) => s.run === 7, null, 30000);
    await w.shot(page, '15-piste-truck');
    // VIVRE 2: a piece of 3,5 m pulled along the seconds — 30 first (told), then to 60; then the minutes
    await placeState((s) => s.phase === 'glue' && s.glue?.n === 1, null, 60000);
    await page.waitForSelector('[data-ws-handle="glue"]', { timeout: 30000 });
    await drag([sX(1), MID], [sX(30), MID]);
    await said(/30/, 'piste: a glued strip short of a minute is told by HIS count');
    await drag([sX(30), MID], [sX(60), MID]);
    await placeState((s) => s.glue?.m === '210 m', null, 20000);
    await page.waitForSelector('[data-ws-handle="glue"]', { timeout: 30000 });
    await drag([sX(1), MID], [sX(60), MID]);
    await placeState((s) => s.board === '12,6 km/h', null, 20000);
    await w.shot(page, '16-piste-glued');
    await reason('pi-dire1', true);
    await reason('pi-dire2', true);
    // PRÉVOIR: 63 km/h — 1 050 typed (a minute's metres), his piece laid, the truck runs one second, another speed
    await est('pi-est-0');
    await answer('pi-pred-0', 1050);
    await wrongNotFollowedByRight('piste, a prediction', '17,5');
    await page.waitForTimeout(900);
    await w.shot(page, '17-piste-prediction');
    await est('pi-est-1');
    await answer('pi-pred-1', '7,5');
    await wrongThenRight('pi-drone', 1020, '61,2', 'piste, the drone', '61,2');
    // the pace: a piece of 5 min pulled to an hour by the mouse
    await placeState((s) => s.phase === 'pace' && s.glue?.n === 1, null, 60000);
    await page.waitForSelector('[data-ws-handle="glue"]', { timeout: 30000 });
    await drag([sX(5), MID], [sX(60), MID]);
    await placeState((s) => s.glue?.n === 12, null, 10000);
    await w.shot(page, '18-piste-pace');
    await wrongThenRight('pi-pace', 18, 12, 'piste, the pace', '12');
    await reason('pi-bastien', true);
    await wrongThenRight('pi-fix', 720, 12, 'piste, Bastien', '12');
    await copy('piste', '19-piste-copy');
    if (!NOVOICE) await noCut('piste');
  }

  // ── « Le banc des pompes »: the clock wound a second, then an hour ──
  if (from('pompes')) {
    if (FROM !== 'pompes') await ride('pompes');
    await until(() => window.__k2.scene() === 'pompes', null, 60000);
    await placeState((s) => s.hand === 'sec', null, 60000);
    await w.shot(page, '20-pompes');
    await noCover('pompes');
    await dark('pompes');
    await zeroSize('pompes');
    // the second hand wound 5 s by the mouse: the bucket overflows (told), then back to 1 s
    await wind(0, 30);
    await placeState((s) => s.sec === 5);
    await said(/En 5 s/, 'pompes: five seconds wound are told by HIS litres');
    await w.shot(page, '21-pompes-overflow');
    await wind(30, 6);
    await placeState((s) => s.hand === null && s.sec === 1, null, 10000);
    // the minute hand: a quarter (told), then the whole hour
    await placeState((s) => s.hand === 'min', null, 60000);
    await wind(0, 90);
    await said(/15 min/, 'pompes: a quarter of an hour is told');
    await wind(90, 360);
    await placeState((s) => s.hand === null && s.min === 60, null, 10000);
    await placeState((s) => s.cages === 27, null, 10000);
    await w.shot(page, '22-pompes-hour');
    await reason('po-dire1', true);
    await reason('po-dire2', true);
    // PRÉVOIR: 42 m³/h — 42 000 typed (the volume converted, the hour forgotten), the gauge runs, another pump
    await est('po-est-0');
    await answer('po-pred-0', 42000);
    await wrongNotFollowedByRight('pompes, a prediction', '700');
    await page.waitForTimeout(1200);
    await w.shot(page, '23-pompes-prediction');
    await est('po-est-1');
    await answer('po-pred-1', 550);
    // the hydrant: the hour wound again
    await placeState((s) => s.phase === 'hydrant' && s.hand === 'min', null, 60000);
    await wind(0, 360);
    await placeState((s) => s.cages === 60, null, 10000);
    await w.shot(page, '24-pompes-hydrant');
    await wrongThenRight('po-hydrant', 1000, 60, 'pompes, the hydrant', '60 m');
    await reason('po-tank', true);
    await wrongThenRight('po-tank-l', '3,5', 3500, 'pompes, the tank');
    await reason('po-bastien', true);
    await wrongThenRight('po-fix', 42000, 700, 'pompes, Bastien', '700');
    await copy('pompes', '25-pompes-copy');
    if (!NOVOICE) await noCut('pompes');
  }

  // ── « La réserve »: a brick to the corner, the cage swept by rows, floors and layers; the loupe's centimetres ──
  if (from('reserve')) {
    if (FROM !== 'reserve') await ride('reserve');
    await until(() => window.__k2.scene() === 'reserve', null, 60000);
    await placeState((s) => s.brick, null, 60000);
    await w.shot(page, '30-reserve');
    await noCover('reserve');
    await dark('reserve');
    await zeroSize('reserve');
    // the cavalier cage (field.js › cav): x 60 + 30 i + d j, y 600 − 30 k − d j, d = 15 √½
    const d = 15 * Math.SQRT1_2;
    const L = 11 * Math.SQRT1_2; // the loupe: 22 px a cm, its corner (590, 560)
    await drag([430, 650], [75, 585]);
    await placeState((s) => s.cage && s.live === 'row', null, 10000);
    await drag([90, 585], [300, 585]);
    await placeState((s) => s.cage.a === 8);
    await said(/8 briques/, 'reserve: a row short is told by HIS count');
    await w.shot(page, '31-reserve-row-short');
    await drag([300, 585], [360, 585]);
    await placeState((s) => s.live === 'depth', null, 10000);
    await drag([210 + d, 570 - d], [210 + 10 * d, 570 - 10 * d]);
    await placeState((s) => s.live === 'lrow', null, 20000);
    await w.shot(page, '32-reserve-floor');
    await drag([612, 549], [810, 549]);
    await placeState((s) => s.live === 'ldepth', null, 10000);
    await drag([700 + L, 538 - L], [700 + 10 * L, 538 - 10 * L]);
    await placeState((s) => s.live === 'up', null, 30000);
    await w.shot(page, '33-reserve-loupe-floor');
    await drag([210 + 5 * d, 570 - 5 * d], [210 + 5 * d, 300 - 5 * d]);
    await placeState((s) => s.live === 'lup', null, 20000);
    await drag([700 + 5 * L, 538 - 5 * L], [700 + 5 * L, 340 - 5 * L]);
    await placeState((s) => s.loupe?.c === 10 && !s.live, null, 10000);
    await w.shot(page, '34-reserve-cube');
    await reason('re-dire1', true);
    await reason('re-dire2', true);
    // PRÉVOIR: 0,5 m³ in cm³ — 50 typed (the length's factor), the cage counts, another measure
    await est('re-est-0');
    await answer('re-pred-0', 50);
    await wrongNotFollowedByRight('reserve, a prediction', '500');
    await page.waitForTimeout(1200);
    await w.shot(page, '35-reserve-prediction');
    await est('re-est-1');
    await answer('re-pred-1', 70000);
    await wrongThenRight('re-tarp', 350, '3,5', 'reserve, the tarpaulin', '3,5');
    await w.shot(page, '36-reserve-tarp');
    await answer('re-hose', 400000);
    await said(/une direction/, 'reserve: a hose swept as a floor is told');
    await wrongNotFollowedByRight('reserve, the hose', '4 000');
    await answer('re-hose', 4000);
    await reason('re-bastien', true);
    await wrongThenRight('re-fix', 400, 40000, 'reserve, Bastien', '40 000');
    await copy('reserve', '37-reserve-copy');
    if (!NOVOICE) await noCut('reserve');
  }

  if (from('rush')) {
    if (FROM !== 'rush') await ride('rush');
    await btn('rush-start');
    await parcelRun('the last round', '[data-k2-reasons="rush-sort-0"]');
    await w.shot(page, '60-rush-sort');
    for (let k = 0; k < 4; k += 1) await reason(`rush-sort-${k}`, k === 0);
    await page.waitForSelector('[data-k2-copy]', { timeout: 120000 });
    await w.shot(page, '60b-rush-problem');
    await noCover('the last round, the problem');
    await copy('the last round', '61-rush-copy', 0);
    await until(() => window.__k2.scene() === 'end', null, 60000);
    if (!FROM) {
      w.check(await page.locator('[data-k2-end-pair]').count(), 'the end: the opening answer beside the proved one');
      w.check(
        /21,6/.test(await page.locator('[data-k2-end-pair]').innerText()),
        'the end: what he proved is written under it (6 m/s = 21,6 km/h)',
      );
    }
    await w.shot(page, '62-end');
    const keys = !FROM || FROM === 'piste' ? await page.locator('[data-k2-end-key]').count() : 0;
    // the fiche's benches: each window's own objects — the strip of one hour, the clock, the cage — moved by hand
    const benchText = () =>
      page.evaluate(() =>
        ['[data-kb-formula]', '[data-kb-scene]', '[data-kb-say]']
          .map((q) => document.querySelector(q).textContent)
          .join(),
      );
    const pull = async (sel, dx, dy) => {
      const b = await page.locator(sel).first().boundingBox();
      const [x, y] = [b.x + b.width / 2, b.y + b.height / 2];
      await page.mouse.move(x, y);
      await page.mouse.down();
      await page.mouse.move(x + dx, y + dy, { steps: 8 });
      await page.mouse.up();
    };
    const press =
      (...ids) =>
      async () => {
        for (const id of ids) await page.locator(`[data-kb-scene] [data-press="${id}"]`).first().click();
      };
    const type = (hook, n) => async () => {
      await page.fill(`[${hook}]`, n);
      await page.press(`[${hook}]`, 'Enter');
    };
    const BENCHES = [
      [
        'bande',
        [
          ['the strip’s end pulled', () => pull('[data-drag="end"]', -120, 0)],
          ['cut to a minute', press('cut:1')],
          ['cut to a second', press('cut:2')],
          ['typing 57,6', type('data-ws-lab-v', '57,6')],
        ],
      ],
      [
        'horloge',
        [
          ['the hand wound back', () => pull('[data-drag="hand"]', -60, 60)],
          ['the unit tapped', press('unit:L/s')],
          ['typing 125', type('data-ws-lab-q', '125')],
          ['the unit tapped back', press('unit:L/min')],
        ],
      ],
      [
        'cube',
        [
          ['the cube swept', () => pull('[data-drag="sweep"]', 0, -120)],
          ['the big unit tapped', press('big:km')],
          ['the small unit tapped', press('small:m')],
          ['the floor swept back', () => pull('[data-drag="sweep"]', 0, 100)],
        ],
      ],
    ];
    for (let k = 0; k < keys; k += 1) {
      const [kind, moves] = BENCHES[k];
      await page.locator('[data-k2-end-key]').nth(k).click();
      await page.waitForSelector(
        `[data-ws-lab="${kind}"] [data-kb-scene] [data-drag], [data-ws-lab="${kind}"] [data-kb-scene] [data-press]`,
        { timeout: 15000 },
      );
      let was = await benchText();
      for (const [what, move] of moves) {
        await move();
        await page.waitForTimeout(150);
        const now = await benchText();
        w.check(
          now !== was && (await page.locator('[data-ws-lab] [data-kb-formula] .katex').count()) >= 1,
          `fiche bench ${kind}: ${what} changes what it says`,
        );
        was = now;
      }
      w.check(
        (await page.locator('.kb__quest.is-won').count()) === 1,
        `fiche bench ${kind}: its challenge is won by his hand`,
      );
      await w.shot(page, `63-fiche-lab-${kind}`);
      await page.keyboard.press('Escape');
      await page.waitForTimeout(300);
    }
    if (!FROM || FROM === 'piste') w.check(keys === 3, `the end: the three windows open with their bench (${keys})`);
  }

  if (FROM !== 'teacher' && !NOVOICE) {
    const card = await page.evaluate(
      () => window.__wsLong && { seen: window.__wsLong.seen, long: [...window.__wsLong.long] },
    );
    w.check(
      card?.seen > 50 && card.long.length === 0,
      `Zéro's card: four lines at most (${card?.seen} texts measured)${card?.long.length ? ` — ${card.long.join(' | ')}` : ''}`,
    );
    await noCut('the whole lesson');
    const v = await page.evaluate(() => window.__k2.voice());
    w.check(
      v.unread.length === 0,
      `voice: every line said had its text on screen to light up (${v.unread.join(' ') || 'all'})`,
    );
    w.check(v.stale.length === 0, `voice: no stale clip (${v.stale.join(' ') || 'none'})`);
    console.log(`voice: ${v.misses.length} card texts without a line${v.misses.map((t) => `\n  « ${t} »`).join('')}`);
    console.log(`voice: ${v.untimed?.length ?? '?'} lines without timings: ${(v.untimed ?? []).join(' ')}`);
  }

  // ── a TEACHER opens each stage straight from the map (lessonEntry.teacherInWorld), with the real button ──
  {
    const { page: tp } = await w.teacher({ uid: 9611, lessonId: LESSON, url: `${lessonUrl(CHAPTER, LESSON)}?monde=1` });
    await tp.waitForFunction(() => window.__k2?.scene(), null, { timeout: 30000 });
    for (const id of ['piste', 'pompes', 'reserve']) {
      await tp.locator('[data-k2-map]').click();
      await tp.waitForSelector(`[data-k2-map-stop="${id}"]`);
      const open = await tp.locator(`[data-k2-map-stop="${id}"]:not([disabled])`).count();
      if (id === 'piste') await w.shot(tp, '70-teacher-map');
      w.check(open === 1, `teacher: the stop « ${id} » is open on his map from the start`);
      if (!open) {
        await tp.locator('[data-k2-map-close]').click();
        continue;
      }
      await tp.locator(`[data-k2-map-stop="${id}"]`).click();
      await tp.waitForFunction((id) => window.__k2.scene() === id, id, { timeout: 30000 });
      await tp.waitForSelector('[data-k2-place] [data-ws-layer="things"]', { state: 'attached', timeout: 30000 });
      await tp.waitForTimeout(1500);
      w.check(true, `teacher: « ${id} » opens straight from the map`);
      await w.shot(tp, `71-teacher-${id}`);
    }
    // a place left by the map says nothing more: its plans die with it (kit2d/dom.js › createTurns)
    const stop = async (id) => {
      await tp.locator('[data-k2-map]').click();
      await tp.locator(`[data-k2-map-stop="${id}"]`).click();
      await tp.waitForFunction((id) => window.__k2.scene() === id, id, { timeout: 30000 });
    };
    await stop('piste');
    await tp.waitForTimeout(250);
    await stop('reserve');
    const heard = await tp.evaluate(
      () =>
        new Promise((done) => {
          const said = new Set();
          const t = setInterval(() => said.add(document.querySelector('[data-k2-say-text]')?.textContent ?? ''), 100);
          setTimeout(() => {
            clearInterval(t);
            done([...said].filter(Boolean));
          }, 12000);
        }),
    );
    w.check(
      heard.length > 0 && !heard.some((x) => /piste|camion|bande|cutter/i.test(x)),
      `a place left by the map says nothing more (${heard.length} sentences heard in the next one)`,
    );
  }

  // a lesson has ONE world (founder, 2026-12-10): the word of its former world opens NO world — the lesson's home
  {
    await page.goto(`${lessonUrl(CHAPTER, LESSON)}?monde=reglable`, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(4000);
    const there = await page.evaluate(() => ({
      world: Boolean(window.__k2) || Boolean(document.querySelector('[data-gameworld]')),
      body: document.body.innerText.length,
    }));
    w.check(!there.world && there.body > 0, '?monde=reglable opens no former world: the lesson’s home');
    if (process.argv[2]) await page.screenshot({ path: `${process.argv[2]}/90-no-former-world.png` });
  }
});
