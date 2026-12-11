// THE WALK OF « Le stand du club sciences » (`science-stand`, lesson `racine-carree-en-probleme`): the whole lesson,
// played on a running vite of this tree, the API doubled in the browser (lib/walk.mjs). Every screen is checked (nothing
// scrolls or is cut, no text under 12 px, no raw formula). The rules of GAME_WORLD.md §0 every 2D lesson keeps: Zéro's
// card covers no control; no voice is cut; a wrong answer is never followed by the right one shown; the map as a
// teacher (every stop) and as a student (the stops reached); the lab opens and closes.
// The voice's highlight (owner, 2026-12-08, « in all lessons »): the word said lights up on Zéro's card and in a
// window, every line said has its text on screen, no line said has timings of another wording.
// The journey: the title → the opening question (answered « oui » by instinct, to see the pair at the end) → the stage
// start (the arrival sign, the iris) → the check-up (kit2d's parcel run, Ligne Express's: the first parcel wrong on
// purpose, the right one never marked after it) → each ride (PURE PLAY since 2026-12-08: no question on the road; the
// arrival sign counts his haul) → « Le panneau carré » (the council's verdict of 2026-12-08: the prediction — 14 and 15
// on purpose, a new fabric dealt —, the ORTHONORMAL lattice by whole metres 5 × 5 and 6 × 6, the loupe by tenths, Hugo's
// 5,5 m frame — 11 on purpose: the half family twice → the repair card —, the rectangular panel) → « Le hauban » (the
// mats unrolled, the pieces dragged with the real mouse into the cable's square, 81 for SA² on purpose, the reverse built by Perigal's dissection, the exact value typed under a √) → « La
// découpe » (one cable, three precisions, the blade; truncations on purpose: too short for the anchor) → the last round (run, sort, the opening problem written) → the end card (the opening answer
// beside the proved one) → the fiche's three benches → `?monde=reglable` and `?monde=zoom` open no former world.
//   E2E_BASE=http://localhost:5173 node apps/web/e2e/science-stand.mjs <outDir>
import { createWalk, lessonUrl } from './lib/walk.mjs';

const LESSON = 'racine-carree-en-probleme';
const CHAPTER = 'nombres_calculs';
const w = createWalk('science-stand');

