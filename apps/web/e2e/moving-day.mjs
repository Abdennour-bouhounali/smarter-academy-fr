// THE WALK OF « Le jour du déménagement » (`moving-day`, lesson `demontrer-en-geometrie`): played on a running vite of
// this tree, the API doubled in the browser (lib/walk.mjs). Every screen is checked (nothing scrolls or is cut, no text
// under 12 px, no raw formula). The rules of GAME_WORLD.md §0 every 2D lesson keeps: Zéro's card covers no control; no
// voice is cut; a wrong answer is never followed by the right one shown; the map as a teacher (every stop) and as a
// student (the stops reached); the stage start, the check-up's parcel run and the ride (pure play) are kit2d's (Ligne
// Express's); the voice's words light up in the text shown for each line.
// EVERY GESTURE IS WALKED WITH THE REAL MOUSE AT LEAST ONCE (`mouseDrag`, page.mouse — GAME_WORLD.md §0bis). Here: the
// desk's plateau turned by its grip; the furniture's labels tapped; a property card carried onto the slot (a card that
// lacks a socket first, told); the bathroom shelf's corners (a wrong one first); the block carried onto the chalk cross;
// the strips carried into Lucien's fiche (a rule in « On sait que » first, Thalès before its parallels next, told); row
// 1's « Donc » carried down into row 2; the van wall's right angles; the attic's « ? » and its lengths tapped; the
// hatch turned by its grip; the pole carried to the hinge; every bench of the fiche pulled, pressed and typed.
//   E2E_BASE=http://localhost:5173 node apps/web/e2e/moving-day.mjs <outDir>   [MV_FROM=<place>] [MV_NOVOICE=1]
import { createWalk, lessonUrl } from './lib/walk.mjs';

const LESSON = 'demontrer-en-geometrie';
const CHAPTER = 'espace_geometrie';
const w = createWalk('moving-day');

