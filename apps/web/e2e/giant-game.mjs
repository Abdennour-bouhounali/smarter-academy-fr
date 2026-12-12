// THE WALK OF « Le jeu géant » (`giant-game`, lesson `triangles-semblables`): played on a running vite of this tree, the
// API doubled in the browser (lib/walk.mjs). Every screen is checked (nothing scrolls or is cut, no text under 12 px, no
// raw formula, no formula wider than Zéro's card). The rules of GAME_WORLD.md §0 every 2D lesson keeps: Zéro's card
// covers no control; no voice is cut; a wrong answer is never followed by the right one shown; the map as a teacher
// (every stop) and as a student (the stops reached); the lab opens and closes; the stage start, the check-up's parcel run
// and the ride (pure play) are kit2d's; the voice's words light up in the text shown for each line.
// EVERY GESTURE IS WALKED WITH THE REAL MOUSE AT LEAST ONCE (`mouseDrag`, page.mouse — GAME_WORLD.md §0bis). Here: a
// game tile carried from the stack into the outline (into the wrong slot first) and turned by ⟳; a foam side's band
// carried onto a side of the game tile; the model carried onto a guide and an arm turned by its tip; the right guide slid
// along the rail; a sticker carried onto a corner (the wrong corner first); a corner snipped by a tap and carried onto
// the half-disc; a corner of the game tile carried into a broken corner (the wrong one first), another picked by two taps.
// WHAT HE DID STAYS: a missed prediction waits for his button, his entry stays in its field.
//   E2E_BASE=http://localhost:5173 node apps/web/e2e/giant-game.mjs <outDir>   [JG_FROM=<place>] [JG_NOVOICE=1]
import { createWalk, lessonUrl } from './lib/walk.mjs';

const LESSON = 'triangles-semblables';
const CHAPTER = 'espace_geometrie';
const w = createWalk('giant-game');

// the places' geometry, in the scene's viewBox (gameworld/giantGame/places/*.js)
const RAIL = { x: 130, y: 640, px: 4 }; // la découpe: the rail, 4 px per cm
const TIP = 170;
const armAt = (pivot, side, a) => {
  const r = (a * Math.PI) / 180;
  const d = side === 'left' ? [Math.cos(r), -Math.sin(r)] : [-Math.cos(r), -Math.sin(r)];
  return [pivot[0] + d[0] * TIP, pivot[1] + d[1] * TIP];
};
const DISC_DROP = [770, 610];
/** A snipped corner's centre: the corner and the two points a third of the way along its sides. */
const snipAt = (tri, v) => {
  const o = tri[v];
  const pts = Object.entries(tri).map(([k, p]) => (k === v ? p : [o[0] + (p[0] - o[0]) / 3, o[1] + (p[1] - o[1]) / 3]));
  return [pts.reduce((s, p) => s + p[0], 0) / 3, pts.reduce((s, p) => s + p[1], 0) / 3];
};

