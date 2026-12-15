// THE WALK OF « La game jam » (`game-jam`, lesson `scripts-en-parallele`): played on a running vite of this tree, the
// API doubled in the browser (lib/walk.mjs). Every screen is checked (nothing scrolls or is cut, no text under 12 px, no
// raw formula). The rules of GAME_WORLD.md §0 every 2D lesson keeps: Zéro's card covers no control; no voice is cut; a
// wrong answer is never followed by the right one shown; the map as a teacher (every stop) and as a student (the stops
// reached); the lab opens and closes; the stage start, the check-up's parcel run and the ride (pure play) are kit2d's;
// the voice's words light up in the text shown for each line.
// EVERY GESTURE IS WALKED WITH THE REAL MOUSE (or the real keyboard) AT LEAST ONCE (`mouseDrag`, page.mouse,
// page.keyboard — GAME_WORLD.md §0bis). Here: the ball's stack carried under « quand ce lutin est cliqué » then under the
// flag; the playhead dragged along the time bar; the sensor carried into the « si », the « si » before the glide then
// after it; the message ropes tied the wrong way then the right way; the sensor's menu tapped; the key caps carried onto
// the wrong hats then the right ones, the game played with the keyboard's arrows and space bar and the console's keys;
// the « stop » menu tapped; at the end, each window's bench: pressed, typed, dragged.
// The place's state (`gjState`) gives the walk the pieces' and the targets' coordinates only (where to carry), never a move.
//   E2E_BASE=http://localhost:5173 node apps/web/e2e/game-jam.mjs <outDir>   [GJ_FROM=<place>] [GJ_NOVOICE=1]
import { createWalk, lessonUrl } from './lib/walk.mjs';

const LESSON = 'scripts-en-parallele';
const CHAPTER = 'algorithmique_programmation';
const w = createWalk('game-jam');

