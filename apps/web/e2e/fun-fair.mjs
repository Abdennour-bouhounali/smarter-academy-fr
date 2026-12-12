// THE WALK OF « La fête foraine » (`fun-fair`, lesson `rotation`): played on a running vite of this tree, the API doubled
// in the browser (lib/walk.mjs). Every screen is checked (nothing scrolls or is cut, no text under 12 px, no raw
// formula). The rules of GAME_WORLD.md §0 every 2D lesson keeps: Zéro's card covers no control; no voice is cut; a wrong
// answer is never followed by the right one shown; the map as a teacher (every stop) and as a student (the stops
// reached); the lab opens and closes; the stage start, the check-up's parcel run and the ride (pure play) are kit2d's
// (Ligne Express's); the voice's words light up in the text shown for each line.
// EVERY GESTURE IS WALKED WITH THE REAL MOUSE AT LEAST ONCE (`mouseDrag`, page.mouse — never only a test handle;
// GAME_WORLD.md §0bis). Here: the big wheel's rim pulled against its motor (told), then two crans ↺; the technician's
// rope carried from the hub onto a lamp (its length locks), swung the wrong way (HIS sens told), then right, for each
// lamp; the crane's jib turned by its tip; the stand's template carried to the image of its corner unturned (told), then
// turned by its ⟳ handle; chalk crosses tapped on the grid's nodes (one turned the wrong way: told); the booth's template
// turned 60° ↻ and laid on the magnet off the nodes; a half-turn's template; the sun's tags carried onto ray 3 (one on
// the wrong part: it stays, told), one by the tap path; ray 3's film peeled; three rods carried from the pile; Jules's
// tip tag; the fiche's three benches (a lamp, a turret, a ray's tip and corner).
//   E2E_BASE=http://localhost:5173 node apps/web/e2e/fun-fair.mjs <outDir>   [FF_FROM=<place>] [FF_NOVOICE=1]
import { createWalk, lessonUrl } from './lib/walk.mjs';

const LESSON = 'rotation';
const CHAPTER = 'espace_geometrie';
const w = createWalk('fun-fair');