await w.run(async () => {
  const { page } = await w.student({ uid: 9640, lessonId: LESSON, url: `${lessonUrl(CHAPTER, LESSON)}?monde=1` });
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
  /** Every field and button of the console stands inside its card (a row of two fields was once wider than it). */
  const dockHolds = async (where) => {
    const out = await page.evaluate(() => {
      const d = document.querySelector('.k2-dock')?.getBoundingClientRect();
      return [...document.querySelectorAll('.k2-dock input, .k2-dock button, .k2-dock .katex')]
        .filter((n) => n.offsetParent)
        .filter((n) => n.getBoundingClientRect().right > d.right + 1 || n.getBoundingClientRect().left < d.left - 1)
        .map((n) => n.className || n.dataset.k2Input);
    });
    w.check(out.length === 0, `${where}: the console holds its fields${out.length ? ` (out: ${out.join(' ')})` : ''}`);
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
    w.check(
      !new RegExp(`(?<![0-9])${right}(?![0-9])`).test(text),
      `${where}: after a wrong answer, the right one (${right}) is not shown`,
    );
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

  const FROM = process.env.JG_FROM ?? '';
  const NOVOICE = Boolean(process.env.JG_NOVOICE);
  const ORDER = ['', 'table', 'decoupe', 'cassee', 'rush', 'teacher'];
  const from = (id) => ORDER.indexOf(FROM) <= ORDER.indexOf(id);
  const btn = async (id) => {
    const b = page.locator(`[data-k2-btn="${id}"]:not([disabled])`).first();
    await b.waitFor({ timeout: 90000 }).catch(async (e) => {
      throw new Error(`button « ${id} » never came — Zéro « ${await sayText()} »: ${e.message.split('\n')[0]}`);
    });
    await b.click();
  };
  /** A number typed in a field (the console's), nothing pressed. */
  const type = async (id, v) => {
    const f = page.locator(`[data-k2-input="${id}"]:not([disabled])`).first();
    await f.waitFor({ timeout: 90000 }).catch(async (e) => {
      throw new Error(`field « ${id} » never came — Zéro « ${await sayText()} »: ${e.message.split('\n')[0]}`);
    });
    await f.fill(String(v));
  };
  /** A number typed in a field, then its « Valider ✓ ». */
  const answer = async (id, v) => {
    await type(id, v);
    await btn(`${id}-go`);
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
          const s = document.querySelector('[data-k2-place]')?.jgState?.();
          // eslint-disable-next-line no-new-func
          return s ? new Function('s', 'a', `return (${src})(s, a)`)(s, a) : false;
        },
        [String(fn), arg],
        { timeout },
      )
      .catch(async (err) => {
        const s = await page.evaluate(() => document.querySelector('[data-k2-place]')?.jgState?.() ?? null);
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
  const clickAt = async (a) => page.mouse.click(...(await pt(...a)));
  const said = async (re, what, ms = 5000) => {
    // a sentence may follow another one that is given the time to be read
    await page
      .waitForFunction(
        ([src, flags]) => new RegExp(src, flags).test(document.querySelector('[data-k2-say-text]')?.innerText ?? ''),
        [re.source, re.flags],
        { timeout: ms },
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
      return [...document.querySelectorAll('.k2-dock, .jg-q, .k2-q, .k2-copy')]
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
      const z = document.querySelector('[data-k2-place] [data-jg-zero]')?.getBoundingClientRect().height ?? 0;
      const p = document.querySelector('[data-k2-place] [data-jg-person]')?.getBoundingClientRect().height ?? 0;
      return [z, p];
    });
    w.check(
      r[0] > 0 && (r[1] === 0 || r[0] / r[1] > 0.7),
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
      const inputs = page.locator('[data-k2-copy] input[data-k2-hole]');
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
            .locator(`[data-k2-word="${r.replace(/\\/g, '\\\\').replace(/"/g, '\\"')}"]`)
            .click();
          p += 1;
        }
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
  const stateNow = () => page.evaluate(() => document.querySelector('[data-k2-place]').jgState());
  /** What he did is still on the scene 2.5 s later: nothing of the place's state has changed (no timer wipes it). */
  const stays = async (where) => {
    const before = JSON.stringify(await stateNow());
    await page.waitForTimeout(2500);
    const after = JSON.stringify(await stateNow());
    w.check(
      before === after,
      `${where}: what he did is still there 2.5 s later${before === after ? '' : ` (${before} → ${after})`}`,
    );
  };
  /** An entry that is no answer: told by its own sentence, kept in its field; the case, the scene and the button stay. */
  const oddEntries = async (
    id,
    go,
    where,
    list = [
      ['', /Tape un nombre/],
      ['0', /entier/],
      ['7,5', /entier/],
    ],
  ) => {
    for (const [v, re] of list) {
      await type(id, v);
      const before = JSON.stringify(await stateNow());
      await btn(go);
      await said(re, `${where}: « ${v || 'rien'} » is told for what it is`);
      const kept = await page.locator(`[data-k2-input="${id}"]`).inputValue();
      w.check(
        kept.replace('.', ',') === v &&
          before === JSON.stringify(await stateNow()) &&
          (await page.locator(`[data-k2-btn="${go}"]:not([disabled])`).count()) === 1,
        `${where}: « ${v || 'rien'} » stays in its field and spends nothing (« ${kept} »)`,
      );
    }
  };
  /** A missed prediction: it waits for HIS button, then the next case comes. */
  const nextCase = async (id, where) => {
    await page.waitForSelector(`[data-k2-btn="${id}-next"]`, { timeout: 30000 });
    await stays(where);
    await btn(`${id}-next`);
  };
  /** The bands of the tile on the floor (or the table) drawn rank with rank by the real mouse: the shortest foam side
   * onto the side of 6 cm, the middle onto 8 cm, the longest onto 9 cm (`order` swaps them on purpose). */
  const bandRanked = async (order = ['J', 'R', 'B']) => {
    await placeState((s) => s.phase === 'bands' && Object.keys(s.grips).length === 3, null, 30000);
    const s = await stateNow();
    const foam = Object.keys(s.lens).sort((a, b) => s.lens[a] - s.lens[b]);
    for (let i = 0; i < 3; i += 1) {
      const now = await stateNow();
      await drag(now.grips[foam[i]], now.spots[order[i]]);
      await placeState((s, [g, f]) => s.bands[g] === f, [order[i], foam[i]], 5000);
    }
  };

  await until(() => window.__k2?.scene());
  // Zéro's card is four lines at most: every text it shows in the whole walk is measured
  await page.evaluate(() => {
    window.__jgLong = new Map();
    const measure = () => {
      const p = document.querySelector('[data-k2-say-text]');
      if (!p?.offsetParent) return;
      const lines = Math.round(p.getBoundingClientRect().height / parseFloat(getComputedStyle(p).lineHeight));
      if (lines > 4) window.__jgLong.set(p.innerText.replace(/\s+/g, ' ').slice(0, 90), lines);
    };
    new MutationObserver(() => requestAnimationFrame(measure)).observe(document.body, {
      subtree: true,
      childList: true,
      characterData: true,
    });
  });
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
    const hookText = await page.locator('[data-k2-card="hook"] svg').first().textContent();
    w.check(/104 cm/.test(hookText), 'the opening question: Ilyes’s tile is sketched with its 104 cm');
    w.check(!/117/.test(hookText), 'the opening question: nothing of the answer is drawn');
    await w.shot(page, '05-hook');
    await dark('the opening question');
    await btn('hook-h105');
    await until(() => document.querySelector('[data-k2-arrive]')?.textContent, null, 30000);
    w.check(true, 'stage start: the arrival sign before the check-up');
    await w.shot(page, '05b-stage-start');
    await btn('check-start');
    await parcelRun('check-up', '[data-k2-btn="check-go"]');
    w.check(
      (await page.locator('[data-k2-revise-name], [data-k2-revise]').count()) >= 1,
      'check-up: the topics to revise are listed',
    );
    await w.shot(page, '06-check-done');
    await btn('check-go');
    await ride('table');
  } else if (FROM !== 'teacher') await page.evaluate((id) => window.__k2.jump(id), FROM);

  // ── « La table de jeu »: tiles in the outline, bands, HIS number laid ──
  if (from('table')) {
    await until(() => window.__k2.scene() === 'table', null, 60000);
    await placeState((s) => s.phase === 'tiles' && s.slots.length === 4, null, 60000);
    await page.waitForSelector('[data-k2-dock] [data-jg-q]', { timeout: 60000 });
    await w.shot(page, '11-table');
    await noCover('table');
    await dark('table');
    await zeroSize('table');
    await dockHolds('table');
    {
      const s = await stateNow();
      const middle = s.slots.find((x) => x.turned);
      // the tile as it comes, into the middle slot: told by the slot, not taken
      await drag(s.stack, middle.c);
      await said(/Au milieu, la tuile est tête en bas/, 'table: the middle slot wants the tile turned');
      await placeState((s) => s.filled.length === 0, null, 3000);
      for (const c of s.slots.filter((x) => !x.turned)) {
        await drag(s.stack, c.c);
        await placeState((s, id) => s.filled.includes(id), c.id, 5000);
      }
      await w.shot(page, '12-table-three');
      await clickAt([160, 540]);
      await placeState((s) => s.turned, null, 3000);
      await drag(s.stack, middle.c);
      await placeState((s) => s.filled.length === 4, null, 5000);
      await placeState((s) => /2 \\times 6/.test(s.formula), null, 5000);
      await w.shot(page, '13-table-filled');
    }
    // tile A: « Poser dessus » before the bands is refused; the bands rank with rank; a wrong number, then × 11
    await placeState((s) => s.tile === 'A' && s.phase === 'bands', null, 60000);
    await w.shot(page, '14-table-A');
    await type('ta-A', 11);
    await btn('ta-A-go');
    await said(/Relie d’abord les trois côtés/, 'table A: a number before the bands asks for the bands');
    await bandRanked();
    await w.shot(page, '15-table-A-bands');
    await answer('ta-A', 10);
    await said(/10×6=60/, 'table A: × 10 is told by its first product');
    await wrongNotFollowedByRight('table A, × 10', 11);
    await placeState((s) => s.laid && s.stamp === null, null, 3000);
    await w.shot(page, '16-table-A-wrong');
    await answer('ta-A', 11);
    await placeState((s) => s.stamp === 'Même forme', null, 10000);
    await w.shot(page, '17-table-A-ok');
    // tile C: × 12 laid misses the far corner; « aucun » ends it
    await placeState((s) => s.tile === 'C' && s.phase === 'bands', null, 60000);
    await bandRanked();
    await answer('ta-C', 12);
    await said(/12×9=108/, 'table C: × 12 is told by the side that differs');
    await w.shot(page, '18-table-C-wrong');
    await btn('ta-C-none');
    await placeState((s) => s.stamp === 'Pas la même forme', null, 10000);
    await w.shot(page, '19-table-C-none');
    // dire
    await reason('ta-dire1', true);
    await reason('ta-dire2', true);
    await placeState((s) => /6\{,\}2/.test(s.formula), null, 20000);
    await w.shot(page, '20-table-dire');
    // prévoir: D wrong (× 4), E right (× 5,2), F « aucun »
    await btn('ta-pred-0-eye-oui');
    await answer('ta-pred-0', 4);
    await said(/s’arrête avant les coins/, 'table D: × 4 is too short');
    await wrongNotFollowedByRight('table D, × 4', '4,5');
    await w.shot(page, '21-table-pred-wrong');
    await nextCase('ta-pred-0', 'table D, the missed prediction');
    await btn('ta-pred-1-eye-oui');
    await answer('ta-pred-1', '5,2');
    await reason('ta-pred-1-why', true);
    await btn('ta-pred-2-eye-non');
    await page.waitForSelector('[data-k2-btn="ta-pred-2-none"]', { timeout: 30000 });
    await w.shot(page, '22-table-pred-F');
    await btn('ta-pred-2-none');
    await reason('ta-pred-2-why');
    // varier: the travel tile (a wrong pair first), Capucine, Gaspard
    await type('ta-travel-a', '3,5');
    await type('ta-travel-b', 4);
    await btn('ta-travel-go');
    await said(/ne sont pas égaux/, 'table travel: 3,5 and 4 do not keep the shape');
    await w.shot(page, '23-table-travel-wrong');
    await type('ta-travel-a', 3);
    await type('ta-travel-b', 4);
    await btn('ta-travel-go');
    await said(/multipliée par 0,5/, 'table travel: 3 and 4 are covered by × 0,5');
    await reason('ta-cap', true);
    await bandRanked();
    await said(/Ajouter, ce n’est pas multiplier/, 'table Capucine: her tile banded rank with rank is not covered');
    await w.shot(page, '24-table-capucine');
    await reason('ta-gaspard', true);
    await bandRanked();
    await placeState((s) => /= 11/.test(s.formula), null, 10000);
    await w.shot(page, '25-table-gaspard');
    await copy('table', '26-table-copy');
    if (!NOVOICE) await noCut('table');
  }

  // ── « La découpe »: the guides, the bases, the stickers, the corners on the half-disc ──
  if (from('decoupe')) {
    if (FROM !== 'decoupe') await ride('decoupe');
    await until(() => window.__k2.scene() === 'decoupe', null, 60000);
    await placeState((s) => s.modelOn === 'wait-left', null, 60000);
    await w.shot(page, '30-decoupe');
    await noCover('decoupe');
    await dark('decoupe');
    await zeroSize('decoupe');
    await dockHolds('decoupe');
    {
      let s = await stateNow();
      await drag(s.model, s.pivots.left);
      await placeState((s) => s.live === 'left', null, 5000);
      s = await stateNow();
      // the arm turned by its tip, by the real mouse, to 46°
      await drag(s.tips.left, armAt(s.pivots.left, 'left', 46));
      await placeState((s) => s.left === 46 && s.live === null, null, 5000).catch(async () => {
        const now = await stateNow();
        w.check(false, `decoupe: the left arm dragged to 46° stands at ${now.left}°`);
        await answer('de-arm-left', 46);
      });
      await placeState((s) => s.modelOn === 'wait-right', null, 20000);
      s = await stateNow();
      await drag(s.model, s.pivots.right);
      await placeState((s) => s.live === 'right', null, 5000);
      await answer('de-arm-right', 70);
      await said(/Ton bras est à\s*70/, 'decoupe: a wrong arm is told by HIS angle');
      await wrongNotFollowedByRight('decoupe, the right arm', 76);
      await answer('de-arm-right', 76);
    }
    // the base of 60 slid by the real mouse (62 typed first), then 84 and his own typed
    await placeState((s) => s.live === 'base', null, 20000);
    await answer('de-base60', 62);
    await said(/Ta base mesure 62 cm/, 'decoupe: a wrong base is told by his base');
    {
      const s = await stateNow();
      await drag(s.pivots.right, [RAIL.x + 60 * RAIL.px, RAIL.y]);
      await placeState((s) => s.base === 60, null, 5000);
      await btn('de-base60-go');
    }
    await said(/multiplié par 5/, 'decoupe: the base of 60 cm is covered by the model × 5');
    await w.shot(page, '31-decoupe-cut60');
    await answer('de-base84', 84);
    await answer('de-free', 50);
    await w.shot(page, '32-decoupe-free');
    // the stickers, the wrong corner first
    for (let k = 0; k < 3; k += 1) {
      await placeState((s) => s.stickers && Object.keys(s.stickers.stuck).length === 0, null, 30000);
      const s = await stateNow();
      const at = (deg) => Object.keys(s.stickers.angles).find((v) => Math.abs(s.stickers.angles[v] - deg) < 0.6);
      if (k === 0) {
        await drag(s.stickers.pads.V, s.stickers.corners[at(76)]);
        await said(/plus (ouvert|fermé)/, 'decoupe: a sticker on a corner it does not fill is told');
        await w.shot(page, '33-decoupe-sticker-wrong');
      }
      for (const [m, deg] of [
        ['V', 46],
        ['P', 76],
        ['O', 58],
      ]) {
        await drag(s.stickers.pads[m], s.stickers.corners[at(deg)]);
        await placeState((s, v) => s.stickers === null || s.stickers.stuck[v], at(deg), 5000);
      }
      if (k === 0) await w.shot(page, '34-decoupe-stuck');
    }
    // the corners snipped and carried onto the half-disc
    await placeState((s) => s.snips && s.snips.cut.length === 0, null, 30000);
    {
      const s = await stateNow();
      for (const v of ['V', 'P', 'O']) await clickAt(s.snips.corners[v]);
      await placeState((s) => s.snips.left.length === 3, null, 5000);
      await w.shot(page, '35-decoupe-snipped');
      await drag(snipAt(s.snips.corners, 'V'), DISC_DROP);
      await placeState((s) => s.snips.disc.length === 1, null, 5000);
      await drag(snipAt(s.snips.corners, 'P'), DISC_DROP);
      await clickAt(snipAt(s.snips.corners, 'O'));
      await placeState((s) => /180/.test(s.formula), null, 5000);
      await w.shot(page, '36-decoupe-disc');
    }
    await oddEntries('de-chip', 'de-chip-go', 'decoupe, the chipped model', [['', /Tape un nombre/]]);
    await answer('de-chip', 80);
    await said(/dépasse le demi-tour/, 'decoupe: 80° on the chipped model is too much');
    await wrongNotFollowedByRight('decoupe, the chipped model', 73);
    await w.shot(page, '37-decoupe-chip-wrong');
    await answer('de-chip', 73);
    await reason('de-dire1', true);
    await reason('de-dire2', true);
    // prévoir: four pairs; the first with a wrong third angle and a wrong eye
    const thirds = [
      [75, 47],
      [63, 81],
      [67, 60],
      [56, 29],
    ];
    const same = [true, true, false, true];
    for (let i = 0; i < 4; i += 1) {
      await btn(`de-pred-${i}-eye-${i === 0 ? 'non' : same[i] ? 'oui' : 'non'}`);
      if (i === 0) {
        await type('de-pred-0-a', 70);
        await type('de-pred-0-b', thirds[0][1]);
        await btn('de-pred-0-go');
        await said(/ne fait pas un demi-tour/, 'decoupe pred: a wrong third angle is told');
        await wrongNotFollowedByRight('decoupe pred, the third angle', 75);
      }
      await type(`de-pred-${i}-a`, thirds[i][0]);
      await type(`de-pred-${i}-b`, thirds[i][1]);
      await btn(`de-pred-${i}-go`);
      if (i === 0) {
        await said(/Ton œil disait autre chose/, 'decoupe pred: his eye was wrong, the laying shows it');
        await w.shot(page, '38-decoupe-pred');
      }
      await reason(`de-pred-${i}-why`, i === 2);
      await btn(`de-pred-${i}-next`);
    }
    // varier: the right angle on top, the trap, Gaspard
    await answer('de-reverse', 150);
    await said(/ne se rejoignent pas/, 'decoupe reverse: arms that never meet');
    await answer('de-reverse', 50);
    await said(/Ton coin du haut mesure\s*96/, 'decoupe reverse: his top corner is told');
    await w.shot(page, '39-decoupe-reverse-wrong');
    await answer('de-reverse', 56);
    await reason('de-trap', true);
    await w.shot(page, '40-decoupe-trap');
    await reason('de-gaspard', true);
    await type('de-gaspard-a', 58);
    await type('de-gaspard-b', 46);
    await btn('de-gaspard-go');
    await said(/46°, 76° et 58°/, 'decoupe Gaspard: the two tiles have the same three angles');
    await copy('decoupe', '41-decoupe-copy');
    if (!NOVOICE) await noCut('decoupe');
  }

  // ── « La tuile cassée »: corners into broken corners, k, the strings ──
  /** The corners of the game tile into the broken one: by a drag (`first`), the other by two taps. */
  const corners = async (pairs, wrong = null) => {
    await placeState((s) => s.ends && Object.keys(s.found).length === 0, null, 60000);
    await page.waitForSelector('[data-k2-dock] [data-jg-q]', { timeout: 60000 });
    const s = await stateNow();
    if (wrong) {
      await drag(s.corners[wrong[0]], s.pins[wrong[1]]);
      await said(/plus (ouvert|fermé) que le coin cassé/, 'cassee: a corner that does not fit is told');
      await w.shot(page, '51-cassee-corner-wrong');
    }
    await drag(s.corners[pairs[0]], s.pins[pairs[0]]);
    await placeState((s, v) => s.found[v] === v, pairs[0], 5000);
    await page.locator(`[data-k2-place] [data-jg-piece="${pairs[1]}"]`).click();
    await page.locator(`[data-k2-place] [data-jg-pin="${pairs[1]}"]`).click({ force: true });
    await placeState((s) => Object.keys(s.found).length === 2, null, 5000);
  };
  if (from('cassee')) {
    if (FROM !== 'cassee') await ride('cassee');
    await until(() => window.__k2.scene() === 'cassee', null, 60000);
    await placeState((s) => s.ends !== null, null, 60000);
    await w.shot(page, '50-cassee');
    await noCover('cassee');
    await dark('cassee');
    await zeroSize('cassee');
    await dockHolds('cassee');
    await corners(['R', 'B'], ['J', 'B']);
    await answer('ca-k-32.4', '0,19');
    await said(/0,19×6/, 'cassee: k the other way round is told by its product');
    await wrongNotFollowedByRight('cassee, k', '5,4');
    await answer('ca-k-32.4', '5,4');
    await type('ca-str-32.4-B', '48,6');
    await type('ca-str-32.4-R', '43,2');
    await btn('ca-str-32.4-go');
    await said(/retournée/, 'cassee: swapped strings turn the tile over');
    await w.shot(page, '52-cassee-swapped');
    await type('ca-str-32.4-B', '43,2');
    await type('ca-str-32.4-R', '48,6');
    await btn('ca-str-32.4-go');
    await placeState((s) => s.cut, null, 5000);
    await w.shot(page, '53-cassee-cut');
    await corners(['J', 'R']);
    await answer('ca-k-76.5', '8,5');
    await type('ca-str-76.5-J', 68);
    await type('ca-str-76.5-R', 51);
    await btn('ca-str-76.5-go');
    await placeState((s) => s.cut, null, 5000);
    await w.shot(page, '54-cassee-border');
    await reason('ca-dire1', true);
    await reason('ca-dire2', true);
    // prévoir: one string each; the first wrong
    const asked = [
      ['R', '85,5', 'longer'],
      ['J', '28,8', 'longer'],
      ['R', 63, 'shorter'],
    ];
    for (let i = 0; i < 3; i += 1) {
      const [v, x, eye] = asked[i];
      await btn(`ca-pred-${i}-eye-${eye}`);
      await type(`ca-pred-${i}-${v}`, i === 0 ? 80 : x);
      await btn(`ca-pred-${i}-go`);
      if (i === 0) {
        await said(/ne couvre pas le morceau cassé/, 'cassee pred: a wrong string does not cover');
        await w.shot(page, '55-cassee-pred-wrong');
      }
      await nextCase(`ca-pred-${i}`, `cassee pred ${i}`);
    }
    // varier: the giant tile reduced (a wrong side first), Ilyes's mirror, Gaspard
    await type('ca-rev-a', 8);
    await type('ca-rev-b', 9);
    await btn('ca-rev-go');
    await said(/tes quotients ne sont pas égaux/, 'cassee reverse: 8 and 9 do not keep the shape');
    await w.shot(page, '56-cassee-reverse-wrong');
    await type('ca-rev-a', 7);
    await type('ca-rev-b', 9);
    await btn('ca-rev-go');
    await said(/7 cm, 9 cm et 11 cm/, 'cassee reverse: 7 and 9 are covered');
    await reason('ca-mirror', true);
    await reason('ca-gaspard', true);
    await type('ca-gaspard-str-B', '34,4');
    await type('ca-gaspard-str-R', '35,4');
    await btn('ca-gaspard-str-go');
    await said(/n’est pas 5,4 fois son homologue/, 'cassee Gaspard: an added string is told by its quotient');
    await type('ca-gaspard-str-B', '43,2');
    await type('ca-gaspard-str-R', '48,6');
    await btn('ca-gaspard-str-go');
    // it waits for the end of « Mme Aubry découpe » (never cut)
    await said(/Multipliées par 5,4/, 'cassee Gaspard: the strings retrace the tile', 20000);
    await copy('cassee', '57-cassee-copy', 0);
    if (!NOVOICE) await noCut('cassee');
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
        /117/.test(await page.locator('[data-k2-end-pair]').innerText()),
        'the end: what he proved is written under it (104 = 13 × 8, 117 = 13 × 9)',
      );
    }
    await w.shot(page, '62-end');
    const keys = !FROM || FROM === 'table' ? await page.locator('[data-k2-end-key]').count() : 0;
    for (let k = 0; k < keys; k += 1) {
      await page.locator('[data-k2-end-key]').nth(k).click();
      await page.waitForSelector('[data-jg-lab-out]', { timeout: 15000 });
      if (k === 0) {
        await page.locator('[data-jg-lab-a]').fill('9');
        await page.locator('[data-jg-lab-b]').fill('12');
        await page.locator('[data-jg-lab-c]').fill('13,5');
      } else {
        await page.locator('[data-jg-lab-al]').fill('46');
        await page.locator('[data-jg-lab-be]').fill('76');
      }
      await page.waitForTimeout(250);
      await w.shot(page, `63-fiche-lab-${k}`);
      const out = () => page.locator('[data-jg-lab-out]').innerText();
      const before = await out();
      const grip = await page.locator('[data-kb-scene] [data-drag]').first().boundingBox();
      const [gx, gy] = [grip.x + grip.width / 2, grip.y + grip.height / 2];
      await page.mouse.move(gx, gy);
      await page.mouse.down();
      await page.mouse.move(gx + 60, gy - 40, { steps: 6 });
      await page.mouse.up();
      await page.waitForTimeout(300);
      w.check((await out()) !== before, `the bench ${k + 1}: the scene answers his hand`);
      await w.shot(page, `64-fiche-lab-${k}-moved`);
      await page.keyboard.press('Escape');
      await page.waitForTimeout(300);
    }
    if (!FROM || FROM === 'table') w.check(keys === 2, `the end: the two windows open with their live lab (${keys})`);
  }

  {
    const long = (await page.evaluate(() => [...window.__jgLong])).filter(([t]) => !t.startsWith('Les colis roulent'));
    w.check(long.length === 0, `Zéro's card is four lines at most${long.map(([t, n]) => `\n    ${n}: ${t}`).join('')}`);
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

  // ── a TEACHER opens each stage straight from the map, with the real button ──
  {
    const { page: tp } = await w.teacher({ uid: 9641, lessonId: LESSON, url: `${lessonUrl(CHAPTER, LESSON)}?monde=1` });
    await tp.waitForFunction(() => window.__k2?.scene(), null, { timeout: 30000 });
    for (const id of ['table', 'decoupe', 'cassee']) {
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
      await tp.waitForSelector('[data-k2-place] [data-jg-layer="things"]', { state: 'attached', timeout: 30000 });
      await tp.waitForTimeout(1500);
      w.check(true, `teacher: « ${id} » opens straight from the map`);
      await w.shot(tp, `71-teacher-${id}`);
    }
  }

  // a lesson has ONE world: the word of the former world opens NO world — the lesson's home
  {
    await page.goto(`${lessonUrl(CHAPTER, LESSON)}?monde=pyramides`, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(4000);
    const there = await page.evaluate(() => ({
      world: Boolean(window.__k2) || Boolean(document.querySelector('[data-gameworld]')),
      body: document.body.innerText.length,
    }));
    w.check(!there.world && there.body > 0, '?monde=pyramides opens no former world: the lesson’s home');
    if (process.argv[2]) await page.screenshot({ path: `${process.argv[2]}/90-no-former-world.png` });
  }
});
