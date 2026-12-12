// THE WALK OF « Ombres et lumière » (`shadow-light`, lesson `homothetie`): played on a running vite of this tree, the API doubled in the browser (lib/walk.mjs). Every screen is checked (nothing scrolls or is cut, no
// text under 12 px, no raw formula). The rules of GAME_WORLD.md §0 every 2D lesson keeps: Zéro's card covers no
// control; no voice is cut; a wrong answer is never followed by the right one shown; the map as a teacher (every stop)
// and as a student (the stops reached); the lab opens and closes; the stage start, the check-up's parcel run and the
// ride (pure play) are kit2d's (Ligne Express's); the voice's words light up in the text shown for each line.
// EVERY GESTURE IS WALKED WITH THE REAL MOUSE AT LEAST ONCE (`mouseDrag`, page.mouse — GAME_WORLD.md §0bis). Here: the
// plate's stand slid up its gauge; the hedgehog's two chalk marks slid along their rays (the tail at 55 first, told);
// the star's mark slid back towards the lamp; Hugo's mark slid; the negative's carrier clicked half a turn; the cat's
// two pins carried on the paper (left in their corner first, told); the dragon and the cat slid on the rail (the
// dragon lit where it stood first, told); every bench of the fiche pulled, pressed and typed.
//   E2E_BASE=http://localhost:5173 node apps/web/e2e/shadow-light.mjs <outDir>   [OL_FROM=<place>] [OL_NOVOICE=1]
import { createWalk, lessonUrl } from './lib/walk.mjs';

const LESSON = 'homothetie';
const CHAPTER = 'espace_geometrie';
const w = createWalk('shadow-light');

