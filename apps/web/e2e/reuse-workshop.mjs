// THE WALK OF « La recyclerie du quartier » (`reuse-workshop`, lesson `mettre-un-probleme-en-equation`): played on a
// running vite of this tree, the API doubled in the browser (lib/walk.mjs). Every screen is checked (nothing scrolls or
// is cut, no text under 12 px, no raw formula). The rules of GAME_WORLD.md §0 every 2D lesson keeps: Zéro's card covers
// no control; no voice is cut; a wrong answer is never followed by the right one shown; the map as a teacher (every
// stop) and as a student (the stops reached); the lab opens and closes; the stage start, the check-up's parcel run and
// the ride (pure play) are kit2d's (Ligne Express's); the voice's words light up in the text shown for each line.
// EVERY GESTURE IS WALKED WITH THE REAL MOUSE AT LEAST ONCE (`mouseDrag`, page.mouse — never only a test handle;
// GAME_WORLD.md §0bis). Here: the letter x carried onto a piece (the établi first, refused), pieces carried onto a wall
// and pressed onto it, the sign « = » carried between the walls, the letter y refused; pieces of a support pressed off,
// a latte carried under a support, the cordeau drawn down (a share under one parpaing first), the cutter carried onto a
// bundle and pressed on the others; the racks' handle dragged (a wrong count first) and its count typed.
//   E2E_BASE=http://localhost:5173 node apps/web/e2e/reuse-workshop.mjs <outDir>   [RW_FROM=<place>] [RW_NOVOICE=1]
import { createWalk, lessonUrl } from './lib/walk.mjs';

const LESSON = 'mettre-un-probleme-en-equation';
const CHAPTER = 'nombres_calculs';
const w = createWalk('reuse-workshop');

