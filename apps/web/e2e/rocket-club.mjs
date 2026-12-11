// THE WALK OF « Le club fusée » (`rocket-club`, lesson `lire-une-fonction`): played on a running vite of this tree, the API doubled in the
// browser (lib/walk.mjs). Every screen is checked (nothing scrolls or is cut, no text under 12 px, no raw formula). The
// rules of GAME_WORLD.md §0 every 2D lesson keeps: Zéro's card covers no control; no voice is cut; a wrong answer is
// never followed by the right one shown; the map as a teacher (every stop) and as a student (the stops reached); the lab
// opens and closes; the stage start, the check-up's parcel run and the ride (pure play) are kit2d's (Ligne Express's);
// the voice's words light up in the text shown for each line, and no line said has timings of another wording.
// EVERY GESTURE IS WALKED WITH THE REAL MOUSE AT LEAST ONCE (`mouseDrag`, page.mouse — never only a test handle: the
// owner could not move the hauban's pieces while a handle laid them, green; GAME_WORLD.md §0bis).
// The three places: « Le carnet de vol » (columns computed, COPIES carried onto the grid as points, the launch traces
// the curve), « La vidéo du tir » (the playhead slid to a time, the height read on the mast, the altimeter's table),
// « Le balcon du gymnase » (flags planted at every moment the rocket is at a level, the club's report with units).
// Then the last round and a TEACHER's session that opens each stage from the map.
// `RC_FROM=carnet|video|balcon|rush|teacher` starts the walk there (a dev shortcut); `RC_NOVOICE=1` skips the voice's
// checks (before the clips are made).
//   E2E_BASE=http://localhost:5173 node apps/web/e2e/rocket-club.mjs <outDir>
import { createWalk, lessonUrl } from './lib/walk.mjs';

const LESSON = 'lire-une-fonction';
const CHAPTER = 'organisation_gestion_donnees_fonctions';
const w = createWalk('rocket-club');

/** The field's grid (field.js › FRAME_G): a time and a height → the place's viewBox. */
const GX = 330;
const GY = 600;
const U = 40;
const at = (t, y = 0) => [GX + U * t, GY - U * y];
/** The notebook's column t (carnet.js › TAB). */
const col = (t) => [104 + 32 * t, 142];
const HEAD_Y = 636;
const BUCKET = [252, 640];

