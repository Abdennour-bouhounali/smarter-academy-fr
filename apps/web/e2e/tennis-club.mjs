// THE WALK OF « Le club de tennis » (`tennis-club`, lesson `boucles-et-conditions`): played on a running vite of this
// tree, the API doubled in the browser (lib/walk.mjs). Every screen is checked (nothing scrolls or is cut, no text under
// 12 px, no raw formula). The rules of GAME_WORLD.md §0 every 2D lesson keeps: Zéro's card covers no control; no voice
// is cut; a wrong answer is never followed by the right one shown; the map as a teacher (every stop) and as a student
// (the stops reached); the lab opens and closes; the stage start, the check-up's parcel run and the ride (pure play)
// are kit2d's (Ligne Express's); the voice's words light up in the text shown for each line, and no line said has
// timings of another wording.
// EVERY GESTURE IS WALKED WITH THE REAL MOUSE AT LEAST ONCE (`mouseDrag`, page.mouse — never only a test handle;
// GAME_WORLD.md §0bis). Here: a hexagon carried into the slot of « répéter jusqu'à » (a wrong comparator first); the
// « si » carried after the loop then into it; the scoreboard's two blocks carried into the wrong mouths, tapped back,
// carried into the right ones; the mini-set's reset; the counter carried into « sinon », tapped back, into « si »; the
// batch buttons tapped; the trace's runner key ⏭ tapped to the cough; ONE block tapped and changed (the start first:
// refused by the run); the « jeux » counter tapped out of the point loop and carried after it; at the end, each window's
// bench: its programme pressed, its numbers typed, the ramp's stop marker dragged.
// The place's state (`tcState`) gives the walk the drop places' coordinates only (where to carry), never a move.
//   E2E_BASE=http://localhost:5173 node apps/web/e2e/tennis-club.mjs <outDir>   [TC_FROM=<place>] [TC_NOVOICE=1]
import { createWalk, lessonUrl } from './lib/walk.mjs';

const LESSON = 'boucles-et-conditions';
const CHAPTER = 'algorithmique_programmation';
const w = createWalk('tennis-club');

