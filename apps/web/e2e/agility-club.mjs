// THE WALK OF « Le club d’agility » (`agility-club`, lesson `cosinus-sinus-tangente`): played on a running vite of this
// tree, the API doubled in the browser (lib/walk.mjs). Every screen is checked (nothing scrolls or is cut, no text under
// 12 px, no raw formula). The rules of GAME_WORLD.md §0 every 2D lesson keeps: Zéro's card covers no control; no voice is
// cut; a wrong answer is never followed by the right one shown; the map as a teacher (every stop) and as a student (the
// stops reached); the lab opens and closes; the stage start, the check-up's parcel run and the ride (pure play) are
// kit2d's (Ligne Express's); the voice's words light up in the text shown for each line.
// EVERY GESTURE IS WALKED WITH THE REAL MOUSE AT LEAST ONCE (`mouseDrag`, page.mouse — never only a test handle;
// GAME_WORLD.md §0bis). Here: the rolls of tape carried onto the wedge's sides (one on the wrong side first), the wedge
// tipped by its top corner, the tags carried to their new sides, sides tapped for a prediction; the props taken from
// the stack and slid along the ruler (one at the wrong place, slid again), the wedge carried under the board's foot, the
// name plates hung on the notebook's columns (one on the wrong column first), the side names carried into the
// fractions (a cosine upside down first), Noé's numbers swapped; the tarp carried onto a side of the stairs (the known
// side first), the tape measure carried onto a side; the length's tag carried onto the phone, its keys tapped, the
// saw's stop slid, the run held with the mouse and the hurdles jumped with the space bar.
//   E2E_BASE=http://localhost:5173 node apps/web/e2e/agility-club.mjs <outDir>   [AG_FROM=<place>] [AG_NOVOICE=1]
import { createWalk, lessonUrl } from './lib/walk.mjs';

const LESSON = 'cosinus-sinus-tangente';
const CHAPTER = 'espace_geometrie';
const w = createWalk('agility-club');

