// THE WALK OF « Le globe des correspondants » (`pen-pal-globe`, lesson `se-reperer-sur-une-sphere`): played on a
// running vite of this tree, the API doubled in the browser (lib/walk.mjs). Every screen is checked (nothing scrolls or
// is cut, no text under 12 px, no raw formula). The rules of GAME_WORLD.md §0 every 2D lesson keeps: Zéro's card covers
// no control; no voice is cut; a wrong answer is never followed by the right one shown; the map as a teacher (every
// stop) and as a student (the stops reached); the lab opens and closes; the stage start, the check-up's parcel run and
// the ride (pure play) are kit2d's; the voice's words light up in the text shown for each line.
// EVERY GESTURE IS WALKED WITH THE REAL MOUSE AT LEAST ONCE (`mouseDrag`, page.mouse — GAME_WORLD.md §0bis). Here: the
// string's end carried onto the blue pin; the string and the ribbon tapped; the string bent by its handle; the hoops
// carried onto the circles (too big, too small, then fitting); the big hoop turned round the red pin; the desk globe
// turned by hand under the brass ring; the arch swung and the ring slid on the inflatable globe; the fiche's benches.
//   E2E_BASE=http://localhost:5173 node apps/web/e2e/pen-pal-globe.mjs <outDir>   [GB_FROM=<place>] [GB_NOVOICE=1]
import { createWalk, lessonUrl } from './lib/walk.mjs';

const LESSON = 'se-reperer-sur-une-sphere';
const CHAPTER = 'espace_geometrie';
const w = createWalk('pen-pal-globe');