await w.run(async () => {
  const { page } = await w.student({ uid: 9600, lessonId: LESSON, url: `${lessonUrl(CHAPTER, LESSON)}?monde=1` });
  const until = (fn, arg, timeout = 30000) => page.waitForFunction(fn, arg, { timeout });
  const sayText = () => page.locator('[data-k2-say-text]').innerText();
  // every text Zéro's card shows during the whole walk is measured when it arrives: four lines at most
  const watchCard = () =>
    page.evaluate(() => {
      if (window.__olLong) return;
      window.__olLong = { seen: 0, long: new Set() };
      const measure = () => {
        const t = document.querySelector('[data-k2-say-text]');
        if (!t?.offsetParent || !t.textContent.trim()) return;
        // (the opening question is read from its own big card: the kit repeats it whole here, in every lesson)
        if (document.querySelector('[data-k2-card="hook"]')?.offsetParent) return;
        // (kit2d/feedback.js › runHint is the kit's own sentence, the same in every 2D lesson)
        if (t.textContent.startsWith('Les colis roulent avec toi')) return;
        const lines = Math.round(t.getBoundingClientRect().height / parseFloat(getComputedStyle(t).lineHeight));
        window.__olLong.seen += 1;
        if (lines > 4) window.__olLong.long.add(`${lines} lines « ${t.textContent.trim()} »`);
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

  const FROM = process.env.OL_FROM ?? '';
  const NOVOICE = Boolean(process.env.OL_NOVOICE);
  const ORDER = ['', 'table', 'labo', 'spectacle', 'rush', 'teacher'];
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
  /** Waits until the place's state passes `fn(s, arg)` (a pure function, sent as its source); on a timeout the error
   * names the wait and the state the place was in, and what Zéro said. */
  const placeState = (fn, arg, timeout = 30000) =>
    page
      .waitForFunction(
        ([src, a]) => {
          const s = document.querySelector('[data-k2-place]')?.olState?.();
          // eslint-disable-next-line no-new-func
          return s ? new Function('s', 'a', `return (${src})(s, a)`)(s, a) : false;
        },
        [String(fn), arg],
        { timeout },
      )
      .catch(async (err) => {
        const s = await page.evaluate(() => document.querySelector('[data-k2-place]')?.olState?.() ?? null);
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
      return [...document.querySelectorAll('.k2-dock, .ol-q, .k2-q, .k2-copy, .ol-plate')]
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
      const z = document.querySelector('[data-k2-place] [data-ol-zero]')?.getBoundingClientRect().height ?? 0;
      const p = document.querySelector('[data-k2-place] [data-ol-person]')?.getBoundingClientRect().height ?? 0;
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
    if (to === 'table') {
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
    // the grip MOVES the page by what the hand moves — it never jumps (it was centred by a translation the drag erased)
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
      /6,4 m/.test(hookText) && /1,6 m/.test(hookText) && /23 cm/.test(hookText),
      'the opening question: the drap at 6,4 m, the puppet of 23 cm at 1,6 m are drawn',
    );
    await w.shot(page, '05-hook');
    await dark('the opening question');
    await btn('hook-ajoute');
    await until(() => document.querySelector('[data-k2-arrive]')?.textContent, null, 30000);
    w.check(true, 'stage start: the arrival sign before the check-up');
    await w.shot(page, '05b-stage-start');
    await btn('check-start');
    await parcelRun('check-up', '[data-k2-btn="check-go"]');
    w.check(
      (await page.locator('[data-k2-revise], [data-k2-revise-name]').count()) >= 1,
      'check-up: the topic missed is offered to revise (a link where its lesson is built, else its name)',
    );
    await w.shot(page, '06-check-done');
    await btn('check-go');
    await ride('table');
  } else if (FROM !== 'teacher') await page.evaluate((id) => window.__k2.jump(id), FROM);

  // ── the places' geometry (shadowLight/field.js), in the scene's viewBox ──
  const est = async (id) => {
    const b = page.locator(`[data-k2-btn^="${id}-"]`).first();
    await b.waitFor({ timeout: 90000 });
    await b.click();
  };
  const rad = (a) => (a * Math.PI) / 180;
  /** The table: the lamp's foot at (260, 520), 4 px a cm; the gauge at x 880, 5 px a cm from y 640. */
  const onTable = (d, a) => [260 + 4 * d * Math.cos(rad(a)), 520 - 4 * d * Math.sin(rad(a))];
  const gauge = (h) => [880, 640 - 5 * h];
  /** The darkroom: the lens at (480, 384), 2 px a mm. */
  const onPaper = ([x, y]) => [480 + 2 * x, 384 - 2 * y];
  /** The theatre: the lamp at x 60, the rail on y 400, k px a cm. */
  const onRail = (k, d) => [60 + k * d, 400 - 14 * k];

  // ── « La table d’ombres »: the stand slid up, the hedgehog's marks, a prediction, the star, the sun, Hugo ──
  if (from('table')) {
    await until(() => window.__k2.scene() === 'table', null, 60000);
    await placeState((s) => s.stand, null, 90000);
    await page.waitForTimeout(300);
    await w.shot(page, '11-table');
    await noCover('table');
    await dark('table');
    await zeroSize('table');
    // the stand slid up its gauge with the real mouse, from 28 cm to 56 cm: the bird's shadow runs away (× 3)
    await drag(gauge(28), gauge(56));
    await placeState((s) => s.top && s.h === 56);
    await w.shot(page, '12-table-bird');
    // the hedgehog: the nose's mark slid to 27, the tail's to 55 (the difference added): told, HIS marks stay
    await placeState((s) => s.view === 'hog' && s.marks.every((m) => m[2]), null, 90000);
    await drag(onTable(18, 50), onTable(27, 50));
    await drag(onTable(46, 20), onTable(55, 20));
    await placeState((s) => s.marks[0][1] === 27 && s.marks[1][1] === 55);
    await btn('ta-light');
    await said(/queue est à 55 cm/, 'table: the tail at 55 cm is told by HIS mark');
    await wrongNotFollowedByRight('table, the hedgehog', '69');
    await w.shot(page, '13-table-hog-wrong');
    await drag(onTable(55, 20), onTable(69, 20));
    await placeState((s) => s.marks[1][1] === 69);
    await btn('ta-light');
    await placeState((s) => s.light && s.marks.every((m) => !m[2]));
    await w.shot(page, '14-table-hog');
    await reason('ta-dire1', true);
    await reason('ta-dire2');
    // PRÉVOIR: plate at 49 cm (× 2,4), a point at 15 cm: 30 announced (told, a new case), then 49 for 28 cm × 1,75
    await est('ta-est-0');
    await answer('ta-pred-0', 30);
    await said(/Ta marque à 30 cm reste seule/, 'table: a prediction missed is told by HIS mark');
    await wrongNotFollowedByRight('table, a prediction', '36');
    await page.waitForTimeout(1200);
    await w.shot(page, '15-table-prediction');
    await est('ta-est-1');
    await answer('ta-pred-1', 49);
    // the star: HIS mark lit where it is (66 cm, told), then slid back to 44 cm
    await placeState((s) => s.view === 'star' && s.marks[0]?.[2], null, 90000);
    await btn('ta-star-light');
    await said(/Une pointe à 66 cm/, 'table: the star’s mark left on the shadow is told by its own shadow');
    await wrongNotFollowedByRight('table, the star', '44');
    await w.shot(page, '16-table-star-wrong');
    await drag(onTable(66, 9), onTable(44, 9));
    await placeState((s) => s.marks[0][1] === 44);
    await btn('ta-star-light');
    await placeState((s) => s.light && !s.marks[0][2], null, 30000);
    await w.shot(page, '17-table-star');
    await placeState((s) => s.view === 'sun', null, 60000);
    await reason('ta-trap', true);
    await w.shot(page, '18-table-sun');
    await reason('ta-hugo', true);
    // Hugo's mark lit where he put it (told), then slid to 69 cm
    await placeState((s) => s.view === 'hugo' && s.marks[1]?.[2], null, 60000);
    await btn('ta-fix-light');
    await said(/La marque à 55 cm reste seule/, 'table: Hugo’s mark at 55 cm is told');
    await drag(onTable(55, 20), onTable(69, 20));
    await placeState((s) => s.marks[1][1] === 69);
    await btn('ta-fix-light');
    await w.shot(page, '19-table-hugo');
    await copy('table', '19c-table-copy');
    if (!NOVOICE) await noCut('table');
  }

  // ── « Le labo photo »: the carrier turned, the cat's pins, a prediction, the reverse, face down, Hugo ──
  if (from('labo')) {
    if (FROM !== 'labo') await ride('labo');
    await until(() => window.__k2.scene() === 'labo', null, 60000);
    await placeState((s) => s.carrier, null, 90000);
    await page.waitForTimeout(300);
    await w.shot(page, '20-labo');
    await noCover('labo');
    await dark('labo');
    await zeroSize('labo');
    // exposed with the roof down (told), then the carrier clicked half a turn with the real mouse
    await btn('la-expose');
    await said(/toit est encore en bas/, 'labo: an exposure without the half turn is told');
    const carrier = await page.locator('[data-k2-place] [data-ol-carrier] .ol-carrier__frame').boundingBox();
    await page.mouse.click(carrier.x + 6, carrier.y + carrier.height / 2);
    await placeState((s) => s.turned);
    await btn('la-expose');
    await placeState((s) => !s.carrier, null, 30000);
    await w.shot(page, '21-labo-house');
    // the eye's pin left in its corner (told), then carried to (−60 ; −25)
    await placeState((s) => s.view === 'pins' && s.pins.some((p) => p[0] === 'oeil' && p[2]), null, 90000);
    await btn('la-oeil-expose');
    await said(/pas sur la droite/, 'labo: a pin off the eye’s line is told');
    await wrongNotFollowedByRight('labo, the eye', '65');
    await w.shot(page, '22-labo-pin-wrong');
    await drag(onPaper([-84, 84]), onPaper([-60, -25]));
    await placeState((s) => s.pins.some((p) => p[0] === 'oeil' && p[1][0] === -60 && p[1][1] === -25));
    await btn('la-oeil-expose');
    await placeState((s) => s.pins.some((p) => p[0] === 'queue' && p[2]), null, 60000);
    await drag(onPaper([84, -84]), onPaper([40, 75]));
    await placeState((s) => s.pins.some((p) => p[0] === 'queue' && p[1][0] === 40 && p[1][1] === 75));
    await btn('la-queue-expose');
    await placeState((s) => s.view === 'pins' && s.pins.every((p) => !p[2]), null, 30000);
    await page.waitForTimeout(800);
    await w.shot(page, '23-labo-cat');
    await reason('la-dire1', true);
    // PRÉVOIR: « × 3 », a point at 23 mm: 26 announced (told, a new case), then 55 for « × 2,5 » and 22 mm
    await est('la-est-0');
    await answer('la-pred-0', 26);
    await said(/Tu as annoncé 26 mm/, 'labo: a prediction missed is told by HIS number');
    await wrongNotFollowedByRight('labo, a prediction', '69');
    await page.waitForTimeout(1200);
    await w.shot(page, '24-labo-prediction');
    await est('la-est-1');
    await answer('la-pred-1', 55);
    // the reverse: 350 (multiplied, told), then 14
    await wrongThenRight('la-reverse', 350, 14, 'labo, the reverse', '14');
    await w.shot(page, '25-labo-reverse');
    await btn('la-flip');
    await reason('la-trap', true);
    await w.shot(page, '26-labo-face-down');
    await reason('la-hugo', true);
    await w.shot(page, '27-labo-hugo');
    await copy('labo', '28-labo-copy');
    if (!NOVOICE) await noCut('labo');
  }

  // ── « Le spectacle »: the dragon and the cat slid on the rail, the pinhole box, the ratios ──
  if (from('spectacle')) {
    if (FROM !== 'spectacle') await ride('spectacle');
    await until(() => window.__k2.scene() === 'spectacle', null, 60000);
    await placeState((s) => s.live, null, 90000);
    await page.waitForTimeout(300);
    await w.shot(page, '30-spectacle');
    await noCover('spectacle');
    await dark('spectacle');
    await zeroSize('spectacle');
    // the dragon lit where it stands (2 m: its shadow too small, told), then slid with the mouse to 1,1 m
    await btn('sp-place-dragon');
    await said(/plus petite que 98 cm/, 'spectacle: the dragon at 2 m is told by HIS shadow');
    await drag(onRail(2.2, 200), onRail(2.2, 110));
    await placeState((s) => s.d === 110);
    await btn('sp-place-dragon');
    await placeState((s) => !s.live, null, 30000);
    await w.shot(page, '31-spectacle-dragon');
    await wrongThenRight('sp-ratio', '2,5', '3,5', 'spectacle, the ratio', '3,5');
    // the cat: its ratio (0,2 told), then slid to 90 cm
    await wrongThenRight('sp-cat-k', '0,2', '4,5', 'spectacle, the cat’s ratio', '4,5');
    await placeState((s) => s.live && s.k === 2.1, null, 60000);
    await drag(onRail(2.1, 200), onRail(2.1, 90));
    await placeState((s) => s.d === 90);
    await btn('sp-place-chat');
    await placeState((s) => !s.live, null, 30000);
    await w.shot(page, '32-spectacle-cat');
    // the pinhole box: opened, its ratio positive first (told), then −0,25; the image's height
    await btn('sp-box-open');
    await placeState((s) => s.view === 'box', null, 30000);
    await wrongThenRight('sp-box-k', '0,25', '-0,25', 'spectacle, the box’s ratio', '−0,25');
    await answer('sp-box-h', '3,75');
    await w.shot(page, '33-spectacle-box');
    await reason('sp-dire1', true);
    // PRÉVOIR: 64 cm and its shadow 352 cm: 4,5 announced (told, a new case), then 3,25
    await est('sp-est-0');
    await answer('sp-pred-0', '4,5');
    await said(/Avec ton rapport 4,5/, 'spectacle: a prediction missed is told by HIS ratio');
    await wrongNotFollowedByRight('spectacle, a prediction', '5,5');
    await page.waitForTimeout(1200);
    await w.shot(page, '34-spectacle-prediction');
    await est('sp-est-1');
    await answer('sp-pred-1', '3,25');
    await wrongThenRight('sp-reverse', '18,8', '44,8', 'spectacle, the reverse', '44,8');
    await w.shot(page, '35-spectacle-reverse');
    await reason('sp-trap', true);
    await w.shot(page, '36-spectacle-tilted');
    await reason('sp-hugo', true);
    await wrongThenRight('sp-fix', '2,5', '3,5', 'spectacle, Hugo', '3,5');
    await w.shot(page, '37-spectacle-hugo');
    await copy('spectacle', '38-spectacle-copy');
    if (!NOVOICE) await noCut('spectacle');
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
        /92/.test(await page.locator('[data-k2-end-pair]').innerText()),
        'the end: what he proved is written under it (k = 4, then 92 cm)',
      );
    }
    await w.shot(page, '62-end');
    const keys = !FROM || FROM === 'table' ? await page.locator('[data-k2-end-key]').count() : 0;
    // the fiche's benches: each window's own objects — the triangle's corner, the lens's ratio, the puppet on its rail —
    // moved by hand, pressed and typed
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
        'lampe',
        [
          ['the corner C pulled', () => pull('[data-drag="c"]', 36, -18)],
          ['the ratio 0,5 typed', type('data-ol-lab-k', '0,5')],
        ],
      ],
      [
        'agrandisseur',
        [
          ['the corner C pulled', () => pull('[data-drag="c"]', -36, 18)],
          ['the ratio −1 typed', type('data-ol-lab-k', '-1')],
        ],
      ],
      [
        'theatre',
        [
          ['the puppet slid', () => pull('[data-drag="puppet"]', 60, 0)],
          ['the puppet leaned', press('tilt')],
          ['the puppet straightened', press('tilt')],
          ['25 cm typed', type('data-ol-lab-h', '25')],
          ['100 cm typed', type('data-ol-lab-d', '100')],
          ['400 cm typed', type('data-ol-lab-dd', '400')],
        ],
      ],
    ];
    for (let k = 0; k < keys; k += 1) {
      const [kind, moves] = BENCHES[k];
      await page.locator('[data-k2-end-key]').nth(k).click();
      await page.waitForSelector(
        `[data-ol-lab="${kind}"] [data-kb-scene] [data-drag], [data-ol-lab="${kind}"] [data-kb-scene] [data-press]`,
        { timeout: 15000 },
      );
      let was = await benchText();
      for (const [what, move] of moves) {
        await move();
        await page.waitForTimeout(150);
        const now = await benchText();
        w.check(
          now !== was && (await page.locator('[data-ol-lab] [data-kb-formula] .katex').count()) >= 1,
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
    if (!FROM || FROM === 'table') w.check(keys === 3, `the end: the three windows open with their bench (${keys})`);
  }

  if (FROM !== 'teacher' && !NOVOICE) {
    const card = await page.evaluate(
      () => window.__olLong && { seen: window.__olLong.seen, long: [...window.__olLong.long] },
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
    const { page: tp } = await w.teacher({ uid: 9601, lessonId: LESSON, url: `${lessonUrl(CHAPTER, LESSON)}?monde=1` });
    await tp.waitForFunction(() => window.__k2?.scene(), null, { timeout: 30000 });
    for (const id of ['table', 'labo', 'spectacle']) {
      await tp.locator('[data-k2-map]').click();
      await tp.waitForSelector(`[data-k2-map-stop="${id}"]`);
      const open = await tp.locator(`[data-k2-map-stop="${id}"]:not([disabled])`).count();
      if (id === 'table') await w.shot(tp, '70-teacher-map');
      w.check(open === 1, `teacher: the stop « ${id} » is open on his map from the start`);
      if (!open) {
        await tp.locator('[data-k2-map-close]').click();
        continue;
      }
      await tp.locator(`[data-k2-map-stop="${id}"]`).click();
      await tp.waitForFunction((id) => window.__k2.scene() === id, id, { timeout: 30000 });
      await tp.waitForSelector('[data-k2-place] [data-ol-layer="things"]', { state: 'attached', timeout: 30000 });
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
    await stop('table');
    await tp.waitForTimeout(250);
    await stop('spectacle');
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
      heard.length > 0 && !heard.some((x) => /oiseau|hérisson|jauge|table de lumière/i.test(x)),
      `a place left by the map says nothing more (${heard.length} sentences heard in the next one)`,
    );
  }
});