await w.run(async () => {
  const { page } = await w.student({ uid: 9600, lessonId: LESSON, url: `${lessonUrl(CHAPTER, LESSON)}?monde=1` });
  const until = (fn, arg, timeout = 30000) => page.waitForFunction(fn, arg, { timeout });
  const sayText = () => page.locator('[data-k2-say-text]').innerText();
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
      const atNow = await page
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
      if (atNow === 'end') break;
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

  const FROM = process.env.RC_FROM ?? '';
  const NOVOICE = Boolean(process.env.RC_NOVOICE);
  const ORDER = ['', 'carnet', 'video', 'balcon', 'rush', 'teacher'];
  const from = (id) => ORDER.indexOf(FROM) <= ORDER.indexOf(id);
  const btn = async (id) => {
    const b = page.locator(`[data-k2-btn="${id}"]:not([disabled])`).first();
    await b.waitFor({ timeout: 90000 });
    await b.click();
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
  const state = () => page.evaluate(() => document.querySelector('[data-k2-place]')?.rcState?.() ?? null);
  /** Waits until the place's state passes `fn(s, arg)` (a pure function, sent as its source). */
  const placeState = (fn, arg, timeout = 30000) =>
    page.waitForFunction(
      ([src, a]) => {
        const s = document.querySelector('[data-k2-place]')?.rcState?.();
        // eslint-disable-next-line no-new-func
        return s ? new Function('s', 'a', `return (${src})(s, a)`)(s, a) : false;
      },
      [String(fn), arg],
      { timeout },
    );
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
  const click = async (a) => {
    const p = await pt(...a);
    await page.mouse.move(p[0], p[1]);
    await page.mouse.down();
    await page.mouse.up();
  };
  const dark = async (where) => {
    const bad = await page.evaluate(() => {
      const lum = (c) => {
        const m = c.match(/[\d.]+/g)?.map(Number);
        if (!m || (m.length > 3 && m[3] < 0.5)) return 1;
        return (0.299 * m[0] + 0.587 * m[1] + 0.114 * m[2]) / 255;
      };
      return [...document.querySelectorAll('.k2-dock, .rc-q, .k2-q, .k2-copy, .rc-plate')]
        .filter((n) => n.offsetParent && lum(getComputedStyle(n).backgroundColor) < 0.5)
        .map((n) => n.className);
    });
    w.check(
      bad.length === 0,
      `${where}: the console and its cards are light${bad.length ? ` (${bad.join(' | ')})` : ''}`,
    );
  };
  /** Zéro stands at his size on the field: as tall as a club member, never tiny. */
  const zeroSize = async (where) => {
    const r = await page.evaluate(() => {
      const z = document.querySelector('[data-k2-place] [data-rc-zero]')?.getBoundingClientRect().height ?? 0;
      const p = document.querySelector('[data-k2-place] [data-rc-person]')?.getBoundingClientRect().height ?? 0;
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
    if (to === 'carnet') {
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
      const inputs = page.locator('[data-k2-copy] input[data-k2-hole]');
      let k = 0;
      for (const r of right) {
        if (/^[\d,.]+$/.test(r)) {
          await inputs.nth(k).fill(wrong && k === 0 ? String(Number(r.replace(',', '.')) + 1) : r);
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
    const first = page.locator('[data-k2-copy] input[data-k2-hole]').first();
    if (await first.count())
      w.check(
        (await first.evaluate((n) => n.classList.contains('is-no'))) &&
          (await first.inputValue()) !== right.find((r) => /^[\d,.]+$/.test(r)),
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
      await page.locator('[data-k2-labhost] [data-wb-close]').click();
      await until(() => !window.__k2.state().lab);
      w.check(true, 'the lab opens and closes');
    }
    await btn('start');
    await page.waitForSelector('[data-k2-card="hook"]', { timeout: 30000 });
    if (!NOVOICE) await textLights('the opening question');
    await w.shot(page, '05-hook');
    await dark('the opening question');
    await btn('hook-one');
    await until(() => document.querySelector('[data-k2-arrive]')?.textContent, null, 30000);
    w.check(true, 'stage start: the arrival sign before the check-up');
    await w.shot(page, '05b-stage-start');
    await btn('check-start');
    await parcelRun('check-up', '[data-k2-btn="check-go"]');
    await w.shot(page, '06-check-done');
    await btn('check-go');
    await ride('carnet');
  } else if (FROM !== 'teacher') await page.evaluate((id) => window.__k2.jump(id), FROM);

  // ── « Le carnet de vol »: the table, the points, the curve ──
  if (from('carnet')) {
    await until(() => window.__k2.scene() === 'carnet', null, 60000);
    await page.waitForSelector('[data-k2-input="ca-val-0"]', { timeout: 60000 });
    await page.waitForTimeout(400);
    await w.shot(page, '11-carnet');
    await noCover('carnet');
    await dark('carnet');
    await zeroSize('carnet');
    await answer('ca-val-0', 10); // 2 × 6 − 2: the parenthesis forgotten
    await page.waitForTimeout(300);
    await wrongNotFollowedByRight('carnet, h(2)', '= 8');
    w.check(!('2' in (await state()).vals), 'carnet: a wrong value is not written in the notebook');
    await w.shot(page, '12-carnet-paren');
    await answer('ca-val-0', 8);
    await answer('ca-val-1', 9);
    await answer('ca-val-2', 8);
    await placeState((s) => s.pick.length === 5, null, 60000);
    await w.shot(page, '13-carnet-full');
    // a COPY of column 2 laid SWAPPED, at (8 ; 2), with the mouse: HIS point stays, red; the notebook keeps its column
    await drag(col(2), at(8, 2));
    await placeState((s) => s.his && s.his[0] === 8 && s.his[1] === 2);
    w.check(
      !(await state()).placed.includes(2) && (await page.locator('[data-rc-piece="col2"]').count()) === 1,
      'carnet: the swapped point stays as HIS, the column stays in the notebook',
    );
    await w.shot(page, '14-carnet-swapped');
    await drag(col(2), at(2, 8));
    await placeState((s) => s.placed.includes(2));
    for (const t of [1, 3, 4, 5]) {
      await click(col(t));
      await placeState((s, t) => s.placed.includes(t), t);
    }
    await btn('ca-launch');
    await placeState((s) => s.trace !== null && s.trace >= 5.99, null, 30000);
    await page.waitForTimeout(400);
    await w.shot(page, '15-carnet-curve');
    await reason('ca-dire', true);
    await answer('ca-pred-0', 3); // h(0,5) = 2,75: his point laid where 3 says
    await page.waitForTimeout(400);
    await wrongNotFollowedByRight('carnet, the prediction', '2,75');
    await w.shot(page, '16-carnet-pred-wrong');
    await answer('ca-pred-1', '8,75');
    await reason('ca-hugo', true);
    await w.shot(page, '17-carnet-hugo');
    await copy('carnet', '18-carnet-copy');
  }

  // ── « La vidéo du tir »: the image read on the curve, then in a table ──
  if (from('video')) {
    if (FROM !== 'video') await ride('video');
    await placeState((s) => s.headOn && s.want === 1, null, 90000);
    await page.waitForTimeout(400);
    await w.shot(page, '21-video');
    await noCover('video');
    await dark('video');
    // the playhead slid with the mouse to the WRONG time first (3 s), then to 1 s
    await drag([at(0)[0], HEAD_Y], [at(3)[0], HEAD_Y]);
    await placeState((s) => s.head === 3);
    w.check(/(^|\D)3\s?s\b/u.test(await sayText()), 'video: the playhead at another time is told by HIS time');
    await drag([at(3)[0], HEAD_Y], [at(1)[0], HEAD_Y]);
    await answer('vi-read-0', 1); // the time typed instead of the height
    await page.waitForTimeout(300);
    await wrongNotFollowedByRight('video, h(1)', '5 m');
    await w.shot(page, '22-video-axis');
    await answer('vi-read-0', 5);
    await placeState((s) => s.want === 4, null, 30000);
    await click([at(1)[0], HEAD_Y]);
    await answer('vi-read-1', 8);
    await placeState((s) => s.want === 10, null, 30000);
    await click([at(4)[0], HEAD_Y]);
    await answer('vi-read-2', 2);
    await answer('vi-log', 10); // h(2) read backwards: the time when it is at 2 m
    await page.waitForTimeout(300);
    await wrongNotFollowedByRight('video, the altimeter', 'est 8');
    await w.shot(page, '23-video-log');
    await answer('vi-log', 8);
    await reason('vi-dire', true);
    await answer('vi-pred-0', 9); // h(9) = 3: he gives the time
    await page.waitForTimeout(300);
    await w.shot(page, '24-video-pred-wrong');
    await answer('vi-pred-1', 7);
    await reason('vi-tom', true);
    await w.shot(page, '25-video-tom');
    await copy('video', '26-video-copy');
  }

  // ── « Le balcon du gymnase »: every antecedent, then the readings said with units ──
  if (from('balcon')) {
    if (FROM !== 'balcon') await ride('balcon');
    await placeState((s) => s.planting && s.level === 8, null, 90000);
    await page.waitForTimeout(400);
    await w.shot(page, '31-balcon');
    await noCover('balcon');
    await dark('balcon');
    await zeroSize('balcon');
    // a flag under 3 s (the top, 9 m) with the mouse: told by ITS height, it comes back
    await drag(BUCKET, at(3));
    await page.waitForTimeout(400);
    w.check((await state()).flags.length === 0, 'balcon: a flag at another height comes back to the bucket');
    await drag(BUCKET, at(2));
    await placeState((s) => s.flags.includes(2));
    await btn('ba-done'); // one flag only
    await page.waitForTimeout(300);
    await wrongNotFollowedByRight('balcon, one flag', '4 s');
    await w.shot(page, '32-balcon-one-flag');
    await drag(BUCKET, at(4));
    await placeState((s) => s.flags.includes(4));
    await btn('ba-done');
    await reason('ba-dire', true);
    await reason('ba-gutter', true);
    await w.shot(page, '33-balcon-gutter');
    await reason('ba-antenna');
    await placeState((s) => s.planting && s.level === 5, null, 60000);
    await drag(BUCKET, at(1));
    await placeState((s) => s.flags.includes(1));
    await drag(BUCKET, at(7));
    await placeState((s) => s.flags.includes(7));
    await w.shot(page, '34-balcon-window');
    await btn('ba-window');
    await reason('ba-report-0', true);
    await w.shot(page, '35-balcon-report');
    await reason('ba-report-1');
    await copy('balcon', '36-balcon-copy', 2);
  }

  if (from('rush')) {
    if (FROM !== 'rush') await ride('rush');
    await btn('rush-start');
    await parcelRun('the last round', '[data-k2-reasons="rush-sort-0"]');
    await w.shot(page, '60-rush-sort');
    for (let k = 0; k < 4; k += 1) await reason(`rush-sort-${k}`);
    await copy('the last round', '61-rush-copy', 0);
    await until(() => window.__k2.scene() === 'end', null, 60000);
    if (!FROM)
      w.check(await page.locator('[data-k2-end-pair]').count(), 'the end: the opening answer beside the proved one');
    await w.shot(page, '62-end');
    // the four windows are open only when the run went through the three places
    const keys = !FROM || FROM === 'carnet' ? await page.locator('[data-k2-end-key]').count() : 0;
    for (let k = 0; k < keys; k += 1) {
      await page.locator('[data-k2-end-key]').nth(k).click();
      await page.waitForSelector('[data-rc-lab-x]', { timeout: 15000 });
      await page.locator('[data-rc-lab-x]').fill(String(3 + k));
      await page.locator('[data-rc-lab-x]').press('Enter'); // a typed number is judged on a pause or Enter
      await page.waitForTimeout(250);
      await w.shot(page, `63-fiche-lab-${k}`);
      // the bench answers his hand: a point carried, a moment slid, the line raised, the stopwatch turned
      const said = () => page.locator('[data-rc-lab-out]').innerText();
      const before = await said();
      const grip = await page.locator('[data-kb-scene] [data-drag]').first().boundingBox();
      const g = [grip.x + grip.width / 2, grip.y + grip.height / 2];
      await page.mouse.move(g[0], g[1]);
      await page.mouse.down();
      await page.mouse.move(g[0] + [94, 96, 0, -70][k], g[1] + [-278, 0, -60, 40][k], { steps: 10 });
      await page.mouse.up();
      if (k === 2) await page.locator('[data-press="mark:0"]').click();
      w.check((await said()) !== before, `the bench ${k + 1}: the scene answers his hand`);
      await w.shot(page, `64-fiche-lab-${k}-moved`);
      await page.locator('[data-kb-case]').last().click();
      await page.waitForTimeout(200);
      w.check(
        [/échangés/, /bon axe/, /encore la courbe ailleurs/, /autre chose/][k].test(await said()),
        `the bench ${k + 1}: the trap is shown, and why`,
      );
      await w.shot(page, `65-fiche-lab-${k}-trap`);
      await page.locator('[data-rc-lab-x]').fill('');
      await page.locator('[data-rc-lab-x]').press('Enter'); // a typed number is judged on a pause or Enter
      w.check(/^Il faut un nombre/.test(await said()), `the bench ${k + 1}: an empty field leaves no old result`);
      await page.keyboard.press('Escape');
      await page.waitForTimeout(300);
    }
    if (!FROM || FROM === 'carnet') w.check(keys === 4, `the end: the four windows open with their live lab (${keys})`);
  }

  if (FROM !== 'teacher' && !NOVOICE) {
    await noCut('the whole lesson');
    const v = await page.evaluate(() => window.__k2.voice());
    w.check(
      v.unread.length === 0,
      `voice: every line said had its text on screen to light up (${v.unread.join(' ') || 'all'})`,
    );
    w.check(v.stale.length === 0, `voice: no stale clip (${v.stale.join(' ') || 'none'})`);
    // what a card showed with no line (a sentence built on his numbers may; a FIXED one must not — SOUND.md §7)
    console.log(`voice: ${v.misses.length} card texts without a line${v.misses.map((t) => `\n  « ${t} »`).join('')}`);
    console.log(`voice: ${v.untimed?.length ?? '?'} lines without timings: ${(v.untimed ?? []).join(' ')}`);
  }

  // ── a TEACHER opens each stage straight from the map (lessonEntry.teacherInWorld), with the real button ──
  {
    const { page: tp } = await w.teacher({ uid: 9601, lessonId: LESSON, url: `${lessonUrl(CHAPTER, LESSON)}?monde=1` });
    await tp.waitForFunction(() => window.__k2?.scene(), null, { timeout: 30000 });
    for (const id of ['carnet', 'video', 'balcon']) {
      await tp.locator('[data-k2-map]').click();
      await tp.waitForSelector(`[data-k2-map-stop="${id}"]`);
      const open = await tp.locator(`[data-k2-map-stop="${id}"]:not([disabled])`).count();
      if (id === 'carnet') await w.shot(tp, '70-teacher-map');
      w.check(open === 1, `teacher: the stop « ${id} » is open on his map from the start`);
      if (!open) {
        await tp.locator('[data-k2-map-close]').click();
        continue;
      }
      await tp.locator(`[data-k2-map-stop="${id}"]`).click();
      await tp.waitForFunction((id) => window.__k2.scene() === id, id, { timeout: 30000 });
      await tp.waitForSelector('[data-k2-place] [data-rc-layer="pieces"]', { timeout: 30000 });
      await tp.waitForTimeout(1500);
      w.check(true, `teacher: « ${id} » opens straight from the map`);
      await w.shot(tp, `71-teacher-${id}`);
    }
  }

  // a lesson has ONE world (founder, 2026-12-10): the word of a former world opens NO world — the lesson's home
  for (const word of ['reglable', 'galerie']) {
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
