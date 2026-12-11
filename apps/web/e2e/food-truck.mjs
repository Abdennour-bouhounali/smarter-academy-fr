// THE WALK OF « Le food-truck de Léa » (`food-truck`, lesson `notion-de-fonction`): played on a running vite of this tree, the API doubled in the
// browser (lib/walk.mjs). Every screen is checked (nothing scrolls or is cut, no text under 12 px, no raw formula). The
// rules of GAME_WORLD.md §0 every 2D lesson keeps: Zéro's card covers no control; no voice is cut; a wrong answer is
// never followed by the right one shown; the map as a teacher (every stop) and as a student (the stops reached); the lab
// opens and closes; the stage start, the check-up's parcel run and the ride (pure play) are kit2d's (Ligne Express's);
// the voice's words light up in the text shown for each line, and no line said has timings of another wording.
// EVERY GESTURE IS WALKED WITH THE REAL MOUSE AT LEAST ONCE (`mouseDrag`, page.mouse — never only a test handle: the
// owner could not move the hauban's pieces while a handle laid them, green; GAME_WORLD.md §0bis).
// The three places: « Le comptoir » (the programme rebuilt with copies of the board's tiles, the tickets sent through
// the till, prices announced), « L’écran des commandes » (a receipt's numbers carried into g(☐) = ☐ and g : ☐ ⟼ ☐, the
// impossible receipt binned), « Le ticket perdu » (lost tickets carried to their customers, the two words laid, Noé's
// squares machine). Then the last round and a TEACHER's session that opens each stage from the map.
// `FT_FROM=comptoir|ecran|ticket|rush|teacher` starts the walk there (a dev shortcut); `FT_NOVOICE=1` skips the
// voice's checks (before the clips are made).
//   E2E_BASE=http://localhost:5173 node apps/web/e2e/food-truck.mjs <outDir>
import { createWalk, lessonUrl } from './lib/walk.mjs';