await w.run(async () => {
  const { page } = await w.student({ uid: 9784, lessonId: LESSON, url: `${lessonUrl(CHAPTER, LESSON)}?monde=1` });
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
  /** Zéro's card holds 4 lines at most (checked at every screenshot of the student's page). */
  const shot0 = w.shot;
  w.shot = async (p, name, o) => {
    if (p === page) {
      const seen = await page.evaluate(() => {
        const t = document.querySelector('[data-k2-say-text]');
        if (!t?.offsetParent) return [0, ''];
        const lh = parseFloat(getComputedStyle(t).lineHeight) || 20;
        return [Math.round(t.getBoundingClientRect().height / lh), t.innerText.slice(0, 60)];
      });
      w.check(
        seen[0] <= 4,
        `${name}: Zéro's card holds ${seen[0]} lines (4 at most)${seen[0] > 4 ? ` « ${seen[1]}… »` : ''}`,
      );
    }
    return shot0(p, name, o);
  };
  const noCut = async (where) => {
    const v = await page.evaluate(() => window.__k2.voice());
    w.check(
      !v?.cuts?.length,
      `${where}: no sentence of the voice was cut${v?.cuts?.length ? ` (${v.cuts.join(', ')})` : ''}`,
    );
  };
  /** The screen point of an element's box centre. */
  const centreOf = (sel) =>
    page.evaluate((sel) => {
      const n = document.querySelector(sel);
      if (!n) return null;
      const r = n.getBoundingClientRect();
      return [r.left + r.width / 2, r.top + r.height / 2];
    }, sel);
  /** A REAL drag: down on `from`, moved in steps, up on `to`. */
  const mouseDrag = async (from, to) => {
    await page.mouse.move(from[0], from[1]);
    await page.mouse.down();
    await page.mouse.move(to[0], to[1], { steps: 14 });
    await page.mouse.up();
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

  const FROM = process.env.TC_FROM ?? '';
  const NOVOICE = Boolean(process.env.TC_NOVOICE);
  const ORDER = ['', 'court', 'halle', 'tournoi', 'atelier', 'rush', 'teacher'];
  const from = (id) => ORDER.indexOf(FROM) <= ORDER.indexOf(id);
  const btn = async (id) => {
    const b = page.locator(`[data-k2-btn="${id}"]:not([disabled])`).first();
    await b.waitFor({ timeout: 90000 });
    await b.click();
  };
  const field = async (id) => {
    const f = page.locator(`[data-k2-input="${id}"]:not([disabled])`).first();
    await f.waitFor({ timeout: 90000 });
    return f;
  };
  const fillIn = async (id, v) => (await field(id)).fill(String(v).replace('.', ','));
  const answer = async (id, v) => {
    await fillIn(id, v);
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
  const state = () => page.evaluate(() => document.querySelector('[data-k2-place]')?.tcState?.());
  /** Waits until the place's state passes `fn(s, arg)`; a timeout names the test and the state it saw. */
  const placeState = (fn, arg, timeout = 30000) =>
    page
      .waitForFunction(
        ([src, a]) => {
          const s = document.querySelector('[data-k2-place]')?.tcState?.();
          // eslint-disable-next-line no-new-func
          return s ? new Function('s', 'a', `return (${src})(s, a)`)(s, a) : false;
        },
        [String(fn), arg],
        { timeout },
      )
      .catch(async (e) => {
        const seen = await state().catch(() => null);
        const scene = await page.evaluate(() => window.__k2?.scene?.()).catch(() => null);
        const brief = seen ? { ...seen, drops: seen.drops?.map((d) => d.place) } : null;
        throw new Error(
          `waiting for ${String(fn)} in ${scene}, state ${JSON.stringify(brief)}: ${e.message.split('\n')[0]}`,
        );
      });
  /** A point of the scene's viewBox on the screen. */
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
  /** A palette block (`data-tc-piece`) CARRIED by the mouse onto the drop place named `place` (« path:index »). */
  const carryTo = async (pieceId, place) => {
    await placeState((s, id) => s.live !== false && s.palette.includes(id), pieceId, 90000);
    await page.waitForTimeout(300);
    const seen = await state();
    const d = seen.drops.find((x) => x.place === place);
    if (!d) throw new Error(`no drop place ${place} in ${seen.drops.map((x) => x.place).join(' ')}`);
    const from = await centreOf(`[data-k2-place] [data-tc-piece="${pieceId}"]`);
    await mouseDrag(from, await pt(...d.c));
    await placeState((s, id) => !s.palette.includes(id), pieceId);
  };
  /** A block's own head (its top left), never its mouth where another block lies. */
  const headOf = (sel) =>
    page.evaluate((sel) => {
      const r = document.querySelector(sel).getBoundingClientRect();
      return [r.left + 18, r.top + 12];
    }, sel);
  /** A placed block (`data-tc-placed`) TAPPED: it goes back to the palette. */
  const tapBack = async (tid) => {
    await page.mouse.click(...(await headOf(`[data-k2-place] [data-tc-placed="${tid}"]`)));
    await placeState((s, id) => s.palette.includes(id), tid);
  };
  /** After a wrong answer: the right number is not in Zéro's card (as a whole number, « 7 » not inside « 79 »). */
  const notShown = async (where, right) => {
    const text = (await sayText()).replace(/−/g, '-');
    const re = new RegExp(`(^|[^\\d,])${String(right).replace('.', ',')}(?![\\d,]*\\d)`);
    w.check(!re.test(text), `${where}: after a wrong answer, the right one (${right}) is not shown`);
  };
  const dark = async (where) => {
    const bad = await page.evaluate(() => {
      const lum = (c) => {
        const m = c.match(/[\d.]+/g)?.map(Number);
        if (!m || (m.length > 3 && m[3] < 0.5)) return 1;
        return (0.299 * m[0] + 0.587 * m[1] + 0.114 * m[2]) / 255;
      };
      return [...document.querySelectorAll('.k2-dock, .tc-q, .k2-q, .k2-copy, .tc-plate')]
        .filter((n) => n.offsetParent && lum(getComputedStyle(n).backgroundColor) < 0.5)
        .map((n) => n.className);
    });
    w.check(
      bad.length === 0,
      `${where}: the console and its cards are light${bad.length ? ` (${bad.join(' | ')})` : ''}`,
    );
  };
  const ride = async (to) => {
    await until(() => window.__k2.scene() === 'ride', null, 90000);
    w.check(
      (await page.locator('[data-k2-ride-calc], [data-k2-input^="ride"]').count()) === 0,
      `ride to ${to}: pure play, no calculation on the road`,
    );
    if (to === 'court') {
      await page.waitForTimeout(2500);
      await w.shot(page, '10-ride');
    }
    await page.evaluate(() => window.__k2.boost(4));
    await until(() => document.querySelector('[data-k2-arrive]')?.textContent, null, 120000);
    if (to !== 'rush') await until((id) => window.__k2.scene() === id, to, 60000);
  };
  const copy = async (where, shotName, windows = 1) => {
    await page.waitForSelector('[data-k2-copy]', { timeout: 120000 });
    const right = await page.evaluate(() => window.__k2.holes());
    w.check(right.length >= 3, `${where}: the copy has holes to fill (${right.length}: ${right.join(' | ')})`);
    const fill = async (wrong) => {
      const inputs = page.locator('[data-k2-copy] input[data-k2-hole]');
      const picks = page.locator('[data-k2-copy] .k2-pick');
      let k = 0;
      let p = 0;
      for (const r of right) {
        if (/^-?[\d,.]+$/.test(r)) {
          await inputs.nth(k).fill(wrong && k === 0 ? String(Number(r.replace(',', '.')) + 1).replace('.', ',') : r);
          k += 1;
        } else {
          await picks
            .nth(p)
            .locator(`[data-k2-word="${r.replace(/"/g, '\\"')}"]`)
            .click();
          p += 1;
        }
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
    // « 🧪 Labo » is the kit's door to « Mon labo » (this lesson has no atelier of its own): it opens and closes
    w.check((await page.locator('[data-k2-lab]').count()) === 1, 'the lab key is in the top bar');
    await page.locator('[data-k2-lab]').first().click();
    await page.waitForSelector('[data-k2-labhost] [data-lesson-lab]', { timeout: 20000 });
    w.check(await page.evaluate(() => window.__k2.state().lab), 'the lab opens over the lesson');
    await w.shot(page, '04-lab');
    await page.locator('[data-k2-labhost] [data-ll-close]').first().click();
    await until(() => !window.__k2.state().lab);
    w.check(true, 'the lab opens and closes');
    await btn('start');
    await page.waitForSelector('[data-k2-card="hook"]', { timeout: 30000 });
    if (!NOVOICE) await textLights('the opening question');
    await w.shot(page, '05-hook');
    await dark('the opening question');
    await btn('hook-vingtsept');
    await until(() => document.querySelector('[data-k2-arrive]')?.textContent, null, 30000);
    w.check(true, 'stage start: the arrival sign before the check-up');
    await w.shot(page, '05b-stage-start');
    await btn('check-start');
    await parcelRun('check-up', '[data-k2-btn="check-go"]');
    await w.shot(page, '06-check-done');
    await btn('check-go');
    await ride('court');
  } else if (FROM !== 'teacher') await page.evaluate((id) => window.__k2.jump(id), FROM);

  // ── « Le court n° 4 »: the hexagon into « répéter jusqu'à », the ramp, predictions, Jeanne, 82, Yanis ──
  if (from('court')) {
    await until(() => window.__k2.scene() === 'court', null, 60000);
    await btn('co-old');
    await placeState((s) => s.shots >= 10, null, 60000);
    await w.shot(page, '11-court-old');
    await noCover('court');
    await dark('court');
    // THE FIRST MISSION: the hexagon carried into the slot
    const slotCarry = async (id) => {
      await placeState((s, id) => s.live && s.palette.includes(id) && s.slot, id, 90000);
      await page.waitForTimeout(400);
      const s = await state();
      await mouseDrag(await centreOf(`[data-k2-place] [data-tc-piece="${id}"]`), await pt(...s.slot));
    };
    await slotCarry('retours');
    await page.waitForTimeout(400);
    await w.shot(page, '12-court-slot');
    await answer('co-retours', 6);
    await page.waitForTimeout(400);
    await placeState((s) => s.shots > 0, null, 60000);
    await page.waitForTimeout(2500);
    await notShown('court, the returns', 4);
    await w.shot(page, '13-court-returns-wrong');
    await answer('co-retours', 4);
    // the ramp: « = 79 » first (the ball of 79 never leaves), then « > 79 »
    await slotCarry('=');
    await answer('co-ramp-eq', 79);
    await page.waitForTimeout(3000);
    await w.shot(page, '14-court-ramp-eq');
    await slotCarry('>');
    await answer('co-ramp-gt', 79);
    await placeState((s) => s.speeds.length === 7, null, 60000);
    await w.shot(page, '15-court-ramp');
    await reason('co-dire1', true);
    await reason('co-dire2');
    await answer('co-pred-0', 8);
    await page.waitForTimeout(500);
    await notShown('court, a prediction', 9);
    await w.shot(page, '16-court-predict-wrong');
    await answer('co-pred-1', 6);
    // Jeanne's ten balls: « > 70 » gives nine, « > 71 » ten
    await slotCarry('>');
    await answer('co-jeanne-gt', 70);
    await page.waitForTimeout(3000);
    await w.shot(page, '17-court-jeanne-wrong');
    await answer('co-jeanne-gt', 71);
    await btn('co-trap');
    await page.waitForTimeout(1500);
    await w.shot(page, '18-court-trap');
    await btn('co-yanis');
    await reason('co-yanis-q', true);
    await w.shot(page, '19-court-yanis');
    await copy('court', '20-court-copy');
    if (!NOVOICE) await noCut('court');
  }

  // ── « La halle couverte »: the « si » placed, the scoreboard's branches, the mini-set, Jeanne, Yanis ──
  if (from('halle')) {
    if (FROM !== 'halle') await ride('halle');
    await until(() => window.__k2.scene() === 'halle', null, 60000);
    await btn('ha-sweep');
    await placeState((s) => s.xs.length >= 12, null, 60000);
    await w.shot(page, '30-halle-sweep');
    await noCover('halle');
    await dark('halle');
    // the « si » after the loop: tested once — then into the loop, after « ajouter »
    await carryTo('si', ':2');
    await btn('ha-si-run');
    await page.waitForTimeout(3500);
    await w.shot(page, '31-halle-si-after');
    await tapBack('si');
    await carryTo('si', '1.body:2');
    await btn('ha-si-run');
    await placeState((s) => s.xs.length === 12, null, 60000);
    await w.shot(page, '32-halle-si');
    // the scoreboard: the two blocks in the wrong mouths, run; tapped back, carried right
    await placeState((s) => s.live && s.palette.length === 2, null, 90000);
    w.check(true, "halle: the scoreboard's two blocks wait in the palette");
    await carryTo('a10', '1.body.1.body:0');
    await carryTo('a15', '1.body.1.else:0');
    await btn('ha-board-1');
    await page.waitForTimeout(2500);
    await w.shot(page, '33-halle-board-swapped');
    await placeState((s) => s.live, null, 30000);
    await tapBack('a10');
    await tapBack('a15');
    await carryTo('a15', '1.body.1.body:0');
    await carryTo('a10', '1.body.1.else:0');
    await btn('ha-board-1');
    await placeState((s) => s.board.join() === '0,15,30,40,50', null, 60000);
    await w.shot(page, '34-halle-board');
    // the mini-set: the reset before everything (one game), then inside « répéter 3 fois »
    await carryTo('reset', ':0');
    await btn('ha-set-run');
    await page.waitForTimeout(3500);
    await w.shot(page, '35-halle-set-wrong');
    await tapBack('reset');
    await carryTo('reset', '0.body:0');
    await btn('ha-set-run');
    await reason('ha-dire1', true);
    await w.shot(page, '36-halle-set');
    await reason('ha-dire2');
    await answer('ha-pred-0', 2);
    await page.waitForTimeout(500);
    await notShown('halle, a prediction', 1);
    await w.shot(page, '37-halle-predict-wrong');
    await answer('ha-pred-1', -4);
    // Jeanne's aims: a threshold of 2 first, then 4
    await fillIn('ha-step', 2);
    await fillIn('ha-seuil', 2);
    await btn('ha-jeanne-ok');
    await page.waitForTimeout(2500);
    await w.shot(page, '38-halle-jeanne-wrong');
    await fillIn('ha-seuil', 4);
    await btn('ha-jeanne-ok');
    await btn('ha-trap');
    await reason('ha-yanis', true);
    await w.shot(page, '39-halle-yanis');
    // Yanis's swapped branches, swapped back by hand
    await placeState((s) => s.live, null, 90000);
    await tapBack('a10');
    await tapBack('a15');
    await carryTo('a15', '1.body.1.body:0');
    await carryTo('a10', '1.body.1.else:0');
    await btn('ha-board-2');
    await copy('halle', '40-halle-copy');
    if (!NOVOICE) await noCut('halle');
  }

  // ── « Le tournoi »: the counter placed, the batches, Malik, predictions, 3 out of 4, Yanis ──
  if (from('tournoi')) {
    if (FROM !== 'tournoi') await ride('tournoi');
    await until(() => window.__k2.scene() === 'tournoi', null, 60000);
    await carryTo('add1', '1.body.0.else:1');
    await w.shot(page, '50-tournoi');
    await noCover('tournoi');
    await dark('tournoi');
    await btn('to-run65');
    await page.waitForTimeout(3500);
    await w.shot(page, '51-tournoi-sinon');
    await tapBack('add1');
    await carryTo('add1', '1.body.0.body:1');
    await btn('to-run65');
    // the batches, tapped in the scene
    for (const n of [850, 8500]) {
      await placeState((s) => s.onBatch, null, 90000);
      await page.mouse.click(...(await centreOf(`[data-k2-place] [data-tc-batch="${n}"] rect`)));
      await placeState((s, n) => s.batches.includes(n), n, 60000);
    }
    await w.shot(page, '52-tournoi-batches');
    await btn('to-malik');
    await reason('to-dire1', true);
    await reason('to-dire2');
    await answer('to-pred-0', 40);
    await page.waitForTimeout(500);
    await notShown('tournoi, a prediction', 21);
    await w.shot(page, '53-tournoi-predict-wrong');
    await answer('to-pred-1', 7);
    // the second opponent: « < 3 » first (one half), then « ≤ 3 »
    await btn('to-cmp-lt');
    await fillIn('to-rev-k', 3);
    await btn('to-rev-ok');
    await page.waitForTimeout(3500);
    await w.shot(page, '54-tournoi-reverse-wrong');
    await btn('to-cmp-le');
    await btn('to-rev-ok');
    await btn('to-trap');
    await btn('to-other');
    await page.waitForTimeout(2500);
    await w.shot(page, '55-tournoi-other');
    await reason('to-malik-q', true);
    await copy('tournoi', '56-tournoi-copy');
    if (!NOVOICE) await noCut('tournoi');
  }

  // ── « L'atelier »: the cough, the trace stepped, ONE block changed, the « jeux », the basket of 43, « = 22 » ──
  if (from('atelier')) {
    if (FROM !== 'atelier') await ride('atelier');
    await until(() => window.__k2.scene() === 'atelier', null, 60000);
    await btn('at-run');
    await placeState((s) => s.runner, null, 90000);
    await w.shot(page, '60-atelier-cough');
    await noCover('atelier');
    await dark('atelier');
    // the runner's key ⏭, the real mouse, to the cough
    for (let k = 0; k < 6; k += 1) {
      const s = await state();
      if (!s.runner) break;
      await page.mouse.click(...(await centreOf('[data-k2-place] [data-tc-run="next"] rect')));
      await page.waitForTimeout(250);
    }
    await placeState((s) => s.row?.act === 'toux');
    await w.shot(page, '61-atelier-toux');
    // ONE block: the start first (refused by the run), then the condition
    await placeState((s) => s.editable, null, 90000);
    await page.mouse.click(...(await headOf('[data-k2-place] [data-tc-block="0"]')));
    await answer('at-edit-0', 64);
    // the changed programme runs to its end; only then are its blocks tapped again
    await placeState((s) => !s.editable, null, 10000).catch(() => {});
    await placeState((s) => s.editable, null, 90000);
    await w.shot(page, '62-atelier-start-wrong');
    await page.mouse.click(...(await headOf('[data-k2-place] [data-tc-block="1"]')));
    await btn('at-cmp-eq');
    await answer('at-edit-1', 0);
    await placeState((s) => s.prog === '65 | b = 0' && s.at === s.rows, null, 60000);
    await w.shot(page, '63-atelier-fixed');
    // the « jeux » counter: out of the point loop, after the whole set (one game), then after « jusqu'à »
    await btn('at-games-run');
    await placeState((s) => s.live, null, 90000);
    await tapBack('jeux');
    await carryTo('jeux', ':2');
    await btn('at-games-0');
    await page.waitForTimeout(3500);
    await w.shot(page, '64-atelier-games-wrong');
    await placeState((s) => s.live, null, 30000);
    await tapBack('jeux');
    await carryTo('jeux', '1.body:2');
    await btn('at-games-1');
    await placeState((s) => s.games === 3, null, 60000);
    await w.shot(page, '65-atelier-games');
    await reason('at-dire1', true);
    await reason('at-dire2');
    await answer('at-pred-0', 30);
    await page.waitForTimeout(500);
    await notShown('atelier, a prediction', 29);
    await w.shot(page, '66-atelier-predict-wrong');
    await answer('at-pred-1', 9);
    await answer('at-spare', 43);
    await page.waitForTimeout(500);
    await notShown('atelier, the basket of 43', 44);
    await w.shot(page, '67-atelier-spare-wrong');
    await answer('at-spare', 44);
    await btn('at-cmp-eq');
    await answer('at-edit-1', 0);
    await btn('at-jump');
    await placeState((s) => s.at === s.rows && s.rows > 0, null, 60000);
    await w.shot(page, '68-atelier-jump');
    await reason('at-yanis', true);
    await w.shot(page, '69-atelier-yanis');
    await copy('atelier', '70-atelier-copy');
    if (!NOVOICE) await noCut('atelier');
  }

  if (from('rush')) {
    if (FROM !== 'rush') await ride('rush');
    await btn('rush-start');
    await parcelRun('the last round', '[data-k2-reasons="rush-sort-0"]');
    await w.shot(page, '80-rush-sort');
    for (let k = 0; k < 4; k += 1) await reason(`rush-sort-${k}`);
    await page.waitForSelector('[data-k2-copy]', { timeout: 120000 });
    await w.shot(page, '80b-rush-problem');
    await noCover('the last round, the problem');
    await copy('the last round', '81-rush-copy', 0);
    await until(() => window.__k2.scene() === 'end', null, 60000);
    if (!FROM)
      w.check(await page.locator('[data-k2-end-pair]').count(), 'the end: the opening answer beside the proved one');
    await w.shot(page, '82-end');
    const keys = !FROM || FROM === 'court' ? await page.locator('[data-k2-end-key]').count() : 0;
    const benchText = () =>
      page.evaluate(() =>
        ['[data-kb-formula]', '[data-kb-scene]', '[data-kb-say]']
          .map((q) => document.querySelector(q).textContent)
          .join(),
      );
    /** A block pressed on its HEAD (a « jusqu'à » or a « si » holds other blocks drawn over its middle). */
    const press = async (id) => {
      const target = page.locator(`[data-kb-scene] [data-press="${id}"]`).first();
      const box = await target.boundingBox();
      await target.click(box && box.height > 60 ? { position: { x: 30, y: 14 } } : {});
    };
    const typeIn = (id, v) =>
      page.fill(`[data-kb-in="${id}"]`, String(v)).then(() => page.press(`[data-kb-in="${id}"]`, 'Enter'));
    /** The bench's point (its own viewBox) on the screen. */
    const benchPt = (X, Y) =>
      page.evaluate(
        ([X, Y]) => {
          const svg = document.querySelector('[data-kb-scene]');
          const p = svg.createSVGPoint();
          p.x = X;
          p.y = Y;
          const q = p.matrixTransform(svg.getScreenCTM());
          return [q.x, q.y];
        },
        [X, Y],
      );
    const BENCHES = [
      [
        'rampe',
        [
          ['the comparator pressed (« = »)', () => press('op')],
          ['the comparator pressed (« < »)', () => press('op')],
          ['the comparator pressed (« > »)', () => press('op')],
          ['typing a start of 26', () => typeIn('a', 26)],
          ['typing a step of 5', () => typeIn('d', 5)],
          [
            'the stop marker DRAGGED to 73 km/h (the real mouse)',
            async () =>
              mouseDrag(await centreOf('[data-kb-scene] [data-drag="stop"] circle'), await benchPt(40 + 73 * 5, 222)),
          ],
        ],
      ],
      [
        'tableau',
        [
          ['the scoreboard shown', () => press('mode')],
          ['the sweep shown again', () => press('mode')],
          ['typing a start of −3,3', () => typeIn('from', '-3,3')],
          ['typing a step of 1,1', () => typeIn('step', '1,1')],
          ['typing a threshold of 3,3', () => typeIn('max', '3,3')],
        ],
      ],
      [
        'simulation',
        [
          ['the counter moved (pressed)', () => press('add')],
          ['typing 4 numbers', () => typeIn('m', 4)],
          ['typing ≤ 3', () => typeIn('k', 3)],
          ['typing 850 balls', () => typeIn('N', 850)],
        ],
      ],
      [
        'etabli',
        [
          ['the runner to the first line', () => press('run:start')],
          ['the runner one line on', () => press('run:next')],
          ['typing a start of 66 (the machine coughs)', () => typeIn('start', 66)],
          ['typing a start of 65', () => typeIn('start', 65)],
          ['the comparator pressed (« = »)', () => press('op')],
        ],
      ],
    ];
    for (let k = 0; k < keys; k += 1) {
      const [kind, moves] = BENCHES[k];
      await page.locator('[data-k2-end-key]').nth(k).click();
      await page.waitForSelector(
        `[data-tc-lab="${kind}"] [data-kb-scene] [data-drag], [data-tc-lab="${kind}"] [data-kb-scene] [data-press]`,
        { timeout: 15000 },
      );
      let was = await benchText();
      for (const [what, move] of moves) {
        await move();
        await page.waitForTimeout(250);
        const now = await benchText();
        w.check(
          now !== was && (await page.locator('[data-tc-lab-out] .katex').count()) >= 1,
          `fiche bench ${kind}: ${what} changes what it says`,
        );
        was = now;
      }
      w.check(
        (await page.locator('.kb__quest.is-won').count()) === 1,
        `fiche bench ${kind}: its challenge is won by his hand`,
      );
      await w.shot(page, `83-fiche-lab-${kind}`);
      await page.keyboard.press('Escape');
      await page.waitForTimeout(300);
    }
    if (!FROM || FROM === 'court') w.check(keys === 4, `the end: the four windows open with their bench (${keys})`);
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

  // ── a TEACHER opens each stage straight from the map ──
  {
    const { page: tp } = await w.teacher({ uid: 9785, lessonId: LESSON, url: `${lessonUrl(CHAPTER, LESSON)}?monde=1` });
    await tp.waitForFunction(() => window.__k2?.scene(), null, { timeout: 30000 });
    for (const id of ['court', 'halle', 'tournoi', 'atelier']) {
      await tp.locator('[data-k2-map]').click();
      await tp.waitForSelector(`[data-k2-map-stop="${id}"]`);
      const open = await tp.locator(`[data-k2-map-stop="${id}"]:not([disabled])`).count();
      if (id === 'court') await w.shot(tp, '90-teacher-map');
      w.check(open === 1, `teacher: the stop « ${id} » is open on his map from the start`);
      if (!open) {
        await tp.locator('[data-k2-map-close]').click();
        continue;
      }
      await tp.locator(`[data-k2-map-stop="${id}"]`).click();
      await tp.waitForFunction((id) => window.__k2.scene() === id, id, { timeout: 30000 });
      await tp.waitForSelector('[data-k2-place] [data-tc-layer="things"]', { state: 'attached', timeout: 30000 });
      await tp.waitForTimeout(1500);
      w.check(true, `teacher: « ${id} » opens straight from the map`);
      await w.shot(tp, `91-teacher-${id}`);
    }
  }
});