await w.run(async () => {
  const { page } = await w.student({ uid: 9864, lessonId: LESSON, url: `${lessonUrl(CHAPTER, LESSON)}?monde=1` });
  const until = (fn, arg, timeout = 30000) => page.waitForFunction(fn, arg, { timeout });
  const sayText = () => page.locator('[data-k2-say-text]').innerText();
  // every text Zéro's card shows during the whole walk is measured when it arrives: four lines at most
  const watchCard = () =>
    page.evaluate(() => {
      if (window.__mvLong) return;
      window.__mvLong = { seen: 0, long: new Set() };
      const measure = () => {
        const t = document.querySelector('[data-k2-say-text]');
        if (!t?.offsetParent || !t.textContent.trim()) return;
        // (the opening question is read from its own big card: the kit repeats it whole here, in every lesson)
        if (document.querySelector('[data-k2-card="hook"]')?.offsetParent) return;
        // (kit2d/feedback.js › runHint is the kit's own sentence, the same in every 2D lesson)
        if (t.textContent.startsWith('Les colis roulent avec toi')) return;
        const lines = Math.round(t.getBoundingClientRect().height / parseFloat(getComputedStyle(t).lineHeight));
        window.__mvLong.seen += 1;
        if (lines > 4) window.__mvLong.long.add(`${lines} lines « ${t.textContent.trim()} »`);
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

  const FROM = process.env.MV_FROM ?? '';
  const NOVOICE = Boolean(process.env.MV_NOVOICE);
  const ORDER = ['', 'magasin', 'rampe', 'combles', 'rush', 'teacher'];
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
          const s = document.querySelector('[data-k2-place]')?.mvState?.();
          // eslint-disable-next-line no-new-func
          return s ? new Function('s', 'a', `return (${src})(s, a)`)(s, a) : false;
        },
        [String(fn), arg],
        { timeout },
      )
      .catch(async (err) => {
        const s = await page.evaluate(() => document.querySelector('[data-k2-place]')?.mvState?.() ?? null);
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
      return [...document.querySelectorAll('.k2-dock, .mv-q, .k2-q, .k2-copy, .mv-plate')]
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
      const z = document.querySelector('[data-k2-place] [data-mv-zero]')?.getBoundingClientRect().height ?? 0;
      const p = document.querySelector('[data-k2-place] [data-mv-person]')?.getBoundingClientRect().height ?? 0;
      return [z, p];
    });
    w.check(
      r[0] > 0 && r[1] > 0 && r[0] / r[1] > 0.7,
      `${where}: Zéro at his size (${Math.round(r[0])} px, a person ${Math.round(r[1])} px)`,
    );
  };
  /** The formula's plate sits on top, centred, and holds a formula. */
  const plateOnTop = async (where) => {
    const r = await page.evaluate(() => {
      const p = document.querySelector('[data-k2-place] [data-mv-plate="formula"]');
      const v = document.querySelector('[data-k2-place] [data-k2-svg]');
      if (!p || !v) return null;
      const a = p.getBoundingClientRect();
      const b = v.getBoundingClientRect();
      return {
        dx: a.left + a.width / 2 - (b.left + b.width / 2),
        top: a.top - b.top,
        tex: Boolean(p.querySelector('.katex')),
      };
    });
    w.check(
      r && Math.abs(r.dx) < 4 && r.top >= 0 && r.top < 60 && r.tex,
      `${where}: the formula on top, centred (${r ? `${Math.round(r.dx)} px off, ${Math.round(r.top)} px down` : 'none'})`,
    );
  };
  const ride = async (to) => {
    await until(() => window.__k2.scene() === 'ride', null, 90000);
    w.check(
      (await page.locator('[data-k2-ride-calc], [data-k2-input^="ride"]').count()) === 0,
      `ride to ${to}: pure play, no calculation on the road`,
    );
    if (to === 'magasin') {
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

  /** The real mouse on the centre of an element of the scene (a label, a corner, a mark, a length). */
  const tapEl = async (sel) => {
    const b = await page.locator(sel).first().boundingBox();
    if (!b) throw new Error(`nothing to tap: ${sel}`);
    await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2);
  };
  const centre = async (sel) => {
    const b = await page.locator(sel).first().boundingBox();
    if (!b) throw new Error(`nothing at ${sel}`);
    return [b.x + b.width / 2, b.y + b.height / 2];
  };
  /** A piece of the scene carried with the real mouse onto a point of the viewBox. */
  const carryTo = async (sel, to) => mouseDrag(await centre(sel), await pt(...to));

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
    // the bar's « Labo » (the lesson's windows and their benches — this lesson has no atelier of its own)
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
      /216/.test(hookText) && /220/.test(hookText) && !/225/.test(hookText),
      'the opening question: the wardrobe of 216 cm under 220 cm, nothing of the answer',
    );
    await w.shot(page, '05-hook');
    await dark('the opening question');
    await btn('hook-oui');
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
    await ride('magasin');
  } else if (FROM !== 'teacher') await page.evaluate((id) => window.__k2.jump(id), FROM);

  // ── « Le magasin »: labels lit, a card on the slot, « Essayer » ──
  const SLOT = [788, 193];
  const lab = (id) => tapEl(`[data-mv-tap="lab:${id}"]`);
  const lit = async (ids) => {
    for (const id of ids) {
      await lab(id);
      await placeState((s, id) => s.lit.includes(id), id);
    }
  };
  /** A card laid on the slot: carried with the real mouse, or clicked (a mouse-only student). */
  const lay = async (id, drag = false) => {
    const sel = `[data-mv-piece="card:${id}"]`;
    if (drag) await carryTo(sel, SLOT);
    else await tapEl(sel);
    await placeState((s, id) => s.card === id, id);
  };
  const tryCard = () => btn('mv-try');
  if (from('magasin')) {
    await until(() => window.__k2.scene() === 'magasin', null, 60000);
    await placeState((s) => s.view === 'desk', null, 90000);
    await page.waitForSelector('[data-mv-grip="plateau"]', { timeout: 90000 });
    await page.waitForTimeout(300);
    await w.shot(page, '11-magasin');
    await noCover('magasin');
    await dark('magasin');
    await zeroSize('magasin');
    // the plateau lowered with the real mouse: from folded up to open
    await carryTo('[data-mv-grip="plateau"]', [355, 320]);
    await placeState((s) => s.deg === 90);
    await page.waitForSelector('[data-k2-btn="mv-try"]', { timeout: 90000 });
    await w.shot(page, '12-magasin-desk-open');
    // a card that lacks a socket: the rotation without its centre (told), then the centre lit
    await lit(['q90', 'p47']);
    await lay('rot', true);
    await tryCard();
    await said(/il faut un centre/, 'magasin: a card without its centre is told what it lacks');
    await w.shot(page, '13-magasin-stall');
    await lit(['H']);
    await tryCard();
    await placeState((s) => s.stamp);
    await plateOnTop('magasin');
    await w.shot(page, '14-magasin-desk-proved');
    // the shelves: Thalès first (it needs the parallels Margaux asks about), then the perpendiculars
    await placeState((s) => s.view === 'shelves' && !s.card, null, 90000);
    await page.waitForSelector('[data-k2-btn="mv-try"]', { timeout: 90000 });
    await lit(['sq1', 'sq2', 't59']);
    await lay('thales');
    await tryCard();
    await said(/justement ce que Margaux veut savoir/, 'magasin: a card that needs the question is told');
    await lay('perp');
    await tryCard();
    await placeState((s) => s.stamp);
    await said(/./, 'magasin: the shelves proved');
    await w.shot(page, '15-magasin-shelves');
    await reason('ma-dire1', true);
    await reason('ma-dire2');
    // PRÉVOIR: the corner shelves with the sum of the angles (another proof, a new display), then the TV arm
    await placeState((s) => s.view === 'coin', null, 90000);
    await page.waitForSelector('[data-k2-btn="mv-try"]', { timeout: 90000 });
    await lit(['a1', 'b1']);
    await lay('somme');
    await tryCard();
    await said(/troisièmes angles/, 'magasin: a card that proves something else is told');
    await w.shot(page, '16-magasin-prediction');
    await placeState((s) => s.view === 'tv', null, 90000);
    await page.waitForSelector('[data-k2-btn="mv-try"]', { timeout: 90000 });
    await lit(['O', 't75', 'a43']);
    await lay('rot');
    await tryCard();
    await placeState((s) => s.stamp);
    // VARIER: the bathroom shelf — the floor's corner first (told), then the other tablet's
    await placeState((s) => s.view === 'bath', null, 90000);
    await page.waitForSelector('[data-mv-tap="corner:floor"]', { timeout: 90000 });
    await tapEl('[data-mv-tap="corner:floor"]');
    await said(/pas sur la même droite/, 'magasin: a square on another line is told');
    await tapEl('[data-mv-tap="corner:other"]');
    await placeState((s) => s.bath.includes('other'));
    await w.shot(page, '17-magasin-reverse');
    await reason('ma-trap', true);
    await w.shot(page, '18-magasin-shoe');
    await reason('ma-remi', true);
    await placeState((s) => s.view === 'shelves' && !s.card, null, 60000);
    await page.waitForSelector('[data-k2-btn="mv-try"]', { timeout: 90000 });
    await lay('perp');
    await tryCard();
    await placeState((s) => s.stamp);
    await w.shot(page, '19-magasin-remi');
    await copy('magasin', '19c-magasin-copy');
    if (!NOVOICE) await noCut('magasin');
  }

  // ── « La rampe »: the block on the cross, the fiche's strips, the height typed ──
  const SLOTC = {
    s1: [366, 134],
    o1: [366, 184],
    d1: [366, 234],
    s2a: [252, 290],
    s2b: [480, 290],
    o2: [366, 340],
    d2: [366, 384],
  };
  if (from('rampe')) {
    if (FROM !== 'rampe') await ride('rampe');
    await until(() => window.__k2.scene() === 'rampe', null, 60000);
    await page.waitForSelector('[data-mv-piece="block"]', { timeout: 90000 });
    await placeState((s) => s.block === 'lying', null, 90000);
    await page.waitForTimeout(300);
    await w.shot(page, '20-rampe');
    await noCover('rampe');
    await dark('rampe');
    await zeroSize('rampe');
    await page.waitForSelector('[data-mv-q]', { timeout: 90000 });
    await carryTo('[data-mv-piece="block"]', [705, 660]);
    await placeState((s) => s.block === 'standing');
    // row 1: the rule in « On sait que » first (told, it glides back), then each strip at its place
    await placeState((s) => s.rows === 1 && s.tray.length === 5, null, 60000);
    await carryTo('[data-mv-piece="strip:perp"]', SLOTC.s1);
    await said(/vraie pour toutes les droites/, 'rampe: a rule in « On sait que » is told');
    await placeState((s) => !s.slots.s1 && s.tray.includes('perp'));
    await w.shot(page, '21-rampe-row1-wrong');
    for (const [id, slot] of [
      ['sait1', 's1'],
      ['perp', 'o1'],
      ['par', 'd1'],
    ]) {
      await carryTo(`[data-mv-piece="strip:${id}"]`, SLOTC[slot]);
      await placeState((s, [slot, id]) => s.slots[slot] === id, [slot, id]);
    }
    await w.shot(page, '22-rampe-row1');
    // row 2: Thalès before its parallels (told), then row 1's « Donc » carried down, then the rest
    await placeState((s) => s.rows === 2 && s.tray.length === 5, null, 60000);
    await carryTo('[data-mv-piece="strip:thales"]', SLOTC.o2);
    await said(/Thalès a besoin de deux droites parallèles/, 'rampe: Thalès before its parallels is told');
    await placeState((s) => !s.slots.o2);
    await carryTo('[data-mv-piece="copy:par"]', SLOTC.s2a);
    await placeState((s) => s.slots.s2a === 'par');
    for (const [id, slot] of [
      ['al', 's2b'],
      ['thales', 'o2'],
      ['quot', 'd2'],
    ]) {
      await carryTo(`[data-mv-piece="strip:${id}"]`, SLOTC[slot]);
      await placeState((s, [slot, id]) => s.slots[slot] === id, [slot, id]);
    }
    await w.shot(page, '23-rampe-row2');
    await plateOnTop('rampe');
    // the height typed: 50 (too low, HIS block drawn, told), then 54
    await answer('ra-cd', '50');
    await placeState((s) => s.his === 50);
    await said(/Ta cale de 50 cm laisse 4 cm/, 'rampe: HIS block of 50 cm leaves its gap');
    await wrongNotFollowedByRight('rampe, the height', '54');
    await w.shot(page, '24-rampe-height-wrong');
    await answer('ra-cd', '54');
    await placeState((s) => s.block === 'cut');
    await reason('ra-dire1', true);
    await reason('ra-dire2');
    // PRÉVOIR: the first fiche missed on purpose (a new fiche), then the right break
    await page.waitForSelector('[data-k2-reasons="ra-pred-0"]', { timeout: 90000 });
    await reason('ra-pred-0', true);
    await w.shot(page, '25-rampe-prediction');
    await page.waitForSelector('[data-k2-reasons="ra-pred-1"]', { timeout: 90000 });
    await reason('ra-pred-1');
    // VARIER: the van's wall — the floor's angle first (told), then the two on the upright
    await placeState((s) => s.view === 'wall', null, 90000);
    await page.waitForSelector('[data-mv-q]', { timeout: 90000 });
    await tapEl('[data-mv-tap="mark:f"]');
    await said(/pas sur la même droite/, 'rampe: a right angle on another line is told');
    await tapEl('[data-mv-tap="mark:u"]');
    await tapEl('[data-mv-tap="mark:x"]');
    await placeState((s) => s.marks.length === 2);
    await w.shot(page, '26-rampe-reverse');
    await reason('ra-trap', true);
    await w.shot(page, '27-rampe-trap');
    await reason('ra-remi', true);
    await w.shot(page, '28-rampe-remi');
    await copy('rampe', '29-rampe-copy');
    if (!NOVOICE) await noCut('rampe');
  }

  // ── « Sous le toit »: the « ? », the lengths, the hatch, the pole, HK typed; the knee wall; the beats ──
  if (from('combles')) {
    if (FROM !== 'combles') await ride('combles');
    await until(() => window.__k2.scene() === 'combles', null, 60000);
    await page.waitForSelector('[data-mv-tap="q:open"]', { timeout: 90000 });
    await page.waitForSelector('[data-mv-q]', { timeout: 90000 });
    await page.waitForTimeout(300);
    await w.shot(page, '30-combles');
    await noCover('combles');
    await dark('combles');
    await zeroSize('combles');
    await tapEl('[data-mv-tap="q:open"]');
    await page.waitForSelector('[data-mv-tap="pick:pente"]', { timeout: 30000 });
    await tapEl('[data-mv-tap="pick:pente"]');
    await said(/longueur de la pente/, 'combles: the slope’s length is told it says nothing of the room');
    await tapEl('[data-mv-tap="pick:debout"]');
    await tapEl('[data-mv-tap="pick:place"]');
    await placeState((s) => s.picks.length === 2);
    await w.shot(page, '31-combles-picks');
    // the hatch turned up with the real mouse
    await page.waitForSelector('[data-mv-grip="hatch"]', { timeout: 60000 });
    await carryTo('[data-mv-grip="hatch"]', [340, 470]);
    await placeState((s) => s.deg === 90);
    await reason('co-hatch', true);
    await page.waitForSelector('[data-mv-piece="pole"]', { timeout: 60000 });
    await carryTo('[data-mv-piece="pole"]', [340, 430]);
    await placeState((s) => s.pole.at === 95);
    await reason('co-par', true);
    await reason('co-hk');
    await plateOnTop('combles');
    // HK typed: Rémi's 118,75 (the pole drawn over the slope, told), then 76
    await answer('co-hk-n', '118,75');
    await placeState((s) => s.his === 118.75);
    await said(/au-dessus de la pente/, 'combles: HIS pole of 118,75 cm passes over the slope');
    await wrongNotFollowedByRight('combles, HK', '76');
    await w.shot(page, '32-combles-hk-wrong');
    await answer('co-hk-n', '76');
    await reason('co-compare', true);
    await btn('co-open');
    await placeState((s) => s.deg > 85 && s.deg < 90, null, 30000);
    await said(/Toc/, 'combles: the hatch knocks against the slope');
    await w.shot(page, '33-combles-knock');
    // the knee wall: 130 (over the slope, told), then 124; the top 121
    await placeState((s) => s.wall, null, 90000);
    await wrongThenRight('co-room', '130', '124', 'combles, the knee wall');
    await wrongThenRight('co-top', '74', '121', 'combles, the plateau closed');
    await w.shot(page, '34-combles-wall');
    await reason('co-dire1', true);
    await reason('co-dire2');
    // PRÉVOIR: 88 announced for the hinge at 115 cm (missed, a new hatch), then 62 for the hinge at 77,5 cm
    await est('co-est-0');
    await answer('co-pred-0', '88');
    await said(/Ta perche de 88 cm/, 'combles: a prediction missed is told by HIS pole');
    await wrongNotFollowedByRight('combles, a prediction', '92');
    await w.shot(page, '35-combles-prediction');
    await est('co-est-1');
    await answer('co-pred-1', '62');
    await placeState((s) => s.deg > 0, null, 30000);
    await w.shot(page, '36-combles-prediction-open');
    await wrongThenRight('co-rev', '90', '96,25', 'combles, the reverse');
    await w.shot(page, '37-combles-reverse');
    await reason('co-trap', true);
    await placeState((s) => s.broken);
    await w.shot(page, '38-combles-broken');
    await reason('co-remi', true);
    await copy('combles', '39-combles-copy');
    if (!NOVOICE) await noCut('combles');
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
        /225/.test(await page.locator('[data-k2-end-pair]').innerText()),
        'the end: what he proved is written under it (PC = 225 cm, more than 220 cm)',
      );
    }
    await w.shot(page, '62-end');
    const keys = !FROM || FROM === 'magasin' ? await page.locator('[data-k2-end-key]').count() : 0;
    // the fiche's benches: each window's own things — the workbench's marks pressed, the ramp's floor and block
    // pulled and typed, the roof's broken switch pressed and the hinge typed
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
        'etabli',
        [
          ['the centre pressed', press('m:c')],
          ['the angle pressed', press('m:a')],
          ['the length pressed: the rotation works', press('m:l')],
        ],
      ],
      [
        'rampe',
        [
          ['the block pulled', () => pull('[data-drag="block"]', -40, 0)],
          ['the van’s floor pulled', () => pull('[data-drag="floor"]', 0, -20)],
          ['the floor typed back to 74', type('data-mv-lab-tf', '74')],
          ['the block typed at 100', type('data-mv-lab-rd', '100')],
        ],
      ],
      [
        'toit',
        [
          ['the broken roof pressed', press('broken')],
          ['the straight roof pressed back', press('broken')],
          ['the hatch typed at 90', type('data-mv-lab-len', '90')],
          ['the hinge typed at 112,5', type('data-mv-lab-ah', '112,5')],
        ],
      ],
    ];
    for (let k = 0; k < keys; k += 1) {
      const [kind, moves] = BENCHES[k];
      await page.locator('[data-k2-end-key]').nth(k).click();
      await page.waitForSelector(
        `[data-mv-lab="${kind}"] [data-kb-scene] [data-drag], [data-mv-lab="${kind}"] [data-kb-scene] [data-press]`,
        { timeout: 15000 },
      );
      let was = await benchText();
      for (const [what, move] of moves) {
        await move();
        await page.waitForTimeout(150);
        const now = await benchText();
        w.check(
          now !== was && (await page.locator('[data-mv-lab] [data-kb-formula] .katex').count()) >= 1,
          `fiche bench ${kind}: ${what} changes what it says`,
        );
        was = now;
      }
      w.check(
        (await page.locator('.kb__quest.is-won').count()) >= 1,
        `fiche bench ${kind}: its challenge is won by his hand`,
      );
      await w.shot(page, `63-fiche-lab-${kind}`);
      await page.keyboard.press('Escape');
      await page.waitForTimeout(300);
    }
    if (!FROM || FROM === 'magasin') w.check(keys === 3, `the end: the three windows open with their bench (${keys})`);
  }

  if (FROM !== 'teacher' && !NOVOICE) {
    const card = await page.evaluate(
      () => window.__mvLong && { seen: window.__mvLong.seen, long: [...window.__mvLong.long] },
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
    const { page: tp } = await w.teacher({ uid: 9865, lessonId: LESSON, url: `${lessonUrl(CHAPTER, LESSON)}?monde=1` });
    await tp.waitForFunction(() => window.__k2?.scene(), null, { timeout: 30000 });
    for (const id of ['magasin', 'rampe', 'combles']) {
      await tp.locator('[data-k2-map]').click();
      await tp.waitForSelector(`[data-k2-map-stop="${id}"]`);
      const open = await tp.locator(`[data-k2-map-stop="${id}"]:not([disabled])`).count();
      if (id === 'magasin') await w.shot(tp, '70-teacher-map');
      w.check(open === 1, `teacher: the stop « ${id} » is open on his map from the start`);
      if (!open) {
        await tp.locator('[data-k2-map-close]').click();
        continue;
      }
      await tp.locator(`[data-k2-map-stop="${id}"]`).click();
      await tp.waitForFunction((id) => window.__k2.scene() === id, id, { timeout: 30000 });
      await tp.waitForSelector('[data-k2-place] [data-mv-layer="things"]', { state: 'attached', timeout: 30000 });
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
    await stop('magasin');
    await tp.waitForTimeout(250);
    await stop('combles');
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
      heard.length > 0 && !heard.some((x) => /magasin de bricolage|bureau rabattable|Anaïs/i.test(x)),
      `a place left by the map says nothing more (${heard.length} sentences heard in the next one)`,
    );
  }
});
