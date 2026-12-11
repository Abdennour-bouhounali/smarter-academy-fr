// THE WALK OF « Une semaine à la neige » (`snow-week`, lesson `antecedent-par-le-calcul`): played on a running vite of
// this tree, the API doubled in the browser (lib/walk.mjs). Every screen is checked (nothing scrolls or is cut, no text
// under 12 px, no raw formula). The rules of GAME_WORLD.md §0 every 2D lesson keeps: Zéro's card covers no control; no
// voice is cut; a wrong answer is never followed by the right one shown; the map as a teacher (every stop) and as a
// student (the stops reached); the lab opens and closes; the stage start, the check-up's parcel run and the ride (pure
// play) are kit2d's (Ligne Express's); the voice's words light up in the text shown for each line.
// EVERY GESTURE IS WALKED WITH THE REAL MOUSE AT LEAST ONCE (`mouseDrag`, page.mouse — never only a test handle).
// The three places: « La location » (copies of tiles laid on the till's return track, the receipt sent back, the
// equation typed line by line), « La catapulte » (Noé dragged along the snow to every place the ball is at 0 m, the
// gauges of the two factors), « Le chalet » (readings on the snow's curve checked by a calculation). Then the last round
// and a TEACHER's session that opens each stage from the map.
// `SW_FROM=location|catapulte|chalet|rush|teacher` starts the walk there (a dev shortcut); `SW_NOVOICE=1` skips the
// voice's checks (before the clips are made).
//   E2E_BASE=http://localhost:5173 node apps/web/e2e/snow-week.mjs <outDir>
import { createWalk, lessonUrl } from './lib/walk.mjs';

const LESSON = 'antecedent-par-le-calcul';
const CHAPTER = 'organisation_gestion_donnees_fonctions';
const w = createWalk('snow-week');