await w.run(async () => {
  const { page } = await w.student({ uid: 9740, lessonId: LESSON, url: `${lessonUrl(CHAPTER, LESSON)}?monde=1` });
  const until = (fn, arg, timeout = 30000) => page.waitForFunction(fn, arg, { timeout });
  const sayText = () => page.locator('[data-k2-say-text]').innerText();
  // every text Zéro's card shows during the whole walk is measured when it arrives: four lines at most
  const watchCard = () =>
    page.evaluate(() => {
      if (window.__agLong) return;
      window.__agLong = { seen: 0, long: new Set() };
      const measure = () => {
        const t = document.querySelector('[data-k2-say-text]');
        if (!t?.offsetParent || !t.textContent.trim()) return;
        // (the opening question is read from its own big card: the kit repeats it whole here, in every lesson)
        if (document.querySelector('[data-k2-card="hook"]')?.offsetParent) return;
        // (kit2d/feedback.js › runHint is the kit's own sentence, the same in every 2D lesson)
        if (t.textContent.startsWith('Les colis roulent avec toi')) return;
        const lines = Math.round(t.getBoundingClientRect().height / parseFloat(getComputedStyle(t).lineHeight));
        window.__agLong.seen += 1;
        if (lines > 4) window.__agLong.long.add(`${lines} lines « ${t.textContent.trim()} »`);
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
    // the brevet page and Zéro's verdict are read TOGETHER: neither lies on the other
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

  const FROM = process.env.AG_FROM ?? '';
  const NOVOICE = Boolean(process.env.AG_NOVOICE);
  const ORDER = ['', 'atelier', 'palissade', 'escalier', 'passerelle', 'rush', 'teacher'];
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
          const s = document.querySelector('[data-k2-place]')?.agState?.();
          // eslint-disable-next-line no-new-func
          return s ? new Function('s', 'a', `return (${src})(s, a)`)(s, a) : false;
        },
        [String(fn), arg],
        { timeout },
      )
      .catch(async (err) => {
        const s = await page.evaluate(() => document.querySelector('[data-k2-place]')?.agState?.() ?? null);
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
  /** The centre of a node of the place, on the screen (waits until it is there). */
  const centre = async (sel) => {
    await page.waitForSelector(`[data-k2-place] ${sel}`, { state: 'attached', timeout: 60000 });
    return page.evaluate((sel) => {
      const r = document.querySelector(`[data-k2-place] ${sel}`).getBoundingClientRect();
      return [r.x + r.width / 2, r.y + r.height / 2];
    }, sel);
  };
  /** A piece carried with the mouse from its node (grabbed at its centre: its anchor) or a point of the viewBox onto a
   * node or a point of the viewBox. */
  const carry = async (piece, to) => {
    const a = typeof piece === 'string' ? await centre(piece) : await pt(...piece);
    const b = typeof to === 'string' ? await centre(to) : await pt(...to);
    await mouseDrag(a, b);
    await page.waitForTimeout(450);
  };
  /** A node of the place clicked with the mouse at its centre. */
  const clickNode = async (sel) => {
    const [x, y] = await centre(sel);
    await page.mouse.click(x, y);
  };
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
      return [...document.querySelectorAll('.k2-dock, .ag-q, .k2-q, .k2-copy')]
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
      const z = document.querySelector('[data-k2-place] [data-ag-zero]')?.getBoundingClientRect().height ?? 0;
      const p = document.querySelector('[data-k2-place] [data-ag-person]')?.getBoundingClientRect().height ?? 0;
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
    if (to === 'atelier') {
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
  const est = async (id) => {
    const b = page.locator(`[data-k2-btn^="${id}-"]`).first();
    await b.waitFor({ timeout: 90000 });
    await b.click();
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
      /45/.test(hookText) && /20°/.test(hookText) && /Rayan/.test(hookText),
      'the opening question: Rayan’s wedge is drawn with its 45 cm and its 20°',
    );
    await w.shot(page, '05-hook');
    await dark('the opening question');
    await btn('hook-48');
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
    await ride('atelier');
  } else if (FROM !== 'teacher') await page.evaluate((id) => window.__k2.jump(id), FROM);

  // ── « L’atelier »: the tapes on the wedge, the wedge tipped, the tags moved ──
  if (from('atelier')) {
    await until(() => window.__k2.scene() === 'atelier', null, 60000);
    await placeState((s) => s.roll === 'hyp', null, 60000);
    await page.waitForTimeout(300);
    await w.shot(page, '11-atelier');
    await noCover('atelier');
    await dark('atelier');
    await zeroSize('atelier');
    // the blue roll carried onto a side of the right angle first: it glides back, HIS side told
    await carry('[data-ag-piece="roll-hyp"] circle', '[data-ag-side="AB"]');
    await said(/angle droit/, 'atelier: the blue tape on a side of the right angle is told why not');
    await w.shot(page, '12-atelier-wrong-tape');
    w.check(
      (await page.evaluate(() => document.querySelector('[data-k2-place]').agState().tapes.AB)) === undefined,
      'atelier: the wrong tape does not stick',
    );
    await carry('[data-ag-piece="roll-hyp"] circle', '[data-ag-side="AC"]');
    await placeState((s) => s.tapes.AC === 'hyp');
    await placeState((s) => s.roll === 'adj', null, 30000);
    await carry('[data-ag-piece="roll-adj"] circle', '[data-ag-side="AB"]');
    await placeState((s) => s.tapes.AB === 'adj');
    await placeState((s) => s.roll === 'opp', null, 30000);
    await carry('[data-ag-piece="roll-opp"] circle', '[data-ag-side="BC"]');
    await placeState((s) => s.tapes.BC === 'opp');
    await w.shot(page, '13-atelier-tapes');
    // the wedge tipped by its top corner with the mouse: it falls onto its upright side (90°)
    await placeState((s) => s.tipLive, null, 30000);
    await mouseDrag(await centre('[data-ag-handle="tip"]'), await pt(900, 590));
    await placeState((s) => s.theta === 90 && s.at === 'C', null, 10000);
    w.check(true, 'atelier: the wedge tipped by the hand onto its upright side');
    // the tags carried to their new sides — the adjacent one left on its old side first (told), then moved
    await page.waitForSelector('[data-k2-place] [data-ag-piece="tag-adj"]', { state: 'attached', timeout: 30000 });
    await carry('[data-ag-piece="tag-adj"]', '[data-ag-side="AB"]');
    await placeState((s) => s.tags.adj?.[1] === 'no');
    await said(/en face/, 'atelier: the adjacent tag left on [AB] is told: it is in front of the angle now');
    await w.shot(page, '14-atelier-tag-wrong');
    await carry('[data-ag-piece="tag-adj"]', '[data-ag-side="BC"]');
    await carry('[data-ag-piece="tag-opp"]', '[data-ag-side="AB"]');
    await placeState((s) => s.tags.adj?.[1] === 'ok' && s.tags.opp?.[1] === 'ok');
    await w.shot(page, '15-atelier-tipped');
    await reason('at-dire1', true);
    await reason('at-dire2', true);
    // PRÉVOIR: a side tapped before the wedge moves — the first one wrong (told), then the others right
    const PRED = ['BC', 'BC', 'BC', 'AB', 'BC'];
    for (const [k, side] of PRED.entries()) {
      await placeState((s) => s.tapLive, null, 60000);
      await page.waitForTimeout(300);
      if (k === 0) {
        await clickNode('[data-ag-side="AB"]');
        await placeState((s) => !s.tapLive);
        await page.waitForTimeout(1600);
        await said(/en face|touche/, 'atelier: a prediction missed is told by HIS side');
        await w.shot(page, '16-atelier-prediction');
      } else await clickNode(`[data-ag-side="${side}"]`);
    }
    // the reverse: « C’est prêt » while the long wedge stands on its 50 cm side (told), then tipped and ready
    await btn('ag-ready');
    await said(/50 cm/, 'atelier: the long wedge on the wrong side is told why');
    await btn('ag-tip');
    await placeState((s) => s.theta === 0, null, 10000);
    await btn('ag-ready');
    await reason('at-trap', true);
    // the table: its hypotenuse on the ground, the blue tape carried there
    await placeState((s) => s.roll === 'hyp' && s.view === 'table', null, 30000);
    await w.shot(page, '17-atelier-table');
    await carry('[data-ag-piece="roll-hyp"] circle', '[data-ag-side="AC"]');
    await placeState((s) => s.tapes.AC === 'hyp');
    await reason('at-noe', true);
    await page.waitForSelector('[data-k2-place] [data-ag-piece="tag-adj"]', { state: 'attached', timeout: 30000 });
    await carry('[data-ag-piece="tag-adj"]', '[data-ag-side="AC"]');
    await said(/hypoténuse/, 'atelier: Noé’s tag on [AC] is told: the hypotenuse');
    await carry('[data-ag-piece="tag-adj"]', '[data-ag-side="BC"]');
    await placeState((s) => s.tags.adj?.[1] === 'ok');
    await w.shot(page, '18-atelier-noe');
    await copy('atelier', '19-atelier-copy');
    if (!NOVOICE) await noCut('atelier');
  }

  // ── « La palissade »: props under the board, the notebook's quotients, their names ──
  if (from('palissade')) {
    if (FROM !== 'palissade') await ride('palissade');
    await until(() => window.__k2.scene() === 'palissade', null, 60000);
    await placeState((s) => s.propLive, null, 60000);
    await w.shot(page, '20-palissade');
    await noCover('palissade');
    await dark('palissade');
    await zeroSize('palissade');
    const X = (g, k = 3, a = 90) => a + g * k;
    // a prop taken from the stack and slid to 60 cm instead of 40: told, then slid again by the hand
    await mouseDrag(await centre('[data-ag-handle="stack"]'), await pt(X(60), 600));
    await placeState((s) => s.liveProp === 0, null, 10000);
    await said(/60 cm du pied/, 'palissade: a prop at the wrong place is told by HIS place');
    await w.shot(page, '21-palissade-wrong-prop');
    await mouseDrag(await pt(X(60), 560), await pt(X(40), 560));
    await placeState((s) => s.props.length === 1 && s.props[0][0] === 40 && s.liveProp === null, null, 10000);
    for (const g of [120, 160]) {
      await placeState((s) => s.propLive, null, 20000);
      await mouseDrag(await centre('[data-ag-handle="stack"]'), await pt(X(g), 600));
      await placeState((s, a) => s.props.some((p) => p[0] === a), g, 10000);
    }
    // the notebook: a quotient upside down first (HIS value stays, red), then the right ones
    await wrongThenRight('pa-cell-0-hg', '1,67', '0,6', 'palissade, a quotient upside down', '0,6');
    await placeState((s) => s.rows[0][1] === '0.6:ok', null, 10000);
    await answer('pa-cell-1-hg', '0,6');
    await answer('pa-cell-2-hg', '0,6');
    await answer('pa-cell-0-gb', '0,8');
    await answer('pa-cell-0-hs', '0,75');
    await page.waitForTimeout(600);
    await w.shot(page, '22-palissade-notebook');
    // the workshop's wedge carried under the board's foot, then tipped
    await page.waitForSelector('[data-k2-place] [data-ag-piece="wedge"]', { state: 'attached', timeout: 60000 });
    await carry([250, 120], [90, 460]);
    await placeState((s) => s.wedge?.placed, null, 10000);
    await btn('pa-tip');
    await placeState((s) => s.wedge?.theta === 90, null, 10000);
    await page.waitForTimeout(400);
    await w.shot(page, '23-palissade-wedge');
    // the name plates: cosinus on the height's column first (told), then where they belong
    await page.waitForSelector('[data-k2-place] [data-ag-piece="name-cos"]', { state: 'attached', timeout: 60000 });
    await carry('[data-ag-piece="name-cos"]', [760, 250]);
    await said(/sol/, 'palissade: the cosine plate on the wrong column is told');
    await carry('[data-ag-piece="name-cos"]', [834, 250]);
    await placeState((s) => s.names.gb === 'cos');
    await page.waitForSelector('[data-k2-place] [data-ag-piece="name-sin"]', { state: 'attached', timeout: 30000 });
    await carry('[data-ag-piece="name-sin"]', [760, 250]);
    await page.waitForSelector('[data-k2-place] [data-ag-piece="name-tan"]', { state: 'attached', timeout: 30000 });
    await carry('[data-ag-piece="name-tan"]', [906, 250]);
    await placeState((s) => s.names.hs === 'tan');
    // the fractions with letters: the cosine upside down first (told), then right
    await placeState((s) => s.frac?.cos, null, 30000);
    const slot = (k, at) => [900, { cos: 250, sin: 330, tan: 410, sinC: 490 }[k] + (at ? 22 : -24)];
    await carry('[data-ag-piece="side-AC"]', slot('cos', 0));
    await carry('[data-ag-piece="side-AB"]', slot('cos', 1));
    await placeState((s) => s.frac.cos[2] === 'no');
    await said(/plus de 1/, 'palissade: a cosine upside down is told: more than 1');
    await w.shot(page, '24-palissade-frac-wrong');
    await carry('[data-ag-piece="side-AB"]', slot('cos', 0));
    await carry('[data-ag-piece="side-AC"]', slot('cos', 1));
    await placeState((s) => s.frac.cos[2] === 'ok');
    for (const [k, [top, bottom]] of [
      ['sin', ['BC', 'AC']],
      ['tan', ['BC', 'AB']],
    ]) {
      await carry(`[data-ag-piece="side-${top}"]`, slot(k, 0));
      await carry(`[data-ag-piece="side-${bottom}"]`, slot(k, 1));
    }
    await placeState((s) => s.frac.sinC, null, 30000);
    await carry('[data-ag-piece="side-AB"]', slot('sinC', 0));
    await carry('[data-ag-piece="side-AC"]', slot('sinC', 1));
    await placeState((s) => s.frac?.sinC?.[2] === 'ok');
    await w.shot(page, '25-palissade-fractions');
    await reason('pa-dire1', true);
    await reason('pa-dire2', true);
    // PRÉVOIR: by eye, then a prop of HIS height — too tall, the board creaks; then the next one right
    await est('pa-est');
    await answer('pa-pred-0', 140);
    await said(/140 cm soulève/, 'palissade: a prediction missed is told by HIS prop');
    await wrongNotFollowedByRight('palissade, a prediction', '135');
    await placeState((s) => s.lift > 0, null, 10000);
    await w.shot(page, '26-palissade-prediction');
    await answer('pa-pred-1', 45);
    // the reverse: a place typed (too near, told), then the prop slid by the hand to 140 cm
    await answer('pa-reverse', 100);
    await said(/100 cm du pied/, 'palissade: a place too near is told by HIS prop');
    await wrongNotFollowedByRight('palissade, the reverse', '140');
    await placeState((s) => s.liveProp === 0, null, 20000);
    await w.shot(page, '27-palissade-reverse');
    await mouseDrag(await pt(X(100), 590), await pt(X(140), 590));
    await placeState((s) => s.liveProp === null && s.props.some((p) => p[0] === 140), null, 20000);
    await reason('pa-trap', true);
    await w.shot(page, '28-palissade-trap');
    await reason('pa-noe', true);
    await page.waitForSelector('[data-k2-place] [data-ag-piece="num-top"]', { state: 'attached', timeout: 30000 });
    await carry('[data-ag-piece="num-top"]', [860, 364]);
    await placeState((s) => s.noe?.[0] === 150, null, 10000);
    await copy('palissade', '29-palissade-copy');
    if (!NOVOICE) await noCut('palissade');
  }

  // ── « L’escalier »: the tarp on the side too many, the quotient it leaves ──
  if (from('escalier')) {
    if (FROM !== 'escalier') await ride('escalier');
    await until(() => window.__k2.scene() === 'escalier', null, 60000);
    await page.waitForSelector('[data-k2-place] [data-ag-piece="tarp"]', { state: 'attached', timeout: 60000 });
    await w.shot(page, '30-escalier');
    await noCover('escalier');
    await dark('escalier');
    await zeroSize('escalier');
    // the tarp on the known length first: told, then on the side too many
    await carry('[data-ag-piece="tarp"]', '[data-ag-side="AC"]');
    await placeState((s) => s.tarpState === 'no');
    await said(/seule longueur que tu connais/, 'escalier: the tarp on the known length is told');
    await w.shot(page, '31-escalier-wrong-tarp');
    for (const side of ['AB', 'AC', 'AB', 'BC', 'BC']) {
      await page.waitForSelector('[data-k2-place] [data-ag-piece="tarp"]', { state: 'attached', timeout: 60000 });
      await page.waitForTimeout(200);
      await carry('[data-ag-piece="tarp"]', `[data-ag-side="${side}"]`);
      await placeState((s, a) => s.tarp === a && s.tarpState === 'ok', side, 10000);
    }
    await w.shot(page, '32-escalier-top');
    await reason('es-dire1', true);
    await reason('es-dire2', true);
    // PRÉVOIR: the tangent where the cosine serves (told by HIS equality), then the cosine
    await btn('es-pred-0-tan');
    await placeState((s) => s.tarpState === 'no', null, 10000);
    await said(/connue|cherchée/, 'escalier: a quotient missed is told by HIS equality');
    await w.shot(page, '33-escalier-prediction');
    await btn('es-pred-1-cos');
    await placeState((s) => s.tarpState === 'ok', null, 10000);
    // the reverse: the tape measure on the handrail first (told), then on the run
    await page.waitForSelector('[data-k2-place] [data-ag-piece="meter"]', { state: 'attached', timeout: 60000 });
    await carry('[data-ag-piece="meter"]', '[data-ag-side="AC"]');
    await said(/hypoténuse/, 'escalier: the tape measure on the handrail is told: the tangent has no hypotenuse');
    await carry('[data-ag-piece="meter"]', '[data-ag-side="AB"]');
    await placeState((s) => s.meter === 'AB', null, 10000);
    await w.shot(page, '34-escalier-reverse');
    await reason('es-trap', true);
    await w.shot(page, '35-escalier-trap');
    await reason('es-noe', true);
    await page.waitForSelector('[data-k2-place] [data-ag-piece="tarp"]', { state: 'attached', timeout: 60000 });
    await carry('[data-ag-piece="tarp"]', '[data-ag-side="AB"]');
    await placeState((s) => s.tarp === 'AB' && s.tarpState === 'ok', null, 10000);
    await copy('escalier', '36-escalier-copy');
    if (!NOVOICE) await noCut('escalier');
  }

  // ── « La passerelle »: the phone, the saw, the pieces laid on the figure; the run ──
  if (from('passerelle')) {
    if (FROM !== 'passerelle') await ride('passerelle');
    await until(() => window.__k2.scene() === 'passerelle', null, 60000);
    await placeState((s) => s.tagLive, null, 60000);
    await w.shot(page, '40-passerelle');
    await noCover('passerelle');
    await dark('passerelle');
    await zeroSize('passerelle');
    // a key tapped before the length: told
    await clickNode('[data-ag-key="sin"]');
    await said(/longueur connue/, 'passerelle: a key before the length is told');
    /** The length's tag carried onto the phone, then its keys tapped with the mouse. */
    const phone = async (op, fn) => {
      await placeState((s) => s.tagLive, null, 60000);
      await carry('[data-ag-piece="len"]', '.ag-phone__screen');
      await placeState((s) => s.phone.len !== null, null, 10000);
      await clickNode(`[data-ag-key="${op}"]`);
      await clickNode(`[data-ag-key="${fn}"]`);
      await placeState((s, a) => s.phone.op === a[0] && s.phone.fn === a[1], [op, fn], 10000);
    };
    await phone('×', 'sin');
    // the saw's stop slid with the mouse: the field follows the hand
    await page.waitForSelector('[data-k2-input="ps-hurdle"]', { timeout: 30000 });
    await mouseDrag(await centre('[data-ag-handle="stop"]'), await pt(60 + 2.2 * 60, 560));
    const typed = await page.locator('[data-k2-input="ps-hurdle"]').inputValue();
    w.check(/^\d/.test(typed) && typed !== '', `passerelle: the stop slid by the hand writes its length (${typed})`);
    await w.shot(page, '41-passerelle-phone');
    await wrongThenRight('ps-hurdle', '50', '54,7', 'passerelle, the hurdle', '54,7');
    await placeState((s) => s.his === 54.7 || s.task === 'left', null, 20000);
    // the left ramp: a length rounded down (the loupe), then the right one
    await phone('÷', 'sin');
    await answer('ps-left', '184,2');
    await said(/184,2/, 'passerelle: a length rounded down is told by HIS piece');
    await wrongNotFollowedByRight('passerelle, the left ramp', '184,3');
    await page.waitForTimeout(800);
    await w.shot(page, '42-passerelle-loupe');
    await answer('ps-left', '184,3');
    await placeState((s) => s.left === 19, null, 20000);
    // the right ramp: multiplied first (told), then divided
    await phone('÷', 'tan');
    await answer('ps-right', '25,5');
    await said(/25,5/, 'passerelle: a ramp multiplied is told by HIS piece');
    await wrongNotFollowedByRight('passerelle, the right ramp', '141,4');
    await page.waitForTimeout(700);
    await w.shot(page, '43-passerelle-right-wrong');
    await answer('ps-right', '141,4');
    // the run: « Courir » held with the mouse, the hurdles jumped with the space bar
    await placeState((s) => s.view === 'run', null, 30000);
    await page.waitForSelector('[data-k2-btn="ps-run"]', { timeout: 30000 });
    await page.waitForTimeout(500);
    await w.shot(page, '44-passerelle-run');
    const runB = await page.locator('[data-k2-btn="ps-run"]').boundingBox();
    await page.mouse.move(runB.x + runB.width / 2, runB.y + runB.height / 2);
    await page.mouse.down();
    let jumps = 0;
    let stops = 0;
    for (let t = 0; t < 400; t += 1) {
      const s = await page.evaluate(() => document.querySelector('[data-k2-place]').agState());
      if (!s.run || s.run.done) break;
      if (s.run.stopped) {
        stops += 1;
        await page.keyboard.press('Space');
        jumps += 1;
        await page.waitForTimeout(500);
      } else if (s.run.x > 60 && s.run.passed === 0 && jumps === 0 && t > 60) {
        await page.keyboard.press('Space');
        jumps += 1;
      }
      await page.waitForTimeout(60);
    }
    await page.mouse.up();
    await placeState((s) => s.run === null || s.run.done, null, 30000);
    w.check(jumps >= 2, `passerelle: the run held with the mouse, the hurdles jumped (${jumps} jumps, ${stops} stops)`);
    // the table's legs: divided first (told), then multiplied
    await phone('÷', 'cos');
    await answer('ps-table', '209,1');
    await said(/209,1/, 'passerelle: the table divided is told by HIS piece');
    await answer('ps-table', '191,3');
    await reason('ps-dire1', true);
    await reason('ps-dire2', true);
    // PRÉVOIR: by eye, then a piece of HIS length — too long, the world cuts its own beside; then the next one right
    await est('ps-est');
    await phone('÷', 'sin');
    await answer('ps-pred-0', '200');
    await said(/200/, 'passerelle: a prediction missed is told by HIS piece');
    await wrongNotFollowedByRight('passerelle, a prediction', '217,7');
    await placeState((s) => s.world !== null, null, 10000);
    await w.shot(page, '45-passerelle-prediction');
    await phone('÷', 'sin');
    await answer('ps-pred-1', '173,9');
    // the reverse: the trestle's legs
    await phone('×', 'sin');
    await answer('ps-reverse', '68,4');
    await reason('ps-trap', true);
    await w.shot(page, '46-passerelle-trap');
    await reason('ps-noe', true);
    await phone('÷', 'cos');
    await answer('ps-noeCut', '129,4');
    await copy('passerelle', '47-passerelle-copy');
    if (!NOVOICE) await noCut('passerelle');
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
        /132/.test(await page.locator('[data-k2-end-pair]').innerText()),
        'the end: what he proved is written under it (about 132 cm)',
      );
    }
    await w.shot(page, '62-end');
    const keys = !FROM || FROM === 'atelier' ? await page.locator('[data-k2-end-key]').count() : 0;
    // the fiche's benches: each window's own objects — the wedge, the palissade, the stairs, the ramp — moved by hand,
    // pressed and typed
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
    /** A grip pulled with the mouse onto another node of the bench. */
    const pullTo = async (sel, to) => {
      const b = await page.locator(sel).first().boundingBox();
      const t = await page.locator(to).first().boundingBox();
      await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2);
      await page.mouse.down();
      await page.mouse.move(t.x + t.width / 2, t.y + t.height / 2, { steps: 10 });
      await page.mouse.up();
    };
    const press =
      (...ids) =>
      async () => {
        for (const id of ids) {
          const at = await page.evaluate((id) => {
            const n = document.querySelector(`[data-kb-scene] [data-press="${id}"]`);
            if (n.tagName !== 'line') return null;
            const p = n.ownerSVGElement.createSVGPoint();
            const g = (a) => Number(n.getAttribute(a));
            p.x = g('x1') + 0.3 * (g('x2') - g('x1'));
            p.y = g('y1') + 0.3 * (g('y2') - g('y1'));
            const q = p.matrixTransform(n.getScreenCTM());
            return [q.x, q.y];
          }, id);
          if (at) await page.mouse.click(at[0], at[1]);
          else await page.locator(`[data-kb-scene] [data-press="${id}"]`).first().click();
        }
      };
    const type = (hook, n) => async () => {
      await page.fill(`[${hook}]`, n);
      await page.press(`[${hook}]`, 'Enter');
    };
    const BENCHES = [
      [
        'cotes',
        [
          ['AB typed', type('data-ag-lab-ab', '100')],
          ['the angle’s arc pulled to C', () => pullTo('[data-drag="arc"]', '[data-kb-scene] [data-press="at:C"]')],
          ['the angle at A pressed', press('at:A')],
          ['the angle at C pressed', press('at:C')],
        ],
      ],
      [
        'rapports',
        [
          ['the board’s top pulled', () => pull('[data-drag="top"]', 0, -40)],
          ['the prop slid', () => pull('[data-drag="prop"]', 40, 0)],
          ['a height of 115,5 typed (sin = 0,5)', type('data-ag-lab-h', '115,5')],
        ],
      ],
      [
        'choisir',
        [
          ['the known side tapped (swapped)', press('side:AC')],
          ['another side tapped', press('side:AB')],
          ['the angle at the top pressed', press('at:C')],
        ],
      ],
      [
        'longueur',
        [
          ['the hypotenuse tapped (swapped)', press('side:hyp')],
          ['an angle of 30 typed', type('data-ag-lab-angle', '30')],
        ],
      ],
    ];
    for (let k = 0; k < keys; k += 1) {
      const [kind, moves] = BENCHES[k];
      // the first window from its key on the end card, the others from the fiche's tabs
      if (k === 0) await page.locator('[data-k2-end-key]').nth(k).click();
      else await page.click(`[data-k2-tab="${kind}"]`);
      await page
        .waitForSelector(
          `[data-ag-lab="${kind}"] [data-kb-scene] [data-drag], [data-ag-lab="${kind}"] [data-kb-scene] [data-press]`,
          { state: 'attached', timeout: 15000 },
        )
        .catch(async (err) => {
          await w.shot(page, `63-fiche-lab-${kind}-missing`);
          const seen = await page.evaluate(() => ({
            labs: [...document.querySelectorAll('[data-ag-lab]')].map((n) => n.getAttribute('data-ag-lab')),
            tabs: [...document.querySelectorAll('[data-k2-tab]')].map(
              (n) => `${n.getAttribute('data-k2-tab')}:${n.className}`,
            ),
          }));
          throw new Error(`${err.message} — ${JSON.stringify(seen)}`);
        });
      w.check(
        (await page.locator('.kb__quest.is-won').count()) === 0,
        `fiche bench ${kind}: its challenge is not won at its opening`,
      );
      let was = await benchText();
      for (const [what, move] of moves) {
        await move();
        await page.waitForTimeout(150);
        const now = await benchText();
        w.check(
          now !== was && (await page.locator('[data-ag-lab] [data-kb-formula] .katex').count()) >= 1,
          `fiche bench ${kind}: ${what} changes what it says`,
        );
        was = now;
      }
      w.check(
        (await page.locator('.kb__quest.is-won').count()) >= 1,
        `fiche bench ${kind}: a challenge is won by his hand`,
      );
      await w.shot(page, `63-fiche-lab-${kind}`);
    }
    if (keys) {
      await page.keyboard.press('Escape');
      await page.waitForTimeout(300);
    }
    if (!FROM || FROM === 'atelier') w.check(keys === 4, `the end: the four windows open with their bench (${keys})`);
  }

  if (FROM !== 'teacher' && !NOVOICE) {
    const card = await page.evaluate(
      () => window.__agLong && { seen: window.__agLong.seen, long: [...window.__agLong.long] },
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
    const { page: tp } = await w.teacher({ uid: 9741, lessonId: LESSON, url: `${lessonUrl(CHAPTER, LESSON)}?monde=1` });
    await tp.waitForFunction(() => window.__k2?.scene(), null, { timeout: 30000 });
    for (const id of ['atelier', 'palissade', 'escalier', 'passerelle']) {
      await tp.locator('[data-k2-map]').click();
      await tp.waitForSelector(`[data-k2-map-stop="${id}"]`);
      const open = await tp.locator(`[data-k2-map-stop="${id}"]:not([disabled])`).count();
      if (id === 'atelier') await w.shot(tp, '70-teacher-map');
      w.check(open === 1, `teacher: the stop « ${id} » is open on his map from the start`);
      if (!open) {
        await tp.locator('[data-k2-map-close]').click();
        continue;
      }
      await tp.locator(`[data-k2-map-stop="${id}"]`).click();
      await tp.waitForFunction((id) => window.__k2.scene() === id, id, { timeout: 30000 });
      await tp.waitForSelector('[data-k2-place] [data-ag-layer="things"]', { state: 'attached', timeout: 30000 });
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
    await stop('atelier');
    await tp.waitForTimeout(250);
    await stop('escalier');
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
      heard.length > 0 && !heard.some((x) => /atelier|bande bleue|cale de bois/i.test(x)),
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