await w.run(async () => {
  const { page } = await w.student({ uid: 9610, lessonId: LESSON, url: `${lessonUrl(CHAPTER, LESSON)}?monde=1` });
  const until = (fn, arg, timeout = 30000) => page.waitForFunction(fn, arg, { timeout });
  const sayText = () => page.locator('[data-k2-say-text]').innerText();
  // every text Zéro's card shows during the whole walk is measured when it arrives: four lines at most
  const watchCard = () =>
    page.evaluate(() => {
      if (window.__rwLong) return;
      window.__rwLong = { seen: 0, long: new Set() };
      const measure = () => {
        const t = document.querySelector('[data-k2-say-text]');
        if (!t?.offsetParent || !t.textContent.trim()) return;
        // (the opening question is read from its own big card: the kit repeats it whole here, in every lesson)
        if (document.querySelector('[data-k2-card="hook"]')?.offsetParent) return;
        // (kit2d/feedback.js › runHint is the kit's own sentence, the same in every 2D lesson)
        if (t.textContent.startsWith('Les colis roulent avec toi')) return;
        const lines = Math.round(t.getBoundingClientRect().height / parseFloat(getComputedStyle(t).lineHeight));
        window.__rwLong.seen += 1;
        if (lines > 4) window.__rwLong.long.add(`${lines} lines « ${t.textContent.trim()} »`);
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

  const FROM = process.env.RW_FROM ?? '';
  const NOVOICE = Boolean(process.env.RW_NOVOICE);
  const ORDER = ['', 'allee', 'etagere', 'velos', 'rush', 'teacher'];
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
          const s = document.querySelector('[data-k2-place]')?.rwState?.();
          // eslint-disable-next-line no-new-func
          return s ? new Function('s', 'a', `return (${src})(s, a)`)(s, a) : false;
        },
        [String(fn), arg],
        { timeout },
      )
      .catch(async (err) => {
        const s = await page.evaluate(() => document.querySelector('[data-k2-place]')?.rwState?.() ?? null);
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
  const state = () => page.evaluate(() => document.querySelector('[data-k2-place]').rwState());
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
      return [...document.querySelectorAll('.k2-dock, .rw-q, .k2-q, .k2-copy, .rw-plate')]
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
      const z = document.querySelector('[data-k2-place] [data-rw-zero]')?.getBoundingClientRect().height ?? 0;
      const p = document.querySelector('[data-k2-place] [data-rw-person]')?.getBoundingClientRect().height ?? 0;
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
    if (to === 'allee') {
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
      // a word is clicked in ITS hole (the p-th pick): « est » and « n’est pas » come back in two holes of one copy
      let k = 0;
      let p = 0;
      for (const r of right) {
        if (/^-?[\d,.]+$/.test(r)) {
          await inputs.nth(k).fill(wrong && k === 0 ? String(Number(r.replace(',', '.')) + 1) : r);
          k += 1;
        } else {
          await page
            .locator('[data-k2-copy] .k2-pick')
            .nth(p)
            .locator(`[data-k2-word="${r.replace(/"/g, '\\"')}"]`)
            .click();
          p += 1;
        }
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
      await page.locator('[data-k2-labhost] [data-ll-close]').first().click();
      await until(() => !window.__k2.state().lab);
      w.check(true, 'the lab opens and closes');
    }
    await btn('start');
    await page.waitForSelector('[data-k2-card="hook"]', { timeout: 30000 });
    if (!NOVOICE) await textLights('the opening question');
    const hookText = await page.locator('[data-k2-card="hook"] svg').first().textContent();
    w.check(
      /16\s?ans/.test(hookText) && /3\s?ans/.test(hookText),
      'the opening question: Sami and Lou are drawn with their ages (16 and 3)',
    );
    await w.shot(page, '05-hook');
    await dark('the opening question');
    await btn('hook-cinq');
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
    await ride('allee');
  } else if (FROM !== 'teacher') await page.evaluate((id) => window.__k2.jump(id), FROM);
  // ── the pieces of this world, by their own handles (gameworld/reuseWorkshop/field.js and places/*.js) ──
  /** A press on a piece of the place, with the real mouse, at its centre. */
  const tap = async (id) => {
    const p = page.locator(`[data-k2-place] [data-rw-piece="${id}"]`).first();
    await p.waitFor({ state: 'attached', timeout: 20000 });
    const b = await p.boundingBox();
    await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2);
    await page.waitForTimeout(120);
  };
  /** A piece of the place carried (real mouse) onto a point of the scene. */
  const carryTo = async (id, to) => {
    const p = page.locator(`[data-k2-place] [data-rw-piece="${id}"]`).first();
    const b = await p.boundingBox();
    await mouseDrag([b.x + b.width / 2, b.y + b.height / 2], await pt(...to));
    await page.waitForTimeout(200);
  };
  /** An expression □x + □ typed in its two fields, then its « Valider ✓ ». */
  const expr = async (id, a, b) => {
    const fa = page.locator(`[data-k2-input="${id}-a"]:not([disabled])`).first();
    await fa.waitFor({ timeout: 90000 });
    await fa.fill(String(a));
    await page.locator(`[data-k2-input="${id}-b"]`).first().fill(String(b));
    await btn(`${id}-ok`);
  };
  const DISP = { ray: [170, 563], eta: [340, 563], cai: [430, 563], tab: [540, 563], cpt: [310, 643], pre: [230, 643] };
  const BAND = { n: [400, 230], s: [400, 360] };

  // ── « La grande allée »: a letter on what nobody knows, rows laid end to end, the equation ──
  if (from('allee')) {
    await until(() => window.__k2.scene() === 'allee', null, 60000);
    await placeState((s) => s.mode === 'tag', null, 60000);
    await page.waitForTimeout(300);
    await w.shot(page, '11-allee');
    await noCover('allee');
    await dark('allee');
    await zeroSize('allee');
    // the tag x carried onto the établi: refused, told by HIS piece; then onto the rayonnage
    await drag([690, 562], DISP.eta);
    await said(/établi/, 'allee: the letter on the établi is told by what the établi is');
    await drag([690, 562], DISP.ray);
    await placeState((s) => s.tagged && s.beat === 'north' && s.mode === 'lay', null, 60000);
    // the north wall: two rayonnages only first, the plan told by HIS row
    await drag(DISP.ray, BAND.n);
    await tap('d:ray');
    await btn('al-north-done');
    await said(/deux|2/, 'allee: a row that misses a piece is told by what HIS row holds');
    await tap('d:ray');
    await drag(DISP.eta, BAND.n);
    await placeState((s) => s.n.join() === 'ray,ray,ray,eta', null, 10000);
    await w.shot(page, '12-allee-north');
    await btn('al-north-done');
    await expr('al-reduce', 5, 0);
    await said(/./, 'allee: 5x for 3x + 2 is told');
    await wrongNotFollowedByRight('allee, the reduced writing', '3x + 2');
    await expr('al-reduce', 3, 2);
    // the south wall, then the sign « = » dragged between the walls
    await placeState((s) => s.beat === 'south' && s.mode === 'lay', null, 60000);
    await tap('d:ray');
    await tap('d:cpt');
    await btn('al-south-done');
    await placeState((s) => s.mode === 'eq', null, 60000);
    await drag([770, 562], [480, 308]);
    await placeState((s) => s.eq && s.lines.includes('3x + 2 = x + 12'), null, 20000);
    await w.shot(page, '13-allee-equation');
    // three times the motif: one caisse only first (the parentheses), then the whole motif
    await placeState((s) => s.beat === 'motif' && s.mode === 'lay', null, 60000);
    for (const k of ['ray', 'cai', 'ray', 'ray']) await tap(`d:${k}`);
    await btn('al-motif-done');
    await said(/./, 'allee: three rayonnages and one caisse for the motif is told');
    for (const k of ['cai', 'cai']) await tap(`d:${k}`);
    await btn('al-motif-done');
    await reason('al-write', true);
    await expr('al-reduce3', 3, 3);
    await reason('al-dire1', true);
    await reason('al-dire2', true);
    // PRÉVOIR: an estimate, a wrong length (the world lays it, another wall comes), then a right one
    await btn('al-est-longer');
    await expr('al-pred-0', 5, 0);
    await wrongNotFollowedByRight('allee, a prediction', '4x + 1');
    await page.waitForTimeout(1500);
    await w.shot(page, '14-allee-prediction');
    await expr('al-pred-1', 2, 4);
    // VARIER: 2(x + 3) in two orders
    await placeState((s) => s.beat === 'reverse' && s.mode === 'lay', null, 60000);
    for (const k of ['ray', 'tab', 'ray', 'tab']) await tap(`d:${k}`);
    await btn('al-rev-s');
    await placeState((s) => s.beat === 'reverse2' && s.mode === 'lay', null, 60000);
    for (const k of ['ray', 'ray', 'tab', 'tab']) await tap(`d:${k}`);
    await btn('al-rev-n');
    // the trap: the letter y refused, the présentoir matched by x + 3
    await placeState((s) => s.beat === 'trap' && s.mode === 'trap', null, 60000);
    await drag([690, 642], DISP.pre);
    await said(/./, 'allee: a second letter for the présentoir is refused');
    await w.shot(page, '15-allee-trap');
    for (const k of ['ray', 'tab']) await tap(`d:${k}`);
    await btn('al-trap-done');
    await reason('al-enzo', true);
    await copy('allee', '16-allee-copy');
    if (!NOVOICE) await noCut('allee');
  }

  /** The index of the last piece `p` on a support, from the place's state. */
  const lastOf = async (side, p) => (await state())[side].lastIndexOf(p);
  const takeLast = async (side, p) => tap(`${side}:${await lastOf(side, p)}`);
  /** The cordeau drawn down across both supports, then the parts typed. */
  const cordeau = async (k) => {
    await placeState((s) => s.cord && s.split === null, null, 20000);
    await drag([40, 140], [40, 640]);
    const f = page.locator('[data-k2-input^="et-parts-"]:not([disabled])').first();
    await f.waitFor({ timeout: 20000 });
    await f.fill(String(k));
    const id = await f.getAttribute('data-k2-input');
    await btn(`${id}-ok`);
  };

  // ── « L’étagère en parpaings »: the same off both supports, the cordeau, the bundles ──
  if (from('etagere')) {
    if (FROM !== 'etagere') await ride('etagere');
    await until(() => window.__k2.scene() === 'etagere', null, 60000);
    await placeState((s) => s.mode === 'off' && s.beat === 'first', null, 60000);
    await w.shot(page, '21-etagere');
    await noCover('etagere');
    await dark('etagere');
    await zeroSize('etagere');
    // a parpaing off the left, a latte off the right: one side only each — told
    await tap('l:2');
    await placeState((s) => !s.level, null, 5000);
    await tap('r:5');
    await said(/./, 'etagere: a parpaing against a latte is told');
    await w.shot(page, '22-etagere-tilt');
    // a latte slid UNDER the right support by the real mouse, then the parpaing off: level
    await carryTo('stock:L', [660, 600]);
    await tap('r:1');
    await placeState((s) => s.level && s.hl === 50, null, 10000);
    await takeLast('l', 'L');
    await takeLast('r', 'L');
    await placeState((s) => s.level && s.hl === 40, null, 10000);
    // the cordeau in 4: a share under one parpaing; then in 2
    await cordeau(4);
    await placeState((s) => s.split === 4, null, 5000);
    await w.shot(page, '23-etagere-cordeau');
    await placeState((s) => s.split === null && s.cord, null, 30000);
    await cordeau(2);
    // the caniveau: a latte under each support
    await placeState((s) => s.beat === 'drain' && s.mode === 'off', null, 60000);
    await carryTo('stock:L', [300, 600]);
    await carryTo('stock:L', [660, 600]);
    await placeState((s) => s.level && s.cord, null, 20000);
    for (let i = 0; i < 2; i += 1) {
      await takeLast('l', 'P');
      await takeLast('r', 'P');
    }
    await placeState((s) => s.level && s.hl === 40, null, 10000);
    await cordeau(2);
    await reason('et-dire1', true);
    await reason('et-dire2', true);
    // PRÉVOIR: a wrong height (his bricks built, the world solves), then a right one
    await btn('et-est-more');
    await answer('et-pred-0', 20);
    await wrongNotFollowedByRight('etagere, a prediction', '15');
    await page.waitForTimeout(2500);
    await w.shot(page, '24-etagere-prediction');
    await answer('et-pred-1', 25);
    // the bundles: the cutter carried onto one (real mouse), the others clicked
    await placeState((s) => s.beat === 'bundles' && s.mode === 'off', null, 60000);
    await carryTo('cutter', [300, 580]);
    while ((await state()).l.includes('K')) await tap(`l:${(await state()).l.indexOf('K')}`);
    await placeState((s) => s.cord, null, 20000);
    await w.shot(page, '25-etagere-bundles');
    await takeLast('l', 'P');
    await takeLast('r', 'P');
    while ((await state()).hl > 40) {
      await takeLast('l', 'L');
      await takeLast('r', 'L');
    }
    await placeState((s) => s.level && s.hl === 40, null, 10000);
    await cordeau(2);
    // VARIER: two bricks off each side
    await placeState((s) => s.beat === 'reverse' && s.mode === 'off', null, 60000);
    for (let i = 0; i < 2; i += 1) {
      await takeLast('l', 'B');
      await takeLast('r', 'B');
    }
    // the trap: every parpaing off, 10 = 30
    await placeState((s) => s.beat === 'trap' && s.mode === 'off', null, 60000);
    for (let i = 0; i < 3; i += 1) {
      await tap('l:0');
      await tap('r:0');
    }
    await page.waitForSelector('[data-k2-reasons="et-trap"]', { timeout: 60000 });
    await w.shot(page, '26-etagere-trap');
    await reason('et-trap', true);
    await reason('et-enzo', true);
    await copy('etagere', '27-etagere-copy');
    if (!NOVOICE) await noCut('etagere');
  }

  /** The racks' handle dragged (real mouse) to n rows. */
  const rows = async (n) => {
    const k = page.locator('[data-k2-place] [data-rw-handle="rows"]').first();
    const b = await k.boundingBox();
    await mouseDrag([b.x + b.width / 2, b.y + b.height / 2], await pt(480, 140 + (n - 1) * 60));
    await page.waitForTimeout(300);
  };

  // ── « Le mur à vélos »: a count tested in both members, the answer to the question ──
  if (from('velos')) {
    if (FROM !== 'velos') await ride('velos');
    await until(() => window.__k2.scene() === 'velos', null, 60000);
    await placeState((s) => s.mode === 'rows', null, 60000);
    await w.shot(page, '31-velos');
    await noCover('velos');
    await dark('velos');
    await zeroSize('velos');
    // Nora's 5 rows: 4 first by the handle (told), then 5 typed
    await rows(4);
    await said(/5 rangées/, 'velos: a wrong count of rows is told');
    await answer('ve-rows-1', 5);
    await wrongThenRight('ve-m1', 30, 35, 'velos, the first member', '35');
    await wrongThenRight('ve-m2', 40, 33, 'velos, the second member', '33');
    await placeState((s) => s.filled && s.totals.join() === '35,33', null, 20000);
    await w.shot(page, '32-velos-five');
    // Sami's 6, by the handle
    await placeState((s) => s.mode === 'rows', null, 60000);
    await rows(6);
    await placeState((s) => s.filled && s.totals.join() === '41,41', null, 20000);
    await w.shot(page, '33-velos-six');
    await wrongThenRight('ve-answer', 6, 41, 'velos, the answer', '41');
    await reason('ve-unit', true);
    await reason('ve-dire1', true);
    await reason('ve-dire2', true);
    // PRÉVOIR: « juste » for Enzo's 6 (it is not), the members typed; then Nora's 8
    await btn('ve-est-0-yes');
    await answer('ve-pm1-0', 27);
    await answer('ve-pm2-0', 28);
    await page.waitForTimeout(2500);
    await w.shot(page, '34-velos-prediction');
    await btn('ve-est-1-yes');
    await answer('ve-pm1-1', 31);
    await answer('ve-pm2-1', 31);
    // VARIER: one rack, 47 bikes 9 a row: 4 rows typed first, then 5 by the handle
    await placeState((s) => s.beat === 'reverse' && s.mode === 'rows', null, 60000);
    await answer('ve-rows-3', 4);
    await said(/2 vélos par terre/, 'velos: a wrong count of rows in the reverse is told');
    await rows(5);
    await placeState((s) => s.beat !== 'reverse', null, 30000);
    // the trap: 3,5 rows
    await wrongThenRight('ve-trap', 3, '3,5', 'velos, the trap', '3,5');
    await page.waitForSelector('[data-k2-reasons="ve-trap-pick"]', { timeout: 60000 });
    await w.shot(page, '35-velos-trap');
    await reason('ve-trap-pick', true);
    await reason('ve-enzo', true);
    await copy('velos', '36-velos-copy');
    if (!NOVOICE) await noCut('velos');
  }

  if (from('rush')) {
    if (FROM !== 'rush') await ride('rush');
    await btn('rush-start');
    await parcelRun('the last round', '[data-k2-reasons="rush-sort-0"]');
    await w.shot(page, '60-rush-sort');
    for (let k = 0; k < 4; k += 1) await reason(`rush-sort-${k}`);
    await page.waitForSelector('[data-k2-copy]', { timeout: 120000 });
    await w.shot(page, '60b-rush-problem');
    await noCover('the last round, the problem');
    await copy('the last round', '61-rush-copy', 0);
    await until(() => window.__k2.scene() === 'end', null, 60000);
    if (!FROM) {
      w.check(await page.locator('[data-k2-end-pair]').count(), 'the end: the opening answer beside the proved one');
      w.check(
        /10/.test(await page.locator('[data-k2-end-pair]').innerText()),
        'the end: what he proved is written under it (in 10 years)',
      );
    }
    await w.shot(page, '62-end');
    const keys = !FROM || FROM === 'allee' ? await page.locator('[data-k2-end-key]').count() : 0;
    // the fiche's benches (owner, 2026-12-11): each window's own objects — the lot and its separators, the piles of
    // labels, the lot in rows, the spreadsheet's reading bar — moved by hand and typed
    const benchText = () =>
      page.evaluate(() =>
        ['[data-kb-formula]', '[data-kb-scene]', '[data-kb-say]']
          .map((q) => document.querySelector(q).textContent)
          .join(),
      );
    const pull = async (sel, dy) => {
      const b = await page.locator(sel).first().boundingBox();
      const [x, y] = [b.x + b.width / 2, b.y + b.height / 2];
      await page.mouse.move(x, y);
      await page.mouse.down();
      await page.mouse.move(x, y + dy, { steps: 8 });
      await page.mouse.up();
    };
    // a pull of `units` of the scene's own drawing (its viewBox), whatever the scale it is shown at
    const pullUnits = async (sel, units) => {
      const k = await page.evaluate(() => {
        const svg = document.querySelector('[data-kb-scene]'); // the scene is the svg itself
        // « meet »: the drawing takes the smaller of the two ratios, the box may be wider or taller than it
        const r = svg.getBoundingClientRect();
        const vb = svg.viewBox.baseVal;
        return Math.min(r.width / vb.width, r.height / vb.height);
      });
      await pull(sel, units * k);
    };
    const press =
      (...ids) =>
      async () => {
        for (const id of ids) await page.locator(`[data-kb-scene] [data-press="${id}"]`).first().click();
      };
    const type = (n) => async () => {
      await page.fill('[data-rw-lab-x]', n);
      await page.press('[data-rw-lab-x]', 'Enter');
    };
    const typeIn = (id, n) => async () => {
      await page.fill(`[data-k2-bench] [data-kb-in="${id}"]`, String(n));
      await page.press(`[data-k2-bench] [data-kb-in="${id}"]`, 'Enter');
    };
    const typeAll = (pairs) => async () => {
      for (const [id, n] of pairs) await typeIn(id, n)();
    };
    const BENCHES = [
      [
        'allee',
        [
          ['a rayonnage laid on the south wall', press('put:ray')],
          ['both walls emptied', press('clear')],
          [
            '2(x + 3) laid in two orders',
            press(
              'wall:n',
              'put:ray',
              'put:tab',
              'put:ray',
              'put:tab',
              'wall:s',
              'put:ray',
              'put:ray',
              'put:tab',
              'put:tab',
            ),
          ],
          ['typing x = 4', type('4')],
        ],
      ],
      [
        'etagere',
        [
          ['one support only: the shelf tilts', press('one:lx')],
          ['put back', press('again')],
          [
            'typing 5x + 15 = 2x + 60',
            typeAll([
              ['a', 5],
              ['b', 15],
              ['c', 2],
              ['d', 60],
            ]),
          ],
          ['the parpaings of the smaller side off both', press('xs')],
          ['a gesture of 15 cm', typeIn('t', 15)],
          ['15 cm off both', press('cm')],
          ['shared in 3', press('share')],
        ],
      ],
      [
        'velos',
        [
          ['the handle pulled one row down', () => pullUnits('[data-drag="rows"]', 36)],
          ['the answer to Yanis', press('say:total')],
          [
            'typing 3n + 7 = 5n - 9, 8 rows',
            typeAll([
              ['a', 3],
              ['b', 7],
              ['c', 5],
              ['d', -9],
              ['n', 8],
            ]),
          ],
        ],
      ],
    ];
    for (let k = 0; k < keys; k += 1) {
      const [kind, moves] = BENCHES[k];
      await page.locator('[data-k2-end-key]').nth(k).click();
      await page.waitForSelector(
        `[data-rw-lab="${kind}"] [data-kb-scene] [data-drag], [data-rw-lab="${kind}"] [data-kb-scene] [data-press]`,
        {
          timeout: 15000,
        },
      );
      let was = await benchText();
      for (const [what, move] of moves) {
        await move();
        await page.waitForTimeout(150);
        const now = await benchText();
        w.check(
          now !== was && (await page.locator('[data-rw-lab] [data-kb-formula] .katex').count()) >= 1,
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
    if (!FROM || FROM === 'allee') w.check(keys === 3, `the end: the three windows open with their bench (${keys})`);
  }

  if (FROM !== 'teacher' && !NOVOICE) {
    const card = await page.evaluate(
      () => window.__rwLong && { seen: window.__rwLong.seen, long: [...window.__rwLong.long] },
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
    for (const id of ['allee', 'etagere', 'velos']) {
      await tp.locator('[data-k2-map]').click();
      await tp.waitForSelector(`[data-k2-map-stop="${id}"]`);
      const open = await tp.locator(`[data-k2-map-stop="${id}"]:not([disabled])`).count();
      if (id === 'allee') await w.shot(tp, '70-teacher-map');
      w.check(open === 1, `teacher: the stop « ${id} » is open on his map from the start`);
      if (!open) {
        await tp.locator('[data-k2-map-close]').click();
        continue;
      }
      await tp.locator(`[data-k2-map-stop="${id}"]`).click();
      await tp.waitForFunction((id) => window.__k2.scene() === id, id, { timeout: 30000 });
      await tp.waitForSelector('[data-k2-place] [data-rw-layer="things"]', { state: 'attached', timeout: 30000 });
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
    await stop('allee');
    await tp.waitForTimeout(250);
    await stop('velos');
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
      heard.length > 0 && !heard.some((x) => /rayonnage|allée/i.test(x)),
      `a place left by the map says nothing more (${heard.length} sentences heard in the next one)`,
    );
  }

  // a lesson has ONE world (founder, 2026-12-10): the word of a former world opens NO world — the lesson's home
  {
    await page.goto(`${lessonUrl(CHAPTER, LESSON)}?monde=archipel`, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(4000);
    const there = await page.evaluate(() => ({
      world: Boolean(window.__k2) || Boolean(document.querySelector('[data-gameworld]')),
      body: document.body.innerText.length,
    }));
    w.check(!there.world && there.body > 0, '?monde=archipel opens no former world: the lesson’s home');
    if (process.argv[2]) await page.screenshot({ path: `${process.argv[2]}/90-no-former-world.png` });
  }
});