const LESSON = 'notion-de-fonction';
const CHAPTER = 'organisation_gestion_donnees_fonctions';
const w = createWalk('food-truck');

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

  const FROM = process.env.FT_FROM ?? '';
  const NOVOICE = Boolean(process.env.FT_NOVOICE);
  const ORDER = ['', 'comptoir', 'ecran', 'ticket', 'rush', 'teacher'];
  const from = (id) => ORDER.indexOf(FROM) <= ORDER.indexOf(id);
  const btn = async (id) => {
    const b = page.locator(`[data-k2-btn="${id}"]:not([disabled])`).first();
    await b.waitFor({ timeout: 60000 });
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
  const state = () => page.evaluate(() => document.querySelector('[data-k2-place]')?.ftState?.() ?? null);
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
      return [...document.querySelectorAll('.k2-dock, .ft-q, .k2-copy, .ft-plate, .ft-bubble')]
        .filter((n) => n.offsetParent && lum(getComputedStyle(n).backgroundColor) < 0.5)
        .map((n) => n.className);
    });
    w.check(
      bad.length === 0,
      `${where}: the console and its cards are light${bad.length ? ` (${bad.join(' | ')})` : ''}`,
    );
  };
  /** Zéro stands at his size in the truck: as tall as a customer, never tiny. */
  const zeroSize = async (where) => {
    const r = await page.evaluate(() => {
      const z = document.querySelector('[data-k2-place] [data-ft-zero]')?.getBoundingClientRect().height ?? 0;
      const p = document.querySelector('[data-k2-place] [data-ft-person]')?.getBoundingClientRect().height ?? 0;
      return [z, p];
    });
    w.check(
      r[0] > 0 && r[1] > 0 && r[0] / r[1] > 0.7,
      `${where}: Zéro at his size (${Math.round(r[0])} px, a person ${Math.round(r[1])} px)`,
    );
  };
  const noOldVerdict = async (where) => {
    const on = await page.evaluate(() => Boolean(document.querySelector('[data-k2-say].is-bad.is-on')));
    w.check(!on, `${where}: the verdict of the answer before is gone`);
  };
  const bubble = () => page.evaluate(() => document.querySelector('[data-ft-plate="bubble"]')?.innerText ?? '');
  const ride = async (to) => {
    await until(() => window.__k2.scene() === 'ride', null, 90000);
    w.check(
      (await page.locator('[data-k2-ride-calc], [data-k2-input^="ride"]').count()) === 0,
      `ride to ${to}: pure play, no calculation on the road`,
    );
    if (to === 'comptoir') {
      await page.waitForTimeout(2500);
      await w.shot(page, '10-ride');
    }
    await page.evaluate(() => window.__k2.boost(4));
    await until(() => document.querySelector('[data-k2-arrive]')?.textContent, null, 120000);
    if (to !== 'rush') await until((id) => window.__k2.scene() === id, to, 60000);
  };
  /** The brevet copy: a wrong first hole on purpose (marked, HIS value kept), then the right fill; then the window. */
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
    await btn('hook-no');
    await until(() => document.querySelector('[data-k2-arrive]')?.textContent, null, 30000);
    w.check(true, 'stage start: the arrival sign before the check-up');
    await w.shot(page, '05b-stage-start');
    await btn('check-start');
    await parcelRun('check-up', '[data-k2-btn="check-go"]');
    await w.shot(page, '06-check-done');
    await btn('check-go');
    await ride('comptoir');
  } else if (FROM !== 'teacher') await page.evaluate((id) => window.__k2.jump(id), FROM);

  // ── « Le comptoir »: the programme rebuilt, the image ──
  if (from('comptoir')) {
    await until(() => window.__k2.scene() === 'comptoir', null, 60000);
    await page.waitForSelector('[data-ft-piece="t4"]', { timeout: 30000 });
    await page.waitForTimeout(600);
    await w.shot(page, '11-comptoir');
    await noCover('comptoir');
    await dark('comptoir');
    await zeroSize('comptoir');
    // a COPY of « + 3 » dropped far from the till: nothing laid, the board keeps its tile
    await drag([184, 346], [150, 600]);
    await page.waitForTimeout(500);
    w.check(
      (await state()).posts.every((p) => !p),
      'comptoir: a copy dropped far from the till is not laid',
    );
    // the WRONG order on purpose: « + 3 » carried with the mouse onto post 1, « × 4 » clicked (the first empty post)
    await drag([184, 346], [392, 478]);
    await page.waitForTimeout(300);
    await click([92, 346]);
    await until(() => document.querySelector('[data-k2-place]').ftState().ticket, null, 20000);
    w.check(
      JSON.stringify((await state()).posts) === '["p3","t4"]' &&
        (await page.locator('[data-ft-piece^="post"]').count()) === 2 &&
        (await page.locator('[data-ft-piece="t4"]').count()) === 1,
      'comptoir: the copies sit on the posts, the board keeps its tiles',
    );
    await w.shot(page, '12-comptoir-built-wrong');
    // the customer's ticket carried into the slot with the mouse: HIS programme prices it
    await drag([712, 486], [288, 478]);
    await until(() => document.querySelector('[data-k2-place]').ftState().screen === '24', null, 20000);
    await page.waitForTimeout(500);
    const said = await bubble();
    w.check(
      said.includes('24') && !said.includes('15'),
      `comptoir: HIS price (24 €) stays and the right one is not told (« ${said} »)`,
    );
    await w.shot(page, '13-comptoir-his-price');
    // he changes the programme: a click takes each tile off, then « × 4 » and « + 3 » in order
    await click([392, 478]);
    await click([494, 478]);
    await click([92, 346]);
    await click([184, 346]);
    await page.waitForTimeout(300);
    await noOldVerdict('comptoir, the programme changed');
    for (const price of ['15', '23', '15']) {
      await until(() => document.querySelector('[data-k2-place]').ftState().ticket, null, 20000);
      await click([712, 486]);
      await until((p) => document.querySelector('[data-k2-place]').ftState().screen === p, price, 20000);
      await page.waitForTimeout(400);
    }
    w.check(true, 'comptoir: three customers served through his programme, the third like the first');
    await w.shot(page, '14-comptoir-served');
    await reason('co-dire', true);
    await btn('co-est-plus');
    await answer('co-pred-0', 52); // (10 + 3) × 4
    await page.waitForTimeout(200);
    await wrongNotFollowedByRight('comptoir, the prediction', '43');
    await w.shot(page, '15-comptoir-pred-wrong');
    await answer('co-pred-1', 31);
    await reason('co-why');
    await answer('co-crepes', 22);
    await page.waitForTimeout(200);
    await wrongNotFollowedByRight('comptoir, the crêpes', '17');
    await w.shot(page, '16-comptoir-crepes');
    await answer('co-crepes', 17);
    await reason('co-trap', true);
    await w.shot(page, '17-comptoir-cart');
    await reason('co-clara');
    await w.shot(page, '18-comptoir-clara');
    await copy('comptoir', '19-comptoir-copy');
  }

  // ── « L’écran des commandes »: the notation ──
  if (from('ecran')) {
    if (FROM !== 'ecran') await ride('ecran');
    await until(() => document.querySelector('[data-k2-place]')?.ftState?.()?.writing, null, 60000);
    await page.waitForTimeout(500);
    await w.shot(page, '21-ecran');
    await noCover('ecran');
    await dark('ecran');
    // the receipt's numbers SWAPPED on purpose: 27 carried with the mouse into the first hole, 6 clicked
    await drag([476, 470], [640, 168]);
    await page.waitForTimeout(300);
    await click([476, 400]);
    await until(() => document.querySelector('[data-k2-place]').ftState().mark === 'no', null, 10000);
    const sw = await state();
    w.check(sw.holes[0] === 27 && sw.holes[1] === 6, 'ecran: HIS writing g(27) = 6 stays on the screen, red');
    await w.shot(page, '22-ecran-swapped');
    await drag([476, 400], [640, 168]);
    await drag([476, 470], [808, 168]);
    await until(() => document.querySelector('[data-k2-place]').ftState().form === 'arrow', null, 30000);
    await until(() => document.querySelector('[data-k2-place]').ftState().writing, null, 30000);
    await click([476, 400]);
    await click([476, 470]);
    await until(() => document.querySelector('[data-k2-place]').ftState().binning, null, 30000);
    await w.shot(page, '23-ecran-bin');
    const pair = (await state()).pair;
    const good = pair.indexOf(23);
    const at = (i) => (i === 0 ? [520, 470] : [680, 470]);
    await drag(at(good), [880, 580]);
    await page.waitForTimeout(500);
    w.check((await state()).pair[good] === 23, 'ecran: the receipt that CAN exist comes back from the bin');
    await drag(at(1 - good), [880, 580]);
    await reason('ec-dire', true);
    await btn('ec-est-plus');
    await answer('ec-pred-0', 48); // 4 × 12, no delivery
    await page.waitForTimeout(200);
    await wrongNotFollowedByRight('ecran, the call', '51');
    await answer('ec-pred-1', 47);
    await reason('ec-clara', true);
    await w.shot(page, '24-ecran-clara');
    await copy('ecran', '25-ecran-copy');
  }

  // ── « Le ticket perdu »: the words ──
  if (from('ticket')) {
    if (FROM !== 'ticket') await ride('ticket');
    await until(() => document.querySelector('[data-k2-place]')?.ftState?.()?.carrying, null, 60000);
    await page.waitForTimeout(500);
    await w.shot(page, '31-ticket');
    await noCover('ticket');
    await dark('ticket');
    // the ticket carried to the WRONG customer on purpose (6 wraps): his g(6) stays on the screen, the ticket comes back
    await drag([250, 600], [763, 544]);
    await until(() => document.querySelector('[data-k2-place]').ftState().line?.x === 6, null, 10000);
    await page.waitForTimeout(400);
    w.check((await state()).lost === 23, 'ticket: the ticket comes back to the pavement');
    await wrongNotFollowedByRight('ticket, the wrong customer', '5 wraps');
    await w.shot(page, '32-ticket-wrong');
    await drag([250, 600], [617, 544]);
    await until(() => document.querySelector('[data-k2-place]').ftState().lost === 43, null, 30000);
    await until(() => document.querySelector('[data-k2-place]').ftState().carrying, null, 30000);
    await drag([250, 600], [470, 544]);
    await until(() => document.querySelector('[data-k2-place]').ftState().tagging, null, 30000);
    await w.shot(page, '33-ticket-words');
    await drag([560, 330], [640, 190]); // « l’image » on the 5: wrong on purpose
    await page.waitForTimeout(400);
    w.check((await state()).tags.image === null, 'ticket: « l’image » laid on the number that enters comes back');
    await drag([560, 330], [808, 190]);
    await drag([780, 330], [640, 190]);
    await reason('ti-dire', true);
    await answer('ti-pred-0', 8);
    await page.waitForTimeout(300);
    w.check((await state()).line?.x === 8, 'ticket: HIS number of wraps stays on the screen with its image');
    await w.shot(page, '34-ticket-pred-wrong');
    await answer('ti-pred-1', 3);
    await until(() => document.querySelector('[data-k2-place]').ftState().feeding, null, 60000);
    await w.shot(page, '35-ticket-squares');
    await drag([500, 560], [700, 330]); // −3, with the mouse
    await page.waitForTimeout(400);
    await click([620, 560]); // 1
    await page.waitForTimeout(400);
    await click([740, 560]); // 3
    await reason('ti-trap', true);
    await w.shot(page, '36-ticket-trap');
    await copy('ticket', '37-ticket-copy');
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
    // the three windows are open only when the run went through the three places (not from `ticket` or `rush`)
    const keys = !FROM || FROM === 'comptoir' ? await page.locator('[data-k2-end-key]').count() : 0;
    for (let k = 0; k < keys; k += 1) {
      await page.locator('[data-k2-end-key]').nth(k).click();
      await page.waitForSelector('[data-ft-lab-x]', { timeout: 15000 });
      await page.locator('[data-ft-lab-x]').fill(String(3 + k));
      await page.locator('[data-ft-lab-x]').press('Enter'); // a typed number is judged on a pause or Enter
      await page.waitForTimeout(250);
      await w.shot(page, `63-fiche-lab-${k}`);
      // the bench answers his hand: the wraps pulled, a card carried into its hole, the number slid to another arrow
      const said = () => page.locator('[data-ft-lab-out]').innerText();
      const before = await said();
      const grip = await page.locator('[data-kb-scene] [data-drag]').first().boundingBox();
      const from = [grip.x + grip.width / 2, grip.y + grip.height / 2];
      const hole = k === 1 ? await page.locator('[data-press="hole:0"]').boundingBox() : null;
      await mouseDrag(from, hole ? [hole.x + hole.width / 2, hole.y + hole.height / 2] : [from[0] + 110, from[1]]);
      if (k === 1) {
        const out = await page.locator('[data-drag="card:out"]').boundingBox();
        const to = await page.locator('[data-press="hole:1"]').boundingBox();
        await mouseDrag([out.x + 20, out.y + 20], [to.x + to.width / 2, to.y + to.height / 2]);
      }
      w.check((await said()) !== before, `the bench ${k + 1}: the scene answers his hand`);
      await w.shot(page, `64-fiche-lab-${k}-moved`);
      await page.locator('[data-kb-case]').last().click();
      await page.waitForTimeout(200);
      w.check(
        [/4 fois/, /échangés/, /deux|2 antécédents/][k].test(await said()),
        `the bench ${k + 1}: the trap is shown, and why`,
      );
      await w.shot(page, `65-fiche-lab-${k}-trap`);
      await page.locator('[data-ft-lab-x]').fill('');
      await page.locator('[data-ft-lab-x]').press('Enter'); // a typed number is judged on a pause or Enter
      w.check(
        /^Il faut un nombre entier/.test(await said()),
        `the bench ${k + 1}: an empty field leaves no old result`,
      );
      await page.keyboard.press('Escape');
      await page.waitForTimeout(300);
    }
    if (!FROM || FROM === 'comptoir')
      w.check(keys === 3, `the end: the three windows open with their live lab (${keys})`);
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
    for (const id of ['comptoir', 'ecran', 'ticket']) {
      await tp.locator('[data-k2-map]').click();
      await tp.waitForSelector(`[data-k2-map-stop="${id}"]`);
      const open = await tp.locator(`[data-k2-map-stop="${id}"]:not([disabled])`).count();
      if (id === 'comptoir') await w.shot(tp, '70-teacher-map');
      w.check(open === 1, `teacher: the stop « ${id} » is open on his map from the start`);
      if (!open) {
        await tp.locator('[data-k2-map-close]').click();
        continue;
      }
      await tp.locator(`[data-k2-map-stop="${id}"]`).click();
      await tp.waitForFunction((id) => window.__k2.scene() === id, id, { timeout: 30000 });
      await tp.waitForSelector('[data-k2-place] [data-ft-layer="pieces"]', { timeout: 30000 });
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