/** The till (field.js › TILL): a tile of the tray, a slot of the return track — in the place's viewBox. */
const TRAY = (i) => [190 + 150 * i, 530];
const SLOT = (i) => [i === 0 ? 530 : 330, 384];
/** Noé on the snow at x metres (field.js › PARK: 170 + 70x; his hand at 60 px above the snow). */
const NOE = (x) => [170 + 70 * x, 520];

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

  const FROM = process.env.SW_FROM ?? '';
  const NOVOICE = Boolean(process.env.SW_NOVOICE);
  const ORDER = ['', 'location', 'catapulte', 'chalet', 'rush', 'teacher'];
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
  /** Waits until the place's state passes `fn(s, arg)` (a pure function, sent as its source). */
  const placeState = (fn, arg, timeout = 30000) =>
    page.waitForFunction(
      ([src, a]) => {
        const s = document.querySelector('[data-k2-place]')?.swState?.();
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
  const dark = async (where) => {
    const bad = await page.evaluate(() => {
      const lum = (c) => {
        const m = c.match(/[\d.]+/g)?.map(Number);
        if (!m || (m.length > 3 && m[3] < 0.5)) return 1;
        return (0.299 * m[0] + 0.587 * m[1] + 0.114 * m[2]) / 255;
      };
      return [...document.querySelectorAll('.k2-dock, .sw-q, .k2-q, .k2-copy, .sw-plate')]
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
      const z = document.querySelector('[data-k2-place] [data-sw-zero]')?.getBoundingClientRect().height ?? 0;
      const p = document.querySelector('[data-k2-place] [data-sw-person]')?.getBoundingClientRect().height ?? 0;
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
    if (to === 'location') {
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
    await btn('hook-six');
    await until(() => document.querySelector('[data-k2-arrive]')?.textContent, null, 30000);
    w.check(true, 'stage start: the arrival sign before the check-up');
    await w.shot(page, '05b-stage-start');
    await btn('check-start');
    await parcelRun('check-up', '[data-k2-btn="check-go"]');
    await w.shot(page, '06-check-done');
    await btn('check-go');
    await ride('location');
  } else if (FROM !== 'teacher') await page.evaluate((id) => window.__k2.jump(id), FROM);

  // ── « La location »: the receipt sent back through the till, then the equation ──
  if (from('location')) {
    await until(() => window.__k2.scene() === 'location', null, 60000);
    await placeState((s) => s.tray, null, 90000);
    await page.waitForTimeout(400);
    await w.shot(page, '11-location');
    await noCover('location');
    await dark('location');
    await zeroSize('location');
    await btn('lo-back'); // the slots empty
    await page.waitForTimeout(300);
    w.check(/deux cases/.test(await sayText()), 'location: an empty return track is told, nothing runs');
    // the WRONG order, with the mouse: ÷ 7 first, then − 4 — HIS days are priced by the till
    await drag(TRAY(1), SLOT(0));
    await placeState((s) => s.back.slots[0] === 'd7');
    await drag(TRAY(0), SLOT(1));
    await placeState((s) => s.back.slots[1] === 'm4');
    w.check(
      (await page.locator('[data-sw-piece="d7"]').count()) === 1,
      'location: the tray keeps its tile (a copy was laid)',
    );
    await btn('lo-back');
    await placeState((s) => s.back.ok === false, null, 30000);
    await wrongNotFollowedByRight('location, the order', 'donne 6');
    w.check(/environ 2,57/.test(await sayText()), 'location: the wrong order is told by HIS result (about 2,57 days)');
    await w.shot(page, '12-location-order');
    await drag(TRAY(0), SLOT(0));
    await placeState((s) => s.back.slots[0] === 'm4');
    await drag(TRAY(1), SLOT(1));
    await placeState((s) => s.back.slots[1] === 'd7');
    await btn('lo-back');
    await placeState((s) => s.back.ok === true && s.fwd.out === 46, null, 30000);
    await w.shot(page, '13-location-back');
    await reason('lo-dire', true);
    await answer('lo-solve-1', 50); // the 4 added instead of taken away
    await page.waitForTimeout(300);
    await wrongNotFollowedByRight('location, 7x', '42');
    await answer('lo-solve-1', 42);
    await answer('lo-solve-2', 6);
    await w.shot(page, '14-location-solved');
    await answer('lo-pred-0', 9); // 60 €: 9 days cost 67 €
    await page.waitForTimeout(300);
    await wrongNotFollowedByRight('location, a receipt', '8 jours');
    await w.shot(page, '15-location-pred-wrong');
    await answer('lo-pred-1', 3); // 25 €
    await reason('lo-fake', true);
    await w.shot(page, '16-location-fake');
    await reason('lo-hugo', true);
    await copy('location', '17-location-copy');
  }

  // ── « La catapulte »: Noé's bucket at every place where the ball is at 0 m ──
  if (from('catapulte')) {
    if (FROM !== 'catapulte') await ride('catapulte');
    await page.waitForSelector('[data-k2-btn="ca-done"]', { timeout: 90000 });
    await page.waitForTimeout(400);
    await w.shot(page, '21-catapulte');
    await noCover('catapulte');
    await dark('catapulte');
    await zeroSize('catapulte');
    // Noé dragged with the mouse to 2 m: the ball passes 4 m above him
    await drag(NOE(3), NOE(2));
    await placeState((s) => s.noe === 2);
    w.check(/4\sm au-dessus/u.test(await sayText()), 'catapulte: a bucket under the ball is told by ITS height');
    await w.shot(page, '22-catapulte-high');
    await drag(NOE(2), NOE(6));
    await placeState((s) => s.found.includes(6));
    await btn('ca-done'); // one place only
    await page.waitForTimeout(300);
    await wrongNotFollowedByRight('catapulte, one place', 'où $x = 0$');
    await w.shot(page, '23-catapulte-one');
    await drag(NOE(6), NOE(0));
    await placeState((s) => s.found.includes(0));
    await w.shot(page, '24-catapulte-both');
    await btn('ca-done');
    await reason('ca-dire', true);
    await answer('ca-pred-0', 4); // 0,25x(8 − x): at 4 m the ball passes 4 m above
    await page.waitForTimeout(300);
    await wrongNotFollowedByRight('catapulte, the bucket', 'pile');
    await w.shot(page, '25-catapulte-pred-wrong');
    await answer('ca-pred-1', 5);
    await reason('ca-hill', true);
    await w.shot(page, '26-catapulte-hill');
    await reason('ca-hugo', true);
    await copy('catapulte', '27-catapulte-copy');
  }

  // ── « Le chalet »: readings checked by a calculation ──
  if (from('chalet')) {
    if (FROM !== 'chalet') await ride('chalet');
    await page.waitForSelector('[data-k2-input="ch-tom"]', { timeout: 90000 });
    await page.waitForTimeout(400);
    await w.shot(page, '31-chalet');
    await noCover('chalet');
    await dark('chalet');
    await zeroSize('chalet');
    await answer('ch-tom', 4); // the 3 forgotten
    await page.waitForTimeout(300);
    await wrongNotFollowedByRight('chalet, d(8)', '= 7');
    await answer('ch-tom', 7);
    await answer('ch-lina', '6,25');
    await reason('ch-lina-q', true);
    await w.shot(page, '32-chalet-lina');
    await answer('ch-solve-1', '9,2'); // 3 added
    await page.waitForTimeout(300);
    await wrongNotFollowedByRight('chalet, 0,5x', '3,2');
    await answer('ch-solve-1', '3,2');
    await answer('ch-solve-2', '6,4');
    await w.shot(page, '33-chalet-exact');
    await reason('ch-dire', true);
    await answer('ch-pred-0', 7); // the image of 8 instead of the hour
    await page.waitForTimeout(300);
    await wrongNotFollowedByRight('chalet, the hour', '10 h');
    await w.shot(page, '34-chalet-pred-wrong');
    await answer('ch-pred-1', 4);
    await reason('ch-hugo', true);
    await w.shot(page, '35-chalet-hugo');
    await copy('chalet', '36-chalet-copy');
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
    // the three windows are open only when the run went through the three places
    const keys = !FROM || FROM === 'location' ? await page.locator('[data-k2-end-key]').count() : 0;
    for (let k = 0; k < keys; k += 1) {
      await page.locator('[data-k2-end-key]').nth(k).click();
      await page.waitForSelector('[data-sw-lab-x]', { timeout: 15000 });
      await page.locator('[data-sw-lab-x]').fill(String([46, 2, 8][k]));
      await page.locator('[data-sw-lab-x]').press('Enter'); // a typed number is judged on a pause or Enter
      await page.waitForTimeout(250);
      await w.shot(page, `63-fiche-lab-${k}`);
      // the bench answers his hand: the till's steps pressed, x slid along the snow, the time read slid
      const said = () => page.locator('[data-sw-lab-out]').innerText();
      const before = await said();
      if (k === 0) {
        await page.locator('[data-press="step:minus"]').click();
        await page.locator('[data-press="step:div"]').click();
      } else {
        const grip = await page
          .locator(k === 1 ? '[data-drag="x"]' : '[data-drag="x"]')
          .first()
          .boundingBox();
        const g = [grip.x + grip.width / 2, grip.y + grip.height / 2];
        await page.mouse.move(g[0], g[1]);
        await page.mouse.down();
        await page.mouse.move(g[0] + (k === 1 ? 160 : -30), g[1], { steps: 10 });
        await page.mouse.up();
      }
      w.check((await said()) !== before, `the bench ${k + 1}: the scene answers his hand`);
      await w.shot(page, `64-fiche-lab-${k}-moved`);
      await page.locator('[data-kb-case]').nth(1).click();
      await page.waitForTimeout(200);
      w.check(
        [/Diviser d’abord/, /pas 0/, /approchée/][k].test(await said()),
        `the bench ${k + 1}: the trap is shown, and why`,
      );
      await w.shot(page, `65-fiche-lab-${k}-trap`);
      await page.locator('[data-sw-lab-x]').fill('');
      await page.locator('[data-sw-lab-x]').press('Enter'); // a typed number is judged on a pause or Enter
      w.check(/^Il faut un nombre/.test(await said()), `the bench ${k + 1}: an empty field leaves no old result`);
      await page.keyboard.press('Escape');
      await page.waitForTimeout(300);
    }
    if (!FROM || FROM === 'location')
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
    for (const id of ['location', 'catapulte', 'chalet']) {
      await tp.locator('[data-k2-map]').click();
      await tp.waitForSelector(`[data-k2-map-stop="${id}"]`);
      const open = await tp.locator(`[data-k2-map-stop="${id}"]:not([disabled])`).count();
      if (id === 'location') await w.shot(tp, '70-teacher-map');
      w.check(open === 1, `teacher: the stop « ${id} » is open on his map from the start`);
      if (!open) {
        await tp.locator('[data-k2-map-close]').click();
        continue;
      }
      await tp.locator(`[data-k2-map-stop="${id}"]`).click();
      await tp.waitForFunction((id) => window.__k2.scene() === id, id, { timeout: 30000 });
      await tp.waitForSelector('[data-k2-place] [data-sw-layer="things"]', { state: 'attached', timeout: 30000 });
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