await w.run(async () => {
  const { page } = await w.student({ uid: 9640, lessonId: LESSON, url: `${lessonUrl(CHAPTER, LESSON)}?monde=1` });
  const until = (fn, arg, timeout = 30000) => page.waitForFunction(fn, arg, { timeout });
  const sayText = () => page.locator('[data-k2-say-text]').innerText();
  // every text Zéro's card shows during the whole walk is measured when it arrives: four lines at most
  const watchCard = () =>
    page.evaluate(() => {
      if (window.__gbLong) return;
      window.__gbLong = { seen: 0, long: new Set() };
      const measure = () => {
        const t = document.querySelector('[data-k2-say-text]');
        if (!t?.offsetParent || !t.textContent.trim()) return;
        // (the opening question is read from its own big card: the kit repeats it whole here, in every lesson)
        if (document.querySelector('[data-k2-card="hook"]')?.offsetParent) return;
        // (kit2d/feedback.js › runHint is the kit's own sentence, the same in every 2D lesson)
        if (t.textContent.startsWith('Les colis roulent avec toi')) return;
        const lines = Math.round(t.getBoundingClientRect().height / parseFloat(getComputedStyle(t).lineHeight));
        window.__gbLong.seen += 1;
        if (lines > 4) window.__gbLong.long.add(`${lines} lines « ${t.textContent.trim()} »`);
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
    const gap = await page.evaluate(() => {
      const say = document.querySelector('[data-k2-say]');
      const sheet = document.querySelector('.k2-copy--scene');
      if (!say?.classList.contains('is-on') || !sheet?.offsetParent) return null;
      const s = say.getBoundingClientRect();
      const c = sheet.getBoundingClientRect();
      return Math.round(Math.max(c.left - s.right, s.left - c.right, c.top - s.bottom, s.top - c.bottom));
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
  /** A REAL drag: down on `from`, moved in steps, up on `to`. */
  const mouseDrag = async (from, to, steps = 14) => {
    await page.mouse.move(from[0], from[1]);
    await page.mouse.down();
    await page.mouse.move(to[0], to[1], { steps });
    await page.mouse.up();
  };
  /** A wrong answer, then: the right one is NOT on screen (his value stays, the world says what is wrong with it). */
  const wrongNotFollowedByRight = async (where, right) => {
    // (the story writes its units after a narrow no-break space: every space is compared as one)
    const text = (await sayText()).replace(/\s/g, ' ');
    w.check(
      !text.includes(String(right).replace(/\s/g, ' ')),
      `${where}: after a wrong answer, the right one (${right}) is not shown`,
    );
  };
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
  /** The parcel run (kit2d): the first parcel wrong on purpose, the right one never marked after it. */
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

  const FROM = process.env.GB_FROM ?? '';
  const NOVOICE = Boolean(process.env.GB_NOVOICE);
  const ORDER = ['', 'fil', 'laiton', 'expo', 'rush', 'teacher'];
  const from = (id) => ORDER.indexOf(FROM) <= ORDER.indexOf(id);
  const btn = async (id) => {
    const b = page.locator(`[data-k2-btn="${id}"]:not([disabled])`).first();
    await b.waitFor({ timeout: 90000 });
    await b.click();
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
  /** Waits until the place's state passes `fn(s, arg)`; on a timeout the error names the state and what Zéro said. */
  const placeState = (fn, arg, timeout = 30000) =>
    page
      .waitForFunction(
        ([src, a]) => {
          const s = document.querySelector('[data-k2-place]')?.gbState?.();
          // eslint-disable-next-line no-new-func
          return s ? new Function('s', 'a', `return (${src})(s, a)`)(s, a) : false;
        },
        [String(fn), arg],
        { timeout },
      )
      .catch(async (err) => {
        const s = await page.evaluate(() => document.querySelector('[data-k2-place]')?.gbState?.() ?? null);
        throw new Error(
          `${err.message} — waiting for ${String(fn)}; state ${JSON.stringify(s)}; Zéro « ${await sayText()} »`,
        );
      });
  const state = () => page.evaluate(() => document.querySelector('[data-k2-place]').gbState());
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
      return [...document.querySelectorAll('.k2-dock, .gb-q, .k2-q, .k2-copy, .gb-plate')]
        .filter((n) => n.offsetParent && lum(getComputedStyle(n).backgroundColor) < 0.5)
        .map((n) => n.className);
    });
    w.check(
      bad.length === 0,
      `${where}: the console and its cards are light${bad.length ? ` (${bad.join(' | ')})` : ''}`,
    );
  };
  /** Zéro stands at his size in the place, on foot: as tall as a person of the story, never tiny. */
  const zeroSize = async (where) => {
    const r = await page.evaluate(() => {
      const z = document.querySelector('[data-k2-place] [data-gb-zero]')?.getBoundingClientRect().height ?? 0;
      const p = document.querySelector('[data-k2-place] [data-gb-person]')?.getBoundingClientRect().height ?? 0;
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
    if (to === 'fil') {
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
    // (a copy without a typed box is already right after the first fill: nothing to correct)
    if (await first.count()) {
      await fill(false);
      await btn('copy-check');
    }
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
    const hookText = await page.locator('[data-k2-card="hook"]').first().textContent();
    w.check(
      /21° S et 55° E/.test(hookText),
      'the opening question: the letter’s 21° S and 55° E are written on its card',
    );
    w.check(
      (await page.locator('[data-k2-card="hook"] svg text').allTextContents()).filter((t) => /^[ABC]$/.test(t.trim()))
        .length === 3,
      'the opening question: the three pins A, B, C are drawn on the globe',
    );
    await w.shot(page, '05-hook');
    await dark('the opening question');
    await btn('hook-b');
    await until(() => document.querySelector('[data-k2-arrive]')?.textContent, null, 30000);
    w.check(true, 'stage start: the arrival sign before the check-up');
    await w.shot(page, '05b-stage-start');
    await btn('check-start');
    await parcelRun('check-up', '[data-k2-btn="check-go"]');
    w.check(
      (await page.locator('[data-k2-revise]').count()) === 0 &&
        (await page.locator('[data-k2-revise-name]').count()) >= 1,
      'check-up: a topic to revise with no lesson built is named, not a dead button',
    );
    await w.shot(page, '06-check-done');
    await btn('check-go');
    await ride('fil');
  } else if (FROM !== 'teacher') await page.evaluate((id) => window.__k2.jump(id), FROM);

  const est = async (id) => {
    const b = page.locator(`[data-k2-btn="${id}"]`).first();
    await b.waitFor({ timeout: 90000 });
    await b.click();
  };
  /** The centre of a piece / handle of the scene, on the screen. */
  const centre = async (sel) => {
    const b = await page.locator(`[data-k2-place] ${sel}`).first().boundingBox({ timeout: 30000 });
    return [b.x + b.width / 2, b.y + b.height / 2];
  };
  /** A thin thing of the scene (the string, the ribbon) tapped with the real mouse at its middle. */
  const tapPath = async (sel) => {
    const at = await page.evaluate((sel) => {
      const paths = [...document.querySelectorAll(`[data-k2-place] ${sel}`)].filter(
        (p) => getComputedStyle(p).display !== 'none',
      );
      const p = paths[0];
      const q = p.getPointAtLength(p.getTotalLength() / 2);
      const s = p.ownerSVGElement.createSVGPoint();
      s.x = q.x;
      s.y = q.y;
      const r = s.matrixTransform(p.getScreenCTM());
      return [r.x, r.y];
    }, sel);
    await page.mouse.click(...at);
  };
  /** A hoop carried with the real mouse from its hook onto a circle's pad (`pads` of the place's state). */
  const hoopTo = async (hoop, circle) => {
    const s = await state();
    await mouseDrag(await centre(`[data-gb-piece="hoop-${hoop}"]`), await pt(...s.pads[circle]));
  };
  /** A coordinate card filled: the two numbers typed, the two letters chosen (null: no letter), then its button. */
  const card = async (id, [la, ns, lo, eo], go = true) => {
    const fLat = page.locator(`[data-k2-input="${id}-lat"]:not([disabled])`).first();
    await fLat.waitFor({ timeout: 90000 });
    await fLat.fill(String(la));
    await page.locator(`[data-k2-input="${id}-lon"]`).first().fill(String(lo));
    if (ns) await btn(`${id}-${ns}`);
    if (eo) await btn(`${id}-${eo}`);
    if (go) await btn(`${id}-ok`);
  };

  // ── « Le fil tendu »: the string carried, tapped; the ribbon tapped; the string bent; the hoops ──
  if (from('fil')) {
    await until(() => window.__k2.scene() === 'fil', null, 60000);
    await placeState((s) => s.stringLive, null, 90000);
    await page.waitForTimeout(300);
    await w.shot(page, '11-fil');
    await noCover('fil');
    await dark('fil');
    await zeroSize('fil');
    // the string's end carried with the mouse from the red pin onto the blue one
    let s = await state();
    await mouseDrag(await centre('[data-gb-piece="string"]'), await pt(...s.pinB));
    await placeState((s) => s.string === 'taut', null, 20000);
    await placeState((s) => s.tapString, null, 60000);
    await tapPath('[data-gb-string]');
    await placeState((s) => s.measured === 17.9);
    await w.shot(page, '12-fil-string');
    await placeState((s) => s.ribbonLive, null, 60000);
    await tapPath('[data-gb-ribbon]');
    await placeState((s) => s.ribboned === 20.9);
    w.check(
      /17,9/.test(await page.locator('[data-gb-plate="formula"]').innerText()) &&
        /20,9/.test(await page.locator('[data-gb-plate="formula"]').innerText()),
      'fil: the string 17,9 cm and the ribbon 20,9 cm are compared on the formula line',
    );
    // the string bent by its handle: longer; let go, it is taut again
    await placeState((s) => s.bendLive, null, 60000);
    const h = await centre('[data-gb-handle="bend"]');
    await page.mouse.move(...h);
    await page.mouse.down();
    await page.mouse.move(h[0], h[1] - 40, { steps: 8 });
    s = await state();
    w.check(s.bend !== null && s.bend > 60, `fil: the string bends with the hand (its middle at ${s.bend}° N)`);
    await w.shot(page, '13-fil-bent');
    await page.mouse.up();
    await said(/plus long/, 'fil: a bent string is longer');
    await btn('fi-bend-done');
    // the hoops: the big one stands off the 60° N circle, the small one does not pass the equator; then all fit
    await placeState((s) => s.hoopsLive.length === 2, null, 60000);
    await w.shot(page, '14-fil-hoops');
    await hoopTo('big', 'n60');
    await said(/plus grand que lui/, 'fil: the big hoop stands off the parallel 60° N');
    await w.shot(page, '15-fil-hoop-off');
    await hoopTo('small', 'equateur');
    await said(/ne passe pas/, 'fil: the small hoop does not pass the equator');
    await w.shot(page, '16-fil-hoop-small');
    for (const [hoop, c] of [
      ['big', 'equateur'],
      ['big', 'tableau'],
      ['small', 'n60'],
      ['small', 's60'],
      ['big', 'fil'],
    ]) {
      await hoopTo(hoop, c);
      await placeState((s, c) => s.fits[c] || s.view !== 'hoops', c);
    }
    await page.waitForTimeout(500);
    await w.shot(page, '17-fil-hoops-done');
    await reason('fi-dire1', true);
    await reason('fi-dire2');
    // PRÉVOIR: the parallel 30° S — « yes » announced (wrong): the hoop stands off, a new circle is dealt
    await est('fi-est-0-oui');
    await placeState((s) => s.hoopsLive.includes('big') && s.targets.includes('orange'), null, 30000);
    await hoopTo('big', 'orange');
    await said(/./, 'fil: a prediction missed is told');
    await page.waitForTimeout(600);
    await w.shot(page, '18-fil-predict-missed');
    await est('fi-est-1-oui');
    await placeState((s) => s.hoopsLive.includes('big') && s.targets.includes('orange'), null, 30000);
    await hoopTo('big', 'orange');
    await reason('fi-why', true);
    // the reverse: the big hoop turned round the red pin, two marks, then onto the blue pin too
    await placeState((s) => s.turnLive, null, 60000);
    await w.shot(page, '19-fil-turn');
    const turnBy = async (deg) => {
      const a = await centre('[data-gb-handle="turn"]');
      const [x0] = await pt(0, 0);
      const [x1] = await pt(2 * deg, 0);
      await mouseDrag(a, [a[0] + (x1 - x0), a[1]], 10);
    };
    await turnBy(-30);
    await btn('fi-mark');
    await turnBy(-30);
    await btn('fi-mark');
    await placeState((s) => s.marks === 2 && s.snap, null, 60000);
    s = await state();
    const gap = ((((s.alphaB - s.alpha) % 180) + 270) % 180) - 90;
    await turnBy(gap);
    await placeState((s) => !s.turnLive, null, 20000);
    await w.shot(page, '19b-fil-both');
    // the trap: « along the parallel is shorter » — no; the string tells
    await est('fi-trap-non');
    await placeState((s) => s.stringLive, null, 30000);
    s = await state();
    await mouseDrag(await centre('[data-gb-piece="string"]'), await pt(...s.pinB));
    await placeState((s) => s.string === 'taut', null, 20000);
    await w.shot(page, '19c-fil-trap');
    // Basile: the small hoop on the 60° N circle
    await reason('fi-basile', true);
    await placeState((s) => s.hoopsLive.includes('small'), null, 60000);
    await hoopTo('small', 'n60');
    await placeState((s) => s.fits.n60 === 'small', null, 20000);
    await w.shot(page, '19d-fil-basile');
    await copy('fil', '19e-fil-copy');
    if (!NOVOICE) await noCut('fil');
  }

  // ── « Méridien de laiton »: the globe turned by hand under the ring, the cards of the towns ──
  /** The desk globe turned with the real mouse until `lon` is under the ring (drags of at most 80°). */
  const turnGlobe = async (lon) => {
    for (let k = 0; k < 6; k += 1) {
      const s = await state();
      const gap = ((((lon - s.lon0) % 360) + 540) % 360) - 180;
      if (Math.abs(gap) < 0.5) return;
      const step = Math.max(-80, Math.min(80, gap));
      // the surface follows the hand: a degree is R·π/180 of the viewBox
      const dx = (-step * s.R * Math.PI) / 180;
      const x0 = s.cx - dx / 2;
      await drag([x0, s.cy - 150], [x0 + dx, s.cy - 150]);
      await page.waitForTimeout(150);
    }
  };
  if (from('laiton')) {
    if (FROM !== 'laiton') await ride('laiton');
    await until(() => window.__k2.scene() === 'laiton', null, 60000);
    await placeState((s) => s.turnLive, null, 90000);
    await page.waitForTimeout(300);
    await w.shot(page, '20-laiton');
    await noCover('laiton');
    await dark('laiton');
    await zeroSize('laiton');
    await turnGlobe(-52);
    await placeState((s) => !s.turnLive && s.lon0 === -52, null, 20000);
    // Cayenne: the two numbers swapped first (told by HIS point), then the right card
    await card('la-Cayenne', [52, 'N', 5, 'O']);
    await said(/52°\s?N\s?;\s?5°\s?O/, 'laiton: a swapped card is told by HIS point');
    await wrongNotFollowedByRight('laiton, Cayenne', '5° N ; 52° O');
    await w.shot(page, '21-laiton-swapped');
    await card('la-Cayenne', [5, null, 52, null]);
    await placeState((s) => s.towns.some(([n, t]) => n === 'Cayenne' && t === 'lit'), null, 20000);
    await w.shot(page, '22-laiton-cayenne');
    await placeState((s) => s.turnLive, null, 60000);
    await turnGlobe(15);
    await card('la-Kinshasa', [4, 'S', 15, 'E']);
    await placeState((s) => s.turnLive, null, 60000);
    await turnGlobe(-56);
    await card('la-Saint-Pierre', [47, 'S', 56, 'O']);
    await said(/./, 'laiton: a wrong letter is told');
    await wrongNotFollowedByRight('laiton, Saint-Pierre', '47° N');
    await w.shot(page, '23-laiton-letter');
    await card('la-Saint-Pierre', [47, 'N', 56, null]);
    await placeState((s) => s.turnLive, null, 60000);
    await turnGlobe(80);
    await card('la-Pondichéry', [12, 'N', 80, 'E']);
    await reason('la-dire1', true);
    await reason('la-dire2');
    // PRÉVOIR: Fort-de-France hidden — a swapped card misses, a new town is dealt; Antananarivo right
    await est('la-est-0-no');
    await card('la-pred-0', [61, 'N', 15, 'O']);
    await said(/Une autre ville/, 'laiton: a prediction missed deals a new town');
    await w.shot(page, '24-laiton-predict-missed');
    await est('la-est-1-se');
    await card('la-pred-1', [19, 'S', 48, 'E']);
    await reason('la-why', true);
    // the reverse: the ring set at 20° E first (no town), then 15° E
    await placeState((s) => s.view === 'reverse' && s.turnLive, null, 60000);
    await turnGlobe(20);
    await btn('la-set');
    await said(/20° E/, 'laiton: a ring set elsewhere is told by HIS longitude');
    await turnGlobe(15);
    await btn('la-set');
    await placeState((s) => s.towns.some(([n, t]) => n === 'Kinshasa' && t === 'lit'), null, 20000);
    await w.shot(page, '25-laiton-reverse');
    // the trap: (0 ; 0) is not Greenwich — the globe turned to 0
    await est('la-trap-non');
    await placeState((s) => s.turnLive, null, 30000);
    await turnGlobe(0);
    await placeState((s) => s.lit === 51, null, 20000);
    await w.shot(page, '26-laiton-trap');
    await reason('la-basile', true);
    await card('la-fix', [4, 'S', 15, 'E']);
    await w.shot(page, '27-laiton-basile');
    await copy('laiton', '28-laiton-copy');
    if (!NOVOICE) await noCut('laiton');
  }

  // ── « L’expo »: the arch swung and the ring slid by hand, the card their twin; the letters pinned ──
  if (from('expo')) {
    if (FROM !== 'expo') await ride('expo');
    await until(() => window.__k2.scene() === 'expo', null, 60000);
    await placeState((s) => s.live, null, 90000);
    await page.waitForTimeout(300);
    await w.shot(page, '30-expo');
    await noCover('expo');
    await dark('expo');
    await zeroSize('expo');
    // Nouméa with the hands: the ring slid down to 22° S, the arch swung to 166° E (0,4° a unit of the viewBox)
    let s = await state();
    const ringTo = async (lat) => {
      const y = s.cy - s.R * Math.sin(((lat - 15) * Math.PI) / 180);
      const g = await centre('[data-gb-handle="ring"]');
      const to = await pt(s.cx, y);
      await mouseDrag(g, [g[0], to[1]], 10);
    };
    const archTo = async (lon) => {
      for (let k = 0; k < 4; k += 1) {
        s = await state();
        const gap = ((((lon - s.lon0) % 360) + 540) % 360) - 180;
        if (Math.abs(gap) < 0.5) return;
        const step = Math.max(-160, Math.min(160, gap));
        const f = await centre('[data-gb-handle="arch"]');
        const [x0] = await pt(0, 0);
        const [x1] = await pt(step / 0.4, 0);
        await mouseDrag(f, [f[0] + (x1 - x0), f[1]], 12);
        await page.waitForTimeout(150);
      }
    };
    await ringTo(-22);
    await archTo(166);
    s = await state();
    w.check(s.lat === -22 && s.lon0 === 166, `expo: the ring and the arch moved by hand to (${s.lat} ; ${s.lon0})`);
    w.check(
      (await page.locator('[data-k2-input="ex-noumea-lat"]').inputValue()) === '22' &&
        (await page.locator('[data-k2-input="ex-noumea-lon"]').inputValue()) === '166',
      'expo: the card follows the arch and the ring (its twin)',
    );
    await w.shot(page, '31-expo-hands');
    await btn('ex-noumea-ok');
    await placeState((s) => s.pins.some(([, l]) => l === 'Nouméa'), null, 20000);
    // Papeete typed: E first (told), then O
    await card('ex-1', [18, 'S', 150, 'E']);
    await said(/./, 'expo: a wrong E / O is told');
    await wrongNotFollowedByRight('expo, Papeete', '150° O');
    await w.shot(page, '32-expo-eo');
    await card('ex-1', [18, null, 150, 'O']);
    await card('ex-2', [15, 'N', 17, 'O']);
    await card('ex-3', [47, 'N', 71, 'O']);
    await reason('ex-dire1', true);
    await reason('ex-dire2');
    await w.shot(page, '33-expo-dire');
    // PRÉVOIR: Ushuaïa pinned swapped (a new letter is dealt), then Reykjavik right
    await est('ex-est-0-so');
    await card('ex-pred-0', [68, 'S', 55, 'O']);
    await said(/Une autre lettre/, 'expo: a prediction missed deals a new letter');
    await w.shot(page, '34-expo-predict-missed');
    await est('ex-est-1-no');
    await card('ex-pred-1', [64, 'N', 22, 'O']);
    await reason('ex-why', true);
    // the ship: Dakar's parallel and Québec's meridian first (told), then the right crossing
    await card('ex-ship', [15, 'N', 71, 'O']);
    await said(/ce n’est pas le parallèle de Québec/, 'expo: the ship pinned elsewhere is told by HIS point');
    await w.shot(page, '35-expo-ship-wrong');
    await card('ex-ship', [47, null, 17, null]);
    await est('ex-trap-non');
    await card('ex-trap-pin', [22, 'S', 166, 'O']);
    await placeState((s) => s.view === 'trap' && !s.live, null, 20000);
    await w.shot(page, '36-expo-trap');
    await reason('ex-basile', true);
    await placeState((s) => s.lon0 === -150, null, 30000);
    await w.shot(page, '37-expo-basile');
    await copy('expo', '38-expo-copy');
    if (!NOVOICE) await noCut('expo');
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
        /Saint-Denis/.test(await page.locator('[data-k2-end-pair]').innerText()),
        'the end: what he proved is written under it (A, Saint-Denis de La Réunion)',
      );
    }
    await w.shot(page, '62-end');
    const keys = !FROM || FROM === 'fil' ? await page.locator('[data-k2-end-key]').count() : 0;
    // the fiche's benches: the plane of a circle, a point on a globe, a parallel and a meridian — by hand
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
        'grand',
        [
          ['the plane slid off the centre', () => pull('[data-drag="plane"]', 0, -40)],
          ['the plane tilted', press('tilt')],
          ['0 cm typed: through the centre', type('data-gb-lab-d', '0')],
        ],
      ],
      [
        'coord',
        [
          ['the point dragged on the globe', () => pull('[data-drag="point"]', 60, 0)],
          ['a longitude typed', type('data-gb-lab-lon', '-60')],
          ['a latitude typed', type('data-gb-lab-lat', '-20')],
        ],
      ],
      [
        'placer',
        [
          ['N / S flipped', press('ns')],
          ['N / S flipped back', press('ns')],
          ['E / O flipped', press('eo')],
        ],
      ],
    ];
    for (let k = 0; k < keys; k += 1) {
      const [kind, moves] = BENCHES[k];
      await page.locator('[data-k2-end-key]').nth(k).click();
      await page.waitForSelector(
        `[data-gb-lab="${kind}"] [data-kb-scene] [data-drag], [data-gb-lab="${kind}"] [data-kb-scene] [data-press]`,
        { timeout: 15000 },
      );
      let was = await benchText();
      for (const [what, move] of moves) {
        await move();
        await page.waitForTimeout(150);
        const now = await benchText();
        w.check(
          now !== was && (await page.locator('[data-gb-lab] [data-kb-formula] .katex').count()) >= 1,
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
    if (!FROM || FROM === 'fil') w.check(keys === 3, `the end: the three windows open with their bench (${keys})`);
  }

  if (FROM !== 'teacher' && !NOVOICE) {
    const cardSeen = await page.evaluate(
      () => window.__gbLong && { seen: window.__gbLong.seen, long: [...window.__gbLong.long] },
    );
    w.check(
      cardSeen?.seen > 50 && cardSeen.long.length === 0,
      `Zéro's card: four lines at most (${cardSeen?.seen} texts measured)${cardSeen?.long.length ? ` — ${cardSeen.long.join(' | ')}` : ''}`,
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

  // ── a TEACHER opens each stage straight from the map, with the real button ──
  {
    const { page: tp } = await w.teacher({ uid: 9641, lessonId: LESSON, url: `${lessonUrl(CHAPTER, LESSON)}?monde=1` });
    await tp.waitForFunction(() => window.__k2?.scene(), null, { timeout: 30000 });
    for (const id of ['fil', 'laiton', 'expo']) {
      await tp.locator('[data-k2-map]').click();
      await tp.waitForSelector(`[data-k2-map-stop="${id}"]`);
      const open = await tp.locator(`[data-k2-map-stop="${id}"]:not([disabled])`).count();
      if (id === 'fil') await w.shot(tp, '70-teacher-map');
      w.check(open === 1, `teacher: the stop « ${id} » is open on his map from the start`);
      if (!open) {
        await tp.locator('[data-k2-map-close]').click();
        continue;
      }
      await tp.locator(`[data-k2-map-stop="${id}"]`).click();
      await tp.waitForFunction((id) => window.__k2.scene() === id, id, { timeout: 30000 });
      await tp.waitForSelector('[data-k2-place] [data-gb-layer="things"]', { state: 'attached', timeout: 30000 });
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
    await stop('fil');
    await tp.waitForTimeout(250);
    await stop('expo');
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
      heard.length > 0 && !heard.some((x) => /cerceau|Kervella|fil tendu/i.test(x)),
      `a place left by the map says nothing more (${heard.length} sentences heard in the next one)`,
    );
  }
});
