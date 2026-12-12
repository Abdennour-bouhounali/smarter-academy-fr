// THE WALK OF « La place aux jets d’eau » (`water-jets`, lesson `equation-produit-nul`): played on a running vite of
// this tree, the API doubled in the browser (lib/walk.mjs). Every screen is checked (nothing scrolls or is cut, no text
// under 12 px, no raw formula). The rules of GAME_WORLD.md §0 every 2D lesson keeps: Zéro's card covers no control; no
// voice is cut; a wrong answer is never followed by the right one shown; the map as a teacher (every stop) and as a
// student (the stops reached); the lab opens and closes; the stage start, the check-up's parcel run and the ride (pure
// play) are kit2d's (Ligne Express's); the voice's words light up in the text shown for each line. EVERY GESTURE IS
// WALKED WITH THE REAL MOUSE (`page.mouse`): the carpet's valves, switches and general tap pressed, Zéro dragged along
// the ruler with the probe, a lamp taken back by a click, lamps carried from the basket, Hugo's lamp carried, the
// card's pieces pulled out in front of the bracket, a square tapped in two, pieces dropped in the mould, a term carried
// across « = » (GAME_WORLD.md §0bis); each bench moved by hand.
//   E2E_BASE=http://localhost:5173 node apps/web/e2e/water-jets.mjs <outDir>   [WJ_FROM=<place>] [WJ_NOVOICE=1]
import { createWalk, lessonUrl } from './lib/walk.mjs';

const LESSON = 'equation-produit-nul';
const CHAPTER = 'nombres_calculs';
const w = createWalk('water-jets');

// the places' geometry, in the scene's viewBox (gameworld/waterJets/field.js): the ruler x ↦ 480 + 50x, the floor at
// y 640; the carpet's valves at x 190 (rows y 300 + 52r), its switches at y 615 (x 512 + 72(c − 3,5)), the general tap;
// the basket of lamps; the program card's pieces (82 + 46j, 102 + 62i) and its slots
const RX = (x) => 480 + 50 * x;
const VALVE = (r) => [190, 300 + 52 * r];
const SWITCH = (c) => [512 + 72 * (c - 3.5), 615];
const TAP = [110, 250];
const BASKET = [891, 594];
const PIECE = (i, j, wide = false) => [82 + 46 * j + (wide ? 39 : 20), 102 + 62 * i + 20];
const SLOT = { front: [60, 254], a: [140, 254], b: [260, 254], left: [180, 122] };