await w.run(async () => {
  const { page } = await w.student({ uid: 9600, lessonId: LESSON, url: `${lessonUrl(CHAPTER, LESSON)}?monde=1` });
  const until = (fn, arg, timeout = 30000) => page.waitForFunction(fn, arg, { timeout });
  const sayText = () => page.locator('[data-k2-say-text]').innerText();
  // every text Zéro's card shows during the whole walk is measured when it arrives: four lines at most
  const watchCard = () =>
    page.evaluate(() => {
      if (window.__ffLong) return;
      window.__ffLong = { seen: 0, long: new Set() };
      const measure = () => {
        const t = document.querySelector('[data-k2-say-text]');
        if (!t?.offsetParent || !t.textContent.trim()) return;
        // (the opening question is read from its own big card: the kit repeats it whole here, in every lesson)
        if (document.querySelector('[data-k2-card="hook"]')?.offsetParent) return;
        // (kit2d/feedback.js › runHint is the kit's own sentence, the same in every 2D lesson)
        if (t.textContent.startsWith('Les colis roulent avec toi')) return;
        const lines = Math.round(t.getBoundingClientRect().height / parseFloat(getComputedStyle(t).lineHeight));
        window.__ffLong.seen += 1;
        if (lines > 4) window.__ffLong.long.add(`${lines} lines « ${t.textContent.trim()} »`);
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

  const FROM = process.env.FF_FROM ?? '';
  const NOVOICE = Boolean(process.env.FF_NOVOICE);
  const ORDER = ['', 'roue', 'grue', 'arche', 'rush', 'teacher'];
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
          const s = document.querySelector('[data-k2-place]')?.ffState?.();
          // eslint-disable-next-line no-new-func
          return s ? new Function('s', 'a', `return (${src})(s, a)`)(s, a) : false;
        },
        [String(fn), arg],
        { timeout },
      )
      .catch(async (err) => {
        const s = await page.evaluate(() => document.querySelector('[data-k2-place]')?.ffState?.() ?? null);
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
  /** Zéro says it within a few seconds (a wheel or a crane runs first, then the world tells what it did). */
  const said = async (re, what) => {
    await page
      .waitForFunction(
        ([src, flags]) => new RegExp(src, flags).test(document.querySelector('[data-k2-say-text]')?.textContent ?? ''),
        [re.source, re.flags],
        { timeout: 8000 },
      )
      .catch(() => {});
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
      const z = document.querySelector('[data-k2-place] [data-ff-zero]')?.getBoundingClientRect().height ?? 0;
      const p = document.querySelector('[data-k2-place] [data-ff-person]')?.getBoundingClientRect().height ?? 0;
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
    if (to === 'roue') {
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
      await page.locator('[data-k2-labhost] [data-ll-close], [data-k2-labhost] [data-wb-close]').first().click();
      await until(() => !window.__k2.state().lab);
      w.check(true, 'the lab opens and closes');
    }
    await btn('start');
    await page.waitForSelector('[data-k2-card="hook"]', { timeout: 30000 });
    if (!NOVOICE) await textLights('the opening question');
    const hookText = await page.locator('[data-k2-card="hook"] svg').first().textContent();
    w.check(/5,2 m/.test(hookText), 'the opening question: the little wheel and its spoke of 5,2 m are drawn');
    await w.shot(page, '05-hook');
    await dark('the opening question');
    await btn('hook-diametre');
    await until(() => document.querySelector('[data-k2-arrive]')?.textContent, null, 30000);
    w.check(true, 'stage start: the arrival sign before the check-up');
    await w.shot(page, '05b-stage-start');
    await btn('check-start');
    await parcelRun('check-up', '[data-k2-btn="check-go"]');
    await w.shot(page, '06-check-done');
    await btn('check-go');
    await ride('roue');
  } else if (FROM !== 'teacher') await page.evaluate((id) => window.__k2.jump(id), FROM);

  const est = async (id) => {
    const b = page.locator(`[data-k2-btn^="${id}-"]`).first();
    await b.waitFor({ timeout: 90000 });
    await b.click();
  };
  const rad = (a) => (a * Math.PI) / 180;
  /** The real mouse along an arc about `c` (the scene's units, y down; angles ↺ positive), 3° a step. */
  const arcDrag = async (c, r, a0, a1) => {
    const at = (a) => pt(c[0] + r * Math.cos(rad(a)), c[1] - r * Math.sin(rad(a)));
    await page.mouse.move(...(await at(a0)));
    await page.mouse.down();
    const n = Math.max(2, Math.round(Math.abs(a1 - a0) / 3));
    for (let k = 1; k <= n; k += 1) await page.mouse.move(...(await at(a0 + ((a1 - a0) * k) / n)));
    await page.mouse.up();
  };
  /** The shortest signed turn from a0 to a1 (degrees). */
  const short = (a0, a1) => ((((a1 - a0) % 360) + 540) % 360) - 180;
  const stateNow = () => page.evaluate(() => document.querySelector('[data-k2-place]')?.ffState?.() ?? null);
  const runEnabled = (id) => page.waitForSelector(`[data-k2-btn="${id}"]:not([disabled])`, { timeout: 90000 });

  // ── the places' geometry (funFair/field.js), in the scene's viewBox ──
  const WHEEL = [470, 380];
  const WK = 18; // px a metre on the wheel
  const wheelAt = (r, a) => pt(WHEEL[0] + WK * r * Math.cos(rad(a)), WHEEL[1] - WK * r * Math.sin(rad(a)));
  const PARK = [400, 330];
  const PK = 40;
  const parkPt = ([x, y]) => pt(PARK[0] + PK * x, PARK[1] - PK * y);
  const SUNC = [480, 384];
  const SK = 100;
  const sunPt = ([x, y]) => pt(SUNC[0] + SK * x, SUNC[1] - SK * y);

  /** THE ROPE: its end dragged from where it is onto the lamp (r, a) — its length locks —, then swung to `to`. */
  const ropeLay = async (r, a) => {
    await placeState((s) => s.rope);
    const s = await stateNow();
    await mouseDrag(await wheelAt(s.rope.len, s.rope.ang), await wheelAt(r, a));
    await placeState((s, a) => s.rope.locked && s.rope.ang === a, a, 15000);
  };
  const ropeSwing = async (r, from, to) => {
    await arcDrag(WHEEL, WK * r, from, from + short(from, to));
    await placeState((s, to) => s.rope.ang === to, to, 15000);
    await page.waitForTimeout(450);
  };

  // ── « La grande roue »: the rim turned, the rope laid on a lamp and swung, the basket under its end ──
  if (from('roue')) {
    await until(() => window.__k2.scene() === 'roue', null, 60000);
    await placeState((s) => s.phase === 'dock' && s.rim, null, 90000);
    await page.waitForSelector('[data-k2-dock] [data-ff-q], .k2-dock [data-ff-q]', { timeout: 30000 });
    await w.shot(page, '11-roue');
    await noCover('roue');
    await dark('roue');
    await zeroSize('roue');
    // the rim pulled the wrong way first (the motor's sens only: told), then two crans ↺
    const R = 17 * WK;
    await arcDrag(WHEEL, R, 0, -24);
    await said(/sens de son moteur/, 'roue: the rim pulled against the motor is told');
    await placeState((s) => s.turn === 0);
    await arcDrag(WHEEL, R, 0, 64);
    await placeState((s) => s.phase === 'lampA', null, 60000);
    w.check(true, 'roue: the rim turned by the hand, two crans of 30° ↺, the nacelle at the quai');
    await w.shot(page, '12-roue-docked');
    // VIVRE 2: lamp A (9 m, at 60°), 90° ↺ — the rope swung the wrong way first (HIS sens told), then right
    await page.waitForSelector('[data-k2-btn="roue-run"]', { timeout: 60000 });
    await ropeLay(9, 60);
    await w.shot(page, '13-roue-rope-locked');
    await ropeSwing(9, 60, 330);
    await btn('roue-run');
    await said(/l’autre sens/, 'roue: a basket turned the other way is told by HIS sens');
    await wrongNotFollowedByRight('roue, the basket', '150');
    await w.shot(page, '14-roue-wrong-sens');
    await runEnabled('roue-run');
    await ropeSwing(9, 330, 150);
    await btn('roue-run');
    // lamp B (12 m, at 150°), 95° ↻: a fresh rope
    await placeState((s) => s.phase === 'lampB', null, 60000);
    await runEnabled('roue-run');
    await ropeLay(12, 150);
    await ropeSwing(12, 150, 55);
    await w.shot(page, '15-roue-lampB');
    await btn('roue-run');
    await reason('ro-dire1', true);
    await reason('ro-dire2', true);
    // PRÉVOIR: by eye, then the rope; a basket turned the wrong way: a new lamp
    await est('ro-est-0');
    await runEnabled('roue-run');
    await ropeLay(6, 50);
    await ropeSwing(6, 50, 130);
    await btn('roue-run');
    await said(/l’autre sens/, 'roue: a predicted basket of the wrong sens is told');
    await w.shot(page, '16-roue-predict-miss');
    await est('ro-est-1');
    await runEnabled('roue-run');
    await ropeLay(13, 300);
    await ropeSwing(13, 300, 15);
    await w.shot(page, '17-roue-predict');
    await btn('roue-run');
    await reason('ro-why', true);
    // VARIER: the angle read back from the photo — no sens (told), the wrong sens, then 65° ↻
    await answer('ro-reverse', 65);
    await said(/Choisis aussi le sens/, 'roue: an angle without its sens is told');
    await btn('ro-reverse-ccw');
    await answer('ro-reverse', 65);
    await page.waitForTimeout(400);
    await wrongNotFollowedByRight('roue, the photo', '↻');
    await w.shot(page, '18-roue-reverse-wrong');
    await btn('ro-reverse-cw');
    await answer('ro-reverse', 65);
    await reason('ro-trap', true);
    await w.shot(page, '19-roue-trap');
    await reason('ro-jules', true);
    await placeState((s) => s.phase === 'jules' && s.rope, null, 60000);
    await runEnabled('roue-run');
    await ropeLay(8, 180);
    await ropeSwing(8, 180, 270);
    await btn('roue-run');
    await copy('roue', '19b-roue-copy');
    if (!NOVOICE) await noCut('roue');
  }

  // ── « Le camion-grue »: the jib turned by its tip, the template carried and turned, chalk crosses ──
  const tplNow = () => page.evaluate(() => document.querySelector('[data-k2-place]').ffState().tpl);
  const centroid = (P) => [P.reduce((s, p) => s + p[0], 0) / P.length, P.reduce((s, p) => s + p[1], 0) / P.length];
  /** The ⟳ handle (at the template's centre) dragged so the template turns by `a` (↺ positive) about its pin. */
  const spinTo = async (a) => {
    const t = await tplNow();
    const c = centroid(t.at);
    const r = Math.hypot(c[0] - t.p[0], c[1] - t.p[1]);
    const a0 = (Math.atan2(c[1] - t.p[1], c[0] - t.p[0]) * 180) / Math.PI - t.a;
    const to = [t.p[0] + r * Math.cos(rad(a0 + a)), t.p[1] + r * Math.sin(rad(a0 + a))];
    await mouseDrag(await parkPt(c), await parkPt(to));
    await placeState((s, a) => Math.abs(((((s.tpl.a - a) % 360) + 540) % 360) - 180) < 1e-6, a, 15000);
  };
  /** The template's body carried (the real mouse) so its pin lands on `pin` (metres). */
  const moveTo = async (pin) => {
    const t = await tplNow();
    const c = centroid(t.at);
    const v = t.at.reduce((b, p) =>
      Math.hypot(p[0] - c[0], p[1] - c[1]) > Math.hypot(b[0] - c[0], b[1] - c[1]) ? p : b,
    );
    const g = [c[0] + 0.65 * (v[0] - c[0]), c[1] + 0.65 * (v[1] - c[1])];
    const d = [pin[0] - t.p[0], pin[1] - t.p[1]];
    await page.mouse.move(...(await parkPt(g)));
    await page.mouse.down();
    // the first move past the hand's threshold is where the carry starts from
    await page.mouse.move(...(await parkPt([g[0] + 0.15, g[1]])));
    await page.mouse.move(...(await parkPt([g[0] + 0.15 + d[0], g[1] + d[1]])), { steps: 14 });
    await page.mouse.up();
    await placeState((s, pin) => Math.hypot(s.tpl.p[0] - pin[0], s.tpl.p[1] - pin[1]) < 0.01, pin, 15000);
  };
  const node = async (x, y) => page.locator(`[data-ff-node="${x},${y}"]`).click();

  if (from('grue')) {
    if (FROM !== 'grue') await ride('grue');
    await until(() => window.__k2.scene() === 'grue', null, 60000);
    await page.waitForSelector('[data-ff-handle="jib"]', { timeout: 90000 });
    await w.shot(page, '20-grue');
    await noCover('grue');
    await dark('grue');
    await zeroSize('grue');
    // the jib's tip turned by the hand, 90° ↻: the crate turns with it onto its chalk outline
    await placeState((s) => s.phase === 'crate');
    const jib0 = (await stateNow()).jib;
    const crateC = [4, 3.2];
    await arcDrag(PARK, PK * Math.hypot(...crateC), jib0, jib0 - 96);
    await placeState((s) => s.phase === 'stand' && s.tpl, null, 60000);
    w.check(true, 'grue: the jib turned by the hand, the crate on its outline');
    await w.shot(page, '21-grue-crate');
    // VIVRE 2: the stand's template slid to the image of its corner but not turned (told), then turned 90° ↺
    await runEnabled('grue-run');
    await moveTo([-1, -3]);
    await btn('grue-run');
    await said(/posé comme sur la palette/, 'grue: a template slid without turning is told');
    await w.shot(page, '22-grue-slid');
    await runEnabled('grue-run');
    await spinTo(90);
    await w.shot(page, '23-grue-template');
    await btn('grue-run');
    // three chalk crosses: one turned the wrong way first (told), then the images of three corners
    await placeState((s) => s.phase === 'chalk' && s.chalk, null, 60000);
    await node(1, 6);
    await said(/pas tournée/, 'grue: a cross at a corner’s distance but turned the wrong way is told');
    await node(-1, -6);
    await node(-1, -3);
    await node(-3, -3);
    await placeState((s) => s.phase === 'booth' && s.tpl, null, 60000);
    await w.shot(page, '24-grue-chalk');
    // VIVRE 3: the booth, 60° ↻ — off the nodes, the template's magnet
    await runEnabled('grue-run');
    await spinTo(-60);
    await moveTo([-4.366025404, 5.562177826]);
    await w.shot(page, '25-grue-booth');
    await btn('grue-run');
    await reason('gr-dire1', true);
    await reason('gr-dire2', true);
    // PRÉVOIR: the template run where it lies (told), a new stand: the generator, a half-turn
    await est('gr-est-0');
    await btn('grue-run');
    await said(/posé comme sur la palette/, 'grue: a predicted stand not turned is told');
    await est('gr-est-1');
    await runEnabled('grue-run');
    await spinTo(180);
    await moveTo([-3, -3]);
    await w.shot(page, '26-grue-predict');
    await btn('grue-run');
    await reason('gr-why', true);
    // VARIER: the churros' angle read back — the wrong sens first, then 90° ↻
    await btn('gr-reverse-ccw');
    await answer('gr-reverse', 90);
    await page.waitForTimeout(400);
    await wrongNotFollowedByRight('grue, the churros', '↻');
    await w.shot(page, '27-grue-reverse-wrong');
    await btn('gr-reverse-cw');
    await answer('gr-reverse', 90);
    await reason('gr-trap', true);
    await w.shot(page, '28-grue-trap');
    await reason('gr-jules', true);
    await placeState((s) => s.phase === 'jules' && s.tpl, null, 60000);
    await runEnabled('grue-run');
    await spinTo(90);
    await moveTo([-1, -3]);
    await btn('grue-run');
    await copy('grue', '29-grue-copy');
    if (!NOVOICE) await noCut('grue');
  }

  // ── « L’arche lumineuse »: tags laid on a turned ray, the film peeled, the order, the rods ──
  if (from('arche')) {
    if (FROM !== 'arche') await ride('arche');
    await until(() => window.__k2.scene() === 'arche', null, 60000);
    await page.waitForSelector('[data-ff-piece="base"]', { timeout: 90000 });
    await w.shot(page, '30-arche');
    await noCover('arche');
    await dark('arche');
    await zeroSize('arche');
    // ray 3 (straight up): its tip, the middle of its base, of its left side, its inside
    const R3 = { tip: [0, 2.9], base: [0, 1.7], side: [-0.45, 2.3], inside: [0, 2.1] };
    const HOME = (i) => [885, 130 + i * 74];
    const tagDrag = async (fromPx, toM) => mouseDrag(await pt(...fromPx), await sunPt(toM));
    // the base's tag laid on the tip (it stays where HE laid it, told), then on the base
    await tagDrag(HOME(1), R3.tip);
    await said(/ne pose pas cette mesure/, 'arche: a tag on another part is told');
    await placeState((s) => s.tags.base === 'his');
    await w.shot(page, '31-arche-tag-wrong');
    await tagDrag([480, 94], R3.base);
    await placeState((s) => s.tags.base === 'ok');
    await tagDrag(HOME(0), R3.side);
    await tagDrag(HOME(2), R3.tip);
    // the inside's tag by the tap path: the tag touched, then the part
    await page.mouse.click(...(await pt(...HOME(3))));
    await page.mouse.click(...(await sunPt([0, 1.98])));
    await placeState((s) => Object.values(s.tags).every((t) => t === 'ok'), null, 15000);
    await w.shot(page, '32-arche-tags');
    // the film of ray 3 peeled
    // the tags' question stays docked while « Bien placée » is said: wait for the peel's own question
    await until(() => /Décolle/.test(document.querySelector('[data-ff-q]')?.textContent ?? ''), null, 30000);
    await page.mouse.click(...(await sunPt([0, 2.6])));
    await placeState((s) => !s.film.includes(3), null, 30000);
    // VIVRE 2: the order form
    await wrongThenRight('ar-strip', '3,3', '4,8', 'arche, one ray’s strip', '4,8');
    await answer('ar-strip6', '14,4');
    await page.waitForTimeout(400);
    await wrongNotFollowedByRight('arche, the strip of six rays', '28,8');
    await w.shot(page, '33-arche-strips');
    await answer('ar-strip6', '28,8');
    await wrongThenRight('ar-plexi', '1,08', '6,48', 'arche, the plexiglas', '6,48');
    // VIVRE 3: two rods from the centre to two neighbouring tips, a third closes the triangle
    await placeState((s) => s.phase === 'garland' && s.pile === 3, null, 60000);
    await page.waitForTimeout(500);
    const T1 = [2.9 * Math.cos(rad(-30)), 2.9 * Math.sin(rad(-30))];
    const T2 = [2.9 * Math.cos(rad(30)), 2.9 * Math.sin(rad(30))];
    const rodTo = async (k, at) => {
      await mouseDrag(await pt(40 + (k - 1) * 30, 365), await sunPt(at));
      await placeState((s, n) => s.rods === n, 4 - k, 15000);
    };
    await rodTo(3, [T1[0] / 2, T1[1] / 2]);
    await rodTo(2, [T2[0] / 2, T2[1] / 2]);
    await page.waitForTimeout(900);
    await rodTo(1, [T1[0], 0]);
    await w.shot(page, '34-arche-rods');
    await wrongThenRight('ar-garland', '3', '2,9', 'arche, the garland', '2,9');
    await wrongThenRight('ar-garland6', '14,5', '17,4', 'arche, the six garlands', '17,4');
    await reason('ar-dire1', true);
    await reason('ar-dire2', true);
    // PRÉVOIR: a five-ray sun — a wrong angle: a new sun of eight rays
    await est('ar-est-0');
    await answer('ar-pa-0', 60);
    await said(/ne font pas un tour complet/, 'arche: a wrong angle between rays is told');
    await w.shot(page, '35-arche-predict-miss');
    await est('ar-est-1');
    await answer('ar-pa-1', 45);
    await answer('ar-ps-1', '14,4');
    await answer('ar-pp-1', '1,2');
    await w.shot(page, '36-arche-predict');
    await reason('ar-why', true);
    // VARIER: the nine-ray sun read back
    await wrongThenRight('ar-rev-area', '0,7', '0,35', 'arche, the nine rays', '0,35');
    await answer('ar-rev-angle', 40);
    await reason('ar-trap', true);
    await w.shot(page, '37-arche-trap');
    await reason('ar-jules', true);
    await page.waitForSelector('[data-ff-piece="tip"]', { timeout: 60000 });
    await page.waitForTimeout(500);
    await tagDrag(HOME(0), [2.9 * Math.cos(rad(30)), 2.9 * Math.sin(rad(30))]);
    await placeState((s) => s.tags.tip === 'ok', null, 15000);
    await copy('arche', '38-arche-copy');
    if (!NOVOICE) await noCut('arche');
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
        /5,2/.test(await page.locator('[data-k2-end-pair]').innerText()),
        'the end: what he proved is written under it (N₁N₂ = ON₁ = 5,2 m)',
      );
    }
    await w.shot(page, '62-end');
    const keys = !FROM || FROM === 'roue' ? await page.locator('[data-k2-end-key]').count() : 0;
    // the fiche's benches: each window's own objects — the wheel's lamp, the stand's turret, a sun's ray — moved by hand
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
    const kase = (i) => async () => page.locator(`[data-kb-case="${i}"]`).click();
    const BENCHES = [
      [
        'roue',
        [
          ['the lamp pulled along its spoke', () => pull('[data-kb-scene] [data-drag="m"]', 35, -20)],
          ['the sens pressed ↻', press('sens:cw')],
          ['typing 300', type('data-ff-lab-alpha', '300')],
          ['the sens pressed ↺', press('sens:ccw')],
          ['typing 240', type('data-ff-lab-alpha', '240')],
        ],
      ],
      [
        'plaque',
        [
          ['the turret dragged a node', () => pull('[data-kb-scene] [data-drag="o"]', 22, 0)],
          ['the sens pressed ↻', press('sens:cw')],
          ['typing 90', type('data-ff-lab-alpha', '90')],
        ],
      ],
      [
        'soleil',
        [
          ['the tip pulled', () => pull('[data-kb-scene] [data-drag="tip"]', -30, 0)],
          ['the corner pulled', () => pull('[data-kb-scene] [data-drag="corner"]', 0, 14)],
          ['typing 6 rays', type('data-ff-lab-n', '6')],
          ['the case of 5 rays', kase(1)],
        ],
      ],
    ];
    for (let k = 0; k < keys; k += 1) {
      const [kind, moves] = BENCHES[k];
      await page.locator('[data-k2-end-key]').nth(k).click();
      await page.waitForSelector(
        `[data-ff-lab="${kind}"] [data-kb-scene] [data-drag], [data-ff-lab="${kind}"] [data-kb-scene] [data-press]`,
        { timeout: 15000 },
      );
      let was = await benchText();
      for (const [what, move] of moves) {
        await move();
        await page.waitForTimeout(150);
        const now = await benchText();
        w.check(
          now !== was && (await page.locator('[data-ff-lab] [data-kb-formula] .katex').count()) >= 1,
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
    if (!FROM || FROM === 'roue') w.check(keys === 3, `the end: the three windows open with their bench (${keys})`);
  }

  if (FROM !== 'teacher' && !NOVOICE) {
    const card = await page.evaluate(
      () => window.__ffLong && { seen: window.__ffLong.seen, long: [...window.__ffLong.long] },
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
    for (const id of ['roue', 'grue', 'arche']) {
      await tp.locator('[data-k2-map]').click();
      await tp.waitForSelector(`[data-k2-map-stop="${id}"]`);
      const open = await tp.locator(`[data-k2-map-stop="${id}"]:not([disabled])`).count();
      if (id === 'roue') await w.shot(tp, '70-teacher-map');
      w.check(open === 1, `teacher: the stop « ${id} » is open on his map from the start`);
      if (!open) {
        await tp.locator('[data-k2-map-close]').click();
        continue;
      }
      await tp.locator(`[data-k2-map-stop="${id}"]`).click();
      await tp.waitForFunction((id) => window.__k2.scene() === id, id, { timeout: 30000 });
      await tp.waitForSelector('[data-k2-place] [data-ff-layer="things"]', { state: 'attached', timeout: 30000 });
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
    await stop('roue');
    await tp.waitForTimeout(250);
    await stop('arche');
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
      heard.length > 0 && !heard.some((x) => /ampoule|Maëlle|nacelle verte|moteur/i.test(x)),
      `a place left by the map says nothing more (${heard.length} sentences heard in the next one)`,
    );
  }
});
