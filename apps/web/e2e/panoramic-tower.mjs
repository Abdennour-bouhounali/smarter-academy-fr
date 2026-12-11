// THE WALK OF « La tour panoramique » (`panoramic-tower`, lesson `fonction-affine`): played on a running vite of this tree, the API doubled in the
// browser (lib/walk.mjs). Every screen is checked (nothing scrolls or is cut, no text under 12 px, no raw formula). The
// rules of GAME_WORLD.md §0 every 2D lesson keeps: Zéro's card covers no control; no voice is cut; a wrong answer is
// never followed by the right one shown; the map as a teacher (every stop) and as a student (the stops reached); the lab
// opens and closes; the stage start, the check-up's parcel run and the ride (pure play) are kit2d's (Ligne Express's);
// the voice's words light up in the text shown for each line, and no line said has timings of another wording.
// EVERY GESTURE IS WALKED WITH THE REAL MOUSE AT LEAST ONCE (`mouseDrag`, page.mouse — never only a test handle: the
// owner could not move the hauban's pieces while a handle laid them, green; GAME_WORLD.md §0bis).
// The three places: « L’ascenseur de verre » (the lever held, the column rebuilt with copies, the plate typed), « La
// façade lumineuse » (two lights, the step copied along the wire, Clara's light, the signs' board), « Le monte-charge »
// (the tape and the stopwatch hooked on the readings, a then b typed). Then the last round and a TEACHER's session that
// opens each stage from the map. `PT_FROM=verre|facade|monte|rush|teacher` starts the walk there (a dev shortcut).
//   E2E_BASE=http://localhost:5173 node apps/web/e2e/panoramic-tower.mjs <outDir>
import { createWalk, lessonUrl } from './lib/walk.mjs';

const LESSON = 'fonction-affine';
const CHAPTER = 'organisation_gestion_donnees_fonctions';
const w = createWalk('panoramic-tower');
/**
 * UNTIL `npm run generate:lesson-index` IS RUN (a shared generated file the main session owns), the index still names
 * the lesson's old world: the walk serves the index with this lesson's world named as its pack names it. A no-op once
 * the index is generated again.
 */