await w.run(async () => {
  const { page } = await w.student({ uid: 9640, lessonId: LESSON, url: `${lessonUrl(CHAPTER, LESSON)}?monde=1` });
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

  const FROM = process.env.WJ_FROM ?? '';
  const NOVOICE = Boolean(process.env.WJ_NOVOICE);
  const ORDER = ['', 'tapis', 'arche', 'grandjet', 'rush', 'teacher'];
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
  /** One number typed in a console of several fields (`<id>-0`), then « Valider ✓ ». */
  const answer1 = async (id, v) => {
    const f = page.locator(`[data-k2-input="${id}-0"]:not([disabled])`).first();
    await f.waitFor({ timeout: 90000 });
    await f.fill(String(v));
    await btn(`${id}-ok`);
  };
  /** Two numbers typed (two lamps), then « Valider ✓ ». */
  const answer2 = async (id, a, b) => {
    const f = page.locator(`[data-k2-input="${id}-0"]:not([disabled])`).first();
    await f.waitFor({ timeout: 90000 });
    await f.fill(String(a));
    await page.locator(`[data-k2-input="${id}-1"]`).fill(String(b));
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
  /** Waits until the place's state passes `fn(s, arg)` (a pure function, sent as its source). */
  // on a timeout, the place's state and the world's sentence are printed before the walk stops
  const placeState = (fn, arg, timeout = 30000) =>
    page
      .waitForFunction(
        ([src, a]) => {
          const s = document.querySelector('[data-k2-place]')?.wjState?.();
          // eslint-disable-next-line no-new-func
          return s ? new Function('s', 'a', `return (${src})(s, a)`)(s, a) : false;
        },
        [String(fn), arg],
        { timeout },
      )
      .catch(async (e) => {
        const s = await page.evaluate(() => document.querySelector('[data-k2-place]')?.wjState?.());
        console.log(`waiting for ${String(fn)}: state ${JSON.stringify(s)} « ${await sayText().catch(() => '')} »`);
        throw e;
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
  const dark = async (where) => {
    const bad = await page.evaluate(() => {
      const lum = (c) => {
        const m = c.match(/[\d.]+/g)?.map(Number);
        if (!m || (m.length > 3 && m[3] < 0.5)) return 1;
        return (0.299 * m[0] + 0.587 * m[1] + 0.114 * m[2]) / 255;
      };
      return [...document.querySelectorAll('.k2-dock, .wj-q, .k2-q, .k2-copy, .wj-plate')]
        .filter((n) => n.offsetParent && lum(getComputedStyle(n).backgroundColor) < 0.5)
        .map((n) => n.className);
    });
    w.check(
      bad.length === 0,
      `${where}: the console and its cards are light${bad.length ? ` (${bad.join(' | ')})` : ''}`,
    );
  };
  /** Zéro stands at his size on the field: as tall as a friend, never tiny. */
  const zeroSize = async (where) => {
    const r = await page.evaluate(() => {
      const z = document.querySelector('[data-k2-place] [data-wj-zero]')?.getBoundingClientRect().height ?? 0;
      const p = document.querySelector('[data-k2-place] [data-wj-person]')?.getBoundingClientRect().height ?? 0;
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
    if (to === 'tapis') {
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
        if (/^-?[\d,.]+$/.test(r)) {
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
          (await first.inputValue()) !== right.find((r) => /^-?[\d,.]+$/.test(r)),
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
      await page.locator('[data-k2-labhost] [data-wb-close]').click();
      await until(() => !window.__k2.state().lab);
      w.check(true, 'the lab opens and closes');
    }
    await btn('start');
    await page.waitForSelector('[data-k2-card="hook"]', { timeout: 30000 });
    if (!NOVOICE) await textLights('the opening question');
    await w.shot(page, '05-hook');
    await dark('the opening question');
    await btn('hook-3');
    await until(() => document.querySelector('[data-k2-arrive]')?.textContent, null, 30000);
    w.check(true, 'stage start: the arrival sign before the check-up');
    await w.shot(page, '05b-stage-start');
    await btn('check-start');
    await parcelRun('check-up', '[data-k2-btn="check-go"]');
    await w.shot(page, '06-check-done');
    await btn('check-go');
    await ride('tapis');
  } else if (FROM !== 'teacher') await page.evaluate((id) => window.__k2.jump(id), FROM);

  /** A real click of the mouse on a point of the place's viewBox. */
  const press = async (p) => {
    const [x, y] = await pt(...p);
    await page.mouse.click(x, y);
    await page.waitForTimeout(120);
  };
  // the world's sentence may come after its water ran (1,3 s): wait for it, at most 6 s
  const said = async (re, where) => {
    await page.waitForTimeout(350);
    await page
      .waitForFunction(
        ([src, flags]) => new RegExp(src, flags).test(document.querySelector('[data-k2-say-text]')?.innerText ?? ''),
        [re.source, re.flags],
        { timeout: 6000 },
      )
      .catch(() => {});
    const t = await sayText();
    w.check(re.test(t), `${where} (« ${t.slice(0, 90)} »)`);
  };

  // ── « Le tapis de jets »: rows of water × columns of switches; the counter is 0 when ONE of them is 0 ──
  if (from('tapis')) {
    await until(() => window.__k2.scene() === 'tapis', null, 60000);
    await page.waitForSelector('[data-k2-btn="ta-ready"]', { timeout: 90000 });
    await page.waitForTimeout(400);
    await w.shot(page, '11-tapis');
    await noCover('tapis');
    await dark('tapis');
    await zeroSize('tapis');
    // two rows, no column: « il en manque 12 »
    await press(VALVE(0));
    await press(VALVE(1));
    await btn('ta-ready');
    await said(/il en manque 12/, 'tapis: too few jets told by HIS carpet (0 jets)');
    for (let c = 0; c < 6; c += 1) await press(SWITCH(c));
    await placeState((s) => s.n === 12);
    await btn('ta-ready');
    await w.shot(page, '12-tapis-twelve');
    // Inès: another way — 3 rows, 4 columns
    await page.waitForTimeout(1500);
    await press(VALVE(2));
    await press(SWITCH(4));
    await press(SWITCH(5));
    await placeState((s) => s.r === 3 && s.c === 4);
    await btn('ta-ready');
    await placeState((s) => s.pairs.length === 2);
    await w.shot(page, '13-tapis-two-ways');
    // the pause: everything open, the fewest presses
    await page.waitForSelector('[data-k2-btn="ta-pause"]', { timeout: 90000 });
    await placeState((s) => s.n === 48 && s.mode === 'free', null, 60000);
    await btn('ta-pause');
    await said(/il reste 48 jets/, 'tapis: the pause refused while 48 jets run');
    for (let r = 0; r < 6; r += 1) await press(VALVE(r));
    await placeState((s) => s.n === 0 && s.presses === 6);
    await w.shot(page, '14-tapis-pause');
    await btn('ta-pause');
    await reason('ta-dire1', true);
    await reason('ta-dire2', true);
    // PRÉVOIR: the lid — 5 rows, the counter at 0; HIS 8 told by its product, then a new case
    await answer('ta-lid1', 8);
    await said(/afficherait 40/, 'tapis: HIS 8 columns told by the counter they would make (40)');
    await wrongNotFollowedByRight('tapis, the lid', 'aucune colonne');
    await w.shot(page, '15-tapis-lid');
    await reason('ta-why');
    await answer('ta-lid2', 0);
    await reason('ta-lid0', true);
    await w.shot(page, '16-tapis-lid-zero');
    // Hugo: 6 jets with another number of rows — one jet first
    await page.waitForSelector('[data-k2-btn="ta-hugo"]', { timeout: 90000 });
    await placeState((s) => s.mode === 'free');
    await press(VALVE(0));
    await press(SWITCH(0));
    await btn('ta-hugo');
    await said(/1 jet : Hugo parle de 6 jets/, 'tapis: Hugo — HIS 1 jet told (singular)');
    for (let c = 1; c < 6; c += 1) await press(SWITCH(c));
    await placeState((s) => s.n === 6 && s.r === 1);
    await w.shot(page, '17-tapis-hugo');
    await btn('ta-hugo');
    // three factors: a valve first (refused), then the general tap
    await placeState((s) => s.mode === 'tap', null, 60000);
    await press(VALVE(3));
    await said(/ne coupe qu’une rangée/, 'tapis: a valve is not the general tap');
    await press(TAP);
    await placeState((s) => s.g === 0);
    await w.shot(page, '18-tapis-tap');
    // the box's cards: a wrong 7 told, then 0 three times
    await wrongThenRight('ta-box0', 7, 0, 'tapis, the box', 'Le boîtier affiche 0');
    await answer('ta-box1', 0);
    await answer('ta-box2', 0);
    await copy('tapis', '19-tapis-copy');
  }

  // ── « Les arches »: lamps where the water touches the floor — each factor equal to 0 ──
  if (from('arche')) {
    if (FROM !== 'arche') await ride('arche');
    await until(() => window.__k2.scene() === 'arche', null, 60000);
    await page.waitForSelector('[data-k2-btn="ar-lamp"]', { timeout: 90000 });
    await page.waitForTimeout(400);
    await w.shot(page, '21-arche');
    await noCover('arche');
    await dark('arche');
    await zeroSize('arche');
    // the probe: Zéro dragged along the ruler, a lamp laid at 3, another at 1 (dry), taken back, then −1
    await drag([RX(5), 600], [RX(3), 600]);
    await placeState((s) => s.zx === 3);
    await w.shot(page, '22-arche-probe');
    await btn('ar-lamp');
    await drag([RX(3), 600], [RX(1), 600]);
    await placeState((s) => s.zx === 1);
    await btn('ar-lamp');
    await btn('ar-open');
    await said(/éclaire le sol sec/, 'arche: HIS dry lamp told by the height there');
    await wrongNotFollowedByRight('arche, the probe', '−1');
    await w.shot(page, '23-arche-dry');
    await drag([RX(1), 600], [RX(-1), 600]);
    await placeState((s) => s.zx === -1);
    await press([RX(1), 628]); // the lamp at 1 taken back by a click
    await placeState((s) => s.lamps.includes(null));
    await btn('ar-lamp');
    await btn('ar-open');
    await placeState((s) => s.lit === 2, null, 30000);
    await w.shot(page, '24-arche-lit');
    // without the probe: lamps carried from the basket — the sign copied first (4 and 2), a new arch, then its feet
    await page.waitForSelector('[data-k2-btn="ar-open2"]', { timeout: 90000 });
    await placeState((s) => s.carry, null, 60000);
    await drag(BASKET, [RX(4), 630]);
    await drag(BASKET, [RX(2), 630]);
    await placeState((s) => !s.lamps.includes(null));
    await btn('ar-open2');
    await said(/pas 0/, 'arche: HIS lamp told by the factors there');
    await w.shot(page, '25-arche-blind-wrong');
    await placeState((s) => s.f === '(x - 1)(6 - x)' && s.carry && s.lamps.every((x) => x === null), null, 30000);
    await drag(BASKET, [RX(1), 630]);
    await drag(BASKET, [RX(6), 630]);
    await placeState((s) => !s.lamps.includes(null));
    await btn('ar-open2');
    await reason('ar-dire1', true);
    await reason('ar-dire2', true);
    // PRÉVOIR: by eye, then typed — a wrong pair (2 and 4) run, then new arches
    await btn('ar-eye-right');
    await page.waitForSelector('[data-k2-input="ar-pred0-0"]', { timeout: 60000 });
    await page.locator('[data-k2-input="ar-pred0-0"]').fill('2');
    await page.locator('[data-k2-input="ar-pred0-1"]').fill('4');
    await btn('ar-pred0-ok');
    await said(/Ta lampe en/, 'arche: a prediction told by HIS lamp');
    await wrongNotFollowedByRight('arche, a prediction', 'x = 1');
    await reason('ar-why', true);
    await answer1('ar-pred1', -1);
    await answer1('ar-pred2', 1);
    await page.waitForSelector('[data-k2-input="ar-pred3-0"]', { timeout: 60000 });
    await page.locator('[data-k2-input="ar-pred3-0"]').fill('5');
    await page.locator('[data-k2-input="ar-pred3-1"]').fill('2');
    await w.shot(page, '26-arche-predict');
    await btn('ar-pred3-ok');
    // the reverse: the sign copied first, then (x + 3)(2 − x)
    await page.waitForSelector('[data-k2-input="ar-rev-0"]', { timeout: 60000 });
    await page.locator('[data-k2-input="ar-rev-0"]').fill('-3');
    await page.locator('[data-k2-input="ar-rev-1"]').fill('2');
    await btn('ar-rev-ok');
    await said(/ne sort pas du sol/, 'arche: HIS reverse arch told where it leaves the floor');
    await w.shot(page, '27-arche-reverse-wrong');
    await page.locator('[data-k2-input="ar-rev-0"]').fill('3');
    await btn('ar-rev-ok');
    await reason('ar-trap', true);
    await w.shot(page, '28-arche-trap');
    await reason('ar-mate', true);
    // Hugo's lamp carried: to 0 first (told), then to −3
    await placeState((s) => s.carry, null, 30000);
    await drag([RX(3), 628], [RX(0), 630]);
    await said(/ce n’est pas 0/, 'arche: Hugo’s lamp at HIS disc told');
    await drag([RX(0), 628], [RX(-3), 630]);
    await placeState((s) => s.lit === 2, null, 30000);
    await w.shot(page, '29-arche-mate');
    await copy('arche', '30-arche-copy');
  }

  // ── « Le grand jet »: the card factorised before the lamps can read it ──
  if (from('grandjet')) {
    if (FROM !== 'grandjet') await ride('grandjet');
    await until(() => window.__k2.scene() === 'grandjet', null, 60000);
    await placeState((s) => s.mode === 'common', null, 90000);
    await page.waitForTimeout(400);
    await w.shot(page, '41-grandjet');
    await noCover('grandjet');
    await dark('grandjet');
    // 5x − x²: the 5 is not in both terms (it glides back), then x pulled out
    await drag(PIECE(0, 0), SLOT.front);
    await said(/n’est pas un facteur/, 'grandjet: a piece not in both terms told');
    await drag(PIECE(0, 1), SLOT.front);
    await placeState((s) => s.front === 'x');
    await w.shot(page, '42-grandjet-pulled');
    await btn('gj-prod-8');
    await page.waitForSelector('[data-k2-input="gj-five-0"]', { timeout: 60000 });
    await page.locator('[data-k2-input="gj-five-0"]').fill('5');
    await page.locator('[data-k2-input="gj-five-1"]').fill('5');
    await btn('gj-five-ok');
    await said(/même disque/, 'grandjet: two lamps on one disc told');
    await page.locator('[data-k2-input="gj-five-0"]').fill('0');
    await btn('gj-five-ok');
    // 6x − 4x²: x pulled out
    await placeState((s) => s.mode === 'common' && s.card.startsWith('6x'), null, 60000);
    await drag(PIECE(0, 2), SLOT.front);
    await placeState((s) => s.front === 'x');
    await page.locator('[data-k2-btn^="gj-prod"]:not([disabled])').first().click();
    await page.waitForSelector('[data-k2-input="gj-six-0"]', { timeout: 60000 });
    await page.locator('[data-k2-input="gj-six-0"]').fill('0');
    await page.locator('[data-k2-input="gj-six-1"]').fill('1,5');
    await btn('gj-six-ok');
    // the umbrella: 4 tapped in two; the mould filled the wrong way round first, then right
    await placeState((s) => s.mode === 'mould', null, 60000);
    await press(PIECE(0, 0));
    await placeState((s) => s.pieces[0] === 2);
    await drag(PIECE(1, 0), SLOT.a);
    await drag(PIECE(0, 0), SLOT.b);
    await placeState((s) => s.a === 1 && s.b === 1);
    await w.shot(page, '43-grandjet-mould-back');
    await page.locator('[data-k2-btn^="gj-mould"]:not([disabled])').first().click();
    await said(/à l’envers/, 'grandjet: the mould reversed told by its development');
    await placeState((s) => s.a === 0 && s.b === 0);
    await drag(PIECE(0, 0), SLOT.a);
    await drag(PIECE(1, 0), SLOT.b);
    await placeState((s) => s.a === 1 && s.b === 1);
    await page.locator('[data-k2-btn^="gj-mould"]:not([disabled])').first().click();
    await answer2('gj-umb', -2, 2);
    // 4 − (x + 3)²: the bracket is one piece
    await placeState((s) => s.mode === 'mould' && s.card.includes('x + 3'), null, 60000);
    await press(PIECE(0, 0));
    await drag(PIECE(0, 0), SLOT.a);
    await drag(PIECE(1, 0, true), SLOT.b);
    await placeState((s) => s.a === 1 && s.b === 1);
    await w.shot(page, '44-grandjet-umb3');
    await page.locator('[data-k2-btn^="gj-mould"]:not([disabled])').first().click();
    await answer2('gj-bracket', -1, 5);
    await answer2('gj-umb3', -5, -1);
    await reason('gj-dire1', true);
    await reason('gj-dire2', true);
    // PRÉVOIR: 10x − 4x² by eye, pulled out, a wrong fall (5) run, then new jets
    await btn('gj-eye-near');
    await placeState((s) => s.mode === 'common', null, 60000);
    await drag(PIECE(0, 2), SLOT.front);
    await placeState((s) => s.front === 'x');
    await page.locator('[data-k2-btn^="gj-prod"]:not([disabled])').first().click();
    await answer1('gj-fall0', 5);
    await said(/ne retombe pas là/, 'grandjet: a prediction told by HIS disc');
    await wrongNotFollowedByRight('grandjet, a prediction', '2,5');
    await w.shot(page, '45-grandjet-predict');
    await reason('gj-why', true);
    await answer1('gj-fall1', 5);
    await answer1('gj-fall2', '6,5');
    await answer1('gj-fall3', '1,5');
    // Hugo divides by x: the term carried across « = », then x pulled out
    await reason('gj-trap', true);
    await placeState((s) => s.mode === 'move', null, 30000);
    await w.shot(page, '46-grandjet-trap');
    await drag(PIECE(1, 0), SLOT.left);
    await placeState((s) => s.mode === 'common', null, 30000);
    await drag(PIECE(0, 0), SLOT.front);
    await placeState((s) => s.front === 'x');
    await page.locator('[data-k2-btn^="gj-prod"]:not([disabled])').first().click();
    // the drop: t pulled out, a wrong time first
    await placeState((s) => s.mode === 'common' && s.card.includes('t'), null, 60000);
    await drag(PIECE(0, 1), SLOT.front);
    await placeState((s) => s.front === 't');
    await page.locator('[data-k2-btn^="gj-prod"]:not([disabled])').first().click();
    await answer1('gj-drop', 2);
    await said(/n’est pas sur la plaque/, 'grandjet: HIS time told by the drop’s height');
    await answer1('gj-drop', '2,4');
    await placeState((s) => s.jet && s.jet.t > 1, null, 30000);
    await w.shot(page, '47-grandjet-drop');
    // 9 − 4x² without the mould's letters: both squares tapped in two, the frame filled
    await placeState((s) => s.mode === 'mould' && s.card.startsWith('9'), null, 60000);
    await press(PIECE(0, 0));
    await press(PIECE(1, 0));
    await placeState((s) => s.pieces[0] === 2 && s.pieces[1] === 4);
    await drag(PIECE(0, 0), SLOT.a);
    await drag(PIECE(1, 0), SLOT.b);
    await drag(PIECE(1, 1), SLOT.b);
    await placeState((s) => s.a === 1 && s.b === 2);
    await w.shot(page, '48-grandjet-nine');
    await page.locator('[data-k2-btn^="gj-mould"]:not([disabled])').first().click();
    await answer2('gj-nine', '-1,5', '1,5');
    await copy('grandjet', '49-grandjet-copy');
  }

  // ── the last round: parcels, the sort, the opening problem written ──
  if (from('rush')) {
    if (FROM === 'rush') await page.evaluate(() => window.__k2.jump('rush'));
    else await ride('rush');
    await btn('rush-start');
    await parcelRun('the last round', '[data-k2-reasons="rush-sort-0"]');
    await w.shot(page, '60-rush-sort');
    for (let k = 0; k < 4; k += 1) await reason(`rush-sort-${k}`, k === 0);
    await copy('the last round', '61-rush-copy', 0);
    await until(() => window.__k2.scene() === 'end', null, 60000);
    if (!FROM)
      w.check(await page.locator('[data-k2-end-pair]').count(), 'the end: the opening answer beside the proved one');
    await w.shot(page, '62-end');
    // the three windows, each with its bench moved by hand (a press, a lamp dragged, a piece pressed), then its trap
    // only on a whole walk: a walk started further on has not opened every window (its key is still « À découvrir »)
    const keys = !FROM ? await page.locator('[data-k2-end-key]').count() : 0;
    for (let k = 0; k < keys; k += 1) {
      await page.locator('[data-k2-end-key]').nth(k).click();
      await page.waitForSelector('[data-wj-lab]', { timeout: 15000 });
      const kind = await page.locator('[data-wj-lab]').getAttribute('data-wj-lab');
      await page.waitForTimeout(300);
      await w.shot(page, `63-fiche-lab-${k}`);
      const out = () => page.locator('[data-wj-lab-out]').innerText();
      const shown = () => page.locator('[data-wj-lab]').innerText();
      const before = await shown();
      if (kind === 'produit-nul') {
        // a count typed, then a valve pressed
        await page.locator('[data-wj-lab-r]').fill('3');
        await page.locator('[data-wj-lab-r]').press('Enter');
        await page.waitForTimeout(250);
        const box = await page.locator('[data-kb-scene] [data-wj-lab-valve="0"]').boundingBox();
        await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
      } else if (kind === 'resoudre') {
        const box = await page.locator('[data-kb-scene] [data-wj-lab-lamp="1"]').boundingBox();
        const [gx, gy] = [box.x + box.width / 2, box.y + box.height / 2];
        await page.mouse.move(gx, gy);
        await page.mouse.down();
        await page.mouse.move(gx - 70, gy, { steps: 8 });
        await page.mouse.up();
      } else {
        const box = await page.locator('[data-kb-scene] [data-wj-lab-piece="0-2"]').boundingBox();
        await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
      }
      await page.waitForTimeout(250);
      w.check((await shown()) !== before, `the bench « ${kind} »: the scene answers his hand`);
      await w.shot(page, `64-fiche-lab-${k}-moved`);
      await page.locator('[data-kb-case]', { hasText: 'le piège' }).click();
      await page.waitForTimeout(250);
      w.check(
        /aucun facteur ne vaut|ne parle que de|solution \$?0|perdue/.test(await out()),
        `the bench « ${kind} »: the trap is shown with its reason (${(await out()).split('\n')[0]})`,
      );
      await w.shot(page, `65-fiche-lab-${k}-trap`);
      await page.keyboard.press('Escape');
      await page.waitForTimeout(300);
    }
    if (!FROM) w.check(keys === 3, `the end: the three windows open with their bench (${keys})`);
  }

  if (FROM !== 'teacher' && !NOVOICE) {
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

  // ── a TEACHER opens each stage straight from the map, with the real button ──
  {
    const { page: tp } = await w.teacher({ uid: 9641, lessonId: LESSON, url: `${lessonUrl(CHAPTER, LESSON)}?monde=1` });
    await tp.waitForFunction(() => window.__k2?.scene(), null, { timeout: 30000 });
    for (const id of ['tapis', 'arche', 'grandjet']) {
      await tp.locator('[data-k2-map]').click();
      await tp.waitForSelector(`[data-k2-map-stop="${id}"]`);
      const open = await tp.locator(`[data-k2-map-stop="${id}"]:not([disabled])`).count();
      if (id === 'tapis') await w.shot(tp, '70-teacher-map');
      w.check(open === 1, `teacher: the stop « ${id} » is open on his map from the start`);
      if (!open) {
        await tp.locator('[data-k2-map-close]').click();
        continue;
      }
      await tp.locator(`[data-k2-map-stop="${id}"]`).click();
      await tp.waitForFunction((id) => window.__k2.scene() === id, id, { timeout: 30000 });
      await tp.waitForSelector('[data-k2-place] [data-wj-layer="things"]', { state: 'attached', timeout: 30000 });
      await tp.waitForTimeout(1500);
      w.check(true, `teacher: « ${id} » opens straight from the map`);
      await w.shot(tp, `71-teacher-${id}`);
    }
  }

  // a lesson has ONE world (founder, 2026-12-10): the word of the former world opens NO world — the lesson's home
  for (const word of ['reglable', 'ile']) {
    await page.goto(`${lessonUrl(CHAPTER, LESSON)}?monde=${word}`, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(4000);
    const there = await page.evaluate(() => ({
      world: Boolean(window.__k2) || Boolean(document.querySelector('[data-gameworld]')),
      body: document.body.innerText.length,
    }));
    w.check(!there.world && there.body > 0, `?monde=${word} opens no former world: the lesson’s home`);
    if (process.argv[2]) await page.screenshot({ path: `${process.argv[2]}/90-no-former-world-${word}.png` });
  }
});