await w.run(async () => {
  const { page } = await w.student({ uid: 9600, lessonId: LESSON, url: `${lessonUrl(CHAPTER, LESSON)}?monde=1` });
  const until = (fn, arg, timeout = 30000) => page.waitForFunction(fn, arg, { timeout });
  const sayText = () => page.locator('[data-k2-say-text]').innerText();
  const btn = async (id) => {
    const b = page.locator(`[data-k2-btn="${id}"]:not([disabled])`).first();
    await b.waitFor({ timeout: 40000 });
    await b.click();
  };
  const type = async (id, v) => {
    const f = page.locator(`[data-k2-input="${id}"]:not([disabled])`).first();
    await f.waitFor({ timeout: 40000 });
    await f.fill(String(v).replace('.', ','));
  };
  /** A number typed in its field, then « Valider ». */
  const answer = async (id, v) => {
    await type(id, v);
    await btn(`${id}-ok`);
  };
  const reason = async (id) => {
    await page.waitForSelector(`[data-k2-reasons="${id}"]`, { timeout: 40000 });
    await page.evaluate((id) => document.querySelector(`[data-k2-reasons="${id}"]`).k2Right.click(), id);
  };
  const estimate = async () => {
    await page.waitForSelector('[data-k2-estimate] [data-k2-btn]', { timeout: 40000 });
    await page.locator('[data-k2-estimate] [data-k2-btn]').first().click();
  };
  const view = (fn, ...a) =>
    page.evaluate(
      ([fn, a]) => document.querySelector('[data-k2-place]:not([data-k2-place="rush-copy"])')[fn](...a),
      [fn, a],
    );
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
  const frNum = (v) => String(v).replace('.', ',');
  /** A wrong answer, then: the right one is NOT on screen (his value stays, the world says what is wrong with it). */
  const wrongNotFollowedByRight = async (where, right) => {
    await page.waitForTimeout(300);
    const text = await sayText();
    const re = new RegExp(`(^|[^\\d,])${frNum(right).replace(',', '[,.]')}(?![\\d,])`);
    w.check(!re.test(text), `${where}: after a wrong answer, the right one (${frNum(right)}) is not shown`);
  };
  /** The repair card, when a family's second mistake opens one: the square grown, the right writing taken. */
  const repairIfAny = async (where) => {
    const open = await page
      .waitForSelector('[data-ss-repair]', { timeout: 10000 })
      .then(() => true)
      .catch(() => false);
    if (!open) return false;
    await w.shot(page, `${where}-repair`);
    // to its largest square, by HIS hand: the handle pulled to the right edge (a gesture the return replays)
    const hb = await page.locator('[data-ss-repair-handle]').boundingBox();
    const sq = await page.locator('[data-ss-repair-sq]').boundingBox();
    await page.mouse.move(hb.x + hb.width / 2, hb.y + hb.height / 2);
    await page.mouse.down();
    await page.mouse.move(sq.x + sq.width - 2, hb.y + hb.height / 2, { steps: 10 });
    await page.mouse.up();
    await page.waitForSelector('[data-ss-repair-opt="no"]');
    await page.locator('[data-ss-repair-opt="no"]').click();
    w.check(
      await page.locator('[data-ss-repair-opt="no"].is-no').count(),
      `${where}: the repair refuses the wrong writing, which stays on screen`,
    );
    await page.locator('[data-ss-repair-opt="ok"]').click();
    await until(() => !document.querySelector('[data-ss-repair]'));
    return true;
  };
  /** A ride: PURE PLAY (owner, 2026-12-08) — no question on the road; full speed, then the arrival sign and the place. */
  const ride = async (to) => {
    await until(() => window.__k2.scene() === 'ride', null, 60000);
    const plan = await page.evaluate(() => window.__k2.ride());
    w.check(
      plan?.calcs === undefined && (await page.locator('[data-k2-ride-calc], [data-k2-input^="ride"]').count()) === 0,
      `ride to ${to}: pure play, no calculation on the road`,
    );
    if (to === 'panneau') {
      await page.waitForTimeout(2000);
      await w.shot(page, '10-ride');
    }
    await page.evaluate(() => window.__k2.boost(4));
    await until(() => document.querySelector('[data-k2-arrive]')?.textContent, null, 120000);
    const sign = await page.locator('[data-k2-arrive]').innerText();
    w.check(
      /⚡\s*\d+\s*\/\s*\d+/.test(sign),
      `ride to ${to}: the arrival sign counts his haul (${sign.replace(/\s+/g, ' ')})`,
    );
    if (to !== 'rush') await until((id) => window.__k2.scene() === id, to, 60000);
  };
  /**
   * A parcel run (kit2d `testRun.js`, Ligne Express's): each question's answers ride on balloons; he catches the right
   * one. The first one wrong on purpose: it is marked wrong, and the right one is NOT marked after it. Ends at `endSel`.
   */
  const parcelRun = async (where, endSel, shotName) => {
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
        w.check(
          (await page.locator('[data-k2-carrier]').count()) === 0,
          `${where}: the answers ride on parcels, no robot carrier`,
        );
        const wrong = r === 0 ? 1 : 0;
        await page.locator(`[data-k2-parcel="${wrong}"]`).click({ force: true });
        await until((i) => document.querySelector(`[data-k2-parcel="${i}"]`)?.classList.contains('is-wrong'), wrong);
        await page.waitForTimeout(600);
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
        await w.shot(page, shotName);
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
      await until(
        (i) =>
          document.querySelector(`[data-k2-parcel="${i}"]`)?.classList.contains('is-caught') ||
          window.__k2.right() !== i,
        r,
        20000,
      );
      n += 1;
    }
    w.check(n >= 3, `${where}: ${n} questions caught on parcels`);
  };
  /** The voice's highlight: the word said lights up in the text shown for its line (`data-k2-read`), and moves on. */
  const textLights = async (where) => {
    await until(() => window.__k2.voice()?.state === 'speaking', null, 15000);
    await until(() => window.__k2.voice().now !== null, null, 8000);
    const word1 = (await page.evaluate(() => window.__k2.voice())).now;
    const onCard = await page.evaluate(() => Boolean(document.querySelector('[data-k2-read] .k2-w.is-now')));
    await page.waitForTimeout(900);
    const word2 = (await page.evaluate(() => window.__k2.voice())).now;
    w.check(
      onCard && word1 && word2 && word1 !== word2,
      `${where}: its words light up one by one as he says them (« ${word1} » then « ${word2} »)`,
    );
  };
  /**
   * The brevet copy: first a wrong number on purpose (marked, never replaced), then the right fill; then the window —
   * `readKey`: its idea is read by itself, its ⏸ shows, its words light up as said.
   */
  const copy = async (where, shotName, thenWindow = true, readKey = null) => {
    await page.waitForSelector('[data-k2-copy]', { timeout: 60000 });
    const right = await page.evaluate(() => window.__k2.holes());
    w.check(right.length >= 3, `${where}: the copy has holes to fill (${right.length})`);
    const fill = async (wrong) => {
      const inputs = page.locator('[data-k2-copy] [data-k2-hole]');
      let k = 0;
      for (const r of right) {
        if (/^[\d,.]+$/.test(r)) {
          await inputs.nth(k).fill(wrong && k === 0 ? String(Number(r.replace(',', '.')) + 1).replace('.', ',') : r);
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
    const first = page.locator('[data-k2-copy] [data-k2-hole]').first();
    w.check(
      (await first.evaluate((n) => n.classList.contains('is-no'))) && (await first.inputValue()) !== right[0],
      `${where}: a wrong hole is marked and keeps HIS number`,
    );
    await w.shot(page, shotName);
    await noCover(`${where} copy`);
    await fill(false);
    await btn('copy-check');
    if (readKey) {
      await page.waitForSelector('[data-k2-play="idea"]', { timeout: 40000 });
      await until(() => window.__k2.voice().state === 'speaking', null, 15000);
      w.check(
        (await page.locator('[data-k2-play="idea"].is-playing').count()) === 1,
        `window ${readKey}: the idea's button is ⏸ while it is read`,
      );
      await until(() => window.__k2.voice().now !== null, null, 8000);
      const lit = await page.evaluate(
        () => document.querySelector('[data-k2-read] .k2-w.is-now')?.closest('[data-k2-read]')?.dataset.k2Read,
      );
      w.check(
        (lit ?? '').split(' ').includes(`win-${readKey}-idea`),
        `window ${readKey}: the idea's words light up as they are said (${lit})`,
      );
      await w.shot(page, `${shotName}-window-reading`);
    }
    if (thenWindow) await btn('understood');
  };

  // ── the title card, the map, the lab ──
  await until(() => window.__k2?.scene());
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
    await page.locator('[data-k2-labhost] [data-wb-close]').click();
    await until(() => !window.__k2.state().lab);
  }

  // ── the opening question: « oui » by instinct ──
  await btn('start');
  await textLights('the opening question');
  await btn('hook-yes');
  await w.shot(page, '05-hook-answered');
  // ── the stage start (kit2d `ride.js › stageStart`, Ligne Express's): the arrival sign, then the iris opens ──
  await until(() => document.querySelector('[data-k2-arrive]')?.textContent, null, 30000);
  w.check(
    (await page.locator('[data-k2-arrive]').innerText()).trim().length > 3,
    'stage start: the arrival sign before the check-up',
  );
  await w.shot(page, '05b-stage-start');

  // ── the check-up: a run; the first answer wrong on purpose, the right one never shown after it ──
  await btn('check-start');
  await parcelRun('check-up', '[data-k2-btn="check-go"]', '06-check-wrong');
  await btn('check-go');

  // ── « Le panneau carré » (the council's verdict, 2026-12-08): predict, the lattice, the loupe, the reverse, the trap ──
  // the frame's corner dragged by HIS hand to the side c10 (tenths): a gesture, so the return replays it (a test handle
  // set straight into the place would not be on the tape)
  const frameTo = async (c10) => {
    const [[x0, y0], [x1, y1]] = await page.evaluate((c10) => {
      const h = document.querySelector('[data-ss-handle] circle');
      const m = h.ownerSVGElement.getScreenCTM();
      const at = (x, y) => {
        const p = new DOMPoint(x, y).matrixTransform(m);
        return [p.x, p.y];
      };
      const c = c10 / 10;
      const loupe = document.querySelector('[data-k2-place]').ssState().loupe;
      return [
        at(Number(h.getAttribute('cx')), Number(h.getAttribute('cy'))),
        loupe ? at(410 + (c - 4.97) * 500, 594 - (c - 4.97) * 500) : at(56 + c * 80, 630 - c * 80),
      ];
    }, c10);
    await page.mouse.move(x0, y0);
    await page.mouse.down();
    await page.mouse.move(x1, y1, { steps: 10 });
    await page.mouse.up();
    w.check((await view('ssState')).c10 === c10, `panneau: the corner dragged by hand to ${c10 / 10} m`);
  };
  await ride('panneau');
  await page.waitForSelector('[data-k2-input="pa-int-a"]');
  await w.shot(page, '11-panneau');
  await noCover('panneau');
  // the lattice is ORTHONORMAL (owner, 2026-12-08): one px per metre across and up (x ticks: the lowest row)
  const unit = await page.evaluate(() => {
    const t = [...document.querySelectorAll('[data-ss-graph] .k2-tick')].map((n) => [
      n.textContent,
      Number(n.getAttribute('x')),
      Number(n.getAttribute('y')),
    ]);
    const low = Math.max(...t.map((u) => u[2]));
    const xs = t.filter(([s, , y]) => s !== '0' && y === low).map((u) => u[1]);
    const ys = t.filter(([, , y]) => y !== low).map((u) => u[2]);
    return [xs[1] - xs[0], ys[0] - ys[1]];
  });
  w.check(Math.abs(unit[0] - unit[1]) < 0.5, `panneau: the graph is orthonormal (${unit[0]} px across, ${unit[1]} up)`);
  // beat 1, predict: 14 and 15 (the half of 28) on purpose — named as the half, the pair never said, a new fabric dealt
  await type('pa-int-a', 14);
  await type('pa-int-b', 15);
  await btn('pa-int-ok');
  await wrongNotFollowedByRight('panneau, the prediction', 5);
  await w.shot(page, '12-panneau-predict-wrong');
  await page.waitForTimeout(1500);
  const fabric = (await view('ssState')).fabric;
  w.check(fabric !== 28, `panneau: a new fabric dealt after a wrong prediction (${fabric} m²)`);
  await type('pa-int-a', Math.floor(Math.sqrt(fabric)));
  await type('pa-int-b', Math.floor(Math.sqrt(fabric)) + 1);
  await btn('pa-int-ok');
  // beat 2, the lattice: whole metres, too big then the two frames around the fabric; no live decimal area
  await until(() => document.querySelector('[data-k2-place]').ssState().live, null, 40000);
  w.check((await view('ssState')).fabric === 28, 'panneau: the drag is on the 28 m² fabric');
  await frameTo(60);
  await page.waitForTimeout(1500);
  await w.shot(page, '13-panneau-6x6');
  w.check(
    (await page.locator('[data-ss-area]').textContent()).includes('36'),
    'panneau: « 6 × 6 = 36 m² » on the frame',
  );
  await frameTo(50);
  await page.waitForTimeout(1500);
  await w.shot(page, '14-panneau-5x5');
  await type('pa-whole-a', 5);
  await type('pa-whole-b', 6);
  await btn('pa-whole-ok');
  await reason('pa-why');
  await reason('pa-dire');
  // beat 3, the loupe: the band 5–6 grown by the same factor both ways, by tenths
  await until(() => document.querySelector('[data-k2-place]').ssState().loupe, null, 40000);
  await until(() => document.querySelector('[data-k2-place]').ssState().live, null, 40000);
  await frameTo(52);
  await page.waitForTimeout(1200);
  await frameTo(53);
  await page.waitForTimeout(1200);
  w.check((await page.locator('[data-ss-area]').count()) === 0, 'panneau: no live decimal area under the loupe');
  await w.shot(page, '15-panneau-loupe');
  await type('pa-dec-a', 5.2);
  await type('pa-dec-b', 5.3);
  await btn('pa-dec-ok');
  // beat 4, the reverse: 11 (the double of 5,5) on purpose — the half family's second mistake opens its repair
  await answer('pa-rev', 11);
  await wrongNotFollowedByRight('panneau, the reverse', 30.25);
  w.check(await repairIfAny('16-panneau'), 'panneau: the half mistake twice opens its repair');
  await answer('pa-rev', 30.25);
  await reason('pa-trap');
  await copy('panneau', '17-panneau-copy');

  // ── « Le hauban » ──
  await ride('hauban');
  await w.shot(page, '20-hauban');
  // the station (owner, 2026-12-08): the two mats, the cable's square ON [SA] from the start (« the green box must
  // remain in its position »), the mats cut, the square built piece by piece — a piece on a slot of another shape
  // springs back, the right slot never lit. EVERY gesture with the REAL mouse (GAME_WORLD.md §0bis: the owner could not
  // move the pieces while a handle laid them, green)
  const mode = (m) => until((m) => document.querySelector('[data-k2-place]')?.ssMode?.() === m, m, 40000);
  /** The screen point of a polygon's centre (its vertices' mean) or of an element's box centre. */
  const centreOf = (sel) =>
    page.evaluate((sel) => {
      const n = document.querySelector(sel);
      if (!n) return null;
      if (n.points) {
        let x = 0;
        let y = 0;
        for (let k = 0; k < n.points.numberOfItems; k += 1) {
          x += n.points.getItem(k).x;
          y += n.points.getItem(k).y;
        }
        const p = n.ownerSVGElement.createSVGPoint();
        p.x = x / n.points.numberOfItems;
        p.y = y / n.points.numberOfItems;
        const q = p.matrixTransform(n.getScreenCTM());
        return [q.x, q.y];
      }
      const r = n.getBoundingClientRect();
      return [r.left + r.width / 2, r.top + r.height / 2];
    }, sel);
  /** A real drag: the mouse down on `from`, moved in steps, up on `to`. */
  const mouseDrag = async (from, to) => {
    await page.mouse.move(from[0], from[1]);
    await page.mouse.down();
    await page.mouse.move(to[0], to[1], { steps: 14 });
    await page.mouse.up();
  };
  await mode('unroll');
  // undivided until both mats are built (owner, 2026-12-08: « do not divide until building the 2 squares »)
  w.check(
    (await page.locator('[data-ss-frame="placed"]').count()) === 1 &&
      (await page.locator('[data-ss-slot]').count()) === 0 &&
      (await page.locator('[data-ss-ask]').count()) === 1,
    'hauban: the cable’s square lies on [SA] from the start, UNDIVIDED, « ? m² » asked',
  );
  for (const k of ['A', 'S']) {
    await page.waitForTimeout(400);
    await mouseDrag(await centreOf(`[data-ss-roll="${k}"] rect`), await view('ssRollEnd', k));
  }
  await page.waitForTimeout(500);
  w.check((await page.locator('[data-ss-roll]').count()) === 0, 'hauban: both mats unrolled with the mouse');
  await w.shot(page, '21-hauban-mats');
  await mode('build');
  await page.waitForTimeout(600);
  w.check(
    (await page.locator('[data-ss-slot]').count()) === 5,
    'hauban: once the mats are cracked, the square’s lines are drawn (five slots)',
  );
  await w.shot(page, '21b-hauban-divided');
  // a wrong drop with the mouse: the square piece on a triangle's slot springs back, that slot flashes red, alone
  await mouseDrag(await centreOf('[data-ss-piece="c"]'), await centreOf('[data-ss-slot="0"]'));
  await page.waitForTimeout(150);
  w.check((await page.locator('[data-ss-slot].is-no').count()) === 1, 'hauban: the refused slot flashes red, alone');
  await w.shot(page, '22c-hauban-nofit');
  await page.waitForTimeout(500);
  w.check(
    (await view('ssPieces')).every((o) => o.slot === null) &&
      (await page.locator('[data-ss-src][data-ss-taken]').count()) === 0,
    'hauban: the square piece dropped on a triangle came back onto its original',
  );
  for (const [id, slot] of [
    ['t1', 0],
    ['t2', 1],
    ['t3', 2],
    ['t4', 3],
    ['c', 4],
  ]) {
    await page.waitForTimeout(700);
    await mouseDrag(await centreOf(`[data-ss-piece="${id}"]`), await centreOf(`[data-ss-slot="${slot}"]`));
    await page.waitForTimeout(600);
    w.check(
      (await view('ssPieces')).find((o) => o.id === id).slot === slot,
      `hauban: piece ${id} dragged with the mouse onto slot ${slot}`,
    );
    if (id === 't2') {
      await w.shot(page, '22b-hauban-two-laid');
      w.check(
        (await page.locator('[data-ss-built]').count()) === 0 && (await page.locator('[data-ss-ask]').count()) === 1,
        'hauban: no running total while it fills, only « ? m² »',
      );
    }
  }
  await page.waitForTimeout(600);
  await w.shot(page, '22d-hauban-built');
  // the three squares together (owner, 2026-12-08: « the original one and the moved one »): 9 and 36 still on the legs,
  // every piece of theirs marked taken, 45 built from their copies on the cable
  w.check(
    (await page.locator('[data-ss-sq="A"]').count()) === 1 &&
      (await page.locator('[data-ss-sq="S"]').count()) === 1 &&
      (await page.locator('[data-ss-src][data-ss-taken]').count()) === 5,
    'hauban: the two originals stay on the legs, every piece of theirs marked taken',
  );
  w.check(
    /36 \+ 9 = 45/.test(await page.locator('[data-ss-built]').textContent()),
    'hauban: « 36 + 9 = 45 m² » once full',
  );
  await answer('ha-c2', 81); // (3 + 6)²: wrong on purpose
  await wrongNotFollowedByRight('hauban, the built square', 45);
  await answer('ha-c2', 45);
  w.check(await page.locator('[data-k2-field="ha-root"] [data-k2-root]').count(), 'hauban: SA is typed under a √');
  await answer('ha-root', 45);
  await reason('ha-dire');
  await estimate();
  await answer('ha-sq', 10);
  await wrongNotFollowedByRight('hauban, SA²', 52);
  await w.shot(page, '23-hauban-wrong');
  await answer('ha-sq', 52);
  await answer('ha-len', 7.2);
  await reason('ha-why');
  // the reverse (owner, 2026-12-08: « use the same technique of dividing the square to build the small one »): Perigal's
  // cut of the 64 mat, its four pieces TRANSLATED into the corners of the cable's 100, the hole dragged onto [PA]
  await page.waitForSelector('[data-ss-area100]', { timeout: 40000 });
  w.check(
    (await page.locator('[data-ss-slot]').count()) === 0 && (await page.locator('[data-ss-ask]').count()) === 0,
    'hauban, the reverse: the 64 mat and the 100 square, outlines only — no slot, no count inside',
  );
  await w.shot(page, '24a-reverse-start');
  await mode('build');
  await page.waitForTimeout(500);
  w.check((await page.locator('[data-ss-slot]').count()) === 4, 'hauban, the reverse: four corner slots after the cut');
  await w.shot(page, '24b-reverse-cut');
  // a wrong corner with the mouse: p1 on p3's corner springs back
  await mouseDrag(await centreOf('[data-ss-piece="p1"]'), await centreOf('[data-ss-slot="2"]'));
  await page.waitForTimeout(150);
  w.check(
    (await page.locator('[data-ss-slot].is-no').count()) === 1,
    'hauban, the reverse: the wrong corner flashes red',
  );
  await w.shot(page, '24c-reverse-nofit');
  await page.waitForTimeout(500);
  for (const [k, id] of ['p1', 'p2', 'p3', 'p4'].entries()) {
    await page.waitForTimeout(500);
    await mouseDrag(await centreOf(`[data-ss-piece="${id}"]`), await centreOf(`[data-ss-slot="${k}"]`));
    await page.waitForTimeout(500);
    w.check(
      (await view('ssPieces')).find((o) => o.id === id).slot === k,
      `hauban, the reverse: piece ${id} slid (no turn) into its corner ${k}`,
    );
  }
  await page.waitForSelector('[data-ss-hole]', { timeout: 20000 });
  await w.shot(page, '24d-reverse-hole');
  await mode('hole');
  // the hole dropped off target springs back, then onto [PA]'s dashed square: its grid draws in
  await mouseDrag(await centreOf('[data-ss-hole]'), await centreOf('[data-ss-sq="S"]'));
  await page.waitForTimeout(700);
  w.check(
    (await page.locator('[data-ss-hole="placed"]').count()) === 0,
    'hauban, the reverse: the hole off target comes back',
  );
  await mouseDrag(await centreOf('[data-ss-hole]'), await centreOf('[data-ss-sq="A"]'));
  await page.waitForSelector('[data-ss-hole="placed"]', { timeout: 10000 });
  await page.waitForTimeout(900);
  await w.shot(page, '24e-reverse-on-PA');
  await answer('ha-rev', 2); // the lengths subtracted: the add family, second time → its repair
  await wrongNotFollowedByRight('hauban, the reverse', 6);
  await repairIfAny('24-hauban');
  await answer('ha-rev', 6);
  await page.waitForTimeout(400);
  await w.shot(page, '24f-reverse-three-squares');
  await reason('ha-trap');
  await reason('ha-leo');
  // an exact value is a WRITING (owner, 2026-12-08): the field is the radicand of a √, never a bare number
  w.check(
    await page.locator('[data-k2-field="ha-leo-fix"] [data-k2-root]').count(),
    'hauban: the exact value is typed under a √',
  );
  await answer('ha-leo-fix', 45);
  // ── rounding, a beat of the hauban (owner, 2026-12-08: it does not « need a full stage »): √45 = 6,7082… ──
  await page.waitForSelector('[data-ss-calc]', { timeout: 40000 });
  w.check(
    /6,7082/.test(await page.locator('[data-ss-calc]').textContent()),
    'hauban, rounding: the calculator shows the start of √45',
  );
  await answer('ha-r1', 6.71); // two digits at the tenth
  await wrongNotFollowedByRight('hauban, rounding to the tenth', 6.7);
  w.check(/un seul chiffre/.test(await sayText()), 'hauban, rounding: 6,71 at the tenth has one digit too many');
  await answer('ha-r1', 6.7);
  await answer('ha-r2', 6.7); // the digits cut at the hundredth: truncation
  await wrongNotFollowedByRight('hauban, rounding to the hundredth', 6.71);
  w.check(/sans regarder celui qui suit/.test(await sayText()), 'hauban, rounding: truncation is named');
  await w.shot(page, '25a-hauban-rounding');
  await answer('ha-r2', 6.71);
  await copy('hauban', '25-hauban-copy', true, 'pythagore');
  // the rounding's window follows Pythagoras's
  await page.waitForTimeout(800);
  await btn('understood');

  // ── the last round: on the road, the sort, the opening problem written ──
  await ride('rush');
  await btn('rush-start');
  await parcelRun('the last round', '[data-k2-reasons="rush-sort-0"]', '40-rush-run');
  for (let k = 0; k < 4; k += 1) await reason(`rush-sort-${k}`);
  await copy('the last round', '41-rush-copy', false);
  await until(() => window.__k2.scene() === 'end', null, 60000);
  w.check(await page.locator('[data-k2-end-pair]').count(), 'the end: the opening answer beside the proved one');
  await w.shot(page, '42-end');

  // ── the fiche's benches (owner, 2026-12-11): each window's own objects, moved by hand and typed ──
  const benchText = () =>
    page.evaluate(() =>
      ['[data-kb-formula]', '[data-kb-scene]', '[data-kb-say]']
        .map((q) => document.querySelector(q).textContent)
        .join(),
    );
  const pull = async (sel, dx, dy = 0) => {
    const b = await page.locator(sel).first().boundingBox();
    const [x, y] = [b.x + b.width / 2, b.y + b.height / 2];
    await page.mouse.move(x, y);
    await page.mouse.down();
    await page.mouse.move(x + dx, y + dy, { steps: 8 });
    await page.mouse.up();
  };
  const BENCHES = [
    [
      'square',
      [
        ['pulling the square’s corner', () => pull('[data-drag="c"]', 30, -30)],
        [
          'typing a side of 5 m',
          () => page.fill('[data-ss-lab-side]', '5').then(() => page.press('[data-ss-lab-side]', 'Enter')),
        ],
      ],
    ],
    [
      'tiles',
      [
        ['pulling the anchor', () => pull('[data-drag="b"]', 60)],
        [
          'typing the mast, 3 m',
          () => page.fill('[data-ss-lab-a]', '3').then(() => page.press('[data-ss-lab-a]', 'Enter')),
        ],
        [
          'typing the anchor, 4 m',
          () => page.fill('[data-ss-lab-b]', '4').then(() => page.press('[data-ss-lab-b]', 'Enter')),
        ],
      ],
    ],
    [
      'ruler',
      [
        ['choosing the hundredth', () => page.locator('[data-kb-scene] [data-press="p:2"]').click()],
        ['laying the blade on the upper end', () => pull('[data-drag="blade"]', 400)],
      ],
    ],
  ];
  for (const [k, [kind, moves]] of BENCHES.entries()) {
    await page.locator('[data-k2-end-key]').nth(k).click();
    await page.waitForSelector(`[data-ss-lab="${kind}"] [data-kb-scene] [data-drag]`);
    let was = await benchText();
    for (const [what, move] of moves) {
      await move();
      await page.waitForTimeout(150);
      const now = await benchText();
      w.check(
        now !== was && (await page.locator('[data-ss-lab-out] .katex').count()) >= 1,
        `fiche bench ${kind}: ${what} changes what it says`,
      );
      was = now;
    }
    w.check(
      (await page.locator('.kb__quest.is-won').count()) === 1,
      `fiche bench ${kind}: its challenge is won by his hand`,
    );
    await w.shot(page, `43-fiche-lab-${kind}`);
    await page.keyboard.press('Escape');
    await page.waitForTimeout(300);
  }
  await noCut('the whole lesson');
  // owner, 2026-12-08: the highlight works in every lesson — every line said had its text on screen to light up, and
  // its timings are those of its own words (a line rewritten waits for its clip to be made again)
  const v = await page.evaluate(() => window.__k2.voice());
  w.check(
    v.unread.length === 0,
    `voice: every line said had its text on screen to light up (${v.unread.join(' ') || 'all'})`,
  );
  // no STALE clip at all (owner, 2026-12-08: a clip said « 45 » where the screen read 30,25): a clip made for another
  // text is never played, and the lesson is not done until every one is made again
  w.check(v.stale.length === 0, `voice: no stale clip (${v.stale.join(' ') || 'none'})`);
  // what a card showed with no line (a sentence built on his numbers may; a FIXED one must not — SOUND.md §7)
  console.log(`voice: ${v.misses.length} card texts without a line${v.misses.map((t) => `\n  « ${t} »`).join('')}`);
  console.log(`voice: ${v.untimed.length} lines without timings: ${v.untimed.join(' ')}`);

  // a lesson has ONE world (founder, 2026-12-10): the word of a former world opens NO world — the lesson's home
  for (const word of ['reglable', 'zoom']) {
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