const indexAsThePackSays = async (page) => {
  await page.context().route('**/lessonIndex.generated.json*', async (route) => {
    const res = await route.fetch();
    const body = (await res.text()).replace(
      /(\\?"id\\?":\s*\\?"fonction-affine\\?"[^\n]*?\\?"world\\?":\s*\\?")tunable-world/,
      '$1panoramic-tower',
    );
    await route.fulfill({ response: res, body });
  });
  await page.reload({ waitUntil: 'domcontentloaded' });
};

await w.run(async () => {
  const { page } = await w.student({ uid: 9600, lessonId: LESSON, url: `${lessonUrl(CHAPTER, LESSON)}?monde=1` });
  await indexAsThePackSays(page);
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
  /** The screen point of an SVG polygon's centre (its vertices' mean), or of an element's box centre. */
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

  const FROM = process.env.PT_FROM ?? '';
  const ORDER = ['', 'verre', 'facade', 'monte', 'rush', 'teacher'];
  const from = (id) => ORDER.indexOf(FROM) <= ORDER.indexOf(id);
  const btn = async (id) => {
    const b = page.locator(`[data-k2-btn="${id}"]:not([disabled])`).first();
    await b.waitFor({ timeout: 60000 });
    await b.click();
  };
  const type = async (id, v) => {
    const f = page.locator(`[data-k2-input="${id}"]:not([disabled])`).first();
    await f.waitFor({ timeout: 60000 });
    await f.fill(String(v).replace('.', ','));
  };
  const reason = async (id, wrongFirst = false) => {
    await page.waitForSelector(`[data-k2-reasons="${id}"]`, { timeout: 60000 });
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
  const view = (fn, ...a) =>
    page.evaluate(
      ([fn, a]) => document.querySelector('[data-k2-place]:not([data-k2-place="rush-copy"])')[fn](...a),
      [fn, a],
    );
  /** A point of the place's viewBox → the screen. */
  const pt = (X, Y) =>
    page.evaluate(
      ([X, Y]) => {
        const svg = document.querySelector('[data-pt-layer="grid"]').ownerSVGElement;
        const p = svg.createSVGPoint();
        p.x = X;
        p.y = Y;
        const q = p.matrixTransform(svg.getScreenCTM());
        return [q.x, q.y];
      },
      [X, Y],
    );
  const frame = (U, ox, oy) => ({
    px: (x) => ox + U * x,
    py: (y) => oy - U * y,
    at: (x, y) => pt(ox + U * x, oy - U * y),
  });
  const FV = frame(34, 336, 656);
  const FF = frame(32, 336, 560);
  const click = async (p) => {
    await page.mouse.move(p[0], p[1]);
    await page.mouse.down();
    await page.mouse.up();
  };
  const orthonormal = async (where) => {
    const u = await page.evaluate(() => {
      const xs = [...document.querySelectorAll('[data-pt-xtick]')].map((n) => [
        Number(n.dataset.ptXtick),
        n.getBoundingClientRect(),
      ]);
      const ys = [...document.querySelectorAll('[data-pt-ytick]')].map((n) => [
        Number(n.dataset.ptYtick),
        n.getBoundingClientRect(),
      ]);
      const dx =
        (xs.at(-1)[1].left + xs.at(-1)[1].width / 2 - xs[0][1].left - xs[0][1].width / 2) / (xs.at(-1)[0] - xs[0][0]);
      const dy = (ys[0][1].top - ys.at(-1)[1].top) / (ys.at(-1)[0] - ys[0][0]);
      const g = document.querySelector('[data-pt-grid]').getBoundingClientRect();
      return [dx, dy, g.width, g.height];
    });
    w.check(
      Math.abs(u[0] - Math.abs(u[1])) < 0.6,
      `${where}: the graph is orthonormal (${u[0].toFixed(1)} px a second, ${Math.abs(u[1]).toFixed(1)} px a level)`,
    );
    const ratio = u[3] / u[2];
    w.check(
      ratio > 0.75 && ratio < 1.4,
      `${where}: the frame is near-square (${Math.round(u[2])} × ${Math.round(u[3])})`,
    );
  };
  const dark = async (where) => {
    const bad = await page.evaluate(() => {
      const lum = (c) => {
        const m = c.match(/[\d.]+/g)?.map(Number);
        if (!m || (m.length > 3 && m[3] < 0.5)) return 1;
        return (0.299 * m[0] + 0.587 * m[1] + 0.114 * m[2]) / 255;
      };
      return [...document.querySelectorAll('.k2-dock, .pt-q, .pt-board, .pt-table, .k2-copy, .pt-plate')]
        .filter((n) => n.offsetParent && lum(getComputedStyle(n).backgroundColor) < 0.5)
        .map((n) => n.className);
    });
    w.check(
      bad.length === 0,
      `${where}: the console and its cards are light${bad.length ? ` (${bad.join(' | ')})` : ''}`,
    );
  };
  /** Every line, wire and dotted path ends INSIDE its grid's frame, and is drawn under the frame's clip. */
  const inFrame = async (where) => {
    const out = await page.evaluate(() => {
      const bad = [];
      let n = 0;
      document.querySelectorAll('[data-pt-line], [data-pt-path]').forEach((el) => {
        const g = el.ownerSVGElement.querySelector('[data-pt-grid]');
        const [x0, y0, w, h] = ['x', 'y', 'width', 'height'].map((k) => Number(g.getAttribute(k)));
        const pts = el.points
          ? [...el.points].map((q) => [q.x, q.y])
          : [
              [Number(el.getAttribute('x1')), Number(el.getAttribute('y1'))],
              [Number(el.getAttribute('x2')), Number(el.getAttribute('y2'))],
            ];
        n += 1;
        if (!el.closest('[clip-path]')) bad.push('no clip');
        pts.forEach(([x, y]) => {
          if (x < x0 - 0.6 || x > x0 + w + 0.6 || y < y0 - 0.6 || y > y0 + h + 0.6)
            bad.push(`${x.toFixed(0)},${y.toFixed(0)}`);
        });
      });
      return { bad, n };
    });
    w.check(
      out.bad.length === 0,
      `${where}: every line stays inside the grid's frame, clipped to it (${out.n} drawn${out.bad.length ? `; ${out.bad.join(' ')}` : ''})`,
    );
  };
  /** The shaft's name is never under the cabin. */
  const labelFree = async (where) => {
    const r = await page.evaluate(() => {
      const a = document.querySelector('[data-pt-shaft-name]')?.getBoundingClientRect();
      const c = document.querySelector('[data-pt-cabin]');
      const b = c?.getBoundingClientRect();
      if (!a || !b) return null;
      return {
        hit: !(a.right <= b.left || a.left >= b.right || a.bottom <= b.top || a.top >= b.bottom),
        level: c.dataset.ptCabin,
      };
    });
    w.check(r && !r.hit, `${where}: the shaft's name is not covered by the cabin (cabin at level ${r?.level})`);
  };
  /** No verdict of an answer he has replaced stays on Zéro's card. */
  const noOldVerdict = async (where) => {
    const on = await page.evaluate(() => Boolean(document.querySelector('[data-k2-say].is-bad.is-on')));
    w.check(!on, `${where}: the verdict of the answer before is gone`);
  };
  const ride = async (to) => {
    await until(() => window.__k2.scene() === 'ride', null, 60000);
    w.check(
      (await page.locator('[data-k2-ride-calc], [data-k2-input^="ride"]').count()) === 0,
      `ride to ${to}: pure play, no calculation on the road`,
    );
    if (to === 'verre') {
      await page.waitForTimeout(2500);
      await w.shot(page, '10-ride');
    }
    await page.evaluate(() => window.__k2.boost(4));
    await until(() => document.querySelector('[data-k2-arrive]')?.textContent, null, 120000);
    if (to !== 'rush') await until((id) => window.__k2.scene() === id, to, 60000);
  };
  /** The brevet copy: a wrong first hole on purpose (marked, HIS value kept), then the right fill; then the window. */
  const copy = async (where, shotName, windows = 1) => {
    await page.waitForSelector('[data-k2-copy]', { timeout: 90000 });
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
  if (from('')) {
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
      w.check(true, 'the lab opens and closes');
    }
    await btn('start');
    await page.waitForSelector('[data-k2-card="hook"]', { timeout: 30000 });
    if (!process.env.PT_NOVOICE) await textLights('the opening question');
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
    await ride('verre');
  } else if (FROM !== 'teacher') await page.evaluate((id) => window.__k2.jump(id), FROM);

  // ── « L’ascenseur de verre »: h(x) = 2x + 3 ──
  if (from('verre')) {
    await until(() => document.querySelector('[data-k2-place]')?.ptState?.().live, null, 60000);
    await page.waitForTimeout(600);
    await w.shot(page, '11-verre');
    await noCover('verre');
    await dark('verre');
    await orthonormal('verre');
    // the cabin is as tall as a person: its box against Mme Lambert's
    const tall = await page.evaluate(() => {
      const c = document.querySelector('[data-pt-cabin]').getBoundingClientRect().height;
      const p = document.querySelector('[data-pt-person]')?.getBoundingClientRect().height ?? 0;
      return [c, p];
    });
    w.check(
      tall[1] > 0 && tall[0] / tall[1] > 0.8 && tall[0] / tall[1] < 1.6,
      `verre: the cabin is a person's size (${Math.round(tall[0])} px, a person ${Math.round(tall[1])} px)`,
    );
    // the lever HELD with the real mouse until the clock passes the second wanted, then let go
    const lever = await centreOf('.pt-lever__knob');
    const hold = async (sec) => {
      await until(() => {
        const s = document.querySelector('[data-k2-place]').ptState();
        return s.live && !s.riding;
      });
      await page.mouse.move(lever[0], lever[1]);
      await page.mouse.down();
      await until((sec) => document.querySelector('[data-k2-place]').ptState().t >= sec - 0.3, sec, 20000);
      await page.mouse.up();
      await until((sec) => document.querySelector('[data-k2-place]').ptState().stops.includes(sec), sec, 20000);
    };
    await hold(1);
    w.check(
      (await view('ptState')).stops.includes(1),
      'verre: the lever held with the mouse, let go: the cabin stops at 1 s',
    );
    await page.waitForTimeout(500);
    await w.shot(page, '12-verre-stop1');
    await hold(3);
    await w.shot(page, '13-verre-stop3');
    // BUILD: copies of the glass's two pieces, on the graph at 4 s
    await until(() => document.querySelector('[data-k2-place]').ptState().mode === 'build', null, 60000);
    await page.waitForTimeout(500);
    await w.shot(page, '14-verre-build');
    const gold = () => pt(319, FV.py(1.5));
    const blue = () => pt(319, FV.py(4));
    await mouseDrag(await blue(), await pt(FV.px(10), FV.py(12)));
    await page.waitForTimeout(300);
    w.check((await view('ptState')).placed === 0, 'verre, the build: a copy dropped far from the column is not laid');
    await mouseDrag(await gold(), await pt(FV.px(4), FV.py(1.5)));
    w.check(
      (await view('ptState')).placed === 1,
      'verre, the build: the gold block copied onto the column with the mouse',
    );
    w.check(
      (await page.locator('[data-pt-orig="gold"]').count()) === 1,
      'verre, the build: the original gold block stays on the glass',
    );
    await mouseDrag(await gold(), await pt(FV.px(4), FV.py(5)));
    await page.waitForTimeout(300);
    w.check((await view('ptState')).placed === 1, 'verre, the build: the start is not counted twice');
    await mouseDrag(await blue(), await pt(FV.px(4), FV.py(4)));
    w.check((await view('ptState')).placed === 2, 'verre, the build: a blue panel copied with the mouse');
    await w.shot(page, '15-verre-build-two');
    for (let k = 0; k < 3; k += 1) {
      await page.waitForTimeout(250);
      await click(await blue());
    }
    w.check((await view('ptState')).placed === 5, 'verre, the build: 3 + 4 × 2 laid (a click lays a copy too)');
    w.check((await page.locator('[data-pt-orig="blue"]').count()) === 1, 'verre, the build: the original panel stays');
    await page.waitForTimeout(800);
    await w.shot(page, '16-verre-built');
    // the plate: a and b exchanged on purpose
    await type('ve-a', 3);
    await type('ve-b', 2);
    await w.shot(page, '17-verre-plate');
    await noCover('verre, the plate');
    await btn('ve-plate-ok');
    await page.waitForTimeout(400);
    w.check(
      (await page.locator('[data-k2-input="ve-a"]').inputValue()) === '3' &&
        !/2\s*x\s*\+\s*3|2 × x \+ 3/.test(await sayText()),
      'verre, the plate: his numbers stay, the right formula is not shown',
    );
    await w.shot(page, '17b-verre-plate-wrong');
    await type('ve-a', 2);
    await type('ve-b', 3);
    await btn('ve-plate-ok');
    await reason('ve-dire', true);
    // prévoir: by eye, then 10 = 2 × 5 (the start forgotten): HIS mark stays, a new duration is dealt
    await page.waitForSelector('[data-k2-estimate] [data-k2-btn]', { timeout: 60000 });
    await w.shot(page, '18-verre-estimate');
    await page.locator('[data-k2-estimate] [data-k2-btn]').first().click();
    await type('ve-predict', 10);
    await btn('ve-predict-ok');
    await page.waitForSelector('[data-pt-mine="10"]');
    await until(() => !document.querySelector('[data-k2-place]').ptState().riding);
    await page.waitForTimeout(500);
    await wrongNotFollowedByRight('verre, the prediction', 13);
    await w.shot(page, '19-verre-predict-wrong');
    await labelFree('verre, the cabin at level 13');
    await until(() => document.querySelector('[data-pt-q]')?.textContent.includes('6'), null, 60000);
    await noOldVerdict('verre, a new duration dealt');
    await type('ve-predict', 15);
    await btn('ve-predict-ok');
    await until(() => document.querySelector('[data-pt-cabin]').dataset.ptCabin === '15', null, 30000);
    await labelFree('verre, the cabin at its highest stop');
    await w.shot(page, '19b-verre-highest');
    await reason('ve-why');
    // the reverse: 3 s on purpose (level 9, not 7): the cabin goes to HIS second
    await type('ve-reverse', 3);
    await btn('ve-reverse-ok');
    await until(() => !document.querySelector('[data-k2-input="ve-reverse"]').disabled, null, 30000);
    w.check(!/\b2 s\b/.test(await sayText()), 'verre, the reverse: after a wrong second, the right one is not said');
    await w.shot(page, '20-verre-reverse-wrong');
    await type('ve-reverse', 2);
    await btn('ve-reverse-ok');
    await page.waitForSelector('[data-k2-reasons="ve-trap"]', { timeout: 60000 });
    await page.waitForTimeout(400);
    await w.shot(page, '21-verre-trap');
    await reason('ve-trap');
    await page.waitForSelector('[data-k2-reasons="ve-clara"]', { timeout: 60000 });
    await w.shot(page, '22-verre-clara');
    await reason('ve-clara');
    await copy('verre', '23-verre-copy');
    await noCut('verre');
  }

  // ── « La façade lumineuse »: two lights, the step, Clara, the signs ──
  if (from('facade')) {
    if (FROM !== 'facade') await ride('facade');
    const state = () => view('ptState');
    const ready = () =>
      until(
        () => {
          const s = document.querySelector('[data-k2-place]')?.ptState?.();
          return s?.live && !s.riding && s.lights.length === 0;
        },
        null,
        90000,
      );
    const light = async (x, y) => click(await FF.at(x, y));
    await ready();
    await page.waitForTimeout(500);
    await w.shot(page, '30-facade');
    await orthonormal('facade');
    await dark('facade');
    w.check(
      (await page.locator('[data-pt-ytick="-4"]').count()) === 1,
      'facade: the shaft goes under the ground (level −4)',
    );
    // trip 1 (x + 4): a light at the tower's foot on purpose
    await light(0, 0);
    await light(5, 9);
    w.check((await state()).lights.length === 2, 'facade: two lights planted with the mouse, each on a crossing');
    await w.shot(page, '31-facade-wire-wrong');
    await noCover('facade');
    await btn('fa-start');
    await until(() => document.querySelectorAll('[data-pt-dot]').length >= 3, null, 30000);
    await w.shot(page, '32-facade-off');
    await ready();
    await noOldVerdict('facade, a new trip dealt');
    await w.shot(page, '32b-facade-new-trip');
    let trip = (await state()).trip;
    // the next trip: a light planted one level too low, then DRAGGED onto its crossing
    await light(1, trip[0] + trip[1]);
    await light(4, 4 * trip[0] + trip[1] - 1);
    await mouseDrag(await FF.at(4, 4 * trip[0] + trip[1] - 1), await FF.at(4, 4 * trip[0] + trip[1]));
    w.check(
      (await state()).lights[1][1] === 4 * trip[0] + trip[1],
      'facade: a light dragged with the mouse snaps to the next crossing',
    );
    await w.shot(page, '33-facade-wire');
    await btn('fa-start');
    await page.waitForTimeout(2500);
    await w.shot(page, '34-facade-riding');
    await noOldVerdict('facade, the next trip riding');
    await inFrame('facade, a trip riding');
    await until(() => !document.querySelector('[data-k2-place]').ptState().riding, null, 30000);
    await labelFree('facade, the cabin at its highest stop');
    await inFrame('facade, the wire to the top of the grid');
    await w.shot(page, '34b-facade-top');
    await ready();
    // the second demand needs a light at 0 s: once without, then with
    trip = (await state()).trip;
    await light(1, trip[0] + trip[1]);
    await light(3, 3 * trip[0] + trip[1]);
    await btn('fa-start');
    await ready();
    trip = (await state()).trip;
    await light(0, trip[1]);
    await light(3, 3 * trip[0] + trip[1]);
    await w.shot(page, '35-facade-zero');
    await btn('fa-start');
    // BUILD: the step copied along the wire
    await until(() => document.querySelector('[data-k2-place]').ptState().steps !== null, null, 90000);
    await page.waitForTimeout(500);
    const [a, b] = (await state()).trip;
    await w.shot(page, '36-facade-step');
    const orig = () => FF.at(0.5, b + a / 2);
    await mouseDrag(await orig(), await FF.at(12, 11));
    await page.waitForTimeout(300);
    w.check((await state()).steps === 0, 'facade, the step: a copy dropped far from the wire is not laid');
    await mouseDrag(await orig(), await FF.at(1.5, b + a + a / 2));
    w.check((await state()).steps === 1, 'facade, the step: a copy laid along the wire with the mouse');
    await mouseDrag(await orig(), await FF.at(3.5, b + 3 * a + a / 2));
    w.check((await state()).steps === 2, 'facade, the step: a second copy, further along');
    await w.shot(page, '37-facade-step-two');
    for (let k = 0; k < 2; k += 1) {
      await page.waitForTimeout(250);
      await click(await orig());
    }
    w.check((await state()).steps === 4, 'facade, the step: four copies, the original stays');
    await page.waitForTimeout(600);
    await w.shot(page, '38-facade-steps');
    await reason('fa-dire');
    await page.waitForSelector('[data-k2-reasons="fa-clara"]', { timeout: 60000 });
    await w.shot(page, '39-facade-clara');
    await reason('fa-clara', true);
    // Clara's light dragged up the shaft: too low once, then on the cabin's level
    await until(() => document.querySelector('[data-pt-light].is-live'), null, 60000);
    await mouseDrag(await FF.at(0, 0), await FF.at(0, 2));
    await page.waitForTimeout(400);
    w.check(!/\b4\b/.test(await sayText()), 'facade, Clara: after a wrong level, the right one is not said');
    await w.shot(page, '40-facade-clara-low');
    await mouseDrag(await FF.at(0, 2), await FF.at(0, 4));
    await page.waitForSelector('[data-k2-btn="understood"]', { timeout: 90000 });
    await page.waitForTimeout(700);
    await w.shot(page, '41-facade-window-droite');
    await btn('understood');
    // the signs: the first board wrong on both controls, then right until three trips are read
    let wrong = true;
    for (let n = 0; n < 8; n += 1) {
      const at = await page
        .waitForFunction(
          () =>
            document.querySelector('[data-k2-reasons="fa-direb"]')
              ? 'done'
              : document.querySelector('[data-pt-board]') &&
                  !document.querySelector('[data-k2-btn="fa-signs-go"]')?.dataset.ran &&
                  !document.querySelector('[data-k2-place]').ptState().riding
                ? 'board'
                : null,
          null,
          { timeout: 90000 },
        )
        .then((h) => h.jsonValue());
      if (at === 'done') break;
      const [sa, sb] = (await state()).shown;
      const up = sa > 0 !== wrong;
      const above = sb > 0 !== wrong;
      await page.locator(`[data-pt-switch="a"] [data-pt-opt="${up ? 'up' : 'down'}"]`).click();
      await page.locator(`[data-pt-switch="b"] [data-pt-opt="${above ? 'above' : 'under'}"]`).click();
      if (n === 1) await noOldVerdict('facade, the signs: a new line dealt');
      await inFrame(`facade, the signs ${n}`);
      if (n < 2) {
        await w.shot(page, `42-facade-signs-${n}`);
        await noCover('facade, the signs');
        await dark('facade, the signs');
      }
      await btn('fa-signs-go');
      if (wrong) {
        await until(() => document.querySelectorAll('[data-pt-dot]').length >= 2, null, 30000);
        await page.waitForTimeout(1200);
        await w.shot(page, '43-facade-signs-wrong');
      }
      wrong = false;
    }
    await reason('fa-direb');
    await page.waitForSelector('[data-k2-reasons="fa-trap"]', { timeout: 60000 });
    await page.waitForTimeout(400);
    await w.shot(page, '44-facade-trap');
    await inFrame('facade, the trap');
    await labelFree('facade, the cabin at the lowest level');
    await reason('fa-trap');
    await copy('facade', '45-facade-copy');
    await noCut('facade');
  }

  // ── « Le monte-charge »: the tape, the stopwatch, a then b ──
  if (from('monte')) {
    if (FROM !== 'monte') await ride('monte');
    const state = () => view('ptState');
    const live = () => until(() => document.querySelector('[data-k2-place]')?.ptState?.().live, null, 90000);
    const TAPE_X = 348;
    const RAIL_Y = 694;
    /** The tape and the stopwatch hooked with the mouse: each END first (it lies over the start on a shared hook). */
    const hook = async ({ x1, y1, x2, y2 }) => {
      await mouseDrag(await pt(TAPE_X, FV.py(y1)), await pt(TAPE_X, FV.py(y2)));
      await mouseDrag(await pt(TAPE_X, FV.py(0)), await pt(TAPE_X, FV.py(y1)));
      await mouseDrag(await pt(FV.px(x1), RAIL_Y), await pt(FV.px(x2), RAIL_Y));
      await mouseDrag(await pt(FV.px(0), RAIL_Y), await pt(FV.px(x1), RAIL_Y));
    };
    await live();
    await page.waitForTimeout(500);
    await w.shot(page, '50-monte');
    await orthonormal('monte');
    await dark('monte');
    await noCover('monte');
    // the linear habit on purpose: the tools left as they lie (from the ground, from 0 s): 5 ÷ 2
    await type('mo-a', 2.5);
    await btn('mo-a-ok');
    await until(() => !document.querySelector('[data-k2-input="mo-a"]').disabled, null, 40000);
    w.check(
      (await page.locator('[data-k2-input="mo-a"]').inputValue()) === '2,5' &&
        !/\b2 niveaux par seconde\b/.test(await sayText()),
      'monte: after the linear quotient, his number stays and the right pace is not said',
    );
    await w.shot(page, '51-monte-linear');
    await inFrame('monte, the cabin he sent');
    await labelFree('monte, the cabin at level 15');
    let p = (await state()).p;
    await hook(p);
    let s = await state();
    w.check(
      s.tape[0] === p.y1 && s.tape[1] === p.y2 && s.watch[0] === p.x1 && s.watch[1] === p.x2,
      `monte: the tape and the stopwatch hooked on the two readings with the mouse (${s.tape} ; ${s.watch})`,
    );
    await w.shot(page, '52-monte-hooked');
    await type('mo-a', 2);
    await btn('mo-a-ok');
    await page.waitForTimeout(500);
    await noOldVerdict('monte, the right pace running');
    await page.waitForTimeout(1300);
    await inFrame('monte, the right pace');
    await w.shot(page, '53-monte-pace');
    await reason('mo-dire');
    await type('mo-b', 5);
    await btn('mo-b-ok');
    await until(() => !document.querySelector('[data-k2-input="mo-b"]').disabled, null, 40000);
    await w.shot(page, '54-monte-start-wrong');
    await type('mo-b', 1);
    await btn('mo-b-ok');
    // a cabin going down: the tape reads −8
    await until(() => document.querySelector('[data-k2-input="mo-da"]'), null, 90000);
    await live();
    p = (await state()).p;
    await hook(p);
    w.check(
      (await page.locator('[data-pt-tape]').getAttribute('data-pt-tape')) === String(p.y2 - p.y1),
      `monte, going down: the tape points down and reads ${p.y2 - p.y1}`,
    );
    await w.shot(page, '55-monte-down');
    await type('mo-da', '-2');
    w.check(
      (await page.locator('[data-k2-input="mo-da"]').inputValue()) === '-2',
      'monte, going down: the minus sign is typed',
    );
    await btn('mo-da-ok');
    await type('mo-db', 14);
    await btn('mo-db-ok');
    await until(() => document.querySelector('[data-k2-input="mo-rb"]'), null, 90000);
    await page.waitForTimeout(400);
    await w.shot(page, '56-monte-reverse');
    await type('mo-rb', 3);
    await btn('mo-rb-ok');
    await page.waitForSelector('[data-k2-reasons="mo-clara"]', { timeout: 90000 });
    await w.shot(page, '57-monte-clara');
    await inFrame('monte, Clara');
    await labelFree('monte, Clara');
    await reason('mo-clara');
    await copy('monte', '58-monte-copy');
    await noCut('monte');
  }

  // ── the last round: the run, the sort, the opening problem written ──
  if (from('rush')) {
    if (FROM !== 'rush') await ride('rush');
    await btn('rush-start');
    await parcelRun('the last round', '[data-k2-reasons="rush-sort-0"]');
    await w.shot(page, '60-rush-sort');
    for (let k = 0; k < 4; k += 1) await reason(`rush-sort-${k}`);
    await copy('the last round', '61-rush-copy', 0);
    await until(() => window.__k2.scene() === 'end', null, 60000);
    w.check(await page.locator('[data-k2-end-pair]').count(), 'the end: the opening answer beside the proved one');
    await w.shot(page, '62-end');
    const keys = await page.locator('[data-k2-end-key]').count();
    for (let k = 0; k < keys; k += 1) {
      await page.locator('[data-k2-end-key]').nth(k).click();
      await page.waitForSelector('[data-pt-lab-x]', { timeout: 15000 });
      await page.locator('[data-pt-lab-x]').fill(k === 0 ? '3' : '2');
      await page.locator('[data-pt-lab-x]').press('Enter'); // a typed number is judged on a pause or Enter
      await page.waitForTimeout(250);
      await w.shot(page, `63-fiche-lab-${k}`);
      await inFrame(`the fiche's lab ${k}`);
      // the bench answers his hand: the time slid, a point carried, the line's start lowered, a stopwatch moved
      const said = () => page.locator('[data-pt-lab-out]').innerText();
      const before = await said();
      const [grip, dx, dy] = [
        ['x', 84, 0],
        ['p:2', -84, -42],
        ['b', 0, 105],
        ['r:2', -42, 0],
      ][k];
      const g = await page.locator(`[data-kb-scene] [data-drag="${grip}"]`).boundingBox();
      const from = [g.x + g.width / 2, g.y + g.height / 2];
      await mouseDrag(from, [from[0] + dx, from[1] + dy]);
      w.check((await said()) !== before, `the bench ${k + 1}: the scene answers his hand`);
      await w.shot(page, `64-fiche-lab-${k}-moved`);
      await page.locator('[data-kb-case]').last().click();
      await page.waitForTimeout(200);
      w.check(
        [/n’est pas/, /ne passe pas par l’origine/, /ne dit rien du signe/, /supposerait/][k].test(await said()),
        `the bench ${k + 1}: the trap is shown, and why`,
      );
      await w.shot(page, `65-fiche-lab-${k}-trap`);
      await page.locator('[data-pt-lab-x]').fill('');
      await page.locator('[data-pt-lab-x]').press('Enter'); // a typed number is judged on a pause or Enter
      w.check(/^Il faut un nombre/.test(await said()), `the bench ${k + 1}: an empty field leaves no old result`);
      await page.keyboard.press('Escape');
      await page.waitForTimeout(300);
    }
    w.check(keys === 4, `the end: the four windows open with their bench (${keys})`);
  }

  if (FROM !== 'teacher') {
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
    await indexAsThePackSays(tp);
    await tp.waitForFunction(() => window.__k2?.scene(), null, { timeout: 30000 });
    for (const id of ['verre', 'facade', 'monte']) {
      await tp.locator('[data-k2-map]').click();
      await tp.waitForSelector(`[data-k2-map-stop="${id}"]`);
      const open = await tp.locator(`[data-k2-map-stop="${id}"]:not([disabled])`).count();
      if (id === 'verre') await w.shot(tp, '70-teacher-map');
      w.check(open === 1, `teacher: the stop « ${id} » is open on his map from the start`);
      if (!open) {
        await tp.locator('[data-k2-map-close]').click();
        continue;
      }
      await tp.locator(`[data-k2-map-stop="${id}"]`).click();
      await tp.waitForFunction((id) => window.__k2.scene() === id, id, { timeout: 30000 });
      await tp.waitForSelector('[data-k2-place] [data-pt-cabin]', { timeout: 30000 });
      await tp.waitForTimeout(1500);
      w.check(true, `teacher: « ${id} » opens straight from the map`);
      await w.shot(tp, `71-teacher-${id}`);
    }
  }

  // a lesson has ONE world (founder, 2026-12-10): the word of a former world opens NO world — the lesson's home
  for (const word of ['reglable']) {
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