await w.run(async () => {
  const { page } = await w.student({ uid: 9794, lessonId: LESSON, url: `${lessonUrl(CHAPTER, LESSON)}?monde=1` });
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

  const FROM = process.env.GJ_FROM ?? '';
  const NOVOICE = Boolean(process.env.GJ_NOVOICE);
  const ORDER = ['', 'mediatheque', 'espace', 'salle', 'rush', 'teacher'];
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
  const state = () => page.evaluate(() => document.querySelector('[data-k2-place]')?.gjState?.());
  /** Waits until the place's state passes `fn(s, arg)`; a timeout names the test and the state it saw. */
  const placeState = (fn, arg, timeout = 30000) =>
    page
      .waitForFunction(
        ([src, a]) => {
          const s = document.querySelector('[data-k2-place]')?.gjState?.();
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
      return [...document.querySelectorAll('.k2-dock, .gj-q, .k2-q, .k2-copy, .gj-plate')]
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
    if (to === 'mediatheque') {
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

  /** A piece (`data-gj-piece`) CARRIED by the real mouse from its place onto the target `target` (both from gjState). */
  const carryTo = async (pieceId, target) => {
    await placeState(
      (s, [p, t]) => !s.running && s.pieces.includes(p) && s.targets.some((x) => x.id === t),
      [pieceId, target],
      90000,
    );
    await page.waitForTimeout(300);
    const s = await state();
    const to = s.targets.find((x) => x.id === target);
    await mouseDrag(await pt(...s.at[pieceId]), await pt(...to.c));
    await page.waitForTimeout(300);
  };
  /** A key of the real keyboard, pressed once the place's game is live. */
  const key = async (k) => {
    await page.evaluate(() => document.activeElement?.blur?.());
    await page.keyboard.press(k);
    await page.waitForTimeout(120);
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
    await btn('hook-arrete');
    await until(() => document.querySelector('[data-k2-arrive]')?.textContent, null, 30000);
    w.check(true, 'stage start: the arrival sign before the check-up');
    await w.shot(page, '05b-stage-start');
    await btn('check-start');
    await parcelRun('check-up', '[data-k2-btn="check-go"]');
    await w.shot(page, '06-check-done');
    await btn('check-go');
    await ride('mediatheque');
  } else if (FROM !== 'teacher') await page.evaluate((id) => window.__k2.jump(id), FROM);

  // ── « La médiathèque »: Nathan's one script, the stack under its hat, the playhead, the waits typed ──
  if (from('mediatheque')) {
    await until(() => window.__k2.scene() === 'mediatheque', null, 60000);
    await btn('me-run');
    await placeState((s) => s.running, null, 30000);
    await page.waitForTimeout(1500);
    await w.shot(page, '11-media-nathan');
    await noCover('médiathèque');
    await dark('médiathèque');
    // the stack under « quand ce lutin est cliqué » first: the run leaves the ball's lane grey
    await carryTo('stack', 'clicked');
    await placeState((s) => s.running, null, 30000);
    await page.waitForTimeout(1200);
    await w.shot(page, '12-media-clicked');
    await carryTo('stack', 'flag');
    await placeState((s) => s.running, null, 30000);
    await page.waitForTimeout(1200);
    await w.shot(page, '13-media-flag');
    // Sami's wish: 2,8 typed (the departure taken for the arrival), the playhead dragged, 1,8
    await answer('me-left', 2.8);
    await placeState((s) => !s.running && s.scrub, null, 60000);
    await page.waitForTimeout(600);
    await notShown('médiathèque, the wait', 1.8);
    await w.shot(page, '14-media-left-wrong');
    {
      const s = await state();
      const from = await centreOf('[data-k2-place] [data-gj-scrub] circle');
      await mouseDrag(from, await pt(s.scrub.x + (2.8 / s.horizon) * s.scrub.w, 0));
      const t = (await state()).t;
      w.check(Math.abs(t - 2.8) < 0.15, `médiathèque: the playhead DRAGGED by the real mouse reads t = ${t}`);
      await w.shot(page, '15-media-scrub');
    }
    await answer('me-left', 1.8);
    await answer('me-centre', 2.5);
    await reason('me-dire1', true);
    await reason('me-dire2');
    await answer('me-pred-0', 10);
    await page.waitForTimeout(500);
    await notShown('médiathèque, a prediction', 9);
    await w.shot(page, '16-media-predict-wrong');
    await answer('me-pred-1', 63);
    await answer('me-rose', 0.9);
    await answer('me-trap', 1.4);
    await placeState((s) => !s.running, null, 60000);
    await page.waitForTimeout(800);
    await w.shot(page, '17-media-trap-wrong');
    await answer('me-trap', 0.4);
    await btn('me-music');
    await reason('me-nathan', true);
    await copy('médiathèque', '18-media-copy');
    if (!NOVOICE) await noCut('médiathèque');
  }

  // ── « L’espace jeunes »: the sensor, the « si » placed, the ropes, the menu ──
  if (from('espace')) {
    if (FROM !== 'espace') await ride('espace');
    await until(() => window.__k2.scene() === 'espace', null, 60000);
    await w.shot(page, '20-espace');
    await noCover('espace jeunes');
    await carryTo('sensor', 'hex');
    await carryTo('si', 'at3');
    await btn('es-run-3');
    await placeState((s) => s.running, null, 30000);
    await page.waitForTimeout(1800);
    await w.shot(page, '21-espace-early');
    await carryTo('si', 'at4');
    await btn('es-run-4');
    await placeState((s) => s.running, null, 30000);
    await page.waitForTimeout(2500);
    await w.shot(page, '22-espace-after');
    // the ropes the wrong way, then the right way
    await carryTo('but', 'gardien');
    await carryTo('arrêt', 'tableau');
    await btn('es-ropes-run');
    await placeState((s) => s.running, null, 30000);
    await page.waitForTimeout(2000);
    await w.shot(page, '23-espace-ropes-wrong');
    await carryTo('arrêt', 'gardien');
    await carryTo('but', 'tableau');
    await btn('es-ropes-run');
    await reason('es-dire1', true);
    await reason('es-dire2');
    await btn('es-pred-0-but');
    await page.waitForTimeout(500);
    await w.shot(page, '24-espace-predict-wrong');
    await btn('es-pred-1-but');
    await answer('es-rose', 29);
    await page.waitForTimeout(600);
    await notShown('espace, the reverse', 30);
    await w.shot(page, '25-espace-edge');
    await answer('es-rose', 30);
    await btn('es-trap');
    await carryTo('si', 'at4');
    await btn('es-trap-4');
    await btn('es-nathan');
    await reason('es-nathan-q', true);
    await placeState((s) => s.menu && !s.running, null, 60000);
    await page.waitForTimeout(800);
    await page.mouse.click(...(await centreOf('[data-k2-place] [data-gj-menu]')));
    await placeState((s) => s.running, null, 30000);
    await page.waitForTimeout(1500);
    await w.shot(page, '26-espace-menu');
    await copy('espace jeunes', '27-espace-copy');
    if (!NOVOICE) await noCut('espace jeunes');
  }

  // ── « La salle des fêtes »: the key caps, the game played with the keyboard, « stop tout » ──
  if (from('salle')) {
    if (FROM !== 'salle') await ride('salle');
    await until(() => window.__k2.scene() === 'salle', null, 60000);
    // the arrows swapped: → on the left hat, ← on the right one
    await carryTo('→', 'kl');
    await carryTo('←', 'kr');
    await carryTo('espace', 'ks');
    await placeState((s) => s.game?.live, null, 30000);
    await w.shot(page, '30-salle-caps-swapped');
    await noCover('salle des fêtes');
    await key('ArrowRight');
    await placeState((s) => !s.game?.live, null, 10000);
    await page.waitForTimeout(400);
    await w.shot(page, '31-salle-swapped');
    await carryTo('→', 'kr');
    await carryTo('←', 'kl');
    await carryTo('espace', 'ks');
    await placeState((s) => s.game?.live, null, 30000);
    // the first shot: two presses on the real keyboard, the space bar
    await key('ArrowRight');
    await key('ArrowRight');
    w.check((await state()).aim === 34, 'salle: two presses on → aim at x = 34');
    await key(' ');
    await page.waitForTimeout(700);
    await w.shot(page, '32-salle-shot');
    await placeState((s) => s.phase === 'shots', null, 60000);
    // five shots: the keyboard and the console's keys
    for (let k = 0; k < 5; k += 1) {
      await placeState((s, k) => s.game && !s.game.flying && s.game.shots === k, k, 30000);
      if (k % 2) await btn('sa-key-left');
      else await key('ArrowLeft');
      if (k === 2) await btn('sa-key-space');
      else await key(' ');
    }
    await placeState((s) => s.phase === 'nathan', null, 60000);
    await btn('sa-nathan');
    await placeState((s) => s.running, null, 30000);
    await page.waitForTimeout(2600);
    await w.shot(page, '33-salle-stop-tout');
    await placeState((s) => s.menu && !s.running, null, 60000);
    await page.mouse.click(...(await centreOf('[data-k2-place] [data-gj-menu]')));
    await placeState((s) => s.stop === 'ce script', null, 10000);
    await btn('sa-stop-run');
    await reason('sa-dire1', true);
    await reason('sa-dire2');
    await btn('sa-pred-0-but');
    await page.waitForTimeout(800);
    await w.shot(page, '34-salle-predict-wrong');
    await btn('sa-pred-1-but');
    await answer('sa-rose', 3);
    await placeState((s) => !s.running, null, 60000);
    await page.waitForTimeout(600);
    await notShown('salle, the presses', 4);
    await w.shot(page, '35-salle-rose-wrong');
    await answer('sa-rose', 4);
    await btn('sa-trap');
    await reason('sa-nathan-q', true);
    await copy('salle des fêtes', '36-salle-copy');
    if (!NOVOICE) await noCut('salle des fêtes');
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
    const keys = !FROM || FROM === 'mediatheque' ? await page.locator('[data-k2-end-key]').count() : 0;
    // every bench helper reads and moves the bench of the window open NOW (`cur`), never another one left in the page
    let cur = '';
    const B = () => `[data-gj-lab="${cur}"]`;
    const benchText = () =>
      page.evaluate(
        (b) =>
          ['[data-kb-formula]', '[data-kb-scene]', '[data-kb-say]']
            .map((q) => document.querySelector(`${b} ${q}`).textContent)
            .join(),
        B(),
      );
    /** A block pressed on its HEAD (a « jusqu'à » or a « si » holds other blocks drawn over its middle). */
    const press = async (id) => {
      const target = page.locator(`${B()} [data-kb-scene] [data-press="${id}"]`).first();
      const box = await target.boundingBox();
      await target.click(box && box.height > 60 ? { position: { x: 30, y: 14 } } : {});
    };
    const typeIn = (id, v) =>
      page
        .fill(`${B()} [data-kb-in="${id}"]`, String(v))
        .then(() => page.press(`${B()} [data-kb-in="${id}"]`, 'Enter'));
    /** The bench's point (its own viewBox) on the screen. */
    const benchPt = (X, Y) =>
      page.evaluate(
        ([X, Y, b]) => {
          const svg = document.querySelector(`${b} [data-kb-scene]`);
          const p = svg.createSVGPoint();
          p.x = X;
          p.y = Y;
          const q = p.matrixTransform(svg.getScreenCTM());
          return [q.x, q.y];
        },
        [X, Y, B()],
      );
    const ruleAt = (t, horizon) => benchPt(40 + (t / horizon) * 640, 340);
    const BENCHES = [
      [
        'montage',
        [
          ['Nathan’s single script pressed', () => press('one')],
          ['two scripts again', () => press('one')],
          ['the ball’s flag taken off', () => press('hat')],
          ['the flag put back', () => press('hat')],
          ['typing a wait of 0,4', () => typeIn('wait', '0,4')],
          [
            'the instant DRAGGED to 1,4 s (the real mouse)',
            async () =>
              mouseDrag(await centreOf(`${B()} [data-kb-scene] [data-drag="t"] circle`), await ruleAt(1.4, 6)),
          ],
        ],
      ],
      [
        'collisions',
        [
          ['the sensor’s menu pressed (Ballon)', () => press('self')],
          ['the sensor’s menu pressed (Gardien)', () => press('self')],
          ['the test moved too early', () => press('early')],
          ['the test at the arrival', () => press('early')],
          ['typing a keeper of 64 pas', () => typeIn('wk', 64)],
          [
            'the ball DRAGGED along the line (the real mouse)',
            async () =>
              mouseDrag(
                await centreOf(`${B()} [data-kb-scene] [data-drag="b"] rect`),
                await benchPt(8 + 204 + 0.85 * 80, 100),
              ),
          ],
        ],
      ],
      [
        'atelier',
        [
          ['the console’s ← pressed', () => press('key:left')],
          ['the caps swapped', () => press('swap')],
          ['the caps put back', () => press('swap')],
          ['a « stop » added', () => press('stop')],
          ['the keeper duplicated', () => press('two')],
          ['typing a glide of 2,8 s', () => typeIn('T2', '2,8')],
          [
            'the instant DRAGGED to 2 s (the real mouse)',
            async () => mouseDrag(await centreOf(`${B()} [data-kb-scene] [data-drag="t"] circle`), await ruleAt(2, 4)),
          ],
        ],
      ],
    ];
    for (let k = 0; k < keys; k += 1) {
      const [kind, moves] = BENCHES[k];
      cur = kind;
      await page.locator('[data-k2-end-key]').nth(k).click();
      await page.waitForSelector(
        `[data-gj-lab="${kind}"] [data-kb-scene] [data-drag], [data-gj-lab="${kind}"] [data-kb-scene] [data-press]`,
        { timeout: 15000 },
      );
      let was = await benchText();
      for (const [what, move] of moves) {
        await move();
        await page.waitForTimeout(250);
        const now = await benchText();
        w.check(
          now !== was && (await page.locator('[data-gj-lab-out] .katex').count()) >= 1,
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
    if (!FROM || FROM === 'mediatheque')
      w.check(keys === 3, `the end: the three windows open with their bench (${keys})`);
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
    const { page: tp } = await w.teacher({ uid: 9795, lessonId: LESSON, url: `${lessonUrl(CHAPTER, LESSON)}?monde=1` });
    await tp.waitForFunction(() => window.__k2?.scene(), null, { timeout: 30000 });
    for (const id of ['mediatheque', 'espace', 'salle']) {
      await tp.locator('[data-k2-map]').click();
      await tp.waitForSelector(`[data-k2-map-stop="${id}"]`);
      const open = await tp.locator(`[data-k2-map-stop="${id}"]:not([disabled])`).count();
      if (id === 'mediatheque') await w.shot(tp, '90-teacher-map');
      w.check(open === 1, `teacher: the stop « ${id} » is open on his map from the start`);
      if (!open) {
        await tp.locator('[data-k2-map-close]').click();
        continue;
      }
      await tp.locator(`[data-k2-map-stop="${id}"]`).click();
      await tp.waitForFunction((id) => window.__k2.scene() === id, id, { timeout: 30000 });
      await tp.waitForSelector('[data-k2-place] [data-gj-layer="things"]', { state: 'attached', timeout: 30000 });
      await tp.waitForTimeout(1500);
      w.check(true, `teacher: « ${id} » opens straight from the map`);
      await w.shot(tp, `91-teacher-${id}`);
    }
  }
});
